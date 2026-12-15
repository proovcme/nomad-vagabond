import assert from 'node:assert/strict';
import {PortLedger} from '../src/portLedger.js';
import {ChannelLife} from '../src/channelLife.js';
import {ChannelPress} from '../src/channelPress.js';
import {coasterVisitAt} from '../src/content/fairway.js';
import {createRequire} from 'node:module';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const {trainPosition}=await import('../src/props/railwayTraffic.js');

const ledger=new PortLedger();
const life=ledger.life=new ChannelLife(ledger,0);
const route={phase:80,run:194.177924157836};
life.cloudAtWell=t=>t>=150&&t<250?1:0;
const press=life.press=new ChannelPress(life,route);
const first=structuredClone(press.issues[0]);
let heldAt,issues=0;
for(let t=0;t<=720*26;t++){
  ledger.update(t);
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
