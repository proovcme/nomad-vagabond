import {portraitFor,buildPortrait} from './crewPortraits.js';
import {strideLength,buildCrewCloth,plantCrewFeet,reachCrewGrip,gesture} from './crewMotion.js';

// The figures face local +Z. Each trade has its own cut, cloth and equipment.
const wardrobe={
  traveller:{jacket:'#b43b25',trousers:'#374956',collar:'#ffe59f',hem:-.085},
  marshal:{jacket:'#284b56',trousers:'#343e47',collar:'#b29c6e',hem:-.12},
  mechanic:{jacket:'#416473',trousers:'#416473',collar:'#698389',hem:-.045},
  fuel:{jacket:'#676447',trousers:'#474938',collar:'#9a8058',hem:-.065},
  porter:{jacket:'#294c69',trousers:'#455261',collar:'#e0c696',hem:-.04},
  dispatch:{jacket:'#7c633f',trousers:'#4b4e41',collar:'#c5a773',hem:-.075},
  driver:{jacket:'#765637',trousers:'#4d5148',collar:'#b29165',hem:-.055},
  farmer:{jacket:'#5c6240',trousers:'#62583e',collar:'#cab68b',sleeves:'#baa582',hem:-.035},
};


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

// The Blender wardrobe is laid out in a row for editing. Each part's local
// origin coincides with its joint, so only its geometry is shared in game.
const wardrobes = new WeakMap();
async function fitUniform(scene,person) {
  const B = BABYLON;
  if (!scene.metadata?.posterPeople || scene.getEngine() instanceof B.NullEngine) return;
  if (!wardrobes.has(scene)) {
    const load = B.SceneLoader.LoadAssetContainerAsync('./assets/character/','crew.glb',scene)
      .then(kit => {
        scene.onDisposeObservable.addOnce(()=>kit.dispose());
        return new Map(kit.meshes.map(m=>[m.name,m]));
      })
      .catch(error => { console.warn('Using built-in crew models',error); return null; });
    wardrobes.set(scene,load);
  }
  const parts = await wardrobes.get(scene);
  if (!parts || scene.isDisposed || person.root.isDisposed()) return;
  const mesh=person.torso.getChildMeshes(true)[0],source=parts.get(person.duty+' coat');
  if(!mesh||!source?.geometry)return;
  source.geometry.applyToMesh(mesh);
  mesh.releaseSubMeshes();
  new B.SubMesh(0,0,mesh.getTotalVertices(),0,mesh.getTotalIndices(),mesh);
  mesh.sideOrientation=source.sideOrientation;
  mesh.metadata.posterCrew=true;
}

export function buildGroundCrew(parent,name,style=0,duty='porter',options={}){
  const B=BABYLON,scene=parent.getScene();
  const root=new B.TransformNode(name,scene);
  root.parent=parent;
  const {jacket,trousers,collar,hem,sleeves=jacket}=wardrobe[duty];
  const {character,flags=duty==='marshal'}=options;
  const profile={...portraitFor(options.portrait||duty,style,character),...options.features};
  const skin=profile.skin;
  const cloth = scene.metadata?.posterPeople ? {
    marshal:['#244361','#274057'], mechanic:['#367088','#365b76'],
    fuel:['#727049','#414e44'], porter:['#315674','#37495b'],
    dispatch:['#a96431','#444d56'], driver:['#815039','#444758'],
  }[duty] : null;
  const fitted=duty==='marshal',overalls=duty==='mechanic',fuel=duty==='fuel';
  const {portrait=duty,seated=duty==='driver'||duty==='farmer'}=options;
  const boot='#3c3029',brass='#a9854b';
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
      shape:profile.map(([r,h])=>new B.Vector3(r,h,0)),tessellation:18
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
  if(character){
    torso.scaling.x=profile.woman?.88:profile.width||1;
  }else{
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
  }
  const neck=joint('Head',torso,0,.567,0);
  const arms=[],legs=[];
  if(character){
    const size={alice:.99,key:1.04,witness:1.035,keeper:1.055,leonie:.963,editor:.981,plan:1.02,deputy:1};
    root.scaling.setAll(size[character]||1);
    neck.scaling.x=1/torso.scaling.x;
    neck.position.y=.538;
  }
  for(const side of [-1,1]){
    const arm=joint(side<0?'LeftShoulder':'RightShoulder',torso,side*(character?.18:.185),character?.423:.444,.006);
    const elbow=joint(side<0?'LeftElbow':'RightElbow',arm,0,character?-.283:-.247,0);
    const hand=joint(side<0?'LeftGrip':'RightGrip',elbow,0,character?-.271:-.245,0);
    const handColor=seated||fuel?'#836544':skin;
    if(character){
      oval(hand,handColor,0,-.026,0,.082,.108,.053);
      oval(hand,handColor,side*.043,-.043,.018,.033,.081,.036).rotation.z=side*.46;
      for(let finger=0;finger<4;finger++){
        const length=[.064,.079,.084,.073][finger];
        const digit=oval(hand,handColor,(finger-1.5)*.021,-.063-length*.32,.009,.021,length,.025);
        digit.rotation.x=-.19;digit.rotation.z=(finger-1.5)*.075;
      }
    }else{
      oval(hand,handColor,0,-.014,-.008,.077,.091,.058);
      oval(hand,handColor,side*.029,-.021,.014,.026,.057,.032).rotation.z=side*.31;
      for(let finger=0;finger<4;finger++)oval(hand,handColor,(finger-1.5)*.016,-.048+.004*Math.abs(finger-1.2),.012,.018,.052,.033);
    }
    if(flags){
      const flag=joint('SignalFlag'+side,hand,0,-.007,.012);
      flag.rotation.x=-.24;
      cord(flag,boot,[[0,.062,0],[0,-.31,0]],.012);
      const ink=side<0?'#ce5236':'#d9ab4e';
      const fabric=B.MeshBuilder.CreateRibbon('signalFlagCloth',{pathArray:[
        [new B.Vector3(0,-.082,0),new B.Vector3(side*.13,-.079,.025),new B.Vector3(side*.255,-.063,.006)],
        [new B.Vector3(0,-.29,0),new B.Vector3(side*.13,-.267,-.018),new B.Vector3(side*.255,-.239,.008)]
      ],sideOrientation:B.Mesh.DOUBLESIDE},scene);
      paint(flag,fabric,ink,0,0,0);
    }
    arms.push({arm,elbow,hand,side});
    const hip=joint(side<0?'LeftHip':'RightHip',root,side*(character&&profile.woman?.086:.105),.87,0);
    const knee=joint(side<0?'LeftKnee':'RightKnee',hip,0,-.422,0);
    const foot=joint(side<0?'LeftBoot':'RightBoot',knee,0,-.342,0);
    oval(foot,boot,0,-.024,-.018,.123,.134,.158);
    oval(foot,boot,0,-.053,.056,.134,.093,.229);
    oval(foot,'#2e2720',0,-.081,.041,.136,.035,.254);
    legs.push({hip,knee,foot,side});
  }
  for(const [group,meshes] of pieces){
    const mesh=B.Mesh.MergeMeshes(meshes,true,true);
    mesh.name=group.name+'Mesh';mesh.parent=group;mesh.material=material;
    mesh.receiveShadows=true;mesh.isPickable=false;mesh.metadata={visualOnly:true};
  }
  if(!seated)addGroundContact(root,name,.72,.67);
  const person={root,arms,legs,torso,neck,duty,portrait,seated,character,phase:.71*style};
  buildPortrait(person,material,profile,options.features?name:character||portrait+style%4);
  person.updateCloth=buildCrewCloth(person,material,character ? {sleeves:profile.coat,trousers:profile.woman?'#293949':'#373941',slim:profile.woman} : cloth ? {sleeves:cloth[0],trousers:cloth[1]} : {sleeves,trousers});
  poseGroundCrew(person,0);
  person.ready = character?Promise.resolve():fitUniform(scene,person);
  return person;
}

export function poseGroundCrew(person,time,walking=0,working=true,contact={}){
  const {arms,legs,torso,neck,duty,seated,phase}=person;
  if(person.lids){
    const beat=(time+phase+.14*Math.sin(.94*time+phase))%(3.67+.12*phase);
    person.lids.influence=Math.max(.0001,1-Math.abs(beat-1.6)/.114);
  }
  const travel=contact.travel??time*1.18+phase*.07;
  const gait=travel*Math.PI*2/strideLength;
  const swing=Math.cos(gait-.19)*walking;
  const work=Math.sin(time*2.7+phase);
  const reach=contact.left||contact.right;
  const crouch=contact.crouch||0;
  // Lower the pelvis through heel strike. At mid-stance the supporting
  // leg is almost vertical and the shoulder on the opposite side advances.
  const height=-.12*crouch-walking*(.021+.042*Math.cos(gait-.18)**2);
  torso.position.x=(contact.sway||0)-.022*walking*Math.sin(gait);
  torso.position.y=.84+height;
  torso.rotation.x=(contact.lean??.045*walking)+.008*Math.sin(time*2.1+phase);
  torso.rotation.z=.045*swing+(contact.roll||0);
  const glance=Math.sin(time*.93+phase);
  neck.rotation.x=contact.lookDown??(.025+.039*Math.cos(time*.76+phase));
  neck.rotation.y=reach?0:.19*glance;
  neck.rotation.z=reach?0:.036*Math.sin(time*.64+phase);
  if(!seated&&!reach){
    torso.rotation.y=.048*swing+.029*glance;
    torso.rotation.z+=.017*Math.sin(time*.88+phase);
  }else torso.rotation.y=0;
  for(const {arm,elbow,side} of arms){
    arm.rotationQuaternion=null;elbow.rotationQuaternion=null;
    arm.rotation.z=side*.15;
    arm.rotation.x=swing*side*.43;
    elbow.rotation.x=-.24;
    if(duty==='marshal'&&working&&walking<.1){
      const sweep=.5+.5*Math.sin(time*2.4);
      arm.rotation.z=side*(.86+(side===(contact.signalSide||1)?1.15:.29)*sweep);
      arm.rotation.x=side>0?-.45:-.20;
      elbow.rotation.x=-.37+.17*work;
    }else if(seated){
      arm.rotation.x=contact.rest?-.21:-1.09;
      elbow.rotation.x=(contact.rest?-.83:-.20)+.06*work;
    }
  }
  for(const {hip,knee,foot,side} of legs){
    hip.position.y=.87+height;
    if(seated){
      hip.rotationQuaternion=knee.rotationQuaternion=foot.rotationQuaternion=null;
      hip.rotation.x=-1.23;knee.rotation.x=1.25;foot.rotation.x=-.02;
    }
  }
  if(!seated&&legs.length)plantCrewFeet(person,walking,travel);
  if(contact.left)reachCrewGrip(person,-1,contact.left);
  if(contact.right)reachCrewGrip(person,1,contact.right);
  if(person.character){
    if(contact.onErrand)person.speech.influence=.0001;
    else act(person,time,contact);
  }
  person.contacts=reach?{left:contact.left,right:contact.right}:null;
  person.updateCloth?.();
}

// Beat length is driven by the current line. When the line ends, let
// the hands settle and maintain eye contact while the player reads.
function act(person,time,contact){
  const {character:id,torso,neck,arms}=person;
  const phase=person.phase+id.charCodeAt(1)*.84;
  const breath=Math.sin(time*1.95+phase),shift=Math.sin(time*.85+phase);
  const attention=contact.attention||0;
  const t=contact.beat??-1,duration=contact.duration||2;
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,t)));
  const beat=ease(t/.48)*ease((duration-t)/.8);
  const emph=beat*Math.sin(t*5.2+phase);
  const glance=(1-attention)*.21*Math.sin(time*.81+phase)+.045*shift;
  torso.position.x=.014*shift;
  torso.position.y+=breath*.004;
  torso.rotation.y=.095*shift+.14*beat*(id==='plan'?-1:1);
  torso.rotation.x=.028+.016*breath+.043*beat;
  torso.rotation.z=.022*shift;
  neck.rotation.y=(contact.look||0)-torso.rotation.y+glance;
  neck.rotation.x=(contact.lookDown||0)-torso.rotation.x+.028*breath+.073*emph;
  neck.rotation.z=.043*shift+.056*beat;
  // Hold a fixation between saccades, then glance away during a pause.
  const scan=Math.tanh(5*Math.sin(2.07*time+phase));
  const gaze=attention?(contact.eyes??0)+.19*scan:.68*scan;
  person.gaze.influence=Math.max(-1,Math.min(1,gaze))*(1-person.lids.influence)||.0001;
  const syllable=.5+.5*Math.sin(t*20+1.5*Math.sin(t*7));
  person.speech.influence=Math.max(.0001,beat*syllable*(.68+.31*Math.cos(t*4)));
  const left=['alice','editor','deputy','plan'].includes(id)?-1:1;
  for(const {arm,elbow,hand,side} of arms){
    arm.rotation.z=side*(.145+.034*shift);
    arm.rotation.x=.09+.028*breath;
    elbow.rotation.x=-.38-.11*shift*side;
    hand.rotationQuaternion=null;hand.rotation.set(.18,side*.9,0);
    if(side!==left)continue;
    const target=person.gestureTarget??=new BABYLON.Vector3();
    const resting=id==='witness'||id==='keeper';
    const base=resting?.27:.22;
    const high=id==='alice'&&contact.listening;
    const x=id==='editor'?.098:resting?.14:.25;
    const y=id==='editor'?.39:resting?.16:.245;
    const z=resting?.265:.41;
    target.set(side*(base+(x-base)*beat+.01*shift),
      (resting?.08:-.076)*(1-beat)+beat*y+.027*emph,
      (resting?.14:.116)*(1-beat)+beat*z+.018*breath);
    if(high){
      const B=BABYLON;
      // The left cup is centred at (-.146,.141,.001) on the head.
      // Set the wrist below it and allow for palm thickness and coat scale.
      const cup=person.headphoneTarget??=new B.Vector3();
      cup.set(-.160,.082,.009).multiplyInPlace(neck.scaling)
        .applyRotationQuaternionInPlace(neck.rotation.toQuaternion()).addInPlace(neck.position);
      target.set(-base,-.076,.116);
      B.Vector3.LerpToRef(target,cup,beat,target);
    }
    gesture(person,side,target,high?beat:0);
    if(!high){
      hand.rotation.x+=.7*beat;
      hand.rotation.y-=side*.4*beat;
    }
  }
}
