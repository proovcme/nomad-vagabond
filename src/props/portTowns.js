import {portTerminal} from './streamline.js';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';
import {makeSolid} from '../collisions.js?v=mission1';
import {applyIllustrativeLighting} from './illustrativeLighting.js';
import {portTerrain} from '../content/portTerrain.js';

// Blender's top ring is an ellipse at y=0. Register each radial section to
// the seeded grass edge, fading the displacement towards the hanging keel.
export function registerCliffVertices(pos,geometry,[rx,rz]) {
  const {depth,segments,top}=geometry;
  const edge=top.positions.length-segments*3;
  for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2];
    const t=(Math.atan2(z/rz,x/rx)/(2*Math.PI)+1)*segments;
    const a=Math.floor(t),u=t-a;
    const scale=Math.max(0,1+y/depth);
    const reach=scale*Math.min(1,Math.hypot(x/rx,z/rz)*2);
    for(let j=0;j<2;j++){
      const index=(a+j)%segments,angle=index*2*Math.PI/segments;
      const k=edge+3*index,weight=(j?u:1-u)*reach;
      pos[i]+=weight*(top.positions[k]-rx*Math.cos(angle));
      pos[i+1]+=weight*top.positions[k+1];
      pos[i+2]+=weight*(top.positions[k+2]-rz*Math.sin(angle));
    }
  }
}

function fitCliffs(mesh,geometry,modelRadii) {
  const B=BABYLON;
  const pos=mesh.getVerticesData('position');
  registerCliffVertices(pos,geometry,modelRadii);
  const normals=new Float32Array(pos.length);
  B.VertexData.ComputeNormals(pos,mesh.getIndices(),normals,{useRightHandedSystem:true});
  mesh.setVerticesData('position',pos,false,3);
  mesh.setVerticesData('normal',normals,false,3);
  mesh.refreshBoundingInfo();
}

// UV0 stores horizontal offsets from a tree's trunk in metres. Only
// sample height at the trunk so a steep bank cannot stretch the canopy.
function plantGroves(mesh,island){
  const pos=mesh.getVerticesData('position'),uv=mesh.getVerticesData('uv');
  const heights=new Map();
  const onLand=new Uint8Array(pos.length/3);
  for(let i=0;i<onLand.length;i++){
    const x=Math.round((pos[i*3]-uv[i*2])*100)/100;
    const z=Math.round((pos[i*3+2]-uv[i*2+1])*100)/100;
    const key=x+','+z;
    if(!heights.has(key))heights.set(key,island.generated.contains(x,z,.025)
      ? island.getTopHeightLocal(x,z) : null);
    const y=heights.get(key);
    if(y===null)continue;
    pos[i*3+1]+=y;
    onLand[i]=1;
  }
  const indices=mesh.getIndices(),kept=[];
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    if(onLand[a]&&onLand[b]&&onLand[c])kept.push(a,b,c);
  }
  mesh.setVerticesData('position',pos,false,3);
  mesh.setIndices(kept);
  mesh.refreshBoundingInfo();
}

export function terraceLevel(island,x,y,z,x0,x1,z0,z1){
  let highest=-Infinity;
  for(let i=0;i<=6;i++)for(let j=0;j<=4;j++){
    const u=x+x0+(x1-x0)*i/6;
    const v=z+z0+(z1-z0)*j/4;
    highest=Math.max(highest,island.getTopHeightLocal(u,v));
  }
  if(highest < -20)throw Error('Block outside island at '+x+', '+z);
  return highest+y;
}

async function townKit(name,scene){
  const path='./assets/models/'+name+'.glb',loader=BABYLON.SceneLoader;
  if(typeof DecompressionStream==='function'){
    let url;
    try{
      const data=await fetch(path+'.gz',{priority:'high'});
      if(!data.ok)throw Error(data.status);
      const packed=await data.blob();
      const model=data.headers.get('Content-Encoding')==='gzip'?packed:
        await new Response(packed.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
      url=URL.createObjectURL(model);
      return await loader.LoadAssetContainerAsync('',url,scene,null,'.glb');
    }catch(error){
      if(scene.isDisposed)throw error;
      console.warn('Using uncompressed port',name,error);
    }finally{if(url)URL.revokeObjectURL(url)}
  }
  return loader.LoadAssetContainerAsync('./assets/models/',name+'.glb',scene);
}

export async function installPortTown(island,name,shadow){
  const scene=island.scene;
  if(!scene.metadata?.posterPorts || scene.getEngine() instanceof BABYLON.NullEngine)return;
  let kit;
  try {
    kit=await townKit(name,scene);
    if(scene.isDisposed||island.group.isDisposed()){kit.dispose();return;}
    const root=kit.meshes.find(m=>!m.parent);
    const blocks=new Map(kit.meshes.filter(m=>m.getTotalVertices()).map(m=>[m.name,m]));
    const cliff=blocks.get('Strata');
    if(!root||!cliff||!blocks.has(name==='dover'?'Castle Hill':'Haute Ville'))throw Error('Incomplete town');
    fitCliffs(cliff,island.generated.geometry,portTerrain[name].coastModelRadii);
    const heights=new Map();
    for(const [key,mesh] of blocks){
      if(key.endsWith(' proxy')){
        const {minimum:a,maximum:b}=mesh.getBoundingInfo().boundingBox;
        const {x,y,z}=mesh.position;
        heights.set(key.slice(0,-6),terraceLevel(island,x,y,z,a.x,b.x,a.z,b.z));
      }
    }
    for(const [key,mesh] of blocks){
      const proxy=key.endsWith(' proxy');
      if(key==='Promenade Gardens'){
        plantGroves(mesh,island);
      }else if(mesh!==cliff){
        const level=heights.get(proxy?key.slice(0,-6):key);
        if(!Number.isFinite(level))throw Error('Missing terrace for '+key);
        mesh.position.y=level;
      }
      mesh.name=name+' · '+key;
      mesh.isVisible=!proxy;
      mesh.receiveShadows=!proxy;
      mesh.isPickable=proxy||mesh===cliff;
      mesh.metadata={portTown:name,visualOnly:!mesh.isPickable};
      makeSolid(mesh,mesh.isPickable);
      if(!proxy){
        // UV.x on town blocks is the engraved-surface mask. Garden UVs
        // instead carry tree offsets, and must stay out of this attribute.
        if(mesh!==cliff && key!=='Promenade Gardens'){
          const mask=mesh.getVerticesData('uv');
          if(mask)mesh.setVerticesData('nomadMasonry',mask.filter((_,i)=>!(i%2)),false,1);
        }
        const enamel=mesh.material;
        enamel.backFaceCulling=false;
        enamel.environmentIntensity=.68;
        enamel.specularIntensity=.1;
        applyIllustrativeLighting(enamel,.70,island.group);
      }
    }
    root.name=name+' town';
    kit.addAllToScene();
    root.parent=island.group;
    const terminal=blocks.get(name==='dover'?'Harbour Road':'Quai Gambetta');
    if(terminal)portTerminal(scene,terminal,name==='dover',shadow);
    for(const mesh of blocks.values())if(mesh.isVisible)shadow?.addShadowCaster(mesh,false);
    // Keep the walkable top and the old coast until the complete model is ready.
    for(const old of [island.generated.rock,island.lowerRocks]){
      old.isVisible=false;
      makeSolid(old,false);
      shadow?.removeShadowCaster(old,false);
    }
    island.portTown=root;
    island.readyPromise.then(()=>paintLanes(island,name==='dover'));
    if(scene.metadata.posterPeople) promenade(scene,blocks,name==='dover');
    return root;
  }catch(error){
    kit?.dispose();
    console.warn('Using generated port for '+name,error);
  }
}

// The paths are painted in the original terrain UVs. They follow all hills
// without coplanar road meshes, and stop short of the river and runway.
function paintLanes(island,dover){
  const {terrain,geometry}=island.generated;
  const texture=terrain.material?.albedoTexture;
  if(!texture?.getContext||island.scene.isDisposed)return;
  const ctx=texture.getContext(),size=texture.getSize().width;
  ctx.save();
  ctx.setTransform(size/(geometry.radiusX*2.4),0,0,size/(geometry.radiusZ*2.4),size/2,size/2);
  if(dover){
    // Grass survives outside the paved works yard.
    const lawn=ctx.createRadialGradient(0,0,29,0,0,geometry.radiusX*.72);
    lawn.addColorStop(0,'#85614100');lawn.addColorStop(.52,'#818033da');lawn.addColorStop(.9,'#667838f0');lawn.addColorStop(1,'#b3a052eb');
    const {radiusX,radiusZ}=geometry;
    ctx.fillStyle=lawn;ctx.fillRect(-radiusX*1.2,-radiusZ*1.2,radiusX*2.4,radiusZ*2.4);
  }
  const streets=dover?[
    [[-24,-9],[-30,-14],[-30,-21],[-43,-22],[-47,-19]],
    [[-28,-22],[-29,24],[-32,34],[-31,39],[-17,43],[-10,36],[-8,26]],
    [[-29,3],[-80,3],[-85,10],[-82,28],[-70,44],[-52,46],[-30,39]],
    [[-80,3],[-110,-8],[-140,-14],[-165,-22]],
    [[-31,-21],[-9,-21],[4,-33],[22,-33],[34,-29],[40,-18],[40,21],[31,32],[17,32],[3,29],[-8,26]],
    [[38,21],[53,25],[69,22],[82,9],[82,-16],[70,-19],[40,-18]],
    [[82,9],[94,5],[98,-5],[92,-13],[82,-16]],
  ]:[
    [[-41,2],[-39,-13],[-43,-30],[-48,-35]],
    [[-38,19],[-42,30],[-46,44],[-69,46],[-81,29],[-82,-7],[-78,-25],[-70,-34]],
    [[-43,30],[-30,30],[-9,31],[3,38],[1,55],[-4,62]],
    [[-39,39],[-36,55],[-37,66],[-30,71]],
    [[28,-12],[38,-1],[38,16],[36,25],[43,45],[55,48],[76,37],[82,24],[79,6],[66,-5],[38,-1]],
    [[79,6],[93,2],[103,-22],[131,-27],[155,-21]],
    [[82,24],[95,30],[111,38]],
    [[-36,-12],[-49,-47],[-51,-58],[-33,-60],[-13,-52],[-5,-33]],
  ];
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const path of streets){
    ctx.beginPath();path.forEach(([x,z])=>ctx.lineTo(x,z));
    for(const [w,col] of [[4.8,'#685135aa'],[4,'#e1bd80'],[2.7,'#ad845c']]){
      ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke();
    }
  }
  for(const block of island.portTown.getChildMeshes()){
    if(!block.name.endsWith(' proxy'))continue;
    const {minimum:a,maximum:b}=block.getBoundingInfo().boundingBox;
    ctx.fillStyle='#37282144';
    ctx.fillRect(block.position.x+a.x+1.6,block.position.z+a.z+1,b.x-a.x,b.z-a.z);
  }
  ctx.restore();texture.update(false);
}

// Parent the walkers to the quay, so they bob with the island and stay on
// the paved strip between the stalls and the railing.
function promenade(scene,blocks,dover){
  const B=BABYLON;
  const quay=blocks.get(dover?'Admiralty Pier':'Marée');
  if(!quay)return;
  const group=new B.TransformNode(quay.name+' walkers',scene);
  group.parent=quay;
  group.rotation.y=dover?-.025:.16;
  const walkers=['traveller','porter','dispatch','mechanic'].map((role,i)=>
    buildGroundCrew(group,quay.name+' walker '+i,i,role));
  const radius=.56,length=16+Math.PI*radius;
  let time=0;
  const observer=scene.onBeforeRenderObservable.add(()=>{
    if(!scene.activeCamera)return;
    const near=B.Vector3.DistanceSquared(scene.activeCamera.globalPosition,quay.getAbsolutePosition())<135**2;
    if(group.isEnabled(false)!==near)group.setEnabled(near);
    if(!near)return;
    time+=Math.min(.055,scene.getEngine().getDeltaTime()/1000);
    walkers.forEach((person,i)=>{
      const travel=time*.94+i*length*.5;
      const t=travel%(2*length),u=t%length,side=t<length?1:-1;
      const turn=Math.max(0,u-16)/radius;
      person.root.position.set(side*(u<16?u-8:8+radius*Math.sin(turn)),0,2.52+side*radius*Math.cos(turn));
      person.root.rotation.y=side*Math.PI/2+turn;
      poseGroundCrew(person,time,1,false,{travel});
    });
  });
  group.onDisposeObservable.addOnce(()=>scene.onBeforeRenderObservable.remove(observer));
}

export function portCamera(world,camera,shot) {
  const B=BABYLON;
  const dover=world.industrialIsland.group, boulogne=world.forestIsland.group;
  const views=[
    [dover,[162,62,132],[140,50,112],[4,-4,0],.89],
    [dover,[104,21,59],[82,16,57],[56,9,0],.78],
    [dover,[-121,41,46],[-101,37,52],[-57,18,8],.91],
    [boulogne,[-169,47,125],[-135,56,158],[-9,-11,0],.90],
    [boulogne,[-115,33,84],[-75,32,89],[-58,12,7],.87],
    [boulogne,[-26,15,92],[-13,10,84],[-18,9,59],.81],
  ].filter(([node])=>shot==='arch_ports'||node===(shot==='arch_dover_port'?dover:boulogne));
  let time=0;
  return dt=>{
    time=(time+dt)%(views.length*4);
    const [node,start,end,target,fov]=views[Math.floor(time/4)];
    const frame=node.computeWorldMatrix(true);
    const eye=B.Vector3.Lerp(B.Vector3.FromArray(start),B.Vector3.FromArray(end),time%4/4);
    camera.position.copyFrom(B.Vector3.TransformCoordinates(eye,frame));
    camera.setTarget(B.Vector3.TransformCoordinates(B.Vector3.FromArray(target),frame));
    camera.fov=fov;
  };
}
