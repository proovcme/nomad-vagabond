import {Sounding} from '../src/guard/probe.js';
import assert from 'node:assert/strict';
import {Raid} from '../src/guard/raid.js';
import {LowerLine,drop} from '../src/under/line.js';
import {ChannelAir} from '../src/channelAir.js';
import {Service} from '../src/rail/dispatch.js';
const setup=()=>({
  now:0,logistics:{forts:[{},{},{reserve:3}],routes:[{key:'chalkCoastRail',d:new Service([{x:0},{x:500}])}],
    coast:[{},{parts:1}],airfield:{fuel:2},record(){}},
  victuals:{wine:{cafe:2},pantry:0},grid:{power:()=>true,lines:[{},{}],trip(l){l.broken=100}},
  event(){},meridian:{post(){}},press:{print(k){assert.equal(k,'atlas')}}
});
for(const dt of [.033,.37,1.45]){
  const life=setup(),s=new Raid(life),train=s.branch.d;
  const step=t=>{for(let u=0;u<t;u+=dt)s.step(Math.min(dt,t-u),.15,7)};
  s.command('raid');step(2);assert.ok(s.echo&&!s.visual);s.command('plot');s.command('alarm');
  assert.ok(train.blocked);step(5);s.command('phone');s.command('scramble');
  assert.equal(life.logistics.airfield.fuel,1);
  step(40);assert.ok(s.ready);assert.equal(s.repelled,2);
  s.command('salvo');step(5);assert.equal(s.repelled,2);
  step(9);s.command('salvo');step(3);
  assert.ok(s.result&&!s.damage&&!train.blocked);assert.equal(s.rounds,4);
  step(32);s.command('low');step(19);assert.ok(s.visual&&!s.echo);
  step(35);assert.ok(s.damage&&train.blocked&&life.grid.lines[0].broken);
  step(76);assert.ok(!train.blocked);s.command('engine');s.command('rise');step(18);
  assert.ok(s.scout.height>45&&s.scout.height<=115.2&&s.scout.offset>0);
  s.command('low');step(7);assert.ok(s.visual&&!s.echo);s.command('auto');
  s.command('land');step(51);assert.ok(s.scout.height<.1&&s.result&&!s.damage);
  const q=new Sounding(life),wind={x:7,z:-3,speed:7.62};
  const fly=t=>{for(let u=0;u<t;u+=dt)q.step(Math.min(dt,t-u),wind)};
  q.command('fire');q.command('silk');assert.ok(!q.open);fly(9);
  q.command('silk');q.command('send');q.command('hook');assert.ok(q.open);
  q.command('pay');fly(26);q.command('hook');assert.ok(q.caught);
  q.command('wind');fly(45);assert.equal(q.samples,1);assert.equal(q.phase,'done');
  s.age=4;s.low=false;s.storm=1;assert.ok(s.visual);
  life.now+=361;assert.ok(!s.visual);
  q.command('fire');fly(120);assert.equal(q.phase,'lost');
  q.command('assist');q.command('fire');fly(93);assert.equal(q.samples,2);
  assert.equal(life.logistics.coast[1].parts,0);
  const a=new LowerLine(life);
  const run=t=>{for(let u=0;u<t;u+=dt)a.step(Math.min(dt,t-u),9)};
  a.command('down');run(10);a.command('brake');run(6);
  assert.ok(a.x>100&&a.x<drop&&a.speed===0);
  a.command('down');run(32);assert.ok(a.bottom);a.command('call');a.command('tube');run(5);
  a.command('ray');run(11);assert.ok(a.fuse&&!a.lit);run(6);
  for(let i=0;i<4;i++)a.command('back');
  a.command('ray');run(3);assert.ok(a.lit);a.command('line');run(13);
  life.grid.power=()=>false;run(5);assert.equal(a.speed,0);assert.equal(a.apples,0);
  life.grid.power=()=>true;run(78);
  assert.ok(a.apples>=2&&a.served>=1&&a.arrivals>0);
  assert.equal(a.fruit+a.apples+a.basket,4);
  assert.equal(a.served+a.bottles+life.victuals.wine.cafe,2);
}
const p={x:0,y:55,z:0},air=new ChannelAir([],p,1,0,'NORTH');
const exposure=Array.from({length:7200},(_,t)=>air.sample(p,t));
const rain=exposure.filter(w=>w.rain>.55).length/exposure.length;
assert.ok(rain>.02&&rain<.05);air.bringFront(p,15);assert.ok(air.sample(p,15).rain>.8);
console.log('PASS height, low raid, VNOS, automatic interception, branch closure, governor, blackout, clock, freight. Heavy rain',rain);

{
  const log=[],life=setup();
  life.sim={report:(...args)=>log.push(args)};
  const station=new Raid(life);
  station.command('practice');station.step(2,.05,2);
  assert.ok(station.echo&&station.rdf&&!station.tracked);
  station.command('sense');station.command('plot');assert.ok(!station.tracked);
  const initial=station.amplitude;
  for(let i=0;i<13;i++)station.command('cw');
  assert.ok(station.amplitude<initial*.1&&station.balanced);
  life.grid.power=()=>false;station.command('plot');assert.ok(!station.tracked);
  life.grid.power=()=>true;station.command('plot');assert.ok(station.tracked);
  assert.ok(log.some(e=>e.at(-1)==='hqBoard'));
  console.log('PASS RDF manual azimuth null, power interlock and signed bearing report');
}
