const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const bands=[5,2,7,4,8,1];
export const buoys=[[-38,32],[0,59],[38,32]];
export class Teleautomaton {
  x=-19;z=42;yaw=0;speed=0;helm=0;rudder=0;gas=0;turn=0;
  auto=false;index=0;lamps=[0,0,0];order=null;lag=0;
  command(k){
    if(k==='pilot'){this.auto=!this.auto;this.order=null;this.gas=this.helm=0;return}
    if(!['left','right','straight','ahead','stop','reverse'].includes(k))return;
    this.auto=false;this.order=k;this.lag=.32;
  }
  step(h,wind){
    if(this.order&&(this.lag-=h)<=0){
      const k=this.order;
      if(k==='left'||k==='right'||k==='straight')this.helm=k==='left'?-1:k==='right'?1:0;
      else this.gas=k==='stop'?0:k==='ahead'?1:-.42;
      this.order=null;
    }
    const [x,z]=buoys[this.index];
    const d=Math.hypot(x-this.x,z-this.z),angle=Math.atan2(x-this.x,z-this.z)-this.yaw;
    if(this.auto){
      const err=Math.atan2(Math.sin(angle),Math.cos(angle));
      this.helm=clamp(2.4*err,-1,1);
      this.gas=Math.abs(err)>.62?.34:clamp(d/18,.42,1);
    }
    this.speed+=(this.gas*9-this.speed)*(1-Math.exp(-h*1.35));
    this.rudder+=clamp(this.helm-this.rudder,-3*h,3*h);
    this.yaw+=this.rudder*h*(.53+.073*Math.abs(this.speed))*Math.sign(this.speed);
    this.turn+=this.speed*h;
    const dx=Math.sin(this.yaw)*this.speed+clamp(wind,-18,18)*.063;
    this.x=clamp(this.x+h*dx,-63,63);
    this.z=clamp(this.z+h*this.speed*Math.cos(this.yaw),22,78);
    for(let i=0;i<3;i++)this.lamps[i]=Math.max(0,this.lamps[i]-h);
    if(d<6){
      this.lamps[this.index]=48;
      this.index=(this.index+1)%3;
    }
  }
  get relay(){return this.lamps.every(x=>x>0)}
}

// Fictional wireless transfer. Count fuel and charge in the same dispatch
// ticks as the port grid. A switchboard preview must never advance a tick.
export class Laboratory {
  boat=new Teleautomaton();stand=new BalanceStand();
  // The railplane waits at the oil pier (1). Loading reserves one barrel.
  car=1;cargo=false;ordered=false;moving=false;travel=1;
  get drive(){return this.cargo||this.car<1}
  target=0;dial=3;fuel=0;charge=0;rpm=0;running=false;air=false;
  heat=0;trip=0;sent=0;received=0;power=0;at=-1;age=0;shaft=0;
  constructor(life){this.life=life}
  get node(){return this.life.grid.nodes[this.target]}
  get tuned(){return bands[this.target]===this.dial}
  get efficiency(){return this.tuned?(this.boat.relay?.8:.6):0}
  command(k){
    if(k==='steam'){
      if(this.fuel)this.running=!this.running;
      else if(this.cargo)this.ordered=!this.ordered;
      else if(this.car===1&&this.life.sites.rig.fuel>1){
        this.life.sites.rig.fuel--;
        this.cargo=this.ordered=true;
        this.life.event('Стальной остров · бочка погружена в вагон Бенни.');
      }
    }else if(k==='contact'){
      if(this.air)this.air=false;
      else if(this.charge>=80&&!this.trip)this.air=true;
    }else if(k==='next'||k==='minus'||k==='plus'){
      if(k==='next')this.target=(this.target+1)%bands.length;
      else this.dial=clamp(this.dial+(k==='minus'?-1:1),1,8);
    }else if(['motor','noseUp','noseDown'].includes(k))this.stand.command(k);
    else this.boat.command(k);
  }
  tick(){
    this.moving=this.drive&&this.life.grid.power('rig','works','tesla');
    if(this.moving){
      this.car=clamp(this.car+(this.cargo?-.1:.1),0,1);
      if(this.car<.001){
        this.car=0;this.cargo=false;this.fuel=960;this.running=this.ordered;
        this.ordered=false;
        this.life.event('Ворденклиф · топливо подано в котельную.');
      }else if(this.car>.999)this.car=1;
    }
    this.at=-1;this.power=0;
    this.rpm=clamp(this.rpm+(this.running?.2:-.15),0,1);
    if(this.running){
      const input=Math.min(this.fuel,Math.ceil(this.rpm*32));
      this.fuel-=input;
      this.charge=Math.min(480,this.charge+Math.floor(input*.75));
      if(this.charge>=480||!this.fuel)this.running=false;
    }
    if(this.trip)this.trip--;
    if(this.air&&this.charge>=40){
      this.sent+=40;this.charge-=40;
      this.heat+=this.tuned?4:24;
      const n=this.node;
      if(!n.off&&!n.lock&&this.tuned){
        this.at=this.target;this.power=Math.round(40*this.efficiency);
        this.received+=this.power;
      }
      if(this.heat>=100){
        this.trip=10;this.air=false;this.heat=100;
        this.life.event('Ворденклиф · сработала тепловая защита. Разрядник отключён.');
      }
      if(this.charge<40)this.air=false;
    }else{
      this.air=false;this.heat=Math.max(0,this.heat-10);
    }
  }
  frame(dt,wind){
    this.travel+=clamp(this.car-this.travel,-dt*.11,dt*.11);
    this.age+=dt;this.shaft+=this.rpm*dt*9;
    while(dt>1e-8){
      const h=Math.min(.04,dt);dt-=h;
      this.boat.step(h,wind);this.stand.step(h,this.life.grid.power('rig','works','tesla'));
    }
  }
}

// Restrained test aeroplane. The dynamometer measures the components
// of static thrust, without crediting the stalled wings with lift.
export class BalanceStand {
  on=false;rpm=0;shaft=0;angle=90;target=90;seat=-90;rate=0;
  command(k){
    if(k==='motor')this.on=!this.on;
    if(k==='noseUp')this.target=Math.min(90,this.target+15);
    if(k==='noseDown')this.target=Math.max(0,this.target-15);
  }
  get thrust(){return 600*this.rpm**2}
  get horizontal(){return this.thrust*Math.cos(this.angle*Math.PI/180)}
  get vertical(){return this.thrust*Math.sin(this.angle*Math.PI/180)}
  step(h,power){
    this.rpm+=clamp((this.on&&power?1:0)-this.rpm,-h*.23,h*.31);
    this.shaft+=this.rpm*h*16;
    if(power)this.angle+=clamp(this.target-this.angle,-h*22,h*22);
    this.rate-=h*((this.seat+this.angle)*28+this.rate*5.7);
    this.seat=clamp(this.seat+this.rate*h,-90,0);
  }
}
