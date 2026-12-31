import {forge} from '../refit/patina.js';
import {front,span} from './plan.js';
import {plaque} from '../props/shipInteriors.js';

export const ink='#182937',gold='#d79740',bone='#efd6aa',oak='#703b23',pane='#213e50';
export const finishes={
 works:['#8e3b2b','#17483e','#db9d59'],
 deco:['#ecd3a4','#194658','#b87d35'],
 liner:['#f0d7b6','#00676d','#d34934'],
 white:['#ede4ca','#295d83','#ca5636'],
 press:['#c9b896','#a32f1c','#212d37'],
 hull:['#5c7974','#842f28','#ebc083'],
 net:['#385f64','#993624','#efcf8e'],
 hanse:['#a45037','#304756','#e5ca9e']
};
const steel='#314956',rust='#7d3925';
export function platform(scene,node,style){
 const f=forge(scene,node,'Торговая пристань · консоли');
 const [,paint,trim]=finishes[style];
 for(const s of [-1,1]){
  f.box(s*7.61,-.51,0,11.02,.92,11.17,steel);
  for(let i=0;i<34;i++)f.box(s*7.6,-.062,(i-16.5)*.323,10.99,.12,.317,i%2?'#9a7354':'#946844');
  for(const z of [-5.4,0,5.4]){
   f.bar([s*1.86,-4.1,z],[s*12.7,-.7,z],.21,steel);
   f.bar([s*1.86,-4.12,z],[s*1.86,-.2,z],.25,rust);
   for(let j=1;j<=4;j++)f.bar([s*(1.86+2.17*j),-4.1+.68*j,z],[s*(1.86+2.17*j),-.6,z],.091,steel);
  }
  for(const t of [-1,1]){
   const z=t*span;
   for(const h of [.48,1.08])f.pipe([s*2,h,z],[s*5.2,h,z],.046,paint);
   for(const x of [2,3.55,4.76])f.pipe([s*x,-.29,z],[s*x,1.1,z],.052,steel);
   const pole=4.36*s;
   f.pipe([pole,-.21,z],[pole,4.22,z],.103,paint);
   f.oval(pole,4.43,z,.56,.73,.56,'#ffe395');
   f.oval(pole,4.72,z,.72,.23,.72,trim);
   f.bar([pole,3.55,z],[s*2.9,5.51,z],.073,steel);
  }
  f.box(0,5.52,s*span,10,.26,.23,paint);
  f.box(0,5.71,s*span,10,.12,.25,trim);
 }
 return f.finish();
}
function upper(f,area,pub,near){
 const k=area.style,[wall,paint,trim]=finishes[k];
 const n=(k==='net'||k==='hull'?1:k==='press'?3:2)+(pub?0:area.serial%2),H=4+3.03*n;
 const marine=k==='liner'||k==='white'||k==='hull';
 const pitched=k==='net'||k==='hanse'||k==='works';
 f.box(0,(4+H)/2,4,10,H-4,7.98,wall);
 f.box(0,H,4,10.49,.32,8.52,paint);
 if(pitched){
  const pitch=k==='works'?1.81:3.47;
  for(const s of [-1,1]){
   const q=BABYLON.Quaternion.RotationAxis(BABYLON.Axis.Z,-s*Math.atan2(pitch,5.42));
   f.shape(BABYLON.VertexData.CreateBox({width:Math.hypot(pitch,5.42)+.18,height:.24,depth:8.61}),s*2.71,H+.18+pitch/2,4,k==='net'?rust:ink,q);
   if(k==='works')for(let j=0;j<3;j++)f.pipe([s*3.23,H+2,4+j*.65],[s*3.23,H+2.6,4+j*.65],.176,oak);
  }
  const gable={positions:[-5,0,0,5,0,0,0,pitch,0],indices:[0,1,2,2,1,0],normals:[0,0,-1,0,0,-1,0,0,-1]};
  for(const z of [-.04,8.03])f.shape(gable,0,H,z,wall);
  f.box(3.23,H+.28,4.62,.92,3.62,1.96,rust);
  if(k==='hanse')for(let i=-5;i<=5;i++){
   const h=pitch*(1-Math.abs(i)/5)+.6;
   f.box(i*.91,H+h/2,-.18,.92,h,.24,wall);
   f.box(i*.91,H+h,-.19,1,.18,.38,trim);
  }
 }else{
  f.box(-2.44,H+.73,5.49,4.57,1.49,4,wall);
  f.box(-2.44,H+1.5,5.49,4.93,.18,4.17,trim);
  if(k==='press'){
   f.pipe([-3,H+1,4],[-3,H+7,4],.08,ink);
   f.cloth([-3,H+7,4],[.59,H+6.53,4.48],1.66,paint);
  }
 }
 if(!near)return;
 for(let j=0;j<n;j++){
  const y=5.52+j*3.03;
  if(marine||k==='press'){
   f.box(0,y,-.041,9.78,1.63,.18,pane);
   f.box(0,y-.92,0,10.24,.15,.43,paint);
   for(let i=-6;i<=6;i++)f.box(i*.78,y,-.155,.067,1.64,.1,bone);
   if(marine){
    const x=k==='white'?2:-2;
    f.rounded(x,y-1.21,-.37,5.91,.25,2.13,bone);
    for(const dy of [-.79,-.33])f.pipe([x-2.37,y+dy,-1.27],[x+2.37,y+dy,-1.27],.034,paint);
    for(let i=-3;i<=3;i++)f.pipe([x+i*.79,y-1.11,-1.27],[x+i*.79,y-.3,-1.27],.033,ink);
    for(const s of [-1,1])f.pipe([x+s*2.37,y-.32,-1.27],[x+s*2.37,y-.32,0],.035,paint);
   }
  }else for(let i=-2;i<=2;i++){
   const x=i*1.94;
   f.box(x,y,-.05,1.43,2.08,.22,trim);
   f.box(x,y,-.19,1.26,1.89,.12,(j+i+area.serial)%4?pane:'#ffba58');
   f.box(x,y,-.269,.077,1.87,.08,bone);
   f.box(x,y+.38,-.275,1.25,.075,.09,bone);
   f.box(x,y-1.06,-.2,1.62,.14,.43,bone);
   if(k==='deco')for(const s of [-1,1])f.box(x+s*.83,y,-.28,.116,3.08,.47,paint);
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const z=1.44+i*2.5;
   f.box(5.04*s,y,z,.16,1.92,1.72,trim);
   f.box(5.14*s,y,z,.08,1.73,1.53,pane);
   f.box(5.2*s,y,z,.08,1.73,.08,bone);
   f.box(5.21*s,y+.26,z,.08,.08,1.53,bone);
  }
 }
 if(k==='press'||k==='deco'){
  const x=k==='press'?-3.3:0;
  for(let i=-2;i<=2;i++){
   const h=H-2-Math.abs(i)*.61;
   f.box(x+i*.3,4+h/2,-.35,.266,h,.39,i%2?paint:trim);
  }
 }
 if(k==='hull'||k==='net')for(const u of [-2,0,2]){
  f.pipe([u,5.47,-.32],[u,5.47,-.54],.53,paint);
  f.hoop(u,5.47,-.571,.87,.104,gold,'z');
  f.pipe([u,5.47,-.55],[u,5.47,-.59],.37,pane);
 }
}
export function frontage(scene,parent,area,side,near){
 const pub=side===1,label=pub?area.pub:area.shop;
 const node=new BABYLON.TransformNode(label,scene);
 node.parent=parent;node.position.x=front*side;node.rotation.y=side*Math.PI/2;
 const f=forge(scene,node,label+' · фасад');
 const [wall,paint,trim]=finishes[area.style];
 upper(f,area,pub,near);
 f.box(0,3.53,4,10,1.04,8,paint);
 for(const s of [-1,1]){
  f.box(s*4.93,1.51,4,.16,3.06,8,wall);
  f.box(s*3.1,.38,.04,3.8,.73,.24,paint);
 }
 f.box(0,1.53,7.94,10,3.06,.16,wall);
 if(!near)f.box(0,1.52,0,9.9,3.05,.15,pane);
 else{
  for(const s of [-1,1]){
   for(const x of [1.23,4.74]){
    f.box(x*s,1.58,0,.26,3.17,.4,paint);
    for(const y of [.24,.76,2.52,2.97])f.box(x*s,y,0,.34,.11,.44,gold);
   }
   for(let j=0;j<5;j++)f.box((1.44+j*.765)*s,1.89,.01,.054,2.31,.1,paint);
   for(const y of [.75,2.41,2.92])f.box(3*s,y,0,3.58,.086,.18,trim);
   for(let i=0;i<9;i++){
    const x=s*(1.43+i*.39);
    f.bar([x,3.06,-.13],[x,2.7,-1.19],.098,i%2?paint:bone);
    f.bar([x+s*.19,3.06,-.13],[x+s*.19,2.7,-1.19],.098,i%2?paint:bone);
    f.oval(x+s*.095,2.63,-1.2,.39,.33,.079,i%2?paint:bone);
   }
  }
  for(const y of [3.02,4.04])f.box(0,y,-.19,10.27,.12,.56,trim);
  plaque(scene,node,label,label,[0,3.53,-.115],Math.PI,8.91,.89,paint);
  for(const s of [-1,1])f.box(s*1.16,1.33,.81,.116,2.63,1.61,oak);
 }
 f.finish();
 return node;
}
