import assert from 'node:assert/strict';
import {Waterworks} from '../src/watch/water.js';
import {PowerGrid} from '../src/power.js';
import {ChannelLife} from '../src/channelLife.js';
import {PortLedger} from '../src/portLedger.js';
import {RailDepot} from '../src/rail/refuel.js';

const life=new ChannelLife(new PortLedger(),0);
let rain=0;
const g=life.grid=new PowerGrid(life,()=>({rain,cloud:rain,speed:9,storm:0}));
for(const n of g.nodes){
  n.water=new Waterworks(n.id);
  const b=g.local.block(n.id,n.name,g.local.blocks.length+1);
  g.local.service(b,'pump/'+n.id,n.name,'city','home',true);
}
const yard=g.byId.yard,w=yard.water;
w.addRoof(130,13);
const total=q=>q.sump+q.raw+q.tower+q.boiler+q.waste+q.out-q.input;
const start=total(w);
const tick=()=>{
  g.solve(++life.now);
  assert.ok(Math.abs(total(w)-start)<1e-6,'water balance');
  for(const n of g.nodes){
    const q=n.water;
    assert.ok(q.sump>=0&&q.sump<=q.sumpMax&&q.raw>=0&&q.raw<=q.capacity&&q.tower>=0&&q.tower<=q.max);
    if(q.running)assert.ok(g.local.address('pump/'+n.id).load>=2);
  }
};
tick();assert.ok(w.running&&w.flow===155);
const box=g.local.address('pump/yard');
g.local.command(box,'switch');const level=w.tower;
for(let i=0;i<30;i++)tick();
assert.ok(w.tower<level&&w.bar>0&&!w.flow&&!w.short);
assert.equal(box.kw,0);
rain=.2;tick();assert.equal(w.rain,0);rain=1;
tick();assert.ok(w.rain>0);
for(let i=0;i<20;i++)tick();
assert.ok(w.spill>0&&w.sump===12000&&!w.lift);
const amount=total(w);
g.solve(life.now,false);assert.equal(total(w),amount);
w.command('burst',g,yard);tick();assert.ok(w.leak);
w.command('burst',g,yard);assert.ok(w.burst);
w.command('valve',g,yard);tick();assert.ok(!w.leak&&!w.bar&&w.starved);
w.command('burst',g,yard);w.command('valve',g,yard);
g.local.command(box,'switch');tick();assert.ok(w.flow&&w.bar&&!w.starved);
rain=0;
w.feed=false;
for(let i=0;i<560;i++)tick();
assert.ok(!yard.heat.running&&w.boiler<80);
w.feed=true;tick();assert.ok(yard.heat.running);
const depot=new RailDepot({life,record(){}});
depot.store.water=0;
const station=g.byId.rail.water;
station.tower=3500;
const well=life.water.volume;
depot.restock('water',1);assert.equal(station.tower,2500);
assert.equal(life.water.volume,well);assert.equal(depot.store.water,0);
depot.restock('water',9);assert.equal(depot.store.water,1000);
depot.store.water=0;depot.restock('water',1);
assert.equal(life.water.volume,well-1);
for(let i=0;i<3500;i++)tick();
assert.ok(w.starved&&!w.flow&&!w.bar);
rain=1;for(let i=0;i<12;i++)tick();
assert.ok(!w.starved&&w.bar>0);
console.log('PASS rainfall, first flush, storage, pump outage, burst, boiler, locomotive reserve, drought and recovery');
