import {makeSolid} from '../collisions.js?v=mission1';
import {applyServiceFinish} from './serviceFinish.js';

function airframe(scene,name,palette){
  const B=BABYLON,root=new B.TransformNode(name,scene),parts=new Map();
  const materials=Object.fromEntries(Object.entries(palette).map(([key,hex])=>{
    let mat=scene.getMaterialByName('experimental_'+key);
    if(!mat){
      mat=new B.PBRMaterial('experimental_'+key,scene);
      mat.albedoColor=B.Color3.FromHexString(hex).toLinearSpace();
      mat.roughness=key==='gaugeGlass'?.36:key==='bareDuralumin'?.62:.79;
      mat.metallic=key==='bareDuralumin'?.30:.06;
      if (key==='bareDuralumin') applyServiceFinish(mat,{
        kind:'plane',panels:[2.67,2.14],repair:[2.8,-.58,1.95],patchSize:[3.9,1.55],tile:3,metal:.47,
      });
      if (key==='blueEnamel') applyServiceFinish(mat,{
        kind:'plane',panels:[1.26,.93],repair:[.44,-.04,.32],patchSize:[.76,.48],tile:0,wear:.88,
      });
      if(key==='oceanIvory'||key==='oceanBlue')applyServiceFinish(mat,{
        kind:'plane',panels:[2.8,1.6],repair:[2.8,-.58,1.95],patchSize:[3.9,1.55],tile:0,wear:.58,
      });
      if (key==='yellowFabric') applyServiceFinish(mat,{
        kind:'cloth',panels:[1.51,1.3],repair:[.38,-.18,1.48],patchSize:[.58,.47],tile:2,wear:.41,
      });
    }
    return [key,mat];
  }));
  function part(mesh,tone,x=0,y=0,z=0){
    mesh.position.set(x,y,z);
    if(!parts.has(tone))parts.set(tone,[]);
    parts.get(tone).push(mesh);return mesh;
  }
  function shell(tone,rings,x=0,y=0,z=0){
    const n=rings[0].length,positions=rings.flatMap(r=>r.flat()),indices=[],normals=[],uvs=[];
    for(let i=0;i<rings.length;i++)for(let j=0;j<n;j++){
      uvs.push(i/(rings.length-1),j/n);
      if(i===0)continue;
      const p=i*n+j,q=i*n+(j+1)%n;
      indices.push(p,q,p-n,q,q-n,p-n);
    }
    for(let j=1;j<n-1;j++)indices.push(0,j,j+1,positions.length/3-n,positions.length/3-n+j+1,positions.length/3-n+j);
    B.VertexData.ComputeNormals(positions,indices,normals);
    const ri=Math.floor(rings.length/2),outward=B.Vector3.FromArray(rings[ri][0]).subtract(B.Vector3.Center(B.Vector3.FromArray(rings[ri][0]),B.Vector3.FromArray(rings[ri][Math.floor(n/2)])));
    if(B.Vector3.Dot(outward,B.Vector3.FromArray(normals,ri*n*3))<0){
      for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
      B.VertexData.ComputeNormals(positions,indices,normals);
    }
    const m=new B.Mesh('formedAirframeSkin',scene),data=new B.VertexData();
    Object.assign(data,{positions,indices,normals,uvs});data.applyToMesh(m);
    return part(m,tone,x,y,z);
  }
  function body(tone,sections,x=0,y=0,z=0,exponent=1){
    return shell(tone,sections.map(([at,w,h,dy=0])=>Array.from({length:32},(_,j)=>{
      const a=j*Math.PI/16;
      const shape=f=>Math.sign(f)*Math.abs(f)**exponent;
      return [w*shape(Math.cos(a)),dy+h*shape(Math.sin(a)),at];
    })),x,y,z);
  }
  function wing(tone,span,chord,sweep,x,y,z){
    const profile=[[.0,0],[.105,.065],[.33,.091],[.68,.056],[.95,.018],[1,0],[.78,-.022],[.38,-.038],[.12,-.028]];
    const wings=[[-1,.04],[-.97,.28],[-.87,.63],[-.60,.81],[-.18,1],[.18,1],[.60,.81],[.87,.63],[.97,.28],[1,.04]];
    return shell(tone,wings.map(([s,w])=>profile.map(([c,h])=>[s*span/2,h*chord*w+Math.abs(s)*span*.021,(c-.27)*chord*w+sweep*Math.abs(s)])),x,y,z);
  }
  function rod(tone,a,b,radius){
    return part(B.MeshBuilder.CreateTube('airframeTubing',{path:[a,b].map(v=>B.Vector3.FromArray(v)),radius,tessellation:8,cap:B.Mesh.CAP_ALL},scene),tone);
  }
  function box(tone,x,y,z,w,h,d){return part(B.MeshBuilder.CreateBox('airframeTrim',{width:w,height:h,depth:d},scene),tone,x,y,z);}
  function round(tone,x,y,z,diameter,height,axis){
    const m=part(B.MeshBuilder.CreateCylinder('airframeRound',{diameter,height,tessellation:20},scene),tone,x,y,z);
    if(axis==='x')m.rotation.z=Math.PI/2;
    if(axis==='z')m.rotation.x=Math.PI/2;
    return m;
  }
  function finish(parent,solid=[]){
    for(const [tone,meshes] of parts){
      const mesh=B.Mesh.MergeMeshes(meshes,true,true);mesh.name=parent.name+'_'+tone;
      mesh.parent=parent;mesh.material=materials[tone];mesh.isPickable=false;mesh.receiveShadows=true;
      if(solid.includes(tone))makeSolid(mesh);
    }
    parts.clear();
  }
  return {root,body,wing,rod,box,round,shell,finish};
}
const palette={bareDuralumin:'#aeb9bb',blueEnamel:'#17426e',yellowFabric:'#e9b644',rubber:'#343139',
  gaugeGlass:'#284751',warmTrim:'#d6a254',oxide:'#914634',matteCanvas:'#e5d2a5'};

function hub(B,root,name,x,y,z){
  const pivot=new B.TransformNode(name,root.getScene());
  pivot.parent=root;pivot.position.set(x,y,z);return pivot;
}

function airScrew(model,name,positions,r){
  const B=BABYLON;
  const pivots=positions.map(([x,y,z])=>hub(B,model.root,name,x,y,z));
  model.round('warmTrim',0,0,.025,r*.24,.23,'z');
  for(const sign of [-1,1]){
    // Each dark propeller has a swept shoulder and a small yellow tip.
    model.shell('rubber',[[.12,.09],[.30,.15],[.57,.13],[.80,.106],[.93,.061],[1,.019]].map(([length,chord])=>{
      const y=length*r*sign,x=-length*length*.10*r*sign;
      return [[x-chord*r,y,.034],[x+.06*r,y,.09],[x+chord*r,y,.02],[x+.06*r,y,-.047]];
    }));
    model.box('yellowFabric',-.090*r*sign,.937*r*sign,.035,.110*r,.035*r,.13);
  }
  model.finish(pivots[0]);
  for(const mesh of pivots[0].getChildMeshes())for(const pivot of pivots.slice(1)){
    const instance=mesh.createInstance(mesh.name+'Copy');instance.parent=pivot;instance.isPickable=false;
  }
  return pivots;
}

function buildAutogiro(scene){
  const model=airframe(scene,'pcaCourier',palette);
  const {root,body,wing,rod,box,round,shell,finish}=model,B=BABYLON;
  body('blueEnamel',[[-3.55,.17,.24],[-3.43,.57,.58],[-2.83,.63,.64],[-1.48,.59,.62],[-.36,.47,.53],
    [1.25,.34,.38,-.03],[2.72,.18,.26,.05],[3.9,.04,.085,.13]],0,0,0,.91);
  body('rubber',[[-3.78,.10,.11],[-3.68,.53,.53],[-3.54,.57,.57],[-3.45,.58,.58]]);
  for(let j=0;j<9;j++){
    const a=j*Math.PI*2/9;
    rod('bareDuralumin',[.21*Math.cos(a),.21*Math.sin(a),-3.72],[.47*Math.cos(a),.47*Math.sin(a),-3.75],.075);
  }
  // Two open cockpits and low windshields. The short wings carry tall tips.
  for(const z of [-1.87,-.63]){
    body('rubber',[[-.44,.055,.07],[-.31,.25,.086],[.36,.24,.079],[.45,.045,.052]],0,.52,z);
    const pane=box('gaugeGlass',0,.669,z-.37,.38,.238,.035);pane.rotation.x=-.37;
    body('rubber',[[-.12,.06,.045],[.02,.17,.12],[.20,.14,.10],[.26,.06,.045]],.01,.63,z+.02);
    round('warmTrim',.01,.81,z+.13,.236,.218,'y');
  }
  wing('yellowFabric',7.9,1.49,1.03,0,-.30,-.37);
  for(const side of [-1,1]){
    wing('blueEnamel',1.05,.87,.32,side*3.69,-.16,.38).rotation.z=side*.48;
    rod('rubber',[side*.48,-.36,-2.06],[side*1.29,-1.08,-1.31],.063);
    rod('yellowFabric',[side*.43,-.25,-.64],[side*1.29,-1.08,-1.31],.081);
    rod('blueEnamel',[side*.48,.37,-1.83],[0,2.14,-1.19],.054);
    rod('blueEnamel',[side*.41,.42,-.22],[0,2.14,-1.19],.051);
    round('rubber',side*1.32,-1.09,-1.30,.62,.20,'x');
    round('bareDuralumin',side*1.40,-1.09,-1.30,.29,.060,'x');
  }
  wing('yellowFabric',3.14,.94,.72,0,.10,2.98);
  wing('blueEnamel',2.55,1.36,.59,0,.55,3.14).rotation.z=Math.PI/2;
  round('rubber',0,-.315,3.29,.29,.10,'x');
  round('bareDuralumin',0,2.16,-1.19,.26,.29,'y');
  finish(root,['blueEnamel','yellowFabric','rubber']);
  const [prop]=airScrew(model,'pcaTractionPropeller',[[0,0,-3.87]],1.23);
  const head=hub(B,root,'pcaTiltingRotorHead',0,2.25,-1.19);
  const rotor=hub(B,head,'pcaFourBladeRotor',0,0,0);
  round('bareDuralumin',0,0,0,.38,.16,'y');
  for(let n=0;n<4;n++){
    const a=n*Math.PI/2;
    const blade=shell('yellowFabric',[[.24,.095],[.47,.184],[1.90,.158],[4.35,.132],[5.55,.093],[5.80,.028]].map(([r,c])=>[
      [r,-.016,-c],[r,.042,0],[r,.024,c],[r,-.027,.024]
    ]));
    blade.rotation.y=a;
    const link=box('bareDuralumin',.21,0,0,.23,.097,.080);
    link.position.set(.21*Math.cos(a),0,-.21*Math.sin(a));link.rotation.y=a;
  }
  finish(rotor);
  return {root,rotor,head,prop};
}

function buildFlyingBoat(scene){
  const model=airframe(scene,'doxOceanLiner',{
    ...palette,oceanIvory:'#ead7aa',oceanBlue:'#285f8c',oceanRed:'#bd4730',
  });
  const {root,body,wing,rod,box,round,shell,finish}=model,B=BABYLON;
  const sections=[[-19.4,.08,-.56,-.64],[-18.9,1.03,-.15,-1.36],[-16.15,2.06,1.24,-2.41],[-12.58,2.72,1.64,-2.92],
    [-8.61,2.93,1.84,-3.13],[-1.8,2.97,1.92,-3.03],[1.4,2.89,1.84,-2.94],[2.3,2.82,1.82,-2.07],
    [8.44,2.3,1.44,-1.77],[13.8,1.72,1.18,-1.48],[17.73,.89,.89,-.94],[19.28,.10,.55,.41]];
  const cabin=sections.map(([z,width,roof,keel])=>[
    [0,roof,z],[.67*width,roof-.12,z],[.90*width,roof-.49,z],[width,roof-1.08,z],[width*.98,keel+.81,z],
    [.60*width,keel+.27,z],[0,keel,z],[-.60*width,keel+.27,z],[-width*.98,keel+.81,z],[-width,roof-1.08,z],
    [-.90*width,roof-.49,z],[-.67*width,roof-.12,z]
  ]);
  shell('oceanIvory',cabin);
  body('oceanIvory',[[-3.9,.24,.13],[-3.45,1.65,.46],[-2.36,2.13,.63],[.42,2.09,.59],[2.80,.97,.28],[3.48,.075,.063]],0,1.68,-11.71,.70);
  for(const side of [-1,1]){
    const stripe=sections.slice(2,-2).map(([z,w,roof])=>[side*(w*.998+.017),roof-1.20,z]);
    for(let i=1;i<stripe.length;i++)rod('oceanRed',stripe[i-1],stripe[i],.075);
    for(let j=0;j<12;j++){
      const z=-10.4+j*1.48,x=side*(z>2.2?Math.max(2.18,2.89-(z-2.2)*.077):2.94);
      box('gaugeGlass',x,.78,z,.102,.51,.78);
    }
    for(const z of [-14.07,-12.93,-11.80]){
      const window=box('gaugeGlass',side*(z<-13?1.48:1.83),2.09,z,.08,.37,.84);
      window.rotation.y=side*.24;
    }
    body('oceanBlue',[[-7.6,.06,.067],[-5.42,.98,.67],[-2.16,1.56,.90],[2.39,1.51,.88],[5.73,.92,.56],[7.25,.04,.08]],side*4.18,-1.82,-.72,.72);
    rod('bareDuralumin',[side*4.22,-.99,-2.22],[side*9.2,1.52,-2.98],.16);
    rod('bareDuralumin',[side*4.71,-1.40,2.26],[side*11.35,1.66,1.42],.133);
  }
  wing('oceanBlue',48,9.8,2.65,0,2.25,-2.76);
  wing('oceanIvory',15.1,4.75,2.07,0,2.54,13.95);
  wing('oceanRed',11.6,5.65,1.78,0,3.82,14.76).rotation.z=Math.PI/2;
  for(const x of [-13.7,-8.7,-3.76,3.76,8.7,13.7]){
    const y=6.04+Math.abs(x)*.024,z=-2.83+Math.abs(x)*.069;
    body('oceanIvory',[[-3.02,.11,.16],[-2.75,.73,.76],[-1.88,.84,.81],[0,.78,.59],[1.8,.84,.81],[2.74,.71,.71],[3.02,.10,.13]],x,y,z,.66);
    for(const s of [-1,1]){
      round('rubber',x,y,z+s*2.86,1.07,.17,'z');
      rod('bareDuralumin',[x+s*.49,y-.57,z-1.54],[x+s*.83,3.31,z-2.04],.13);
      rod('bareDuralumin',[x+s*.49,y-.58,z+1.52],[x+s*.68,3.30,z+1.99],.120);
      rod('oceanRed',[x+s*.77,y+.14,z-1.07],[x+s*.82,y+.17,z+1.50],.10);
    }
  }
  // Low rail and flag at the bow of the upper passenger deck.
  rod('warmTrim',[0,2.58,-9.1],[0,4.76,-9.02],.048);
  const flag=box('oxide',-.31,4.46,-9.05,.64,.31,.040);flag.rotation.y=.28;
  finish(root,['bareDuralumin','oceanIvory','oceanBlue','oceanRed','oxide']);
  const locations=[-13.7,-8.7,-3.76,3.76,8.7,13.7].flatMap(x=>[-1,1].map(side=>[x,6.04+Math.abs(x)*.024,-2.83+Math.abs(x)*.069+side*3.28]));
  return {root,props:airScrew(model,'doxTandemPropeller',locations,1.61)};
}

export function buildExperimentalAircraft(scene){
  const autogiro=buildAutogiro(scene),flyingBoat=buildFlyingBoat(scene);
  return {autogiro,flyingBoat};
}

export function updateExperimentalAircraft(flight,fields,time,navigation,routes){
  const B=BABYLON,{autogiro:gyro,flyingBoat:boat}=flight;
  const {ports,side,axis}=fields;
  const orbit=(craft,center,branch,rx,rz,time,speed,height,route)=>{
    const a=time*speed+branch;
    const tangent=side.scale(-Math.sin(a)*rx).addInPlace(axis.scale(Math.cos(a)*rz));
    if(route)navigation.pose(route,a/(Math.PI*2),craft.root);
    else{
      craft.root.position.copyFrom(center).addInPlace(side.scale(Math.cos(a)*rx)).addInPlace(axis.scale(Math.sin(a)*rz));
      craft.root.position.y+=height+Math.sin(a*2)*5;
      craft.root.rotation.set(.032*Math.cos(a*2),Math.atan2(-tangent.x,-tangent.z),0);
    }
    craft.root.rotation.z=.13*Math.cos(a);
    return tangent.length()*speed;
  };
  const gyroSpeed=orbit(gyro,ports[1].add(side.scale(95)),1.1,98,125,time,.112,39,routes?.autogiro);
  gyro.prop.rotation.z=time*34;
  const dt=Math.max(0,Math.min(.1,time-(flight.previousTime??time)));
  flight.previousTime=time;
  gyro.rotor.rotation.y+=dt*gyroSpeed*.76;
  gyro.head.rotation.x=.044+gyroSpeed*.0025;
  orbit(boat,B.Vector3.Center(ports[0],ports[1]).add(side.scale(200)),.8,232,196,time,.069,74,routes?.flyingBoat);
  boat.props.forEach((prop,i)=>{prop.rotation.z=(i%2===0?1:-1)*time*(20+i*.17)+i*.43;});
}
