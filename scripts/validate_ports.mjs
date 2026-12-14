import assert from 'node:assert/strict';
import fs from 'node:fs';
import {generateIslandGeometry} from '../src/islandGenerator.js';
import {createRequire} from 'node:module';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const {registerCliffVertices}=await import('../src/props/portTowns.js');
const {portTerrain}=await import('../src/content/portTerrain.js');

// Exercise the exported Blender vertices, including duplicated vertices at
// sharp edges. A modelling change must not leave the upper coast unstitched.
for(const [name,x,z,radius] of [
  ['dover',18,14,14],
  ['boulogne',-22,16,13],
]){
  const {terrain,coastModelRadii}=portTerrain[name];
  const bytes=fs.readFileSync(new URL('../assets/models/'+name+'.glb',import.meta.url));
  const end=20+bytes.readUInt32LE(12);
  const doc=JSON.parse(bytes.toString('utf8',20,end));
  const nodes=new Map(doc.nodes.map(n=>[n.name,n]));
  const positions=node=>{
    const mesh=doc.meshes[node.mesh];
    const attr=doc.accessors[mesh.primitives[0].attributes.POSITION],view=doc.bufferViews[attr.bufferView];
    assert.equal(attr.componentType,5126);
    assert.equal(view.byteStride??12,12);
    return new Float32Array(bytes.buffer,bytes.byteOffset+end+8+(view.byteOffset??0)+(attr.byteOffset??0),attr.count*3);
  };
  for(const [key,node] of nodes){
    if(node.mesh===undefined||key.endsWith(' proxy'))continue;
    const attrs=doc.meshes[node.mesh].primitives[0].attributes;
    assert.equal(doc.accessors[attrs.COLOR_0].count,doc.accessors[attrs.POSITION].count);
    assert.equal(attrs.COLOR_1,undefined,'Unshaded is a workshop layer only');
    if(key==='Strata'||key==='Promenade Gardens')continue;
    const mask=doc.accessors[attrs.TEXCOORD_0];
    assert.equal(mask.type,'VEC2',key+' masonry mask');
    assert.equal(mask.count,doc.accessors[attrs.POSITION].count);
  }
  const cliff=positions(nodes.get('Strata'));
  for(const seed of [742,502017,'archipelago',1938]){
    const geometry=generateIslandGeometry({...terrain,seed});
    const p=cliff.slice();
    registerCliffVertices(p,geometry,coastModelRadii);
    assert(p.every(Number.isFinite));
    const key=(x,y,z)=>[x,y,z].map(v=>Math.round(v*100)).join(',');
    const edge=new Set();
    for(let i=0;i<p.length;i+=3)if(cliff[i+1]===0)edge.add(key(p[i],p[i+1],p[i+2]));
    const top=geometry.top.positions;
    for(let i=top.length-geometry.segments*3;i<top.length;i+=3){
      const vx=top[i],vy=top[i+1],vz=top[i+2];
      if(!edge.has(key(vx,vy,vz))){
        // Values at a rounding boundary can differ by one float32 unit.
        assert(p.some((v,j)=>j%3===0 && Math.hypot(v-vx,p[j+1]-vy,p[j+2]-vz)<.001),name+' rim gap');
      }
    }
  }
  for(const [label,node] of nodes){
    if(node.mesh===undefined||label==='Strata'||label==='Promenade Gardens'||label.endsWith(' proxy'))continue;
    const proxy=nodes.get(label+' proxy');
    assert(proxy,label+' missing collider');
    assert.deepEqual(proxy.translation,node.translation);
    const [u,,v]=proxy.translation;
    const attr=doc.accessors[doc.meshes[proxy.mesh].primitives[0].attributes.POSITION];
    const dx=Math.max(u+attr.min[0]-x,x-u-attr.max[0],0);
    const dz=Math.max(v+attr.min[2]-z,z-v-attr.max[2],0);
    assert(Math.hypot(dx,dz)>radius,label+' overlaps the landing zone');
  }
  console.log(name,'cliff seams and landing clearance OK');
}

// Both surfaces must share the same crown, including the wrap at the UV seam.
const {channelHeadlands}=await import('../src/content/channelGeography.js');
const {coastalCliffGeometry}=await import('../src/props/railViaduct.js');
for(const {name,size:[radiusX,radiusZ],surface,depth,rock,airstrip,shore} of channelHeadlands){
  const g=generateIslandGeometry({radiusX,radiusZ,depth,seed:name,coast:surface,airstrip,
    coastSide:shore===0?-1:1,fractured:true,chalk:rock==='chalk',granite:rock==='granite'});
  const rim=g.top.positions.slice(-3*g.segments);
  const edge=Array.from({length:g.segments},(_,i)=>rim.slice(3*i,3*i+3));
  const wall=coastalCliffGeometry(g.seed,radiusX,depth*1.37,edge,rock);
  assert.deepEqual(wall.positions.slice(0,rim.length),rim);
  assert(wall.normals.every(Number.isFinite));
  for(let i=0;i<wall.positions.length-3;i+=rim.length+3){
    assert.deepEqual(wall.positions.slice(i,i+3),wall.positions.slice(i+rim.length,i+rim.length+3));
  }
}
console.log('Channel headland crowns and cliff seams OK');
