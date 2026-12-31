import {node,post,emissive,red,green,gold,steel,cream,light,black} from './steel.js';
import {forge} from '../refit/patina.js';
import {hulk} from '../refit/flotilla.js';
import {ships,lights} from './log.js';
import {current,rain,distance} from './control.js';
function vessel(scene,base,i){
 const n=node(scene,base,ships[i]),f=forge(scene,n,'Резервуары и жилая палуба');
 const paint=[red,green,steel][i%3];
 hulk(f,{x:0,z:0,l:71,b:12,h:17,skin:paint},true);
 for(let j=0;j<3;j++){
  const x=-43+j*22;
  f.pipe([x,0,0],[x,4.52,0],8.94,cream);
  f.hoop(x,4.56,0,17.92,.17,gold,'y');
  f.pipe([x,4,0],[x,5.63,0],2.55,green);
  for(const s of [-1,1]){
   f.pipe([x,5,s*2],[x,5,s*9.48],.3,red);
   f.pipe([x,5,s*9.4],[x,1.3,s*9.4],.29,red);
   f.pipe([x-9,1.28,s*9.4],[x+13,1.28,s*9.4],.29,red);
  }
 }
 for(const s of [-1,1]){
  f.pipe([30,13,s*4.82],[30,29,s*4.82],2.18,black);
  f.pipe([30,19,s*4.82],[30,23,s*4.82],2.24,red);
  for(let j=0;j<3;j++){
   f.rounded(26+j,2.38+4.5*j,0,31-3*j,4.72,17-j,paint);
   f.box(26+j,4.66+4.5*j,0,32-3*j,.36,18.3-j,cream);
   for(let k=-4;k<=4;k++)f.box(26+j+k*2.35,3.12+j*4.5,s*(8.51-j*.5),1.53,1.61,.12,(k+i)%4?light:black);
  }
  for(const x of [-36,38]){
   f.bar([x,-5,s*7],[x,-6,s*24],.63,green);
   f.hoop(x,-6,s*24,20.87,.37,steel,'y');
  }
  for(let j=0;j<4;j++){
   const x=45+j*4;
   f.box(x,3,s*3.4,4,6,6.53,j%2?cream:red);
   f.box(x,5,s*6.71,2.61,1.71,.14,steel);
   f.box(x,6,s*3.4,4.35,.49,7,green);
  }
 }
 for(let j=0;j<2;j++){
  const x=j?-13:-54;
  f.pipe([x,2,0],[x,26,0],.38,gold);
  f.pipe([x,23,-8],[x,23,8],.19,black);
  f.cloth([x,26,0],[x+6,25,.89],2.1,red);
  for(const s of [-1,1])f.pipe([x,24,0],[x+8*s,4,9*s],.085,steel);
 }
 for(let k=0;k<8;k++)f.pipe([-54,24,-6+k*1.7],[-13,24,-6+k*1.7],.055,black);
 const hull=f.finish();
 const rotors=[];
 for(const x of [-36,38])for(const s of [-1,1]){
  const pivot=node(scene,n,'Несущий винт',x,-5.71,s*24);
  if(rotors.length)rotors[0].getChildMeshes()[0].createInstance('Ротор').parent=pivot;
  else{
   const a=forge(scene,pivot,'Ступица');
   for(let j=0;j<3;j++){
    const u=j*Math.PI/3;a.bar([-9.7*Math.cos(u),0,-9.7*Math.sin(u)],[9.7*Math.cos(u),0,9.7*Math.sin(u)],.397,'#966744');
   }
   a.finish();
  }
  rotors.push(pivot);
 }
 const wet=node(scene,n,'Ливневый фронт'),r=forge(scene,wet,'Ливень');
 for(let j=0;j<136;j++){
  const x=Math.sin(128.42*j)*55,y=235*((j*.618)%1),z=18*Math.cos(16.34*j);
  r.bar([x,y,z],[x+4,y+12,z],.05,'#aedce1');
 }
 const drops=emissive(r.finish(),.66);
 const lamp=forge(scene,n,'Клапан');lamp.oval(-13,26.8,0,3.8,3.8,3.8,light);
 const pulse=emissive(lamp.finish(),1.92);
 return (m,t,d)=>{
  const side=i%2?-1:1;
  const row=Math.floor(i/2);
  n.position.set(side*(distance(i,t)+row*38),row*16-7+2*Math.sin(i+t*.24),57+row*87+21*Math.sin(t*.058+i));
  n.rotation.y=side*(.57-.14*row);n.rotation.z=.019*Math.sin(i+t*.34);
  pulse.setEnabled(m.valve===i&&m.water<24);drops.setEnabled(rain(i,t)&&d<680);
  wet.position.y=-((t*37)%24);
  if(d<790)for(const pivot of rotors)pivot.rotation.y=t*3.49*side;

 };
}
function underside(scene,base){
 const n=node(scene,base,'Изнанка',0,0,460);
 const f=forge(scene,n,'Потерянный порт'),lit=forge(scene,n,'Окна на нижней стороне');
 for(let j=-18;j<=18;j++){
  const x=j*44,z=43*Math.cos(j*2.64)+41;
  f.shape(BABYLON.VertexData.CreateCylinder({diameterTop:153,diameterBottom:65,height:168,tessellation:8}),x,231+27*Math.sin(j),z,'#263847');
  if(Math.abs(j)<2)continue;
  const h=57+54*(.5+.5*Math.sin(j*73.42));
  f.box(x,194-h/2,z,39,h+44,44,steel);
  f.box(x,159-h,z,27,42,37,green);
  f.pipe([x,146-h,z],[x,125-h,z],1,gold);
  for(let l=0;l<h-6;l+=8){
   f.box(x,158-l,z,41,2,46,black);
   for(let u=-2;u<=2;u++)if((j*l+u)%5)lit.box(x+u*6,154-l,z-22.29,3.36,3.41,1.13,light);
  }
 }
 for(let j=0;j<3;j++){
  // The helmsman faces +Z. Positive X is screen-left in this RH scene.
  const x=(1-j)*35;
  f.box(x,130,-75,31,168,26,steel);
  for(const s of [-1,1])f.box(x+s*15,109,-75,2,139,28,gold);
  for(let k=0;k<5;k++){
   const y=60+k*19;
   f.box(x,y,-89,22,17,3,black);
   if(k<lights[j])lit.box(x,y,-91,16,11,2,light);
  }
  f.box(x,43,-75,32,5,31,red);
  f.pipe([x,45,-75],[x,29,-75],1.7,gold);
 }
 f.finish();const windows=emissive(lit.finish(),1.62);
 return (m,t)=>{
  const u=current(m,t);
  n.position.y=(1-u)*215;
  windows.setEnabled(u>.58);
 };
}
export function flotilla(scene,base){
 const dial=post(scene,base,0,'N° 6');
 const f=forge(scene,base,'Лебёдка');
 for(const s of [-1,1]){
  const x=s*8;
  f.box(x,-4,12,5,9,24,red);
  f.pipe([x,1,7],[x,1,18],1.58,green);
  f.pipe([x,1,10],[x,9,10],.27,gold);
  f.pipe([x,8,10],[s*3,11,10],.14,steel);
  f.cloth([x,8,10],[x+2.55,7.63,9.88],1.22,red);
 }
 f.finish();
 const fleet=ships.map((_,i)=>vessel(scene,base,i)),sky=underside(scene,base);
 return (m,t,d)=>{dial(m.water/7-1.6,m.valve*.53-1.3,1.5-m.pump*.27);sky(m,t);for(const boat of fleet)boat(m,t,d)};
}
