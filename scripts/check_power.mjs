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
