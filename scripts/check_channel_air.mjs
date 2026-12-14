import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {ChannelAir} from '../src/channelAir.js';
import {ChannelLife} from '../src/channelLife.js';
import {PortLedger} from '../src/portLedger.js';

const origin={x:0,y:0,z:0};
const cliff={p:origin,rx:160,rz:100,depth:110,top:4,c:1,s:0};
const air=new ChannelAir([cliff],origin,1,0,'CHANNEL');
const sample=(x,y,z=0)=>air.sample({x,y,z},0);
const up=sample(-165,20),lee=sample(215,20);
assert.ok(up.lift>1&&lee.lift<0&&lee.speed<up.speed&&lee.turbulence>up.turbulence);
assert.ok(Math.abs(sample(-165,350).lift)<.02);
assert.ok(sample(-165,30).density>sample(-165,320).density);
assert.deepEqual(up,sample(-165,20));
const rotated=new ChannelAir([],origin,.6,.8);
const chart=rotated.chart(rotated.point(-390,251,30));
assert.ok(Math.hypot(chart[0]+390,chart[1]-251)<1e-8);
const pier=air.point(-1685,-1320,30);
assert.ok(air.sample(pier,1).rain>.55&&air.sample(pier,44).rain<.01);
const ledger=new PortLedger();
const life=ledger.life=new ChannelLife(ledger,0);
life.closed=(id,t)=>id==='rig'&&air.sample(pier,t).rain>.55;
const boat=life.vessels[1];
ledger.update(1);
assert.ok(boat.waiting&&!boat.hold&&life.sites.rig.fuel===6);
ledger.update(44);
assert.ok(boat.delay>0&&!boat.waiting&&boat.hold.lots===5);
ledger.update(59);
assert.equal(life.sites.boulogne.fuel,1);
ledger.update(59+boat.delay);
assert.equal(life.sites.boulogne.fuel,6);
assert.equal(life.history.filter(e=>e.message.includes('выход разрешён')).length,1);
console.log('PASS windward lift, lee wake, air density, chart and delayed cargo',boat.delay);

globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const B=BABYLON;
const {ExplorerAircraft}=await import('../src/explorerAircraft.js');
// The aircraft constructor paints the fallback livery even without a GPU.
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(target,k)=>target[k]||(()=>{})});
globalThis.OffscreenCanvas=class{
  constructor(w,h){this.width=w;this.height=h}
  getContext(){return ctx}
};
globalThis.window=new EventTarget();
const engine=new B.NullEngine();
function traverse(hz,x,y){
  const scene=new B.Scene(engine);
  scene.useRightHandedSystem=true;
  const camera=new B.FreeCamera('cam',B.Vector3.Zero(),scene);
  const a=new ExplorerAircraft(scene,camera,null,'cargo',{loadVisual:false});
  a.dockedAsteroid=null;a._takeoffPitchGrace=0;
  a.group.position.set(0,200,0);a.group.rotationQuaternion=B.Quaternion.Identity();
  a.velocity.set(0,0,-34);a.throttle=.65;
  const world={isSkyWorld:true,planets:[],air:{sample:(_p,_t,out)=>Object.assign(out,{x,y,z:0,density:1.225,turbulence:0})}};
  for(let i=0;i<2*hz;i++){
    world.simTime=i/hz;
    a.update(1/hz,world,'aircraft');
  }
  const pos=a.group.position.clone();
  scene.dispose();
  return pos;
}
const calm=traverse(60,0,0),breeze=traverse(60,6,2),slow=traverse(30,6,2),fast=traverse(120,6,2);
assert.ok(breeze.x>calm.x+8&&breeze.y>calm.y+2);
assert.ok(B.Vector3.Distance(slow,fast)<1);
console.log('PASS air-relative drift at 30, 60 and 120 fps',breeze.subtract(calm).asArray());
engine.dispose();
