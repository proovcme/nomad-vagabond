import {sidedIndices} from '../src/props/surfaceSides.js';
import assert from 'node:assert/strict';
import {scanDepth} from '../src/debug/depthScan.js';

const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const quad={positions:[-.8,-.8,0,-.8,.8,0,.8,.8,0,.8,-.8,0],indices:[0,1,2,0,2,3]};
function mesh(id,z=0){
  const matrix=identity.slice();matrix[14]=z;
  return {id,name:'slab '+id,geometry:0,cull:1,matrix,world:matrix};
}
function scan(meshes,options={}){
  return scanDepth({width:96,height:72,near:1,far:101,bits:24,ortho:true,geometry:[quad],meshes,...options}).findings;
}
const a=mesh(1),b=mesh(2);
assert.equal(scan([a]).length,0,'adjacent triangles');
const [same]=scan([a,b]);
assert(same.exact&&same.pixels>4000);
assert.deepEqual(same.meshIds,[1,2]);
assert.equal(scan([a,b,mesh(3,-.08)]).length,0,'occluder');
assert.equal(scan([a,{...b,cull:-1}]).length,0,'culled rear face');
assert.equal(scan([a,mesh(2,.001)]).length,0,'separate slabs');
const [partial]=scan([a,{...b,clip:[1,0,0,0]}]);
assert.equal(partial.pixels*2,same.pixels,'section plane');
const [merged]=scan([a],{geometry:[{...quad,indices:quad.indices.concat(quad.indices)}]});
assert.deepEqual(merged.meshIds,[1,1]);
assert.notEqual(merged.sampleFaces[0],merged.sampleFaces[1]);
assert.deepEqual(merged.sampleTrianglesLocal[0],merged.sampleTrianglesLocal[1]);
assert.equal(merged.sampleTrianglesLocal[0].length,3);
function distant(id,distance){
  const m=mesh(id);
  m.matrix=identity.slice();
  m.matrix[0]=m.matrix[5]=500;m.matrix[15]=distance;
  return m;
}
const [far]=scan([distant(1,500),distant(2,500.01)],{ortho:false,far:8500});
assert(!far.exact&&Math.abs(far.minGapMm-10)<.01,'1 cm at 500 m risks quantization');
assert.equal(scan([distant(1,500),distant(2,500.5)],{ortho:false,far:8500}).length,0);
console.log('PASS depth peel, occlusion, merged batches, clipping, orthographic and perspective precision');

// A sealed tetrahedron with a hard edge (split vertices) plus an open quad.
const vertices=[0,0,0,1,0,0,0,1,0,0,0,1,0,0,0, 2,0,0,3,0,0,3,1,0,2,1,0];
const closed=[0,1,2, 4,3,1, 0,2,3, 1,3,2];
const mixed=closed.concat([5,6,7,5,7,8]);
assert.equal(sidedIndices(vertices,closed),closed);
assert.deepEqual([...sidedIndices(vertices,mixed)],mixed.concat([5,7,6,5,8,7]));
assert.deepEqual([...sidedIndices(vertices,mixed.concat([6,7,5]))],mixed.concat([5,7,6,5,8,7]));
assert.deepEqual([...sidedIndices(vertices,[5,6,7,5,7,6])],[5,6,7,5,7,6]);
console.log('PASS mixed open sheets and sealed shells with split normals');
