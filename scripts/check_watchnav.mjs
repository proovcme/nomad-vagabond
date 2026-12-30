import assert from 'node:assert/strict';
import {Helm} from '../src/park/helm.js';
import {Refit} from '../src/refit/watch.js';
import {LaneWatch} from '../src/rail/traffic.js';
import {watchAt,orders,roster} from '../src/ocean/duty.js';
import {Expedition} from '../src/ocean/expedition.js';
import {dispatch} from '../src/ocean/logbook.js';
import {flyingReadings} from '../src/ocean/flightPanel.js';
import {sample} from '../src/ocean/capsule.js';
import {RailAirspace} from '../src/rail/airspace.js';

for(const flying of [true,false]){
  const h=new Helm(flying,22,flying?42:16,0,{x:0,y:100,z:0});
  h.command('pilot');h.command('right');h.command('up');h.advance(35,{x:0,y:0,z:0});
  assert(Math.abs(h.y-125)<1&&Math.abs(h.heading-Math.PI/18)<.05);
  h.command('level');assert(!h.pilot);
}
for(const choice of ['hand','radio']){
  const r=new Refit();
  r.act('start');assert(!r.diesel);
  r.act(choice);while(r.charge<1)r.act('crank');
  r.act('bush');r.act('line');assert(new Refit(r.save()).bushed);
  r.act('start');r.act('pair1');assert(!r.pairs[1]);
  r.act('pump');r.step(2);
  r.act('pair0');r.act('pair1');r.step(.1);assert(!r.diesel&&r.trip);
  while(r.charge<1)r.act('crank');
  r.act('start');r.act('pump');r.step(2);
  r.act('release');assert(r.lashed);
  for(const k of ['pair1','pair0','pair2']){r.act(k);r.step(3.2);assert(r.diesel)}
  assert(r.pull>1&&r.height===0);
  r.act('release');r.step(15);assert(r.done&&r.height>=38&&r.fuel<48);
}
const d=watchAt(0),later=watchAt(720);
assert.notEqual(d.team,later.team);
assert(watchAt(119).relief&&!watchAt(120).relief);
for(const m of [16,18]){
  const dog=watchAt((m-8)*30);assert.equal(dog.end-dog.start,120);
}
const a={sector:0,answer:0,accepted:0,manual:true,throttle:1};
assert.equal(orders(a,.05,d),0);assert.equal(a.answer,0);assert.equal(orders(a,1,d),1);
assert.equal(a.answer,3);
const s=new Expedition({grid:{power:()=>true},renewal:{store:{parts:3}},event(){}});
s.select('tanker');s.update(2);
const pilot=roster(s.a,d);assert.equal(roster(s.a,later).line,pilot.line);
const read=()=>flyingReadings(s.a,s);
const before=read();s.command('baro+');assert(read()[4]>before[4]+20);assert(Math.abs(read()[3]-before[3])<.1);
s.a.y+=20;sample(s.a,s.wind,.2);assert(read()[3]>0);
s.command('hold');s.command('higher');s.command('port');
const target=s.a.levelOff;s.update(22);
assert(Math.abs(s.a.y-target)<1&&s.a.charge<100);
s.command('left');assert(!s.a.goal&&s.a.manual);
dispatch(s,'broadcast');assert(!s.verdict);s.survey=true;s.saved=12;
dispatch(s,'broadcast');dispatch(s,'broadcast');assert(s.verdict&&s.store.parts===2);
const space=new RailAirspace(),watch=space.watch;
space.reserve(-40,50,0,40,50,0);
const p={position:{x:0,y:0,z:0},rotation:{y:0}};
watch.begin(1);space.route(p,12,10);assert(p.position.y>=66);
const box={minX:-9,maxX:9,minZ:0,maxZ:20,top:65,bottom:-20};
const grid=new LaneWatch();
grid.begin(1,{terrain:[box]});
assert.equal(grid.terrain({x:-6,y:12,z:4},4,10),75);
assert.equal(grid.terrain({x:0,y:-80,z:10},5,8),-80);
const one={},two={};
for(const t of [0,.5]){
  grid.begin(t+1);
  grid.track(one,{x:-50+10*t,y:55,z:0},7,5,1);
  grid.track(two,{x:0,y:55,z:-50+10*t},7,5,1);
}
assert(grid.conflict(grid.tracks.get(two))>55);
assert(grid.conflict(grid.tracks.get(one))<55);
grid.begin(4);assert(!grid.tracks.size);
const path={running:x=>[x,0,0]},train={x:0,speed:14,dir:1,remaining:220,stopping:80};
grid.track(one,{x:56,y:0,z:0},3,2,0);
assert(grid.railLimit(train,path)<50);
assert(grid.blocked(two,{x:5,y:0,z:0},3,2));
grid.begin(6);assert.equal(grid.railLimit(train,path),Infinity);
console.log('PASS watch handover, capsule, telegraph, heading hold, crossing priority, obstacle braking, rescue, both cruiser starts and blackout');
