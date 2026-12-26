import assert from 'node:assert/strict';
import {DistrictNetwork} from '../src/districts/network.js';
import {PowerGrid} from '../src/power.js';
import {Helm} from '../src/park/helm.js';
function setup(){
  const life={sites:{mine:{ore:6},rig:{fuel:9},boulogne:{fuel:5}},logistics:{line:[{},{},{},{},{wood:6}],record(){}},
    renewal:{store:{parts:5},ship:{},house:{}},event(){},aval:{}};
  life.grid=new PowerGrid(life,()=>({speed:9,storm:0}));
  return new DistrictNetwork(life,life.grid.nodes.map((n,i)=>({x:i*257,y:i*7,z:i*23})));
}
for(const dt of [.033,.45,1.81]){
  const n=setup(),[a,b,c,d,e,f]=n.rows,run=t=>{for(let x=0;x<t;x+=dt)n.step(Math.min(dt,t-x))};
  n.attack();run(15);
  assert.equal(n.count,3);assert.ok(a.raid.relay);assert.ok(a.light);
  assert.ok(c.cable>62);
  run(24);assert.equal(c.last,'Отбой · район цел');assert.equal(a.raid.turned,1);
  run(22);assert.equal(a.last,'Отбой · район цел');assert.ok(a.ammo<6||a.shots>=2);
  assert.equal(e.last,'Отбой · район цел');
  run(18);a.command('link');a.command('duty');a.launch();run(68.1);
  assert.ok(a.damage>0);assert.ok(a.n.links.some(l=>l.broken));assert.equal(a.raid.relay,null);
  assert.equal(n.life.sites.rig.fuel,9);
  const x=setup(),[assembly,mine,wood,repair,press,oil]=x.rows;
  x.dispatch=false;
  mine.command('batch');assert.equal(mine.source.ore,5);
  x.step(5);mine.n.online=false;const job=mine.job;x.step(12);assert.equal(mine.job,job);
  mine.n.online=true;x.step(19);assert.equal(mine.stock,5);
  x.send(1,4);x.send(1,4);assert.equal(mine.stock,4);
  press.n.online=false;x.step(30);assert.equal(press.bins[1],0);
  press.n.online=true;x.step(1);assert.equal(press.bins[1],1);
  press.command('batch');x.step(20);assert.equal(press.made,3);
  x.send(4,0);x.send(2,0);x.step(20);assembly.command('batch');x.step(17);
  assert.equal(assembly.made,4);assert.equal(assembly.bins[2]+assembly.bins[4],0);
  oil.command('oil');x.step(26);assert.ok(oil.trip);
  oil.command('fix');assert.ok(!oil.trip);assert.equal(oil.bins[3],0);
  const t=x.train;t.send(1);x.step(8);t.command('brake');x.step(8);
  assert.ok(t.moving&&!t.speed&&!t.breaker);t.command('driver');x.step(40);
  assert.ok(!t.moving&&t.breaker&&t.latched);assert.equal(mine.n.mobile,44);
  mine.n.brake=true;x.life.grid.solve(6,false);assert.equal(mine.n.output,44);
  t.command('contact');x.step(1);assert.equal(mine.n.mobile,0);
  const h=new Helm(true,19,40,.1,{x:0,y:300,z:0});
  const wind={x:1,y:0,z:0};
  h.command('right');h.command('up');h.advance(4,wind);
  assert.ok(h.bank>0&&h.y>300&&h.x<0);
  h.command('ignition');h.advance(15,wind);assert.ok(h.stall);
}
console.log('PASS six-sector raid, relays, blackout, production, traction, grid and free trials');
import {SecondSun} from '../src/districts/gold.js';
{
 const net=setup(),l=net.life,g=l.grid; l.now=0;l.districts=net;l.sun=new SecondSun(l);
 g.command('night');assert.equal(g.night,true);
 const full=g.balance.wanted;
 g.command('shade-dover');assert.equal(full-g.balance.wanted,10);
 g.command('shade-dover');l.sun.point('dover');l.sun.step(3);g.solve(3,false);
 assert.equal(g.byId.dover.saved,3);assert.equal(g.balance.wanted,full-3);
 l.sun.command('contract');l.sun.command('gold');l.sun.command('motor');l.sun.step(10);l.sun.step(20);
 assert.equal(l.sun.depth,100);
 let news=0;l.press={print(){news++}};l.sun.command('zoe');l.sun.command('rolling');assert.equal(news,1);assert.equal(l.sun.done,'zoe');
 assert.ok(g.balance.steam>=0);g.cogen=false;g.auto=false;
 for(let t=0;t<42;t++){
   if(t%7===0)g.nodes[t/7].brake=true;
   g.solve(t);
   const b=g.balance;
   assert.equal(b.generated+b.battery,b.served+b.reserve);
   assert.equal(b.served+b.deficit,b.wanted);
   for(const n of g.nodes)assert.equal(n.received+Math.max(0,n.charge)+n.free,n.output+n.links.reduce((s,e)=>s+(e.b===n?1:-1)*e.flow,0));
 }
 assert.ok(g.balance.shed>0);
 console.log('PASS lamps, priorities, incoming and outgoing power, reserve and gold');
}
