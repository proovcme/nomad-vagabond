import {repairs} from './voyages.js';

// Origin on the reef. Local -X is ahead, +Z to port. Distances in metres.
// The landing slot is the ship's centre, not the bollard on the pier.
export const berths=[
 [0,0,38],[-465,-38,46],[-1010,-102,58],[-1510,-132,50],
 [-2110,-188,37],[-2580,-245,53]
].map(([x,z,y],i)=>({x,z,y,id:repairs[i]}));
export const cargo={
 signatures:['Разъезд № 9','Патрон станка','Старый токарь оставил трёхкулачковый патрон под стрелой крана. Ищите жёлтый крюк.',2],
 earlycall:['Почтовый маяк','Лампа Френеля','На маяке выдали запасную лампу для посадочных огней. Кладовщик унёс её под медный купол.',0],
 sunforge:['Стекольный остров','Слюдяной щиток','Без щитка нельзя подходить к ферме. Стекольщики остужают слюду у цистерны.',1],
 matches:['Нижняя гряда','Штуцер пробоотборника','Крановщик принял посылку врача. На верстаке у крюка ищите бронзовый штуцер.',2],
 friday:['Плавучая почта','Лимб визира','Лимб занесли в опись на год раньше выпуска. В последней строке чертёж купола.',0]
};
// The walkable pier faces the ship's port rail.
export const shafts=[-3,-57,49];
export const gate=10.4, davit=-8.55, starboard=15.8;
export function stationBit(p){return 1<<(p.shaft+(p.right?3:0))}
export const racks=[[-9,65,'Павильон'],[29,65,'Цистерна'],[10,78,'Кран']];
export const clamp=(n,l,h)=>Math.max(l,Math.min(n,h));
const ease=t=>t*t*(3-2*t);
const steer=(v,g,k,h)=>v+(g-v)*(1-Math.exp(-h*k));
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t));
export class Passage{
 constructor(id,saved){
  this.index=repairs.indexOf(id);
  this.to=berths[this.index];this.from=berths[Math.max(0,this.index-1)];
  this.order=cargo[id];
  const {x,z,y}=this.from;
  Object.assign(this,{x,z,y,speed:0,drift:0,climb:0,yaw:0,turn:0,throttle:0,rudder:0,
   phase:this.index?'bridge':'reef',paused:false,pilot:false,time:0,wind:0,notice:'',opened:0,part:'',lower:0,fixed:0,hoist:0,shaft:0,right:false,serviced:0});
  if(!saved||saved.id!==id)return;
  if(!this.index){
   this.fixed=clamp(saved.fixed|0,0,4);this.serviced=saved.serviced&63;
   const lift=saved.lift;
   if(lift&&Number.isFinite(lift.lower)){
    this.right=!!lift.right;
    this.lower=clamp(lift.lower,0,1);
    this.shaft=this.right||this.fixed===4?clamp(lift.shaft|0,0,2):0;
    this.destination=this.right||this.fixed===4?clamp(lift.destination|0,0,2):0;
    this.hoist=Math.sign(lift.hoist|0);
    if(this.lower>0&&this.lower<1&&!this.hoist)this.hoist=1;
    this.paused=this.hoist!==0;
   }
   return;
  }
  if(saved.phase==='flight'&&['x','y','z','yaw'].every(k=>Number.isFinite(saved[k]))){
   this.phase='flight';this.x=clamp(saved.x,this.to.x-230,this.from.x+175);
   this.z=clamp(saved.z,this.to.z-240,this.from.z+35);
   this.y=clamp(saved.y,30,125);this.yaw=wrap(saved.yaw);
  }
  if(['search','return','install','job'].includes(saved.phase)){
   this.phase=saved.phase;this.x=this.to.x;this.z=this.to.z;this.y=this.to.y;
   this.opened=saved.opened&7;
   if(this.phase==='return'||this.phase==='install')this.part=this.order[1];
  }
 }
 save(){
  const {phase,x,y,z,yaw,opened,fixed,serviced}=this;
  const {lower,hoist,shaft,destination}=this;
  const lift=this.index?undefined:{lower,hoist,shaft,destination,right:this.right};
  return {id:this.to.id,lift,phase:phase==='lines'?'flight':phase,x,y,z,yaw,opened,fixed,serviced};
 }
 get atWheel(){return this.phase==='flight'||this.phase==='lines'}
 get moored(){return ['search','return','install','job'].includes(this.phase)}
 get rope(){return this.moored?1:this.phase==='lines'?ease(this.elapsed/4):0}
 get dx(){return this.x-this.to.x}
 get dz(){return this.to.z-this.z}
 get dy(){return this.to.y-this.y}
 get distance(){return Math.hypot(this.dx,this.dz)}
 get norm(){return Math.hypot(this.speed,this.drift,this.climb)}
 get ready(){
  return this.phase==='flight'&&Math.abs(this.dx)<=13&&Math.abs(this.dz)<=7&&
    Math.abs(this.dy)<=2.5&&Math.abs(this.yaw)<.11&&this.norm<=2.4&&Math.abs(this.turn)<.04;
 }
 get instruction(){
  if(this.phase==='lines')return 'Выбирают концы. Подождите, пока боцман уложит сходни.';
  if(this.ready)return 'В створе. Подайте бросательные концы.';
  if(this.distance>85)return 'Держите полосатую мачту в поле зрения. Сбавляйте ход за 85 м.';
  if(Math.abs(this.yaw)>=.11)return 'Выровняйте борт по причалу. Курс 000° ± 6°.';
  if(Math.abs(this.dx)>13)return this.dx<0?'Дайте задний ход.':'Продолжайте малым ходом.';
  if(Math.abs(this.dz)>7)return this.dz>0?'Подрулите влево · Q':'Подрулите вправо · R';
  if(Math.abs(this.dy)>2.5)return this.dy>0?'Поднимитесь · ↑':'Снижайтесь · ↓';
  return 'Погасите ход до 2,4 м/с · пробел.';
 }
 sail(){
  if(this.phase!=='bridge')return false;
  this.phase='flight';return true;
 }
 moor(){
  if(!this.ready)return false;
  this.phase='lines';this.elapsed=0;this.pilot=false;
  this.capture=[this.x,this.y,this.z,this.yaw];return true;
 }
 find(i){
  if(this.phase!=='search'||!racks[i])return;
  this.opened|=1<<i;
  if(i===this.order[3])this.notice='По описи всё сходится. ';
  else this.notice=['В журнале только печать. ','Ветошь пахнет керосином. ','Под брезентом цепной гак. '][i];
 }
 step(dt,keys){
  this.time+=dt;
  if(this.hoist&&!this.paused){
   this.lower=clamp(this.lower+dt*this.hoist/(this.shaft?12:this.right?8:6.4),0,1);
   if(this.lower===0&&this.destination){
    this.shaft=this.destination;this.destination=0;this.hoist=1;
   }else if(this.lower===0||this.lower===1)this.hoist=0;
  }
  if(this.phase==='lines'){
   this.elapsed=Math.min(4,this.elapsed+dt);
   const u=this.rope,[x,y,z,a]=this.capture;
   this.x=x+(this.to.x-x)*u;this.y=y+(this.to.y-y)*u;this.z=z+(this.to.z-z)*u;this.yaw=a+wrap((this.to.angle||0)-a)*u;
   this.speed*=Math.exp(-dt*3);this.climb=this.drift=this.turn=this.throttle=this.rudder=0;
   if(u===1){this.phase='search';this.speed=0}
   return;
  }
  if(this.phase!=='flight')return;
  const key=k=>+keys.has(k);
  const ahead=key('KeyW')-key('KeyS'),helm=key('KeyD')-key('KeyA'),lateral=key('KeyQ')-key('KeyR');
  const lift=key('ArrowUp')-key('ArrowDown'),brake=key('Space');
  if(ahead||helm||lateral||lift||brake)this.pilot=false;
  this.wind=.62*Math.sin(this.time*.31)+.35*Math.cos(this.x*.03);
  this.notice='';
  for(let n=dt;n>0;n-=1/60){
   const h=Math.min(n,1/60),c=Math.cos(this.yaw),s=Math.sin(this.yaw);
   const along=this.dx*c-this.dz*s,side=this.dx*s+this.dz*c;
   let bow=lateral*6,vertical=lift*3.4,steering=helm;
   if(this.pilot){
    const target=clamp(-Math.atan2(this.dz,Math.max(55,this.dx)),-.25,.25)*clamp((this.dx-95)/85,0,1);
    steering=clamp(wrap(target-this.yaw)*4.1-this.turn*2,-1,1);
    this.throttle=clamp((along*.39-this.speed*.44)/27,-.45,1);
    bow=clamp(side*.39-this.drift*.56-this.wind,-6,6);
    vertical=clamp(this.dy*.65-this.climb*.47,-3.4,3.4);
   }else this.throttle=brake?0:clamp(this.throttle+h*ahead*.57,-.45,1);
   this.rudder=steer(this.rudder,steering,3.6,h);
   this.turn=steer(this.turn,this.rudder*.147,1.72,h);
   this.yaw=wrap(this.yaw+h*this.turn);
   this.speed=steer(this.speed,this.throttle*27,brake?.98:.43,h);
   this.drift=steer(this.drift,brake?0:bow+this.wind,.91,h);
   this.climb=steer(this.climb,vertical,1.16,h);
   this.x+=h*(-this.speed*c+this.drift*s);
   this.z+=h*(-this.speed*s+this.drift*c);
   this.y=clamp(this.y+h*this.climb,30,125);
   // Three swept hull stations protect the bow, waist and stern at the quays.
   for(const port of [this.from,this.to]){
    if(!this.index||port===berths[0])continue;
    for(const dx of [-92,0,82]){
     if(Math.abs(this.x+dx*c-port.x)>128)continue;
     const edge=port.z+11-dx*s;
     if(this.z<=edge)continue;
     this.z=edge;this.drift=Math.min(0,this.drift);this.speed*=Math.exp(-4*h);
     this.notice='Кранцы под нагрузкой. Отойдите вправо.';
    }
   }
   const x=clamp(this.x,this.to.x-230,this.from.x+175),z=clamp(this.z,this.to.z-240,this.from.z+35);
   if(x!==this.x||z!==this.z){
    this.x=x;this.z=z;this.speed*=Math.exp(-4*h);this.notice='Край фарватера. Поверните к створу.';
   }
  }
 }
}
