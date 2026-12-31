import {stop,pierMove} from './handling.js';
import {gate,davit,starboard} from './passage.js';
import {deck,hangar} from '../content/cruiserHull.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const onSteps=p=>p.z>6.05&&p.z<=8.05&&p.x>=-5&&p.x<=6;
export class Boots{
 constructor(){
  this.x=6;this.z=-4.65;this.y=hangar;this.high=false;this.yaw=-Math.PI/2;this.pitch=-.12;
  this.distance=0;this.bob=0;this.keys=new Set();this.taps=new Set();this.path=[];
 }
 near(id){
  if(!id||onSteps(this))return false;
  const [x,z,high]=stop(id);
  return high===+this.high&&Math.hypot(x-this.x,z-this.z)<2.78;
 }
 route(id){
  if(!id)return [];
  if(id==='quay'&&this.pier&&this.high&&this.z<8.1&&this.travelOut){
   return [[this.x,3.84],[gate,3.84],[gate,49]];
  }
  if(id==='quay'&&this.pier&&this.travelOut&&this.z>=8.1)return this.z>=48?[]:[[gate,49]];
  if(id==='quay'&&this.pier&&!this.travelOut&&this.z<10)return [[gate,4.9]];
  if(this.near(id))return [];
  const [x,z,top]=stop(id),up=!!top;
  const path=[];
  if(this.pier&&this.high&&this.z>8.1){
   if(this.z>44){
    if(this.z>66&&Math.abs(this.x-gate)<2&&this.z>79)path.push([gate+4,this.z]);
    const q=path[0]?.[0]??this.x;
    const lane=q<0?-3:q>20?23:gate+4;
    if(this.z>66)path.push([lane,this.z],[lane,52]);
    else path.push([q,52]);
    path.push([gate,52]);
   }
   path.push([gate,4.9]);
   return path;
  }
  if(this.z< -5.62)path.push([this.x,0]);
  if(up!==this.high||onSteps(this)){
   const a=up?7.4:-6.6,b=up?-6.6:7.4;
   if(!onSteps(this)){
    if(this.z>5.85)path.push([this.x,4]);
    path.push([this.x,3.8],[a,3.8],[a,7.3]);
   }
   path.push([b,7.3],[b,3.8]);
  }else if(this.z>5.85)path.push([this.x,4]);
  path.push([x,up?4:-3.6],[x,z-Math.sign(z)*2.12]);
  return path;
 }
 move(dx,dz,log){
  if(this.cradle&&this.high&&Math.abs(this.x-starboard)<.89&&this.z+dz< -5.62){
   const x=this.x,z=this.z;this.z=clamp(z+dz,-14.98,-5.62);
   this.x=clamp(x+dx,starboard-.84,starboard+.84);
   this.distance+=Math.hypot(x-this.x,z-this.z);return;
  }
  if(this.cradle&&this.high&&Math.abs(this.x-davit)<.89&&this.z+dz>5.63){
   const x=this.x,z=this.z;this.z=clamp(z+dz,5.63,14.98);
   this.x=clamp(x+dx,davit-.84,davit+.84);
   this.distance+=Math.hypot(x-this.x,z-this.z);return;
  }
  if(this.pier&&this.high&&pierMove(this,dx,dz))return;
  const was=onSteps(this),px=this.x,pz=this.z;
  this.x=clamp(px+dx,-39,this.high?(log.sunforge?84:18):26);
  this.z=clamp(pz+dz,-5.62,5.63);
  // Side rails enclose the flight. Only the ends admit entry at their own level.
  if(pz+dz>5.63){
   if(was||(!this.high&&px>6&&px<8.05)||(this.high&&px<-5&&px>-7.51)){
    this.z=clamp(pz+dz,was?6.48: -5.62,8);
    if(!was&&pz<6.45&&this.x>=-5&&this.x<=6)this.x=px;
    if(!was&&this.z>6.05)this.x=this.high?Math.max(-7.49,this.x):Math.min(8.04,this.x);
   }
  }
  if(was)this.z=clamp(pz+dz,6.48,8);
  if(this.z>6.05&&!onSteps(this))this.high=this.x<0;
  if(onSteps(this))this.y=hangar+(6-this.x)*(deck-hangar)/11;
  else this.y=this.high?deck:hangar;
  if(!this.high){
   if(Math.abs(this.x+3)<1.32&&this.z< -4.74)this.z=-4.74;
   if(log.earlycall==='fly'&&this.x> -39.5&&this.x< -32.3&&this.z> -2.95){
    if(pz<=-2.95)this.z=-2.95;else this.x=px;
   }
   if(log.matches==='seal'&&Math.abs(this.x-15)<1.76&&this.z< -5.19)this.z=-5.19;
  }
  this.distance+=Math.hypot(this.x-px,this.z-pz);
 }
 step(dt,id,log){
  const key=k=>+this.keys.has(k),guide=key('KeyG')&&id;
  if(!guide||this.goal!==id){this.path=[];this.goal=id}
  const dx=key('KeyD')-key('KeyA'),dz=key('KeyW')-key('KeyS');
  this.yaw+=dt*2*(key('ArrowRight')-key('ArrowLeft'));
  this.pitch=clamp(this.pitch+dt*(key('ArrowUp')-key('ArrowDown')),-1.24,1.24);
  let speed=(guide||key('ShiftLeft'))?6.6:3.85;
  if(onSteps(this))speed*=.66;
  const before=this.distance;
  for(let t=dt;t>0;t-=1/60){
   let u=Math.min(t,1/60)*speed;
   if(guide){
    if(id==='quay'&&this.travelOut&&this.z>=48)break;
    if(!this.path.length)this.path=this.route(id);
    const [x,z]=this.path[0]||stop(id);
    const distance=Math.hypot(x-this.x,z-this.z);
    const diff=Math.atan2(z-this.z,x-this.x)-this.yaw;
    this.yaw+=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-u*.8,u*.8);
    this.pitch+=((onSteps(this)?(stop(id)[2]?.39:-.54):this.near(id)?-.17:-.07)-this.pitch)*u*2;
    if(!this.path.length)break;
    if(distance<.08){this.path.shift();continue}
    u=Math.min(1,u/distance);
    this.move((x-this.x)*u,(z-this.z)*u,log);
   }else if(dx||dz){
    u/=Math.hypot(dx,dz);
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw);
    this.move(u*(dz*c-dx*s),u*(dz*s+dx*c),log);
   }else break;
  }
  this.bob+=(Number(this.distance>before)-this.bob)*Math.min(1,dt*10);
 }
 look(camera,m,focus){
  const V=BABYLON.Vector3,h=this.y+1.66+.033*this.bob*Math.sin(4*this.distance);
  V.TransformCoordinatesFromFloatsToRef(this.x,h,this.z,m,camera.position);
  V.TransformCoordinatesFromFloatsToRef(this.x+4*Math.cos(this.yaw),h+4*Math.tan(this.pitch),this.z+4*Math.sin(this.yaw),m,focus);
  camera.fov=1.09;camera.setTarget(focus);
 }
}
export function input(el,boots,action){
 const controller=new AbortController(),opt={signal:controller.signal,capture:true};
 const moves=['KeyT','KeyL','Space','KeyQ','KeyR','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','KeyG'];
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(moves.includes(e.code)){
   boots.keys.add(e.code);
   if(!e.repeat&&el.dataset.phase==='flight')boots.taps.add(e.code);
  }
  else if(['KeyE','KeyF','KeyV','Escape','KeyJ','Digit1','Digit2','Digit3','Digit4','Digit5'].includes(e.code)){
   if(!e.repeat)action(e.code);
  }else return;
  e.preventDefault();e.stopImmediatePropagation();
 },opt);
 window.addEventListener('keyup',e=>boots.keys.delete(e.code),opt);
 window.addEventListener('blur',()=>{boots.keys.clear();boots.taps.clear()},{signal:controller.signal});
 let drag=null;
 el.addEventListener('pointerdown',e=>{
  if(e.target.dataset.walk){
   boots.keys.add(e.target.dataset.walk);
   if(el.dataset.phase==='flight')boots.taps.add(e.target.dataset.walk);
   e.target.setPointerCapture(e.pointerId);
  }else if(e.target===el){
   drag=e;el.setPointerCapture(e.pointerId);
  }
 });
 el.addEventListener('pointermove',e=>{
  if(drag?.pointerId!==e.pointerId)return;
  boots.yaw+=(e.clientX-drag.clientX)*.005;
  boots.pitch=clamp(boots.pitch-(e.clientY-drag.clientY)*.005,-1.24,1.24);drag=e;
 });
 el.addEventListener('lostpointercapture',e=>{
  if(drag?.pointerId===e.pointerId)drag=null;
  boots.keys.delete(e.target.dataset.walk);
 });
 return ()=>controller.abort();
}
