import assert from 'node:assert/strict';
import {DamageControl} from '../src/sim/damageControl.js';
import {Salvage} from '../src/sim/salvage.js';
import {Response} from '../src/sim/response.js';
import {ChannelLife} from '../src/channelLife.js';
import {PortLedger} from '../src/portLedger.js';
import {BunkerRun} from '../src/park/bunker.js';
import {RepairYard} from '../src/repairYard/state.js';
import {Logistics} from '../src/rail/logistics.js';
import {AtlanticLine} from '../src/atlanticLine.js';
import {manifest} from '../src/civil/manifest.js';
import {oceanManifest,coastManifest} from '../src/civil/merchants.js';
import {CivilDefence} from '../src/civil/defence.js';
import {WindSet} from '../src/watch/energy.js';

function setup(){
  const l=new ChannelLife(new PortLedger(),0);
  l.ledger.life=l;l.renewal=new RepairYard(false);l.bunker=new BunkerRun();
  l.logistics=new Logistics(l);l.atlantic=new AtlanticLine();l.civil={offline:new Set()};
  return l;
}
const shafts=[-5,5].flatMap(x=>[-3,3].map(z=>({x,z})));
const area={id:'yard',water:{tower:5000,bar:1,out:0},wind:0,rain:0,kit(){assert.fail('repair outside yard')}};
function accident(id,v,l,dock){
  const n=new DamageControl(shafts,8,()=>{});n.ceiling=380;
  const j=new Salvage(n,manifest(l,v),dock,30);
  const a={id,name:id,kind:'ship',people:0,area,navy:n,salvage:j,close(on){v.disabled=on}};
  n.hit(3,4);j.begin();
  return a;
}
{
  const life=setup(),v=life.vessels[0],oil=life.bunker;
  v.hold={kind:'ore',lots:3};oil.lots=2;
  const room=life.space('dover','ore'),fuelRoom=life.space('boulogne','fuel');
  const r=new Response([area],()=>{}),store={steel:0,parts:2,fuel:2};
  let power=false;
  const dock={store,ready:()=>power?'':'Нет тока'};
  const a=accident('ore',v,life,dock),b=accident('fuel',oil,life,dock);
  r.strike(a);r.strike(b);
  const run=t=>{for(let i=0;i<t*5;i++)r.step(.2)};
  run(120);
  assert.equal(dock.occupied,a.salvage);assert.equal(a.salvage.phase,'dock');
  assert.equal(b.salvage.phase,'distress');assert.equal(b.salvage.approach,0);
  assert.equal(v.hold,null);assert.equal(oil.volume,20);
  assert.equal(life.space('dover','ore'),room);assert.equal(life.space('boulogne','fuel'),fuelRoom);
  assert.equal(oil.delivered,2);assert.equal(store.parts,2);
  power=true;run(1);assert.equal(a.salvage.phase,'dock');
  store.steel=4;run(2);const left=a.salvage.work;
  power=false;run(15);assert.equal(a.salvage.work,left);
  power=true;run(180);
  assert.equal(dock.occupied,undefined);assert.equal(r.restored,2);assert.ok(!v.disabled&&!oil.disabled);
  assert.deepEqual(store,{steel:0,parts:0,fuel:0});
  assert.ok(a.navy.shafts.every(s=>s.health===1));assert.equal(oil.delivered,2);
}
{
  const life=setup(),v=life.vessels[0];v.hold={kind:'food',lots:3};
  const before=life.sites.mine.food,room=life.space('mine','food');
  const a=accident('ore',v,life,{store:life.renewal.store,ready:()=>''});
  const r=new Response([area],()=>{}),j=r.strike(a);
  j.heat=0;
  a.navy.auto=false;a.salvage.order('transfer');
  for(let i=0;i<46;i++)r.step(.2);
  assert.equal(a.salvage.loaded,1);assert.equal(life.space('mine','food'),room);
  life.closed=()=>true;a.navy.ceiling=0;
  for(let i=0;i<150;i++)r.step(.2);
  assert.ok(a.navy.lost&&r.calls.size);assert.equal(a.salvage.lost,2);
  assert.equal(life.sites.mine.food,before);
  life.closed=()=>false;r.step(.2);r.step(.2);
  assert.equal(life.sites.mine.food,before+1);assert.equal(r.calls.size,0);
  assert.equal(v.hold,null);assert.ok(v.disabled);
}
{
  const l=setup(),y=l.renewal,v=y.voyage;
  Object.assign(v,{wood:1,kits:2,plates:1,drums:1});
  const q=l.logistics.quay,wood=q.wood,old={...y.store};
  const cargo=manifest(l,y);
  const label=l.logistics.timber.add(v,1,'Тест');
  while(cargo.count())cargo.take();
  assert.equal(l.logistics.timber.rows(y.lighter)[0].id,label);
  cargo.land();
  assert.equal(q.wood,wood+1);assert.ok(l.logistics.timber.rows(q).some(t=>t.id===label));
  assert.deepEqual(y.store,{steel:old.steel+4,parts:old.parts+1,fuel:old.fuel+1});
}
{
  const l=setup(),line=l.atlantic,g=line.groups[0],slot=g.hulls[0];
  const hold=oceanManifest(l,g,slot,0);slot.disabled=true;
  const age=g.age;line.step(l,1);assert.equal(g.age,age);
  hold.take();hold.discard();assert.equal(g.incoming,g.hulls[1].incoming);
  hold.land();assert.equal(line.received,1);
  slot.disabled=false;g.age=155;line.step(l,2);assert.equal(line.received,3);
  l.coaster={};l.ledger.shipCargo={kind:'flour',lots:2};l.logistics.aux.shipCargo.fuel=1;
  const coast=coastManifest(l),before=l.ledger.portFlour;
  while(coast.count())coast.take();
  coast.land();assert.equal(l.ledger.portFlour,before+2);assert.equal(l.logistics.airfield.fuel,2);
  l.civil.offline.add('terminal/boulogne');l.ledger.unload(true);assert.equal(l.ledger.cargo.lots,2);
  l.civil.offline.clear();l.ledger.unload(true);assert.equal(l.ledger.cargo.lots,0);
  const machine=new WindSet('ВЭС','rail',24,null,20);
  const run=()=>machine.solve({x:10,z:0},false,true);
  assert.ok(run()>0);machine.damaged=true;assert.equal(run(),0);machine.damaged=false;assert.ok(run()>0);
}
{
  const roof={mount:true,box:{x:0,z:0,halfX:7,halfZ:4,height:10},position:{x:-2,y:33,z:0,yaw:.5},lo:-1};
  const scan={strips:new Map([[-1,new Set([roof])],[0,new Set([roof])]]),mobile:[]};
  const full={assets:[roof]};
  for(const z of [-5,0,9])for(const x of [-10,-1,0,5,11]){
    const args=[{x:x-1,y:12,z},{x,y:8,z},Infinity,1,.05];
    assert.deepEqual(CivilDefence.prototype.firstHit.call(scan,...args),CivilDefence.prototype.firstHit.call(full,...args));
  }
}
console.log('PASS salvage · two callers, berth, blackout, fuel, steel, loss, delayed discharge, timber lots, ocean and air freight, wind outage');
