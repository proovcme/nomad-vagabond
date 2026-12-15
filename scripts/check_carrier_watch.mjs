import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const {Vector3:V,Matrix}=BABYLON;
const {createPatrol}=await import('../src/channelPatrol.js');
const {carrierPose}=await import('../src/props/airLine.js');
const {soundingCycle,formationOffset}=await import('../src/channelFleet.js');

const ports=[new V(-290,3,-246),new V(264,98,-101)],axis=ports[1].subtract(ports[0]);
axis.y=0;axis.normalize();
const fields={ports,axis,side:new V(axis.z,0,-axis.x)};
const stops={boulogne:new V(210,97,-60),dover:new V(-344,2,-205),yard:new V(780,113,-981),mine:new V(409,48,-1331)};
const scale=214.6/207,carrier={scaling:new V(scale,scale,scale)};
const line={fields,carrierGroup:{ships:[carrier],wing:{bays:[0,1,2]}}};
const events=[],life={origin:13.6,now:0,event:s=>events.push(s)};
const air={sample(p,time){
  const t=time-life.origin;
  return {rain:t>141&&t<192?1:0,speed:5.82,temperature:9,from:271,turbulence:0,cloud:0,lift:0};
}};
const watch=createPatrol(line,life,stops,air);
const point=new V(),mid=new V(),pos=new V(),next=new V();
const battleship=new V();
let reports=0;
for(let t=0;t<=2100;t++){
  life.now=t;watch.step(t);
  const {rise,line}=soundingCycle(t);
  assert(rise>=0&&rise<=1&&line>=0&&line<=1);
  if(line>0)assert.equal(rise,1,'tether must be in before lowering the platform');
  if(t===142||t===191){assert(watch.waiting);assert.equal(watch.count,1)}
  if(t===192){assert(!watch.waiting);assert.equal(watch.start,192)}
  if(watch.age===4){
    assert.equal(watch.bay,(watch.count-1)%3);
    const start=life.origin+watch.start-4;
    for(const [age,x] of [[20,-58],[96,89]]){
      const yaw=carrierPose(fields,start+age,pos);
      const expected=V.TransformCoordinates(new V(x,18.55,-2.7).scale(scale),Matrix.RotationY(yaw)).add(pos);
      watch.route(age,point);
      assert(V.Distance(point,expected)<.001,'flight must meet the moving ship');
    }
    const stop=Object.values(stops)[(watch.count-1)%4];
    watch.route(58,mid);
    assert(Math.hypot(mid.x-stop.x,mid.z-stop.z)<.001&&mid.y>stop.y);
    watch.route(20,point);
    let last=null;
    for(let i=1;i<=760;i++){
      watch.route(20+i*.1,next);
      assert(V.Distance(point,next)<5,'discontinuous track');
      const direction=next.subtract(point).normalize();
      if(last)assert(V.Dot(direction,last)>.996,'turn folds back on itself');
      last=direction;
      const age=20+i*.1;
      const yaw=carrierPose(fields,start+age,pos);
      const local=V.TransformCoordinates(next.subtract(pos),Matrix.RotationY(-yaw));
      formationOffset(start+age-life.origin,battleship);
      assert(Math.abs(local.z-battleship.z)>30||local.y-battleship.y>48,'clear the companion ship');
      point.copyFrom(next);
    }
  }
  if(watch.age===58){
    reports++;
    assert.equal(watch.log[0].place,watch.destination);
    assert.equal(watch.log[0].pilot,watch.pilot);
    assert.equal(watch.log[0].time,t);
    assert.equal(watch.log[0].altitude,Math.round(mid.y));
  }
}
assert.equal(events.filter(s=>s.includes('отложен')).length,1);
assert(watch.returns>=14&&reports>=watch.returns);
assert.equal(watch.log.length,8);
console.log('PASS',watch.returns,'deck returns, four destinations, three crews, squall delay, weather reports and lift interlock');
