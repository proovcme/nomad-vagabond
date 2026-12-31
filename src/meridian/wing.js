import {airframeKit,sides} from '../props/airframeKit.js';
import {deck} from '../content/cruiserHull.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {signed} from './crew.js';

// Folding-wing naval scout. X runs aft, wheel contacts are at Y=0.
function scout(scene,parent){
 const k=airframeKit(scene,'Рей · разведчик',true);
 const {fixed:f,oval,wing,rod,box,screw}=k;
 oval(f,'sea',1.45,0,[[-3.4,.42],[-3.15,.62],[-1.8,.72],[-.2,.69],[1.6,.54],[4.94,.13],[5.3,.04]]);
 oval(f,'ink',1.45,0,[[-3.54,.53],[-3.29,.72],[-2.8,.72]]);
 oval(f,'gold',1.45,0,[[-3.33,.75],[-3.22,.75]]);
 oval(f,'glass',2.03,0,[[-1.36,.06],[-.95,.49],[.9,.46],[1.64,.06]]);
 for(const x of [-.9,-.15,.64])oval(f,'navy',2.03,0,[[x-.049,.51],[x+.049,.51]]);
 for(const s of sides){
  wing(f,'linen',s,[[0,-2.16,.5,1.08,.38],[3.6,-1.89,.38,1.26,.31],[5.3,-1.64,.33,1.45,.19],[6,-1.22,-.38,1.51,.1]]);
  wing(f,'sea',s,[[0,3.13,5.25,1.54,.18],[1.98,3.78,5,1.68,.105],[2.35,4.27,4.74,1.68,.07]]);
  for(const x of [-1.97,-.71])rod(f,'navy',[x,1.21,.56*s],[-1.67,.31,1.42*s],.078);
  rod(f,'ink',[-1.67,.33,1.31*s],[-1.67,.33,1.54*s],.33,16);
  rod(f,'gold',[-1.67,.33,1.55*s],[-1.67,.33,1.58*s],.16,12);
  for(let i=0;i<5;i++)box(f,'gold',i*.134+2.1,1.47,.36*s,.066,.234,.046);
  rod(f,'navy',[4.14,1.5,0],[4.49,.18,0],.06);
 }
 wing(f,'sea',1,[[1.54,3.32,5.32,0,.2],[2.63,3.93,5.24,0,.15],[3.18,4.45,4.91,0,.068]],'gold',true);
 screw(-3.73,1.45,0,1.33,3);
 const a=k.finish();a.root.parent=parent;return a;
}
const R=119,departure=180,quarter=R*Math.PI/2,turn=departure+quarter*4,final=departure+R*2;
export const finish=turn+final-52;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function path(s){
 if(s<departure)return [s,0,0,0];
 if(s>=turn)return [final-(s-turn),0,Math.PI,0];
 const u=(s-departure)/R;
 if(u<Math.PI/2)return [departure+R*Math.sin(u),R*(Math.cos(u)-1),-u,-1];
 const a=u-Math.PI;
 return [final+R*Math.sin(a),-R*(1+Math.cos(a)),a,1];
}
export function sortie(){
 let s=8,speed=0,offset=0,rise=0,bank=0,v=0,vertical=0,target=37,braking=false;
 return function step(dt,keys){
  const k=key=>Number(keys.has(key));
  const free=s>=departure-55&&s<turn-28;
  if(free)target=clamp(target+dt*9*(k('KeyW')-k('KeyS')),29,45);
  const desired=braking?0:s>turn?clamp(20+(finish-s)*.046,20,37):target;
  speed+=clamp(desired-speed,-dt*(braking?10:4),dt*5.7);
  s+=dt*speed;
  if(s>=finish)braking=true;
  const [x,z,a,c]=path(s);
  const lateral=free?k('KeyA')-k('KeyD'):0;
  const pitch=free?k('ArrowUp')-k('ArrowDown'):0;
  v+=((free?lateral*10:-offset*1.14)-v)*Math.min(1,dt*3);
  vertical+=((free?pitch*9:-rise*1.14)-vertical)*Math.min(1,dt*3);
  offset=clamp(offset+v*dt,-36,36);rise=clamp(rise+vertical*dt,-26,45);
  const angle=Math.atan(speed*speed*c/(R*9.81));
  bank+=((angle+lateral*.28)-bank)*Math.min(1,dt*2);
  const h=Math.max(0,Math.min((s-68)*.22,74+rise,(finish-s)*.15));
  return {x:x-Math.sin(a)*offset,y:h,z:z+Math.cos(a)*offset,yaw:a+Math.atan2(v,speed+.01),bank,speed,
   pitch:h>0?(s>turn?-.14:s<390?.21:vertical*.022):0,
   label:s<68?'Разбег':s<departure?'Набор высоты':s<turn?'Поиск · держите створ':'Посадочная прямая',
   done:braking&&speed<.1};
 };
}
export function wing(scene,ship,p){
 let planes,run,pose,view,elapsed=0;
 const B=BABYLON,focus=new B.Vector3(),team=[];
 function put(){
  if(planes)return;
  planes=[0,1,2].map((_,i)=>{
   const a=scout(scene,ship);a.root.position.set(i?i*14+22:8,deck+.11,i===1?-6.65:i===2?6.65:0);
   a.root.rotation.y=Math.PI;
   if(i){a.root.position.x=40+i*14;a.root.position.z=-7.65;a.root.rotation.y=Math.PI/2}
   return a;
  });
 }
 return {
  launch(){put();run=sortie();elapsed=0;view=false;pose=run(0,new Set())},
  get flying(){return !!run},
  get pose(){return pose},
  toggle(){view=!view},
  fly(dt,keys,camera){
   elapsed+=dt;
   for(let n=dt;n>0;n-=1/60)pose=run(Math.min(n,1/60),keys);
   const a=planes[0],q=pose;
   a.root.position.set(q.x,deck+.11+q.y,q.z);
   a.root.rotation.set(q.bank,Math.PI-q.yaw,-q.pitch);
   a.tick(elapsed*8);
   const matrix=ship.computeWorldMatrix(true);
   const c=Math.cos(q.yaw),s=Math.sin(q.yaw),leash=view?-.38:18;
   B.Vector3.TransformCoordinatesFromFloatsToRef(q.x-leash*c,deck+q.y+(view?2.89:7.6),q.z-leash*s,matrix,camera.position);
   B.Vector3.TransformCoordinatesFromFloatsToRef(q.x+22*c,deck+q.y+q.pitch*15,q.z+22*s,matrix,focus);
   if(view){
    const cabin=a.root.computeWorldMatrix(true);
    B.Vector3.TransformCoordinatesFromFloatsToRef(-1.54,3.01,0,cabin,camera.position);
    B.Vector3.TransformCoordinatesFromFloatsToRef(-18,2.19,0,cabin,focus);
   }
   camera.setTarget(focus);camera.rotation.z=q.bank*(view?.98:.19);camera.fov=1.08;
   if(q.done){
    run=null;camera.rotation.z=0;
    a.root.rotation.set(0,Math.PI,0);a.root.position.set(8,deck+.11,0);
    if(p.berth.id==='horta')p.docket.meridian.west=true;
   }
  },
  update(t,m){
   if(signed(m)||m.west||m.cars)put();
   if(!p.berth||run){for(const person of team)person.root.setEnabled(false);return}
   for(let i=0;i<m.crew.length;i++){
    if(!team[i]){
     const person=buildGroundCrew(ship,m.crew[i],i+2,['mechanic','dispatch','marshal'][['Булонь-сюр-Мер','Дувр','Остров Уайт'].indexOf(m.crew[i])],{flags:false});
     person.root.position.set(16+i*10,deck+.11,-4.7);team.push(person);
    }
    const a=team[i];a.root.setEnabled(true);
    a.root.rotation.y=t*.041+i;poseGroundCrew(a,t+i,0,i===0);
   }
  },
  dispose(){for(const a of planes||[])a.dispose();for(const a of team)a.root.dispose()}
 };
}
