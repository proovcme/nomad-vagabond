import assert from 'node:assert/strict';
import {setup} from './sortie_fixture.mjs';
import {roll,park,approach} from '../src/guard/strip.js';
import {Turnaround,belt} from '../src/sim/turnaround.js';
import {lines} from '../src/channelLife.js';

function journey(head,wet=0,braking=false){
  const f={x:0,y:30,z:0,heading:0,wind:{x:4,y:0,z:-head},wet};
  const a={controls:{roll:0,power:1,pitch:1}};
  park(a,f);
  if(braking)Object.assign(a,{brake:true,speed:41,airborne:true,controls:{roll:0,pitch:0,power:0}});
  for(let i=0;i<800&&a.ground&&!a.loss&&!a.landed;i++)roll(a,f,.025);
  assert.ok(!a.loss&&(a.landed||!a.ground));
  return approach(a,f);
}
assert.ok(journey(6).d<journey(0).d&&journey(0).d<journey(-5).d);
assert.ok(journey(0,1,true).d>journey(0,0,true).d);
assert.ok(journey(0,1).side>journey(0,0).side);

for(const step of [.016,.33,1.5]){
  const crew=new Turnaround(),stock={live:true,bins:[0,0,0,1]},depot={fuel:1};
  assert.ok(crew.launch(depot));
  crew.receive(2,88,false,70,0);
  assert.ok(!crew.launch(depot));
  crew.step(120,stock,depot);
  assert.equal(stock.bins[3],0);assert.match(crew.block,/арсенал/);
  stock.bins[0]=1;crew.step(100,stock,depot);
  assert.match(crew.block,/Фитиль/);assert.equal(stock.bins[0],0);
  depot.fuel=1;crew.step(3,stock,depot);
  assert.equal(crew.left,6);assert.equal(crew.pumpLoad,2);
  stock.live=false;crew.step(60,stock,depot);
  assert.equal(crew.left,6);assert.match(crew.block,/тока/);
  crew.hand=true;crew.step(12,stock,depot);assert.equal(crew.left,2);
  assert.equal(crew.pumpLoad,0);
  for(let t=0;t<45;t+=step)crew.step(step,stock,depot);
  assert.equal(crew.completed,1);assert.equal(depot.fuel,0);
  assert.ok(crew.launch(depot));assert.ok(!crew.launch(depot));
}
{
  const {s,life}=setup(0,true);
  life.vessels=lines.map(r=>({...r}));
  s.stores.live=true;
  const at=t=>{life.now=t;s.step(.1)};
  at(33);assert.ok(s.dim&&!s.lights);assert.match(s.horizon.text,/моторов/);
  s.command('runwayLights');assert.ok(s.lights);
  s.stores.live=false;assert.ok(!s.lights);
  s.stores.wired=false;at(44);assert.ok(s.dim);
  at(55);assert.ok(!s.dim);assert.match(s.horizon.text,/Виден/);
  s.stores.wired=s.stores.live=true;
  at(130);at(165);at(175);assert.match(s.horizon.text,/позывной/);
  at(s.next-30);assert.ok(s.dim&&!s.lights);
  at(s.next-15);assert.ok(s.darken);
  const position={};assert.ok(s.distant(0,position));assert.ok(position.z>2400);
  at(s.next);assert.ok(s.active&&s.darken);
}
{
  const {s,a}=setup(2,true);
  assert.match(s.lineStatus,/задании/);
  a.landed=true;assert.match(s.lineStatus,/отбоя/);
  s.result=s.age=20;assert.match(s.lineStatus,/пост/);
  s.command('sortie');assert.equal(s.watch.pilot,a);
}
for(const x of [-9,-7,-5,-3,0,3,5,7,9]){
  const {s,a,wave,life,messages}=setup(3,true),c=wave.combat;
  Object.assign(s.stores,{live:true,bins:[1,0,0,1]});
  s.field.air=s.field.wind={x,z:1,y:0};
  a.controls.power=1;
  while(!(a.ias>=37)&&s.age<20)s.step(.05);
  a.controls.power=0;a.controls.pitch=1;
  while(a.y<104&&!a.loss&&s.age<30)s.step(.05);
  a.release();s.command('gear');s.command('controls');
  while(!a.landed&&s.age<390&&!a.loss)s.step(.05);
  assert.ok(a.landed&&c.down>0,x+' m/s: '+a.loss);
  s.step(.05);assert.ok(s.service.busy);
  s.command('sortie');assert.equal(s.watch.pilot,a);
  // A damaged fighter can land long before the remaining groups turn.
  while(!s.result&&s.age<390)s.step(.05);
  assert.ok(s.result);s.step(28);assert.ok(!s.active);
  if(s.service.busy){s.command('sortie');assert.ok(!s.active)}
  s.step(180);
  assert.ok(s.service.filled&&s.service.completed===1);
  assert.equal(s.stores.bins[0],0);assert.equal(s.stores.bins[3],Number(!a.damage.hits));
  assert.ok(messages.some(row=>row[6]==='apron'));
  s.command('sortie');assert.equal(life.sites.boulogne.fuel,1);
  assert.equal(s.wave.combat.ammo,belt);assert.equal(s.watch.pilot.damage.hits,0);
}
console.log('PASS crosswind recovery, braking, deck masking, interrupted service and second departure');
