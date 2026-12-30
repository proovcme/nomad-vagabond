// Both the terrain and water sample this shoreline in island-local coordinates.
export function shoreRadius(a, lake) {
  return 1+.13*Math.cos(3*a+lake.phase)+.08*Math.sin(2*a-lake.phase)+.06*Math.cos(5*a+.7);
}
export function lakeDistance(x,z,lake) {
  const u=(x-lake.x)/lake.rx, v=(z-lake.z)/lake.rz;
  return Math.hypot(u,v)/shoreRadius(Math.atan2(v,u),lake);
}

function waterMaterial(scene){
  const B=BABYLON,name='woodlandLakeWater',existing=scene.getMaterialByName(name);
  if(existing)return existing;
  const mat=new B.ShaderMaterial(name,scene,{
    vertexSource:`precision highp float;
    attribute vec3 position; attribute vec4 color;
    uniform mat4 worldViewProjection; varying vec2 p; varying vec3 tint;
    void main(){p=position.xz;tint=color.rgb;gl_Position=worldViewProjection*vec4(position,1.);}`,
    fragmentSource:`precision highp float;
    varying vec2 p; varying vec3 tint; uniform float time;
    void main(){
      float swell=sin(p.y*.24+p.x*.11+time*.64)+.42*sin(p.x*.57-p.y*.12-time*.38);
      float crest=sin(p.y*2.8+p.x*.19+1.6*swell+time*.98);
      float glint=smoothstep(.86,.99,crest)*smoothstep(.45,1.20,swell);
      gl_FragColor=vec4(tint+vec3(.31,.30,.22)*glint+.016*swell,1.);
    }`
  },{attributes:['position','color'],uniforms:['worldViewProjection','time']});
  mat.onBindObservable.add(()=>mat.setFloat('time',scene.metadata?.windTime??0));
  return mat;
}

export function fillWoodlandLake(scene,root,lake) {
  const B=BABYLON,mesh=new B.Mesh('water_'+root.name,scene),vd=new B.VertexData();
  vd.positions=[lake.x,lake.level,lake.z];vd.colors=[.066,.35,.44,1];vd.indices=[];
  const count=84;
  for(const [ring,r] of [.5,.82,.96,1.06].entries()){
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count,s=r*shoreRadius(a,lake);
      vd.positions.push(lake.x+lake.rx*Math.cos(a)*s,lake.level,lake.z+lake.rz*Math.sin(a)*s);
      const sand=Math.max(0,(r-.55)*1.9);
      vd.colors.push(.066+.20*sand,.35+.34*sand,.44+.16*sand,1);
      const k=1+ring*count+i,next=1+ring*count+(i+1)%count;
      if(ring)vd.indices.push(k-count,k,next,k-count,next,next-count);
      else vd.indices.push(0,k,next);
    }
  }
  vd.applyToMesh(mesh);mesh.parent=root;mesh.material=waterMaterial(scene);mesh.isPickable=false;
  return mesh;
}

export function woodlandTrees(island,lake){
  let seed=island.seed;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const {radiusX:rx,radiusZ:rz}=island.geometry,trees=[];
  for(let i=0;i<780 && trees.length<94;i++){
    const x=(rand()*2-1)*rx,z=(rand()*2-1)*rz,bank=lakeDistance(x,z,lake);
    if(bank<1.14 || !island.contains(x,z,.12))continue;
    // Leave a winding sunlit meadow at the lake mouth and a gap between the two woods.
    if(z>lake.z+3 && Math.abs(x-lake.x-5*Math.sin(z*.12))<rx*.25)continue;
    const grove=Math.sin(x*.092+lake.phase)+.70*Math.cos(z*.13-x*.031);
    if(grove<-.50 || trees.some(t=>Math.hypot(t.x-x,t.z-z)<3.7))continue;
    const wet=lake.habitat==='wetland';
    const file=bank<(wet?1.75:1.29)?'coastal_alder.glb':
      wet?'field_oak.glb':rand()<.53?'pine_hero.glb':'fir_medium.glb';
    trees.push({x,z,file,scale:.64+rand()*.70,rotation:rand()*Math.PI*2});
  }
  return trees;
}

export function shadeForestFloor(island,lake,trees){
  const top=island.geometry.top, shaded=top.colors.slice();
  for(let i=0;i<top.positions.length;i+=3){
    const x=top.positions[i],z=top.positions[i+2],k=i/3*4;
    let cover=0;
    for(const tree of trees){
      const dx=x-tree.x-1.25*tree.scale,dz=z-tree.z+.6*tree.scale;
      const distance2=(dx*dx+dz*dz)/(tree.scale*tree.scale);
      cover=Math.max(cover,Math.max(0,1-distance2/19));
    }
    const bank=Math.max(0,1-4.1*Math.abs(lakeDistance(x,z,lake)-1.04));
    const light=Math.max(0,Math.min(1,.5-.82*top.normals[i]-.66*top.normals[i+2]));
    const exposure=.83+.27*light;
    shaded[k]*=exposure*(1-.66*cover)*(1+.12*bank);
    shaded[k+1]*=exposure*(1-.62*cover)*(1-.16*bank);
    shaded[k+2]*=(.86+.15*light)*(1-.61*cover);
    // Mossy damp margins grade into russet grass on exposed upland shoulders.
    if(lake.habitat==='upland'){
      const exposure=Math.max(0,Math.min(1,(lakeDistance(x,z,lake)-1.2)*.75));
      shaded[k]*=1+.19*exposure;shaded[k+1]*=1-.17*exposure;
    }else{
      shaded[k]*=.88;shaded[k+1]*=1.10;shaded[k+2]*=.96;
    }
  }
  island.terrain.setVerticesData('color',shaded);
}

// Trees in the same streaming layer share a mesh per species and material.
// Keep the original root transform (including GLB handedness) on the mesh.
// Babylon applies a thin instance before that transform, hence L*T*inv(L).
export async function plantGrove(scene,parent,trees,island,instantiate){
  const B=BABYLON;
  const stands=new Map();
  for(const tree of trees){
    if(!stands.has(tree.file))stands.set(tree.file,[]);
    const pos=new B.Vector3(tree.x,island.getHeight(tree.x,tree.z)-.12,tree.z);
    const rotation=B.Quaternion.RotationYawPitchRoll(tree.rotation,0,0);
    stands.get(tree.file).push(B.Matrix.Compose(B.Vector3.One().scaleInPlace(tree.scale),rotation,pos));
  }
  for(const [file,placements] of stands){
    if(scene.isDisposed||parent.isDisposed())return;
    const trunk=await instantiate(scene,'./assets/benchmark/models/trees/',file,parent,B.Vector3.Zero(),1);
    if(!trunk||scene.isDisposed||parent.isDisposed())continue;
    const inverseRoot=parent.computeWorldMatrix(true).clone().invert();
    for(const mesh of trunk.getChildMeshes()){
      if(!mesh.getTotalVertices())continue;
      const local=mesh.computeWorldMatrix(true).multiply(inverseRoot);
      const inverse=local.clone().invert();
      const transforms=new Float32Array(placements.length*16);
      placements.forEach((tree,i)=>local.multiply(tree).multiply(inverse).copyToArray(transforms,i*16));
      mesh.metadata={...mesh.metadata,groveRadius:mesh.getBoundingInfo().boundingSphere.radiusWorld};
      mesh.thinInstanceSetBuffer('matrix',transforms,16,true);
      mesh.thinInstanceRefreshBoundingInfo(true);
    }
  }
}
