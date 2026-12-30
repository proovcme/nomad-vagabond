import assert from 'node:assert/strict';
import {Passage,shipPlans} from '../src/ocean/decks.js';
import {register} from '../src/ocean/register.js';
import {Expedition} from '../src/ocean/expedition.js';
import {flyWing,hullState} from '../src/sim/cloudOcean.js';
import {flyingReadings} from '../src/ocean/flightPanel.js';

let decks=0,spaces=0;
for(const id in register){
  const ds=shipPlans(id);if(!ds.length)continue;
  decks+=ds.length;spaces+=ds.reduce((n,d)=>n+d.rooms.length,0);
  const w=new Passage(ds);
  function traverse(sign){
    const from=w.d,i=from.index;
    w.request(sign>0);
    for(let j=0;j<3900&&w.route;j++)w.tick(1/30,0);
    assert(!w.route,id+' stuck on '+w.label+' '+w.x+' '+w.z);
    assert.equal(w.d.index,i+sign,id);
    assert(w.hatch?.open&&w.hatch.angle===1);
    w.toggle();w.tick(1,0);assert(!w.hatch.open&&w.hatch.angle===0);
  }
  while(w.d.up)traverse(1);
  if(w.d.outside){
    w.x=w.d.hi-2.33;w.z=0;
    assert(!w.blocked(w.x,w.z),id);
  }
  while(w.d.down)traverse(-1);
  while(w.d.up)traverse(1);
}
for(const [x,y,z,end] of [[-60,57,365,-425],[92,-44,93,-234],[180,-54,0,-94]]){
  const s=new Expedition({grid:{power:()=>true},renewal:{store:{}},event(){}});
  const a=s.a;Object.assign(a,{x,y,z,speed:14,yaw:0,goal:{x:end,y,z}});
  let avoidance=false;
  for(let i=0;i<500&&a.goal;i++){
    s.update(.2);avoidance||=!!a.detour;
    if(z===365)assert(Math.hypot(a.x+262,a.z-z)>45);
  }
  assert(avoidance&&!a.goal&&a.health===1,'obstacle at '+z);
}
const initial={x:0,y:320,z:0,speed:40,yaw:0};
const w={x:0,y:0,z:0,storm:0};
function flight({mass=1350,trim=0,wind=w,step=1/60}={}){
  const a=hullState(initial,mass,49);a.trim=trim;
  for(let i=0;i<3/step;i++)flyWing(a,wind,step,24,0,10,true);
  return a;
}
const a=flight(),b=flight({step:1/120});
assert(Math.abs(a.y-b.y)<.2);
assert(flight({mass:1800}).y<a.y);
assert(flight({trim:1}).stress>.95);
assert(Math.abs(flight({wind:{...w,z:7}}).z-21)<.01);
const energy=a=>a.y*9.81+.5*(a.speed**2+(a.climb||0)**2);
assert(energy(a)<energy(initial),'unpowered flight cannot gain energy');
const ias=h=>flyingReadings({...a,y:h,landing:{phase:'free'}},{wind:w})[0];
assert(ias(3000)<ias(0));
console.log('PASS',decks,'decks',spaces,'spaces, return from stern, lookout, stall, glide energy and pitot');
