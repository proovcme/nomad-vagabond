import {forge} from '../refit/patina.js';
import {gate} from '../refit/passage.js';

export const track=gate-1.48;
export function yardLength(port){return port==='tyne'||port==='esbjerg'?83:50}
export function carAt(length,t){
 const u=Math.max(0,Math.min(1,t<17?(t-3)/12:1-(t-17)/12));
 return 9+(length-15)*u*u*(3-2*u);
}
export function freightCar(scene,node,a,length){
 const root=new BABYLON.TransformNode('Причальная дрезина',scene);
 root.parent=node;
 const f=forge(scene,root,'Электрокар');
 const green='#1b5b54',coal='#192734',cream='#fadd9c',red='#9e3923',gold='#e49a30';
 f.case(0,.61,0,2.1,.38,5.4,green);
 for(const side of [-1,1]){
  f.box(0,.48,side*2.7,2.11,.34,.19,red);
  for(const z of [-1.77,1.77])f.pipe([side*.69,.36,z],[side*.94,.36,z],.32,coal);
  f.pipe([side*.95,.76,-2.5],[side*.95,2.94,-2.5],.056,gold);
  f.pipe([side*.95,.76,-.88],[side*.95,2.94,-.88],.055,gold);
  f.box(side*1.04,1.02,1.061,.12,.43,3.14,green);
  f.box(side*.86,1.15,-2.49,.18,.22,.21,gold);
  f.oval(side*.86,1.15,-2.63,.19,.19,.07,cream);
 }
 f.box(0,1.57,-1.7,1.92,1.63,1.56,green);
 f.box(0,2.28,-1.7,1.93,.93,1.57,coal);
 f.box(0,2.24,-2.5,.09,1,.08,cream);
 f.case(0,2.94,-1.7,2.23,.26,2,cream);
 for(const s of [-1,1]){
  f.pipe([0,3,-1.6],[0,5.21,-1.6+s*1.75],.064,red);
  f.pipe([0,5.21,-1.6+s*1.75],[0,7.44,-1.6],.064,red);
 }
 f.pipe([-.98,7.44,-1.6],[.98,7.44,-1.6],.086,coal);
 f.finish();
 const cases=[];
 for(let i=0;i<3;i++){
  const k=forge(scene,root,'Контейнер '+i);
  k.case(0,1.47,.02+i*.99,1.89,1.22,.91,i===1?red:gold);
  for(const s of [-1,1])k.box(s*.62,1.46,.02+i*.99,.074,1.26,.94,coal);
  cases.push(k.finish());
 }
 const update=(job,time)=>{
  const t=job?time-job.start:0;
  root.position.set(track,0,a.end+carAt(length,t));
  for(const [i,m] of cases.entries()){
   const loaded=!!job&&i<job.lots&&t>=i&&!job.unloaded;
   if(m.isEnabled()!==loaded)m.setEnabled(loaded);
  }
 };
 update.blocks=(x,z)=>Math.abs(x-track)<1.36&&Math.abs(z-root.position.z)<3.05;
 return update;
}
