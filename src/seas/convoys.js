import {forge,releaseFittings} from '../refit/patina.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {marketId} from './exchange.js';
import {hulk} from '../refit/flotilla.js';

const iron='#1e3843',brick='#9b3b29',gold='#e9aa45',cream='#ecd39c',haze='#5b7376';
const stages=['Азор','Арава','Пара','Иволга'];
const gate={atlantic:{x:1720,z:-3910,y:230},north:{x:390,z:480,y:230},channel:{x:1560,z:345,y:230}};
export function stations(ports){
 return new Map(ports.map(a=>[marketId(a.id),{x:a.x+125,z:a.z-55,y:a.y+34}]));
}
// A single passage number and hold survive crossing the chart seam.
export function position(r,sea,harbours,time){
 let a=harbours.get(r.from),b=harbours.get(r.to);
 if(!a&&!b)return null;
 let u=r.load?Math.min(1,Math.max(0,(time-r.depart)/r.duration)):0;
 if(!a||!b){
  if(a&&u>=.5||b&&u<.5)return null;
  u=a?u*2:u*2-1;
  a??=gate[sea];b??=gate[sea];
 }
 const ease=u*u*(3-2*u);
 // Hold at separate mooring buoys clear of the carrier approach.
 const stage=r.packet?stages.indexOf(r.name):-1;
 const shift=stage<0?0:stage*100-362;
 const altitude=r.packet?265+stage*39:260+(r.name==='Фарн'?56:r.duration<90?28:0);
 const t=Math.min(1,Math.min(u,1-u)*5);
 return {x:a.x+(b.x-a.x)*ease+shift,z:a.z+(b.z-a.z)*ease+(stage<0?0:-65-stage*82),
  y:(a.y+(b.y-a.y)*ease+(stage<0?0:15+stage*19))*(1-t)+altitude*t,
  yaw:Math.atan2(b.z-a.z,a.x-b.x)};
}
function launch(scene,root,guard,local){
 const B=BABYLON,n=new B.TransformNode(guard?'Сторожевик':'Пакетбот',scene);
 n.parent=root;n.scaling.setAll(local?.38:guard?.59:.77);
 const f=forge(scene,n,'Рейсовый корпус');
 hulk(f,{x:0,z:0,l:44,b:6.5,h:8,skin:guard?haze:iron},true);
 for(let j=0;j<3;j++){
  const w=17-3*j;
  f.rounded(15,1.5+j*3,0,w,3,10-j,guard?haze:cream);
  f.rounded(15,3+j*3,0,w+1,.18,11-j,iron);
  for(const s of [-1,1])for(let i=-2;i<=2;i++)f.box(15+i*2.18,1.89+j*3,s*(5.03-j*.5),1.58,1.29,.13,iron);
 }
 for(const s of [-1,1]){
  f.pipe([-32,1,s*5.19],[29,1,s*5.19],.08,cream);
  for(let j=-31;j<=29;j+=4)f.pipe([j,0,s*5.19],[j,1.08,s*5.19],.074,iron);
 }
 f.bore([20,8,0],[20,15,0],1.81,guard?iron:brick,1.52);
 f.pipe([20,12,0],[20,13,0],1.89,cream);
 f.bore([20,14,0],[20,15.2,0],1.97,iron,1.5);
 for(const x of [-21,13]){
  f.pipe([x,0,0],[x,18,0],.17,gold);
  f.bar([x,15,-4],[x,15,4],.103,iron);
  for(const t of [-1,1])f.pipe([x,16,0],[x-8,0,t*4],.052,iron);
 }
 f.pipe([-21,18,0],[13,18,0],.05,iron);
 f.cloth([13,17,0],[17,16.79,.57],1.81,brick);
 if(guard){
  for(const x of [-30,-12,28]){
   f.pipe([x,0,0],[x,2.4,0],2.96,iron);
   f.rounded(x,2.98,0,7,3,5.8,haze);
   for(const z of [-1,1])f.bore([x,3.54,z],[x+(x<0?-11:11),4.75,z],.41,iron,.25);
  }
 }else{
  for(const x of [-27,-14,-2])f.box(x,.46,0,10.66,.92,9.3,brick);
  f.bar([-21,3,0],[-8,10,0],.32,gold);
  f.pipe([-21,16,0],[-8,10,0],.068,iron);
 }
 f.finish();
 const mat=new B.StandardMaterial('Винты каравана',scene);mat.diffuseColor.set(.19,.168,.126);
 installLiftPropellers(n,[-25,19].map(x=>({x,y:-3,offset:12,radius:5.76,anchorY:-1,anchorZ:4})),{mount:mat,blade:mat});
 return n;
}
function build(scene,r){
 const root=new BABYLON.TransformNode(r.name,scene),local=r.duration<90;
 const boat=launch(scene,root,false,local),cargo=[];
 if(!local){
  const guard=launch(scene,root,true,false);
  guard.position.set(-49,11,-52);
 }
 for(let i=0;i<3;i++){
  const f=forge(scene,boat,'Партия '+i),x=-27+i*12.5;
  for(const s of [-1,1]){
   f.case(x,2.53,s*2.41,9.5,3.42,4.46,i%2?gold:cream);
   for(const u of [-3,3])f.box(x+u,2.54,s*2.41,.25,3.6,4.6,iron);
  }
  cargo.push(f.finish());
 }
 return {root,cargo};
}
export function lineService(scene,p){
 const active=new Map(),quays=stations(p.ports);
 p.harbourPoints=quays;
 return {update(time,eye){
  for(const r of p.exchange.state.routes){
   const q=position(r,p.sea,quays,time);
   const d=q?Math.hypot(q.x-eye.x,q.z-eye.z):Infinity;
   let ship=active.get(r);
   if(d>1320&&ship){releaseFittings(ship.root);active.delete(r);continue}
   if(!ship&&d<1050){ship=build(scene,r);active.set(r,ship)}
   if(!ship)continue;
   ship.root.position.set(q.x,q.y+.7*Math.sin(time*.82),q.z);
   ship.root.rotation.set(.022*Math.sin(time*.5),q.yaw,.012*Math.cos(time*.7));
   for(const [i,m] of ship.cargo.entries())if(m.isEnabled()!==(i<(r.load?.lots||0)))m.setEnabled(i<(r.load?.lots||0));
  }
 },dispose(){for(const v of active.values())releaseFittings(v.root);active.clear()}};
}
