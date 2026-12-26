import {clamp,ease} from './dispatch.js';

// Metres along the 600 mm track. Quantities are batches for the St Clair furnace.
// One double-acting haulage winch, one car, one receiving hopper.
export const span=49,capacity=4;
const steps={
  scoop:[5,'Напор и подъём ковша','К вагонетке'],
  swing:[5,'Поворот к пути','Открыть днище'],
  drop:[2,'Ссыпка в кузов','Тянуть к заводу'],
  haul:[0,'Подъём к бункеру','Опрокинуть'],
  tip:[3,'Опрокидывание','Вернуть порожняк'],
  back:[0,'Возврат к забою','Взять песок']
};
const order=Object.keys(steps);
export class SandLine {
  constructor(glass){
    this.glass=glass;
    this.phase='back';this.ready=true;this.auto=true;this.brake=false;
    this.pressure=.92;this.distance=this.speed=this.time=this.delivered=this.feed=0;
    this.fast=false;
  }
  get moving(){return !this.ready&&['haul','back'].includes(this.phase)}
  get action(){return steps[this.phase][2]}
  get u(){return this.ready?1:clamp(this.time/(steps[this.phase][0]||1))}
  get full(){return this.ready&&this.phase==='back'&&this.glass.sand>capacity-2}
  get status(){
    if(this.full)return 'Для рейса нужно 2 свободных места · пустите печь';
    if(this.ready)return this.auto||this.pressure<.24?'Поднимаем давление':this.action+' · ждём сигнала';
    if(this.brake)return this.moving&&this.speed>.02?'Торможение':'Тормоз затянут';
    if(this.moving)return steps[this.phase][1]+' · '+this.speed.toFixed(1)+' м/с · до упора '+Math.ceil(this.phase==='back'?this.distance:span-this.distance)+' м';
    return steps[this.phase][1]+' · '+Math.floor(100*this.u)+' %';
  }
  start(){
    if(!this.ready||this.brake||this.pressure<.24)return;
    if(this.full)return;
    this.phase=order[(order.indexOf(this.phase)+1)%order.length];
    this.ready=false;this.time=0;
  }
  command(k){
    if(k==='auto')this.auto=!this.auto;
    if(k==='step'&&!this.auto)this.start();
    if(k==='brake'&&!this.ready)this.brake=!this.brake;
    if(k==='fast')this.fast=!this.fast;
  }
  advance(h){
    this.feed=Math.max(0,this.feed-h);
    if(this.ready&&this.auto)this.start();
    const drive=!this.ready&&!this.brake;
    const load=this.moving?(this.phase==='haul'?.75:.39):this.phase==='scoop'?1:.54;
    const throttle=this.fast?1.52:1;
    this.pressure=clamp(this.pressure+h*(.029-(drive?.052*load*throttle**2:0)));
    if(this.ready)return;
    const power=throttle*Math.min(1,.32+this.pressure*1.7);
    if(this.moving){
      // Brake for the end stop using remaining distance, not elapsed animation time.
      const loaded=this.phase==='haul',remaining=loaded?span-this.distance:this.distance;
      const decel=loaded?1.42:2.1,limit=Math.sqrt(2*decel*remaining);
      const target=this.brake?0:Math.min((loaded?3.9:4.7)*power,limit);
      const v=this.speed+Math.max(-decel*h,Math.min((loaded?.91:1.55)*power*h,target-this.speed));
      const ds=h*(v+this.speed)/2;this.speed=v;
      if(ds>=remaining){
        this.distance=loaded?span:0;this.speed=0;this.ready=true;this.brake=false;
      }else this.distance+=loaded?ds:-ds;
    }else if(drive){
      this.time+=h*power;
      if(this.u>=1){
        this.ready=true;
        if(this.phase==='tip'){
          this.feed=3;
          this.delivered+=2;
          this.glass.sand+=2;
        }
      }
    }
  }
  // Slew, crowd and hoist are coupled. The dipper always passes clear of the car.
  pose(){
    const t=this.u,p=this.phase,reach=p==='scoop'?ease(t):1;
    const yaw=p==='swing'?ease(t):p==='drop'?1:p==='haul'?1-ease(this.distance/9):0;
    const lift=p==='haul'?1-ease((this.distance-9)/8):['back','tip'].includes(p)?0:reach;
    return {yaw:-yaw*Math.PI/2,x:7.82+.43*lift+1.16*Math.sin(lift*Math.PI),y:1.08+3.46*lift,
      door:p==='drop'?ease(t*4)*(1-ease(t*4-3)):0,
      tip:p==='tip'?ease(t*2.7)*(1-ease(t*3-2)):0,
      bucket:p==='scoop'?ease(t*3):p==='swing'?1:p==='drop'?1-ease(t*2.6):0,
      car:p==='drop'?ease((t-.18)*2.6):p==='haul'?1:p==='tip'?1-ease((t-.29)*3):0,
      falling:p==='drop'&&t>.09&&t<.58,emptying:p==='tip'&&t>.29&&t<.68};
  }
}
