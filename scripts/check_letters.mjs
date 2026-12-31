import assert from 'node:assert/strict';
import {admit,siding,findStand,nearStand} from '../src/letters/route.js';
import {halt,leads,readCase,operate,stationInfo} from '../src/letters/case.js';
import {decode,terminals,testimony} from '../src/letters/ocean.js';
import {cross} from '../src/seas/passage.js';
import {Sailing} from '../src/refit/sailing.js';
import {keelGuard} from '../src/refit/anchorages.js';
import {ShoreBoots} from '../src/refit/landing.js';
import {gate} from '../src/refit/passage.js';
import {deck} from '../src/content/cruiserHull.js';
const order=[['sky_sat_2','plate6','plate7'],['tyne','mass8','mass4'],['helgoland','plus6','plus3']];
assert(!readCase({connected:true,sent:'air',home:true}).home);
for(const first of order)for(const second of order)if(first!==second){
 let docket=readCase(),sea='channel';
 const view={};
 for(const [id,bad,good] of [first,second,order.find(q=>q!==first&&q!==second)]){
  assert(leads(docket).includes(id));
  assert(operate(docket,id,bad,view));
  assert(leads(docket).includes(id));
  assert(operate(docket,id,good,view));
  const next=cross({sea},{docket});
  sea=next.sea;docket=readCase(JSON.parse(JSON.stringify(next)).docket);
  assert(!operate(docket,halt,'air',view));
 }
 assert.deepEqual(leads(docket),['helgoland']);
 assert(operate(docket,'helgoland','same',view));assert(!docket.connected);
 assert(operate(docket,'helgoland','early',view));assert(docket.connected);
 const p={sea:'north',ports:[],docket};
 admit(p);admit(p);assert.equal(p.ports.length,1);
 assert.deepEqual(leads(docket),[halt]);
 for(const answer of ['air','wax']){
  const d=readCase(docket);
  for(const key of ['jack','voice','air','cancelWire',answer,'send'])assert(operate(d,halt,key,view),key);
  assert(!operate(d,halt,'send',view));assert.equal(readCase(d).sent,answer);
  assert.deepEqual(leads(d),['wrecks']);assert(!stationInfo(d,halt).actions.length);
  d.home=true;
  const west=cross({sea:'channel'},{docket:d},'atlantic');
  assert.equal(west.target,'horta');assert.equal(west.sea,'atlantic');
  const slips=readCase(west.docket);
  for(const port of terminals){
   assert(testimony(slips,port));
   assert.notEqual(testimony({...slips,sent:'wax'},port),testimony({...slips,sent:'air'},port));
   assert.deepEqual(readCase({...slips,witnesses:[port,port,'unknown']}).witnesses,[port]);
   assert(!decode(slips,'dakar'));assert(leads(slips).includes(port));slips[port]=true;
  }
  assert(decode(slips,'horta'));assert(!slips.decoded);
  assert(decode(slips,'dakar'));assert(slips.decoded);
  assert(!decode(slips,'belem'));
  const back=cross(west,{docket:slips});assert.equal(back.sea,'channel');
  assert(readCase(back.docket).decoded);assert.equal(readCase(back.docket).sent,answer);
 }
}
export function reachStand(a){
 for(const dt of [1/20,1/60]){
  const b=Object.assign(new ShoreBoots(),{port:a,high:true,x:gate,y:deck,z:5.6});
  for(let k=0;k<2000&&!b.ashore;k++)b.guide(dt);
  assert(b.ashore,a.id);
  if(a.station){
   for(let k=0;k<600&&b.postDistance>2.2;k++)b.move(0,.1,{});
   assert(b.postDistance<2.3);
  }else{
   b.errand='inspect';
   for(let i=0;i<800&&b.errand;i++)findStand(b,dt);
   assert(!b.errand&&nearStand(b),a.id);
  }
  b.recall=true;for(let i=0;i<3200&&!b.guide(dt);i++);
  assert(b.z<=5.63&& !b.ashore,a.id);
 }
}
export function testNorth(ports){
 const a=siding(),all=[...ports,a];
 reachStand(a);
 for(const origin of ports)for(const [from,to] of [[a,origin],[origin,a]]){
  const guard=keelGuard(all);
  const p=new Sailing(all,{target:to.id,port:from.id});
  p.depart();p.clearance=guard;p.air={x:6,z:-5};p.pilot=true;
  const keys=new Set();
  for(let i=0;i<1800&&!p.ready;i++)p.step(.1,keys);
  assert(p.ready,from.id+' → '+to.id+' · '+[p.dx,p.dy,p.dz]);
 }
 console.log('PASS arrival and departure under wind, lower line and telephone');
}
console.log('PASS all clue orders, time correction, both decisions and reloading');
