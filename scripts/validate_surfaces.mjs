#!/usr/bin/env node
/** Read-only world-space near-coplanar surface regression check.
 * Usage: node scripts/validate_surfaces.mjs [--self-test] [--report path]
 * --atlas checks the cutaway at both lift stops, flight exterior and both port terminals.
 * Checks opaque same-facing surfaces, including overlapping parts in merged meshes.
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
globalThis.BABYLON=require('../vendor/babylon.js');
const B=BABYLON;
Object.defineProperty(B.NullEngine,'name',{value:'NullEngine',configurable:true});
const gradient={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:()=>({width:100})},{get:(t,k)=>t[k]||(()=>{})});
const element=()=>({width:256,height:256,style:{},getContext:()=>ctx,addEventListener(){},removeEventListener(){},setAttribute(){},appendChild(){},classList:{add(){},remove(){},toggle(){}},getBoundingClientRect:()=>({width:100,height:100})});
globalThis.document={createElement:element,getElementById:element,addEventListener(){},removeEventListener(){},body:{appendChild(){},append(){}}};
globalThis.window={addEventListener(){},removeEventListener(){},devicePixelRatio:1};
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const HEIGHT_EPS=.025,AREA_EPS=.08,FLAT_EPS=.003;
const LARGE_FLOOR_GAP=.075,LARGE_FLOOR_AREA=12;
const BATCH_GAP=.006,BATCH_AREA=.40;
const OBLIQUE_GAP=.003;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const signedArea=p=>p.reduce((s,a,i)=>s+a[0]*p[(i+1)%p.length][1]-a[1]*p[(i+1)%p.length][0],0)*.5;
function bounds(p){return {minX:Math.min(...p.map(v=>v[0])),maxX:Math.max(...p.map(v=>v[0])),minZ:Math.min(...p.map(v=>v[1])),maxZ:Math.max(...p.map(v=>v[1]))};}
const boundsOverlap=(a,b)=>a.maxX>b.minX+1e-8&&b.maxX>a.minX+1e-8&&a.maxZ>b.minZ+1e-8&&b.maxZ>a.minZ+1e-8;
function triangleIntersection(a,b){
  let out=a.slice();const clip=signedArea(b)<0?b.slice().reverse():b;
  for(let j=0;j<3&&out.length;j++){
    const c=clip[j],d=clip[(j+1)%3],input=out;out=[];
    for(let i=0;i<input.length;i++){
      const p=input[i],q=input[(i+1)%input.length],cp=cross(c,d,p),cq=cross(c,d,q),pin=cp>=-1e-9,qin=cq>=-1e-9;
      if(pin)out.push(p);
      if(pin!==qin){const t=cp/(cp-cq);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}
    }
  }
  return out.length>=3?Math.abs(signedArea(out)):0;
}
function triangle(poly){return {poly,bounds:bounds(poly)};}
function withinPlaneArea(triangles) {
  const sorted=triangles.slice().sort((a,b)=>a.bounds.minX-b.bounds.minX);
  let area=0;
  for(let i=0;i<sorted.length;i++){
    const a=sorted[i];
    for(let j=i+1;j<sorted.length&&sorted[j].bounds.minX<a.bounds.maxX-1e-8;j++){
      const b=sorted[j];
      if(boundsOverlap(a.bounds,b.bounds))area+=triangleIntersection(a.poly,b.poly);
    }
  }
  return area;
}
function checkSurfaceGroups(groups){
  const candidates=[],bins=new Map();
  const finding=(a,b,area,gap)=>{
    candidates.push({normalAxis:a.normalAxis||'Y',normalSign:a.normalSign||1,normal:a.normal,
      meshes:[b.name,a.name],areaSquareMetres:+area.toFixed(5),heightSeparationMetres:+gap.toFixed(6),
      worldCoordinate:+((a.y+b.y)*.5).toFixed(5),planeAxes:a.planeAxes||['X','Z'],
      overlapBounds:{minX:Math.max(a.bounds.minX,b.bounds.minX),maxX:Math.min(a.bounds.maxX,b.bounds.maxX),
        minZ:Math.max(a.bounds.minZ,b.bounds.minZ),maxZ:Math.min(a.bounds.maxZ,b.bounds.maxZ)},
      severity:gap<.002?'coplanar':'near-coplanar'});
  };
  for(const a of groups){
    const orientation=a.orientation||`${a.normalAxis||'Y'}:${a.normalSign||1}`;
    const floor=!a.normal&&(a.normalAxis||'Y')==='Y'&&(a.normalSign||1)>0;
    const maxGap=a.normal?OBLIQUE_GAP:floor?LARGE_FLOOR_GAP:HEIGHT_EPS;
    const key=Math.floor(a.y/maxGap);
    const insideArea=withinPlaneArea(a.triangles)*(a.areaScale||1);
    if(insideArea>BATCH_AREA)finding(a,a,insideArea,0);
    for(let k=key-1;k<=key+1;k++)for(const b of bins.get(`${orientation}:${k}`)||[]){
      const gap=Math.abs(a.y-b.y),sameBatch=a.id===b.id;
      if(gap>=maxGap||sameBatch&&gap>=BATCH_GAP||!boundsOverlap(a.bounds,b.bounds))continue;
      let area=0;
      for(const ta of a.triangles)for(const tb of b.triangles)if(boundsOverlap(ta.bounds,tb.bounds))area+=triangleIntersection(ta.poly,tb.poly);
      area*=a.areaScale||1;
      const minimum=sameBatch?BATCH_AREA:gap>=HEIGHT_EPS?LARGE_FLOOR_AREA:AREA_EPS;
      if(area>minimum)finding(a,b,area,gap);
    }
    const binKey=`${orientation}:${key}`;
    if(!bins.has(binKey))bins.set(binKey,[]);bins.get(binKey).push(a);
  }
  return candidates.sort((a,b)=>b.areaSquareMetres-a.areaSquareMetres);
}
function selfTest(){
 const group=(id,x=0,y=0)=>({id,name:`synthetic_${id}`,y,bounds:{minX:x,maxX:x+2,minZ:0,maxZ:2},triangles:[triangle([[x,0],[x+2,0],[x+2,2]]),triangle([[x,0],[x+2,2],[x,2]])]});
 let r=checkSurfaceGroups([group(1),group(2,1)]);assert.equal(r.length,1);assert(Math.abs(r[0].areaSquareMetres-2)<1e-6);
 assert.equal(checkSurfaceGroups([group(1),group(2,2)]).length,0,'shared edges are not overlap');
 assert.equal(checkSurfaceGroups([group(1),group(2,0,.02)]).length,1,'2cm near surfaces detected');
 assert.equal(checkSurfaceGroups([group(1),group(2,0,.03)]).length,0,'3cm safely separate');
 assert.equal(checkSurfaceGroups([group(1),{...group(1),name:'same_mesh_other_face'}]).length,1,'same-mesh groups tested');
 const batch=group(1);
 batch.triangles.push(...group(2,1).triangles);
 assert.equal(checkSurfaceGroups([batch]).length,1,'coplanar triangles inside one merged mesh');
 const wide=id=>({...group(id),y:(id-1)*.06,bounds:bounds([[0,0],[25,10]]),
   triangles:[triangle([[0,0],[25,0],[25,10]]),triangle([[0,0],[25,10],[0,10]])]});
 assert.equal(checkSurfaceGroups([wide(1),wide(2)]).length,1,'6cm overlapping flight-deck plates');
 const verticalX=checkSurfaceGroups([{...group(1),normalAxis:'X',normalSign:1},{...group(2,1,.02),normalAxis:'X',normalSign:1}]);
 assert.equal(verticalX.length,1,'vertical X planes 2cm apart overlap');assert.equal(verticalX[0].normalAxis,'X');
 const verticalZ=checkSurfaceGroups([{...group(1),normalAxis:'Z',normalSign:-1},{...group(2,1),normalAxis:'Z',normalSign:-1}]);
 assert.equal(verticalZ.length,1,'vertical Z sign/wall overlap detected');assert.equal(verticalZ[0].normalAxis,'Z');
 assert.equal(checkSurfaceGroups([{...group(1),normalAxis:'Z',normalSign:1},{...group(2,1),normalAxis:'Z',normalSign:-1}]).length,0,'opposing contact faces ignored');
 assert.equal(checkSurfaceGroups([{...group(1),normalAxis:'X'},{...group(2,1),normalAxis:'Z'}]).length,0,'perpendicular planes ignored');
 return {verticalXOverlapDetected:true,verticalZSignWallDetected:true,opposingContactsIgnored:true,perpendicularPlanesIgnored:true,positiveOverlapArea:2,sharedEdgeIgnored:true,twoCentimetresDetected:true,smallThreeCentimetreLayersIgnored:true,mergedBatchTested:true,largeSixCentimetreDeckOverlapDetected:true};
}
function collect(scene){
 const result=[],skipped={hidden:0,transparent:0,background:0,noGeometry:0,degenerateTriangles:0};let testedTriangles=0,obliqueTriangles=0;
 const axisNames=['X','Y','Z'];
 for(const m of scene.meshes){
  if(!m.isEnabled()||!m.isVisible||m.layerMask===0||m.visibility<.999){skipped.hidden++;continue;}
  if(m.infiniteDistance){skipped.background++;continue;}
  const mat=m.material;if(mat&&(mat.alpha<.999||mat.needAlphaBlending?.())){skipped.transparent++;continue;}
  const positions=m.getVerticesData(B.VertexBuffer.PositionKind),normals=m.getVerticesData(B.VertexBuffer.NormalKind),indices=m.getIndices();
  if(!positions||!normals||!indices){skipped.noGeometry++;continue;}
  const world=m.computeWorldMatrix(true),localGroups=new Map(),normalMatrix=B.Matrix.Transpose(B.Matrix.Invert(world));
  for(let i=0;i<indices.length;i+=3){
   const ps=[],ns=[];
   for(let j=0;j<3;j++){const at=indices[i+j]*3;ps.push(B.Vector3.TransformCoordinates(B.Vector3.FromArray(positions,at),world).asArray());ns.push(B.Vector3.TransformNormal(B.Vector3.FromArray(normals,at),normalMatrix).normalize().asArray());}
   const mean=ns.reduce((n,v)=>n.map((x,k)=>x+v[k]/3),[0,0,0]);
   let axis=0;for(let k=1;k<3;k++)if(Math.abs(mean[k])>Math.abs(mean[axis]))axis=k;
   let coordinates=ps.map(p=>p[axis]),orientation,normal,areaScale=1;
   if(Math.abs(mean[axis])<.995||Math.max(...coordinates)-Math.min(...coordinates)>FLAT_EPS){
    const a=B.Vector3.FromArray(ps[1]).subtractInPlace(B.Vector3.FromArray(ps[0]));
    const b=B.Vector3.FromArray(ps[2]).subtractInPlace(B.Vector3.FromArray(ps[0]));
    const n=B.Vector3.Cross(a,b);
    if(n.lengthSquared()<1e-12){skipped.degenerateTriangles++;continue;}
    n.normalize();
    if(B.Vector3.Dot(n,B.Vector3.FromArray(mean))<0)n.negateInPlace();
    normal=n.asArray();
    axis=normal.reduce((best,v,k)=>Math.abs(v)>Math.abs(normal[best])?k:best,0);
    orientation=normal.map(v=>Math.round(v*10000)).join(',');
    coordinates=ps.map(p=>B.Vector3.Dot(n,B.Vector3.FromArray(p)));
    areaScale=1/Math.abs(normal[axis]);
    obliqueTriangles++;
   }
   const planeAxes=[0,1,2].filter(k=>k!==axis),normalSign=Math.sign((normal||mean)[axis]);
   const poly=ps.map(p=>[p[planeAxes[0]],p[planeAxes[1]]]);if(Math.abs(signedArea(poly))<1e-8)continue;
   const y=coordinates.reduce((a,b)=>a+b,0)/3,key=`${orientation||`${axis}:${normalSign}`}:${Math.round(y/FLAT_EPS)}`;
   if(!localGroups.has(key))localGroups.set(key,{id:m.uniqueId,name:m.name,y,normalAxis:axisNames[axis],normalSign,orientation,normal,areaScale,planeAxes:planeAxes.map(k=>axisNames[k]),triangles:[]});
   localGroups.get(key).triangles.push(triangle(poly));testedTriangles++;
  }
  for(const g of localGroups.values()){
   g.bounds=bounds(g.triangles.flatMap(t=>t.poly));result.push(g);
  }
 }
 return {groups:result,skipped,testedTriangles,obliqueTriangles};
}
function extractionSelfTest(){
 const engine=new B.NullEngine({renderWidth:16,renderHeight:16}),scene=new B.Scene(engine);scene.useRightHandedSystem=true;
 const add=(name,pos,rotation=0)=>{const m=B.MeshBuilder.CreatePlane(name,{size:2},scene);m.position.set(...pos);m.rotation.y=rotation;return m;};
 add('fixtureZ_A',[0,0,0]);add('fixtureZ_B',[1,0,.02]);
 add('fixtureX_A',[8,0,0],Math.PI/2);add('fixtureX_B',[8.02,0,1],Math.PI/2);
 const obliqueA=add('fixtureTiltA',[12,0,0],Math.PI/5);
 obliqueA.rotation.x=.21;
 const obliqueB=obliqueA.clone('fixtureTiltB');
 obliqueB.position.y+=.002;
 const actual=checkSurfaceGroups(collect(scene).groups);
 assert(actual.some(p=>p.normalAxis==='Z'&&p.meshes.includes('fixtureZ_A')),'actual Z mesh extraction');
 assert(actual.some(p=>p.normalAxis==='X'&&p.meshes.includes('fixtureX_A')),'actual X mesh extraction');
 assert(actual.some(p=>p.normal&&p.meshes.includes('fixtureTiltA')),'tilted coplanar surfaces detected');
 const evidence={actualVerticalMeshExtraction:true,actualVerticalFindingAxes:actual.map(p=>p.normalAxis)};
 scene.meshes.slice().forEach(m=>m.dispose());
 const floor=B.MeshBuilder.CreateBox('fixtureFloor',{width:2,depth:2,height:1},scene);
 const duplicate=B.MeshBuilder.CreateBox('fixtureDuplicate',{width:2,depth:2,height:1},scene);duplicate.position.x=1;
 assert(checkSurfaceGroups(collect(scene).groups).length>0,'visible duplicate box faces detected');
 duplicate.position.y=1;
 assert.equal(checkSurfaceGroups(collect(scene).groups).length,0,'opposing underside contact ignored');
 duplicate.position.y=0;duplicate.isVisible=false;
 assert.equal(checkSurfaceGroups(collect(scene).groups).length,0,'hidden collision proxy ignored');
 duplicate.isVisible=true;duplicate.material=new B.StandardMaterial('transparentFixture',scene);duplicate.material.alpha=.3;
 assert.equal(checkSurfaceGroups(collect(scene).groups).length,0,'transparent preview ignored');
 Object.assign(evidence,{visibleOverlapDetected:true,undersideContactIgnored:true,hiddenProxyIgnored:true,transparentPreviewIgnored:true});
 scene.dispose();engine.dispose();return evidence;
}
const selfTestEvidence={...selfTest(),...extractionSelfTest()};
if(process.argv.includes('--self-test')){console.log('PASS surface detector synthetic fixtures',JSON.stringify(selfTestEvidence));process.exit(0);}
if(process.argv.includes('--atlas')){
 const {atlasHull}=await import('../src/content/cruiserHull.js');
 const {buildSection}=await import('../src/content/cruiserSection.js');
 const {portTerminal}=await import('../src/props/streamline.js');
 const engine=new B.NullEngine(),scene=new B.Scene(engine);
 scene.useRightHandedSystem=true;
 const ship={group:new B.TransformNode('ship',scene)};
 const hull=atlasHull(scene,ship);
 const interior=buildSection(scene,ship.group);
 const {demonstrations}=await import('../src/content/cruiserActions.js');
 const action=demonstrations(scene,ship,hull,interior,new B.TransformNode('parked',scene));
 const {cycle}=interior.engineering;
 const tick=seconds=>{
   for(let i=0;i<Math.round(seconds*30);i++)action.update(1/30,false,false);
 };
 assert.equal(ship.stern.shafts.length,2);
 const angles=()=>ship.stern.shafts.map(s=>s.axle.rotation.x);
 const rest=angles();
 const repeater=interior.bridge.root.getChildTransformNodes().find(n=>n.name==='Bridge load');
 assert(repeater,'bridge load repeater');
 action.toggle();tick(2);
 assert(cycle.flame>0 && cycle.steam>0 && cycle.shaft===0);
 assert.deepEqual(angles(),rest);
 tick(3);
 assert(cycle.shaft>0 && cycle.load===0);
 tick(6);
 assert.equal(ship.stern.speed,1);
 assert(repeater.rotation.z<-1.8);
 assert.equal(ship.liftDrive.speed,1);
 assert(angles()[1]>rest[1] && Math.abs(angles()[0]+angles()[1])<1e-6);
 action.rate=0;
 const paused=angles();tick(.5);
 assert.deepEqual(angles(),paused);
 action.rate=1;
 action.toggle();tick(.5);
 assert(ship.stern.speed>0 && ship.stern.speed<1);
 tick(12);
 assert.equal(cycle.steam+cycle.shaft+ship.stern.speed+ship.liftDrive.speed,0);
 assert(repeater.rotation.z>1.8);
 console.log('Atlas · steam cycle, paired shafts, pause and coast down verified');
 for(const dover of [true,false]){
   const block=new B.TransformNode('terrace',scene);
   block.position.x=dover?250:340;
   portTerminal(scene,block,dover);
 }
 const results=[];
 for(const raised of [true,false]){
   interior.raised=raised;interior.up=!raised;
   tick(5);
   const audit=collect(scene);
   assert(audit.testedTriangles>10000,'incomplete cruiser');
   const findings=checkSurfaceGroups(audit.groups);
   results.push({aircraftLift:raised?'upper':'lower',triangles:audit.testedTriangles,findings});
   console.log('Atlas · aircraft lift',raised?'up':'down',findings.length,'overlapping pairs');
   for(const issue of findings.slice(0,12))console.log(issue.meshes.join(' / '),issue.normalAxis,issue.worldCoordinate,issue.areaSquareMetres);
 }
 const {installCruiser}=await import('../src/props/cruiserExterior.js');
 const flight=new B.Scene(engine);
 flight.useRightHandedSystem=true;
 const base={group:new B.TransformNode('carrier',flight),velocity:B.Vector3.Zero(),liftDrive:{speed:1},
   helmLocalPos:B.Vector3.Zero(),padLocalPos:B.Vector3.Zero(),playerSpawnLocal:B.Vector3.Zero()};
 const old=B.MeshBuilder.CreateBox('Legacy deck',{},flight);
 old.parent=base.group;old.checkCollisions=true;
 const wing=new B.TransformNode('vagabondPatrolAircraft_0',flight);wing.parent=base.group;
 const plane=B.MeshBuilder.CreateBox('Patrol',{size:.1},flight);
 plane.parent=wing;wing.position.y=65;
 installCruiser(flight,base);
 assert.equal(old.layerMask,0);
 assert(!old.checkCollisions);
 assert(plane.layerMask!==0);
 const added=old.clone('Late loading mesh',base.group);
 added.layerMask=5;
 base.exterior.update(.016);
 assert.equal(added.layerMask,0);
 const bottom=base.getLocalSurfaceY(6,7.3),top=base.getLocalSurfaceY(-5,7.3);
 assert(Math.abs(top-21.73)<.001&&Math.abs(top-bottom-6.84)<.001);
 for(let i=0;i<100;i++){
   const x=6-.11*i,y=base.getLocalSurfaceY(x,7.3);
   assert(Math.abs(y-bottom-i*.0684)<.001);
 }
 const audit=collect(flight),findings=checkSurfaceGroups(audit.groups);
 assert(audit.testedTriangles>10000);
 results.push({mode:'flight and walk',triangles:audit.testedTriangles,findings});
 console.log('Flight and walk ·',findings.length,'overlapping pairs');
 const {resolveShipContacts}=await import('../src/shipContacts.js');
 const convoy=new B.TransformNode('testConvoy',flight);
 convoy.rotation.y=Math.PI/2;
 const testShip=new B.TransformNode('fleetCarrier',flight);testShip.parent=convoy;
 testShip.scaling.setAll(1.25);
 base.group.position.set(132,0,0);
 base.velocity.set(-8,1,2);
 assert(resolveShipContacts(flight,base));
 assert(base.group.position.x>138&&Math.abs(base.velocity.x)<.001&&Math.abs(base.velocity.z-2)<.001);
 assert(!resolveShipContacts(flight,base));
 const ferry=new B.TransformNode('tug',flight);
 ferry.position.y=100;
 base.group.position.set(0,100,0);
 assert(resolveShipContacts(flight,base));
 assert(Math.abs(base.group.position.z)>19);
 ferry.position.set(0,0,0);
 base.group.position.set(0,100,0);
 assert(!resolveShipContacts(flight,base));
 assert(Math.abs(ferry.position.x)>37);
 console.log('Rotated convoy, player slide, NPC separation and vertical clearance verified');
 flight.dispose();
 const arg=process.argv.indexOf('--report');
 const output=path.resolve(arg>=0?process.argv[arg+1]:'artifacts/zfight/atlas-surfaces.json');
 fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,JSON.stringify(results,null,2)+'\n');
 scene.dispose();engine.dispose();
 process.exit(results.some(r=>r.findings.length)?1:0);
}
const {SkyArchipelagoWorld}=await import('../src/skyArchipelago.js');
const {AsteroidBase}=await import('../src/asteroidBase.js');
const {IndustrialCranes}=await import('../src/industrialCranes.js');
const engine=new B.NullEngine({renderWidth:800,renderHeight:600}),scene=new B.Scene(engine);scene.useRightHandedSystem=true;
const camera=new B.FreeCamera('surfaceAuditCamera',new B.Vector3(0,60,100),scene);camera.setTarget(B.Vector3.Zero());
const world=new SkyArchipelagoWorld(scene,'AETHER-742'),base=new AsteroidBase(scene,742);world.registerVagabondBase(base);
world.industrialCranes=new IndustrialCranes(scene,world.industrialIsland.group,world.shadowGenerator);
world.skyLife?.update(0);
scene.meshes.forEach(m=>m.computeWorldMatrix(true));
const rear=scene.getMeshByName('vagHangarBack'),exitSign=scene.getMeshByName('hangarStairSign');
assert(rear.getBoundingInfo().boundingBox.maximumWorld.x-base.group.position.x<=-18.9,'rear wall must be behind the full playable floor');
assert.equal(exitSign.checkCollisions,false,'deck arrow must never block collision');
assert(exitSign.getAbsolutePosition().z-base.group.position.z>-9.0,'deck arrow stays lateral to stair passage');
const hangarChecks={rearWallLocalX:rear.getBoundingInfo().boundingBox.maximumWorld.x-base.group.position.x,rearMaterial:rear.material.name,deckSignNonBlocking:!exitSign.checkCollisions,deckSignLateralZ:exitSign.getAbsolutePosition().z-base.group.position.z};
const cruiserArmor=scene.meshes.filter(mesh=>mesh.material?.metadata?.armorUV);
assert.ok(cruiserArmor.length>=6,'Cruiser is missing its unwrapped armor');
function checkMetricUV(mesh, metresPerTile) {
  const positions=mesh.getVerticesData(B.VertexBuffer.PositionKind);
  const uv=mesh.getVerticesData(B.VertexBuffer.UVKind);
  const indices=mesh.getIndices();
  assert.equal(uv.length,positions.length/3*2,mesh.name+' has incomplete UVs');
  for(let i=0;i<indices.length;i+=3)for(let edge=0;edge<3;edge++){
    const a=indices[i+edge],b=indices[i+(edge+1)%3];
    const model=B.Vector3.Distance(B.Vector3.FromArray(positions,a*3),B.Vector3.FromArray(positions,b*3));
    const unwrapped=Math.hypot(uv[a*2]-uv[b*2],uv[a*2+1]-uv[b*2+1])*metresPerTile;
    assert.ok(Number.isFinite(unwrapped)&&Math.abs(model-unwrapped)<.001,mesh.name+' has a stretched UV edge');
  }
  return indices.length;
}
const cruiserArmorEdges=cruiserArmor.reduce((sum,mesh)=>sum+checkMetricUV(mesh,7.8),0);
const apronNames=['westAirfield_concrete','eastAirfield_concrete','eastFlourQuay_quayPaving','westEngineeringQuay_quayPaving'];
const apronEdges=apronNames.reduce((sum,name)=>{
  const mesh=scene.getMeshByName(name);
  assert.ok(mesh,'Missing paving for '+name);
  return sum+checkMetricUV(mesh,4.8);
},0);
const started=performance.now(),collected=collect(scene),findings=checkSurfaceGroups(collected.groups);
const report={date:new Date().toISOString(),seed:'AETHER-742',scope:'Visible opaque world faces, including tilted surfaces and merged geometry. GLB interiors are covered by the separate asset audit.',thresholds:{
  axisAligned:{gapMetres:HEIGHT_EPS,areaSquareMetres:AREA_EPS},
  horizontalDeck:{gapMetres:LARGE_FLOOR_GAP,areaSquareMetres:LARGE_FLOOR_AREA},
  tilted:{gapMetres:OBLIQUE_GAP,areaSquareMetres:AREA_EPS},
  mergedBatches:{gapMetres:BATCH_GAP,areaSquareMetres:BATCH_AREA}
},allowlist:[],hangarChecks,meshCount:scene.meshes.length,surfaceGroups:collected.groups.length,testedTriangles:collected.testedTriangles,obliqueTriangles:collected.obliqueTriangles,skipped:collected.skipped,selfTest:selfTestEvidence,elapsedMs:Math.round(performance.now()-started),findings,status:findings.length?'fail':'pass'};
const reportIndex=process.argv.indexOf('--report'),output=path.resolve(reportIndex>=0?process.argv[reportIndex+1]:'artifacts/deploy-20261114/surface-validation.json');
fs.mkdirSync(path.dirname(output),{recursive:true});
let glbFailure=false;
if(process.argv.includes('--with-glb')){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),glbOutput=path.join(path.dirname(output),'glb-surface-audit.json');
 const run=spawnSync('python3',[path.join(root,'scripts/repair_building_surfaces.py'),'--report',glbOutput],{cwd:root,encoding:'utf8'});
 const windingOutput=path.join(path.dirname(output),'building-winding-audit.json');
 const windingRun=spawnSync('python3',[path.join(root,'scripts/validate_building_winding.py'),'--report',windingOutput],{cwd:root,encoding:'utf8'});
 report.buildingWinding={status:windingRun.status===0?'pass':'fail',report:windingOutput};
 if(windingRun.status!==0){glbFailure=true;report.buildingWinding.error=(windingRun.stderr||windingRun.stdout||'winding audit failed').slice(-1500);}

 if(run.status!==0){glbFailure=true;report.glbAudit={status:'error',error:(run.stderr||run.error?.message||'GLB audit failed').slice(-1500)};}
 else{
  const models=JSON.parse(fs.readFileSync(glbOutput,'utf8'));
  const pairs=Object.values(models).reduce((n,r)=>n+(r.after||r.before).overlapping_pairs,0);
  glbFailure=glbFailure||pairs>0;report.glbAudit={status:glbFailure?'fail':'pass',overlappingPairs:pairs,report:glbOutput,models:Object.keys(models)};
 }
}
report.status=findings.length||glbFailure?'fail':'pass';
report.cruiserArmorUV={meshCount:cruiserArmor.length,checkedEdges:cruiserArmorEdges};
report.airfieldApronUV={meshCount:apronNames.length,checkedEdges:apronEdges};
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(`${findings.length?'FAIL':'PASS'} ${collected.testedTriangles} triangles (${collected.obliqueTriangles} tilted), ${collected.groups.length} surfaces, ${findings.length} overlapping pairs`);
for(const f of findings.slice(0,30))console.log(`${f.severity} ${f.meshes.join(' / ')} area=${f.areaSquareMetres}m2 gap=${f.heightSeparationMetres}m axis=${f.normalAxis}${f.normalSign>0?'+':'-'} coordinate=${f.worldCoordinate}`);
console.log(`REPORT ${output}`);scene.dispose();engine.dispose();if(findings.length||glbFailure)process.exitCode=1;
