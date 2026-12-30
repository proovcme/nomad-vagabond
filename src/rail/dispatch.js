// Distances in track metres, the same clock as the rest of the Channel.
// A driver can take a train at speed. A relief driver inherits momentum,
// the platform stop, the door interlock and the current block authority.
export const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
export function smooth(n){n=clamp(n);return n*n*(3-2*n)}
export class Service {
  constructor(stops,{passenger=false,limit=14,grade=0}={}){
    this.stops=stops;this.passenger=passenger;this.limit=limit;this.grade=grade;
    this.carriage=0;this.x=stops[0].x;this.speed=0;this.dir=1;this.index=0;this.at=true;
    this.mode='coast';this.auto=true;this.hold=false;this.wait=0;this.doors=0;this.open=false;
    this.boarded=false;this.riders=0;this.total=0;this.visits=0;this.warning='';
  }
  take(time,phase,run){
    const half=run+5,t=(time+phase)%(2*half),u=Math.max(0,t%half-5)/run;
    this.index=t<half?0:1;this.dir=this.index?-1:1;
    const length=this.stops[1].x-this.stops[0].x;
    this.x=this.stops[this.index].x+this.dir*length*(1-Math.cos(u*Math.PI))/2;
    this.speed=length*Math.PI*Math.sin(u*Math.PI)/(2*run);
    this.at=t%half<5;this.wait=this.at?t%half:0;
    this.riders=this.passenger?14:0;
  }
  get here(){return this.stops[this.index]}
  get target(){return this.stops[this.index+this.dir]}
  get blocked(){return !!this.pathFault|| !!this.tank?.blocked||(this.at&&this.authority===false)||!!this.frozen||!!this.alarm||!!this.damaged||this.hold||!!this.here.closed||!!this.noPower}
  get remaining(){return Math.abs(this.target.x-this.x)}
  get decel(){return 1.53+this.grade*this.dir*9.81}
  get stopping(){return this.speed**2/(2*this.decel)}
  get status(){
    if(this.section?.closure)return this.section.closure.name;
    if(Number.isFinite(this.obstruction))return 'Препятствие на пути · '+Math.round(this.obstruction)+' м';
    if(this.pathFault)return this.pathFault;
    if(this.warning)return this.warning;
    if(this.at&&this.frozen)return 'Состав на обогреве · прогрейте депо до 14 °C';
    if(this.at&&(this.alarm||this.damaged))return this.damaged?'Мост · ждём путейцев':'Воздушная тревога · укрытие';
    if(this.at){
      const what=this.open?(this.boarded?'Посадка завершена':'Идёт посадка'):this.doors?'Двери закрываются':this.blocked?'Семафор закрыт':this.passenger&&!this.boarded?'Откройте двери':this.auto?'Стоянка':'Дайте тягу';
      return this.here.name+' · '+what;
    }
    if(this.ferry?.train===this&&this.ferry.protect(this)<.5)return 'Паром · '+this.ferry.status;
    const verb=this.auto?'Машинист':this.mode==='brake'?'Тормоз':this.mode==='power'?'Тяга':'Выбег';
    return verb+' · '+Math.round(this.speed*3.6)+' км/ч · '+this.target.name+' через '+Math.ceil(this.remaining)+' м';
  }
  command(k){
    this.warning='';this.alert=0;
    if(k==='hold'){this.hold=!this.hold;return}
    if(k==='auto'){this.auto=!this.auto;this.mode='coast';return}
    if(k==='doors'){
      if(!this.at){this.warning='Двери заперты до остановки у платформы';this.alert=2;return}
      if(this.open&&!this.boarded){this.warning='Дождитесь посадки';return}
      this.auto=false;this.open=!this.open;return;
    }
    if(!['power','coast','brake'].includes(k))return;
    this.auto=false;
    if(k==='power'&&this.at&&(this.blocked||this.open||this.doors||this.passenger&&!this.boarded)){
      this.warning=this.blocked?'Красный · откройте перегон':this.open||this.doors?'Закройте двери':'Сначала откройте двери';
      this.alert=1.6;
      this.mode='coast';return;
    }
    this.mode=k;
  }
  step(h){
    const order=this.order;
    if(order){
      order.now+=h;
      if(this.at)this.authority=order.now>=order.next&&this.serviced;
    }
    if(this.alert>0&&(this.alert-=h)<=0)this.warning='';
    if(this.at){
      this.wait+=h;
      if(!this.serviced&&this.wait>=.7&&!this.noPower){this.serviced=true;this.onCall?.(this.index)}
      if(this.auto&&this.passenger)this.open=!this.boarded||this.wait<6;
      this.doors=clamp(this.doors+(this.open?1:-1)*h*1.6);
      if(this.passenger&&!this.boarded&&this.doors===1){
        this.transfer=(this.transfer||0)+h;
        if(this.transfer>=3){
          const out=this.index===0||this.index===this.stops.length-1?this.riders:Math.ceil(this.riders*.53);
          this.riders-=out;this.total+=out;
          this.riders=Math.min(36,this.riders+9+(this.index*5+this.visits*7)%12);
          this.boarded=true;this.warning='';this.onBoard?.(this.index,out);
        }
      }
      if(this.blocked||this.open||this.doors||this.passenger&&!this.boarded)return;
      if(this.auto&&this.wait>=(this.passenger?8:5))this.mode='power';
      if(this.mode!=='power'||this.wait<(this.turntable?5:.8))return;
      if(order){
        order.delay=Math.max(0,order.now-order.next);
        order.next+=order.period;
      }
      this.at=false;this.warning='';
    }
    const ferryStop=this.ferry?.protect(this)??Infinity;
    if(!ferryStop){this.ferry.stop(this);return}
    // Keep the staff aboard. No arrival or transfer at the emergency stop.
    let barrier=this.obstruction??Infinity;
    if(this.section?.closure)for(const fault of this.section.closures){
      const distance=(fault.x-this.x)*this.dir;
      if(distance>=-fault.radius)barrier=Math.min(barrier,Math.max(0,distance-fault.radius-12));
    }
    if(barrier===0){this.speed=0;this.mode='brake';return}
    const v=this.speed,left=Math.min(this.remaining,ferryStop,barrier),a=this.decel;
    if(barrier<=this.stopping+v*1.5)this.mode='brake';
    const limit=this.tank?.blocked?0:Math.min(this.limit,this.pathLimit??Infinity,Math.sqrt(2*a*left));
    if(this.integrate)this.speed=this.integrate(h,limit);
    else{
      if(this.tank?.blocked)this.mode='brake';
      else if(this.auto)this.mode=v>limit?'brake':v<limit-.12?'power':'coast';
      const accel=this.mode==='brake'?-a:(this.mode==='power'?(this.traction??1.09):-.095)-this.grade*this.dir*9.81;
      this.speed=clamp(v+accel*h,0,Math.max(v-a*h,limit));
    }
    const dx=(v+this.speed)*h*.5;
    if(dx>=left||left-dx<.3&&this.speed<.8){
      if(barrier<=left){this.x+=this.dir*left;this.speed=0;this.mode='brake';return}
      if(ferryStop<=this.remaining){this.x+=this.dir*left;this.ferry.stop(this);return}
      this.index+=this.dir;this.x=this.here.x;this.speed=0;this.at=true;
      this.mode='coast';this.visits++;this.serviced=false;this.wait=this.transfer=0;this.boarded=false;this.warning='';
      if(!this.index||this.index===this.stops.length-1)this.dir*=-1;
    }else this.x+=dx*this.dir;
  }
}

// Two sidings share a headshunt. All wagons sit ahead of the shunter,
// numbered from its front buffer. Parked stock owns its track, not a parent
// transform on the locomotive. A turnout is locked until the last axle clears.
export const blade=29,clearance=52,spacing=7.6,berth=70;
export function trackZ(x,branch){return branch?6.6*smooth((x-blade)/(clearance-blade)):0}
export class Siding {
  constructor(){
    this.x=10;this.v=0;this.branch=0;this.dir=1;this.mode='brake';this.stop=false;this.auto=false;this.pause=0;
    this.cars=[0,1].map(i=>({x:berth+i*spacing,branch:0,coupled:false,full:true}));
    this.notice='Подайте локомотив к почтовым вагонам';this.shipped=0;
  }
  get count(){return Number(this.cars[0].coupled)+Number(this.cars[1].coupled)}
  get nose(){return this.x+this.count*spacing}
  get locked(){return this.nose+3.7>=blade}
  get next(){return this.cars.reduce((n,c)=>!c.coupled&&c.branch===this.branch&&(!n||c.x<n.x)?c:n,null)}
  get end(){return this.next?this.next.x-spacing*(1+this.count):berth+spacing-this.count*spacing}
  get contact(){return !!this.next&&this.end-this.x<.18}
  get status(){
    if(this.v)return (this.dir>0?'Вперёд':'Назад')+' · '+(this.v*3.6).toFixed(1)+' км/ч · осталось '+Math.ceil(this.dir>0?this.end-this.x:this.x-6)+' м';
    if(this.notice)return this.notice;
    if(this.contact)return 'Буфера сошлись · можно сцепить';
    if(!this.locked)return 'Стрелка свободна · выберите путь';
    return this.branch?'Путь II · почта':'Путь I · склад';
  }
  command(k,crew=false){
    if(!crew)this.booked=null;
    if(k==='auto'){this.auto=!this.auto;this.pause=0;this.notice='';return}
    if(!crew&&k!=='hold')this.auto=false;
    this.notice='';
    if(k==='hold'){this.stop=!this.stop;if(this.stop){this.mode='brake';this.notice='Семафор закрыт'}return}
    if(k==='brake'){this.mode='brake';return}
    if(k==='coast'){this.mode='coast';return}
    if(k==='power'||k==='reverse'){
      const d=k==='power'?1:-1;
      if(this.v&&this.dir!==d){this.mode='brake';this.notice='Остановитесь для реверса';return}
      if(this.stop){this.notice='Семафор закрыт';return}
      this.dir=d;this.mode='power';return;
    }
    if(this.v){this.notice='Сначала остановитесь';return}
    if(k==='points'){
      if(this.noPower){this.notice='Нет питания стрелки';return}
      if(this.locked){this.notice='Стрелка занята · осадите за белую черту';return}
      this.branch=1-this.branch;this.mode='brake';this.notice='Открыт путь '+(this.branch?'II · почта':'I · склад');
    }
    if(k==='join'){
      if(!this.contact){this.notice='Подведите буфера вплотную';return}
      const c=this.next;c.coupled=true;this.collect?.(c);this.cars.sort((a,b)=>a.x-b.x);this.mode='brake';this.notice='Сцепка замкнута · вагонов '+this.count;
    }
    if(k==='split'||k==='splitAll'){
      if(!this.count){this.notice='Сцепка уже свободна';return}
      if(this.nose<clearance+4){this.notice='Оставлять вагоны можно только на прямом пути';return}
      const parked=this.cars.filter(c=>c.coupled);
      const group=k==='split'?parked.slice(-1):parked;
      if(group[0].x<clearance+4){this.notice='Подайте вагоны за крестовину';return}
      let transfer=0;
      for(const c of group){
        c.coupled=false;c.branch=this.branch;
        if(c.x>=berth-.4&&c.full===!!this.branch){
          if(this.branch){
            if(c.bag!==false)transfer++;
            this.release?.(c);c.full=false;
          }else{
            c.bag=this.refill?.()??true;c.full=c.bag;
            this.collect?.(c);
          }
        }
      }
      this.shipped+=transfer;this.mode='brake';
      this.notice=transfer?'Почта принята · мешков '+transfer:'Отцеплено вагонов · '+group.length;
      if(transfer)this.onMail?.(transfer);
    }
  }
  step(h){
    if(this.booked!=null&&(this.booked-=h)<=0){this.auto=true;this.booked=null;this.notice=''}
    if(this.tank?.blocked)this.mode='brake';
    if(this.noPower){this.mode='brake';this.notice='Нет питания стрелки';}
    if(this.auto&&!this.tank?.blocked&&!this.noPower&&!this.stop&&!this.v&&this.mode!=='power'&&(this.pause-=h)<=0){
      this.pause=1.5;
      const full=this.cars.some(c=>c.coupled&&c.full);
      const change=this.count?full!==!!this.branch:!this.next;
      if(!this.branch&&this.nose>=berth-.4&&!full&&this.count&&!this.next&&this.available?.()===0){
        this.notice='Ждём почту на складе';return;
      }
      const key=this.contact?'join':!this.locked?(change?'points':'power'):
        change?'reverse':this.count&&this.nose>=berth-.4?'splitAll':'power';
      this.command(key,true);
    }
    const d=this.dir,v=this.v,distance=Math.max(0,d>0?this.end-this.x:this.x-6);
    const brake=1.6-.21*this.count;
    const target=this.stop||this.mode==='brake'?0:this.mode==='coast'?Math.max(0,v-.16*h):Math.min(3.9,Math.sqrt(brake*2*distance));
    this.v=v+clamp(target-v,-brake*h,h*(1.16-.24*this.count));
    const delta=(v+this.v)*.5*h;
    if(delta>=distance){
      this.x=d>0?this.end:6;this.v=0;this.mode='brake';
    }else this.x+=d*delta;
    let i=0;
    for(const c of this.cars)if(c.coupled){c.x=this.x+spacing*++i;c.branch=this.branch}
  }
}
