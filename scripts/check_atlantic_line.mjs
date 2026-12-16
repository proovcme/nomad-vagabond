import assert from 'node:assert/strict';
import {PortLedger} from '../src/portLedger.js';
import {ChannelLife} from '../src/channelLife.js';
import {AtlanticLine,convoyPose,pierStops,letterText,escortPosition,escortDuty} from '../src/atlanticLine.js';

function world(origin=0){
  const ledger=new PortLedger();
  const life=ledger.life=new ChannelLife(ledger,origin);
  life.atlantic=new AtlanticLine();
  return life;
}
const calm=world();
assert.equal(calm.atlantic.active.escort,'Буревестник');
assert.equal(new Set(calm.atlantic.groups.map(g=>g.escort)).size,2);
calm.update(87);
assert.equal(calm.sites.dover.pendingMail,undefined);
calm.update(88);
assert.deepEqual(calm.sites.dover.pendingMail,[17]);
calm.update(115);
assert.equal(calm.atlantic.received,0);
calm.update(116);
assert.deepEqual(calm.atlantic.store,[4,0]);
calm.update(118);
calm.ledger.spares=4;
calm.update(123);
assert.equal(calm.ledger.spares,3);
assert.equal(calm.atlantic.shipped,1);
assert.deepEqual(calm.atlantic.reading,{id:'dover',time:123,watch:0,number:17});
assert.ok(!calm.sites.boulogne.letter);
calm.update(164);
assert.equal(calm.atlantic.active.number,18);
assert.equal(calm.atlantic.active.escort,'Скопа');

const storm=world(3.2);
storm.closed=(id,t)=>id==='dover'&&t>=70&&t<330;
const received=Object.fromEntries(Object.keys(storm.sites).map(id=>[id,[]]));
for(let t=1;t<=720*4;t++){
  storm.update(t+storm.origin+.01);
  const a=storm.atlantic;
  if(t>70&&t<330){
    assert.equal(a.active.age,110);
    assert.ok(a.active.waiting);
    assert.match(escortDuty(a.active),/Ждёт/);
    assert.equal(a.received,0);
  }
  assert.equal(a.store[0]+a.store[1]+a.issued,a.received);
  assert.ok(a.store.every(n=>n>=0&&n<=8));
  assert.ok(a.groups.filter(g=>g.age>=140&&g.age<=180).length<=1);
  for(const [id,s] of Object.entries(storm.sites)){
    if(s.letter?.time!==t)continue;
    assert.ok(letterText(id,s.letter));
    assert.equal(s.letter.watch,s.shift);
    assert.equal(s.letter.number,17+received[id].length,id+' missed a dispatch');
    received[id].push(s.letter.number);
  }
}
for(const ids of Object.values(received))assert.ok(ids.length>=10);
function position(t,i){
  const p={set(x,y,z){Object.assign(this,{x,y,z})}};
  const yaw=convoyPose(t,i,p);
  assert.ok(Number.isFinite(yaw));
  return p;
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
for(let tick=1;tick<=3350;tick++){
  const t=tick/10,pair=[position(t,0),position(t,1)];
  assert.ok(distance(...pair)>=93);
  for(const [i,p] of pair.entries()){
    assert.ok(distance(p,position(t-.1,i))<9,'jump at '+t);
    if(t>=140&&t<=180)assert.ok(distance(p,{x:-63,y:-2,z:pierStops[i]})<.001);
  }
}
function escort(t){
  const p={set(x,y,z){Object.assign(this,{x,y,z})}};
  escortPosition(t,p);
  return p;
}
for(let i=61;i<=3350;i++){
  const t=i/10,p=escort(t),ahead=escort(t+.1),prev=escort(t-.1);
  const step=distance(prev,p);
  assert.ok(step<8&&step>.6,'escort stalled or jumped at '+t);
  const a=Math.atan2(p.z-prev.z,prev.x-p.x),b=Math.atan2(ahead.z-p.z,p.x-ahead.x);
  assert.ok(Math.cos(a-b)>.99,'escort snapped around at '+t);
  for(const k of [0,1])assert.ok(distance(p,position(t,k))>99,'escort intersects freighter at '+t);
  for(const z of pierStops)assert.ok(distance(p,{x:-63,y:-2,z})>235,'escort entered berth at '+t);
  if(t>110&&t<180)assert.match(escortDuty({age:t}),/Дозор/);
  if(t<94||t>204)assert.ok(Math.abs(distance(p,position(t,0))-Math.hypot(108,24,14))<1e-5);
}
console.log('Atlantic service, weather hold, pier transfers, island letters and destroyer escort OK');
