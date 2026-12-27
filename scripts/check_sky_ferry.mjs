import assert from 'node:assert/strict';
import {setup} from './rail_fixture.mjs';
import {Crossing,crossingGeometry,deckHalf} from '../src/rail/crossing.js';
import {nose} from '../src/rail/marshalling.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
function testRig(){
  const rig=setup(),f=new Crossing(rig.line);
  const path={at:x=>[x*.8,x*.026,-x*.6]};
  const geo=crossingGeometry(path,f);
  const until=(fn,time=200)=>{
    for(let i=0;i<20*time&&!fn();i++)rig.step(.05);
    assert.ok(fn(),f.phase+' at '+rig.line.now);
  };
  return {...rig,f,path,geo,until};
}
{
  const {line,f,path,geo,step,until}=testRig();
  const d=line.trains[1];
  f.manual=true;f.lift=1.2;f.cross=-9;
  f.command('motor0');f.command('motor1');assert.equal(f.online,3);
  until(()=>f.phase==='secure');
  assert.equal(f.carried,d);assert.equal(d.speed,0);
  f.command('cast');assert.ok(f.locked);
  f.command('shoes');f.command('cast');f.command('power');
  step(6);
  assert.ok(f.secured&&!f.locked);
  const odometer=d.x-d.carriage;
  f.command('hover');const x=f.x;step(5);near(x,f.x);
  f.command('hover');f.dark=true;d.command('power');step(8);
  near(x,f.x);assert.equal(line.sections[3].owner,d);assert.ok(!d.at);
  f.dark=false;d.command('auto');until(()=>f.phase==='trim');f.command('dock');assert.ok(!f.locked);
  f.command('release');assert.ok(f.secured);
  for(const [field,neg,pos] of [['height','down','up'],['side','left','right']]){
    for(let j=0;j<64&&Math.abs(f[field])>.02;j++)f.command(f[field]>0?neg:pos);
  }
  f.command('dock');assert.ok(f.locked);
  until(()=>f.phase==='clear');near(odometer,d.x-d.carriage);
  geo.update();const landing=path.running(geo.banks[0]);
  geo.frame.axis.forEach((v,i)=>near(geo.frame.p[i]-deckHalf*v,landing[i]));
  f.command('release');step(25);assert.equal(f.trips,1);
  until(()=>d.at);assert.equal(d.index,3);
  f.command('watch');until(()=>f.trips===2);
  assert.equal(f.empty,1);
  until(()=>f.phase==='secure'&&f.train?.number===71,650);
  assert.equal(f.mass,120);f.command('watch');f.command('motor2');f.command('shoes');f.command('cast');
  assert.ok(f.locked);assert.match(f.status,/тяги/);
  f.command('motor2');f.command('cast');f.command('power');step(8);
  geo.update();
  const s=nose(f.train.count),a=path.running(f.x-s),b=path.running(f.x+s);
  near(Math.hypot(...a.map((p,i)=>p-b[i])),2*s);
  f.command('watch');until(()=>f.trips>=3);
}
{
  const {f,step,line,fleet}=testRig();
  const trips=new Set(),trackers=line.trains.concat(fleet);
  for(let i=0;i<7200;i++){
    f.cross=10*Math.sin(i/41);f.lift=2*Math.cos(i/37);
    step(1);
    if(f.carried){
      assert.equal(f.block.owner,f.carried);
      if(f.flying){assert.ok(f.secured&&!f.locked);near(f.carried.x,f.x);trips.add(f.carried.number)}
    }
  }
  assert.equal(trips.size,8);assert.ok(f.trips>=50&&f.empty>0);
  assert.ok(trackers.every(t=>t.visits>=(t.passenger?70:23)));
  console.log('10 days with ferry',f.trips,'loaded',f.empty,'empty. Calls:',trackers.map(t=>t.visits));
}
{
  const {fleet:[,g],until,step}=testRig();
  g.command('takeTurn');until(()=>g.turn,1500);
  const order=g.train.slice();
  assert.ok(g.orders&&!g.crew);
  g.command('unhook');assert.ok(g.turn.hook);
  for(const k of ['chock','isolate','part','unhook'])g.command(k);
  g.command('power');step(2);g.command('diverge');assert.ok(!g.turn.loop);
  g.command('brake');step(4);assert.equal(g.turn.v,0);
  g.command('power');until(()=>g.turn.key==='diverge');
  g.command('diverge');assert.ok(g.turn.loop);
  g.command('power');until(()=>g.turn.key==='straight');
  g.command('straight');g.command('power');until(()=>g.turn.key==='hook');
  g.command('connect');assert.ok(!g.turn.hoses);
  for(const k of ['hook','tighten','connect','open','free'])g.command(k);
  assert.ok(!g.turn&&!g.checked);assert.deepEqual(g.train,order.reverse());
  g.command('car-708');g.command('packing');g.command('test');step(11);
  assert.ok(!g.checked&&g.at);assert.match(g.status,/708/);
  g.command('packing');g.command('test');step(9);
  assert.ok(g.checked);assert.ok(g.train.every(w=>w.reserve>4.64));
}
console.log('PASS ferry interlocks, landing, load, wind, runaround, brake leak and recovery');
