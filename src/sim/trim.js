// @ts-check
// Only incremental live loads are integrated. The rock, permanent way
// and buildings are balanced at the datum by the island's main plant.
const gravity=9.81, inertia=510, stiffness=2210, damping=1690;
const ratedKN=920, ratedRPM=150, ramTravel=.48;
export const travel=18; // metres of travel each way, Picardy sliding span
/** @param {number} v @param {number} a @param {number} b */
const limit=(v,a,b)=>Math.max(a,Math.min(v,b));
/** @param {number} v @param {number} dest @param {number} rate */
const toward=(v,dest,rate)=>v+limit(dest-v,-rate,rate);
export class TrimStation{
  constructor(){
    this.tons=0;this.z=0;this.v=0;this.ram=0;this.setting=0;
    this.auto=true;this.pump=true;this.hold=false;this.draw=0;
    this.drives=[0,0].map(()=>({running:true,rpm:0,kn:0,flow:0,used:0}));
    this.flow=0;this.force=0;this.offline=false;this.dry=false;
  }
  get level(){return this.z+this.ram}
  /** @param {number} h @param {boolean} powered @param {{diesel:number}} tank */
  step(h,powered,tank){
    const live=powered&&this.pump;
    this.offline=!powered;this.dry=tank.diesel<=0;
    const target=this.auto?limit(-this.z,-ramTravel,ramTravel):this.setting;
    const before=this.ram;
    if(live)this.ram=toward(this.ram,target,h*.085);
    this.draw=live?1+Math.round(2*Math.abs(this.ram-before)/(.085*h)):0;
    const weight=this.tons*gravity;
    const demand=limit(weight*.86-this.z*490-this.v*210,0,2*ratedKN);
    let count=0;
    for(const drive of this.drives)if(drive.running)count++;
    const goal=ratedRPM*Math.sqrt(Math.min(1,demand/(ratedKN*Math.max(1,count))));
    this.force=0;this.flow=0;
    for(const d of this.drives){
      const on=d.running&&tank.diesel>0;
      d.rpm+=((on?goal:0)-d.rpm)*(1-Math.exp(-h/1.35));
      const n=d.rpm/ratedRPM;
      d.kn=ratedKN*n*n;
      const used=on?Math.min(tank.diesel,h*.033*n**3):0;
      d.flow=used/h;d.used+=used;tank.diesel-=used;
      this.flow+=d.flow;this.force+=d.kn;
    }
    this.v+=(this.force-weight-stiffness*this.z-damping*this.v)*h/inertia;
    this.z+=this.v*h;
  }
  /** @param {number} step */
  jack(step){
    this.setting=limit((this.auto?this.ram:this.setting)+step,-ramTravel,ramTravel);
    this.auto=false;
  }
  get unsafe(){return this.hold||Math.abs(this.level)>.39}
  get reason(){
    return this.hold?'Закрыто смотрителем':this.unsafe?'Предел по высоте':this.offline?'Нет питания поста':'';
  }
  get capacity(){
    // Load in excess of both the lift reserve and the available
    // hydraulic stroke cannot be admitted, even with a pilot order.
    return (this.drives.reduce((n,d)=>n+(d.running&&!this.dry?1:0),0)*ratedKN+
      stiffness*(this.pump&&!this.offline&&this.auto?ramTravel:this.ram+.14))/gravity;
  }
}

/** Support reactions on a span. @param {TrimStation} a @param {TrimStation} b
 * @param {number} fraction @param {number} mass */
export function distribute(a,b,fraction,mass){
  const u=limit(fraction,0,1);
  a.tons+=mass*(1-u);b.tons+=mass*u;
}
