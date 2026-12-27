import assert from 'node:assert/strict';
import {PowerGrid} from '../src/power.js';
import {ChannelLife} from '../src/channelLife.js';
import {PortLedger} from '../src/portLedger.js';
import {WindSet} from '../src/watch/energy.js';
import {Suburban,OilTrain} from '../src/rail/traction.js';
import {RailDepot} from '../src/rail/refuel.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);
const life=new ChannelLife(new PortLedger(),0);
const grid=life.grid=new PowerGrid(life,()=>({speed:9,storm:0}));
const train=new Suburban(1108),depot=new RailDepot({life,record(){}});
const oil=new OilTrain(depot,1108),{store}=depot;
life.logistics={traction:{train,oil}};
const tower=new WindSet('ВЭС-100','rail',100,null,36,true);
const wind=x=>tower.solve({x,z:0},false,true);
assert.equal(wind(11),100);
assert.equal(wind(25),0);assert.equal(wind(20),0);assert.ok(wind(18)>0);
assert.equal(wind(2),0);
grid.machines=[tower,new WindSet('Б','boulogne',100,null,36,true)];
grid.windAt=()=>({x:11,z:0});
grid.command('night');
for(const n of grid.nodes){
  assert.equal(n.totals.works+n.totals.home+n.totals.city+n.totals.guard+n.totals.rail,n.essential);
  assert.equal(n.essential,n.base+n.heat.draw);
  for(const key in n.breakers){
    const was=n.demand;
    grid.command('feed-'+n.id+'-'+key);
    assert.ok(n.demand<was);assert.equal(grid.power(n.id,key),false);
    if(key==='works')assert.equal(n.lit.shop,0);
    if(key==='home')assert.equal(n.lit.home,0);
    if(key==='city')assert.equal(n.lit.street,0);
    grid.command('feed-'+n.id+'-'+key);
  }
}
const yard=grid.byId.yard;
for(const l of yard.links)grid.command('line-'+l.i);
grid.command('actadis-off');
assert.ok(yard.lit.street);assert.equal(grid.byId.dover.lit.street,0);
grid.command('reset');grid.command('actadis-off');assert.equal(yard.lit.street,0);
grid.command('actadis-on');assert.ok(yard.lit.street);
grid.command('machine-0');assert.equal(tower.kw,0);assert.equal(grid.meter.generated,0);
grid.command('machine-0');grid.command('night');
const frames=(s,fn)=>{for(let i=0;i<s*20;i++)fn(.05)};
grid.command('feed-boulogne-rail');
frames(8,h=>oil.step(h,grid));assert.equal(oil.total,0);
grid.command('feed-boulogne-rail');
life.sites.boulogne.fuel=3;
frames(20,h=>oil.step(h,grid));
assert.equal(life.sites.boulogne.fuel,1);close(oil.total,400);
oil.command('hold');frames(20,h=>oil.step(h,grid));assert.equal(oil.speed,0);assert.ok(oil.x>1000);
oil.command('hold');grid.command('feed-rail-rail');
frames(125,h=>oil.step(h,grid));
assert.equal(oil.phase,'unload');close(store.diesel,200);close(store.petrol,40);
grid.command('feed-rail-rail');frames(20,h=>oil.step(h,grid));
close(store.diesel,400);close(store.petrol,240);close(oil.shipped,400);
assert.ok(oil.spent>0);assert.equal(oil.trips,1);

for(let i=0;i<720;i++){
  grid.solve(++life.now);
  const z=grid.balance;
  assert.equal(z.generated+z.battery,z.served+z.reserve);
  assert.equal(Object.values(z.sources).reduce((a,b)=>a+b),z.generated);
  frames(1,h=>train.step(h,grid));
}
assert.ok(train.calls>=4,train.calls);assert.ok(train.total>65);
for(const s of train.stations){
  close(1600+s.drawn,s.energy+s.loss+s.sent);assert.ok(s.sent>0);
}
const d=new Suburban(1108);
d.command('west');frames(10,h=>d.step(h,grid,-.02));assert.equal(d.speed,0);
d.command('tie');frames(6,h=>d.step(h,grid));assert.ok(d.speed>1);assert.equal(d.source,1);
d.command('wire');const v=d.speed;frames(2,h=>d.step(h,grid));
assert.ok(d.speed<v&&d.speed>0);assert.equal(d.amps,0);assert.equal(d.volts,0);
console.log('PASS',train.calls,'arrivals, DC supply, converter energy, tank deliveries, 30 breakers, Actadis isolation and energy balance');

const rings=[0,1,2].map(i=>Object.assign(new WindSet('H'+i,'rail',24,null,0,true),{high:true,maxRPM:7.5}));
grid.machines.push(...rings);
for(let i=0;i<5;i++)grid.solve(++life.now);
assert.equal(grid.byId.rail.crown,48);
grid.byId.rail.crownOpen=true;grid.solve(++life.now);assert.equal(grid.byId.rail.crown,0);
close(rings.reduce((a,m)=>a+m.kw,0),0);
grid.byId.rail.crownOpen=false;grid.solve(++life.now);assert.equal(grid.byId.rail.crown,48);
close(rings.reduce((a,m)=>a+m.kw,0),48);
rings[0].brake=rings[1].brake=true;
grid.solve(++life.now);assert.equal(grid.byId.rail.crown,24);
grid.command('rotor-yard');grid.solve(++life.now);
const line=grid.lines.find(l=>l.current>0);
assert.ok(line?.watts>0&&line.drop>0);
const kwh=line.kwh;
grid.command('line-'+line.i);
assert.equal(line.watts,0);assert.equal(line.current,0);assert.equal(line.kwh,kwh);
grid.command('line-'+line.i);
grid.command('feed-rail-rail');grid.command('feed-boulogne-rail');
frames(1,h=>train.step(h,grid));assert.equal(train.volts,0);
assert.equal(grid.byId.rail.traction,0);
assert.equal(grid.byId.boulogne.traction,0);
assert.ok(grid.power('rail','city'));
console.log('PASS ring pickups, cable limit, loss metering, feeder separation');
