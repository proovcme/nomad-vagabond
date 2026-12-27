// Pick up the running Picardy service on its original cosine timetable.
// Once taken over, both the relief driver and player use the same metre clock.
export class FreightDrive{
  constructor(press,route,time){
    this.press=press;this.route=route;this.time=time;
    const phase=press.trainTime(time)+route.phase,leg=Math.floor(phase/press.half),t=phase-leg*press.half;
    const u=Math.max(0,(t-5)/route.run),length=route.to-route.from;
    this.sign=leg%2?-1:1;
    this.x=route.from+length*(1-this.sign*Math.cos(Math.PI*u))/2;
    this.speed=press.stopped?0:length*Math.PI*Math.sin(Math.PI*u)/(2*route.run);
    this.wait=Math.max(0,5-t);this.mode='coast';this.auto=false;this.safety=false;
    this.hold=false;this.arrivals=0;this.loaded=t>=2;
  }
  get remaining(){return Math.max(0,this.sign>0?this.route.to-this.x:this.x-this.route.from)}
  get slope(){return this.sign*this.route.grade*9.81}
  get brake(){return 1.57-.076*this.press.wagon+this.slope}
  get stopping(){return this.speed*this.speed/(2*this.brake)}
  get destination(){return this.sign>0?'Булонь':'Дьеп'}
  get status(){
    if(this.press.pathFault)return this.press.pathFault;
    if(this.press.stopped)return 'Сигналы погасли · ждём бригаду замены';
    if(this.press.life?.grid?.power('rail')===false&&this.wait)return 'Нет питания семафоров · Северная дорога';
    if(this.hold&&this.wait)return 'Семафор закрыт · отправление задержано';
    if(this.wait)return (this.sign>0?'Дьеп · погрузка':'Булонь · разгрузка')+' · '+Math.ceil(this.wait)+' с';
    const action=this.safety?'Автотормоз':this.auto?'Машинист':this.mode==='brake'?'Тормоз':this.mode==='power'?'Тяга':this.speed?'Выбег':'Дайте тягу';
    return action+' · '+Math.round(this.speed*3.6)+' км/ч · '+this.destination+' через '+Math.round(this.remaining)+' м';
  }
  command(k){
    if(k==='hold')this.hold=!this.hold;
    if(k==='auto'){this.auto=!this.auto;this.mode='coast'}
    else if(['brake','power','coast'].includes(k)){this.auto=false;this.mode=k}
  }
  advanceTo(time){
    while(this.time+1e-8<time){
      const h=Math.min(.05,time-this.time);this.time+=h;
      const p=this.press;
      if(p.stopped||p.tank?.blocked&&!this.speed)continue;
      if(this.wait){
        this.wait=Math.max(this.hold||p.pathFault||p.life?.grid?.power('rail')===false?Math.min(.05,this.wait):0,this.wait-h);
        if(this.sign===1&&this.wait<=3&&!this.loaded){p.loadOre();this.loaded=true}
        continue;
      }
      const v=this.speed,left=this.remaining;
      if(this.auto)this.mode=left<=this.stopping+.15?'brake':v<10?'power':'coast';
      this.safety=v>0&&this.stopping>=left-.05&&this.mode!=='brake';
      const braking=p.pathFault||v>(p.pathLimit??Infinity)||p.tank?.blocked||this.mode==='brake'||this.safety;
      const a=braking?-this.brake:(this.mode==='power'?1.13-.061*p.wagon:-.079)-this.slope;
      this.speed=Math.min(13,Math.max(0,v+a*h));
      const ds=(this.speed+v)*.5*(this.speed===0&&a<0?v/-a:h);
      if(ds>=left||(left-ds<.42&&!this.speed)){
        this.x=this.sign>0?this.route.to:this.route.from;
        if(this.sign>0)p.unloadOre();
        this.arrivals++;this.sign*=-1;this.speed=0;this.mode='coast';
        this.wait=5;this.loaded=false;this.safety=false;
        if(p.cut){
          p.terminal=this.time-p.life.origin;
          p.life.event('Товарный поезд остановлен у закрытого сигнала.');
          p.print('held');
        }
      }else this.x+=this.sign*ds;
    }
  }
}
