import {spacing,clamp} from './dispatch.js';

// Local x increases eastwards. Distances along a road, including the
// shunter's headshunt, are measured from the western end of its fan.
export const roads=[10.6,20.8,31,37,42.4,47.8,53.2,58.6,64,69.4,74.8];
export const fan=152, throat=210, home=-201, loopEnd=59, limit=4;
export const nose=n=>n?(n+1)*spacing/2:0;
export const car=(n,i)=>nose(n)-(i+1)*spacing;
const ramp=24,slope=.30;
export const branchEnd=i=>i?ramp+(roads[i]-roads[0])/slope-fan:-fan;
export const stop=i=>Math.max(-28,branchEnd(i)+12)+(i>=8?26:0);
export const roadName=i=>['III','IV','V','П1','П2','П3','П4','П5','С1','С2','С3'][i];
// Parabolic reverse curves: bounded curvature and a common tangent ladder.
// Each straight siding starts only after its own second curve.
function rise(x,length,height){
  const u=clamp(x/length);
  return height*(u<.5?2*u*u:1-2*(1-u)**2);
}
export function ladder(x,i){
  const u=x+fan,d=roads[i]-roads[0],left=branchEnd(i)-x;
  if(!i||u<=0)return roads[0];
  if(left<=0)return roads[i];
  if(u<ramp)return roads[0]+slope*u*u/(2*ramp);
  if(left<ramp)return roads[i]-slope*left*left/(2*ramp);
  return roads[0]+slope*(u-ramp/2);
}
export const bypass=x=>-4.9*rise(loopEnd-Math.abs(x),47,1);
export function curve(x,i){
  const a=Math.abs(x);
  return a<fan?ladder(-a,i):roads[0]*rise(throat-a,throat-fan,1);
}
function measure(fn){
  const s=[0];
  for(let i=1;i<=throat;i++)s.push(s[i-1]+Math.hypot(1,fn(i)-fn(i-1)));
  function distance(x){
    const t=Math.abs(x),j=Math.floor(t);
    return Math.sign(x)*(t>=throat?s[throat]+t-throat:s[j]+(t-j)*(s[j+1]-s[j]));
  }
  function position(l){
    const t=Math.abs(l);
    if(t>=s[throat])return Math.sign(l)*(throat+t-s[throat]);
    let j=Math.min(throat-1,Math.floor(t));
    while(s[j]>t)j--;
    return Math.sign(l)*(j+(t-s[j])/(s[j+1]-s[j]));
  }
  return (x,d)=>position(distance(x)+d);
}
export const arcs=roads.slice(0,3).map((_,i)=>measure(x=>curve(x,i)));
// Invert the ladder arc table for the locomotive and for each individual axle.
const rails=roads.map((_,i)=>{
  const s=[0];
  for(let x=-fan;x<150;x++)s.push(s.at(-1)+Math.hypot(1,ladder(x+1,i)-ladder(x,i)));
  function length(x){
    const t=x+fan,j=Math.floor(t);
    return t<=0?t:s[j]+(t-j)*(s[j+1]-s[j]);
  }
  function at(d){
    if(d<=0)return d-fan;
    let j=Math.min(s.length-2,Math.floor(d));
    while(s[j]>d)j--;
    return j-fan+(d-s[j])/(s[j+1]-s[j]);
  }
  return {length,at};
});

// A stack is a group seen from the west. Break only the cuts obstructing
// the requested wagon. Keep the untouched eastern part on its receiving road.
function cuts(before,after,w,slot,stand){
  const old=before.indexOf(w),to=after.indexOf(w),jobs=[];
  const transfer=(a,b,n)=>{if(n)jobs.push({a,b,n})};
  if(old<0||to<0){
    const prefix=Math.max(old,to);
    transfer(slot,8,prefix);
    transfer(old<0?stand:slot,old<0?slot:stand,1);
    transfer(8,slot,prefix);
  }else{
    const first=Math.min(old,to),n=Math.abs(old-to);
    transfer(slot,8,first);
    transfer(slot,9,old<to?1:n);
    transfer(slot,10,old<to?n:1);
    transfer(9,slot,old<to?1:n);
    transfer(10,slot,old<to?n:1);
    transfer(8,slot,first);
  }
  return jobs;
}
const eastOrder=(g,cars)=>g.side===1?[...cars].reverse().concat(g):[g,...cars];
export function marshal(g,job){
  const {w,after,stand}=job,slot=g.lane,park=3+(stand??w.stand);
  const old=eastOrder(g,g.train),next=eastOrder(g,after);
  const steps=[],state=new Map(),loco={};
  const fixed=(v,i,x)=>state.set(v,{i,x});
  const first=(n,side)=>side===1?nose(n)-spacing*n:-nose(n);
  old.forEach((v,j)=>fixed(v,slot,first(g.count,g.side)+j*spacing));
  if(!old.includes(w))fixed(w,park,stop(park));
  fixed(loco,slot,home);
  function stage(label,seconds,group=[],i=slot,distance=0,route=false){
    const start=new Map(state);
    const v=distance?Math.min(4,Math.sqrt(Math.abs(distance)*.65)):0;
    const rampTime=v/.65;
    const travel=v?Math.abs(distance)/v+rampTime:0;
    const duration=travel||seconds;
    const t={label,duration,group,i,distance,route,start,travel,rampTime,v};
    steps.push(t);
    for(const car of group){
      const x=start.get(car).x;
      fixed(car,i,rails[i].at(rails[i].length(x)+distance));
    }
  }
  function drive(label,i,x,load=[]){
    const distance=rails[i].length(x)-rails[i].length(state.get(loco).x);
    if(Math.abs(distance)>.001)stage(label,0,[loco,...load],i,distance);
  }
  const shift=first(after.length,g.side)-first(g.count,g.side)+(after.length-g.count)*spacing;
  stage('Закрепить состав · разъединить рукава',8);
  if(shift)stage('Подать состав к метке',0,old,slot,shift);
  const stacks=roads.map(()=>[]);
  stacks[slot]=old.slice();
  if(!old.includes(w))stacks[park]=[w];
  for(const {a,b,n} of cuts(old,next,w,slot,park)){
    const cut=stacks[a].splice(0,n),target=stacks[b][0];
    stage('Стрелки на '+roadName(a),5,[],a,0,true);
    drive('Подойти к отцепу',a,state.get(cut[0]).x-spacing);
    stage('Сцепить · снять башмак',7,[],a);
    drive('Вытянуть · '+cut.length+' ед.',a,home,cut);
    stage('Стрелки на '+roadName(b),5,[],b,0,true);
    const dest=target?state.get(target).x-spacing*n:
      b===slot?first(after.length,g.side)+spacing*(next.length-n):stop(b)-spacing*(n-1);
    drive('Осадить на '+roadName(b),b,dest-spacing,cut);
    stage('Закрепить · отцепить',7,[],b);
    stacks[b].unshift(...cut);
    drive('Освободить горловину',b,home);
  }
  stage('Соединить рукава · открыть краны',8);
  const duration=steps.reduce((s,t)=>s+t.duration,0);
  return {steps,loco,duration,index:0,time:0,points:0,waiting:false,paused:false};
}
function profile(step,t){
  const u=Math.min(t,step.travel-t);
  const a=u<step.rampTime?.325*u*u:step.v*(u-step.rampTime/2);
  return {d:t<=step.travel/2?a:Math.abs(step.distance)-a,v:Math.min(step.v,.65*u)};
}
export function controlYard(p,key){
  const step=p.steps[p.index];
  if(!step.travel)return;
  if(!p.drive)p.drive=profile(step,p.time);
  p.drive.mode=key;p.waiting=p.paused=false;
}
export function advanceYard(plan,dt,manual){
  if(plan.waiting||plan.paused)return false;
  const step=plan.steps[plan.index],drive=plan.drive;
  if(drive){
    // Local driver can interrupt a pull, coast or brake. The banksman
    // limits closing speed in the last metres and stops on the mark.
    for(let left=dt;left>0;left-=.05){
      const h=Math.min(left,.05),remaining=Math.abs(step.distance)-drive.d;
      const limit=Math.min(step.v,Math.sqrt(1.3*remaining),remaining<2?.45:4);
      const old=drive.v,a=drive.mode==='brake'?-.8:drive.mode==='power'?.52:-.055;
      drive.v=clamp(old+a*h,0,Math.max(old-.8*h,limit));
      drive.d+=(drive.v+old)*h/2;
      if(drive.d>=Math.abs(step.distance)-.002){
        plan.time=step.duration;plan.drive=null;break;
      }
    }
  }else plan.time+=dt;
  while(plan.time>=plan.steps[plan.index].duration){
    plan.time-=plan.steps[plan.index].duration;
    if(++plan.index===plan.steps.length)return true;
    if(manual){plan.waiting=true;plan.time=0;break}
  }
  return false;
}
export function yardPose(plan,v){
  const step=plan.steps[plan.index],p=step.start.get(v);
  if(!p)return;
  if(!step.distance||!step.group.includes(v))return {i:p.i,x:p.x,z:ladder(p.x,p.i),speed:0};
  const {d,v:speed}=plan.drive||profile(step,plan.time);
  const i=step.i,sign=Math.sign(step.distance);
  const x=rails[i].at(rails[i].length(p.x)+sign*d);
  return {x,i,z:ladder(x,i),speed:plan.waiting||plan.paused?0:sign*speed};
}
