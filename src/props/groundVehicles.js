import {dressChannel} from './channel1938.js';
import {addGroundContact} from './groundCrew.js';
// Fictional ground equipment with a 1930s upright radiator, steel wings and separate wheels.
const iron='#3e4139', rubber='#292d28', brass='#b99050', alloy='#81867b', canvas='#a8946d';

function buildVehicle(parent,name,kind,color){
  const B=BABYLON,scene=parent.getScene();
  const root=new B.TransformNode(name,scene);
  root.parent=parent;
  const truck=kind==='tanker';
  let paint=scene.getMaterialByName('airfieldVehiclePaint');
  if(!paint){
    paint=new B.PBRMaterial('airfieldVehiclePaint',scene);
    paint.roughness=.84;
    paint.metallic=.10;
    paint.environmentIntensity=.76;
    paint.specularIntensity=.64;
  }
  let glass=scene.getMaterialByName('airfieldVehicleGlass');
  if(!glass){
    glass=new B.PBRMaterial('airfieldVehicleGlass',scene);
    glass.albedoColor=B.Color3.FromHexString('#466477').toLinearSpace();
    glass.roughness=.38;
    glass.metallic=.24;
  }
  const pieces=new Map();
  function slot(node,mesh,ink,x,y,z){
    const rgb=B.Color3.FromHexString(ink).toLinearSpace();
    const count=mesh.getTotalVertices(),values=new Float32Array(count*4);
    const positions=mesh.getVerticesData(B.VertexBuffer.PositionKind);
    const normals=mesh.getVerticesData(B.VertexBuffer.NormalKind);
    for(let i=0;i<count;i++){
      // The bonnet is exposed to sun and wash. The lower skirt retains darker paint.
      const wear=ink===color ? .90+.13*Math.max(0,normals[i*3+1])+.05*Math.cos(3.2*(positions[i*3+2]+z)) : 1;
      values[i*4]=rgb.r*wear;values[i*4+1]=rgb.g*wear;values[i*4+2]=rgb.b*wear;values[i*4+3]=1;
    }
    mesh.setVerticesData('color',values);mesh.position.set(x,y,z);
    if(!pieces.has(node))pieces.set(node,[]);
    pieces.get(node).push(mesh);
    return mesh;
  }
  const box=(ink,x,y,z,w,h,d,node=root)=>slot(node,B.MeshBuilder.CreateBox('vehicleFitting',{width:w,height:h,depth:d},scene),ink,x,y,z);
  const rod=(ink,points,r)=>slot(root,B.MeshBuilder.CreateTube('vehiclePipe',{
    path:points.map(p=>B.Vector3.FromArray(p)),radius:r,tessellation:8,cap:B.Mesh.CAP_ALL
  },scene),ink,0,0,0);
  const revolve=(ink,x,y,z,profile,node=root)=>slot(node,B.MeshBuilder.CreateLathe('vehicleCasting',{
    shape:profile.map(([r,t])=>new B.Vector3(r,t,0)),tessellation:18
  },scene),ink,x,y,z);
  function skin(ink,rows){
    const positions=[],indices=[],normals=[],uvs=[];
    const n=rows[0].length;
    rows.forEach((row,i)=>row.forEach((p,j)=>{
      positions.push(...p);
      uvs.push(j/n,i/(rows.length-1));
      if(i){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
        indices.push(a,b,a+n,b,b+n,a+n);
      }
    }));
    const last=(rows.length-1)*n;
    for(let i=1;i<n-1;i++)indices.push(0,i+1,i,last,last+i,last+i+1);
    B.VertexData.ComputeNormals(positions,indices,normals);
    // The positive test sample is the top of the first full section.
    if(normals[(n+3)*3+1]<0){
      for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
      B.VertexData.ComputeNormals(positions,indices,normals);
    }
    const mesh=new B.Mesh('vehiclePressedPanel',scene),data=new B.VertexData();
    Object.assign(data,{positions,indices,normals,uvs});data.applyToMesh(mesh);
    return slot(root,mesh,ink,0,0,0);
  }
  function bonnet(ink,sections){
    return skin(ink,sections.map(([z,w,base,hood])=>[
      [-w,base,z],[w,base,z],[w,hood-.16,z],[w*.64,hood,z],[-w*.64,hood,z],[-w,hood-.16,z]
    ]));
  }
  function windowPane(x,y,z,w,h,rot=0){
    const pane=B.MeshBuilder.CreateBox('vehicleGlazing',{width:w,height:h,depth:.033},scene);
    pane.parent=root;pane.material=glass;pane.position.set(x,y,z);pane.rotation.y=rot;
    pane.isPickable=false;pane.metadata={visualOnly:true};
  }
  function wing(side,x,axle,center,radius,width,extent){
    const zOffset=extent*.16;
    const strip=[];
    for(let i=0;i<=14;i++){
      const a=(-.16+i/14*1.32)*Math.PI;
      const y=center+Math.sin(a)*radius,z=axle+Math.cos(a)*extent+zOffset;
      strip.push([[side*(x-width),y-.025,z],[side*(x+width*.77),y-.039,z],[side*(x+width*.93),y-.1,z]]);
    }
    const ribbon=B.MeshBuilder.CreateRibbon('vehicleWing', {
      pathArray:strip.map(row=>row.map(v=>B.Vector3.FromArray(v))),
      sideOrientation:B.Mesh.DOUBLESIDE
    },scene);
    slot(root,ribbon,color,0,0,0);
    rod(iron,strip.map(row=>row.at(-1)),.022);
  }
  const wheels=[];
  for(const [axle,radius,width,track] of truck?[[1.68,.421,.24,.81],[-1.64,.512,.32,.86]]:[[.97,.339,.19,.47],[-.72,.622,.29,.66]]){
    box(iron,0,radius,axle,track*2,.11,.12);
    for(const side of [-1,1]){
      const wheel=new B.TransformNode(name+'Wheel'+wheels.length,scene);
      wheel.parent=root;wheel.position.set(side*track,radius,axle);
      const tire=revolve(rubber,0,0,0,[[0,-width/2],[radius*.84,-width/2],[radius*.96,-width*.47],
        [radius,-width*.26],[radius,width*.26],[radius*.96,width*.47],[radius*.84,width/2],[0,width/2]],wheel);
      tire.rotation.z=Math.PI/2;
      const hub=revolve(truck?color:alloy,side*width*.49,0,0,[[0,-.036],[radius*.49,-.036],[radius*.49,.027],[radius*.37,.049],[radius*.16,.070],[0,.071]],wheel);
      hub.rotation.z=-side*Math.PI/2;
      const cap=revolve(brass,side*(width*.51+.052),0,0,[[0,-.014],[radius*.13,-.014],[radius*.14,.007],[radius*.10,.037],[0,.037]],wheel);
      cap.rotation.z=-side*Math.PI/2;
      for(let k=0;k<14;k++){
        const a=k*Math.PI/7;
        const tread=box(iron,0,Math.sin(a)*(radius-.008),Math.cos(a)*(radius-.008),width*.70,truck?.055:.094,truck?.030:.048,wheel);
        tread.rotation.x=-a;
      }
      wheels.push({wheel,radius});
      if(truck||axle<0)wing(side,track,axle,radius,radius+.072,width*.88,radius+.13);
    }
  }
  box(iron,0,truck?.69:.49,truck?-.08:.0,truck?1.44:.73,truck?.28:.23,truck?4.52:2.63);
  if(truck){
    bonnet(color,[[.83,.56,.76,1.52],[1.60,.535,.73,1.48],[2.32,.42,.74,1.38],[2.37,.403,.80,1.35]]);
    bonnet(color,[[-.63,.80,.68,1.32],[.79,.80,.68,1.32]]);
    box(color,0,1.78,-.54,1.61,.99,.14);
    for(const side of [-1,1]){
      box(color,side*.746,1.42,.275,.146,1.03,.69);
      box(color,side*.748,2.08,.18,.09,.46,.10);
      box(color,side*.748,2.08,-.42,.09,.46,.10);
      windowPane(side*.774,1.94,-.13,.46,.35,Math.PI/2);
      const lamp=revolve(alloy,side*.755,1.13,2.12,[[0,-.075],[.07,-.075],[.13,0],[.125,.082],[0,.082]]);
      lamp.rotation.x=Math.PI/2;
      const lens=revolve('#d4b967',side*.755,1.13,2.206,[[0,0],[.109,0],[.103,.021],[0,.026]]);
      lens.rotation.x=Math.PI/2;
      box(iron,side*.77,.58,.12,.31,.081,.94);
    }
    for(const x of [-.35,.35])windowPane(x,1.96,.607,.64,.44);
    for(const x of [-.726,0,.726])box(color,x,1.96,.645,.043,.50,.067);
    box(color,0,1.687,.65,1.5,.09,.066);
    box(color,0,2.22,.649,1.5,.10,.092);
    bonnet(iron,[[-.73,.78,2.15,2.32],[.17,.84,2.16,2.44],[.70,.77,2.15,2.31]]);
    const tank=revolve('#80694a',0,1.37,-1.55,
      [[0,-1.31],[.43,-1.29],[.71,-1.09],[.74,-.91],[.74,.91],[.71,1.09],[.43,1.18],[0,1.21]]);
    tank.rotation.x=Math.PI/2;tank.scaling.set(1.13,1,.89);
    for(const z of [-2.39,-.89]){
      const band=revolve(iron,0,1.37,z,[[.745,-.065],[.753,-.046],[.753,.046],[.745,.065]]);
      band.rotation.x=Math.PI/2;band.scaling.set(1.13,1,.89);
    }
    const inlet=revolve(brass,0,2.028,-1.58,[[.16,0],[.16,.085],[.116,.13],[0,.13]]);
    inlet.rotation.y=.32;
    rod(rubber,[[.77,1.11,-.79],[.91,1.02,-.91],[.91,.927,-2.3],[.79,.78,-2.59],[.67,1.135,-2.52]],.038);
    box('#bca67a',.84,1.49,-1.65,.06,.22,.93);
    box(iron,0,.69,2.43,1.86,.151,.14);
  }else{
    bonnet(color,[[-.20,.395,.61,1.05],[.67,.385,.62,1.15],[1.59,.30,.66,1.07],[1.66,.275,.69,1.02]]);
    box(iron,0,.79,-.67,.72,.15,.92);
    box(canvas,0,1.04,-.79,.52,.12,.43);
    box(canvas,0,1.17,-.98,.49,.28,.10);
    rod(iron,[[0,.84,-.22],[0,1.32,-.10]],.038);
    const steering=B.MeshBuilder.CreateTorus('tractSteeringWheel',{diameter:.35,thickness:.035,tessellation:16},scene);
    slot(root,steering,rubber,0,1.33,-.11).rotation.x=.48;
    rod(iron,[[.20,.84,.96],[.20,1.56,.96],[.24,1.58,.92]],.050);
    box(iron,0,.42,-1.46,.27,.12,.51);
  }
  const nz=truck?2.374:1.676;
  const yh=truck?1.102:.846;
  // Pressed cooling slots follow the taper of the bonnet panels.
  for (const side of [-1,1]) {
    for(let i=0;i<5;i++){
      const z=(truck?1.02:.63)+.102*i;
      const x=side*(truck?.572-.003*i:.402-.008*i);
      const vent=box(iron,x,truck?.993:.824,z,.028,truck?.24:.14,.049);
      vent.rotation.x=-.13;
    }
    const latch=box(brass,side*(truck?.563:.396),truck?1.28:.949,truck?.93:.31,.052,.078,.118);
    latch.rotation.z=side*.13;
  }
  box(alloy,0,yh,nz,truck?.79:.55,truck?.48:.36,.049);
  for(let i=-5;i<=5;i++)box(iron,i*(truck?.065:.045),yh,nz+.030,.020,truck?.40:.28,.024);
  for(const [node,meshes] of pieces){
    const finished=B.Mesh.MergeMeshes(meshes,true,true);
    finished.name=node.name+'Geometry';finished.parent=node;finished.material=paint;
    finished.isPickable=false;finished.receiveShadows=true;finished.metadata={visualOnly:true};
  }
  dressChannel([[root,truck?'Quay tanker':'Orchard tractor',root.getChildMeshes(true)]]);
  addGroundContact(root,name,truck?2.85:1.95,truck?5.88:3.20);
  return {root,wheels};
}

export function buildFuelTruck(parent,name,color='#914e32'){
  return buildVehicle(parent,name,'tanker',color);
}

export function buildTowTractor(parent,name,color='#687450'){
  return buildVehicle(parent,name,'tractor',color);
}

export function setWheelTravel(vehicle,distance){
  for(const {wheel,radius} of vehicle.wheels)wheel.rotation.x=distance/radius;
}
