import {clamp} from './dispatch.js';

const weight={wood:4,parts:3,wine:2,ore:5,food:1};
export const gross=w=>w.tare+(w.qty?weight[w.kind]*w.qty:0);
export const air=()=>({pipe:0,cylinder:0,reserve:0,leak:false,shut:false,slack:0,relative:0});
export const trials=['Зарядка магистрали','Торможение · осмотр хвоста','Отпуск · осмотр колодок'];
// Gauge pressures in bar. The rear distributor sees the preceding pipe,
// not the driver's valve. A closed isolating cock traps the downstream air.
export function propagate(g,dt,command){
  let ahead=command;
  for(let i=-1;i<g.count;i++){
    const v=i<0?g:g.train[i];
    const old=v.pipe;
    if(!v.shut)v.pipe+=(ahead-old)*(1-Math.exp(-dt/(i<0?.23:.14)));
    if(v.leak)v.pipe*=Math.exp(-dt*.52);
    ahead=old;
    // The local check valve admits air only from a charged pipe. Applying
    // the brake spends air in the auxiliary tank. Release vents to ambient.
    if(v.pipe>4.7&&v.pipe>v.reserve)v.reserve+=(v.pipe-v.reserve)*(1-Math.exp(-dt/.34));
    const target=Math.min(v.reserve,3.5*clamp((5-v.pipe)/1.4));
    const delta=(target-v.cylinder)*(1-Math.exp(-dt/(target>v.cylinder?.32:.46)));
    v.reserve=Math.max(0,v.reserve-.23*Math.max(0,delta));
    v.cylinder+=delta;
  }
}
export function trial(g,h){
  const job=g.task;
  propagate(g,h,job.phase===1?3.6:5);
  job.left-=h;
  const applied=job.phase===1;
  const responds=w=>applied?w.cylinder>3.1&&w.pipe<3.8:w.pipe>4.93&&w.reserve>4.64&&w.cylinder<.16;
  if(responds(g)&&g.train.every(responds)){
    if(++job.phase===3)return true;
    job.left=8;
  }else if(job.left<=0){
    const fault=g.train.find(w=>w.shut||w.leak)||g.train.find(w=>!responds(w));
    g.crew=false;g.selected=fault?.id;g.task=null;
    g.warning='Проба сорвана · '+(fault?'проверьте рукав № '+fault.id:'проверьте кран машиниста');
    g.report(g.warning);
  }
  return false;
}
// Reduced longitudinal model. The trailing mass and its own brake effort
// determine drawbar load at each coupling. Damped movement is bounded by
// the buffers in compression and by the screw in tension.
export function advanceFreight(g,h,limit){
  const v=g.speed;
  if(g.auto)g.mode=v>limit?'brake':v<limit-.12?'power':'coast';
  const power=g.mode==='power';
  propagate(g,h,g.mode==='brake'?3.6:5);
  const force=power&&g.cylinder<.25?Math.min(56,720/Math.max(1,v)):0;
  let brake=0;
  for(const w of g.train)brake+=w.cylinder*2.9;
  brake+=g.cylinder*18;
  const pull=(force-brake)/g.mass;
  let draft=0;
  for(let i=g.count-1;i>=0;i--){
    const w=g.train[i];
    draft+=gross(w)*pull+w.cylinder*2.9;
    const rest=clamp(draft/880,-.074,.042);
    w.relative+=h*(94*(rest-w.slack)-15*w.relative);
    w.slack=clamp(w.slack+h*w.relative,-.076,.044);
  }
  const accel=pull-(v>0?.025+.00016*v*v:0)-g.grade*g.dir*9.81;
  // Retain the game's automatic platform stop even for manual driving.
  return clamp(v+h*accel,0,Math.max(v-g.decel*h,limit));
}
