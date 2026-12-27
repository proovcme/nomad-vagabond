import {clamp} from './dispatch.js';

// Two segregated, reversible trial services. Gate traction on actual door
// travel, not the driver's order. End protection also applies in manual.
export class Trial {
  constructor(magnetic,length,chain){
    this.mag=magnetic;this.length=length;this.chain=chain;
    this.a=magnetic?1:0;this.idx=this.a;this.dir=1;this.x=0;this.speed=0;
    this.auto=true;this.mode='coast';this.at=true;this.wait=0;this.open=true;this.doors=1;
    this.calls=0;this.bags=0;this.sent=0;this.transfer=false;
    this.field=true;this.setGap=10;this.gap=24;this.current=0;this.vy=0;this.dark=false;this.load=0;
    this.pressure=6;this.pump=false;this.fuel=48;this.flow=0;
  }
  get remaining(){return this.dir===1?this.length-this.x:this.x}
  get lock(){
    if(this.pathFault)return this.pathFault;
    if(this.mag){
      if(this.dark)return 'Нет напряжения';
      if(!this.field)return 'На роликах · включите поле';
      if(this.gap>16)return 'Подхват';
    }else{
      if(this.tank?.busy)return 'Заправка';
      if(this.fuel<=0)return 'Бак пуст';
      if(this.pressure<4.2)return 'Низкое давление · включите насос';
    }
    if(this.open||this.doors)return 'Двери';
    if(this.at&&this.chain.stations[this.idx].closed)return 'Закрыто фортом';
    return '';
  }
  command(k){
    if(k==='auto'){
      this.auto=!this.auto;
      if(this.auto){this.field=true;this.setGap=10;this.pump=false}
      return;
    }
    if(['power','brake','coast'].includes(k)){
      this.auto=false;this.mode=k;
      if(k==='power'&&this.at)this.open=false;
    }
    if(k==='doors'&&this.at){this.auto=false;this.mode='brake';this.open=!this.open}
    if(this.mag){
      if(k==='field'){this.auto=false;this.field=!this.field;this.mode='brake'}
      if(k==='closer'||k==='farther'){
        this.auto=false;this.setGap=clamp(this.setGap+(k==='closer'?-1:1),7,14);
      }
    }else{
      if(k==='pump'){this.auto=false;this.pump=!this.pump}
      if(k==='vent'){this.auto=false;this.pump=false;this.pressure=Math.max(3.5,this.pressure-.5)}
    }
  }
  suspend(h){
    // Position feedback. Current compensates the inverse-square gap law.
    // The upper flange of the guideway catches the rollers at 24 mm.
    const on=this.field&&!this.dark;
    const force=clamp(1+.012*(this.gap-this.setGap)+.0023*this.vy,.48,1.53);
    this.current=on?Math.min(98,36*this.gap/10*Math.sqrt(force)):0;
    this.vy+=h*9810*(1-(this.current*10/(36*this.gap))**2);
    this.gap+=h*this.vy;
    if(this.gap<=5||this.gap>=24){this.gap=clamp(this.gap,5,24);this.vy=0}
  }
  exchange(){
    const s=this.chain.stations[this.idx];
    if(this.bags){
      this.sent+=this.bags;this.chain.bags+=this.bags;
      this.chain.record(s.name+' · '+(this.mag?'Кемпер':'Micheline')+' доставил почту');
      this.bags=0;
    }
    if(this.idx===1&&s.mail>0){s.mail--;this.bags=1}
    this.transfer=true;
  }
  step(h,dark,wind){
    this.dark=dark;
    if(this.mag){
      for(let t=h;t>0;t-=.01)this.suspend(Math.min(t,.01));
    }else{
      if(this.auto&&this.at&&this.pressure<5.4)this.pump=true;
      this.pressure=clamp(this.pressure+h*((this.pump?.48:0)-this.speed*.00014),3.5,6.4);
      if(this.pressure>=6.39)this.pump=false;
      if(!this.tank&&this.idx===1&&this.at&&this.chain.petrol&&this.fuel<=28){
        this.chain.petrol--;this.fuel+=20;
      }
    }
    if(this.at){
      this.wait+=h;
      if(this.auto)this.open=this.wait<5;
      if(this.doors>.9&&this.wait>=1&&!this.transfer)this.exchange();
    }
    this.doors=clamp(this.doors+h*(this.open?1:-1)*1.5);
    const grip=this.mag?1:clamp(this.pressure/6,.56,1);
    const limit=Math.min(this.mag?26:18*grip,this.pathLimit??Infinity),brake=1.24*grip;
    const stop=this.speed*this.speed/(2*brake)+.09*this.speed;
    const protect=this.remaining<=stop;
    if(this.auto)this.mode=this.at&&this.wait<6?'brake':this.speed<limit?'power':'coast';
    const blocked=this.lock;
    this.braking=!!blocked||protect||this.mode==='brake'||this.speed>limit+.5||limit===0;
    const pull=!this.braking&&this.mode==='power';
    this.load=this.mag&&this.field&&!dark?Math.round(1+(this.current/36)**2+(pull?4:0)):0;
    if(!this.mag){
      this.flow=this.fuel>0?(pull?23:2)+(this.pump?3:0):0;
      if(!this.tank)this.fuel=Math.max(0,this.fuel-h*this.flow/3600);
    }
    const drag=.04+(1-grip)*.42+.00039*(this.speed-wind*this.dir)*Math.abs(this.speed-wind*this.dir);
    const a=this.braking?-brake:(pull?(this.mag?1.18:.92)*grip:0)-Math.max(.02,drag);
    const v=Math.max(0,this.speed+a*h),dx=(this.speed+v)*.5*h;
    if(dx>0)this.at=false;
    this.x+=dx*this.dir;this.speed=v;
    if(this.remaining<.02||protect&&v===0&&this.remaining<.25){
      this.x=this.dir>0?this.length:0;this.idx=this.a+Number(this.dir>0);
      this.speed=0;this.dir=-this.dir;this.wait=0;this.at=true;this.transfer=false;
      this.mode='brake';this.open=true;this.calls++;
    }
  }
}
