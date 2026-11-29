import { makeSolid } from '../collisions.js?v=mission1';

// Negative local X points out across the apron; local Z runs along the berth.
const BERTH_X=-56, QUAY_X=-39, LEG=90, DWELL=22;
const smooth=t=>t*t*(3-2*t);

export function paintTerminalConcrete(scene) {
  const B=BABYLON, side=512;
  const texture=new B.DynamicTexture('terminalJointedPaving',side,scene,true,B.Texture.TRILINEAR_SAMPLINGMODE);
  const ctx=texture.getContext();
  let seed=536;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const values=['#9b9587','#aaa291','#a49b8b','#a29b90'];
  ctx.fillStyle='#5e5c56';ctx.fillRect(0,0,side,side);
  for(let i=0;i<4;i++){
    const x=i%2*256,y=Math.floor(i/2)*256;
    ctx.fillStyle=values[i];ctx.fillRect(x+2,y+2,252,252);
    ctx.fillStyle='rgba(244,225,192,.27)';
    ctx.fillRect(x+2,y+2,252,2);ctx.fillRect(x+2,y+2,2,252);
  }
  for(let i=0;i<480;i++){
    const x=rand()*side,y=rand()*side,r=7+rand()*29;
    const ink=ctx.createRadialGradient(x,y,1,x,y,r);
    ink.addColorStop(0,i%3===0?'rgba(233,217,187,.09)':'rgba(65,66,60,.075)');
    ink.addColorStop(1,'rgba(145,139,121,0)');
    ctx.fillStyle=ink;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let i=0;i<9000;i++){
    const x=rand()*side,y=rand()*side;
    ctx.fillStyle=i%2?'rgba(231,222,199,.18)':'rgba(62,59,53,.14)';
    ctx.fillRect(x,y,1+rand()*2,1+rand()*2);
  }
  texture.anisotropicFilteringLevel=8;
  texture.update();
  return texture;
}

export function layPavingUV(mesh) {
  const B=BABYLON, positions=mesh.getVerticesData(B.VertexBuffer.PositionKind);
  const normals=mesh.getVerticesData(B.VertexBuffer.NormalKind),uvs=[];
  for(let i=0;i<positions.length;i+=3){
    const [x,y,z]=[positions[i],positions[i+1],positions[i+2]];
    const width=4.8,top=Math.abs(normals[i+1])>.5,slope=Math.abs(normals[i])>.5;
    uvs.push((slope?z+mesh.position.z:x+mesh.position.x)/width,(top?z+mesh.position.z:y)/width);
  }
  mesh.setVerticesData(B.VertexBuffer.UVKind,uvs);
}

export function buildFreightQuays(scene,fields,materials){
  const B=BABYLON;
  const dockMaterials=new Map(materials);
  dockMaterials.set('quayPaving', materials.get('concrete'));
  const masonry=new B.PBRMaterial('dockBrick',scene);
  masonry.albedoTexture=new B.Texture('./assets/textures/nomad/port-brick.webp',scene);
  masonry.albedoTexture.uScale=2;masonry.albedoTexture.vScale=2;
  masonry.roughness=.93;masonry.metallic=.03;
  dockMaterials.set('dockBrick',masonry);
  return fields.ports.map((port,index)=>{
    const root=new B.TransformNode(index?'eastFlourQuay':'westEngineeringQuay',scene);
    root.position.copyFrom(port);root.rotation.y=Math.atan2(fields.axis.x,fields.axis.z);
    const batches=new Map();
    const add=(mesh,ink,x,y,z)=>{
      mesh.position.set(x,y,z);
      if(!batches.has(ink))batches.set(ink,[]);
      batches.get(ink).push(mesh);return mesh;
    };
    const box=(ink,x,y,z,w,h,d)=>add(B.MeshBuilder.CreateBox('dockMember',{width:w,height:h,depth:d},scene),ink,x,y,z);
    const drum=(ink,x,y,z,dt,db,h)=>add(B.MeshBuilder.CreateCylinder('dockCasting',{height:h,diameterTop:dt,diameterBottom:db,tessellation:18},scene),ink,x,y,z);
    const beam=(ink,a,b,width)=>{
      const from=B.Vector3.FromArray(a),to=B.Vector3.FromArray(b),v=to.subtract(from);
      const m=box(ink,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,v.length(),width);
      m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,v.normalize(),new B.Quaternion());
    };
    // The access bridge meets the existing island-to-airfield pier at the runway edge.
    const approachEdge=index ? -12 : -24;
    box('apron',(approachEdge-29)*.5,-.5,-30,approachEdge+29,1,5);
    layPavingUV(box('quayPaving',QUAY_X,-.55,0,20,1.1,69));
    for(const z of [-32,-24,-16,-8,0,8,16,24,32]){
      beam('blue',[-48,-1,z],[-34,-6,z],.63);
      beam('blue',[-34,-6,z],[-30,-.8,z],.4);
      drum('blue',-47.5,.6,z,.64,.88,1.15);
    }
    for(const x of [-48.5,-31])box('blue',x,-1.2,0,.65,1.3,69);
    box('blue',-34,-6,0,.65,.75,65);
    // Paired capstans, approach lights and weathered piles of outgoing freight.
    for(const z of [-29,29]){
      drum('red',-46,1.1,z,1.5,1.85,2.1);
      drum('ivory',-46,2.24,z,1.68,1.68,.24);
      drum('blue',-31,2.8,z,.19,.34,5.6);
      drum('ochre',-31,5.88,z,.72,.82,.65);
    }
    for(let n=0;n<9;n++){
      const x=-36+(n%3)*2.15,z=-22+Math.floor(n/3)*2.75;
      if(index){
        for(let tier=0;tier<2+(n%2);tier++){
          const bag=B.MeshBuilder.CreateLathe('flourSack',{
            shape:[[.02,-.37],[.48,-.40],[.72,-.28],[.77,.07],[.64,.29],[.36,.38],[.02,.45]]
              .map(([r,y])=>new B.Vector3(r,y,0)),tessellation:12
          },scene);
          bag.scaling.set(1.05,.84,1.27);
          add(bag,tier%2?'windowFrame':'ochre',x+.12*Math.sin(n+tier),.36+tier*.59,z).rotation.y=(n-tier)*.70;
        }
      }else{
        const h=1.6+(n%2)*.65;
        box('ochre',x,h/2,z,1.9,h,2.4);
        for(const dz of [-.69,.69])box('blue',x,h+.04,z+dz,1.93,.12,.16);
      }
    }
    for(let z=-30;z<32;z+=4)box('ivory',-47.7,.035,z,.27,.06,2.2);
    if(index){
      for(const z of [10,16,22]){
        drum('ivory',-36,7,z,5.9,5.9,14);
        drum('ochre',-36,14.6,z,1.3,6.1,1.25);
        drum('blue',-36,2.6,z,6,6,.22);
      }
      box('ivory',-36,7.8,28,5,15.6,5.6);
      box('glass',-38.55,12.6,28,.2,2,3.8);
      box('blue',-36,15.2,18,2.35,1.4,22);
    }else{
      box('dockBrick',-35.5,3.5,17,9,7,27);
      for(const z of [7,13,19,25]){
        box('glass',-40.06,4.7,z,.18,2.3,4.8);
        const roof=box('red',-35.5,7.75,z,10,.46,6.35);roof.rotation.x=.24;
        box('glass',-35.5,7.55,z+2.83,9,.97,.22);
      }
      for(const z of [8,16,24]){
        box('blue',-41.25,.45,z,1.8,.9,4.4);
        box('ochre',-41.25,1.28,z,1.4,.75,3.8);
      }
    }
    // A cantilevered overhead crane spans the quay and the ship's centre-line.
    for(const z of [-2.2,2.2]){
      for(const x of [-44,-35])beam('blue',[x,0,z],[x,12,z],.53);
      beam('blue',[-44,.8,z],[-35,10.8,z],.28);
      beam('blue',[-57,11,z],[-32,11,z],.37);
      beam('blue',[-57,13,z],[-32,13,z],.34);
      for(let x=-57;x<-33;x+=4){
        beam('blue',[x,11,z],[x+2,13,z],.23);
        beam('blue',[x+2,13,z],[x+4,11,z],.23);
      }
    }
    for(const x of [-57,-50,-44,-35])beam('blue',[x,11,-2.2],[x,11,2.2],.34);
    box('ivory',-43,10,-3.45,2.8,2.4,2.15);
    box('glass',-44.44,10.35,-3.45,.16,1.2,1.75);
    for(const [ink,parts] of batches){
      const mesh=B.Mesh.MergeMeshes(parts,true,true);mesh.name=root.name+'_'+ink;mesh.material=dockMaterials.get(ink);
      mesh.parent=root;mesh.receiveShadows=true;mesh.isPickable=false;
      if(ink!=='glass')makeSolid(mesh);
    }
    const moving=(name,mesh,ink)=>{mesh.name=name;mesh.parent=root;mesh.material=materials.get(ink);mesh.isPickable=false;return mesh;};
    const trolley=moving('craneTrolley',B.MeshBuilder.CreateBox('trolley',{width:2.1,height:.75,depth:4.65},scene),'red');
    const cable=moving('hoistCable',B.MeshBuilder.CreateCylinder('wire',{diameter:.14,height:1,tessellation:6},scene),'blue');
    const sling=moving('freightSling',B.MeshBuilder.CreateBox('crate',{width:2.6,height:1.8,depth:2.2},scene),'ochre');
    const berth=port.add(fields.side.scale(BERTH_X));berth.y-=1.65;
    return {root,berth,trolley,cable,sling};
  });
}

export function updateFreightQuays(line,time){
  const {quays,ledger}=line,leg=Math.floor(time/LEG),local=time-leg*LEG,origin=leg%2;
  const previous=line.freightClock??-1;
  for(let n=Math.max(0,Math.floor(previous/LEG));n<=leg;n++){
    const east=Boolean(n%2);
    if(previous<n*LEG && n*LEG<=time)line.arrivalLots=ledger.shipCargo.lots;
    if(previous<n*LEG+8 && n*LEG+8<=time)ledger.unload(east,'shipCargo');
    if(previous<n*LEG+11 && n*LEG+11<=time)ledger.load(east,'shipCargo');
  }
  line.freightClock=time;
  const u=Math.max(0,(local-DWELL)/(LEG-DWELL)),s=smooth(u);
  const vessel=line.harbourShips[0],side=line.fields.side;
  BABYLON.Vector3.LerpToRef(quays[origin].berth,quays[1-origin].berth,s,vessel.position);
  // Turn outboard in the approach basin, then ease sideways against the quay.
  vessel.position.addInPlace(side.scale(-32*Math.sin(Math.PI*s)**2));
  const yaw=Math.atan2(line.fields.axis.z,-line.fields.axis.x);
  vessel.rotation.y=yaw+Math.PI*(leg+smooth(Math.max(0,Math.min(1,(s-.35)/.30))));
  for(const [i,q] of quays.entries()){
    const servicing=i===origin&&local<DWELL,unloading=local<10;
    const progress=unloading?Math.min(1,local/8):Math.min(1,Math.max(0,(local-11)/9));
    const from=unloading?BERTH_X:QUAY_X,to=unloading?QUAY_X:BERTH_X;
    const waitingAtBerth=i!==origin && local>LEG-8;
    let x=QUAY_X;
    if(servicing)x=from+(to-from)*smooth(progress);
    if(servicing && local>20)x=BERTH_X+(QUAY_X-BERTH_X)*smooth((local-20)/2);
    if(waitingAtBerth)x=QUAY_X+(BERTH_X-QUAY_X)*smooth((local-LEG+8)/8);
    const aboveDeck=2.7,travel=servicing?Math.sin(Math.PI*progress):0;
    let bottom=8;
    if(servicing)bottom=aboveDeck+6*travel;
    if(servicing && local>20)bottom=aboveDeck+(8-aboveDeck)*smooth((local-20)/2);
    if(waitingAtBerth)bottom=8-(8-aboveDeck)*smooth((local-LEG+8)/8);
    q.trolley.position.set(x,11.65,0);
    q.cable.position.set(x,(11.3+bottom)/2,0);q.cable.scaling.y=11.3-bottom;
    q.sling.position.set(x,bottom-.8,0);
    q.sling.setEnabled(servicing && progress>0 && progress<1 && (unloading?line.arrivalLots:ledger.shipCargo.lots)>0);
  }
}
