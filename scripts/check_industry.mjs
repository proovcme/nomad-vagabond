import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {ChannelLife} from '../src/channelLife.js';
import {ChannelPress} from '../src/channelPress.js';
import {PortLedger} from '../src/portLedger.js';
import {FreightDrive} from '../src/freightDrive.js';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const {trainPosition}=await import('../src/props/railwayTraffic.js');
import {GlassRun} from '../src/flight17/glass.js';
import {SandLine,span} from '../src/flight17/sandLine.js';
import {OpticalBench,opticalShop} from '../src/flight17/optics.js';
import {quarry} from '../src/flight17/quarry.js';

const life=new ChannelLife(new PortLedger(),0);
const route={phase:0,run:90,from:25,to:420,grade:.022};
for(const t of [0,2,5,21.82,94,95,98,102,177]){
  const p=new ChannelPress(life,route),d=new FreightDrive(p,route,t);
  assert.ok(Math.abs(d.x-trainPosition(t,0,{start:25,distance:395,run:90}))<1e-6);
}
const p=life.press=new ChannelPress(life,route),d=p.drive=new FreightDrive(p,route,0);
d.command('power');life.update(23);assert.ok(d.speed>8);
d.command('brake');life.update(40);assert.equal(d.speed,0);
const stop=d.x;life.update(43);assert.equal(d.x,stop);assert.equal(p.wagon,4);
d.command('power');life.update(78);assert.equal(d.arrivals,1);
assert.equal(p.wagon,0);assert.equal(p.stock,6);
d.command('auto');life.update(145);assert.ok(d.arrivals>=2);assert.ok(p.wagon>0);
life.update(310);assert.ok(p.stopped);const x=d.x;d.command('power');life.update(410);assert.equal(d.x,x);
life.ledger.kits=40;life.update(830);assert.ok(!p.stopped&&d.x!==x);
const broken=new ChannelLife(new PortLedger(),0);
const bp=broken.press=new ChannelPress(broken,route);
broken.update(210);assert.ok(bp.stopped);
broken.ledger.kits=3;bp.dispatchCrew();bp.dispatchCrew();
assert.equal(broken.ledger.kits,2);broken.update(233);assert.ok(bp.stopped);
broken.update(234);assert.ok(!bp.stopped&&bp.relief);assert.equal(broken.ledger.kits,2);
const g=new GlassRun(),r=new SandLine(g),step=(run,t)=>{for(let i=0;i<t*40;i++)run.advance(.025)};
r.command('auto');g.sand=0;g.command('charge',life);assert.equal(g.phase,'idle');assert.equal(g.stock,2);
for(const key of ['scoop','swing','drop','haul']){
  r.command('step');assert.equal(r.phase,key);step(r,5.25);
}
r.command('brake');step(r,6);
const held=r.distance;assert.ok(held>0&&held<span);
step(r,3);assert.equal(r.distance,held);assert.equal(g.sand,0);
r.command('brake');step(r,20);assert.equal(r.distance,span);assert.equal(g.sand,0);
r.command('step');step(r,4);assert.equal(g.sand,2);
r.command('auto');step(r,120);assert.equal(r.delivered,4);assert.equal(g.sand,4);
g.command('charge',life);step(g,10);g.command('draw',life);step(g,20);g.command('cut',life);
assert.equal(g.phase,'rack');assert.equal(g.sand,3);
const a=life.aval,bench=new OpticalBench(g,a);bench.command('fire');step(bench,3);
assert.ok(bench.cooling&&!bench.open&&!bench.ready);step(bench,4);
for(const k of ['right','right','far','far','fire'])bench.command(k);
step(bench,10);assert.ok(bench.ready);
bench.command('ship');bench.command('ship');assert.equal(a.windows,1);
bench.command('load');assert.ok(bench.blank);assert.equal(g.phase,'idle');
a.end=1;a.since=0;a.mill=false;a.steam=0;
for(let t=1;t<=24;t++)a.update(t,life);
assert.equal(a.glassHold,1);assert.equal(a.filters,0);
for(let t=25;t<=60;t++)a.update(t,life);
assert.equal(a.glassHold,0);assert.equal(a.filters,1);
life.sites.boulogne.fuel=3;a.fire(life);assert.equal(a.burn,18);assert.equal(a.filters,0);
for(let t=61;t<=78;t++)a.update(t,life);
assert.equal(a.steam,18);a.fire(life);assert.equal(a.burn,12);

const B=BABYLON,engine=new B.NullEngine(),scene=new B.Scene(engine);
new B.FreeCamera('test',B.Vector3.Zero(),scene);
const root=new B.TransformNode('works',scene),views={};
const pit=quarry(root,g,views),shop=opticalShop(root,g,a,views);
g.sand=0;
for(let i=0;i<110;i++){
  pit.update(.45,'quarry');shop.update(.45,'opticalcut');
  for(const n of scene.transformNodes)assert.ok(n.computeWorldMatrix(true).m.every(Number.isFinite),n.name);
}
assert.equal(pit.run.delivered,2);
for(const mesh of scene.meshes)assert.ok(mesh.getVerticesData('position').every(Number.isFinite),mesh.name);
console.log('PASS manual freight, signals, brake, sand, optical bench, ferry, steam, geometry');
