// Retire immutable, single-owner fittings without destroying their transforms.
// A lossless compressed copy stays with this scene. The next region owns none
// of it. Collision proxies, deforming surfaces and shared geometry stay live.
const channels=new Set(['position','normal','tangent','color','uv','uv2','nomadMasonry']);
export function eligible(m){
 if(!m.geometry||!m.getVerticesDataKinds||m.geometry.meshes.length!==1||m.geometry.meshes[0]!==m||m.hasInstances||m.hasThinInstances||
   m.skeleton||m.morphTargetManager||m.actionManager||m.hasLODLevels||m.alwaysSelectAsActiveMesh||
   m.subMeshes?.length!==1||m.material?.subMaterials||m.metadata?.collisionProxy||m.metadata?.solid||
   m.checkCollisions||m.isPickable||!m.isVisible||m.getTotalVertices()<640||!m.getTotalIndices())return false;
 if(m.name.includes('Span')||m.name.includes('proxy'))return false;
 return m.getVerticesDataKinds().every(k=>{
  const v=m.getVertexBuffer(k);
  return channels.has(k)&&!v.isUpdatable()&&v.type===5126&&!v.normalized;
 });
}
function stream(blob,codec){
 return new Response(blob.stream().pipeThrough(codec)).arrayBuffer();
}
async function archive(m){
 const arrays=[],layout=[];
 for(const k of m.getVerticesDataKinds()){
  const data=m.getVerticesData(k);
  const a=data instanceof Float32Array?data:Float32Array.from(data);
  arrays.push(a);layout.push([k,a.length,m.getVertexBuffer(k).getSize()]);
 }
 const index=m.getIndices();
 arrays.push(index instanceof Uint32Array?index:Uint32Array.from(index));
 const data=new Blob(arrays);
 const zipped=await stream(data,new CompressionStream('deflate'));
 return {zipped,layout,bytes:data.size};
}
async function reopen(row){
 const data=await stream(new Blob([row.zipped]),new DecompressionStream('deflate'));
 if(row.mesh.isDisposed()||row.mesh.geometry)return;
 let offset=0;
 for(const [k,n,width] of row.layout){
  row.mesh.setVerticesData(k,new Float32Array(data,offset,n),false,width);offset+=n*4;
 }
 row.mesh.setIndices(new Uint32Array(data,offset));
}
// Separate enter/leave thresholds allow a full-speed vessel about eight
// seconds of lead time. Limit async work, especially during initial load.
export function rangeCache(scene,carrier){
 if(typeof CompressionStream!=='function'||typeof DecompressionStream!=='function'||typeof Blob!=='function')return;
 const rows=new Map(),stats=scene.metadata.rangeCache={away:0,restores:0,raw:0,packed:0,errors:0};
 let stopped=false,clock=0,due=1.2,packing=0,unpacking=0,scan=0;
 function add(m){
  if(!eligible(m)||m.isDescendantOf(carrier))return;
  const r=m.getBoundingInfo().boundingSphere.radiusWorld;
  if(r>260||!Number.isFinite(r))return;
  rows.set(m,{mesh:m,limit:Math.min(1900,760+9*r)});
 }
 function remove(m){
  const row=rows.get(m);
  if(row?.cold){stats.away--;stats.raw-=row.bytes;stats.packed-=row.zipped.byteLength}
  rows.delete(m);
 }
 const gone=scene.onMeshRemovedObservable.add(remove);
 function distance(row,eye){
  const m=row.mesh;
  m.computeWorldMatrix();
  const v=m.getBoundingInfo().boundingSphere.centerWorld;
  return Math.hypot(v.x-eye.x,v.y-eye.y,v.z-eye.z);
 }
 async function drop(row,eye){
  const m=row.mesh,g=m.geometry;
  row.busy=true;packing++;
  try{
   const record=await archive(m);
   if(stopped||m.isDisposed()||m.geometry!==g||!eligible(m)||distance(row,eye)<row.limit+390)return;
   Object.assign(row,record);
   g.releaseForMesh(m,true);
   row.cold=true;
   stats.away++;stats.raw+=record.bytes;stats.packed+=record.zipped.byteLength;
  }catch{stats.errors++;rows.delete(m)}
  finally{row.busy=false;packing--}
 }
 async function fetchRow(row){
  row.busy=true;unpacking++;
  try{
   await reopen(row);
   if(!rows.has(row.mesh))return;
   stats.away--;stats.raw-=row.bytes;stats.packed-=row.zipped.byteLength;
   row.zipped=null;row.cold=false;stats.restores++;
  }catch{stats.errors++}
  finally{row.busy=false;unpacking--}
 }
 return {update(dt,eye){
  clock+=dt;
  if(clock<due)return;
  due=clock+.12;
  if(scan<3&&clock>=1.2+scan*3){
   for(const m of scene.meshes)if(!rows.has(m))add(m);
   scan++;
  }
  for(const row of rows.values()){
   if(row.busy)continue;
   if(row.cold){
    if(unpacking<12&&distance(row,eye)<row.limit)fetchRow(row);
   }else if(packing<5&&distance(row,eye)>row.limit+420)drop(row,eye);
  }
 },dispose(){
  stopped=true;scene.onMeshRemovedObservable.remove(gone);
  for(const row of rows.values())if(row.cold&&!row.busy)fetchRow(row);
 }};
}
