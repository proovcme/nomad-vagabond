import assert from 'node:assert/strict';
import {RepairYard} from '../src/repairYard/state.js';
import {BunkerRun} from '../src/park/bunker.js';

function setup(){
  const yard=new RepairYard(),events=[];
  const weather={dock:0,ship:0,origin:0};
  const life={ledger:{millParts:9},sites:{boulogne:{fuel:8},rig:{fuel:8}},
    event:message=>events.push(message),renewalWeather:()=>weather,space:()=>7};
  const tick=(count=1)=>{for(let i=0;i<count;i++)yard.step(life,yard.time+1)};
  const until=predicate=>{
    for(let i=0;i<1000&&!predicate();i++)tick();
    assert.ok(predicate(),JSON.stringify(yard));
  };
  return {yard,life,events,tick,until,weather};
}

{
  const fresh=new RepairYard(true),{life}=setup();
  assert.ok(fresh.ship.parts.every(p=>p.hp===null));
  for(let t=1;t<=72;t++)fresh.step(life,t);
  assert.ok(fresh.safe('ship'));
  assert.ok(fresh.pumpReady);
  assert.equal(fresh.completed,7);
  assert.equal(fresh.store.steel,1);
}
{
  const {yard,life,tick,until,weather,events}=setup();
  tick(4);
  assert.equal(yard.house.job.part.id,'walls');
  assert.equal(yard.store.steel,4);
  const completed=yard.house.job.done;
  yard.command('work-house');
  tick(6);
  assert.equal(yard.house.job.done,completed);
  yard.command('work-house');
  weather.dock=.9;
  tick(8);
  assert.equal(yard.voyage.mode,'berth');
  assert.equal(yard.house.job.done,completed);
  assert.match(yard.routeStatus,/Шквал/);
  weather.dock=0;
  until(()=>yard.pumpReady);
  assert.equal(yard.completed,3);
  assert.deepEqual(yard.house.parts.map(p=>p.id),['frame','walls','roof','pump']);
  assert.ok(yard.house.parts[0].hp<94&&yard.house.parts[0].hp>=85);
  assert.ok(yard.house.parts.slice(1).every(p=>p.hp===100));
  until(()=>yard.voyage.from===1&&yard.voyage.mode==='sailing');
  assert.equal(life.ledger.millParts,7);
  assert.equal(life.sites.boulogne.fuel,6);
  assert.equal(yard.voyage.kits,2);
  assert.equal(yard.voyage.drums,2);
  until(()=>yard.shipAtYard&&!yard.voyage.kits&&!yard.voyage.drums);
  assert.equal(yard.store.steel,6);
  assert.equal(yard.store.parts,4);
  assert.equal(yard.store.fuel,5);
  assert.ok(yard.ship.parts[2].hp<82);
  assert.ok(events.some(message=>message.includes('Курс')||message.includes('вышел')));
}
{
  const {yard,life,tick,until,weather,events}=setup();
  until(()=>yard.voyage.mode==='sailing'&&yard.position>.27);
  const drive=yard.ship.parts[2];
  drive.hp=.3;
  weather.ship=1;
  tick();
  const stranded=yard.position;
  assert.equal(drive.hp,0);
  assert.equal(yard.propSpeed,0);
  assert.equal(yard.voyage.mode,'stranded');
  tick(9);
  assert.equal(yard.position,stranded);
  tick();
  assert.equal(yard.voyage.mode,'tow');
  assert.ok(Math.abs(yard.position-stranded)<1e-12);
  weather.ship=0;
  until(()=>yard.shipAtYard);
  yard.command('work-ship');
  const reserve=yard.store.parts;
  tick(2);
  assert.equal(yard.ship.job.part,drive);
  assert.equal(yard.store.parts,reserve-2);
  until(()=>drive.hp===100);
  assert.ok(yard.safe('ship'));
  assert.ok(events.some(message=>message.includes('выслал буксир')));
  assert.ok(events.some(message=>message.includes('принято — привод')));
  yard.command('hold');
  tick(40);
  assert.ok(yard.shipAtYard);
  assert.equal(yard.voyage.hold,true);
}
{
  const {yard,life,tick,weather,until,events}=setup();
  until(()=>yard.pumpReady);
  yard.command('hold');
  yard.house.parts[0].hp=.1;
  weather.dock=1;
  tick();
  assert.equal(yard.pumpReady,false);
  assert.ok(yard.house.parts.every(p=>p.hp===0));
  assert.ok(yard.house.parts.every(p=>p.fall===yard.time));
  weather.dock=0;
  yard.store.steel=0;
  const old=life.ledger.millParts;
  life.aval={sailing:true,from:0,since:yard.time,arrival:null};
  tick();
  assert.equal(life.ledger.millParts,old-1);
  assert.equal(yard.store.steel,0);
  life.aval={sailing:false,from:1,since:yard.time,arrival:yard.time};
  tick(8);
  assert.equal(yard.store.steel,0);
  tick();
  assert.equal(yard.house.job.part.id,'frame');
  assert.equal(yard.store.steel,0);
  assert.equal(life.ledger.millParts,old-1);
  assert.ok(events.some(message=>message.includes('принят резервный груз')));
}
{
  const {life}=setup();
  const tanker=new BunkerRun();
  tanker.end='boulogne';tanker.lots=2;tanker.pump=1;
  const fuel=life.sites.boulogne.fuel,kits=life.ledger.millParts;
  for(let t=1;t<=5;t++)tanker.step(life,t);
  assert.equal(life.sites.boulogne.fuel,fuel);
  tanker.step(life,6);
  assert.equal(tanker.pump,0);
  assert.equal(tanker.lots,1);
  life.ledger.millParts=2;
  for(let t=7;t<12;t++)tanker.step(life,t);
  assert.equal(tanker.repairEnds,null);
  life.ledger.millParts=kits;
  for(let t=12;t<=31;t++)tanker.step(life,t);
  assert.equal(tanker.pump,100);
  assert.equal(tanker.lots,1);
  assert.equal(life.ledger.millParts,kits-1);
  tanker.step(life,33);
  assert.equal(tanker.lots,0);
  assert.equal(life.sites.boulogne.fuel,fuel+2);
}

{
  const {yard,life,tick,until,events}=setup();
  yard.boarding=true;
  tick(22);
  assert.ok(yard.shipAtYard);
  assert.match(yard.routeStatus,/Трап занят/);
  assert.equal(yard.request('ship','drive',life),true);
  assert.equal(yard.request('ship','bridge',life),false);
  yard.boarding=false;
  tick();
  assert.ok(yard.shipAtYard);
  assert.equal(yard.ship.job.part.id,'drive');
  until(()=>yard.ship.parts[2].hp===100);
  assert.equal(yard.ship.request,null);
  tick();
  assert.equal(yard.voyage.mode,'sailing');
  assert.ok(events.some(message=>message.includes('дефектовка')));
}
console.log('PASS staged construction, scarce freight, storm, loss of drive, tow, rebuild and tanker overhaul');
