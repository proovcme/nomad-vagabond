import assert from 'node:assert/strict';
import {FairDay,locate} from '../src/fair/day.js';
import {Raid} from '../src/guard/raid.js';
import {Service} from '../src/rail/dispatch.js';
const setup=()=>{
  const life={now:0,logistics:{forts:[{},{},{reserve:3}],routes:[{key:'chalkCoastRail',d:new Service([{x:0},{x:500}])}],
    coast:[{},{parts:1}],airfield:{fuel:2},record(){}},
    victuals:{fish:{stock:2}},grid:{on:true,power(){return this.on},byId:{dover:{wind:3,heat:{}}},lines:[{},{}],trip(){}},
    event(){},meridian:{post(){}},press:{count:0,print(k){assert.equal(k,'jonah');this.count++}}};
  life.raid=new Raid(life);return life.fair=new FairDay(life);
};
for(const dt of [.033,.57,1.8]){
  const f=setup(),l=f.life,r=l.raid;
  const run=t=>{for(let a=0;a<t;a+=dt){const h=Math.min(t-a,dt);l.now+=h;r.step(h);f.step(h)}};
  f.automatic=false;f.call();f.release();assert.ok(!f.sent);
  run(18);assert.ok(f.window);f.release();f.release();run(9);
  assert.equal(l.press.count,0);run(4);
  assert.equal(l.press.count,1);assert.equal(f.diners,6);assert.equal(l.victuals.fish.stock,1);
  run(76);assert.ok(f.rides);assert.equal(f.post,1);
  for(const p of f.people)assert.ok(Number.isFinite(locate(p).x));
  r.command('raid');r.command('darken');run(3);
  assert.ok(f.blackout&&!r.alert);assert.equal(r.contact,null);
  r.command('plot');const before=r.contact.distance;
  l.grid.on=false;run(3);assert.equal(r.contact.distance,before);
  r.command('phone');r.command('alarm');r.command('scramble');r.command('auto');
  assert.ok(r.branch.d.alarm);assert.ok(r.contact.distance<before);
  l.grid.on=true;run(37);assert.equal(f.sheltered,6);run(38);
  assert.ok(!f.blackout&&!r.damage&&!r.branch.d.alarm);
  f.stop=true;run(6);const hold=f.angle;run(4);assert.ok(Math.abs(hold-f.angle)<.00001);
  f.stop=false;l.grid.on=false;f.call();run(4);assert.ok(f.waiting&&!f.flight);
  l.grid.on=true;run(47);assert.equal(f.post,1);
  f.automatic=true;run(153);assert.equal(f.post,2);assert.equal(l.press.count,2);
}
console.log('PASS Dover promenade, mail, plotted contacts and civil defence');
