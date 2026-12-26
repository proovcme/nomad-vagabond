import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {flights} from '../src/flight17/fleet.js';
import {builders,planes} from '../src/park/aviation.js';
import {Flight,AirWatch} from '../src/flight17/dispatch.js';
import {GlassRun} from '../src/flight17/glass.js';
import {Staffing} from '../src/flight17/personnel.js';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const B=BABYLON,engine=new B.NullEngine(),scene=new B.Scene(engine);
assert.equal(new Set(planes.map(v=>v.id)).size,planes.length);
for(const v of flights){
  const model=builders[v.id](scene);
  model.tick(12);
  for(const mesh of model.root.getChildMeshes()){
    assert.ok(mesh.getVerticesData('position').every(Number.isFinite),mesh.name);
    assert.ok(mesh.getVerticesData('color').every(Number.isFinite),mesh.name);
  }
  assert.ok(v.eye.length===3&&model.inside.getChildMeshes().length);
  model.cut(true);assert.ok(!model.skin.isEnabled()&&model.inside.isEnabled());
  model.cut(false);assert.ok(model.skin.isEnabled()&&!model.inside.isEnabled());
  model.dispose();
}
scene.dispose();engine.dispose();
const life={sites:{boulogne:{fuel:2}},ledger:{spares:2},renewal:{store:{parts:0}},event(){}};
const f=new Flight(0),wind={x:4,y:2,z:5,cloud:1,rain:.6,turbulence:.6};
const fly=t=>{for(let i=0;i<24*t;i++)f.advance(1/24,wind,true,.25)};
fly(14);assert.ok(f.ice>.9&&f.stall&&f.drop>8);
f.heater=true;fly(10);assert.ok(!f.ice&&!f.stall);
f.power=.14;fly(4);assert.ok(f.stall&&f.drop>20&&f.swing!==0);
const w=new AirWatch(),act=k=>w.command(k,life);
const run=t=>{for(let i=0;i<24*t;i++)w.advance(1/24,life,false,f)};
act('begin');act('fix');assert.equal(w.stage,'radio');
for(let i=0;i<3;i++)act('right');
act('fix');act('expose');assert.equal(w.stage,'scan');
run(9);act('expose');act('ping');assert.equal(w.stage,'dive');
w.depth=40;run(15);act('ping');act('evacuate');act('close');
run(34);assert.equal(w.phase,'hold');run(83);assert.equal(w.stage,'rope');assert.equal(w.rescued,2);
act('tow');run(31);act('motor');assert.equal(w.stage,'inspect');act('ice');assert.equal(w.stage,'done');
const g=new GlassRun(),glass=k=>g.command(k,life);
const step=t=>{for(let i=0;i<t*24;i++)g.advance(1/24)};
glass('charge');step(10);glass('draw');glass('speed');step(6);
assert.equal(g.phase,'crack');glass('send');assert.equal(g.sent,0);
glass('charge');step(7);glass('draw');step(14);glass('cut');assert.equal(g.scrap,2);
const team=g.team=new Staffing();
for(let i=1;i<=3;i++){team.speak(i,1);team.place(i-1,2)}
team.stamp(4);assert.ok(team.signed);
glass('charge');step(5);glass('draw');glass('speed');step(6);
assert.equal(g.phase,'anneal');step(9);glass('cut');glass('send');glass('send');
assert.equal(g.sent,1);assert.equal(life.renewal.store.parts,1);
assert.equal(life.sites.boulogne.fuel,1);
console.log('PASS Flight 17, eight cutaways, stall and recovery, roster and glass rejection');
const {TwinRun}=await import('../src/park/airDispatch.js');
const twin=new TwinRun();twin.side=1;twin.command('dispatch');
for(let j=0;j<1800;j++)twin.advance(.04,{doverClosed:true,cross:2});
assert.equal(twin.diversions,1);assert.equal(twin.side,1);assert.equal(twin.phase,'park');
