import assert from 'node:assert/strict';
import {spacing} from '../src/rail/dispatch.js';
import {roads,ladder,curve,bypass,limit,marshal,yardPose,nose,car,stop,home} from '../src/rail/marshalling.js';

let variants=0,min=Infinity,radius=Infinity;
for(const i of roads.keys()){
  for(const sample of [x=>ladder(x,i),...i<3?[x=>curve(x,i),x=>curve(x,i)+bypass(x)]:[]]){
    const h=.05;
    for(let j=-4200;j<=4200;j++){
      const x=j*h;
      radius=Math.min(radius,h*h/Math.abs(sample(x-h)-2*sample(x)+sample(x+h)));
    }
  }
}
assert.ok(radius>79,String(radius));
function verify(g,w,after,stand){
  const plan=marshal(g,{w,after,stand});
  variants++;
  for(const [index,s] of plan.steps.entries()){
    plan.index=index;
    if(s.route)assert.ok(Math.abs(s.start.get(plan.loco).x-home)<1e-6);
    for(let j=0;j<=8;j++){
      plan.time=s.duration*j/8;
      const poses=[];
      for(let i=3;i<8;i++){
        if(i!==3+(stand??w.stand))poses.push({x:stop(i),z:roads[i],i});
      }
      for(const v of s.start.keys()){
        const p=yardPose(plan,v);
        assert.ok(Number.isFinite(p.x+p.z)&&Math.abs(p.speed)<=4);
        for(const q of poses){
          const d=Math.hypot(p.x-q.x,p.z-q.z);
          if(d>=spacing)continue;
          // Adjacent roads may be closer than a wagon length. Project each
          // 7.52 x 3.10 m envelope onto both vehicles' transverse axes.
          const yaw=v=>Math.atan2(ladder(v.x+2,v.i)-ladder(v.x-2,v.i),4);
          const a=yaw(p),b=yaw(q);
          const width=1.55*(1+Math.abs(Math.cos(a-b)))+3.76*Math.abs(Math.sin(a-b));
          if([a,b].some(t=>Math.abs((p.x-q.x)*Math.sin(t)-(p.z-q.z)*Math.cos(t))>=width))continue;
          min=Math.min(min,d);
          assert.ok(d>=spacing-.04,JSON.stringify({p,q,index,d}));
        }
        poses.push(p);
        if(j===8&&plan.steps[index+1]){
          const next=plan.steps[index+1].start.get(v);
          assert.ok(Math.abs(p.x-next.x)<1e-6&&Math.abs(p.z-ladder(next.x,next.i))<1e-6);
        }
      }
      if(!s.travel)break;
    }
  }
  const last=plan.steps.at(-1).start;
  function expect(v,i,x){
    const p=last.get(v);
    assert.ok(p.i===i&&Math.abs(p.x-x)<1e-6,JSON.stringify({p,i,x}));
  }
  expect(g,g.lane,g.side*nose(after.length));
  after.forEach((v,j)=>expect(v,g.lane,g.side*car(after.length,j)));
  if(!after.includes(w))expect(w,3+stand,stop(3+stand));
}
for(const side of [1,-1])for(let lane=0;lane<3;lane++)for(let count=0;count<=limit;count++){
  const train=Array.from({length:count},(_,id)=>({id})),g={side,lane,count,train};
  for(let stand=0;stand<5;stand++){
    if(count<limit)for(let j=0;j<=count;j++){
      const w={stand},after=train.slice();after.splice(j,0,w);
      verify(g,w,after);
    }
    for(const w of train)verify(g,w,train.filter(v=>v!==w),stand);
  }
  for(const w of train)for(let j=0;j<count;j++){
    if(train[j]===w)continue;
    const after=train.filter(v=>v!==w);after.splice(j,0,w);
    verify(g,w,after);
  }
}
console.log('PASS',variants,'yard plans, minimum longitudinal spacing',min.toFixed(3),'m, lateral radius >=',radius.toFixed(1),'m');
