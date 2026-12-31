import {forge,releaseFittings} from '../refit/patina.js';
import {gate} from '../refit/passage.js';
import {deck} from '../content/cruiserHull.js';
import {plaque} from '../props/shipInteriors.js';
import {halt} from './case.js';
const steel='#253742',jade='#19605d',cream='#eed2a0',coal='#151f25',rust='#943926',gold='#de9937',lit='#ffcb6e';
function group(scene,parent,name){
 const n=new BABYLON.TransformNode(name,scene);n.parent=parent;return n;
}
function carriage(scene,node,near){
 const train=group(scene,node,'Почтовый вагон на подвеске');
 const f=forge(scene,train,'Вагонная почта');
 for(const i of [-1,0,1]){
  const x=i*18.2;
  f.rounded(x,0,0,17.92,3.54,3.73,i?jade:rust);
  f.rounded(x,1.79,0,18.05,.44,3.99,steel);
  f.rounded(x,-1.69,0,17.96,.29,3.98,coal);
  for(const s of [-1,1]){
   const u=x+5.52*s;
   f.box(u,2.77,0,.53,1.99,.64,steel);
   f.box(u,3.45,0,3.12,.39,1.49,steel);
   for(const a of [-1,1])f.pipe([u+a*.98,3.92,-.55],[u+a*.98,3.92,.55],.45,gold);
   for(const h of [-.3,1.36])f.box(x,h,s*1.89,15.7,.084,.085,gold);
   for(let j=-4;j<=4;j++){
    const X=x+j*1.59;
    f.box(X,.56,1.882*s,1.28,1.3,.102,cream);
    f.box(X,.56,1.948*s,1.12,1.156,.09,(i+j)%4?lit:steel);
    if(near){
     f.box(X,.9,2.01*s,1.13,.061,.061,steel);
     if((i+j)%3)continue;
     f.oval(X,.52,2.023*s,.24,.31,.053,coal);
     f.oval(X,.17,2.023*s,.573,.45,.056,coal);
    }
   }
  }
  if(near)plaque(scene,train,'Почта',i===0?'LIGNE  318   •   HORTA':'P. T. T.',[x,-.85,-1.89],Math.PI,4.82,.73,i?steel:jade);
 }
 f.finish();return train;
}
function terminal(scene,root){
 const f=forge(scene,root,'Радиотелефон и ламповый усилитель');
 f.case(0,.64,24.3,2.4,1.29,.94,jade);
 f.case(0,1.81,24.26,1.87,1.31,.53,'#783c26');
 for(const x of [-.62,.62]){
  f.box(x,1.8,23.98,.49,.95,.092,steel);
  for(let i=-1;i<2;i++)for(let j=0;j<4;j++)f.pipe([x+i*.135,1.51+j*.179,23.935],[x+i*.135,1.51+j*.179,23.885],.053,j===2?lit:coal);
 }
 f.hoop(0,1.774,23.96,.564,.052,gold,'z');
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5;
  f.pipe([.217*Math.cos(a),1.774+.217*Math.sin(a),23.975],[.217*Math.cos(a),1.774+.217*Math.sin(a),23.912],.041,coal);
 }
 f.case(0,1.279,24,2.45,.09,1.19,'#713c22');
 f.pipe([0,2.23,23.67],[0,2.21,23.98],.049,gold);
 for(let j=0;j<20;j++){
  const v=i=>[1.04-.046*i,1.98-.51*Math.sin(i/20*Math.PI),23.72+.091*Math.sin(i*.48)];
  f.pipe(v(j),v(j+1),.015,coal);
 }
 f.finish();
 const hand=group(scene,root,'Бакелитовая трубка');
 const k=forge(scene,hand,'Трубка');
 k.case(0,0,0,.679,.097,.119,coal);
 for(const s of [-1,1]){
  k.pipe([s*.31,.042,0],[s*.31,-.15,0],.089,coal);
  k.pipe([s*.31,-.144,0],[s*.31,-.21,0],.121,gold);
 }
 k.finish();hand.position.set(0,2.286,23.66);
 const plug=forge(scene,root,'Перемычка');
 for(const x of [-.62,.62])plug.pipe([x,1.51,23.91],[x,1.51,23.67],.069,rust);
 for(let i=0;i<16;i++){
  const v=j=>[(j-8)*.0775,1.51-.18*Math.sin(j*Math.PI/16),23.67];
  plug.pipe(v(i),v(i+1),.018,rust);
 }
 const cable=plug.finish();
 plaque(scene,root,'Телефон','ПОЧТА   /   318',[0,.89,23.785],Math.PI,1.83,.38,coal);
 return d=>{hand.setEnabled(!d.heard);cable.setEnabled(d.visited)};
}
function yard(scene,a,near){
 const n=group(scene,null,'Нижний почтовый разъезд');
 n.position.set(a.x+gate,a.y+deck,a.z+a.end);
 const f=forge(scene,n,'Решётчатая эстакада');
 f.box(0,-1.07,13.4,12,2.12,27.23,steel);
 f.box(0,-.076,13.4,12.31,.153,27.4,'#a57144');
 const rotors=[];
 for(const side of [-1,1]){
  for(const h of [.48,1.06])f.pipe([side*5.49,h,0],[side*5.49,h,26],.055,gold);
  for(let i=0;i<=12;i++)f.pipe([side*5.49,0,i*2.15],[side*5.49,1.06,i*2.15],.04,steel);
  for(let i=0;i<5;i++){
   const z=2+i*5.27;
   f.pipe([side*5.1,-.24,z],[side*5.1,6,z],.17,jade);
   f.bar([side*5.1,4.37,z],[side*3.48,6,z],.098,gold);
   f.bar([side*5.1,6,z],[0,8.29,z],.17,steel);
   f.bar([side*5.1,6,z],[0,6,z],.094,jade);
   f.bar([side*2.6,6,z],[side*2.6,7.11,z],.083,steel);
   f.oval(side*4.28,5.46,z,.56,.63,.56,lit);
   f.pipe([side*4.28,5.72,z],[side*4.28,6,z],.046,steel);
  }
  for(const x of [1,3,5])f.pipe([side*x,8.33-x*.455,1],[side*x,8.33-x*.455,25],.085,jade);
  for(const u of [12,58]){
   const x=side*u;
   for(const s of [-1,1]){
    f.bar([x+4*s,-12,36.8],[x+.43*s,35,36.8],.36,jade);
    f.bar([x,-8,36.8],[x,26,36.8+s*1.1],.21,steel);
    for(let i=0;i<8;i++)f.bar([x+(4-.41*i)*s,-10+i*5,36.8],[x-(3.59-.41*i)*s,-5+i*5,36.8],.103,rust);
    f.pipe([x,35,32],[x+side*s*26,11,32],.106,gold);
   }
   f.bar([x,-7,32],[x,-7,36.8],.68,steel);
   f.bar([x,32,32],[x,32,36.8],.48,steel);
   f.box(x,33,32,5,4.41,4,rust);
   f.box(x,33.38,32,5.11,1.86,4.14,lit);
   f.box(x,35.6,32,6,.71,5,steel);
   f.pipe([x,34,32],[x,45,32],.095,steel);
   f.cloth([x,45,32],[x+3.31,44.74,32.51],1.53,rust);
   f.pipe([x,-14,32],[x,-6,32],1.57,steel);
   const rotor=group(scene,n,'Подъёмный винт');
   rotor.position.set(x,-13.7,32);
   const k=forge(scene,rotor,'Лопасти');
   for(let i=0;i<4;i++){
    const r=i*Math.PI/2;
    k.box(Math.cos(r)*4.57,0,-Math.sin(r)*4.57,8.92,.41,1.22,steel,r);
    k.box(Math.cos(r)*8.55,0,-Math.sin(r)*8.55,.877,.45,1.27,gold,r);
   }
   k.finish();rotors.push(rotor);
  }
 }
 for(const z of [29,35]){
  for(const y of [10.5,13])f.box(0,y,z,209,.33,.31,steel);
  for(let i=-26;i<26;i++)f.bar([i*4,i%2?13:10.5,z],[i*4+4,i%2?10.5:13,z],.095,gold);
 }
 for(let i=-12;i<=12;i++)f.box(i*8,10.55,32,.32,.35,6.11,steel);
 f.box(0,10.35,32,210,.48,.54,coal);
 f.box(0,-5,32,133,2.11,7,jade);
 for(const s of [-1,1])f.bar([s*4,-1,22],[s*14,-5,32],.54,steel);
 f.box(0,4.74,2,8.21,1.32,.42,jade);
 if(near){
  plaque(scene,n,'Станция','РАЗЪЕЗД   •   0',[0,4.74,1.76],Math.PI,8,1.21,jade);
  for(let i=0;i<54;i++)f.box(0,.006,.25+i*.49,11,.012,.02,coal);
  for(const s of [-1,1])for(let i=0;i<4;i++){
   f.case(s*4.27,.45,5+i*5,1.31,.89,2.82,oak);
   f.case(s*4.73,1.05,5+i*5,.25,.83,2.9,jade);
  }
 }
 f.finish();
 const relay=near?terminal(scene,n):null,train=carriage(scene,n,near);
 const arm=group(scene,n,'Входной семафор');arm.position.set(-5.1,4.91,22);
 const m=forge(scene,arm,'Крыло');m.case(1.34,0,0,2.91,.54,.22,rust);m.box(2.36,0,0,.36,.549,.234,cream);m.finish();
 return {node:n,near,update(t,d,run){
  rotors.forEach((v,i)=>v.rotation.y=(i%2?-1:1)*t*2.21);
  const open=d.sent==='air';
  arm.rotation.z=open?-.91:0;
  train.position.set(open?71*Math.sin(run*.112):0,6.68,32);
  relay?.(d);
 }};
}
const oak='#734630';
export function lowerLine(scene,p){
 let cell,depart;
 function dispose(){if(cell)releaseFittings(cell.node);cell=null}
 return {dispose,update(eye,t){
  if(!p.docket.connected||p.sea!=='north')return;
  const a=p.ports.find(v=>v.id===halt);
  const d=Math.hypot(eye.x-a.ox,eye.z-a.oz);
  const near=d<(cell?.near?494:380);
  if(cell&&(d>1900||near!==cell.near))dispose();
  if(!cell&&d<1690)cell=yard(scene,a,near);
  if(p.docket.sent)depart??=t;
  cell?.update(t,p.docket,t-(depart??t));
 }};
}
