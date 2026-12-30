// @ts-check
import {azimuth,signed,shadow} from './sight.js';
/** @typedef {import('./sight.js').Rock} Rock */
/** @typedef {import('./sight.js').Point} Point */
/** @typedef {Point & {at:number,vx:number,vz:number}} Plot */
const rad=Math.PI/180;
/** @param {number} v @param {number} lo @param {number} hi */
const limit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
/** @param {number} n @param {number} target @param {number} step */
const move=(n,target,step)=>n+limit(target-n,-step,step);

export class Patrol{
  constructor(){
    this.x=-415;this.z=810;this.y=106;this.speed=65;this.throttle=.6;
    this.heading=32;this.bank=0;this.pitch=0;this.climb=0;
    this.order=32;this.height=40;this.calls=0;this.manual=false;
    this.fuel=224;this.loss='';this.stall=false;
    this.gear=false;
    /** @type {{motor:number,wing:number,tail:number,tank:number}|null} */
    this.damage=null;
    this.controls={roll:0,pitch:0,power:0};
  }
  release(){this.controls.roll=this.controls.pitch=this.controls.power=0}
  /** @param {number} dt @param {Rock[]} islands @param {Point} [wind] */
  fly(dt,islands,wind){
    if(this.loss)return;
    const c=this.controls,d=this.damage;
    const tail=d?1-.19*d.tail:1,wing=d?1-.14*d.wing:1;
    this.throttle=limit(this.throttle+c.power*dt*.36,0,1);
    this.fuel=Math.max(0,this.fuel-dt*(.42+.86*this.throttle+(d?d.tank*.8:0)));
    if(!this.fuel)this.throttle=0;
    this.bank=move(this.bank,c.roll*1.07*wing,dt*1.85*wing);
    this.pitch=move(this.pitch,c.pitch*.29*tail,dt*.63*tail);
    // Excess power goes into climb. Bank raises the stall speed.
    this.speed=limit(this.speed+dt*((29+60*this.throttle*(d?1-d.motor*.19:1)-(this.gear?5:0)-this.speed)*.29-9.81*Math.sin(this.pitch)-2.4*this.bank**2),19,102);
    this.stall=this.speed<(31+(d?d.wing:0))/Math.sqrt(Math.cos(this.bank));
    this.climb=this.speed*Math.sin(this.pitch)-(this.stall?12:0)+(wind?.y||0);
    this.heading=signed(this.heading+dt*9.81*Math.tan(this.bank)/this.speed/rad);
    const old={x:this.x,y:this.y,z:this.z};
    this.y+=this.climb*dt;
    this.x+=Math.sin(this.heading*rad)*this.speed*Math.cos(this.pitch)*dt;
    this.z+=Math.cos(this.heading*rad)*this.speed*Math.cos(this.pitch)*dt;
    if(wind){this.x+=wind.x*dt;this.z+=wind.z*dt}
    const hit=shadow(old,this,islands);
    if(hit)this.loss='Столкновение · '+hit;
    else if(this.y<5)this.loss='Потеря высоты в облаках';
    else if(Math.hypot(this.x,this.z)>6100)this.loss='Вне района патруля';
  }
}
/** Plot velocity comes exclusively from successive observations.
 * @param {Patrol} aircraft @param {Plot} track @param {number} now @param {Point} [wind] */
export function intercept(aircraft,track,now,wind){
  const age=Math.max(0,now-track.at);
  const x=track.x+track.vx*age-aircraft.x,z=track.z+track.vz*age-aircraft.z;
  const vx=track.vx-(wind?.x||0),vz=track.vz-(wind?.z||0);
  const speed=Math.max(aircraft.speed,42),v=speed**2-vx**2-vz**2;
  const dot=x*vx+z*vz;
  const lead=v>0?Math.min(50,(dot+Math.sqrt(dot**2+v*(x*x+z*z)))/v):0;
  return {heading:Math.round(azimuth(aircraft,{x:aircraft.x+x+vx*lead,z:aircraft.z+z+vz*lead})),
    height:Math.round(track.y/5)*5,range:Math.round(Math.hypot(x,z))};
}
/** @param {Patrol} a @param {Point} p @param {Rock[]} terrain */
export function inSight(a,p,terrain){
  return !a.loss&&Math.hypot(p.x-a.x,p.z-a.z)<194&&Math.abs(p.y-a.y)<32&&
    Math.abs(signed(azimuth(a,p)-a.heading))<42&&!shadow(a,p,terrain);
}
