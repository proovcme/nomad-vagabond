import {route} from '../src/watch/transmission.js';
import assert from 'node:assert/strict';
import {PowerGrid} from '../src/power.js';
import {Crossing} from '../src/watch/crossing.js';
import {Service} from '../src/rail/dispatch.js';
import {ChannelLife} from '../src/channelLife.js';
import {PortLedger} from '../src/portLedger.js';
import {RepairYard} from '../src/repairYard/state.js';
let wind=8,storm=0;
const ledger=new PortLedger(),life=ledger.life=new ChannelLife(ledger,0);
life.renewal=new RepairYard();
const s=life.renewal.store,grid=life.grid=new PowerGrid(life,()=>({speed:wind,storm}));
const yard=grid.byId.yard;
function advance(seconds){
  for(let i=0;i<seconds;i++){
    grid.solve(++life.now);
    for(const n of grid.nodes){
      const imported=n.links.reduce((sum,l)=>sum+(l.b===n?1:-1)*l.flow,0);
      assert.equal(n.output+imported,n.free+n.received+Math.max(0,n.charge));
      assert.ok(n.battery>=0&&n.battery<=n.limit);
    }
    for(const l of grid.lines)assert.ok(Math.abs(l.flow)<=l.capacity);
  }
}
yard.trip=5;
grid.command('mast-yard');grid.command('mast-yard');
assert.equal(s.steel,4);assert.equal(s.parts,3);
grid.command('pause-yard');advance(6);assert.equal(yard.job.age,0);
grid.command('pause-yard');storm=1;advance(7);
assert.equal(yard.job.age,5);assert.ok(yard.job.wait);
storm=0;advance(18);assert.ok(yard.plant.mast);
grid.command('arm-yard');storm=1;advance(5);
grid.command('release-yard');assert.equal(yard.store,715);advance(1);assert.equal(yard.pulse,48);
advance(17);grid.command('arm-yard');advance(10);assert.ok(yard.lock>0);assert.equal(yard.output,0);
storm=0;advance(20);grid.command('bank-yard');advance(17);assert.equal(yard.limit,27*yard.base);
grid.command('wind-yard');advance(21);assert.equal(yard.output,yard.rated+24);
grid.command('remove-yard-wind');advance(21);assert.equal(yard.output,yard.rated);assert.equal(s.steel,2);
grid.command('rotor-yard');assert.equal(yard.output,0);
grid.command('rotor-yard');assert.equal(yard.output,yard.rated);
for(const line of grid.lines){
  const a={x:22,y:130,z:-5},b={x:11,y:173,z:1880};
  const r=route(a,b,line.i);
  assert.deepEqual(r.at(0),[a.x,a.y,a.z]);assert.deepEqual(r.at(1),[b.x,b.y,b.z]);
  for(let i=0;i<r.count;i++){
    const u=(i+.5)/r.count;
    assert.ok(r.at(u)[1]<(r.at(i/r.count)[1]+r.at((i+1)/r.count)[1])/2);
    assert.ok(Math.abs(r.at(u,2)[1]-r.at(u)[1]-8)<1e-6);
  }
}
const train=new Service([{x:0},{x:133}]);
train.step(.05);for(let i=0;i<180;i++)train.step(.05);
assert.ok(!train.at);
grid.command('isolate-rail');train.noPower=!grid.power('rail');
for(let i=0;i<800;i++)train.step(.05);
assert.ok(train.at&&train.blocked&&train.visits===1);
grid.command('reset');train.noPower=!grid.power('rail');train.step(.05);assert.ok(!train.at);
grid.command('line-0');advance(1);assert.equal(grid.lines[0].flow,0);
grid.command('drill');grid.command('mend-2');assert.equal(ledger.kits,0);
advance(14);assert.ok(!grid.lines[2].broken);advance(113);
assert.ok(!grid.blackout&&grid.recovered);
grid.command('isolate-rig');assert.equal(life.working('rig'),false);
grid.command('reset');wind=0;grid.auto=false;advance(50);
assert.ok(!grid.nodes.some(n=>n.online));
const before=life.sites.boulogne.fuel;grid.command('start');assert.equal(life.sites.boulogne.fuel,before-1);advance(2);assert.ok(grid.nodes.some(n=>n.online));
wind=8;advance(90);assert.ok(grid.nodes.every(n=>n.online));
const stock=s.parts;
grid.trip(grid.lines[5]);grid.command('spare-5');assert.equal(s.parts,stock-1);
grid.command('spare-5');assert.equal(s.parts,stock-1);advance(13);assert.ok(!grid.lines[5].broken);
console.log('PASS grid conservation, transfer, lifting, faults, signal interlock, storm cutoff, repair and recovery');
for(const dt of [.033,.41,.8]){
  const r=new Crossing(1);
  r.step(10,4);
  r.command('dot');r.command('dot');r.command('dot');r.command('dot');assert.equal(r.phase,'call');
  for(const c of r.tape)r.command(c==='·'?'dot':'dash');
  assert.equal(r.phase,'aim');
  r.aim=32;r.command('fire');r.step(2,4);assert.equal(r.phase,'aim');
  function catchLine(){
    r.aim=0;
    for(let i=0;!r.window&&i<700;i++)r.step(dt,4);
    assert.ok(r.window);r.command('fire');r.step(2,4);assert.equal(r.phase,'haul');
  }
  catchLine();r.command('fast');r.step(6,11);
  assert.equal(r.breaks,1);assert.ok(r.remaining>0);
  catchLine();r.command('slow');r.step(21,4);
  assert.equal(r.phase,'letter');r.command('father');assert.equal(r.choice,'father');
}
console.log('PASS optical code, wind lead, broken line, safety brake, reconnection and letter');

// No command may spend a drum twice or advance thermal storage on pause.
{
 const ledger=new PortLedger(),town=ledger.life=new ChannelLife(ledger,0);
 const net=town.grid=new PowerGrid(town,()=>({speed:9,storm:0,temperature:10}));
 const plant=net.byId.dover,h=plant.heat,start=town.sites.rig.fuel;
 const tick=t=>{
   const e=h.energy,f=h.fuel,delivery=h.eta===1?6500:0;
   net.solve(t);
   assert.ok(Math.abs(h.energy-e-h.fire-h.salvage-h.coil+h.loss)<1e-8);
   assert.ok(Math.abs(f+delivery-h.fuel-h.fire)<1e-8);
   assert.ok(h.supply>=h.back&&h.fuel>=0);
 };
 net.command('oil-dover');net.command('oil-dover');assert.equal(town.sites.rig.fuel,start-1);
 const e=h.energy;
 net.command('frost');net.command('isolate-dover');assert.equal(h.energy,e);
 tick(1);assert.equal(h.delivered,0);assert.ok(h.shop>10);
 for(let t=2;t<=35;t++)tick(t);
 assert.ok(h.cold&&h.shelter&&!h.eta);
 net.command('isolate-dover');assert.ok(plant.online&&!town.working('dover'));
 net.command('frost');net.command('heatmode-dover');net.command('heatmode-dover');
 for(let t=36;t<=130;t++)tick(t);
 assert.ok(!h.cold&&town.working('dover'));
 net.command('boiler-dover');net.command('electric-dover');tick(131);
 assert.equal(h.fire,0);assert.ok(h.coil>0&&plant.demand===plant.base+13);
 net.command('pump-dover');tick(132);assert.equal(h.delivered,0);assert.equal(h.coil,0);
 net.command('start');tick(133);assert.ok(net.byId.boulogne.heat.salvage>0);
 console.log('PASS heating balance, delayed oil shipment, room inertia, frost, restart, electric backup and diesel recovery');
}
