// Airfield staff in work canvas and flat caps. The figures face local +Z.
const uniforms=[
  ['#405d65','#535d42','#bd8763'],['#774f39','#514b3d','#927258'],
  ['#646648','#424953','#ce9b76'],['#574a55','#413e3e','#ac7453']
];

export function addGroundContact(parent,name,width,height){
  const B=BABYLON,scene=parent.getScene();
  if(scene.getEngine() instanceof B.NullEngine)return;
  let mat=scene.getMaterialByName('groundServiceContact');
  if(!mat){
    const ink=new B.DynamicTexture('groundServiceContactInk',64,scene,false);
    const ctx=ink.getContext(),tone=ctx.createRadialGradient(32,32,6,32,32,31);
    tone.addColorStop(0,'rgba(9,11,8,.54)');
    tone.addColorStop(.52,'rgba(9,11,8,.26)');
    tone.addColorStop(1,'rgba(9,11,8,0)');
    ctx.fillStyle=tone;ctx.fillRect(0,0,64,64);ink.update();
    ink.hasAlpha=true;
    mat=new B.StandardMaterial('groundServiceContact',scene);
    mat.diffuseTexture=ink;mat.useAlphaFromDiffuseTexture=true;
    mat.disableLighting=true;mat.emissiveColor.set(.036,.039,.039);
    mat.specularColor.setAll(0);mat.disableDepthWrite=true;
  }
  const shadow=B.MeshBuilder.CreateGround(name+'FootContact',{width,height},scene);
  shadow.parent=parent;shadow.position.y=.018;shadow.material=mat;
  shadow.metadata={visualOnly:true};shadow.isPickable=false;
}

export function buildGroundCrew(parent,name,style=0,duty='ramp'){
  const B=BABYLON,scene=parent.getScene();
  const root=new B.TransformNode(name,scene);
  root.parent=parent;
  const [jacket,trousers,skin]=uniforms[style%uniforms.length];
  const boot='#3c3029',canvas='#b8a17c',brass='#a9854b';
  let material=scene.getMaterialByName('groundCrewCanvas');
  if(!material){
    material=new B.PBRMaterial('groundCrewCanvas',scene);
    material.roughness=.93;
    material.metallic=0;
    material.environmentIntensity=.68;
    material.maxSimultaneousLights=5;
  }

  const pieces=new Map();
  function joint(label,parent,x,y,z){
    const node=new B.TransformNode(name+label,scene);
    node.parent=parent;node.position.set(x,y,z);
    return node;
  }
  function paint(node,mesh,color,x,y,z){
    const rgb=B.Color3.FromHexString(color).toLinearSpace();
    const data=new Float32Array(mesh.getTotalVertices()*4);
    for(let i=0;i<data.length;i+=4){
      data[i]=rgb.r;data[i+1]=rgb.g;data[i+2]=rgb.b;data[i+3]=1;
    }
    mesh.setVerticesData('color',data);
    mesh.position.set(x,y,z);
    if(!pieces.has(node))pieces.set(node,[]);
    pieces.get(node).push(mesh);
    return mesh;
  }
  function shaped(node,color,x,y,z,profile,sx=1,sz=1){
    const mesh=B.MeshBuilder.CreateLathe('uniformPanel',{
      shape:profile.map(([r,h])=>new B.Vector3(r,h,0)),tessellation:12
    },scene);
    mesh.scaling.set(sx,1,sz);
    return paint(node,mesh,color,x,y,z);
  }
  function oval(node,color,x,y,z,w,h,d){
    return paint(node,B.MeshBuilder.CreateSphere('crewForm',{diameterX:w,diameterY:h,diameterZ:d,segments:8},scene),color,x,y,z);
  }
  function box(node,color,x,y,z,w,h,d){
    return paint(node,B.MeshBuilder.CreateBox('uniformDetail',{width:w,height:h,depth:d},scene),color,x,y,z);
  }

  const torso=joint('Torso',root,0,.84,0);
  shaped(torso,trousers,0,-.04,0,[[0,-.08],[.174,-.08],[.197,-.015],[.181,.12],[0,.13]],1,.67);
  shaped(torso,jacket,0,.06,0,[[0,-.03],[.168,-.03],[.178,.12],[.215,.33],[.211,.43],[.162,.51],[.088,.53],[0,.535]],1,.67);
  shaped(torso,boot,0,.055,0,[[.169,0],[.173,.045]],1,.72);
  box(torso,brass,0,.08,.125,.072,.039,.021);
  for(const sign of [-1,1]){
    const collar=box(torso,canvas,sign*.052,.543,.079,.071,.090,.028);
    collar.rotation.z=sign*.42;collar.rotation.x=-.35;
    box(torso,jacket,sign*.098,.346,.138,.112,.090,.022);
    box(torso,canvas,sign*.098,.392,.148,.103,.018,.012);
  }
  const neck=joint('Head',torso,0,.585,0);
  shaped(neck,skin,0,0,0,[[0,-.025],[.058,-.014],[.062,.075],[0,.075]],1,1);
  shaped(neck,skin,0,.075,.009,[[0,0],[.055,.009],[.081,.045],[.094,.125],[.083,.173],[.053,.211],[0,.222]],1,.87);
  oval(neck,skin,0,.183,.094,.050,.054,.045);
  for(const sign of [-1,1]){
    oval(neck,skin,sign*.087,.181,.010,.038,.066,.035);
    oval(neck,boot,sign*.036,.206,.081,.021,.014,.011);
  }
  shaped(neck,boot,0,.22,-.004,[[.076,-.025],[.096,.017],[.089,.071],[.051,.092],[0,.092]],1,.91);
  shaped(neck,duty==='marshal'?'#5a6747':trousers,0,.253,.002,[[.086,0],[.11,.017],[.112,.041],[.081,.067],[0,.074]],1,.94);
  oval(neck,boot,0,.257,.085,.175,.025,.091);

  const arms=[],legs=[];
  for(const side of [-1,1]){
    const arm=joint(side<0?'LeftShoulder':'RightShoulder',torso,side*.197,.462,0);
    const sleeve=shaped(arm,jacket,0,0,0,[[0,-.256],[.065,-.256],[.084,-.18],[.094,-.027],[.065,.05],[0,.058]],1,.91);
    sleeve.rotation.z=side*.025;
    const elbow=joint(side<0?'LeftElbow':'RightElbow',arm,0,-.247,0);
    shaped(elbow,jacket,0,0,0,[[0,-.223],[.051,-.217],[.064,-.105],[.071,-.021],[.054,.022],[0,.028]],1,.94);
    oval(elbow,skin,0,-.249,.012,.082,.116,.056);
    if(duty==='marshal'){
      const wand=shaped(elbow,'#cc632c',0,-.325,.016,[[.023,-.17],[.024,.065],[.031,.083],[0,.083]],1,1);
      wand.rotation.x=-.38;
    }else if(duty==='mechanic'&&side===1){
      const grip=box(elbow,boot,0,-.257,.037,.035,.047,.16);
      grip.rotation.y=.13;
      const jaw=box(elbow,'#9b9e8b',.018,-.264,.140,.052,.029,.065);
      jaw.rotation.y=.31;
    }
    arms.push({arm,elbow,side});
    const hip=joint(side<0?'LeftHip':'RightHip',root,side*.105,.87,0);
    shaped(hip,trousers,0,0,0,[[0,-.43],[.071,-.421],[.086,-.235],[.092,-.046],[.074,.03],[0,.032]],1,1.08);
    const knee=joint(side<0?'LeftKnee':'RightKnee',hip,0,-.422,0);
    shaped(knee,trousers,0,0,0,[[0,-.315],[.059,-.31],[.070,-.105],[.073,-.003],[0,.015]]);
    const foot=joint(side<0?'LeftBoot':'RightBoot',knee,0,-.342,0);
    oval(foot,boot,0,-.049,.035,.131,.110,.244);
    oval(foot,boot,0,-.076,.041,.132,.045,.250);
    legs.push({hip,knee,foot,side});
  }
  for(const [group,meshes] of pieces){
    const mesh=B.Mesh.MergeMeshes(meshes,true,true);
    mesh.name=group.name+'Mesh';mesh.parent=group;mesh.material=material;
    mesh.receiveShadows=true;mesh.isPickable=false;mesh.metadata={visualOnly:true};
  }
  if(duty!=='driver')addGroundContact(root,name,.72,.67);
  const person={root,arms,legs,torso,neck,duty,phase:.71*style};
  poseGroundCrew(person,0);
  return person;
}

export function poseGroundCrew(person,time,walking=0){
  const {arms,legs,torso,neck,duty,phase}=person;
  const swing=Math.sin(time*8.1+phase)*walking;
  const work=Math.sin(time*3.35+phase);
  torso.rotation.x=duty==='mechanic'?.36+work*.04:.05*walking;
  torso.rotation.z=.045*swing;
  neck.rotation.x=duty==='mechanic'?.24:-.055;
  neck.rotation.y=.22*Math.sin(time*.93+phase);
  for(const {arm,elbow,side} of arms){
    arm.rotation.z=side*.15;
    arm.rotation.x=swing*side*.43;
    elbow.rotation.x=-.24;
    if(duty==='mechanic'){
      arm.rotation.x=-.85+side*.15+work*.13;
      elbow.rotation.x=-.72+.19*work*side;
    }else if(duty==='marshal'){
      arm.rotation.z=side*(1.16+.36*Math.sin(time*2.6+side*.7));
      arm.rotation.x=-.20;
      elbow.rotation.x=-.28+.26*work;
    }else if(duty==='driver'){
      arm.rotation.x=-1.09;
      elbow.rotation.x=-.20+.06*work;
    }
  }
  for(const {hip,knee,foot,side} of legs){
    hip.rotation.x=duty==='driver'?-1.23:swing*side*.48;
    knee.rotation.x=duty==='driver'?1.25:.12*walking+Math.max(0,swing*side)*.54;
    foot.rotation.x=-hip.rotation.x-knee.rotation.x;
  }
}
