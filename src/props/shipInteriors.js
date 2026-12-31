import {profile,turnedSection} from './bore.js';
// Fixed fittings are drawn in the cruiser's local frame. Batch by room so
// the hangar can use its own practical lights without relighting the bridge.
const ink='#152e3c', iron='#285265', rail='#507986',cream='#f5dfb1',gold='#efa341',
  red='#bd3929',wood='#925132',dark='#13202c',glass='#225062',amber='#ffcf73';
const tau=2*Math.PI;
export function fittings(scene,root,name) {
  const B=BABYLON,V=B.Vector3;
  const data={positions:[],indices:[],normals:[],colors:[]};
  const paint=new Map();
  function add(shape,x,y,z,c,q) {
    if(!paint.has(c))paint.set(c,B.Color3.FromHexString(c).toLinearSpace().asArray());
    const rgb=paint.get(c),offset=data.positions.length/3;
    const m=q&&B.Matrix.FromQuaternionToRef(q,new B.Matrix());
    const point=new V();
    for(let i=0;i<shape.positions.length;i+=3){
      V.FromArrayToRef(shape.positions,i,point);
      if(m)V.TransformNormalToRef(point,m,point);
      data.positions.push(point.x+x,point.y+y,point.z+z);
      V.FromArrayToRef(shape.normals,i,point);
      if(m)V.TransformNormalToRef(point,m,point);
      data.normals.push(point.x,point.y,point.z);
      if(shape.tint){
        const shade=shape.tint[i/3*4];
        data.colors.push(rgb[0]*shade,rgb[1]*shade,rgb[2]*shade,1);
      }else data.colors.push(...rgb,1);
    }
    for(const i of shape.indices)data.indices.push(i+offset);
  }
  function box(x,y,z,width,height,depth,c,yaw=0) {
    add(B.VertexData.CreateBox({width,height,depth}),x,y,z,c,yaw?B.Quaternion.RotationYawPitchRoll(yaw,0,0):null);
  }
  // Single extrusion. Two half-circles and the straight runs share
  // a rim, so the top and bottom have no overlapping cylinder caps.
  function rounded(x,y,z,width,height,depth,c){
    const shape={positions:[],normals:[],indices:[]};
    const radius=depth/2,offset=(width-depth)/2;
    const steps=12,count=2*(steps+1);
    for(let i=0;i<count;i++){
      const side=i>steps?-1:1;
      const angle=Math.PI*((i%(steps+1))/steps-.5);
      const nx=side*Math.cos(angle),nz=side*Math.sin(angle);
      const px=side*offset+nx*radius,pz=nz*radius;
      shape.positions.push(px,-height/2,pz,px,height/2,pz,px,-height/2,pz,px,height/2,pz);
      shape.normals.push(nx,0,nz,nx,0,nz,0,-1,0,0,1,0);
      const a=i*4,b=((i+1)%count)*4;
      shape.indices.push(a,b,a+1,b,b+1,a+1);
      if(i>0&&i<count-1)shape.indices.push(2,b+2,a+2,3,a+3,b+3);
    }
    add(shape,x,y,z,c);
  }
  // Contiguous folds of fabric. Adjacent strips share their vertical edge.
  function cloth(a,b,h,c){
    const positions=[...a,a[0],a[1]-h,a[2],...b,b[0],b[1]-h,b[2]];
    const indices=[0,1,2,2,1,3],normals=[];
    B.VertexData.ComputeNormals(positions,indices,normals);
    add({positions,indices,normals},0,0,0,c);
    add({positions,indices:[2,1,0,3,1,2],normals:normals.map(v=>-v)},0,0,0,c);
  }
  function bar(a,b,r,c,round=false){
    const from=V.FromArray(a),to=V.FromArray(b),mid=from.add(to).scale(.5),axis=to.subtract(from);
    const height=axis.length();
    const q=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,axis.normalize(),B.Quaternion.Identity());
    const shape=round?B.VertexData.CreateCylinder({diameter:2*r,height,tessellation:12}):B.VertexData.CreateBox({width:r*2,depth:r*2,height});
    add(shape,mid.x,mid.y,mid.z,c,q);
  }
  function bore(a,b,r,c,inner){
    const from=V.FromArray(a),to=V.FromArray(b),mid=from.add(to).scale(.5),axis=to.subtract(from);
    const shape=turnedSection(profile(axis.length(),r,r,inner),14);
    shape.tint=shape.colors;
    add(shape,mid.x,mid.y,mid.z,c,B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,axis.normalize(),B.Quaternion.Identity()));
  }
  const pipe=(a,b,r,c)=>bar(a,b,r,c,true);
  function hoop(x,y,z,diameter,thickness,c,axis='x'){
    const q=axis==='x'?B.Quaternion.RotationAxis(B.Axis.Z,Math.PI/2):axis==='z'?B.Quaternion.RotationAxis(B.Axis.X,Math.PI/2):null;
    add(B.VertexData.CreateTorus({diameter,thickness,tessellation:24}),x,y,z,c,q);
  }
  function finish(sharedMaterial=null){
    const mesh=new B.Mesh(name,scene);
    const packed=new B.VertexData();
    packed.positions=Float32Array.from(data.positions);
    packed.normals=Float32Array.from(data.normals);
    packed.colors=Float32Array.from(data.colors);
    packed.indices=data.positions.length/3>65535?Uint32Array.from(data.indices):Uint16Array.from(data.indices);
    packed.applyToMesh(mesh);
    const m=sharedMaterial||new B.PBRMaterial(name+' enamel',scene);
    if(!sharedMaterial){m.metallic=.13;m.roughness=.74;m.environmentIntensity=.83}
    mesh.material=m;mesh.parent=root;mesh.isPickable=false;
    mesh.receiveShadows=true;mesh.metadata={visualOnly:true};
    return mesh;
  }
  function oval(x,y,z,w,h,d,color,angle=0){
    add(B.VertexData.CreateSphere({diameterX:w,diameterY:h,diameterZ:d,segments:7}),x,y,z,color,
      angle?B.Quaternion.RotationAxis(B.Axis.Z,angle):null);
  }
  function cone(x,y,z,r,h,color,angle){
    add(B.VertexData.CreateCylinder({diameterBottom:r,diameterTop:.006,height:h,tessellation:5}),x,y,z,color,
      B.Quaternion.RotationAxis(B.Axis.Z,angle));
  }
  return {box,rounded,bar,pipe,bore,hoop,cloth,finish,oval,cone,shape:add};
}

export function print(scene,root,name,pos,rotation,width,height,draw,px=1024,py=256){
  const B=BABYLON;
  const tex=new B.DynamicTexture(name,{width:px,height:py},scene,true);
  const ctx=tex.getContext();draw(ctx,px,py);
  tex.update();tex.anisotropicFilteringLevel=8;
  const m=new B.StandardMaterial(name+' paint',scene);
  m.diffuseTexture=tex;m.specularColor.set(.04,.04,.04);
  m.emissiveColor.set(.38,.38,.38);m.backFaceCulling=false;
  const sheet=B.MeshBuilder.CreatePlane(name,{width,height},scene);
  sheet.parent=root;sheet.position.set(...pos);sheet.rotation.set(...rotation);
  sheet.material=m;sheet.isPickable=false;sheet.metadata={visualOnly:true};
  return sheet;
}
export function plaque(scene,root,name,label,pos,yaw,w,h,field=ink){
  print(scene,root,name,pos,[0,yaw,0],w,h,(g,W,H)=>{
    g.fillStyle=field;g.fillRect(0,0,W,H);
    g.strokeStyle=gold;g.lineWidth=7;g.strokeRect(12,12,W-24,H-24);
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=cream;
    g.font='900 156px Arial';g.fillText(label,W/2,H*.54,W-100);
    for(const x of [36,W-36])for(const y of [37,H-37]){
      g.fillStyle=gold;g.beginPath();g.arc(x,y,7,0,tau);g.fill();
    }
  });
}

function hangar(scene,root){
  const kit=fittings(scene,root,'hangarWorkshopSteel');
  const {box,bar,pipe,hoop}=kit;
  // Overhead travelling crane, longitudinal rails and lattice crossheads.
  for(const z of [-6.6,26.6]){
    box(-18,13.13,z,39,.56,.27,iron);
    for(const h of [12.82,13.44])box(-18,h,z,39.12,.105,.63,gold);
    for(let x=-35;x<2;x+=4)box(x,13.1,z,.1,.56,.44,ink);
  }
  for(const x of [-30,-16,-2]){
    for(const h of [11.84,12.95])box(x,h,10,.39,.17,34.4,ink);
    for(let i=0;i<20;i++){
      const z=-7+i*1.7;
      bar([x,11.85,z+.065],[x,12.94,z+.785],.067,rail);
      bar([x,12.94,z+.915],[x,11.85,z+1.635],.067,rail);
    }
    box(x+.21,11.84,10,.045,.095,34.25,gold);
  }
  for(const [x,z] of [[-16,2],[-30,21],[-2,17]]){
    box(x,11.95,z,1.34,.66,2.4,gold);
    box(x,11.57,z,1.5,.18,2.48,dark);
    for(const dz of [-.7,.7]){
      pipe([x-.76,12.06,z+dz],[x+.76,12.06,z+dz],.26,iron);
      for(const dx of [-.25,.25])pipe([x+dx,11.5,z+dz],[x+dx,9.3,z+dz*.38],.032,dark);
    }
    box(x,9.21,z,.54,.52,.86,gold);
    pipe([x-.33,9.22,z],[x+.33,9.22,z],.18,ink);
    hoop(x,8.74,z,.58,.103,ink);
  }
  // Upper gallery overlooks both rows. The light panels sit inside deep window reveals.
  box(-37.43,9.2,10,1.02,4.27,36.3,ink);
  box(-36.24,7.36,10,3.29,.28,36.4,iron);
  for(let i=0;i<18;i++){
    const z=-7+2*i;
    box(-36.86,9.66,z,.16,2.38,1.89,i%5===1?rail:glass);
    box(-36.74,10.48,z,.09,.55,1.8,i%4===2?amber:'#77a5a9');
    box(-36.72,10.12,z,.13,.085,1.94,ink);
    box(-36.63,9.1,z-.96,.22,4.2,.11,rail);
    pipe([-34.74,7.5,z],[-34.74,8.55,z],.046,cream);
    if(i%2===0)bar([-37.6,5.75,z],[-34.83,7.24,z],.082,iron);
  }
  for(const h of [7.6,8.07,8.56])pipe([-34.74,h,-8],[-34.74,h,28],.047,h<8.5?rail:gold);
  for(const h of [7.31,11.25])box(-36.51,h,10,.36,.15,36.3,red);
  for(const z of [-8.28,28.31]){
    for(let k=0;k<3;k++){
      const h=7.65+k*.33;
      pipe([-37,h,z],[1.9,h,z],.102,[red,gold,rail][k]);
      for(let x=-35;x<2;x+=3.5)pipe([x,h,z],[x+.1,h,z],.143,ink);
    }
    for(let x=-30;x<1;x+=7) {
      // High, mullioned clerestory panes and heavy steel sills.
      box(x,11.08,z,5.66,2.2,.19,ink);
      for(let i=-2;i<=2;i++){
        box(x+i*1.07,11.09,z+(z>0?-.12:.12),.96,1.91,.068,i===2?'#68959d':'#92b4ac');
      }
      box(x,10.96,z+(z>0?-.18:.18),5.58,.096,.11,iron);
      box(x,9.91,z,5.86,.19,.63,rail);
    }
  }
  // Red lane with ivory borders, across the centre service aisle.
  for(const z of [8.98,11.02]){
    box(-17.7,3.407,z,36.8,.018,.16,cream);
    box(-17.7,3.407,z+Math.sign(z-10)*.22,36.8,.018,.24,red);
  }
  for(let x=-34;x<1;x+=2)box(x,3.407,10,1.1,.018,.085,gold);
  for(const z of [0,20])for(const x of [-29,-13,-2.4]){
    for(const d of [-1,1]){
      box(x,3.407,z+7.82*d,7.8,.018,.11,gold);
      for(const k of [-1,1])box(x+k*3.85,3.407,z+7.15*d,.1,.018,1.19,gold);
    }
  }
  // Reinforced lift gantry with a chain wheel and a striped sill.
  for(const z of [5.1,7.9]){
    box(-9.5,4.43,z,.54,1.74,.56,iron);
    for(const y of [3.71,5.22,6.8,10.4])box(-9.5,y,z,.58,.13,.58,gold);
    pipe([-9.17,3.72,z],[-9.17,14.6,z],.052,dark);
  }
  box(-9.5,7.25,6.5,.49,.62,3.18,iron);
  for(let i=0;i<14;i++)box(-6.19,3.61,5.05+i*.22,.28,.04,.15,i%2?ink:gold,.34);
  hoop(-9.11,8.17,6.5,1.22,.13,gold);
  pipe([-9.21,8.17,6.5],[-8.99,8.17,6.5],.115,gold);
  for(let i=0;i<4;i++){
    const spoke=r=>[-9.1,8.17+r*Math.sin(i*tau/4),6.5+r*Math.cos(i*tau/4)];
    bar(spoke(.08),spoke(.59),.05,red);
  }
  // Supply trunk feeds the working voltmeter. Leave the handle and its animation clear.
  box(1.72,5.68,-8.58,3.36,4.48,.29,iron);
  for(const x of [.38,.64,2.8,3.06]){
    pipe([x,3.4,-8.25],[x,7.44,-8.25],.087,x<1?gold:red);
    for(const y of [3.82,5.06,6.3,7.2])pipe([x,y,-8.25],[x,y+.108,-8.25],.13,ink);
  }
  for(let k=0;k<5;k++)box(1.7,5.16+k*.14,-8.37,1.58,.075,.22,dark);
  for(const z of [-9.26,10.35]){
    box(5.09,9.09,z,.26,11.42,.27,rail);
    for(let i=0;i<16;i++)box(5.24,3.84+i*.34,z,.07,.29,.28,i%2?gold:ink);
  }
  box(5.18,15.92,.58,.42,1.98,23.12,ink);
  for(const y of [15.02,16.78])box(5.43,y,.58,.08,.105,23.13,gold);
  for(const z of [-6.5,7.66])for(let i=0;i<3;i++)box(5.44,15.57+i*.28,z,.12,.13,4.8-i*.66,cream);
  // Sliding door runners and cross-bracing on the second hangar bay.
  for(let i=0;i<8;i++){
    const z=13.7+2*i;
    box(2.26,9.23,z,.19,11.36,1.91,i%2?iron:glass);
    box(2.11,9.23,z-.94,.18,11.36,.1,rail);
    for(const y of [4,7.4,11.44,14.61])box(2.04,y,z,.17,.13,2,ink);
    for(const y of [4.1,11.54])bar([2.07,y,z-.9],[2.07,y+2.94,z+.9],.069,rail);
  }
  for(const z of [14.3,25.7])pipe([1.98,3.55,z],[1.98,14.75,z],.085,gold);
  kit.finish();
  print(scene,root,'hangarBayRoundel',[1.89,9.45,20],[0,-Math.PI/2,0],9.1,3.64,(g,w,h)=>{
    g.scale(w/1000,h/400);
    g.fillStyle=ink;g.fillRect(0,0,1000,400);
    g.strokeStyle=gold;g.lineWidth=7;g.strokeRect(10,10,980,380);
    for(const side of [-1,1]){
      g.save();g.translate(500,200);g.scale(side,1);
      for(let i=0;i<4;i++){
        g.fillStyle=i===0?gold:cream;
        g.beginPath();g.moveTo(132,-87+i*47);g.lineTo(445-i*45,-87+i*47);
        g.lineTo(408-i*45,-52+i*47);g.lineTo(132,-52+i*47);g.fill();
      }
      g.restore();
    }
    for(const [r,c] of [[169,cream],[158,red]]){
      g.fillStyle=c;g.beginPath();g.arc(500,200,r,0,tau);g.fill();
    }
    g.fillStyle=cream;g.font='900 215px Arial';g.textAlign='center';g.fillText('02',500,274);
  },1024,512);
  for(const n of ['hangarLiftSign','hangarTitleSign','hangarRearServiceSign'])scene.getMeshByName(n)?.setEnabled(false);
  plaque(scene,root,'hangarDoorEnamel','АНГАР   •   01',[5.48,15.9,.58],Math.PI/2,7.9,1.55);
  plaque(scene,root,'hangarShopEnamel','МАСТЕРСКАЯ',[-34.56,8.12,10],Math.PI/2,6.62,1.19,red);
  plaque(scene,root,'hangarPowerEnamel','ПИТАНИЕ',[1.74,6.52,-8.28],0,1.87,.52,red);
  plaque(scene,root,'hangarLiftEnamel','ЛИФТ   ↑   E',[-9.2,7.25,6.5],Math.PI/2,2.59,.53);
}

export function dressCruiser(scene,base){
  if(scene.getEngine() instanceof BABYLON.NullEngine)return;
  hangar(scene,base.group);bridge(scene,base);
}

// A continuous sheet of laid teak with the lift cut out. Draw in ship metres,
// keeping all the caulking, brass inlays and screw heads in one texture.
function layDeck(scene,root){
  const B=BABYLON,x0=-23.72,x1=3.68,z0=-9.06,z1=12.62;
  const w=x1-x0,d=z1-z0,N=2048;
  const tex=new B.DynamicTexture('Signal deck marquetry',N,scene,true);
  const g=tex.getContext();
  g.setTransform(N/w,0,0,N/d,-x0*N/w,-z0*N/d);
  let seed=1938;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.fillStyle='#422f24';g.fillRect(x0,z0,w,d);
  for(let j=0;j<68;j++){
    const z=z0+j*d/68;
    for(let x=x0-rnd()*4;x<x1;){
      const size=2.7+2.6*rnd();
      g.fillStyle=['#92704e','#a0825b','#a5805d','#9f7d58','#a98862','#ae8d68'][Math.floor(rnd()*6)];
      g.fillRect(x,z,size-.019,d/68-.015);
      g.fillStyle='rgba(252,209,146,.49)';g.fillRect(x,z,size-.02,.012);
      for(let i=0;i<15;i++){
        g.fillStyle=i%2?'rgba(75,32,12,.13)':'rgba(255,215,154,.16)';
        g.fillRect(x+rnd()*.3*size,z+.285*rnd(),(.2+.48*rnd())*size,.008+.01*rnd());
      }
      g.fillStyle='#533d32';
      for(const pin of [.06,.24])g.fillRect(x+.065,z+pin,.027,.027);
      x+=size;
    }
  }
  g.strokeStyle='#3f3430';g.lineWidth=.19;g.strokeRect(x0+.1,z0+.1,w-.2,d-.2);
  g.strokeStyle='#e3ba74';g.lineWidth=.036;g.strokeRect(x0+.25,z0+.25,w-.5,d-.5);
  for(const z of [.03,2.99]){
    g.fillStyle='#67402d';g.fillRect(x0,z-.075,w,.15);
    g.fillStyle='#f9cc7c';g.fillRect(x0,z-.03,w,.06);
  }
  g.translate(-12.4,1.52);
  function circle(r,color){
    g.fillStyle=color;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
  }
  for(const [r,c] of [[2.87,ink],[2.78,gold],[2.68,ink],[2.31,cream],[2.24,'#225066']])circle(r,c);
  for(let i=0;i<72;i++){
    g.fillStyle=i%3?cream:gold;
    g.fillRect(2.36,-.022,i%3?.13:.26,.044);g.rotate(tau/72);
  }
  for(let i=0;i<16;i++){
    const r=i%2?1.15:i%4?1.65:2.24;
    for(const sign of [-1,1]){
      g.beginPath();g.moveTo(0,0);g.lineTo(.54,.235*sign);g.lineTo(-r,0);g.closePath();
      g.fillStyle=i===0?(sign<0?'#ea5129':'#a82f23'):sign<0?'#e7a149':cream;
      g.fill();
    }
    g.rotate(tau/16);
  }
  circle(.5,ink);circle(.38,gold);circle(.25,red);
  tex.update();tex.anisotropicFilteringLevel=8;
  const mat=new B.PBRMaterial('Oiled teak',scene);mat.albedoTexture=tex;
  mat.metallic=.04;mat.roughness=.86;mat.environmentIntensity=.68;
  // Reuse the actual top of the CSG-cut slab. This keeps both wells
  // intact and removes the second, nearly coplanar surface at long range.
  const slab=scene.getMeshByName('vagBuildZone_stairwell');
  const src=slab.getVerticesData('position'),faces=slab.getIndices();
  const positions=[],indices=[],uvs=[],normals=[],remaining=[];
  for(let i=0;i<faces.length;i+=3){
    const tri=[faces[i],faces[i+1],faces[i+2]];
    if(!tri.every(j=>Math.abs(src[j*3+1]+slab.position.y-21.73)<.001)){
      remaining.push(...tri);
      continue;
    }
    for(const j of tri){
      const x=src[j*3]+slab.position.x,z=src[j*3+2]+slab.position.z;
      positions.push(x,src[j*3+1]+slab.position.y,z);
      uvs.push((x-x0)/w,1-(z-z0)/d);
      normals.push(0,1,0);indices.push(indices.length);
    }
  }
  if(!indices.length){mat.dispose(true,true);return}
  tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  slab.setIndices(remaining);
  const planks=new B.Mesh('Signal deck teak',scene);
  Object.assign(new B.VertexData(),{positions,indices,uvs,normals}).applyToMesh(planks);
  planks.material=mat;planks.parent=root;planks.isPickable=false;
  planks.receiveShadows=true;planks.metadata={visualOnly:true};
}
function bridge(scene,base){
  const root=base.group;
  layDeck(scene,root);
  const door=new BABYLON.TransformNode('Gallery entrance',scene);
  door.parent=root;
  door.position.set(-21.8,0,-18.9);
  door.scaling.z=.36;
  const entrance=new BABYLON.TransformNode('Door jamb',scene);
  entrance.parent=door;entrance.position.x=22.54;
  const entry=fittings(scene,entrance,'Bridge doors');
  const kit=fittings(scene,root,'Signal gallery');
  {
  const {box,bar,pipe,hoop}=entry;
  // A deep, glazed double door in the rounded aft end of the pilothouse.
  box(-22.54,22.83,0,.32,2.28,2.88,ink);
  for(const side of [-1,1]){
    const z=.628*side;
    box(-22.32,22.84,z,.15,2.12,1.18,wood);
    for(const h of [22.25,23.28]){
      box(-22.22,h,z,.075,.79,.96,gold);
      box(-22.17,h,z,.052,.728,.89,h<23?'#693522':glass);
    }
    box(-22.12,23.28,z,.04,.74,.042,cream);
    box(-22.12,23.3,z,.04,.036,.89,cream);
    pipe([-22.08,22.51,side*.19],[-22.08,22.99,side*.19],.04,gold);
    pipe([-22.26,21.75,side*1.41],[-22.26,24.34,side*1.41],.095,cream);
    bar([-22.33,23.58,side*1.4],[-21.45,24.32,side*1.4],.044,iron);
    // Streamlined wall lamps and enamel lifebelts on curved cradles.
    const u=-22.36,v=side*1.78;
    pipe([u,23.12,v],[u,23.51,v],.132,amber);
    for(const h of [23.06,23.55])pipe([u,h,v],[u,h+.063,v],.19,ink);
    box(-22.99,22.6,side*3.48,.57,1.48,.18,iron);
    hoop(-22.62,22.78,side*3.48,1.03,.22,red);
    for(const k of [-1,1]){
      box(-22.61,22.78+k*.504,side*3.48,.235,.234,.21,cream);
      box(-22.61,22.78,side*3.48+k*.504,.235,.21,.234,cream);
    }
    for(let i=0;i<11;i++){
      const a=i*.126,b=a+.126;
      const at=(t,h,r)=>[-33.27+r*Math.cos(t),h,side*r*Math.sin(t)];
      for(const h of [22.05,22.49,22.92]){
        if(i>0)pipe(at(a,h,11.06),at(b,h,11.06),.039,h>22.8?gold:iron);
      }
      if(i>0)pipe(at(a,21.73,11.06),at(a,22.92,11.06),.047,iron);
      if(i<10&&(i>0||side===1))pipe(at(a,25.69,11.43),at(a,26.24,11.43),.034,cream);
      pipe(at(a,26.24,11.43),at(b,26.24,11.43),.038,gold);
    }
  }
  box(-21.99,24.42,0,1.63,.18,4.42,ink);
  box(-21.16,24.42,0,.09,.16,4.44,gold);
  box(-21.33,24.08,0,.12,.58,2.95,ink);
  plaque(scene,entrance,'Bridge enamel','БРОДЯГА',[-21.245,24.09,0],Math.PI/2,2.88,.54);
  entry.finish();
  }
  const {box,bar,pipe,hoop}=kit;
  // A rail runs around the open stern and along the raised outer bulwarks.
  for(const side of [-1,1]){
    const z=16.95*side;
    for(const y of [22.23,22.61,23.02])pipe([-20,y,z],[2,y,z],.05,y>23?gold:cream);
    for(let i=0;i<=11;i++)pipe([2-i*2,21.82,z],[2-i*2,23.02,z],.061,cream);
    for(const x of [-16,-5]){
      hoop(x,22.47,side*16.8,.93,.185,red,'z');
      for(const k of [-1,1]){
        box(x+k*.46,22.47,side*16.8,.19,.18,.2,cream);
        box(x,22.47+k*.46,side*16.8,.18,.19,.2,cream);
      }
    }
    // A matched pair of brass flagstaffs with belaying cleats and signal flags.
    const z0=side*11.95;
    pipe([3,23.31,z0],[3,28.76,z0],.062,cream);
    pipe([3,28.7,z0],[3,28.93,z0],.12,gold);
    pipe([3,27.56,z0-1.6],[3,27.56,z0+1.6],.047,ink);
    pipe([3,27.56,z0-side*1.48],[3,22.5,z0],.017,cream);
    pipe([3,28.43,z0],[-23,26.65,side*6.8],.023,ink);
    for(let i=0;i<9;i++){
      const t=(i+1)/11,x=3-26*t,z=z0+(side*6.8-z0)*t,y=28.43-1.78*t;
      const colors=[cream,red,'#264e80',gold];
      const index=(i+(side>0?1:0))%4;
      const c=colors[index];
      const edge=d=>[x+(d-.5)*.84,y-.0225,z+.13*Math.sin(d*5+i)];
      for(let j=0;j<6;j++){
        kit.cloth(edge(j/6),edge((j+1)/6),.915,j===2||j===3?colors[(index+1)%4]:c);
      }
    }
  }

  // A brass coaming and low corner studs around the existing lift.
  for(const z of [4.79,8.21])box(-8,21.773,z,4.15,.058,.15,gold);
  for(const x of [-10.15,-5.85])box(x,21.773,6.5,.15,.058,3.54,gold);
  for(const x of [-10.15,-5.85])for(const z of [4.79,8.21]){
    pipe([x,21.74,z],[x,22.21,z],.12,iron);
    pipe([x,22.19,z],[x,22.28,z],.15,gold);
  }
  kit.finish();
  base.exteriorReady?.then(()=>{
    if(scene.isDisposed)return;
    const windows=scene.getMeshByName('Pilothouse');
    if(!windows)return;
    const m=windows.material;
    m.metallic=.18;m.roughness=.3;
    m.emissiveColor.set(.022,.069,.092);
    // Cool reflected sky above the horizon, shaded chart room below it.
    const positions=windows.getVerticesData(BABYLON.VertexBuffer.PositionKind);
    const colors=[];
    for(let i=0;i<positions.length;i+=3){
      const h=positions[i+1];
      const band=h<26?(h-24.1)/1.62:h<31?(h-28.2)/2.05:(h-32.1)/1.9;
      const sky=Math.max(0,Math.min(1,band));
      colors.push(.23+.77*sky,.29+.71*sky,.44+.56*sky,1);
    }
    windows.setVerticesData(BABYLON.VertexBuffer.ColorKind,colors);
    m.albedoColor.set(.11,.31,.39);
    m.environmentIntensity=1.05;
  });
}

// S-511-4: a continuous after flight deck over a tall aircraft hall,
// with the island and uptakes on a separate outboard shelf.
export function addFlightGallery(scene,root){
  const k=fittings(scene,root,'Flight deck gallery');
  const {box,bar,pipe}=k;
  box(-20,20.86,-19,54,1.52,8.6,iron);
  box(-20,21.69,-19,53.87,.14,8.65,rail);
  box(-20,21.36,-23.32,53.7,.18,.12,cream);

  for(let x=-45;x<8;x+=4){
    bar([x,20.1,-22.85],[x,11.3,-17.35],.27,iron);
    bar([x,20.1,-17.35],[x,15.7,-20.1],.13,rail);
  }
  for(const s of [-1,1]){
    const z=12.51*s;
    // Leave the waist landings clear. Solid bulkheads alternate with
    // glazed clerestories and large openings in the aft handling space.
    for(let i=0;i<9;i++){
      const x=6.14+i*8;
      box(x,11.95,z,.62,17.2,.69,iron);
      for(const dx of [-1,1])bar([x,12.7,z],[x+dx*3.84,16.75,z],.18,rail);
      box(x+4,18.55,z,8,4.35,.61,iron);
      box(x+4,18.58,z+s*.32,7.35,1.32,.08,dark);
      for(let j=0;j<5;j++){
        box(x+1.16+j*1.42,18.655,z+s*.38,1.25,.82,.075,(j+i)%7===0?amber:rail);
        box(x+1.16+j*1.42,19.04,z+s*.43,1.32,.11,.08,cream);
      }
      if(i<3||i===6||i===7){
        box(x+4,9.82,z,8,13.2,.39,iron);
        for(let j=0;j<4;j++)box(x+j*2+1,11.3,z+s*.23,1.63,2.1,.11,glass);
        box(x+4,7.41,z+s*.21,8,.27,.15,red);
        box(x+4,14.61,z+s*.24,8,.095,.15,cream);
      }else{
        for(let j=0;j<3;j++)pipe([x,3.8+j*.4,z],[x+8,3.8+j*.4,z],.042,cream);
      }
    }
    box(78,11.8,z,.8,17,.75,iron);
    for(const y of [16.4,19.93,20.61])box(41.8,y,z,74,.19,1.28,y===19.93?cream:ink);
    box(44,21.27,s*14,79.8,1.08,.22,iron);
    box(44,21.55,s*14.14,79.61,.11,.08,gold);
    for(let x=6;x<83;x+=2){
      bar([x,20.67,s*13.9],[x,19.23,z],.08,rail);
      box(x,21.82,s*12.23,1.53,.042,.19,cream);
    }
    for(const e of [0,1])box(-20,21.85,s*(9.6+e*.39),47.7,.023,.16,cream);
  }
  // The aft overhang shades a recessed transom.
  box(77.39,11.77,0,.62,17.75,24.8,ink);
  for(let z=-10;z<=10;z+=2){
    box(77.8,12,z,.31,16.5,.34,rail);
    bar([78,16,z],[83.6,20.7,z],.16,iron);
    box(78,14,z+.85,.08,1.57,1.32,glass);
    box(78,9,z+.85,.08,2.7,1.42,iron);
  }
  for(let x=9;x<77;x+=6){
    box(x,16.5,0,.32,.54,24.85,ink);
    for(const z of [-6,6])box(x,16.12,z,.46,.18,4,amber);
  }
  k.finish();
}
