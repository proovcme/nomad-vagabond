import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {plantGrove} from '../src/props/woodlandLakes.js';

const B=globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine);
const parent=new B.TransformNode('Moving island',scene);
parent.position.set(317,80,440);parent.rotation.y=.72;
const tree=[{file:'oak',x:3,z:-5,scale:.7,rotation:1},{file:'oak',x:45,z:22,scale:1.13,rotation:-.31}];
let mesh,buffer;
await plantGrove(scene,parent,tree,{getHeight:()=>5},async()=>{
  const root=new B.TransformNode('GLB axes',scene);
  root.parent=parent;root.rotation.y=Math.PI;root.scaling.z=-1;
  mesh=B.MeshBuilder.CreateBox('Canopy',{},scene);
  mesh.parent=root;mesh.position.y=4;
  mesh.thinInstanceSetBuffer=(_,data)=>{buffer=data};
  mesh.thinInstanceRefreshBoundingInfo=()=>{};
  return root;
});
parent.position.x-=241;parent.rotation.y=-.18;
const matrix=mesh.computeWorldMatrix(true);
for(const [i,t] of tree.entries()){
  const m=B.Matrix.FromArray(buffer,i*16).multiply(matrix);
  const local=new B.Vector3(t.x,4.88+t.scale*4,t.z);
  const expected=B.Vector3.TransformCoordinates(local,parent.getWorldMatrix());
  assert.ok(B.Vector3.Distance(m.getTranslation(),expected)<.001);
  assert.ok(m.determinant()<0);
}
engine.dispose();
console.log('PASS grove positions, GLB handedness and island movement');
