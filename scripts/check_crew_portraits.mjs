import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const {buildGroundCrew,poseGroundCrew}=await import('../src/props/groundCrew.js');
const B=BABYLON,engine=new B.NullEngine(),scene=new B.Scene(engine);
scene.useRightHandedSystem=true;scene.metadata={posterPeople:true};
const root=new B.TransformNode('Deck',scene);
for(const [id,duty] of Object.entries({alice:'traveller',leonie:'traveller',plan:'mechanic',witness:'marshal',keeper:'fuel',key:'porter',editor:'dispatch',deputy:'marshal'})){
 const c=buildGroundCrew(root,id,0,duty,{character:id,flags:false});
 assert.ok(!c.root.getDescendants().some(n=>n.name.includes('SignalFlag')));
 const pose=[];
 const mesh=c.neck.getChildMeshes()[0];
 for(const target of [c.speech,c.lids]){
   const positions=target.getPositions();
   assert.ok(positions.every(Number.isFinite));
   assert.ok(positions.some((v,i)=>Math.abs(v-mesh.getVerticesData('position')[i])>.002));
 }
 for(let i=0;i<60;i++){
   poseGroundCrew(c,i/30,0,false,{attention:1,beat:i/30,duration:2,listening:id==='alice'});
   pose.push(c.speech.influence);
   if(id==='alice'&&i>=15&&i<=35){
     const centre=B.Vector3.TransformCoordinates(new B.Vector3(-.146,.141,.001),c.neck.computeWorldMatrix(true));
     const palm=B.Vector3.TransformCoordinates(new B.Vector3(0,-.06,0),c.arms[0].hand.computeWorldMatrix(true));
     const gap=B.Vector3.Distance(centre,palm);
     assert.ok(gap>=.012&&gap<=.035,'hand to radio cup '+gap);
   }
   for(const node of c.root.getChildMeshes()){
     assert.ok(node.computeWorldMatrix(true).m.every(Number.isFinite),node.name);
     if(!i||node.name.includes('Cloth')){
       for(const kind of ['position','normal','color'])assert.ok(node.getVerticesData(kind).every(Number.isFinite),node.name+kind);
     }
   }
 }
 assert.ok(Math.max(...pose)>.4&&pose[0]<.01&&pose.at(-1)<.01);
 assert.ok(c.root.getChildMeshes().length<=8);
}
const deck=buildGroundCrew(root,'Signal',2,'marshal');
const copy=buildGroundCrew(root,'Relief',2,'marshal');
assert.equal(deck.neck.getChildMeshes()[0].geometry,copy.neck.getChildMeshes()[0].geometry);
assert.ok(deck.root.getDescendants().some(n=>n.name.includes('SignalFlag')));
engine.dispose();
console.log('Eight animated speakers, shared crew heads and deck flags passed');
