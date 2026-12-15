import assert from 'node:assert/strict';
import {PortLedger} from '../src/portLedger.js';
import {ChannelLife} from '../src/channelLife.js';
import {ChannelPress} from '../src/channelPress.js';
import {coasterVisitAt} from '../src/content/fairway.js';
import {createRequire} from 'node:module';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const {trainPosition}=await import('../src/props/railwayTraffic.js');

import {walkToWork,watchAt} from '../src/props/channelHomes.js';
import {Meridian} from '../src/meridian.js';
import {channelReel} from '../src/channelReel.js';
import {bulletins} from '../src/avalAir.js';
import {statSync} from 'node:fs';

const stalled=new Meridian();
const mock={aval:{installed:3},closed:()=>true,event(){}};
for(let t=1;t<=720;t++)stalled.update(t,mock);
assert.equal(stalled.panels,3);
assert.equal(stalled.departure,null);
mock.aval.installed++;
stalled.update(721,mock);
assert.equal(stalled.departure,null);
mock.closed=()=>false;
stalled.update(722,mock);
assert.equal(stalled.departure,722);

const ledger=new PortLedger();
const life=ledger.life=new ChannelLife(ledger,0);
const route={phase:80,run:194.177924157836};
life.cloudAtWell=t=>t>=150&&t<250?1:0;
const press=life.press=new ChannelPress(life,route);
const first=structuredClone(press.issues[0]);
const reel=channelReel(life,[]);
reel.reset();
let heldAt,issues=0,scene='yard';
for(let t=0;t<=720*26;t++){
  ledger.update(t);
  const shot=reel.next(1,scene);
  if(shot)scene=shot[0];
  if(t===33)assert.equal(life.meridian.log.length,1);
  if(t===34){
    assert.equal(life.meridian.log.length,2);
    assert.equal(scene,'post');
    assert.equal(press.issues[0].signal.time,0);
  }
  if(t===720)assert.equal(life.meridian.departure,null);
  const f=life.aval;
  assert.equal(press.stock+press.pit+press.wagon+press.repaired,7+press.mined);
  assert.ok(press.pit<=6&&press.pit>=0&&press.wagon<=6&&press.wagon>=0);
  assert.ok(f.steam>=0&&f.steam<=48);
  if(t===745)assert.equal(press.pit,6);
  assert.ok(f.rolled*2<=press.repaired&&f.stock>=0&&f.installed<=f.delivered);
  assert.equal(f.stock+f.hold+f.delivered,f.rolled);
  if(t===1080)assert.equal(life.meridian.departure,null);
  if(life.meridian.departure!==null){
    const age=t-life.meridian.departure;
    if(age<27||age>=335&&age<360)assert.equal(scene,'yard');
    if(age===360)assert.equal(life.meridian.berth,null);
  }
  const v=coasterVisitAt(t),d=t-v.start-v.inspection;
  if(d===8)ledger.unload(v.port,'shipCargo');
  if(d===11)ledger.load(v.port,'shipCargo');
  const a=t+26,s=a%68,b=Math.floor(a/68)%2;
  if(s===5)ledger.load(b);
  if(s===61)ledger.unload(1-b);
  if(press.number!==issues){
    issues=press.number;
    if(t<2100)console.log(t,press.issues[0].kind,press.stock,ledger.kits,press.orePrice,press.backlog);
  }
  if(press.stopped){
    heldAt??=press.trainTime(t);
    assert.equal(press.trainTime(t),heldAt);
    const x=trainPosition(heldAt,route.phase,route);
    assert.ok(x===27||x===132);
  }
  if(t===120){
    assert.equal(life.water.volume,3);
    assert.equal(life.water.washed,1);
    assert.equal(life.water.missed,1);
  }
  if(t===220)assert.equal(life.water.volume,12);
  if(t===2000){
    assert.equal(press.issues.find(n=>n.kind==='missing').column,null);
    assert.deepEqual(press.issues.filter(n=>n.column!==null).reverse().map(n=>n.column),
      Array.from({length:press.number-1},(_,i)=>i));
    assert.deepEqual(press.issues.map(n=>n.episode).filter(Boolean).reverse(),
      ['ticket','missing','cut','held','dock','open','repair']);
    assert.equal(life.water.volume,0);
    assert.equal(press.issues.at(-1).water.volume,8);
    assert.deepEqual(press.issues.at(-1),first);
    const issue=kind=>press.issues.find(n=>n.kind===kind);
    assert.ok(issue('missing').time<issue('cut').time);
    assert.ok(issue('held').time<issue('dock').time);
    assert.equal(issue('dock').stock,0);
    assert.ok(issue('dock').quotes[0]>first.quotes[0]);
    assert.ok(issue('open').time<issue('repair').time);
    assert.ok(!press.stopped&&press.trainTime(t)>heldAt&&press.trainTime(t)<t);
  }
}
assert.equal(press.issues.length,24);
console.log('PASS 26 days, archive, station hold, prices, repairs, serial and water rationing');

const departure=life.meridian.departure;
assert.ok(departure>1080&&life.aval.premiere>1080);
assert.deepEqual(life.meridian.log.map(m=>m.time),[0,34,147,342,630,...[0,105,218,360,490].map(age=>departure+age)]);
console.log('First complete screening',life.aval.premiere,'departure',departure);
for(const id of ['bluebird',...Object.keys(bulletins),...life.meridian.log.map((_,i)=>'wire-'+i)]){
  assert.ok(statSync(new URL('../assets/audio/aval/'+id+'.mp3',import.meta.url)).size>5000);
}
console.log('PASS autonomous search, weather hold, first radio before press, live cameras, 20 tracks');

// No teleporting cargo during a prolonged weather hold. The mail cannot
// reach the concierge before unloading and travelling across the square.
const blocked=new ChannelLife(new PortLedger(),0);
blocked.press=new ChannelPress(blocked,route);
blocked.closed=(id,t)=>id==='yard'&&t<=240;
blocked.press.repaired=2;
blocked.update(240);
assert.equal(blocked.aval.waiting,true);
assert.equal(blocked.aval.trips,0);
assert.equal(blocked.aval.delivered,0);
assert.equal(blocked.post.read,0);
assert.equal(blocked.post.last,0);
blocked.update(241);
assert.ok(blocked.aval.sailing&&blocked.post.carrying);
blocked.update(280);
assert.equal(blocked.post.last,0);
blocked.update(281);
assert.ok(blocked.post.last>0);
assert.equal(blocked.post.atHotel,0);
blocked.update(302);
assert.ok(blocked.post.atHotel>0);
assert.equal(blocked.post.read,0);
blocked.update(377);
assert.ok(blocked.post.read>0);
assert.equal(blocked.aval.delivered,0);
blocked.update(406);
assert.equal(blocked.aval.delivered,1);
assert.equal(blocked.aval.installed,0);
blocked.update(433);
assert.equal(blocked.aval.installed,1);
console.log('PASS weather, ferry transfer, post and last mile');

const cold=new ChannelLife(new PortLedger(),0);
cold.press=new ChannelPress(cold,route);
cold.press.repaired=2;
cold.aval.steam=0;
cold.update(35);
assert.equal(cold.aval.pressTime,0);
for(let i=0;i<2;i++)assert.equal(cold.shift('boulogne'),true);
cold.update(59);
assert.equal(cold.aval.steam,0);
assert.equal(cold.aval.rolled,1);
for(const [marine,a,b,x,z,end] of [[false,-39,-41,-45.74,-23,23],[false,-39,-41,-45.74,-26,24],
  [true,-37.5,0,-24,-7.21,-6],[true,-48.5,-6,-36,-13.55,25]]){
  const home={marine,point:(u,v)=>marine?[a+v,b-u]:[a+u,b+v]};
  for(let watch=0;watch<4;watch++){
    const path=walkToWork(home,watch,x,z,end);
    let slept=0,duty=0,last;
    for(let t=0;t<=720;t++){
      const s=watchAt(path,watch,t);
      assert.ok(s.distance>=0&&s.distance<=path.length);
      if(last)assert.ok(Math.abs(last.distance-s.distance)<=path.speed+.0001);
      if(s.asleep)assert.ok(s.inside&&!s.active);
      if(t<720){slept+=Number(s.asleep);duty+=Number(s.active)}
      if(s.age===0)assert.ok(s.atWork);
      if(s.active&&s.phase>=77)assert.equal(s.distance,path.canteen);
      last=s;
    }
    assert.equal(slept,240);
    assert.equal(duty,180);
  }
}
console.log('PASS 16 commutes, shift handover, sleep, meals, ore balance and cold rollers');
