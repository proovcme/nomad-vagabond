import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fresh,restore,lead,ports,finish,add,edition,notes,tasks,scraps} from '../src/calais/case.js';
import {conversation} from '../src/calais/stories.js';
import {machines,start,ready,solve,turn,result,face} from '../src/calais/instruments.js';
import {MailLift} from '../src/calais/lift.js';
import {LastTrain,stops} from '../src/calais/train.js';
import {voyage,deltaAngle} from '../src/calais/voyage.js';

const s=fresh();
assert.deepEqual(restore('{'),s);
assert.deepEqual(restore(JSON.stringify({...s,at:'missing'})),s);
assert.deepEqual(restore(JSON.stringify({...s,work:{east:60,safe:'9000',power:[],fix:'А9'}})).work,{east:60});
assert.equal(ports(s).length,5);
assert.ok(!finish(s,'bridge'));
assert.deepEqual(ready(s,'motor'),['case','roller','drum','plan']);
const note=id=>assert.ok(add(s,id),id);
const done=[];
function test(id,target){
  assert.deepEqual(ready(s,id),[],id);
  let value=start(id);
  assert.ok(!solve(id,value),id);
  assert.ok(face(id,value).includes('data-do='));
  if(id==='power')for(const i of [0,4,7])value=turn(id,value,i,1);
  else if(id==='fix')value=turn(id,value,25,1);
  else if(id==='east'||id==='west')for(let j=0;j<Math.abs(target);j++)value=turn(id,value,0,Math.sign(target));
  else for(const [i,n] of Array.from(target).entries())for(let j=0;j<Number(n);j++)value=turn(id,value,i,1);
  assert.ok(solve(id,value),id);
  s.work[id]=value;
  note(result(id));done.push(id);
}
for(const id of ['voice','alice','key'])note(id);
assert.ok(!add(s,'key'));
test('locker','2317');
assert.match(lead(s),/стрелок/);
test('route','10100');
assert.ok(ports(s).includes('spur'));
note('manifest');note('witness');test('print','114');
assert.ok(conversation(s,'witness')[2].includes('take apology'));
note('photo');
for(const [id] of Object.values(scraps))note(id);
assert.ok(conversation(s,'alice')[2].includes('take exposure'));
note('exposure');
note('plan');test('drum','143');
note('bag');note('roller');test('receiver','428');test('motor','1248');
test('east',4);test('west',-3);
assert.ok(!ports(s).includes('coach'));
test('fix');assert.ok(ports(s).includes('coach'));
note('wax');test('safe','1001');note('mother');test('power');
assert.deepEqual(done.sort(),Object.keys({...tasks,...machines}).sort());
assert.ok(!finish(s,'secret'));
note('child');note('lit');note('reunion');
assert.ok(!finish(s,'secret'));note('trust');
assert.equal(new Set(ports(s)).size,10);
for(const id of ['bridge','ferry','secret']){
  const state=restore(JSON.stringify(s));
  assert.deepEqual(state,s);
  assert.ok(finish(state,id));
  assert.ok(!finish(state,'ferry'));
  assert.ok(edition(state).every(Boolean));
  assert.equal(restore(JSON.stringify(state)).ending,id);
}
assert.ok(s.log.every(id=>notes[id]));
for(const dt of [1/120,1/60,1/30,.089,.1]){
  const train=new LastTrain();train.automatic=true;
  const arrived=[];
  for(let i=0;i<150/dt;i++){
    const wait=train.wait;
    if(train.step(dt))break;
    if(!wait&&train.wait)arrived.push(train.x);
    assert.ok(!train.message.startsWith('Проскочили'));
  }
  assert.equal(train.stop,3);
  assert.equal(arrived.length,3);
  arrived.forEach((v,i)=>assert.ok(Math.abs(stops[i]-v)<=4));
  for(const remaining of [5,4,3,2]){
    const late=new MailLift();
    late.speed=4;late.remaining=remaining;late.set('auto');
    for(let i=0;i<10/dt;i++)if(late.step(dt))break;
    assert.equal(late.remaining,0,'late handover at '+remaining);
  }
  for(const manual of [true,false]){
    const lift=new MailLift();
    lift.set(manual?'lower':'auto');
    for(let i=0;i<30/dt;i++){
      if(manual&&lift.remaining<=6)lift.set('slow');
      if(lift.step(dt))break;
      assert.ok(!lift.warning);
    }
    assert.equal(lift.remaining,0);
  }
}
const train=new LastTrain();train.notch=1;
for(let i=0;i<200;i++)train.step(.1);
assert.equal(train.x,stops[0]-30);
const lift=new MailLift();lift.set('lower');
for(let i=0;i<200;i++)lift.step(.1);
assert.ok(lift.warning&&lift.remaining>0);
lift.set('slow');
for(let i=0;i<30;i++)lift.step(.1);
assert.equal(lift.remaining,0);

globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const V=BABYLON.Vector3;
const site=(x,y,z,angle)=>({dock:new V(x,y,z),root:{rotation:{y:angle}}});
const world={air:{sample(p,t,w){w.x=3;w.z=1}},channel:{tower:{group:{position:V.Zero()}}}};
const skiff={position:new V(-1100,34,30),rotation:V.Zero()};
const model={skiff,cable(){},sites:{coach:site(1026,88,431,0),dover:site(-430,100,-840,1.3)}};
for(const id of ['coach','dover']){
  const trip=voyage(world,model,id);
  const keys=new Set();
  let arrived=false;
  for(let i=0;i<2400;i++){
    if(i===129)keys.add('KeyA');
    if(i===147){assert.ok(trip.manual);keys.clear();trip.manual=false;trip.fast=true}
    if(trip.lift)trip.lift.set('auto');
    if(trip.step(.1,keys)){arrived=true;break}
  }
  assert.ok(arrived);
  assert.ok(V.Distance(skiff.position,model.sites[id].dock)<1e-5);
  assert.ok(Math.abs(deltaAngle(skiff.rotation.y-model.sites[id].root.rotation.y-Math.PI))<.001);
}
console.log('Calais: clues, 11 puzzles, optional portrait, 3 endings, save recovery, flight, cage and train passed');
