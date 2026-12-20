import assert from 'node:assert/strict';
import {Watch,craft} from '../src/park/serviceFleet.js';
import {builders,planes} from '../src/park/aviation.js';
import {ships} from '../src/content/galleryBar.js';
import {airNames,seaNames} from '../src/park/aviation.js';
for(const v of planes){
  assert.ok(airNames[v.id]&&builders[v.id],v.name);
  assert.ok(v.rooms.length>0);
}
for(const [id] of ships)assert.ok(seaNames[id]||['coaster','carrier','cruiser','colossus'].includes(id),id);
for(const [id,v] of Object.entries(craft)){
 const a=new Watch(id);
 const act=(order,seconds)=>{assert.ok(v.actions[order]);a.order=order;a.advance(seconds)};
 const unchanged=structuredClone(a);a.advance(0);assert.deepEqual(structuredClone(a),unchanged);
 if(id==='surcouf'){
   act('deploy',10);act('hold',2);const pos=a.level;
   act('hold',2);assert.ok(Math.abs(pos-a.level)<.00001);
   act('deploy',11);assert.equal(a.level,1);assert.equal(a.speed,0);
   act('recover',21);assert.equal(a.level,0);
 }else if(id==='tanker'){
   act('aft',7);const pos=a.level;act('hold',9);assert.ok(a.level<pos);assert.ok(Math.abs(a.pitch)<.005);
 }else if(id==='submarine'){
   act('fill',4.45);act('hold',35);assert.ok(Math.abs(a.depth-30)<2);
 }else{
   act('reverse',.3);assert.ok(a.rear>0);
   for(let n=0;n<2000&&a.speed>1.25;n++)a.advance(.033);
   act('hold',9);assert.ok(Math.abs(a.speed)<1);
 }
 assert.equal(a.done,true,id+' '+a.status);
 for(const cmd of Object.keys(v.actions)){
   act(cmd,90);assert.ok(a.level>=0&&a.level<=1&&a.depth>=0&&a.depth<=65);
   assert.ok(!a.status.includes('NaN'));
 }
}
console.log('PASS 4 service exercises and gallery coverage');

import {ChannelLife} from '../src/channelLife.js';
import {PortLedger} from '../src/portLedger.js';
import {BunkerRun} from '../src/park/bunker.js';
import {ChannelAir} from '../src/channelAir.js';
import {cloudTop} from '../src/park/cloudDeck.js';

const dive=new Watch('surcouf');
dive.order='dive';dive.advance(16);
assert.equal(dive.depth,40);
dive.order='deploy';dive.advance(6);assert.equal(dive.level,0);
dive.advance(25);assert.equal(dive.depth,0);assert.equal(dive.level,1);
dive.order='dive';dive.advance(16);assert.equal(dive.depth,0);
const p={x:25,y:120,z:-24};
const weather=new ChannelAir([],{x:0,y:0,z:0},1,0,'TEST');
weather.bringFront(p,4);
assert.ok(weather.sample(p,4).rain>.8&&weather.sample(p,4).speed>10);
assert.ok(weather.sample({...p,x:1300},4).rain===0&&weather.sample(p,80).rain===0);
assert.ok(cloudTop(p,4)<-110&&cloudTop(p,4)!==cloudTop(p,24));
assert.equal(cloudTop(p,4,true),-135);

const ledger=new PortLedger();
const life=ledger.life=new ChannelLife(ledger,0);
const run=life.bunker=new BunkerRun(),{rig,boulogne}=life.sites;
const supply=()=>rig.fuel+boulogne.fuel+run.lots+(life.vessels[1].hold?.lots||0);
const start=supply();
life.closed=()=>true;
for(let t=1;t<=14;t++)run.step(life,t);
assert.ok(run.waiting&&!run.underway);
assert.equal(run.volume,80);
assert.equal(life.space('boulogne','fuel'),6);
life.closed=()=>false;
run.detained=true;run.step(life,15);assert.ok(!run.underway);
run.detained=false;
for(let t=16;t<90;t++){
  run.step(life,t);assert.equal(supply(),start);
}
assert.equal(run.delivered,3);assert.equal(run.volume,20);
const f=life.aval;life.press={repaired:0};
f.fire(life);assert.equal(supply(),start-1);
for(let t=1;t<=4;t++)f.update(t,life);
assert.equal(f.steam,28);
f.fire(life);f.update(5,life);assert.equal(f.steam,28);
f.fire(life);
for(let t=6;t<=14;t++)f.update(t,life);
assert.equal(f.steam,36);assert.equal(supply(),start-1);
boulogne.fuel=1;f.fire(life);assert.equal(f.burn,0);
console.log('PASS submerged hangar interlock, storm field, berth clearance, cargo and optical boiler');
