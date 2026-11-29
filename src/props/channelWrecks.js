import { createLoftedHull } from './flightDeckCruiser.js';
import { makeSolid } from '../collisions.js?v=mission1';
import { cliffMaterial, fractureGeometry } from './railViaduct.js';
import { applyServiceFinish } from './serviceFinish.js';

function buildWreck(scene,name,materials,stern=false){
  const B=BABYLON;
  const root=new B.TransformNode(name,scene);
  const stations=[
    [-24,.27,4.7,-4.2],[-21,2.75,4.2,-5.2],[-15,5.35,3.8,-5.65],[-8,6.15,3.65,-5.9],
    [-3,6.27,3.62,-5.9],[2,6.20,3.55,-5.76],[7,6.18,3.37,-5.55],[13,5.96,3.15,-5.45],
  ].map(([x,w,top,bottom])=>({x,halfBeamTop:w,halfBeamMid:w*.91,halfBeamKeel:w*.37,yTop:top,yMid:-.2,yKeel:bottom}));
  if(stern){
    stations.splice(1,1);
    stations[0].halfBeamTop=2.9;
    stations[0].halfBeamMid=3.4;
    stations[0].halfBeamKeel=1.25;
  }
  createLoftedHull(scene,name+'Hull',stations,materials,root,null,{
    decorate:false,bowRake:stern?.42:2.25,solid:true,brokenStern:true,deckHatch:{min:-8,max:13,halfWidth:4.85},
  });
  const ribs=[];
  for(const [i,x] of [-5.8,-.9,4.3,8.5,12.1].entries()){
    const tear=.28*Math.sin(i*1.43);
    const points=[[x+.55,3.74+tear,-5.45],[x,1.9,-5.52],[x-.09,-.38,-4.52],[x,-4.1,-2.18],[x,-4.7,0],
      [x,-4.1,2.18],[x-.11,-.38,4.52],[x,1.9,5.52],[x+.35,3.72-tear,5.45]];
    ribs.push(B.MeshBuilder.CreateTube(name+'Frame',{path:points.map(p=>B.Vector3.FromArray(p)),radius:.17,tessellation:6},scene));
  }
  for(const side of [-1,1]){
    ribs.push(B.MeshBuilder.CreateTube(name+'Stringer',{path:[[-10,2.71,side*5.57],[2,2.8,side*5.48],[12.8,2.43,side*5.31],[14.9,2.15,side*5.09]]
      .map(p=>B.Vector3.FromArray(p)),radius:.15,tessellation:6},scene));
  }
  const ribsteel=B.Mesh.MergeMeshes(ribs,true,true);
  ribsteel.name=name+'ExposedFrames';ribsteel.parent=root;ribsteel.material=materials.frame;ribsteel.receiveShadows=true;
  makeSolid(ribsteel);
  // Torn plating folds out at the fractured end and exposes the framing.
  for(const sign of [-1,1]){
    const plate=new B.Mesh(name+'TornPlating'+sign,scene),data=new B.VertexData();
    data.positions=[10.4,3.12,sign*5.98,14.6,3.54,sign*6.43,17.1,.82,sign*7.5,14.8,-.55,sign*6.93,11.3,-.75,sign*5.38];
    data.indices=[0,1,2,0,2,3,0,3,4];data.normals=[];data.uvs=[0,1,1,1,1,0,.6,0,0,0];
    B.VertexData.ComputeNormals(data.positions,data.indices,data.normals);data.applyToMesh(plate);
    plate.parent=root;plate.material=materials.hull;plate.receiveShadows=true;
    makeSolid(plate);
  }
  return root;
}

export function placeChannelWrecks(world){
  const B=BABYLON,{scene,channel}=world;
  const weathering=new B.Texture('./assets/textures/nomad/weathered-iron-v2.jpg',scene);
  weathering.anisotropicFilteringLevel=8;
  const paint=(name,color)=>{
    const material=new B.PBRMaterial(name,scene);
    material.albedoColor=B.Color3.FromHexString(color).toLinearSpace();material.albedoTexture=weathering;
    material.roughness=.91;material.metallic=.11;material.backFaceCulling=false;
    return material;
  };
  const hull=paint('channelWreckIron','#91a6b5'),crimson=paint('channelWreckOxide','#b96d48'),deckSteel=paint('channelWreckDeck','#858375');
  for(const material of [hull,crimson]) {
    applyServiceFinish(material,{panels:[4.35,1.35],repair:[-.3,2.1,3.8],patchSize:[3.7,1.4],tile:1,wear:1.21});
  }
  const frame=paint('channelWreckFrame','#b7815d');
  frame.albedoTexture=null;frame.emissiveColor.set(.025,.012,.006);
  const materials={hull,crimson,white:deckSteel,deckSteel,frame};
  const grounded=[];
  for(const [i,{name,x,z,turn,roll}] of [
    {name:'Бичи-Хед',x:61,z:23,turn:.65,roll:.21},
    {name:'Этрета',x:95,z:-6,turn:-.41,roll:-.16},
  ].entries()){
    const ledge=channel.headlands.find(shore=>shore.name===name);
    const root=buildWreck(scene,'channelGroundedWreck'+i,materials,i===1);
    root.parent=ledge.group;
    root.position.set(x,ledge.generated.getHeight(x,z)+1.65,z);
    root.rotation.set(roll,turn,-.105);
    root.scaling.setAll(i===1?1.46:1.30);
    grounded.push(root);
  }
  const drifting=[];
  for(const [i,[point,height,scale,turn]] of [
    [[-.40,50.33],62,1.26,.31], [[.49,50.46],122,.93,2.3], [[1.04,50.56],45,.68,4.90],
  ].entries()){
    const [x,z]=channel.toWorld(point);
    const root=buildWreck(scene,'channelDriftingWreck'+i,materials,i!==0);
    const lodged=new B.Mesh(root.name+'LodgedRock',scene),data=new B.VertexData();
    const rim=Array.from({length:18},(_,j)=>{
      const angle=j/18*Math.PI*2,k=1+.17*Math.sin(angle*5+i);
      return [8.5*k*Math.cos(angle),.7*Math.cos(angle*3),4.9*k*Math.sin(angle)];
    });
    Object.assign(data,fractureGeometry(551+i,8.5,7.3,rim,true));
    const crown=data.positions.length/3;
    data.positions.push(.5,2.1,0);data.colors.push(.64,.58,.54,1);data.uvs.push(.50,.35);
    for(let j=0;j<rim.length;j++)data.indices.push(crown,j+1,j);
    B.VertexData.ComputeNormals(data.positions,data.indices,data.normals);
    data.applyToMesh(lodged);
    lodged.parent=root;lodged.position.set(6,-3.68,-3.55);
    lodged.material=cliffMaterial(scene,true);makeSolid(lodged);
    const baseRot=[.23+1.07*(i===1),turn,-.16+.17*i];
    root.rotation.set(...baseRot);root.position.set(x,height,z);root.scaling.setAll(scale);
    world.floatingOrbiters.push({node:root,basePos:root.position.clone(),baseRot,orbitRx:12+5*i,orbitRz:16+3*i,
      orbitSpeed:.027+i*.014,bobAmp:2.1+i*.6,bobSpeed:.22,spinSpeed:.011+.006*i,phase:.85+i*1.52});
    drifting.push(root);
  }
  return {grounded,drifting};
}
