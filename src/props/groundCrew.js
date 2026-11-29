// The figures face local +Z. Each trade has its own cut, cloth and equipment.
const wardrobe={
  marshal:{jacket:'#284b56',trousers:'#343e47',cap:'#27444e',collar:'#b29c6e',hem:-.12,hat:'peaked'},
  mechanic:{jacket:'#416473',trousers:'#416473',cap:'#3c5059',collar:'#698389',hem:-.045,hat:'flat'},
  fuel:{jacket:'#676447',trousers:'#474938',cap:'#655239',collar:'#9a8058',hem:-.065,hat:'flat'},
  porter:{jacket:'#294c69',trousers:'#455261',cap:'#32526a',collar:'#e0c696',hem:-.04,hat:'flat'},
  dispatch:{jacket:'#7c633f',trousers:'#4b4e41',cap:'#504d3c',collar:'#c5a773',hem:-.075,hat:'flat'},
  driver:{jacket:'#765637',trousers:'#4d5148',cap:'#503b28',collar:'#b29165',hem:-.055,hat:'flat'},
  farmer:{jacket:'#5c6240',trousers:'#62583e',cap:'#5a533b',collar:'#cab68b',sleeves:'#baa582',hem:-.035,hat:'flat'},
};
const faces=['#bd8b66','#a5795e','#d0a07b','#ab7456'];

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

export function buildGroundCrew(parent,name,style=0,duty='porter'){
  const B=BABYLON,scene=parent.getScene();
  const root=new B.TransformNode(name,scene);
  root.parent=parent;
  const {jacket,trousers,cap,collar,hem,hat,sleeves=jacket}=wardrobe[duty];
  const skin=faces[style%faces.length];
  const fitted=duty==='marshal',overalls=duty==='mechanic',fuel=duty==='fuel';
  const seated=duty==='driver'||duty==='farmer';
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
    const normals=mesh.getVerticesData(B.VertexBuffer.NormalKind);
    for(let i=0;i<data.length;i+=4){
      const wear=.91+.09*Math.max(0,normals[i/4*3+1]);
      data[i]=rgb.r*wear;data[i+1]=rgb.g*wear;data[i+2]=rgb.b*wear;data[i+3]=1;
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
  function cord(node,color,points,radius){
    const mesh=B.MeshBuilder.CreateTube('uniformPiping',{path:points.map(p=>B.Vector3.FromArray(p)),radius,tessellation:6,cap:B.Mesh.CAP_ALL},scene);
    return paint(node,mesh,color,0,0,0);
  }

  const torso=joint('Torso',root,0,.84,0);
  torso.scaling.x=1+[-.035,.065,.025,-.065][style%4];
  shaped(torso,trousers,0,-.04,0,[[0,-.08],[.174,-.08],[.197,-.015],[.181,.12],[0,.13]],1,.67);
  shaped(torso,jacket,0,.06,0,[[0,hem],[fitted?.203:.173,hem],[.178,.066],[.17,.102],[.185,.157],
    [.207,.30],[.216,.409],[.162,.502],[.087,.528],[0,.534]],1,.72);
  if(fitted){
    shaped(torso,boot,0,.11,0,[[.183,-.017],[.183,.017]],1,.76);
    box(torso,brass,0,.11,.145,.061,.033,.015);
    for(const side of [-1,1]){
      box(torso,collar,side*.139,.518,.015,.104,.023,.085).rotation.z=-side*.20;
      box(torso,'#b65a35',side*.072,.486,.112,.061,.082,.017).rotation.z=side*.51;
      for(const y of [.21,.279,.349])oval(torso,brass,side*.067,y,.152,.021,.021,.012);
    }
  }else if(duty==='porter'){
    shaped(torso,'#243e53',0,.60,0,[[.069,-.031],[.071,-.005]],1,.93);
    box(torso,collar,-.087,.401,.155,.105,.021,.009);
    box(torso,'#c35e38',-.109,.418,.152,.045,.013,.010);
  }else{
    for(const side of [-1,1]){
      const lapel=box(torso,collar,side*.055,.541,.079,.061,.087,.018);
      lapel.rotation.z=side*.45;lapel.rotation.x=-.35;
    }
    cord(torso,overalls?'#304f5a':'#514534',[[0,.133,.132],[0,.281,.157],[0,.472,.154]],.005);
  }
  if(overalls){
    box(torso,'#36515c',-.104,.35,.146,.106,.093,.017);
    box(torso,'#7e9190',-.105,.392,.156,.10,.010,.014);
    box(torso,brass,-.108,.421,.153,.010,.054,.014).rotation.z=-.17;
    box(torso,'#30444c',.102,.116,.118,.091,.080,.02).rotation.z=-.18;
  }
  if(duty==='dispatch'){
    const strap=box(torso,boot,0,.296,.152,.046,.52,.022);
    strap.rotation.z=-.57;
    oval(torso,'#775134',-.183,.073,.072,.19,.226,.116);
    box(torso,'#553a26',-.183,.123,.128,.153,.081,.015);
    box(torso,brass,-.181,.099,.138,.034,.028,.013);
  }
  if(fuel){
    const shield=shaped(torso,'#907452',0,-.065,.11,[[0,-.225],[.183,-.21],[.171,.18],[.145,.36],[.133,.43],[0,.435]],1,.205);
    shield.rotation.x=-.065;
    cord(torso,boot,[[-.088,.34,.148],[-.069,.522,.091],[0,.557,.075],[.069,.522,.091],[.088,.34,.148]],.013);
  }
  const neck=joint('Head',torso,0,.585,0);
  shaped(neck,skin,0,0,0,[[0,-.025],[.058,-.014],[.062,.075],[0,.075]],1,1);
  shaped(neck,skin,0,.075,.009,[[0,0],[.055,.009],[.081,.045],[.094,.125],[.083,.173],[.053,.211],[0,.222]],1,.87);
  oval(neck,skin,0,.183,.094,.050,.054,.045);
  for(const sign of [-1,1]){
    oval(neck,skin,sign*.087,.181,.010,.038,.066,.035);
    oval(neck,'#634932',sign*.036,.204,.084,.017,.009,.008);
    oval(neck,'#624734',sign*.035,.22,.077,.035,.008,.009).rotation.z=sign*.1;
  }
  oval(neck,'#8e5946',0,.143,.081,.041,.008,.013);
  shaped(neck,boot,0,.223,-.009,[[.075,-.025],[.094,.011],[.091,.059],[.054,.084],[0,.087]],1,.91);
  if(hat==='peaked'){
    shaped(neck,cap,0,.255,.001,[[.091,-.008],[.104,.029],[.132,.061],[.119,.086],[.073,.095],[0,.096]],1,.93);
    oval(neck,'#212927',0,.259,.104,.170,.022,.117);
    oval(neck,brass,0,.297,.102,.043,.030,.012);
  }else{
    const crown=shaped(neck,cap,0,.255,-.006,[[.087,-.004],[.108,.013],[.115,.036],[.084,.061],[.041,.070],[0,.071]],1,.98);
    crown.rotation.x=.13;
    oval(neck,cap,0,.255,.087,.173,.024,.094);
  }

  const arms=[],legs=[];
  let baggage=null;
  for(const side of [-1,1]){
    const arm=joint(side<0?'LeftShoulder':'RightShoulder',torso,side*.197,.462,0);
    const sleeve=shaped(arm,sleeves,0,0,0,[[0,-.268],[.068,-.263],[.073,-.221],[.084,-.18],[.094,-.027],[.065,.05],[0,.058]],1,.91);
    sleeve.rotation.z=side*.025;
    const elbow=joint(side<0?'LeftElbow':'RightElbow',arm,0,-.247,0);
    shaped(elbow,sleeves,0,0,0,[[0,-.227],[.052,-.219],[.058,-.178],[.064,-.105],[.071,-.021],[.054,.022],[0,.028]],1,.94);
    shaped(elbow,collar,0,-.206,0,[[.052,-.01],[.054,.011]],1,.96);
    oval(elbow,seated||fuel?'#836544':skin,0,-.249,.012,.079,.108,.055);
    if(fitted){
      const flag=joint('SignalFlag'+side,elbow,0,-.247,.018);
      flag.rotation.x=-.24;
      cord(flag,boot,[[0,.062,0],[0,-.31,0]],.012);
      const ink=side<0?'#ce5236':'#d9ab4e';
      const fabric=B.MeshBuilder.CreateRibbon('signalFlagCloth',{pathArray:[
        [new B.Vector3(0,-.082,0),new B.Vector3(side*.13,-.079,.025),new B.Vector3(side*.255,-.063,.006)],
        [new B.Vector3(0,-.29,0),new B.Vector3(side*.13,-.267,-.018),new B.Vector3(side*.255,-.239,.008)]
      ],sideOrientation:B.Mesh.DOUBLESIDE},scene);
      paint(flag,fabric,ink,0,0,0);
    }else if(duty==='mechanic'&&side===1){
      cord(elbow,'#9b9e8b',[[0,-.259,-.052],[0,-.259,.122]],.016);
      cord(elbow,'#9b9e8b',[[-.035,-.259,.156],[-.035,-.259,.139],[0,-.259,.118],[.035,-.259,.139],[.035,-.259,.156]],.012);
    }else if(fuel&&side===1){
      cord(elbow,brass,[[0,-.261,0],[0,-.261,.112],[0,-.229,.178]],.026);
      cord(elbow,boot,[[0,-.261,.024],[0,-.304,-.119],[0,-.345,-.178]],.018);
    }else if(duty==='porter'&&side===1){
      baggage=joint('Baggage',elbow,0,-.286,.028);
      const leather='#927348';
      box(baggage,leather,0,-.17,0,.17,.245,.34);
      cord(baggage,boot,[[0,-.105,-.061],[0,-.003,-.046],[0,-.003,.046],[0,-.105,.061]],.014);
      for(const z of [-.098,.098]){
        box(baggage,boot,0,-.046,z,.174,.013,.023);
        box(baggage,boot,.087,-.17,z,.012,.24,.023);
        box(baggage,brass,.095,-.071,z,.010,.023,.026);
      }
    }
    arms.push({arm,elbow,side});
    const hip=joint(side<0?'LeftHip':'RightHip',root,side*.105,.87,0);
    shaped(hip,trousers,0,0,0,[[0,-.447],[.071,-.437],[.073,-.37],[.079,-.342],[.086,-.235],[.092,-.046],[.074,.03],[0,.032]],1,1.08);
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
  if(!seated)addGroundContact(root,name,.72,.67);
  const person={root,arms,legs,torso,neck,duty,baggage,seated,phase:.71*style};
  poseGroundCrew(person,0);
  return person;
}

export function poseGroundCrew(person,time,walking=0,working=true){
  const {arms,legs,torso,neck,duty,baggage,seated,phase}=person;
  const swing=Math.sin(time*8.1+phase)*walking;
  const work=Math.sin(time*3.35+phase);
  const benchWork=(duty==='mechanic'||duty==='fuel')&&working;
  const handling=baggage&&working&&walking<.1;
  if(baggage)baggage.setEnabled(working);
  torso.rotation.x=benchWork?.34+work*.04:handling?.17:.05*walking;
  torso.rotation.z=.045*swing+(handling?-.065:0);
  neck.rotation.x=(benchWork||handling) ? .21 : -.055;
  neck.rotation.y=.22*Math.sin(time*.93+phase);
  for(const {arm,elbow,side} of arms){
    arm.rotation.z=side*.15;
    arm.rotation.x=swing*side*.43;
    elbow.rotation.x=-.24;
    if(benchWork){
      arm.rotation.x=-.85+side*.15+work*.13;
      elbow.rotation.x=-.72+.19*work*side;
    }else if(duty==='marshal'&&working&&walking<.1){
      arm.rotation.z=side*(1.16+.36*Math.sin(time*2.6+side*.7));
      arm.rotation.x=-.20;
      elbow.rotation.x=-.28+.26*work;
    }else if(seated){
      arm.rotation.x=-1.09;
      elbow.rotation.x=-.20+.06*work;
    }else if(baggage&&working&&side>0){
      arm.rotation.x=handling?-.33:-.10+.12*swing;
      elbow.rotation.x=handling?-.40:-.12;
    }
  }
  for(const {hip,knee,foot,side} of legs){
    hip.rotation.x=seated?-1.23:swing*side*.48;
    knee.rotation.x=seated?1.25:.12*walking+Math.max(0,swing*side)*.54;
    foot.rotation.x=-hip.rotation.x-knee.rotation.x;
  }
}
