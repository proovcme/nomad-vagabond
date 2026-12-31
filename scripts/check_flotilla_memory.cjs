#!/usr/bin/env node
// Isolate the cell from the rest of the world. Sample live JS heap after GC.
// Includes Babylon's renderer. Neither process RSS nor driver VRAM is measured.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const root=process.env.NOMAD_URL||'http://127.0.0.1:5199/';
  await page.route('**/cell-test.html',route=>route.fulfill({contentType:'text/html',body:'<canvas width="680" height="420"></canvas>'}));
  await page.goto(root+'cell-test.html');
  await page.addScriptTag({url:root+'vendor/babylon.js'});
  const api=await page.context().newCDPSession(page);
  await page.evaluate(async()=>{
   const {updateFlotilla}=await import('./src/refit/flotilla.js');
   const {wreckPort}=await import('./src/refit/wrecks.js');
   const {coastScene}=await import('./src/refit/landing.js');
   const B=BABYLON,engine=new B.Engine(document.querySelector('canvas'),true);
   const scene=new B.Scene(engine);
   scene.useRightHandedSystem=true;
   const camera=new B.FreeCamera('test',B.Vector3.Zero(),scene);
   new B.HemisphericLight('sky',B.Vector3.Up(),scene);
   const {market}=await import('./src/quays/market.js');
   const {Exchange}=await import('./src/seas/exchange.js');
   const world={channel:{},scene,simTime:0};
   const port=wreckPort(),quays=coastScene(scene,[port]);
   const p={exchange:new Exchange(),to:port,stamps:new Set(),rope:0};
   const shops=market(scene,p,{});
   window.tour=async d=>{
    camera.position.set(port.x,port.oy+48,port.oz-d);
    camera.setTarget(new B.Vector3(port.x,port.oy,port.oz));
    world.simTime+=2;
    p.x=camera.position.x;p.y=camera.position.y;p.z=camera.position.z;
    p.time=world.simTime;
    p.berth=d<200?port:null;
    updateFlotilla(world,camera.position);quays.update(p);
    for(let i=0;i<8;i++)shops.update(p.time+i*.1);
    for(let i=0;i<3;i++){scene.render();await new Promise(r=>requestAnimationFrame(r))}
    return [scene.meshes.length,scene.transformNodes.length,scene.geometries.length,
      scene.materials.length,scene.textures.length,engine.getLoadedTexturesCache().length,scene.getTotalVertices()];
   };
  });
  const retained=[];
  const point=async d=>{
   const counts=await page.evaluate(d=>window.tour(d),d);
   await api.send('HeapProfiler.collectGarbage');
   const {usedSize,backingStorageSize}=await api.send('Runtime.getHeapUsage');
   return {counts,jsMiB:+(usedSize/1048576).toFixed(2),externalMiB:+(backingStorageSize/1048576).toFixed(2)};
  };
  for(let i=0;i<6;i++){
   const far=await point(980),close=await point(108),empty=await point(2400);
   console.log(i+1,JSON.stringify({far,close,empty}));
   if(i>0)retained.push(empty);
   assert(close.counts[6]>far.counts[6]);
   // First approach creates the reusable crew pool. Later far views retain it.
   if(i>0)assert(far.counts[6]>empty.counts[6]);
  }
  for(const sample of retained)assert.deepEqual(sample.counts,retained[0].counts);
  assert.deepEqual(errors,[]);
  console.log('PASS stable scene inventory after six WebGL arrivals');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
