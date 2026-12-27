// Port-Aval, east branch. Independent clocks prevent a stopped hoist
// from freezing the flight circuit. All quantities are whole consignments.
export const clamp=x=>Math.min(1,Math.max(0,x));
export function ease(x){x=clamp(x);return x*x*(3-2*x)}
export class EastLine{
  constructor(){
    this.stopped=new Set();this.time=0;
    this.lift=3;this.crane=0;this.cargo=true;this.hook=false;
    this.batches=1;this.gas=2;this.battery=2;this.test=0;this.cars=0;
    this.wal=9;this.launched=0;this.post=0;this.bag=true;this.picked=false;
    this.received=0;this.letters=0;this.loaded=0;this.wind=0;this.rpm=0;this.angle=0;
    this.alt=0;this.ascending=true;this.bearing=0;this.signal=0;this.listen=false;
  }
  toggle(id){
    if(id==='denge')this.listen=!this.listen;
    else if(id==='aerostat')this.ascending=!this.ascending;
    else if(this.stopped.has(id))this.stopped.delete(id);
    else this.stopped.add(id);
  }
  get height(){return 36*(ease(this.lift/16)-ease((this.lift-16)/16))}
  get power(){return this.battery>=1||this.gas>=1&&!this.stopped.has('gas')}
  get phase(){return (this.post-6)*Math.PI/14}
  get circuit(){
    const a=this.phase;
    return [-40+102*Math.sin(a),6+22*(1-Math.cos(a)),50+102*(1-Math.cos(a))];
  }
  update(dt,wind,event){
    // Subdivide across accelerated frames for pickup and interlock events.
    this.time+=dt;
    while(dt>0){
      const step=Math.min(dt,.1);
      this.advance(step,wind,event);dt-=step;
    }
  }
  advance(dt,wind,event){
    const live=id=>!this.stopped.has(id)&&(!['nieder','cable','lingotto'].includes(id)||this.supply?.life?.grid?.power('yard','works','east')!==false);
    this.wind=wind;
    const target=live('turbine')?Math.min(36,Math.max(0,(wind-2)*3)):0;
    this.rpm+=(target-this.rpm)*(1-Math.exp(-dt/2));
    this.angle=(this.angle+this.rpm*dt*Math.PI/30)%(2*Math.PI);
    this.battery=Math.min(3,this.battery+dt*this.rpm/1100);
    this.alt=Math.max(0,Math.min(160,this.alt+dt*(this.ascending?3:-3)));
    if(live('nieder')&&this.lift<16)this.lift=Math.min(16,this.lift+dt);
    else if(live('nieder')&&!this.cargo){
      this.lift+=dt;
      if(this.lift>=36){
        this.waiting=!!this.supply&&!this.supply.chassisLoad();
        if(this.waiting)this.lift=36;
        else{
          this.lift-=36;this.cargo=true;
          if(!this.supply)this.gas=Math.min(6,this.gas+1);
        }
      }
    }
    if(this.lift===16&&this.cargo&&!this.hook&&!this.crane&&live('cable')){
      this.cargo=false;this.hook=true;
    }
    if(live('cable')&&(this.hook||this.crane)){
      this.crane+=dt;
      if(this.hook&&this.crane>=9){
        this.hook=false;this.batches++;
        event('Восточный мол · канатный кран передал на сборку комплект шасси.');
      }
      if(this.crane>=18)this.crane=0;
    }
    if(live('lingotto')){
      if(!this.test&&this.batches&&this.power){
        this.batches--;if(this.battery>=1)this.battery--;else this.gas--;
        this.test=dt;
      }else if(this.test){
        this.test+=dt;
        if(this.test>=26){
          this.test=0;this.cars++;
          event('Порт-Авал · машина № '+this.cars+' прошла испытания. Акт ждёт почтового рейса.');
        }
      }
    }
    // The pilot always flies the route. Retracting the hook skips a pass.
    const before=this.post;
    this.post+=dt;
    if(before<6&&this.post>=6&&live('pickup')&&this.bag){
      this.bag=false;this.picked=true;this.letters++;
      event('Авиационная почта · мешок № '+this.letters+' снят с троса. Посадка не потребовалась.');
    }
    if(before<14&&this.post>=14&&this.picked)this.received++;
    if(this.post>=28){
      this.post-=28;this.picked=false;this.bag=this.letters<=this.cars;
    }
    // A launch hold operates at the latch only. Never suspend an aircraft in flight.
    const start=this.wal;
    this.wal+=dt;
    if(!live('westfalen')&&this.wal>=13&&start<=13)this.wal=13;
    if(start<14&&this.wal>=14){
      this.launched++;
      if(this.received>this.loaded)this.loaded++;
      event('«Вестфален» · катапульта свободна. На дальнюю линию передано мешков '+this.loaded+'.');
    }
    if(this.wal>=40)this.wal-=40;
    const [x,,z]=this.circuit,dx=x-49,dz=z-43;
    const az=Math.atan2(dx,dz)*180/Math.PI;
    this.signal=Math.exp(-(((az-this.bearing)/14)**2))/(1+Math.hypot(dx,dz)/240);
  }
}
