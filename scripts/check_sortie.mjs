import assert from 'node:assert/strict';
import {Patrol,inSight} from '../src/sim/sortie.js';
import {setup} from './sortie_fixture.mjs';

assert.equal(setup(0).s.active,false);
for(const dt of [.033,.45,1.43]){
  const {s,w,a,wave,life,messages}=setup();
  const advance=seconds=>{for(let t=0;t<seconds;t+=dt)s.step(Math.min(dt,seconds-t))};
  assert.ok(a.manual);assert.equal(life.logistics.airfield.fuel,2);
  assert.equal(new Set(wave.groups.map(g=>g.id)).size,3);
  assert.equal(new Set(wave.groups.map(g=>g.heading)).size,3);
  advance(3);assert.ok(a.calls>0);
  assert.equal(a.y,106);assert.equal(a.heading,-20);
  assert.notEqual(a.heading,a.order);
  const target=wave.chosen,source=target.owner;
  a.controls.pitch=1;advance(2.6);a.release();advance(7);
  assert.ok(a.y>145&&a.y<163);
  assert.equal(wave.chosen,target);assert.notEqual(target.owner,source);
  assert.ok(target.handoffs&&messages.some(m=>m[3].includes('Принято от')));
  advance(10);assert.equal(target.outcome,'отбой');
  assert.equal(wave.open.length,2);
  const current=wave.chosen;
  s.command('nextRaid');assert.notEqual(wave.chosen,current);assert.equal(w.due,null);
  s.command('nextRaid');assert.equal(wave.chosen,current);
  s.command('controls');assert.ok(!a.manual);
  advance(96);assert.ok(s.result&&!s.damage);assert.equal(wave.open.length,0);
  advance(30);assert.ok(!s.active&&!s.wave&&!w.pilot);
  assert.ok(life.districts.rows.every(r=>!r.incoming.length));
}
{
  const {s,a,wave}=setup();
  s.step(5);
  const g=wave.chosen,owner=g.owner,destination=s.stations[0].row;
  destination.manualFilter=true;s.step(9);assert.equal(g.owner,owner);
  assert.equal(g.pending.to.row,destination);
  destination.wired=false;wave.accept(g.id,destination);assert.equal(g.owner,owner);
  destination.wired=true;wave.accept(g.id,destination);assert.equal(g.owner.row,destination);
  s.command('radioLink');const n=a.calls;s.step(9);assert.equal(a.calls,n);
  s.command('radioLink');s.step(2);assert.ok(a.calls>n);
  for(const b of s.stations)b.row.wired=false;
  s.step(10);const q=g.fix,calls=a.calls;s.step(10);
  assert.equal(g.fix,q);assert.equal(a.calls,calls);
  s.step(129);assert.ok(s.damage&&s.result);
  assert.ok(wave.groups.every(g=>g.goal.row.damage&&g.goal.row.n.links[0].broken));
}
{
  const a=new Patrol(),ground={x:a.x,y:a.y,z:a.z+40,rx:10,ry:10,rz:10,yaw:0,name:'Скала'};
  const p={x:a.x,y:a.y,z:a.z+90};a.heading=0;
  assert.ok(inSight(a,p,[]));assert.ok(!inSight(a,p,[ground]));
  a.fly(.52,[ground]);assert.match(a.loss,/Скала/);
  const b=new Patrol();b.controls.roll=1;b.controls.power=1;
  for(let i=0;i<60;i++)b.fly(.05,[]);
  assert.ok(b.bank>0&&b.heading>32&&b.speed>65);b.release();
  b.fly(.75,[]);assert.equal(b.bank,0);
}
console.log('PASS manual flight, visual identification, swept collision, three raid tracks, sector acceptance, faults, fuel and recovery');
