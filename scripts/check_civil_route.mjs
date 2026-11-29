import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require=createRequire(import.meta.url);
globalThis.BABYLON=require('../vendor/babylon.js');
const {Vector3}=BABYLON;
const {updateShuttle}=await import('../src/props/airfields.js');
const {baggageTransfer}=await import('../src/props/airfieldBaggage.js');
const {FAIRWAY,listedForPassage,coasterVisit,coasterVisitAt,PORT_RADIO}=await import('../src/content/fairway.js');
assert(listedForPassage(FAIRWAY.service.callsign));
assert(!listedForPassage(FAIRWAY.reserve.callsign));
assert(listedForPassage(FAIRWAY.reserve.callsign,true));
const node=()=>({position:Vector3.Zero(),rotation:Vector3.Zero()});
const person=duty=>({
  root:node(),torso:node(),neck:node(),duty,legs:[],phase:0,seated:duty==='driver',
  arms:[{arm:node(),elbow:node(),side:1}],
});
const services=[-1,1].map(sign=>({
  cart:node(),cartWheels:[node()],workers:['marshal','porter','porter'].map(person),driver:person('driver'),
  tractor:{root:node(),wheels:[{wheel:node(),radius:.4}]},sign
}));
const root=node(),baggageDoor=node(),calls=[];
const line={fields:{ports:[Vector3.Zero(),new Vector3(0,38,600)],axis:new Vector3(0,0,1),side:new Vector3(1,0,0),services},
  planes:[null,{root,hubs:[node()],baggageDoor}],onRadio:(_speaker,who,_text,clip)=>calls.push({who,clip})};
let previous;
for(let tick=0;tick<=1360;tick++){
  const time=tick/10;
  updateShuttle(line,time);
  if(previous)assert.ok(Vector3.Distance(previous,root.position)<2.2,'route discontinuity');
  previous=root.position.clone();
  if(time===24 || time===36 || time===42){
    const [marshal]=services[1].workers;
    assert.equal(marshal.arms[0].arm.rotation.z>.7,time===24,'east marshal signals during rollout');
    assert.equal(baggageDoor.rotation.z>1.5,time!==24,'the hold opens at the stand and stays closed during rollout');
  }
  if(time===36||time===104){
    const east=time===36,port=east?1:0,sign=east?1:-1;
    assert.ok(Math.abs(root.position.y-1.83-line.fields.ports[port].y)<1e-6);
    assert.equal(root.position.z,line.fields.ports[port].z+27*sign);
    const {cart,cartWheels,tractor}=services[port];
    assert.equal(cart.position.x,tractor.root.position.x);
    assert.ok(Math.abs(tractor.root.position.z-cart.position.z-2.65*sign)<1e-6);
    assert.equal(cart.rotation.y,tractor.root.rotation.y);
    assert.ok(tractor.wheels[0].wheel.rotation.x>0 && cartWheels[0].rotation.x>0);
  }
}
assert(baggageTransfer(0,false).stowed&&baggageTransfer(4,false).holding&&baggageTransfer(9,false).onCart);
assert(baggageTransfer(0,true).onCart&&baggageTransfer(7,true).holding&&baggageTransfer(12,true).stowed);
for(const outbound of [false,true])for(let t=0;t<15.9;t+=.025){
  const a=baggageTransfer(t,outbound),b=baggageTransfer(t+.025,outbound);
  assert(Vector3.Distance(Vector3.FromArray(a.case),Vector3.FromArray(b.case))<.07,'the same case travels continuously');
}
assert.equal(calls.length,8);
assert.deepEqual(calls.filter(c=>c.clip==='civil-cleared').map(c=>c.who),['Аэродром Булони','Дуврский аэродром']);
for(const {clip} of calls)assert.ok(readFileSync(new URL('../assets/audio/fog-passage/'+clip+'.mp3',import.meta.url)).length>1500);
line.shuttleGrounded=true;
updateShuttle(line,137);
const parkedPosition=root.position.clone();
updateShuttle(line,205);
assert(root.position.equals(parkedPosition));
assert.equal(line.planes[1].hubs[0].rotation.z,0);
assert.equal(calls.length,8,'the cancelled flight neither moves nor requests clearance');
line.shuttleGrounded=false;
console.log('PASS outbound and return landing, ground handling, continuous positions and eight radio cues');
const {PortLedger}=await import('../src/portLedger.js');
const ledger=new PortLedger();
line.ledger=ledger;line.lastClock=undefined;
let touchedEast=false,touchedWest=false;
for(let t=0;t<350;t++){
  ledger.update(t);updateShuttle(line,t);
  if(t===36)touchedEast=ledger.millParts>4 && ledger.cargo.lots===0;
  if(t===104)touchedWest=ledger.portFlour>2 && ledger.cargo.lots===0;
  for(const k of ['grain','flour','millParts','portFlour','kits','spares'])assert(ledger[k]>=0);
}
assert(touchedEast && touchedWest,'actual shuttle delivers both directions');
ledger.loadAirship();assert(ledger.issueKit() && ledger.issueKit() && !ledger.issueKit(),'airship inventory is finite');
console.log('PASS production, freight exchange and finite player supplies');

const {updateFreightQuays}=await import('../src/props/freightQuays.js');
const quay=z=>({berth:new Vector3(0,3,z),trolley:node(),cable:{...node(),scaling:Vector3.One()},
  sling:{...node(),setEnabled(enabled){this.enabled=enabled;}}, signal:node(), lamp:{}, lenses:['open','inspect']});
const portCalls=[];
const freighter={ledger:new PortLedger(),fields:line.fields,harbourShips:[node()],quays:[quay(0),quay(600)],
  onRadio:(_speaker,who,text,clip)=>portCalls.push({who,text,clip})};
const coaster=freighter.harbourShips[0];
coaster.hatchLeaves=[{hinge:node(),sign:-1},{hinge:node(),sign:1}];
coaster.hatchSeal={active:false,isEnabled(){return this.active;},setEnabled(value){this.active=value;}};
const east=coasterVisit(1),west=coasterVisit(2);
for(let t=0;t<=west.start+9;t++){
  updateFreightQuays(freighter,t);
  if(t===14||t===east.start+east.inspection+14){
    const i=Number(t>14);
    assert(freighter.harbourShips[0].position.equals(freighter.quays[i].berth));
    assert(freighter.quays[i].sling.enabled);
  }
  if(t>=east.start && t<east.start+east.inspection){
    assert(freighter.harbourShips[0].position.equals(freighter.quays[1].berth),'hold the vessel alongside through inspection');
    assert.equal(freighter.freightStatus.mode,'inspection');
    assert.equal(freighter.quays[1].lamp.material,'inspect');
    assert(coaster.hatchSeal.active);
    assert(coaster.hatchLeaves.every(({hinge})=>hinge.rotation.x===0));
    assert(!freighter.quays[1].sling.enabled,'crew leaves the sling idle while the cargo is sealed');
    assert.equal(freighter.ledger.shipCargo.kind,'spares');
    assert.equal(freighter.ledger.millParts,4,'cargo has not been released to the mill');
  }
  if(t===east.start+east.inspection+9){
    assert.equal(freighter.ledger.millParts,7);
    assert.equal(freighter.quays[1].lamp.material,'open');
    assert(!coaster.hatchSeal.active);
    assert(coaster.hatchLeaves.every(({hinge,sign})=>hinge.rotation.x*sign>1));
    assert.equal(freighter.freightStatus.mode,'handling');
  }
}
assert.equal(freighter.ledger.portFlour,3);
updateFreightQuays(freighter,west.start+9);
assert.equal(freighter.ledger.portFlour,3,'no duplicate unload');
assert.deepEqual(portCalls.map(({clip})=>clip),[PORT_RADIO.hold.clip,PORT_RADIO.release.clip]);
for(const {clip} of portCalls)assert.ok(readFileSync(new URL('../assets/audio/fog-passage/'+clip+'.mp3',import.meta.url)).length>1500);
assert.equal(coasterVisitAt(east.departure).index,1);
assert.equal(coasterVisitAt(west.start).index,2);
console.log('PASS inspection holds cargo and crane, changes berth signal, and delays delivery without affecting the air service');
