import assert from 'node:assert/strict';
import {Expedition} from '../src/ocean/expedition.js';
import {register,airborne} from '../src/ocean/register.js';
import {panels} from '../src/ocean/instruments.js';
import {plan,Walk} from '../src/ocean/layout.js';
import {touchdown,recovery,rollout} from '../src/sim/landing.js';
import {strip} from '../src/ocean/airfield.js';

function sortie(){
  return new Expedition({grid:{power:()=>true},renewal:{store:{parts:5}},sites:{dover:{food:3}},event(){}});
}
const compact=new Set(['sail','besson','hook','phare']),plates=new Set();
let rooms=0;
for(const id of Object.keys(register)){
  const s=sortie();s.select(id);
  const a=s.a,p=panels[id];assert(p,id);
  assert(!plates.has(p.plate),id);plates.add(p.plate);
  for(const g of p.gauges)assert(Number.isFinite(g.get(a,s))&&g.high>g.low,id+' '+g.label);
  for(const key of p.keys){
    const trial=sortie();trial.select(id);trial.command(key);trial.update(.25);
    assert(Number.isFinite(trial.a.x+trial.a.speed),id+' '+key);
  }
  const d=plan(id);
  if(compact.has(id)){assert(!d);continue}
  assert(d,id);rooms+=d.rooms.length;
  const w=new Walk(d);
  for(const b of d.furniture)assert(w.blocked(b.x,b.z),id+' '+b.kind);
  for(const door of d.doors){
    w.move(d.hi-d.lo,0);
    assert(w.x<door.x&&w.door===door,id);
    w.use();w.tick(.1,0);w.move(.86,0);assert(w.x<door.x);
    w.tick(.7,0);w.move(door.x-w.x,0);w.use();assert(door.open,id);
    w.move(.78,0);w.use();w.tick(1,0);assert(!door.open);
  }
  w.move(30,0);assert.equal(w.room,d.rooms.at(-1),id);
}
for(const id of Object.keys(register).filter(airborne)){
  for(const wind of [-12,0,12]){
    const s=sortie();s.wind.x=wind;s.wind.z=-3;s.ready=true;
    s.select('covert');s.work();s.update(5);
    s.select(id);const a=s.a,r=a.landing;
    if(a.linked||a.towed)s.work();
    s.update(5);s.command('land');
    const seen=new Set();
    for(let i=0;i<1200&&!a.linked&&r.phase!=='park';i++){s.update(.2);seen.add(r.phase)}
    for(const phase of ['join','final','roll'])assert(seen.has(phase),id+' '+wind+' '+phase);
    assert(r.dist>5&&r.impact>0&&r.compression>0,id);
    if(r.kind==='strip'){
      assert.equal(r.phase,'park',id+' '+wind);
      assert(Math.abs(a.y-strip.y-r.gear+r.compression)<.001);
      const next=id==='tanker'?'tug':'tanker';
      s.select(next);s.command('land');assert.equal(s.a.landing.phase,'free');
      s.select(id);s.command('more');
      for(let j=0;j<1400&&['launch','backtrack'].includes(r.phase);j++)s.update(.1);
      assert(a.climb>0);assert.equal(r.phase,'free',id+' '+wind+' '+r.failed);
    }else{
      assert(a.linked&&seen.has('taxi'),id);
      if(id==='hook')assert(r.caught);
    }
  }
}
{
  const s=sortie();s.select('tanker');s.command('land');s.update(.3);s.command('go');
  assert.equal(s.a.landing.phase,'climb');s.update(4);assert(s.a.manual);
  const a=s.a,r=recovery('deck'),w=s.wind,b={...strip,speed:30};
  Object.assign(a,{x:b.x+21,y:b.y+r.gear-.02,z:b.z,yaw:0,bank:0,speed:49,climb:-9});
  assert(!touchdown(a,r,b,w,.2));assert(a.health<1&&r.phase==='climb'&&a.climb>0);
  Object.assign(a,{x:b.x+21,y:b.y+r.gear-.02,climb:-1});
  assert(touchdown(a,r,b,w,.2));
  for(let i=0;i<180&&r.phase==='roll';i++)rollout(a,r,b,w,1/30);
  assert(!r.caught&&r.phase==='climb'&&r.failed==='Выкат');
}
{
  const s=sortie(),a=s.a,b=s.fleet.hospital;
  Object.assign(a,{x:b.x,y:b.y,z:b.z+32,yaw:-Math.PI/2,manual:true,speed:16});
  s.update(.62);assert(a.health<1&&b.health<1);
  const t=sortie();Object.assign(t.a,{x:-193,y:55,z:365,yaw:0,manual:true,speed:14});
  t.update(.9);assert(t.a.health<1);
}
console.log('PASS',plates.size,'instrument panels,',rooms,'compartments, doors, hulls, landings, runway occupancy and missed wire');
