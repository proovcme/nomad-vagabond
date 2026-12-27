import assert from 'node:assert/strict';
import {RailDepot,attachDepot} from '../src/rail/refuel.js';
import {setup} from './rail_fixture.mjs';
import {Crossing} from '../src/rail/crossing.js';
import {Trial} from '../src/rail/trials.js';
import {Service} from '../src/rail/dispatch.js';
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' vs '+y);
const chain={life:{sites:{boulogne:{fuel:4}},water:{volume:3}},valley:{coal:4},record(){},petrol:1};
const depot=new RailDepot(chain);
const steam=depot.engine('steam');
const step=n=>{for(let i=0;i<20*n;i++)depot.step(.05)};
steam.sample(.05,6,true,false);steam.request('water');assert.ok(!steam.busy);
steam.sample(.05,0,false,true);const start=steam.level.water;
steam.request('water');assert.ok(steam.blocked);step(1);near(start,steam.level.water);
step(12);near(steam.level.water,3200);near(steam.level.water+depot.store.water,2000+start);
steam.request('coal');step(8);near(steam.level.coal,520);
steam.level.water=0;step(15);near(depot.store.water,0);
assert.equal(chain.life.water.volume,3);
chain.life.water.volume++;step(10);assert.equal(chain.life.water.volume,3);
near(depot.store.water,1000);
const d=new Service([{x:0},{x:500}]);
d.at=false;d.speed=7;d.tank=depot.engine('diesel');
d.tank.level.diesel=0;d.tank.auto=false;
function run(n){
  for(let i=0;i<n*20;i++){
    d.tank.sample(.05,d.speed,true,d.at);depot.step(.05);d.step(.05);
  }
}
run(10);near(d.speed,0);assert.ok(d.x>0&&d.x<30);
d.tank.request('diesel');const x=d.x;run(17);near(x,d.x);near(d.tank.level.diesel,0);
run(13);assert.ok(d.x>x&&d.tank.level.diesel>0);near(d.tank.spent.diesel+d.tank.level.diesel+depot.store.diesel,200);
const bus=depot.engine('bus');bus.level.petrol=32;bus.sample(.05,0,false,true);
bus.request('petrol');step(8);near(bus.can+bus.spent.petrol,4);assert.equal(chain.petrol,0);near(bus.level.petrol,48);
{
  const {line,fleet,step}=setup(),c=line.goods.chain;
  const f=new Crossing(line);c.north=line;
  c.life.sites={boulogne:{fuel:6}};c.life.water={volume:6};c.petrol=1;
  c.life.press.trainTime=t=>t;c.life.press.half=83;
  const supply=attachDepot(c,fleet,c.yards,[],{phase:0,run:78,from:0,to:460},new Trial(false,460,c));
  for(let i=0;i<7200*20;i++){
    supply.step(.05,line.now);step(.05);
    if(!(i%2400)){c.life.sites.boulogne.fuel=Math.min(6,c.life.sites.boulogne.fuel+1);c.life.water.volume++;c.valley.coal++}
  }
  assert.ok(f.trips>=50);assert.ok(fleet.every(g=>g.visits>=23));
  assert.ok(line.trains.every(d=>Number.isFinite(d.tank.level.diesel)&&d.tank.spent.diesel>10));
}
console.log('PASS steam, diesel, petrol, emergency delivery, household reserve, 10-day NORD timetable');
