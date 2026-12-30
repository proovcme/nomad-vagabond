import assert from 'node:assert/strict';
import {DamageControl} from '../src/sim/damageControl.js';
import {Response} from '../src/sim/response.js';
import {AtlanticLine} from '../src/atlanticLine.js';
import {AvalLine} from '../src/avalLine.js';
import {NorthLine} from '../src/rail/block.js';

function hull(count=6){
  const n=new DamageControl(Array.from({length:count},(_,i)=>({x:20*(Math.floor(i/2)-(count/2-1)/2),z:i%2?7:-7})),108,()=>{});
  n.ceiling=284;
  return n;
}
function tick(n,seconds,step=.1){
  for(let i=0;i<Math.round(seconds/step);i++){
    n.step(step,88);
    assert.equal(n.aboard+n.rafts+n.saved+n.missing,n.crew);
  }
}
for(const dt of [.025,.1,.2]){
  const left=hull(),right=hull();
  left.hit(0,-6);right.hit(0,6);
  tick(left,1,dt);tick(right,1,dt);
  assert.ok(left.roll*right.roll<0&&left.drop>0&&left.shafts[2].rpm<.4);
  left.hit(0,6);tick(left,45,dt);
  assert.ok(left.stable&&left.boost&&left.light&&!left.broken);
  const rescue=hull();
  rescue.auto=false;rescue.hit(0,-7);rescue.hit(0,7);
  rescue.order('boats');rescue.order('tug');
  tick(rescue,40,dt);
  assert.ok(rescue.lost&&rescue.saved>0&&!rescue.pending);
  const late=hull(4);
  late.auto=false;late.hit(12,6);tick(late,9,dt);
  late.order('boats');tick(late,75,dt);
  assert.ok(late.lost&&late.missing===late.crew&&late.saved===0);
}
{
  const area={id:'rail',water:{tower:7000,out:0,bar:1},wind:5,rain:0,stock:1,
    kit(){return !!this.stock&&!!this.stock--}};
  const service=new Response([area],()=>{}),navy=hull();
  const ship={id:'screen',area,kind:'ship',navy,people:0,close(on){this.closed=on}};
  navy.hit(0,7);service.strike(ship);
  for(let i=0;i<1100;i++)service.step(.1);
  assert.ok(!ship.closed&&!navy.active&&!area.stock&&service.restored===1);
  navy.auto=false;navy.hit(-20,7);service.strike(ship);
  for(let i=0;i<550;i++)service.step(.1);
  assert.ok(navy.lost&&ship.closed&&service.restored===1&&!service.calls.size);
  assert.ok(service.teams.every(e=>!e.call));
}
{
  const life={sites:{},civil:{offline:new Set(['landing','wharf'])},event(){},press:{repaired:0},working:()=>false};
  const ferry=new AvalLine();
  ferry.hold=1;ferry.end=1;
  for(let t=1;t<=25;t++)ferry.update(t,life);
  assert.ok(ferry.blocked&&!ferry.delivered&&ferry.hold===1);
  life.civil.offline.delete('landing');
  for(let t=26;t<=36;t++)ferry.update(t,life);
  assert.equal(ferry.delivered,1);
  const convoys=new AtlanticLine(),g=convoys.groups[0];
  g.age=112;convoys.step(life,1);assert.equal(g.age,112);
  life.civil.offline.clear();g.distress=true;convoys.step(life,2);assert.equal(g.age,112);
  g.distress=false;convoys.step(life,3);assert.equal(g.age,113);
  const rail=new NorthLine([0,600,1200,1800,2400].map((x,i)=>({x,name:String(i)})));
  rail.outages=new Set(['nord/1']);
  assert.match(rail.unavailable(rail.trains[0]),/закрыта/);
  rail.outages.clear();assert.doesNotMatch(rail.unavailable(rail.trains[0]),/закрыта/);
}
console.log('PASS shaft moment, alternate drive, ballast, crew conservation, rescue, permanent loss, ferry, station and convoy holds')
