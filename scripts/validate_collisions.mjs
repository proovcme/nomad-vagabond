import {escortPosition} from '../src/atlanticLine.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
globalThis.BABYLON = require('../vendor/babylon.js');
const B = BABYLON;
// The vendored UMD minifies this constructor to `t`; legacy asset guards inspect
// constructor.name, so retain its documented class name in this headless harness.
Object.defineProperty(B.NullEngine, 'name', {value:'NullEngine', configurable:true});
// Canvas API setup only, copied from validate_runtime.mjs. No legacy tests run here.
const gradient = {addColorStop(){}};
const ctx = new Proxy({createLinearGradient:()=>gradient, createRadialGradient:()=>gradient,
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}), measureText:()=>({width:100})},
  {get:(t,k)=>t[k]||(()=>{})});
const element = ()=>({width:256,height:256,style:{},getContext:()=>ctx,addEventListener(){},removeEventListener(){},
  setAttribute(){},appendChild(){},classList:{add(){},remove(){},toggle(){}},getBoundingClientRect:()=>({width:100,height:100})});
globalThis.document = {createElement:element,getElementById:element,addEventListener(){},removeEventListener(){},body:{appendChild(){},append(){}}};
globalThis.window = {addEventListener(){},removeEventListener(){},devicePixelRatio:1};
globalThis.OffscreenCanvas = class {constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const {CollisionWorld, makeSolid, traceSolid} = await import('../src/collisions.js');
const report = {date:new Date().toISOString(), checks:[], stair:null};
let failures = 0;
const engines = [];
function check(name, fn) {
  try { const evidence=fn(); report.checks.push({name,status:'pass',evidence}); }
  catch(error) { failures++;report.checks.push({name,status:'fail',error:error.message}); }
}
function sceneFixture() {
  const engine = new B.NullEngine({renderWidth:800,renderHeight:600}); engines.push(engine);
  const scene = new B.Scene(engine); scene.useRightHandedSystem=true;
  const camera = new B.FreeCamera('testCamera',new B.Vector3(0,30,80),scene); camera.setTarget(B.Vector3.Zero());
  const collision = new CollisionWorld(scene);scene.collisionWorld=collision;
  return {engine,scene,camera,collision};
}
function prepare(scene) {scene.meshes.forEach(m=>m.computeWorldMatrix(true));scene.render();}
function wall(scene, solid=true) {
  const mesh = B.MeshBuilder.CreateBox('thinWall',{width:.05,height:100,depth:100},scene);
  makeSolid(mesh,solid);mesh.computeWorldMatrix(true);return mesh;
}
check('High-speed aircraft ellipsoid sweep hits a 5cm wall without tunnelling',()=>{
  const {scene,collision}=sceneFixture();wall(scene);prepare(scene);
  const result=collision.move(new B.Vector3(-50,0,0),new B.Vector3(50,0,0),'aircraft');
  assert(result.x < -3.2 && result.x > -3.6,`Expected aircraft nose outside wall; x=${result.x}`);
  assert(collision.snapshot.hits>0);assert.equal(collision.snapshot.lastHit,'thinWall');
  const evidence={fromX:-50,desiredX:50,result:result.asArray(),collision:collision.snapshot};scene.dispose();return evidence;
});
check('Foot ellipsoid cannot pass a solid wall',()=>{
  const {scene,collision}=sceneFixture();wall(scene);prepare(scene);
  const result=collision.move(new B.Vector3(-5,0,0),new B.Vector3(5,0,0));
  assert(result.x < -.44 && result.x > -.8,`Expected feet stopped at wall; x=${result.x}`);
  assert(collision.snapshot.hits>0);
  const evidence={fromX:-5,desiredX:5,result:result.asArray(),collision:collision.snapshot};scene.dispose();return evidence;
});
check('Disabled/non-solid visual mesh is ignored by the solver',()=>{
  const {scene,collision}=sceneFixture();const mesh=wall(scene,false);prepare(scene);
  const result=collision.move(new B.Vector3(-5,0,0),new B.Vector3(5,0,0));
  assert(Math.abs(result.x-5)<1e-5);assert.equal(mesh.metadata.solid,false);assert.equal(collision.snapshot.hits,0);
  const evidence={result:result.asArray(),collision:collision.snapshot};scene.dispose();return evidence;
});
check('Scene disposal removes colliders and both hidden movement proxies',()=>{
  const {scene,collision}=sceneFixture();wall(scene);prepare(scene);
  assert.equal(collision.snapshot.colliders,1);scene.dispose();
  assert.equal(scene.meshes.length,0);assert.equal(collision.snapshot.colliders,0);
  assert(collision.foot.isDisposed()&&collision.air.isDisposed());
  return {sceneMeshes:scene.meshes.length,colliders:collision.snapshot.colliders,footDisposed:collision.foot.isDisposed(),airDisposed:collision.air.isDisposed()};
});

if(process.argv.includes('--hangar')) {
  const {SkyArchipelagoWorld}=await import('../src/skyArchipelago.js');
  const {AsteroidBase}=await import('../src/asteroidBase.js');
  const {NavigatorPlayer}=await import('../src/player.js');
  const {updateCarrierCrewWork}=await import('../src/props/carrierCrewWork.js');
  const {updateShuttle}=await import('../src/props/airfields.js');
  const {traverseFlak}=await import('../src/flak88.js');
  const fixture=sceneFixture(),{scene,camera,collision}=fixture;
  const world=new SkyArchipelagoWorld(scene,'COLLISION-QA-742');
  const base=new AsteroidBase(scene,742);
  const started=performance.now();world.registerVagabondBase(base);
  prepare(scene);
  const stair={buildMs:Math.round(performance.now()-started),solidMeshCount:collision.snapshot.colliders,ascent:[],descent:[],blockedMeshes:[]};
  report.stair=stair;
  check('Actual hangar staircase height function rises continuously and descends symmetrically',()=>{
    let prior=base.getLocalSurfaceY(10,-12.4,3.38),maxJump=0;
    for(let x=9.75;x>=-18;x-=.25){const next=base.getLocalSurfaceY(x,-12.4,prior);assert(next>=prior-1e-6);maxJump=Math.max(maxJump,next-prior);prior=next;}
    assert(Math.abs(prior-21.73)<.01);assert(maxJump<.17);
    for(let x=-17.75;x<=10;x+=.25){const next=base.getLocalSurfaceY(x,-12.4,prior);assert(next<=prior+1e-6);prior=next;}
    assert(Math.abs(prior-3.38)<.01);return {bottom:prior,top:21.73,maxQuarterMeterRise:maxJump};
  });
  check('Actual hangar staircase clamp permits the full ascent/descent route',()=>{
    for(let x=10;x>=-18;x-=.25){const p=new B.Vector3(x,base.getLocalSurfaceY(x,-12.4,15),-12.4);const q=p.clone();base.clampWalkPos(q);assert(B.Vector3.Distance(p,q)<1e-6,`Clamp alters route at ${p.asArray()}`);}
    return {samples:113,z:-12.4};
  });
  const audio=new Proxy({},{get:()=>()=>{}});
  const player=new NavigatorPlayer(scene,camera,audio);
  const ship={dockedAsteroid:null,group:{position:new B.Vector3(1000,1000,1000)}};
  const hitNames=new Set();
  collision.foot.onCollide=mesh=>{collision.hits++;collision.lastHit=mesh.name;hitNames.add(mesh.name);};
  const drive=(start,uphill,output)=>{
    player.placeOnAsteroid(base,start);player.yaw=Math.PI/2;player.keys=uphill?{KeyW:true}:{KeyS:true};
    let stalled=0,priorX=player.localPos.x,maxDeltaY=0,priorY=player.localPos.y;
    for(let i=0;i<420;i++){
      player.update(1/60,ship,i/60);
      maxDeltaY=Math.max(maxDeltaY,Math.abs(player.localPos.y-priorY));priorY=player.localPos.y;
      if(Math.abs(player.localPos.x-priorX)<.0001)stalled++;else stalled=0;
      priorX=player.localPos.x;
      if(i%30===0)output.push({frame:i,pos:player.localPos.asArray().map(n=>+n.toFixed(4))});
      if(uphill?player.localPos.x<=-17.75:player.localPos.x>=10.75)break;
      if(stalled>90)break;
    }
    player.keys={};
    return {end:player.localPos.asArray(),maxDeltaY,stalledFrames:stalled,hitMeshes:[...hitNames]};
  };
  check('NavigatorPlayer walks up the actual solid staircase without jumping or teleporting',()=>{
    const result=drive(new B.Vector3(10,3.38,-12.4),true,stair.ascent);stair.ascentResult=result;
    assert(result.end[0]<=-17.75,`Uphill stalled at ${result.end}; hit ${result.hitMeshes.join(', ')}`);
    assert(result.end[1]>21.3,`Did not reach upper deck: ${result.end}`);return result;
  });
  check('NavigatorPlayer walks down the actual solid staircase without physical blockers',()=>{
    const result=drive(new B.Vector3(-18,21.73,-12.4),false,stair.descent);stair.descentResult=result;
    assert(result.end[0]>=10.75,`Downhill stalled at ${result.end}; hit ${result.hitMeshes.join(', ')}`);
    assert(result.end[1]<3.8,`Did not reach apron: ${result.end}`);return result;
  });
  const local=(node,v)=>B.Vector3.TransformCoordinates(B.Vector3.FromArray(v),node.computeWorldMatrix(true));
  check('Channel works: ore travels from the ladder to the lighter, clear flight deck and animated hoist',()=>{
    const {rig,dredger,update}=world.channel.industry;
    assert(world.serviceLandingSites.includes(rig));
    const deck=scene.getMeshByName('Oilfield runway');
    const {startX,endX,centerZ}=rig.runway;
    for(const x of [startX,0,endX])for(const offset of [-7.3,0,7.3]){
      const ray=new B.Ray(local(rig.group,[x,10,centerZ+offset]),new B.Vector3(0,-1,0),11);
      const hit=scene.pickWithRay(ray,m=>m.checkCollisions&&m.isDescendantOf(rig.group));
      assert(hit.hit&&hit.pickedMesh===deck&&Math.abs(hit.distance-10)<.002,'runway obstructed or disconnected');
    }
    const block=scene.getTransformNodeByName('Oilfield travelling block'),load=scene.getMeshByName('Ore load');
    let prior,rose=false,discharged=false,peak=-Infinity,low=Infinity;
    assert(load.isDescendantOf(dredger.group));
    for(let i=0;i<36*60;i++){
      update(i/60);
      peak=Math.max(peak,block.position.y);low=Math.min(low,block.position.y);
      if(!load.isVisible){prior=null;continue}
      const p=load.position;
      if(prior)assert(B.Vector3.Distance(prior,p)<.32,'ore jumped between mechanisms');
      if(p.x>26&&p.y<0)rose=true;
      if(rose&&p.y<1&&p.z>19&&p.z<26)discharged=true;
      prior=p.clone();
    }
    update(0);
    assert(discharged&&peak-low>35);
    return {travel:peak-low,discharged};
  });
  check('Civil piers carry a continuous surface to open airfield space',()=>{
    const {fields}=world.airLine;
    for(const [index,{root,pier}] of fields.services.entries()){
      const {routeStart,routeEnd}=pier.metadata;
      assert(pier.checkCollisions);
      for(const t of [.13,.36,.63,.86]){
        const point=B.Vector3.Lerp(routeStart,routeEnd,t);
        const ray=new B.Ray(point.add(new B.Vector3(0,2,0)),new B.Vector3(0,-1,0),4);
        const hit=scene.pickWithRay(ray,mesh=>mesh===pier);
        assert(hit.hit&&Math.abs(hit.pickedPoint.y-point.y)<.26,`Pier ${index} has a break at ${t}`);
      }
      const start=local(root,index?[23.7,.06,17.4]:[11.8,.06,-31.5]);
      const destination=local(root,index?[17.1,.06,17.4]:[6.0,.06,-31.5]);
      const moved=collision.move(start,destination);
      assert(B.Vector3.Distance(destination,moved)<.15,`Pier ${index} blocked by ${collision.lastHit} at ${moved.asArray()}`);
    }
    const fieldsWithLanding=world.serviceLandingSites.filter(site=>site.landingZone.heading&&!site.runway);
    assert.equal(fieldsWithLanding.length,2);
    assert(fieldsWithLanding.every(site=>site.group.getChildMeshes().some(mesh=>mesh.checkCollisions&&mesh.name.startsWith('passengerRunway'))));
    return {piers:fields.services.length,runways:fieldsWithLanding.length,samplesPerPier:4};
  });
  check('Foot ellipsoid stops at the actual east terminal masonry',()=>{
    const root=world.airLine.fields.services[1].root;
    const start=local(root,[12.7,.06,0]),desired=local(root,[20,.06,0]);
    const actual=collision.move(start,desired);
    assert(B.Vector3.Distance(actual,desired)>2);
    assert.equal(collision.lastHit,'eastAirfield_limeRender');
    return actual.asArray();
  });
  check('Every horizon railway has both approaches, continuous joins and buffer stops',()=>{
    const {trains,staticTracks}=world.horizonRail;
    assert.equal(staticTracks.length,1,'missing approaches on the distant aerostat bridge');
    for(const {line,span,vehicle} of [...trains,...staticTracks]){
      for(const [entry,landing] of [[36,0],[111,75]]){
        const approach=local(line,[entry,1.02,0]),track=local(span,[landing,12.02,0]);
        assert(B.Vector3.Distance(approach,track)<.005,`Gap at ${line.name} / ${entry}`);
      }
      assert(span.liftDrive.rotors.length===4&&span.getChildMeshes().some(mesh=>mesh.checkCollisions&&mesh.name.endsWith('_deck')));
      const approaches=line.getChildMeshes().find(mesh=>mesh.name==='branchLineApproaches');
      assert(approaches?.checkCollisions);
      if(vehicle)assert(vehicle.getChildMeshes().some(mesh=>mesh.checkCollisions));
      const stops=line.getChildMeshes().filter(mesh=>mesh.name==='railBufferStop');
      assert.equal(stops.length,2);
      assert(stops.every(mesh=>mesh.checkCollisions));
    }
    const valley=trains[0].line;
    for(const x of [.9,3,7]){
      const rail=local(valley,[x,1.02,0]);
      const ray=new B.Ray(rail.add(new B.Vector3(0,20,0)),new B.Vector3(0,-1,0),30);
      const soil=scene.pickWithRay(ray,mesh=>mesh.name==='viaductValleyFields');
      assert(soil.hit&&soil.pickedPoint.y<rail.y-.3,'The valley cutting buries the track end');
    }
    return {railwayRoutes:trains.length,staticTracks:staticTracks.length};
  });
  check('Atlantic destroyer clears the islands and drifting rocks throughout the port call',()=>{
    const frame=world.airLine.quays[0].root.computeWorldMatrix(true);
    const p=new B.Vector3(),a=new B.Vector3(),b=new B.Vector3();
    for(let i=60;i<=3350;i++){
      const age=i/10;
      escortPosition(age-.1,a);escortPosition(age+.1,b);escortPosition(age,p);
      const yaw=Math.atan2(b.z-a.z,a.x-b.x);
      const end=x=>B.Vector3.TransformCoordinates(new B.Vector3(p.x+x*Math.cos(yaw),p.y,p.z-x*Math.sin(yaw)),frame);
      const obstacle=world.flightRoutes.blocking(end(-62),end(56),15,13);
      assert(!obstacle,'Age '+age+'s, '+obstacle?.name);
    }
    return {poses:3291};
  });
  check('Civil flight paths clear the authored islands, including drifting rocks and both runway transitions',()=>{
    const {shuttle,...loops}=world.airLine.routes;
    const routes=[...shuttle,...Object.values(loops)],space=world.flightRoutes;
    for(const route of routes)for(let i=1;i<route.points.length;i++){
      const blocking=space.blocking(route.points[i-1],route.points[i],route.radius,route.clearance-.04);
      assert(!blocking,`${route.name}, leg ${i}: ${blocking?.name}`);
    }
    const {ports}=world.airLine.fields;
    for(const [i,route] of shuttle.entries()){
      assert(Math.abs(route.points[0].y-ports[i].y-1.83)<.04,'departure must meet the runway');
      assert(Math.abs(route.points.at(-1).y-ports[1-i].y-1.83)<.04,'approach must meet the runway');
    }
    // Follow the actual flight update over both takeoffs, landings, and ground turns.
    const line=world.airLine,plane=line.planes[1].root,held=line.fields.services;
    const flightOnly={...line,ledger:null,fields:{...line.fields,services:[]}};
    let prior,maxStep=0;
    for(let i=0;i<=1360;i++){
      updateShuttle(flightOnly,i*.10);
      if(prior)maxStep=Math.max(maxStep,B.Vector3.Distance(prior,plane.position));
      prior=plane.position.clone();
    }
    assert(maxStep<5,`jump during the flight sequence: ${maxStep}`);
    assert.equal(held.length,2);
    return {routes:routes.length,segments:routes.reduce((n,r)=>n+r.segments,0),maxStep};
  });
  check('Both deck guns have a walk-up platform, fixed collision and a clear outboard muzzle',()=>{
    for(const [i,rig] of base.flakTurrets.slice(1).entries()){
      const sign=i===0?-1:1, x=rig.deckAccess.x;
      const from=local(base.group,[x,3.394,sign*8.82]);
      const to=local(base.group,[x,3.394,sign*11.65]);
      assert(B.Vector3.Distance(collision.move(from,to),to)<.05,`the walkway is blocked: ${collision.lastHit}`);
      const hit=traceSolid(scene,to.add(new B.Vector3(0,.8,0)),local(base.group,[x,4.25,sign*15.4]));
      assert.equal(hit?.pickedMesh?.name,rig.root.name.replace('_root','_fixedMountCollision'));
      assert.equal(traverseFlak(rig,8),1.48);
      assert.equal(traverseFlak(rig,-8),-1.48);
      const bore=rig.pitchNode.computeWorldMatrix(true).getTranslation();
      const muzzle=rig.muzzleNode.computeWorldMatrix(true).getTranslation();
      const obstruction=traceSolid(scene,bore,muzzle,[rig.root]);
      assert(!obstruction,`outboard muzzle ${rig.root.name} crosses ${obstruction?.pickedMesh?.name} at ${obstruction?.pickedPoint}`);
    }
    return {galleries:2,stationaryColliders:2};
  });
  check('The two Channel shores and their shipwrecks have continuous solid geometry',()=>{
    const {headlands,wrecks,coasts,toWorld}=world.channel;
    assert.deepEqual(headlands.reduce((count,island)=>(count[island.shore]++,count),[0,0]),[3,4]);
    assert(coasts.every(coast=>coast.length>30));
    const [x,z]=toWorld([1.313,51.125]),dock=world.industrialIsland.group.position;
    assert(Math.hypot(dock.x-x,dock.z-z)<.05);
    for(const island of headlands)assert(island.generated.terrain.checkCollisions&&island.generated.rock.checkCollisions);
    for(const wreck of [...wrecks.grounded,...wrecks.drifting]){
      assert(wreck.getChildMeshes().some(mesh=>mesh.name.endsWith('Hull')&&mesh.checkCollisions));
      assert(wreck.getChildMeshes().some(mesh=>mesh.name.endsWith('ExposedFrames')&&mesh.checkCollisions));
    }
    for(const wreck of wrecks.drifting)assert(world.flightRoutes.terrain.some(obstacle=>obstacle.name===wreck.name));
    for(const wreck of wrecks.grounded)assert(wreck.parent.name.startsWith('channelHeadland'));
    return {shores:2,headlands:headlands.length,grounded:wrecks.grounded.length,drifting:wrecks.drifting.length};
  });
  check('Channel headlands have solid berths and two usable runways with scheduled packet service',()=>{
    const {headlands,packetRoutes}=world.channel;
    const fields=headlands.filter(island=>island.runway);
    assert.deepEqual(fields.map(island=>island.name),['Остров Уайт','Дьеп']);
    for(const island of headlands){
      assert(island.quay.root.getChildMeshes().some(mesh=>mesh.name==='islandPacketQuay_timber'&&mesh.checkCollisions));
    }
    for(const island of fields){
      assert(world.serviceLandingSites.includes(island));
      const {startX,endX,centerZ}=island.runway;
      const ground=island.landingZone.localPos.y;
      const strip=island.group.getChildMeshes().find(mesh=>mesh.name==='islandGrassRunway_grass');
      assert(strip?.checkCollisions);
      for(const x of [startX,0,endX]){
        const ray=new B.Ray(local(island.group,[x,ground+1,centerZ]),new B.Vector3(0,-1,0),2);
        assert(scene.pickWithRay(ray,mesh=>mesh===strip).hit,`Gap on ${island.name} runway at ${x}`);
      }
    }
    assert.deepEqual(packetRoutes.map(route=>route.stops.length),[3,4]);
    const shores=headlands.map(island=>({island,inverse:B.Matrix.Invert(island.group.computeWorldMatrix(true))}));
    for(const route of packetRoutes){
      assert(route.boat.liftDrive.rotors.length>0);
      for(let time=0;time<240;time+=.5){
        route.update(time);
        for(const {island,inverse} of shores){
          const p=B.Vector3.TransformCoordinates(route.boat.position,inverse);
          if(island.generated.contains(p.x,p.z,.002))assert(p.y>island.generated.getHeight(p.x,p.z)+4,`${route.boat.name} crosses ${island.name} at ${time}s`);
        }
      }
      route.update(0);
    }
    return {berths:headlands.length,fields:fields.length,packetRoutes:packetRoutes.length};
  });
  check('Channel trains stop at both stations and run on clear solid track',()=>{
    const {headlands,railways}=world.channel;
    const shores=[...headlands,world.forestIsland,world.industrialIsland]
      .map(island=>({island,inverse:B.Matrix.Invert(island.group.computeWorldMatrix(true))}));
    assert.equal(railways.length,5);
    return railways.map(({line,vehicle,update,length,grade,from,to,phase,run})=>{
      assert(Math.abs(grade)<=.0481);
      for(const [time,x] of [[1,from],[4,from],[run+6,to],[run+9,to]]){
        update(time+2*(run+5)-phase);
        assert(Math.abs(vehicle.position.x-x)<1e-6);
        assert(Math.abs(vehicle.position.y-(x*grade+1.02))<1e-6);
      }
      assert(line.liftDrive.rotors.length>=4);
      const ballast=line.getChildMeshes().filter(mesh=>mesh.name.endsWith('_channelRailBallast'));
      assert(ballast.length>=4&&ballast.every(mesh=>mesh.checkCollisions));
      assert.equal(line.getChildMeshes().filter(mesh=>mesh.name==='railBufferStop'&&mesh.checkCollisions).length,2);
      for(let x=0;x<length;x+=2)for(const width of [-2.05,0,2.05]){
        const point=local(line,[x,x*grade+.65,width]);
        for(const {island,inverse} of shores){
          const p=B.Vector3.TransformCoordinates(point,inverse),ground=island.generated;
          if(ground.contains(p.x,p.z,.003))assert(p.y>ground.getHeight(p.x,p.z),line.name+' track intersects '+island.name);
        }
      }
      return {line:line.name,length:Math.round(length),grade,spans:ballast.length};
    });
  });
  check('Airborne hull, propellers and headland colliders exist in the actual world',()=>{
    const carrierShips=world.airLine.carrierGroup.ships;
    const civilShips=world.airLine.harbourShips;
    const dirigibles=[world.airLine.moored,scene.getTransformNodeByName('skySupplyAirshipAlbatross')];
    for(const ship of [...carrierShips,...civilShips,scene.getTransformNodeByName('eastGrainTender')]){
      assert(ship.liftDrive.rotors.length>=2,`No lifting screws at ${ship.name}`);
      assert(ship.getChildMeshes().some(mesh=>mesh.checkCollisions&&/hull/i.test(mesh.name)),`No solid hull at ${ship.name}`);
    }
    for(const ship of dirigibles)assert.equal(ship.thrustDrive.rotors.length,2);
    assert(world.airLine.planes.every(({hubs,root})=>hubs.length>0&&root.getChildMeshes().some(mesh=>mesh.checkCollisions)));
    assert(scene.meshes.some(mesh=>mesh.name.startsWith('terracedHeadlandCollision')&&mesh.checkCollisions));
    const barge=dirigibles[1];
    barge.position.set(2500,180,2600);
    barge.getChildMeshes().forEach(mesh=>mesh.computeWorldMatrix(true));
    const from=local(barge,[-33,0,0]),to=local(barge,[1,0,0]);
    assert(B.Vector3.Distance(collision.move(from,to,'aircraft'),to)>5);
    assert.equal(collision.lastHit,'skySupplyAirshipHull');
    assert(!scene.meshes.some(mesh=>/skyRelic|relicAstrolabe|ruinCrystal|MonolithCrystal|shatteredMoon/.test(mesh.name)));
    return {solidShips:carrierShips.length+civilShips.length+1,dirigibles:dirigibles.length};
  });
  check('Moving carrier deck, hangar wall and bridge block a swept aircraft',()=>{
    const {ships,escorts}=world.airLine.carrierGroup;
    assert.equal(escorts.length,2);
    const carrier=ships[0];
    for(const [from,to,name] of [
      [[-35,42,0],[-35,10,0],/FlightDeckPaint/],
      [[-34,15,-35],[-34,15,0],/HangarSide/],
      // The S-584-183 island sits ahead of the stack, on the starboard side.
      [[-30,26,34],[-30,26,11.72],/Superstructure/],
      [[-6.51,31,34],[-6.51,31,11.72],/Superstructure/],
    ]){
      const start=local(carrier,from),desired=local(carrier,to);
      const safe=collision.move(start,desired,'aircraft');
      assert(B.Vector3.Distance(safe,desired)>2,`No carrier collision at ${to}`);
      assert.match(collision.lastHit,name);
    }
    return {escorts:escorts.length,blocked:4};
  });
  check('Powered cable ferry clears both coasts and delivers stock in each direction',()=>{
    const ferry=world.channel.cableFerry;
    const shores=[...world.channel.headlands,world.industrialIsland,world.forestIsland].map(island=>({
      island,inverse:B.Matrix.Invert(island.group.computeWorldMatrix(true)),
    }));
    for(let i=0;i<=120;i++){
      const point=ferry.positionAt(i/120);
      for(const {island,inverse} of shores){
        const p=B.Vector3.TransformCoordinates(point,inverse);
        if(island.generated.contains(p.x,p.z))assert(p.y-island.generated.getHeight(p.x,p.z)>2,`${island.name}, cable step ${i}`);
      }
    }
    ferry.update(300,new B.Vector3(9,0,0));
    assert(ferry.delivered.every(lots=>lots>0));
    ferry.update(400,B.Vector3.Zero());
    assert(ferry.power<.4);
    return {delivered:ferry.delivered,power:ferry.power};
  });
  check('Trades use reachable physical contact points and planted boots',()=>{
    const fighter=new B.TransformNode('parkedAircraft_fighter',scene);
    fighter.parent=base.group;
    const {serviceCrew:crew}=base;
    const east=world.airLine.fields.services[1];
    const errors={mechanic:[],fuel:[],porter:[]};
    const measure=(person,key,t)=>{
      for(const side of ['left','right']){
        const contact=person.contacts?.[side];
        if(!contact)continue;
        const hand=person.arms[side==='left'?0:1].hand;
        errors[key].push([+B.Vector3.Distance(contact,hand.computeWorldMatrix(true).getTranslation()).toFixed(3),+t.toFixed(2),side]);
      }
    };
    for(let t=0;t<15;t+=.13){
      updateCarrierCrewWork(base,scene,t,true);
      world.airLine.update(32+t);
      measure(crew.hangarMechanic,'mechanic',t);
      measure(crew.deckHand,'fuel',t);
      for(const worker of east.workers.slice(1))measure(worker,'porter',t);
    }
    const cloth=scene.getMeshByName('vagHangarMechanicContinuousCloth');
    assert(cloth.getTotalVertices()>400,'sleeves and trousers share the articulated surface');
    for(const person of [crew.hangarMechanic,crew.deckHand]){
      for(const {foot} of person.legs){
        const ankle=foot.computeWorldMatrix(true).getTranslation().y-base.group.position.y;
        assert.ok(Math.abs(ankle-3.487)<.014,'the mechanic and fuelman keep boots on the deck');
      }
    }
    const maxima=Object.fromEntries(Object.entries(errors).map(([key,samples])=>[key,samples.sort((a,b)=>b[0]-a[0]).slice(0,5)]));
    assert(Object.values(maxima).every(samples=>samples.length>0&&samples[0][0]<.12),JSON.stringify(maxima));
    fighter.dispose();return maxima;
  });
  check('Experimental vehicles keep their working drive and rail alignment',()=>{
    const {autogiro,flyingBoat}=world.airLine.experimental;
    const branch=world.horizonRail.trains[2];
    assert.equal(flyingBoat.props.length,12);
    assert(autogiro.rotor.parent===autogiro.head&&autogiro.prop.parent===autogiro.root);
    assert(flyingBoat.root.getChildMeshes().some(mesh=>mesh.checkCollisions));
    assert.equal(branch.turntables.length,2);assert(branch.airscrew.parent===branch.vehicle);
    branch.update(5);assert.equal(branch.turntables[1].rotation.y,branch.vehicle.rotation.y);
    branch.update(17);assert(Math.abs(branch.vehicle.rotation.y-Math.PI)<.001);
    branch.update(45);assert(Math.abs(branch.vehicle.rotation.y)<.001);
    return {propellers:flyingBoat.props.length,rotor:autogiro.rotor.name,turntables:branch.turntables.length};
  });
  const {buildTatlin}=await import('../src/props/tatlin.js');
  check('Tatlin tower clocks, axis, height and rotating hall clearances',()=>{
    const tower=world.channel.tower||buildTatlin(world);
    const periods=[365*720,30*720,720,30];
    assert.equal(tower.rooms.length,periods.length);
    tower.rooms.forEach((room,i)=>{
      const {x,y}=room.position;
      assert(Math.abs(Math.atan2(-x,y)*180/Math.PI-23.5)<.001);
      tower.update(periods[i]/4);
      assert(Math.abs(room.rotation.y-Math.PI/2)<1e-6);
      tower.update(periods[i]);
      assert.equal(room.rotation.y,0);
    });
    const frame=tower.root.getChildMeshes().find(m=>m.name.includes('double spiral'));
    assert(frame.checkCollisions);
    assert.equal(frame.getBoundingInfo().boundingBox.maximum.y,400);
    // Sample truss edges against the swept volumes, excluding the bearing seats.
    const pos=frame.getVerticesData('position'),tri=frame.getIndices();
    for(let i=0;i<tri.length;i++){
      const a=3*tri[i],b=3*tri[i%3===2?i-2:i+1];
      for(let j=0;j<=16;j++){
        const u=j/16,y=pos[a+1]*(1-u)+pos[b+1]*u;
        let k,r;
        if(y>29.3&&y<123){k=0;r=68}
        else if(y>141.3&&y<231){k=1;r=61*(232-y)/91}
        else if(y>242.3&&y<304){k=2;r=Math.abs(y-273)<10?36:29}
        else if(y>326.3&&y<351){k=3;r=24}
        else continue;
        const x=pos[a]*(1-u)+pos[b]*u,z=pos[a+2]*(1-u)+pos[b+2]*u;
        if(Math.hypot(x-tower.rooms[k].position.x,z)<r)assert.fail('Truss crosses room '+k+' at '+[x,y,z]);
      }
    }
    return {periods,edgeSamples:tri.length*17};
  });
  if (process.argv.includes('--diagnose')) {
    stair.diagnostics=[];
    for (const names of [['baseReentryGlow'], ['vagabondUnifiedRockShell','vagUpperMossRim','vagBuildZone','vagBuildPylon_1'], ['vagUpperCourtyard']]) {
      for (const name of names) {const mesh=scene.getMeshByName(name);if(mesh)makeSolid(mesh,false);}
      hitNames.clear();const up=[],down=[];
      const ascent=drive(new B.Vector3(10,3.38,-12.4),true,up);
      hitNames.clear();const descent=drive(new B.Vector3(-18,21.73,-12.4),false,down);
      stair.diagnostics.push({disabledAdditional:names,ascent,descent});
    }
  }
  stair.blockedMeshes=[...hitNames];
  scene.dispose();
}else report.stair={status:'not-run',reason:'--hangar requires completed rock-shell implementation; no hangar/CSG code was invoked.'};
engines.forEach(e=>e.dispose());
fs.mkdirSync(new URL('../artifacts/first-pass/',import.meta.url),{recursive:true});
const output=new URL('../artifacts/first-pass/collision-validation.json',import.meta.url);
fs.writeFileSync(output,JSON.stringify(report,null,2));
for(const row of report.checks)console.log(`${row.status.toUpperCase()} ${row.name}${row.error?': '+row.error:''}`);
console.log(`REPORT ${output.pathname}`);
if(failures)process.exitCode=1;
