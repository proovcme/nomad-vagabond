import {smooth} from '../rail/dispatch.js';

export const seats=12,radius=20,hubX=-13,hubZ=-7;
const tau=Math.PI*2;
export const neighbours=[
  ['Нелл','leonie','Портниха','Я шила ему хвост. Заказчик написал «размер обычный».'],
  ['Бэзил','keeper','Смотритель','Сверху Кале видно раньше, чем с маяка. Проверял.'],
  ['Эдит','editor','Почтальон','Жду открытку от брата. Он уехал на последнем поезде.'],
  ['Кит','plan','Механик','Нет, гудок зовёт другого Кита. Я уже обедал.'],
  ['Вера','alice','Киномеханик','На плёнке у него два хвоста. На небе один.'],
  ['Альф','witness','Наборщик','Если ответ придёт, я придержу вечерний тираж.'],
];
const points=[[0,84.1],[0,16],[-7.45,14],[-7.45,6]];
const states={safe:'в укрытии',evac:'идёт в укрытие',out:'идёт к кухне',soup:'обедает',line:'к билетной кассе',ride:'на колесе',back:'возвращается домой',warm:'греется у печи',home:'дома',wait:'в очереди'};
function resident(i){
  const lane=i%3*.51-.51;
  const path=[[97+4*(i%4),81.5],[97+4*(i%4),84.1],...points,[-7.45,4.2],[-10,1.1],[hubX,-1.3],[hubX,-4.41]];
  const steps=[];let d=0;
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[X,Z]=path[j],len=Math.hypot(X-x,Z-z);
    steps.push({x,z,dx:(X-x)/len,dz:(Z-z)/len,from:d,to:d+=len});
  }
  return {i,lane,path:steps,length:d,table:steps.at(-5).to,phase:'out',distance:Math.max(0,d-15-i*7),time:0,walk:0,ride:-1,visits:0,ate:false};
}
export function locate(p){
  const d=p.distance,q=p.path.find(v=>v.to>=d)||p.path.at(-1),side=p.lane*(1-smooth((d-p.table-4)/8));
  return {x:q.x+(d-q.from)*q.dx-side*q.dz,z:q.z+(d-q.from)*q.dz+side*q.dx,
    yaw:p.phase==='soup'||p.phase==='warm'||p.phase==='safe'?-Math.PI/2:Math.atan2(q.dx,q.dz)+(p.phase==='back'||(p.phase==='evac'&&d>p.table-p.i*.89)?Math.PI:0)};
}
export class FairDay{
  constructor(life){
    this.life=life;this.people=neighbours.map((_,i)=>resident(i));
    this.diners=0;this.pot=0;this.cooked=0;this.rides=0;this.stop=false;
    this.index=0;this.angle=0;this.time=0;this.arrived=0;this.hold=3;this.travel=0;this.speed=0;
    this.launch=-1;this.show=0;this.post=0;this.sent=false;this.delivered=false;this.burst=-1;
    this.automatic=true;this.night=0;this.queue=[];this.waiting=false;this.tale='';
  }
  get heat(){return this.life.grid.byId.dover.heat}
  get live(){return this.life.grid.power('dover','city','fair')}
  get alarm(){const s=this.life.raid;return !!(s?.active&&!s.result&&s.alert)}
  get blackout(){return this.alarm||!!this.life.raid?.darken||!!this.life.districts?.rows[0].danger}
  get sheltered(){return this.people.filter(p=>p.phase==='safe'||p.phase==='home').length}
  get closed(){return this.blackout||this.life.grid.byId.dover.wind>23}
  get running(){return !this.stop&&!this.closed}
  get load(){return this.blackout?(this.people.some(p=>p.phase==='ride')?3:0):(this.running?3:0)+(this.launch>=0?2:0)}
  get window(){return this.launch>=16&&this.launch<=30&&!this.sent}
  get flight(){return this.launch>=0}
  log(msg){this.life.event('Мол · '+msg);this.life.meridian.post(this.life.now,'Западный мол',msg)}
  cook(){
    const fish=this.life.victuals.fish;
    if(this.pot||!fish.stock||!this.live)return;
    fish.stock--;this.cooked++;this.pot=8;
    this.life.logistics.record('Бичи-Хед → Дувр · ящик рыбы в народную кухню');
  }
  call(){
    if(this.flight)return;
    this.waiting=true;
    if(!this.live||this.closed)return;
    this.waiting=false;this.launch=0;this.sent=false;this.delivered=false;this.show++;
    this.log('«Иона» всплывает. Встречайте почту Кале.');
  }
  release(){
    if(!this.window)return;
    this.sentAt=this.launch;this.sent=true;this.burst=0;
  }
  deliver(){
    this.delivered=true;this.post++;
    this.tale=['Эдит, я жив. Пиши на станцию. У нас здесь уже четверг.','Эдит, у меня твой зонтик. Он всё ещё пахнет морем.','Эдит, глянь на оборот билета. Вагон № 6 вернулся без рельсов.'][(this.post-1)%3];
    this.log('Открытка из Кале · '+this.tale);
    this.life.press.print('jonah');
  }
  describe(p){return neighbours[p.i][2]+' · '+states[p.phase]+(p.ate?' · с обедом':'')+' · кругов '+p.visits}
  step(dt){
    if(!(dt>0))return;
    if(this.life.now>=this.night*720+360){this.night++;this.waiting=true}
    if(this.waiting&&!this.flight)this.call();
    for(let left=dt;left>1e-8;left-=.05){
      const h=Math.min(.05,left);this.time+=h;
      if(this.blackout&&this.flight&&!this.sent){this.launch=-1;this.waiting=true;this.log('Отбой почтового рейса. Вернёмся после тревоги.')}
      const evacuate=this.blackout&&this.people.some(p=>p.phase==='ride');
      if(this.flight){
        this.launch+=h;
        if(this.automatic&&this.launch>=22)this.release();
        if(this.launch>=46){if(!this.sent)this.log('Люк остался закрыт. Вызовите почту снова.');this.launch=-1}
      }
      if(this.burst>=0){
        this.burst+=h;
        if(!this.delivered&&this.burst>=10)this.deliver();
        if(this.burst>13)this.burst=-1;
      }
      this.speed+=((evacuate?1.7:Number(this.running&&this.live))-this.speed)*(1-Math.exp(-h*3.1));
      if(this.hold>0){
        if(evacuate||(this.running&&this.live))this.hold-=h;
        const p=this.queue[0];
        if(p&&p.distance>=p.length-.04&&this.hold>0&&this.running&&this.live&&this.time-this.arrived>.8&&!this.people.some(r=>r.ride===this.index)){
          p.phase='ride';p.ride=this.index;p.time=0;p.walk=0;this.queue.shift();this.hold=1.1;
        }
      }else{
        this.travel+=h*this.speed;
        if(this.travel>=4.8){
          this.travel=0;this.index++;this.hold=1.6;this.arrived=this.time;
          for(const p of this.people)if(p.phase==='ride'&&this.index-p.ride===seats){
            p.phase='back';p.ride=-1;p.visits++;this.rides++;
          }
        }
      }
      this.angle=tau*(this.index+smooth(this.travel/4.8))/seats;
      for(const p of this.people)this.move(p,h);
    }
  }
  move(p,h){
    const was=p.distance;
    p.time+=h;
    const go=phase=>{p.phase=phase;p.time=0};
    const speed=(1.34+.076*(p.i%4))*h;
    const shelter=this.heat.shelter||this.alarm;
    if(this.blackout&&p.phase!=='ride'&&p.phase!=='home'){
      if(p.phase!=='safe'){
        if(p.phase!=='evac')p.resume=p.phase==='back'?'back':p.ate?'line':'out';
        if(p.phase==='wait')this.queue.splice(this.queue.indexOf(p),1);
        go('evac');
        const delta=p.table-p.i*.89-p.distance;
        p.distance+=Math.sign(delta)*Math.min(Math.abs(delta),speed*1.7);
        if(Math.abs(delta)<.05)go('safe');
      }
    }else if(p.phase==='safe'||p.phase==='evac')go(p.resume);
    else if(p.phase==='out'){
      p.distance=Math.min(p.table-p.i*.89,p.distance+speed);
      if(p.distance>=p.table-p.i*.89){
        if(!this.pot)this.cook();
        p.ate=!!this.pot;
        if(p.ate){this.pot--;this.diners++}
        go('soup');
      }
    }else if(p.phase==='soup'&&p.time>6)go(shelter?'warm':'line');
    else if(p.phase==='warm'&&!shelter)go('line');
    else if(p.phase==='line'){
      p.distance=Math.min(p.length-this.queue.length*1.1,p.distance+speed);
      if(p.distance>=p.length-this.queue.length*1.1){go('wait');this.queue.push(p)}
    }else if(p.phase==='wait'){
      p.distance=Math.min(p.length-this.queue.indexOf(p)*1.1,p.distance+speed);
    }else if(p.phase==='back'){
      p.distance=Math.max(0,p.distance-speed);
      if(!p.distance){go('home');p.ate=false}
    }else if(p.phase==='home'&&!this.blackout&&(shelter||p.time>78+p.i*9))go('out');
    p.walk=Math.abs(was-p.distance)/h;
  }
}
