import assert from 'node:assert/strict';
import {Expedition} from '../src/ocean/expedition.js';
import {register} from '../src/ocean/register.js';
import {approach,range,tension} from '../src/sim/cloudOcean.js';

// A circuit can include a missed approach. Wait for the physical event.
function until(s,ready,seconds=240){
  for(let i=0;i<seconds*5&&!ready();i++)s.update(.2);
  assert(ready(),s.id+' '+s.a.landing.phase+' '+s.a.landing.failed);
}
function sortie(){
  const log=[],store={parts:3,fuel:1};
  const s=new Expedition({grid:{power:()=>true},renewal:{store},sites:{dover:{food:3}},
    event:m=>log.push(m),logistics:{record:m=>log.push(m)}});
  s.wind.x=4;s.wind.z=-3;
  return s;
}
for(const id of Object.keys(register)){
  const s=sortie();s.select(id);assert.equal(s.id,id);
  for(const k of ['more','left','up','work','stop']){
    s.command(k);s.update(.3);
    const a=s.a;assert(Number.isFinite(a.x+a.y+a.z+a.yaw+a.bank+a.pitch+a.speed),id);
  }
}
{
  const s=sortie(),f=s.fleet;
  assert(range(s.radio.fix,s.wreck)<1e-6);
  s.life.grid.power=()=>false;s.work();assert(!s.fix);
  s.life.grid.power=()=>true;
  s.command('route');assert.equal(s.a.goal,null);
  s.work();s.command('route');s.update(36);assert(s.near);
  s.work();assert.equal(s.crew,12,'no light');
  s.command('lamp');s.work();assert.equal(s.a.load,6);
  s.command('route');s.update(45);assert(s.near);s.work();assert.equal(s.patients,6);
  s.select('hospital');s.work();assert.equal(s.saved,6);assert.equal(s.life.sites.dover.food,2);
  s.select('rescue');s.command('route');s.update(44);assert(s.near);
  s.command('lamp');s.work();s.command('route');s.update(53);assert(s.near);s.work();
  s.select('hospital');s.work();assert.equal(s.saved,12);assert.equal(s.crew+s.patients+f.diver.load+f.rescue.load,0);
  s.select('runner');s.command('route');s.update(65);assert(s.near);
  s.life.grid.power=()=>false;s.work();assert.equal(s.store.fuel,1);
  s.life.grid.power=()=>true;s.work();assert.equal(s.store.fuel,3);s.work();assert.equal(s.store.fuel,1);
  s.a.health=.65;s.select('dock');s.work();assert.equal(f.runner.health,1);assert.equal(s.store.parts,2);
  s.select('sweep');s.work();s.command('route');s.update(45);assert(!s.mines.length);
}
{
  const s=sortie();s.command('fill');s.update(4);assert(s.a.climb<0);
  s.command('blow');s.update(3);assert(s.a.climb>0);assert.equal(s.a.blows,1);
  s.select('ball');s.command('more');s.update(8);assert(s.a.travel>1&&s.a.bank<0);s.work();s.update(6);assert.equal(s.a.speed,0);
  s.select('phare');for(let i=0;i<5;i++)s.command('more');s.update(20);assert(s.a.y>12);
  s.select('shed');s.update(24);s.work();s.update(7);assert.equal(s.a.level,1);
}
for(const wind of [-12,0,12]){
  const s=sortie();s.wind.x=wind;s.home.z=-1630;s.ready=true;
  s.select('besson');s.work();s.command('route');until(s,()=>s.a.goal==='circle');s.work();assert(s.survey);
  s.command('home');until(s,()=>s.a.landing.phase==='roll');
  until(s,()=>s.a.linked);assert(s.a.linked&&s.a.landing.dist>20);
}
{
  const s=sortie();s.select('covert');s.work();s.update(5);
  s.select('hook');s.work();s.update(5);assert(!s.a.linked);
  s.work();assert(!s.a.linked,'cannot catch outside envelope');
  s.command('home');until(s,()=>s.a.linked);assert(s.a.landing.caught);
  const a={...s.a,climb:-9};assert(!approach(a,s.pad('hook'),s.wind).ready);
  s.select('mayo');const m=s.a.payload;s.work();assert(!s.a.linked);assert.equal(s.fleet.mayo.payload+m,s.a.mass);
  s.select('tanker');s.work();s.select('mail');s.a.charge=35;s.command('fuel');
  until(s,()=>s.a.charge>65);assert(s.fleet.tanker.payload<1800&&s.a.charge>65);
  assert.equal(tension(35,40,8),0);assert(tension(48,40,8)>0);
  const p=sortie();p.select('sail');p.update(10);assert(p.a.towed&&range(p.a,p.fleet.tug)>25);p.work();assert(!p.a.towed);
}
{
  const s=sortie();s.select('ramp');s.command('route');s.update(48);
  const parts=s.store.parts;s.work();s.work();assert.equal(s.store.parts,parts+1);
  s.select('fitter');s.command('route');s.update(55);s.work();assert(s.repaired);assert.equal(s.store.parts,parts);
  s.select('liner');s.command('route');s.update(53);s.work();assert(s.a.load>0&&s.a.payload>0);
  s.work();assert.equal(s.a.payload,0);assert.equal(s.life.sites.dover.food,2);
  s.select('whale');s.command('route');
  for(let i=0;i<80&&!s.tags;i++){s.update(.5);s.work()}
  assert(s.tags);
  s.select('geddes');const bank=s.a.bank;s.work();s.update(6);
  assert(Math.abs(bank-s.a.bank)>.13);s.command('balance');s.update(10);
  assert.equal(s.a.trimLoad,1);assert(Math.abs(s.a.rollRate)<.001);
  // A displaced aircraft must turn back onto its route after levelling.
  s.update(18);assert(Math.abs(s.a.bank-bank)<.09);
}
{
  const a=sortie(),b=sortie();
  for(const s of [a,b]){s.command('more');s.command('right');s.command('fill')}
  a.update(6);for(let i=0;i<360;i++)b.update(1/60);
  assert(range(a.a,b.a)<.12&&Math.abs(a.a.y-b.a.y)<.06);
  const prev={...a.a};a.update(0);assert.deepEqual(a.a,prev);
}
console.log('PASS deep rescue, dry dock, grid, wing coupling, rail, pump and turntable');
