import assert from 'node:assert/strict';
import {setup} from './sortie_fixture.mjs';
import {buildings,contact,fall,roof} from '../src/sim/airRaid.js';
import {Sector} from '../src/districts/network.js';

const run=(s,end,dt=.05)=>{while(s.active&&s.age+1e-6<end)s.step(Math.min(dt,end-s.age))};
for(const fuel of [0,2]){
  const {s,wave,life,a}=setup(fuel,true,true);
  s.command('observe:yard');run(s,14);
  assert.equal(wave.chosen.goal.row.n.id,'yard');
  assert.equal(life.sites.boulogne.fuel,fuel);
  s.command('sortie');s.command('sortie');
  assert.equal(s.wave,wave);assert.equal(s.age,14);
  assert.equal(life.sites.boulogne.fuel,Math.max(0,fuel-1));
  assert.equal(a.landed,!fuel);
  if(fuel){s.command('controls');run(s,27);assert.ok(a.airborne)}
}
for(const dt of [.016,.33,1.4]){
  const {s,wave}=setup(2,true),c=wave.combat,g=wave.chosen;
  const [pilot,mate]=c.planes;
  c.a.landed=true;c.received=true;
  run(s,g.end-6,dt);
  assert.equal(c.bombs.released,0);
  c.impact(mate,'мотор',s.age,1);c.impact(mate,'мотор',s.age,-1);
  while(!pilot.released&&s.age<g.end)s.step(.05);
  assert.ok(pilot.released&&!mate.released);
  const bomb=c.bombs.falling[0];
  const y=bomb.y;
  c.impact(pilot,'мотор',s.age,1);c.impact(pilot,'мотор',s.age,-1);
  assert.ok(!g.outcome&&g.pendingBombs===1);
  s.step(.9);assert.ok(bomb.y<y&&!g.goal.row.rebuild.works);
  run(s,g.end+1,dt);
  assert.equal(g.outcome,'прорыв');assert.equal(g.hits,1);
  assert.ok(g.goal.row.rebuild.works&&!g.goal.row.rebuild.command);
  assert.equal(g.pendingBombs,0);
}
{
  const {s,wave}=setup(2,true),c=wave.combat,g=wave.chosen;
  c.a.landed=true;c.received=true;
  s.field.windAt=()=>({x:95,y:0,z:30});
  run(s,g.end+7);
  assert.equal(g.hits,0);assert.equal(g.outcome,'отбой');
  assert.ok(!g.goal.row.rebuild.works&&!g.goal.row.rebuild.command);
  assert.ok(wave.events.some(e=>e.body.includes('Мимо')));
}
{
  const site={x:148,y:45,z:-120,yaw:1.9};
  for(const part of buildings){
    const p=roof(site,part),a={...p,y:p.y+12},b={...p,y:p.y-12};
    assert.ok(Math.abs(contact(a,b,site,part)-.5)<1e-6);
    assert.equal(contact(a,b,site,buildings.find(k=>k!==part)),Infinity);
  }
  const p={x:10,y:110,z:-1,vx:-11,vy:1,vz:3},q={...p},wind={x:6,y:0,z:3};
  fall(p,2,wind);for(let i=0;i<40;i++)fall(q,.05,wind);
  for(const axis of ['x','y','z','vx','vy','vz'])assert.ok(Math.abs(q[axis]-p[axis])<1e-8);
}
{
  const r=new Sector({life:{},log(){}},{id:'yard',heat:{cold:false},online:true},3,{});
  r.autoMill=false;r.job=1;assert.ok(r.press&&r.wired);
  r.hitBuilding('command');assert.ok(r.press&&!r.wired);
  r.hitBuilding('works');assert.ok(!r.press&&!r.wired&&!r.job);
  r.service();assert.equal(r.bins[3],0);
  r.rebuild.step(60);assert.ok(!r.rebuild.works&&r.rebuild.command&&!r.wired);
  r.rebuild.step(60);assert.ok(r.rebuild.command);
  r.bins[3]++;r.service();r.rebuild.step(60);assert.ok(!r.rebuild.command&&r.wired);
}
{
  const {s,a,wave}=setup(2,true),c=wave.combat;
  s.command('controls');s.command('duel');run(s,48);
  assert.ok(c.cover[0].damage.hits&&c.fighters>0&&!a.loss);
  assert.ok(!wave.groups[0].outcome,'escorts do not count as bombers');
  assert.equal(c.ammo+c.shots,480);
}
{
  const {s,wave}=setup(2,true),c=wave.combat;
  s.command('controls');run(s,90);
  assert.ok(c.cover.some(e=>e.shots>0));
  for(const e of c.cover)assert.equal(e.ammo+e.shots,160);
}
console.log('PASS escorted attack, separate fighter kill, volleys, fall after release, drift, oriented roofs, isolated faults and materials')
