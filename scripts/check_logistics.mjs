import {NorthLine} from '../src/rail/block.js';
import {Goods,feederOrder} from '../src/rail/goods.js';
import {Victuals} from '../src/victuals.js';
import {PowerGrid} from '../src/power.js';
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

function setup(scheduled=false){
  const l=new PortLedger(),life=l.life=new ChannelLife(l,0);
  life.press=new ChannelPress(life,{run:192,phase:80});
  life.renewal=new RepairYard();
  life.bunker=new BunkerRun();
  const c=life.logistics=new Logistics(life);
  life.rotor=new RotorLine();life.rotor.supply=c;
  life.east=new EastLine();life.east.supply=c;
  const stations=[0,480,1840,2670,3843].map((x,i)=>({x,name:'Station '+i,mail:0}));
  const n=scheduled?new NorthLine(stations):null;
  const express=n?n.trains[0]:new Service(stations,{passenger:true,limit:28});
  const routes=['cotentinRail','seineRail','normandyRail','chalkCoastRail','valleyGoodsLine','signalInspectionLine'].map((key,i)=>({
    key,d:new Service([{x:0},{x:[430,1200,650,500,105,105][i]}],{passenger:i===3,limit:11})}));
  const forts=[stations[1],stations[3],routes[3].d.stops[1],stations[0],stations[4],routes[4].d.stops[0]].map(station=>({root:{name:'fort'},station}));
  c.attach(stations,forts,express,routes,[{r:new Siding()},{r:new Siding()}]);
  if(n){
    c.north=n;n.trains[0].guard=c.guard;
    const west=n.trains[1];west.guard={food:0};west.onBoard=i=>c.call(i,west);
    const g=new Goods(n,c);g.connectYards();
    routes.forEach(feederOrder);
  }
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
{
  const c=setup(),life=c.life;
  const off=new Set(['dover','rail']);
  life.grid={power:id=>!off.has(id)};
  const provisions=new Victuals(life),{fish,wine}=provisions;
  // No automatic voyages or milling in this isolated strike.
  fish.command('fleet');provisions.stop=true;provisions.policy='bread';
  const grain=life.ledger.grain;
  for(let t=1;t<=167;t++)provisions.step(t);
  assert.equal(wine.vat,0);assert.equal(fish.spoiled,3);
  assert.equal(provisions.batch,0);assert.equal(life.ledger.grain,grain);
  assert.ok(provisions.hungry);assert.equal(provisions.missed,1);
  off.clear();fish.command('sail');
  for(let t=168;t<196;t++)fish.step(t,life);
  assert.equal(fish.phase,'fish');
  for(let t=196;t<=222;t++){
    const delta=fish.target-fish.order;
    if(Math.abs(delta)>2)fish.command(delta>0?'deeper':'higher');
    fish.step(t,life);
  }
  assert.equal(fish.catch,3);
  for(let t=223;t<=280;t++)fish.step(t,life);
  assert.equal(fish.landed,3);assert.equal(fish.tins,3);
  for(let t=1;t<=450;t++)wine.step(t,life);
  assert.equal(wine.total,6);assert.equal(wine.cellar,6);
  wine.rail('normandyRail',0);wine.rail('normandyRail',1);
  assert.equal(wine.dieppe,2);assert.equal(wine.cafe,0);
  wine.rail('picardyRail',0);wine.rail('picardyRail',1);
  provisions.ferry(0);assert.equal(wine.boat,2);assert.equal(wine.cafe,0);
  provisions.land(1);wine.serve();wine.serve();assert.equal(wine.served,1);
  console.log('PASS cold store failure, manual catch, full cellar and two transfers');
}
const c=setup(true),life=c.life,l=life.ledger,opening=c.timberTotal;
const grid=life.grid=new PowerGrid(life,(id,t)=>({speed:5.2+1.25*Math.sin(t*.033+id.length),storm:0}));
const f=life.victuals=new Victuals(life);life.cloudAtWell=t=>t%100<53?1:0;

let loaded=0,kit=0,held=0;
const cabin=[0,0];
for(let t=1;t<=7200;t++){
  l.update(t);
  assert.equal(f.casks,6);assert.equal(4+6+f.crop,f.farm+f.trailer+l.grain+f.wheat+f.batch+Number(!!f.brew));
  const w=f.wine,fish=f.fish;
  assert.equal(w.total,w.cellar+w.freight+w.dieppe+w.picardy+w.pier+w.boat+w.cafe+w.served+c.goods.wagons.filter(q=>q.kind==='wine').reduce((n,q)=>n+q.qty,0));
  assert.ok([w.cellar,w.dieppe,w.pier,w.cafe].every(n=>n>=0&&n<=6));
  assert.equal(3+fish.catch,fish.hold+fish.stock+fish.spoiled+fish.tins/3);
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
    c.north.step(.05);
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
  for(const store of [...c.line,...Object.values(c.holds),c.quay,life.renewal.voyage])
    assert.equal(c.timber.total(store),store.wood,'identified inventory at '+t);
  for(const w of c.goods.wagons)assert.equal(c.timber.total(w),w.kind==='wood'?w.qty:0,'wagon '+w.id);
  assert.equal(c.timber.total(c.timberYard)*4,life.rotor.wood,'blanks at '+t);
  for(const a of [...c.line,...Object.values(c.holds),life.renewal.store,c.quay,c.dock,...c.coast])
    assert.ok(Object.values(a).every(v=>Number.isInteger(v)&&v>=0),'inventory at '+t);
}
assert.ok([...c.timber.products.values()].flat().some(q=>q.waybill&&q.path.includes('«Репер»')&&q.path.includes('«Шпиндель»')),'railway to rotor');
console.log('Main line',c.goods.delivered,'Yards',c.yards.map(y=>y.r.shipped),'Canteen',c.mess);
// Require each scheduled service to cover both directions and the main
// freight to complete its timetable even when more services are added.
const roundTrip=2*(c.stations.length-1);
for(const train of c.north.freights)assert.ok(train.visits>=roundTrip,'incomplete route '+train.number);
const cycles=Math.floor(c.north.now/(c.north.leg*6)+1e-6);
assert.ok(c.goods.visits>=cycles*roundTrip,'missed scheduled freight');
assert.ok(Object.values(c.goods.delivered).every(n=>n>0));
assert.ok(c.yards.every(y=>y.r.shipped>2)&&c.mess.served>2);
assert.ok(f.wine.served>0&&f.poured>0&&f.fish.landed>0&&f.fish.tins>9);
console.log({wine:f.wine.served,beer:f.poured,tins:f.fish.tins,meals:f.meals});
console.log({sawn:c.sawn,loaded,kit,held,woodUsed:c.woodUsed,mail:c.registry,repairs:life.press.repaired,rotors:life.rotor.sent,cars:life.east.cars,stock:life.renewal.store,quay:c.quay,forts:c.forts.map(f=>f.reserve)});
assert.ok(c.sawn>8&&c.woodUsed>8&&loaded&&kit&&held);
assert.ok(c.fitted>0&&c.registry>0&&life.press.repaired>3&&life.east.cars>4);
console.log('PASS ten days of freight, warehouse limits, delay, recovery, mail and industrial supply');
