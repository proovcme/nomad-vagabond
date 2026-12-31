#!/usr/bin/env node
import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);globalThis.BABYLON=require('../vendor/babylon.js');const B=BABYLON;
Object.defineProperty(B.NullEngine,'name',{value:'NullEngine',configurable:true});
const gradient={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:()=>({width:100})},{get:(t,k)=>t[k]||(()=>{})});
const element=()=>({width:256,height:256,style:{},getContext:()=>ctx,addEventListener(){},removeEventListener(){},setAttribute(){},appendChild(){},classList:{add(){},remove(){},toggle(){}},getBoundingClientRect:()=>({width:100,height:100})});
globalThis.document={createElement:element,getElementById:element,addEventListener(){},removeEventListener(){},body:{appendChild(){},append(){}}};globalThis.window={addEventListener(){},removeEventListener(){},devicePixelRatio:1};globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};

const {SkyArchipelagoWorld}=await import('../src/skyArchipelago.js')
const engine=new B.NullEngine(),scene=new B.Scene(engine);scene.useRightHandedSystem=true;
const cam=new B.FreeCamera('validationCamera',new B.Vector3(0,60,100),scene);scene.activeCamera=cam;
const {registerCoast,keelGuard}=await import('../src/refit/anchorages.js');
const {Sailing}=await import('../src/refit/sailing.js');
const {ShoreBoots}=await import('../src/refit/landing.js');
const {gate}=await import('../src/refit/passage.js');
const {deck}=await import('../src/content/cruiserHull.js');
const world=new SkyArchipelagoWorld(scene,'AETHER-742','sunset','medium',{levelId:'hangar'});
const {ports,restore}=registerCoast(world);
const {verifyLanding}=await import('./check_towns.mjs');
const {reachStand,testNorth}=await import('./check_letters.mjs');
for(const a of ports)verifyLanding(a);
reachStand(ports.find(a=>a.id==='sky_sat_2'));
const failures=[];
const {wreckId,inquiry}=await import('../src/refit/wrecks.js');
assert(ports.some(v=>v.id===wreckId));
assert.equal(new Set(ports.map(v=>v.id)).size,ports.length);
for(const a of ports){
 const p=new Sailing(ports,{target:a.id});
 p.pilot=true;p.clearance=keelGuard(ports,world.railAirspace.spans);
 const keys=new Set();
 let i=0;
 for(;i<2000&&!p.ready;i++)p.step(.05,keys);
 const b=new ShoreBoots();
 Object.assign(b,{port:a,high:true,x:gate,y:deck,z:5.6});
 for(let k=0;k<1100&&!b.ashore;k++)b.guide(.025);
 const landed=b.ashore;
 for(let k=0;k<2000&&b.postDistance>2;k++){
  const d=b.postDistance;
  b.move(.082*(a.box.x-b.x)/d,.082*(a.box.z-b.z)/d,{});
 }
 const found=b.postDistance<2;
 b.recall=true;
 for(let k=0;k<3200;k++)if(b.guide(.016))break;
 const back=!b.ashore&&b.z<=5.63;
 assert(a.name&&Number.isFinite(a.y)&&Number.isFinite(a.box.y));
 assert(ports.filter(v=>v.id!==wreckId).length===world.islands.filter(v=>v.generated?.contains).length+world.satelliteNodes.size);
 if(!landed||!found||!back||!p.moor())failures.push(a.id);
}
const airspace=keelGuard(ports,world.railAirspace.spans);
for(const a of ports)for(const b of ports){
 if(a===b)continue;
 const ship=new Sailing(ports,{target:b.id,port:a.id});
 ship.depart();ship.clearance=airspace;ship.air={x:6,z:-5};ship.pilot=true;
 const keys=new Set();
 for(let i=0;i<1800&&!ship.ready;i++)ship.step(.1,keys);
 if(!ship.ready)failures.push([a.name,b.name,ship.dx,ship.dz,ship.dy].map(v=>typeof v==='string'?v:Math.round(v)));
}

restore();scene.dispose();assert.deepEqual(failures,[]);
console.log('PASS',ports.length,'shore parties and',ports.length*(ports.length-1),'crossings in wind');

// Exercise both outcomes on the real deck outline and all bridge seams.
const port=ports.find(a=>a.id===wreckId);
for(const signal of ['light','dark']){
 const p=new Sailing(ports,{target:wreckId,port:wreckId});
 const b=Object.assign(new ShoreBoots(),{port,high:true,x:gate,y:deck,z:5.6});
 for(let i=0;i<980&&!b.ashore;i++)b.guide(.025);
 for(const cmd of ['mail','stamp',signal]){
  for(let n=0;n<800&&!inquiry(p,b).actions.some(a=>a[0]===cmd);n++)b.move(0,.082,{});
  assert(inquiry(p,b).actions.some(a=>a[0]===cmd),cmd);
  if(cmd==='mail')p.stamps.add(wreckId);else p.signal=cmd;
 }
 assert.equal(new Sailing(ports,p.save()).signal,signal);
 assert(!inquiry(p,b).actions.length);
 b.recall=true;
 for(let k=0;k<2000&&b.ashore;k++)b.guide(.025);
 assert(!b.ashore);
}
const {updateFlotilla}=await import('../src/refit/flotilla.js');
const {coastScene}=await import('../src/refit/landing.js');
const test=new B.Scene(engine);
test.useRightHandedSystem=true;
const ocean={scene:test,channel:{},simTime:0};
const p=new Sailing(ports,{target:wreckId});
const cell=coastScene(test,ports);
const counts=()=>[test.meshes.length,test.transformNodes.length,test.geometries.length,test.materials.length,test.textures.length];
function visit(x,z,y){
 Object.assign(p,{x,z,y});p.time+=1;ocean.simTime=p.time;
 cell.update(p);updateFlotilla(ocean,p);
 assert(cell.count<=4);
}
const loop=()=>{
 for(const a of ports){
  p.choose(a.id);visit(a.x,a.z,a.y);
 }
 assert(ocean.wreckCell.near);
 const close=counts();
 for(const mesh of ocean.wreckCell.node.getChildMeshes()){
  assert(Number.isFinite(mesh.getBoundingInfo().boundingSphere.radius),mesh.name);
 }
 visit(port.x+900,port.z,port.y);assert(!ocean.wreckCell.near);
 const far=counts();
 visit(5000,5000,0);
 assert(!ocean.wreckCell&&!cell.count);
 return {close,far,empty:counts()};
};
const first=loop();
for(let i=0;i<3;i++)assert.deepEqual(loop(),first);
console.log('PASS mixed LOD, 4 tours · meshes, nodes, geometries, materials, textures',JSON.stringify(first));
cell.dispose();test.dispose();

const {buildNorth}=await import('../src/seas/north.js');
const {northernTraffic}=await import('../src/seas/ports.js');
const {Exchange}=await import('../src/seas/exchange.js');
const {rangeCache}=await import('../src/seas/range.js');
for(const atlantic of [false,true]){
const north={scene:new B.Scene(engine),simTime:0,islands:[]};
north.scene.useRightHandedSystem=true;north.scene.metadata={};
for(const _ of buildNorth(north,atlantic)){}
const towns=northernTraffic(north),exchange=new Exchange();
const guard=keelGuard(north.northPorts);
for(const a of north.northPorts){
 towns.update(a,exchange.state);
 verifyLanding(a);
 if(a.id==='tyne'||a.id==='helgoland')reachStand(a);
 const b=Object.assign(new ShoreBoots(),{port:a,high:true,x:gate,y:deck,z:5.6});
 for(let k=0;k<1100&&!b.ashore;k++)b.guide(.025);
 for(let k=0;k<500&&b.postDistance>2;k++)b.move(0,.082,{});
 assert(b.ashore&&b.postDistance<=2,a.name);
 b.recall=true;for(let k=0;k<1800&&b.ashore;k++)b.guide(.025);
 assert(!b.ashore);
 for(const target of north.northPorts){
  if(target===a)continue;
  const ship=new Sailing(north.northPorts,{target:target.id,port:a.id});
  ship.depart();ship.clearance=guard;ship.air={x:6,z:-5};ship.pilot=true;
  const keys=new Set();
  for(let i=0;i<1800&&!ship.ready;i++)ship.step(.1,keys);
  assert(ship.ready,a.id+' → '+target.id);
 }
}
if(!atlantic)testNorth(north.northPorts);
towns.dispose();north.scene.dispose();
console.log('PASS',atlantic?'Atlantic':'North Sea','approaches, streets and postal round trip');
}

const staging=new B.Scene(engine);staging.metadata={};
const rig=new B.TransformNode('carrier',staging);
const visible=B.MeshBuilder.CreateSphere('lamp',{segments:38},staging);
const physical=B.MeshBuilder.CreateSphere('wall',{segments:38},staging);
visible.isPickable=false;
const cache=rangeCache(staging,rig);
// The renderer uploads FLOAT attributes even for a builder using JS doubles.
const sample=()=>[Uint32Array.from(visible.getIndices()),...['position','normal','uv'].map(k=>Float32Array.from(visible.getVerticesData(k)))];
const original=sample();
for(let cycle=0;cycle<3;cycle++){
 for(const d of [3000,0]){
  cache.update(2,new B.Vector3(d,0,0));
  for(let k=0;k<200&&!!visible.geometry===!!d;k++)await new Promise(r=>setTimeout(r,5));
  assert(physical.geometry);
  assert.equal(!!visible.geometry,!d);
 }
 assert.deepEqual(sample(),original);
}
assert.equal(staging.metadata.rangeCache.errors,0);
cache.dispose();staging.dispose();
const {checkRange}=await import('./check_wake.mjs');
checkRange(engine);engine.dispose();
console.log('PASS three lossless geometry reloads with persistent solid mesh');
