import {fittings} from '../props/shipInteriors.js';

const finishes=new WeakMap();
// Shared grain in local metres. The same canvas serves every weathered metal
// and timber surface, so moving a winch does not slide the wear over its skin.
function enamel(scene){
 let mat=finishes.get(scene);
 if(mat&&scene.materials.includes(mat))return mat;
 const B=BABYLON;
 mat=new B.PBRMaterial('Латунь и вытертая эмаль',scene);
 mat.roughness=.61;mat.metallic=.23;mat.environmentIntensity=.93;
 const tex=new B.DynamicTexture('Соль, потёки и риски',512,scene,true);
 const c=tex.getContext(),image=c.createImageData(512,512);
 let seed=3421;
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<512*512;i++){
  const x=i%512,y=i>>9;
  const n=222+12*Math.sin(.049*x+Math.sin(y*.0736))+8*Math.cos(.098*y)+42*(rnd()-.5);
  image.data.set([n,n,n-3,255],4*i);
 }
 c.putImageData(image,0,0);
 for(let i=0;i<1550;i++){
  c.fillStyle=i%4?'#341f141a':'#ffffff41';
  c.fillRect(rnd()*512,rnd()*512,.3+rnd()*1.7,rnd()**4*80+1);
 }
 tex.update();tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;
 tex.anisotropicFilteringLevel=4;mat.albedoTexture=tex;
 finishes.set(scene,mat);
 return mat;
}
export function wear(mesh){
 const B=BABYLON,K=B.VertexBuffer;
 const v=mesh.getVerticesData(K.PositionKind),n=mesh.getVerticesData(K.NormalKind),colors=mesh.getVerticesData(K.ColorKind);
 const uv=new Float32Array(v.length/3*2);
 for(let i=0,j=0;i<v.length;i+=3,j++){
  const x=v[i],y=v[i+1],z=v[i+2];
  const ax=Math.abs(n[i]),ay=Math.abs(n[i+1]),az=Math.abs(n[i+2]);
  uv[2*j]=(ax>ay&&ax>az?z:x)*.58;uv[2*j+1]=(ay>az&&ay>ax?z:y)*.58;
  const l=.83+.19*n[i+1]+.045*Math.sin(x*11+y*3+z*13);
  for(let k=0;k<3;k++)colors[4*j+k]*=l;
 }
 mesh.setVerticesData(K.UVKind,uv);mesh.setVerticesData(K.ColorKind,colors);
 const m=enamel(mesh.getScene());
 if(mesh.material!==m){mesh.material.dispose();mesh.material=m}
 return mesh;
}
// Horizontal rounded rectangle extruded over a small bevel profile.
function casing(w,h,d){
 const r=Math.min(w*.18,d*.23,.16),b=Math.min(r*.48,h*.24);
 const positions=[],indices=[],normals=[],N=24;
 let row=0;
 for(const [dy,inset] of [[-h/2,b],[-h/2+b*.33,b*.24],[-h/2+b,0],[h/2-b,0],[h/2-b*.33,b*.24],[h/2,b]]){
  for(let i=0;i<N;i++){
   const j=Math.floor(i/6),a=(j+(i%6)/5)*Math.PI/2;
   positions.push((j===0||j===3?1:-1)*(w/2-r)+(r-inset)*Math.cos(a),dy,(j<2?1:-1)*(d/2-r)+(r-inset)*Math.sin(a));
   const u=row*N+i,v=row*N+(i+1)%N;
   if(row)indices.push(u-N,v-N,u,v-N,v,u);
   if(i>0&&i<N-1){
    if(row===0)indices.push(0,u+1,u);
    if(row===5)indices.push(row*N,u,u+1);
   }
  }
  row++;
 }
 BABYLON.VertexData.ComputeNormals(positions,indices,normals);
 return {positions,indices,normals};
}
export function forge(scene,root,name){
 const k=fittings(scene,root,name);
 return {...k,case(x,y,z,w,h,d,c){k.shape(casing(w,h,d),x,y,z,c)},
  finish(){return wear(k.finish(enamel(scene)))}};
}

// Plaque textures and one-off paints belong to the streamed cell. Enamel is
// shared by other cells, the ship's gear and the gangway in this scene.
export function releaseFittings(node){
 const shared=finishes.get(node.getScene()),local=new Set();
 for(const mesh of node.getChildMeshes()){
  if(mesh.material&&mesh.material!==shared)local.add(mesh.material);
 }
 node.dispose();
 for(const m of local)m.dispose(false,true);
}
