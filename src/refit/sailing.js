import {restoreSignal} from './wrecks.js';
import {Passage,clamp} from './passage.js';
const deg=180/Math.PI;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const compass=a=>String((Math.round(a*deg)%360+360)%360).padStart(3,'0')+'°';
const speed=54;
export class Sailing extends Passage{
 constructor(ports,save){
  super('signatures');
  this.ports=ports;this.phase='flight';this.free=true;
  this.choose(save?.target);
  this.x=this.to.x+260;this.y=this.to.y+78;this.z=this.to.z-65;
  this.stamps=new Set(ports.filter(v=>save?.stamps?.includes?.(v.id)).map(v=>v.id));
  this.visited=new Set(ports.filter(v=>save?.visited?.includes?.(v.id)).map(v=>v.id));
  this.signal=restoreSignal(save?.signal);
  this.serviced=(save?.serviced|0)&63;
  if(save?.port&&ports.some(v=>v.id===save.port)){
   this.berth=ports.find(v=>v.id===save.port);this.phase='search';
   Object.assign(this,{x:this.berth.x,y:this.berth.y,z:this.berth.z,yaw:this.berth.angle});
  }else if(save&&['x','y','z','yaw'].every(k=>Number.isFinite(save[k]))){
   this.x=clamp(save.x,-15000,15000);this.z=clamp(save.z,-15000,15000);
   this.y=clamp(save.y,-120,620);this.yaw=wrap(save.yaw);
  }
  this.lastPort=this.berth;
 }
 choose(id){
  this.to=this.ports.find(v=>v.id===id)||this.ports[0];
  this.pilot=false;this.notice='';
 }
 save(){
  const {x,y,z,yaw,serviced}=this;
  return {x,y,z,yaw,serviced,signal:this.signal,port:this.berth?.id,target:this.to.id,stamps:[...this.stamps],visited:[...this.visited]};
 }
 get ready(){
  return this.phase==='flight'&&Math.abs(this.dx)<=13&&Math.abs(this.dz)<=7&&
   Math.abs(this.dy)<=2.5&&Math.abs(wrap(this.yaw-this.to.angle))<.11&&this.norm<=2.4&&Math.abs(this.turn)<.04;
 }
 get bearing(){return wrap(-Math.atan2(this.dz,this.dx))}
 get instruction(){
  if(this.phase==='lines')return super.instruction;
  if(this.distance<75){
   if(this.ready)return 'В створе. Подайте швартовы.';
   const a=wrap(this.to.angle-this.yaw);
   if(Math.abs(a)>=.11)return 'Руль '+(a>0?'вправо':'влево')+' · выровняйте курс на '+compass(this.to.angle);
   if(Math.abs(this.dx)>13)return this.dx*this.to.face>0?'Малый ход вперёд':'Задний ход';
   if(Math.abs(this.dz)>7)return this.dz*this.to.face>0?'Левым бортом · Q':'Правым бортом · R';
   if(Math.abs(this.dy)>2.5)return this.dy>0?'Подъём · ↑':'Спуск · ↓';
   return 'Стоп машина · пробел';
  }
  const a=wrap(this.bearing-this.yaw);
  return 'Курс на причал '+compass(this.bearing)+' · '+(Math.abs(a)<.07?'так держать':(a<0?'влево ':'вправо ')+Math.round(Math.abs(a)*deg)+'°');
 }
 depart(){
  if(!this.berth)return;
  this.phase='flight';this.lastPort=this.berth;this.berth=null;
  this.drift=-2.4;this.throttle=0;this.pilot=false;
 }
 step(dt,keys){
  if(this.phase!=='flight'){
   super.step(dt,keys);
   if(this.phase==='search'&&!this.berth){
    this.berth=this.to;this.visited.add(this.to.id);
   }
   return;
  }
  this.time+=dt;
  const prevX=this.x,prevZ=this.z,prevY=this.y;
  const k=key=>Number(keys.has(key)),ahead=k('KeyW')-k('KeyS'),wheel=k('KeyD')-k('KeyA');
  const lift=k('ArrowUp')-k('ArrowDown'),slide=k('KeyQ')-k('KeyR'),brake=k('Space');
  if(wheel||lift||slide||ahead||brake)this.pilot=false;
  this.notice='';
  // Split the motion step. Turning axes rotate with the hull, not the chart.
  const wind=this.air||{x:0,z:0};
  for(let n=dt;n>0;n-=1/60){
   const h=Math.min(n,1/60),s=Math.sin(this.yaw),c=Math.cos(this.yaw);
   const along=this.dx*c-this.dz*s,side=this.dx*s+this.dz*c,d=this.distance;
   const cross=clamp((wind.z*c+wind.x*s)*.14,-2,2);
   let turn=wheel,up=lift*11,bow=slide*12;
   if(this.pilot){
    // On the last cable, turn parallel to the pier and use transverse thrust.
    const desired=d<92?this.to.angle:this.bearing,angle=wrap(desired-this.yaw);
    turn=clamp(angle*3.2-this.turn*2,-1,1);
    const hold=d>=92&&Math.abs(angle)>.68;
    this.throttle=hold?0:clamp((along*.33-this.speed*.57)/speed,-.45,1);
    bow=clamp(side*.38-this.drift*.52-cross,-12,12);
    up=clamp((this.dy+clamp((d-70)*.37,0,95))*.72-this.climb*.45,-13,13);
   }else this.throttle=brake?0:clamp(this.throttle+h*ahead*.47,-.45,1);
   const follow=(v,t,f)=>v+(t-v)*(1-Math.exp(-h*f));
   this.rudder=follow(this.rudder,turn,3.8);
   this.turn=follow(this.turn,this.rudder*.246,1.8);
   this.yaw=wrap(this.yaw+h*this.turn);
   this.speed=follow(this.speed,this.throttle*speed,brake?1.12:.45);
   this.drift=follow(this.drift,brake?0:bow+cross,1);
   this.climb=follow(this.climb,up,1.12);
   this.x+=h*(-this.speed*c+this.drift*s);
   this.z+=h*(-this.speed*s+this.drift*c);
   this.y=clamp(this.y+h*this.climb,-120,620);
  }
  if(this.clearance)this.clearance(this,dt,prevX,prevY,prevZ);
 }
}
