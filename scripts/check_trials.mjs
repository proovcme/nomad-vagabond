import assert from 'node:assert/strict';
import {setup} from './rail_fixture.mjs';
import {Crossing,crossingGeometry,deckHalf} from '../src/rail/crossing.js';
import {Mooring} from '../src/rail/drift.js';
import {Trial} from '../src/rail/trials.js';
import {hornType} from '../src/rail/horn.js';

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' vs '+y);
function fixture(mag){
  const chain={stations:[{},{mail:14},{}],bags:0,record(){},petrol:1};
  const d=new Trial(mag,mag?1336:460,chain);
  const step=(seconds,dark=false)=>{for(let i=0;i<seconds*20;i++)d.step(.05,dark,5)};
  return {chain,d,step};
}
for(const magnetic of [true,false]){
  const {chain,d,step}=fixture(magnetic);
  step(1200);
  assert.ok(d.calls>10&&d.sent>4);
  assert.equal(chain.bags+d.bags+chain.stations[1].mail,14);
  assert.equal(d.sent,chain.bags);
  assert.ok(d.x>=0&&d.x<=d.length);
}
{
  const {d,step}=fixture(true);
  step(17);assert.ok(d.speed>10&&d.load>0);
  d.command('closer');step(2);near(d.gap,9);
  step(15,true);near(d.speed,0);near(d.gap,24);assert.equal(d.load,0);
  step(3);near(d.gap,9);d.command('power');step(4);assert.ok(d.speed>1);
  d.command('field');step(8);near(d.speed,0);near(d.gap,24);
}
{
  const {d,step}=fixture(false);
  for(let i=0;i<4;i++)d.command('vent');
  d.command('power');step(6);near(d.x,0);
  d.command('pump');step(10);assert.ok(d.speed>5&&d.fuel<48);
  d.command('doors');assert.ok(!d.open);
  step(50);assert.equal(d.idx,1);near(d.speed,0);
  d.fuel=17;step(1);assert.equal(d.chain.petrol,0);assert.ok(d.fuel>36);
}
{
  const {line,step}=setup(),f=new Crossing(line);
  f.depot={fuel:2};f.manual=true;
  f.plant.fuel=301;f.command('bunker');f.command('bunker');
  assert.equal(f.depot.fuel,1);near(f.plant.fuel,501);
  const m=new Mooring(.32),path={at:x=>[x+m.d[0],m.d[1],m.d[2]]};
  const g=crossingGeometry(path,f);
  path.at=x=>x>g.banks[0]?[x,0,0]:[x+m.d[0],m.d[1],m.d[2]];
  const until=fn=>{
    for(let i=0;i<10000&&!fn();i++){
      m.load({x:7,y:2,z:-3},line.now);m.step(.05);
      step(.05);g.update();
      for(const [j,end] of g.ramps.entries()){
        const link=path.running(path.gap[j]);
        link.forEach((v,k)=>near(v,end.p[k]));
      }
    }
    assert.ok(fn(),f.phase);
  };
  until(()=>f.phase==='secure');
  for(const key of ['shoes','cast','power'])f.command(key);
  until(()=>f.elapsed>5);f.command('hover');
  const before=f.plant.fuel,x=f.x;
  for(let i=0;i<6;i++)f.command('ease');
  step(4);near(x,f.x);assert.ok(f.plant.fuel<before);
  const [a,b]=f.plant.screws;
  assert.ok(a.kn<b.kn&&a.flow<b.flow&&Math.abs(f.plant.list)>.001);
  near(501-f.plant.fuel,f.plant.screws.reduce((s,r)=>s+r.used,0));
  f.command('watch');until(()=>f.phase==='clear');
  const edge=path.running(g.banks[0]);
  g.frame.p.forEach((v,i)=>near(v-deckHalf*g.frame.axis[i],edge[i]));
  assert.ok(Math.abs(f.span-288)>1);until(()=>f.trips===1);
}
{
  const {line}=setup(),f=new Crossing(line);
  f.manual=true;f.port=0;f.x=f.ends[0];f.carried={mass:120,carriage:0};f.phase='secure';f.plant.fuel=21;
  for(let i=0;i<12000;i++)f.update(.05);
  assert.ok(f.plant.fuel>f.reserve&&f.plant.flow===0);
  f.to=1;f.launch();f.paused=true;f.update(.05);
  assert.ok(!f.paused&&!f.manual);
  for(let i=0;i<1000&&f.flying;i++)f.update(.05);
  assert.equal(f.port,1);assert.ok(f.plant.fuel>0);
  f.depot={fuel:1};f.update(.05);
  assert.ok(f.plant.fuel>200);assert.equal(f.depot.fuel,0);
}
assert.equal(new Set(['railcab','michcab','kempcab','expresscab','skyhelm'].map(hornType)).size,5);
console.log('PASS NORD island motion, landing, screw thrust, fuel, tyres, EMS, postal balance and horns');
