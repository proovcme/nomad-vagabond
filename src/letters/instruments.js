import {forge} from '../refit/patina.js';
import {print,plaque} from '../props/shipInteriors.js';
import {sites} from './case.js';
import {gate} from '../refit/passage.js';
import {centre} from '../quays/plan.js';
const dark='#173445',paint='#206162',gold='#de9c42',bone='#eed4a6',rubber='#171f25',rust='#943729';
function hinge(scene,parent,x,y,z){
 const n=new BABYLON.TransformNode('Подвижная часть',scene);
 n.parent=parent;n.position.set(x,y,z);return n;
}
function photograph(scene,node,f){
 f.case(0,1.76,0,2.13,1.34,.34,dark);
 f.box(0,1.79,-.193,1.975,1.151,.06,gold);
 for(const x of [-1,1]){
  f.pipe([x*.96,1.12,-.36],[x*.96,2.48,-.36],.059,gold);
  f.pipe([x*.96,2.39,-.36],[x*.96,2.58,-.36],.092,rust);
 }
 const frames=[5,6,7].map(i=>print(scene,node,'Стекло № '+i,[0,1.8,-.231],[0,Math.PI,0],1.86,1.063,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#2c424a');grad.addColorStop(.63,'#e6bf83');grad.addColorStop(1,'#69423a');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  circle(222,144+i*12,87,'#fff6ca');
  c.fillStyle='#283b41';c.beginPath();c.moveTo(0,440);
  for(let j=0;j<=32;j++)c.lineTo(j*24,274+Math.sin(j*.29)*50+8*Math.cos(j*.85));
  c.lineTo(w,h);c.fill();
  for(let j=0;j<21;j++)circle(557+j*10,152-3*j,12+j*.86,'#fff0c644');
  if(i===7){
   c.fillStyle='#152a34';c.fillRect(104,158,590,154);
   c.fillStyle='#ceab77';c.fillRect(112,164,574,8);c.fillRect(112,261,574,5);
   for(let j=0;j<7;j++)c.fillRect(128+j*79,184,64,62);
   for(const [x,y,r] of [[311,207,14],[389,220,10]]){
    circle(x,y,r,'#152a34');circle(x,y+30,r*1.52,'#152a34');
   }
   for(const x of [180,218,588,626])circle(x,310,17,'#121f2b');
   c.fillStyle='#fbdda6';c.font='bold 34px monospace';c.fillText('02:17',438,300);c.font='italic 38px Georgia';c.fillText('Лиз',169,300);
  }else if(i===6){
   c.fillStyle='#4b3b37';c.beginPath();c.moveTo(0,0);c.lineTo(128,0);c.lineTo(301,h);c.lineTo(0,h);c.fill();
  }
  for(let j=0;j<2;j++){c.fillStyle='#faf9d627';c.beginPath();c.moveTo(360+j*110,0);c.lineTo(420+j*110,0);c.lineTo(180+j*110,h);c.lineTo(120+j*110,h);c.fill()}
  c.strokeStyle='#f6d8a8';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24);
  c.fillStyle='#ffdf9a';c.font='bold 31px Georgia';c.fillText('BELLEVUE    /    '+i,38,h-32);
 },768,440));
 return (d,v)=>frames.forEach((m,i)=>m.setEnabled(i===(d.photo?7:v.plate||5)-5));
}
function scale(scene,node,f){
 f.pipe([0,.98,0],[0,2.36,0],.086,gold);
 f.case(0,1.39,0,.4,.77,.32,paint);
 f.pipe([0,2.1,-.28],[0,2.1,.15],.143,paint);
 f.box(0,2.41,.03,1.32,.35,.08,dark);
 for(let i=-6;i<=6;i++)f.box(i*.091,2.4,-.031,.02,i%3?.103:.23,.04,bone);
 const beam=hinge(scene,node,0,2.1,-.197);
 const k=forge(scene,beam,'Коромысло');
 k.bar([-1,0,0],[1,0,0],.044,gold);k.bar([0,0,-.11],[0,.47,-.11],.026,rust);k.finish();
 const pans=[-1,1].map(s=>{
  const n=hinge(scene,node,s*.846,2.1,-.21);
  const a=forge(scene,n,'Чаша');
  for(const u of [-1,1])a.pipe([0,0,0],[u*.33,-.669,0],.012,gold);
  a.oval(0,-.68,0,.81,.083,.69,gold);
  a.case(0,-.55,0,.455,.219,.42,s>0?dark:rust);
  a.finish();
  plaque(scene,n,'Гири',s>0?'12 т':'8 т',[0,-.544,-.223],Math.PI,.41,.162,dark);
  return n;
 });
 const w=forge(scene,pans[0],'Довесок');
 w.pipe([0,-.435,0],[0,-.287,0],.14,gold);w.hoop(0,-.24,0,.12,.028,gold,'z');
 const extra=w.finish();
 return (d,v)=>{
  const a=(d.scale?0:v.mass===8?.212:v.mass===2?-.106:-.212);
  beam.rotation.z=a;
  pans.forEach((pan,i)=>pan.position.set((i?1:-1)*.846*Math.cos(a),2.1+(i?1:-1)*.846*Math.sin(a),-.21));
  extra.setEnabled(!!(d.scale||v.mass));
 };
}
function clocks(scene,node,f){
 const hands=[];
 for(const s of [-1,1]){
  const x=s*.511;
  f.pipe([x,1.77,.19],[x,1.77,-.18],.49,paint);
  f.hoop(x,1.77,-.19,.922,.074,gold,'z');
  f.pipe([x,1.77,-.18],[x,1.77,-.22],.42,bone);
  for(let i=0;i<60;i++){
   const a=i*Math.PI/30,r=i%5?.011:.022;
   f.pipe([x+Math.sin(a)*.37,1.77+Math.cos(a)*.37,-.23],[x+Math.sin(a)*.37,1.77+Math.cos(a)*.37,-.246],r,dark);
  }
  plaque(scene,node,'Часы',s<0?'ВЕРХНИЙ':'НИЖНИЙ',[x,1.166,-.29],Math.PI,.862,.19,dark);
  for(const slow of [true,false]){
   const n=hinge(scene,node,x,1.77,slow?-.26:-.288);
   const v=forge(scene,n,'Стрелка часов');v.box(0,slow?.103:.162,0,slow?.055:.029,slow?.21:.334,.027,slow?dark:rust);v.finish();
   hands.push({n,slow,s});
  }
 }
 return d=>hands.forEach(({n,s,slow})=>{
  const minutes=(d.connected?137:426)-(s>0?3:0);
  n.rotation.z=minutes*2*Math.PI/(slow?720:60);
 });
}
export function instrument(scene,parent,a){
 const n=hinge(scene,parent,gate+3.1,0,centre(a)+4.982);
 const f=forge(scene,n,'Пост · '+sites[a.id].device);
 f.case(0,.47,0,1.92,.956,.761,paint);
 f.case(0,.969,0,2.17,.127,.996,'#6a3624');
 for(const s of [-1,1]){
  f.pipe([s*1.07,0,.28],[s*1.07,3,.28],.059,dark);
  f.pipe([s*1.07,.06,.28],[s*1.07,.56,.28],.096,gold);
  f.bar([s*1.07,2.3,.28],[s*.76,3,-.48],.046,gold);
  f.oval(s*.913,2.712,-.399,.17,.22,.17,'#ffe2a1');
  for(let j=0;j<4;j++)f.box(s*.48,.744-j*.113,-.383,.704,.058,.032,dark);
 }
 f.case(0,3.01,-.029,2.48,.192,1.26,dark);
 f.box(0,2.735,0,1.96,.331,.24,paint);
 plaque(scene,n,'Табличка',sites[a.id].device.toUpperCase(),[0,2.73,-.133],Math.PI,1.889,.299,dark);
 const update=({tyne:scale,sky_sat_2:photograph,helgoland:clocks})[a.id](scene,n,f);
 f.finish();
 return update;
}
