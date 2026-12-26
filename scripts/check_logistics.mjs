import assert from 'node:assert/strict';
import {ChannelLife} from '../src/channelLife.js';
import {PortLedger} from '../src/portLedger.js';
import {ChannelPress} from '../src/channelPress.js';
import {RepairYard} from '../src/repairYard/state.js';
import {BunkerRun} from '../src/park/bunker.js';
import {RotorLine} from '../src/rotorWorks/line.js';
import {EastLine} from '../src/park/eastLine.js';
import {Logistics} from '../src/rail/logistics.js';
import {Service,Siding} from '../src/rail/dispatch.js';

function setup(){
  const l=new PortLedger(),life=l.life=new ChannelLife(l,0);
  life.press=new ChannelPress(life,{run:192,phase:80});
  life.renewal=new RepairYard();
  life.bunker=new BunkerRun();
  const c=life.logistics=new Logistics(life);
  life.rotor=new RotorLine();life.rotor.supply=c;
  life.east=new EastLine();life.east.supply=c;
  const stations=[0,480,1840,2670,3843].map((x,i)=>({x,name:'Station '+i,mail:0}));
  const express=new Service(stations,{passenger:true,limit:28});
  const routes=['cotentinRail','seineRail','normandyRail','chalkCoastRail','valleyGoodsLine','signalInspectionLine'].map((key,i)=>({
    key,d:new Service([{x:0},{x:[430,1200,650,500,105,105][i]}],{passenger:i===3,limit:11})}));
  const forts=[stations[1],stations[3],routes[3].d.stops[1],stations[0],stations[4],routes[4].d.stops[0]].map(station=>({root:{name:'fort'},station}));
  c.attach(stations,forts,express,routes,[{r:new Siding()},{r:new Siding()}]);
  return c;
}
{
  const c=setup(),life=c.life,store=life.renewal.store;
  c.quay.wood=0;life.rotor.advance(240);
  assert.equal(life.rotor.sent,1);assert.equal(life.rotor.returns,0);
  c.quay.wood=1;life.rotor.advance(22);assert.equal(life.rotor.returns,1);
  assert.equal(c.quay.wood,0);assert.equal(c.woodUsed,1);
  c.truckHold=true;c.quay.glass=1;c.step(1);assert.equal(c.truck,null);
  c.truckHold=false;c.step(2);assert.ok(c.truck.loaded);const before=store.parts;
  c.step(3);assert.equal(store.parts,before);c.step(17);c.step(18);assert.equal(store.parts,before+1);
  c.line[1].wood=8;c.freight('cotentinRail',0);c.freight('cotentinRail',1);
  assert.equal(c.holds.cotentinRail.wood,4);
  c.line[1].wood=5;c.freight('cotentinRail',1);assert.equal(c.holds.cotentinRail.wood,1);
  store.steel=0;life.east.update(80,5,()=>{});assert.ok(life.east.waiting);
  store.steel=5;c.policy='repairs';life.east.update(1,5,()=>{});assert.ok(life.east.waiting);
  c.policy='balanced';life.east.update(1,5,()=>{});assert.equal(store.steel,4);
}
{
  const c=setup(),f=c.forts[3],shunter=c.yards[0].r;
  f.flying=true;f.age=42;f.reserve=0;
  c.supply(f,c.rations,'food');
  assert.equal(f.waiting,4);assert.equal(f.reserve,0);
  f.age=0;c.step(2);c.step(3);
  assert.equal(f.waiting,0);assert.equal(f.reserve,4);
  shunter.command('points');shunter.command('auto');
  for(let i=0;i<10000;i++)shunter.step(.05);
  assert.equal(shunter.shipped,4);assert.equal(c.stations[1].outbox,0);
  c.call(1);
  for(let i=0;i<4000;i++)shunter.step(.05);
  assert.equal(shunter.shipped,5);
}
const c=setup(),life=c.life,l=life.ledger,opening=c.timberTotal;
c.yards[1].r.command('auto');
let loaded=0,kit=0,held=0;
const cabin=[0,0];
for(let t=1;t<=7200;t++){
  l.update(t);
  for(const [hold,leg] of [['cargo',68],['shipCargo',113]]){
    const east=Math.floor(t/leg)%2;
    if(t%leg===5)l.load(east,hold);
    if(t%leg===leg-7)l.unload(1-east,hold);
  }
  if(t%60===0){
    const dock=t/60%2;c.cable(dock,false,cabin[dock]);cabin[1-dock]=c.cable(dock,true);
  }
  if(t===280)c.routes[1].d.command('hold');
  if(t===800)c.routes[1].d.command('hold');
  if(t===200)life.renewal.command('hold');
  if(t===560)life.renewal.command('hold');
  for(let i=0;i<20;i++){
    c.express.step(.05);
    for(const r of c.routes)r.d.step(.05);
    for(const y of c.yards)y.r.step(.05);
  }
  life.rotor.advance(1);life.east.update(1,7,()=>{});
  if(c.rotorWaiting)held++;
  if(life.renewal.voyage.wood)loaded++;
  if(life.renewal.voyage.kits)kit++;
  assert.ok(c.line.every(a=>a.wood<=8&&a.parts<=8));
  assert.ok(Object.values(c.holds).every(h=>h.parts+h.wood<=4));
  assert.equal(c.timberTotal,opening+c.sawn,'timber balance at '+t);
  for(const a of [...c.line,...Object.values(c.holds),life.renewal.store,c.quay,c.dock,...c.coast])
    assert.ok(Object.values(a).every(v=>Number.isInteger(v)&&v>=0),'inventory at '+t);
}
console.log({sawn:c.sawn,loaded,kit,held,woodUsed:c.woodUsed,mail:c.registry,repairs:life.press.repaired,rotors:life.rotor.sent,cars:life.east.cars,stock:life.renewal.store,quay:c.quay,forts:c.forts.map(f=>f.reserve)});
assert.ok(c.sawn>8&&c.woodUsed>8&&loaded&&kit&&held);
assert.ok(c.fitted>0&&c.registry>0&&life.press.repaired>3&&life.east.cars>4);
console.log('PASS ten days of freight, warehouse limits, delay, recovery, mail and industrial supply');
