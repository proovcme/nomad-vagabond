import assert from 'node:assert/strict';
import {readCase} from '../src/letters/case.js';
import {Exchange} from '../src/seas/exchange.js';
import {openRange} from '../src/meridian/ports.js';
import {use,tick,rain} from '../src/meridian/control.js';
import {theatre} from '../src/meridian/theatre.js';
import {sortie} from '../src/meridian/wing.js';
import {unlocked} from '../src/meridian/log.js';
import {keelGuard} from '../src/refit/anchorages.js';
import {Sailing} from '../src/refit/sailing.js';
const copy=o=>JSON.parse(JSON.stringify(o));
const old=new Exchange(),schema=copy(old.record());
for(const k of ['ocean','horta','dakar','belem'])delete schema.trade[k];
schema.trade.routes=schema.trade.routes.filter(r=>!r.packet);
const x=new Exchange(schema);assert.deepEqual(copy(x.record()),copy(old.record()));
for(const [a,b] of [['horta','dakar'],['dakar','belem'],['belem','horta']]){
 const wallet=x.state.cash;
 assert(x.trade(a,'buy'));assert(!x.trade(a,'sell'));assert(x.trade(b,'sell'));assert(x.state.cash>wallet);
}
x.advance(13,true);
const first=x.state.routes.find(r=>r.packet==='triangle'),slip=copy(first.load);
assert.equal(slip.kind,'cable');
x.advance(first.depart+first.duration,true);
assert.equal(x.state.transfer.dakar.id,slip.id);
const stock=x.state.dakar.cable;
x.advance(x.state.now+15,true);assert.equal(x.state.dakar.cable,stock+slip.lots);
x.advance(3000,true);
const before=copy(x.state.ocean);x.advance(9600,true);
for(const [k,v] of Object.entries(x.state.ocean))assert(v>before[k],k);
for(const h of ['horta','dakar','belem'])for(const q of Object.values(x.state[h]))assert(q>=0&&q<=12);
const d=readCase(),m=d.meridian,view={};
assert(!unlocked(d,'andes'));m.west=true;
let t=0;
const act=(id,k)=>assert(use(id,m,t,k,view),id+' / '+k);
for(const [i,n] of [2,1,3].entries()){
 act('quinta','brake');assert.equal(m.run,null);
 if(i===2)act('quinta','seat');
 for(let j=0;j<n;j++)act('quinta','lift');
 act('quinta','brake');assert.equal(m.run,t);
 tick(m,t+=4);assert.equal(m.cars,i);
 Object.assign(m,readCase(copy(d)).meridian);tick(m,t+=4);assert.equal(m.cars,i+1);
 t+=8;
}
assert(!unlocked(d,'pacific'));act('pampa','seal');assert(unlocked(d,'pacific'));
for(let i=0;i<2;i++){
 for(let j=0;j<3&&!rain(m.valve,t);j++)act('school','next');
 act('school','open');tick(m,t+=12);
}
assert.equal(m.water,24);tick(m,t+=9);
act('school','tap1');assert.equal(m.heard,0);
for(const k of [2,5,3])act('school','tap'+k);
for(const answer of ['silent','answer']){
 const r=readCase(copy(d));assert(use('school',r.meridian,t,answer,{}));assert(!use('school',r.meridian,t,answer,{}));
 assert.equal(readCase(r).meridian.choice,answer);
}
for(const rate of [20,60]){
 const fly=sortie();let q,top=0;
 const keys=new Set(['ArrowUp','KeyA','KeyW']);
 for(let i=0;i<rate*80&&!q?.done;i++){q=fly(1/rate,keys);top=Math.max(top,q.y)}
 assert(q.done&&q.x>12&&q.x<65&&Math.abs(q.z)<1&&q.y===0&&top>70);
}
export function checkRange(engine){
 const B=BABYLON;
 for(const sea of ['andes','pacific']){
  const scene=new B.Scene(engine);scene.metadata={};
  const world={scene};openRange(world,sea);
  const ports=world.northPorts;
  for(const a of ports)for(const b of [null,...ports]){
   if(a===b)continue;
   const craft=new Sailing(ports,{port:b?.id,target:a.id});
   if(b)craft.depart();craft.clearance=keelGuard(ports);craft.air={x:7,z:-4};craft.pilot=true;
   const keys=new Set();
   for(let i=0;i<1600&&!craft.ready;i++)craft.step(.1,keys);
   assert(craft.ready,sea+' / '+a.id);
  }
  const boat=new B.TransformNode('Deck',scene);
  const rig=theatre(world,{ports,docket:d},boat);
  const sample=()=>['meshes','transformNodes','geometries','materials','textures'].map(k=>scene[k].length);
  let profile;
  for(let i=0;i<4;i++){
   const snap=[];
   for(const pos of [0,4000]){
    rig.step({x:pos,z:ports[0].z},t+i);
    snap.push(sample());
   }
   if(profile)assert.deepEqual(snap,profile);
   assert(snap[1][0]<snap[0][0]);
   profile=snap;
  }
  console.log('PASS',sea,JSON.stringify(profile));rig.dispose();scene.dispose();
 }
}
