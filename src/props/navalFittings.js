import {matchPaint,turnedMesh} from './bore.js';
// Small, readable deck fittings for the game's fictional ships. The bow is local -X.
function finishes(scene){
  const paint=(name,hex,metallic)=>{
    const label='navalFitting'+name;
    const existing=scene.getMaterialByName(label);
    if(existing)return existing;
    const material=new BABYLON.PBRMaterial(label,scene);
    material.albedoColor=BABYLON.Color3.FromHexString(hex).toLinearSpace();
    material.metallic=metallic;
    material.roughness=.81;
    return material;
  };
  return {
    paint:paint('Paint','#6e8184',.19), iron:paint('Iron','#303c45',.22),
    brass:paint('Brass','#bc9261',.37), body:paint('Green','#687963',.24),
    metal:paint('Steel','#a4a89f',.41)
  };
}

function casting(scene,profile,segments=14){
  return BABYLON.MeshBuilder.CreateLathe('deckCasting',{
    shape:profile.map(([radius,y])=>new BABYLON.Vector3(radius,y,0)),tessellation:segments
  },scene);
}

function place(parent,mesh,x,y,z){
  mesh.parent=parent;
  mesh.position.set(x,y,z);
  return mesh;
}

function finish(parent,name,parts,material){
  const mesh=BABYLON.Mesh.MergeMeshes(parts,true,true);
  mesh.name=name;
  mesh.parent=parent;
  mesh.material=material;
  mesh.isPickable=false;
  mesh.receiveShadows=true;
  return mesh;
}

export function mountShipFlak(ship,[x,y,z],{scale=1, twin=true, gallery=false}={}){
  const B=BABYLON,scene=ship.getScene(),materials=finishes(scene);
  const mounts=ship.antiAircraftMounts??=[];
  const name=ship.name+'Flak'+mounts.length;
  const stand=place(ship,new B.TransformNode(name,scene),x,y,z);
  stand.scaling.setAll(scale);
  const pedestal=casting(scene,[[0,-.06],[.80,-.06],[.80,.14],[.54,.24],[.44,.75],[.56,.81],[.56,.92],[0,.92]]);
  const platform=gallery ? [casting(scene,[[0,-1.45],[1.03,-1.45],[1.64,-.14],[1.64,.015],[0,.015]])] : [];
  finish(stand,name+'Pedestal',[pedestal,...platform],materials.paint);
  const swivel=place(stand,new B.TransformNode(name+'Train',scene),0,.89,0);
  const side=z<0?-1:1;
  swivel.rotation.y=z===0?.28:side*1.02;
  const pitch=place(swivel,new B.TransformNode(name+'Elevation',scene),0,.68,0);
  pitch.rotation.z=-.48;
  const cheeks=[], receivers=[],metal=[];
  const positions=twin?[-.39,.39]:[0];
  const block=(width,height,depth)=>B.MeshBuilder.CreateBox('fittingBlock',{width,height,depth},scene);
  for(const z of positions){
    const receiver=block(1.08,.40,.34);
    receiver.position.set(.22,-.035,z);
    receivers.push(receiver);
    const barrel=turnedMesh(scene,'navalBore',[[0,-.57],[.19,-.57],[.19,-.24],[.155,-.24],[.13,.63],[.098,2.19],
      [.135,2.19],[.135,2.34],[.12,2.35],[.06,2.35,1.2],[.055,2.34,.27],[.055,1.94,.014],[0,1.94,.01]],14);
    barrel.rotation.z=Math.PI/2;
    barrel.position.set(-.45,0,z);
    metal.push(barrel);
    const box=block(.55,.32,.27);
    box.position.set(.04,.33,z);
    cheeks.push(box);
  }
  for(const sign of [-1,1]){
    // Swept cheeks leave the barrels unobstructed when the mount elevates.
    const shield=block(.90,.63,.085);
    shield.rotation.set(.22*sign,sign*.23,-.28);
    shield.position.set(.03,-.08,sign*(twin?.74:.44));
    cheeks.push(shield);
  }
  finish(pitch,name+'Shield',cheeks,materials.paint);
  finish(pitch,name+'Receivers',receivers,materials.iron);
  finish(pitch,name+'Barrels',matchPaint(metal),materials.iron);
  const muzzle=new B.Vector3(-2.80,0,positions.at(-1));
  mounts.push({side,stand,swivel,pivot:pitch,muzzle});
}

export function aimShipFlak(ship,target){
  const B=BABYLON;
  const inverse=B.Matrix.Invert(ship.computeWorldMatrix(true));
  const local=B.Vector3.TransformCoordinates(target,inverse);
  const side=local.z<0?-1:1;
  const mounts=ship.antiAircraftMounts;
  const mount=mounts.find(candidate=>candidate.side===side)??mounts[0];
  const aim=B.Vector3.TransformCoordinates(target,B.Matrix.Invert(mount.stand.computeWorldMatrix(true)));
  aim.y-=mount.swivel.position.y+mount.pivot.position.y;
  mount.swivel.rotation.y=Math.atan2(aim.z,-aim.x);
  mount.pivot.rotation.z=-Math.atan2(aim.y,Math.hypot(aim.x,aim.z));
  return B.Vector3.TransformCoordinates(mount.muzzle,mount.pivot.computeWorldMatrix(true));
}

// Fictional optical director used by the restricted-zone and friendly-fire rules.
export function mountHyperboloid(host,[x,y,z]){
  const B=BABYLON,scene=host.getScene(),materials=finishes(scene);
  const stand=place(host,new B.TransformNode(host.name+'Hyperboloid',scene),x,y,z);
  const bearing=casting(scene,[[0,0],[1.54,0],[1.54,.18],[1.33,.25],[.87,.53],[.76,1.46],[1.07,1.59],[1.07,1.70],[0,1.70]]);
  finish(stand,stand.name+'Pedestal',[bearing],materials.iron);
  const flange=casting(scene,[[1.47,.058],[1.56,.058],[1.56,.128],[1.47,.128]],28);
  const fasteners=[flange];
  for(let i=0;i<8;i++){
    const angle=Math.PI*i/4;
    const bolt=B.MeshBuilder.CreateCylinder('hyperboloidFlangeBolt',{diameter:.15,height:.13,tessellation:6},scene);
    bolt.position.set(1.39*Math.cos(angle),.228,1.39*Math.sin(angle));
    fasteners.push(bolt);
  }
  finish(stand,stand.name+'Flange',fasteners,materials.metal);
  const yaw=place(stand,new B.TransformNode(stand.name+'Train',scene),0,1.67,0);
  const pitch=place(yaw,new B.TransformNode(stand.name+'Elevation',scene),0,.38,0);
  const tube=profile=>{
    const mesh=casting(scene,profile,28);
    mesh.rotation.z=Math.PI/2;
    return mesh;
  };
  const jacket=tube([[0,-1.77],[.44,-1.77],[.59,-1.49],[.68,-.97],[.71,.08],[.88,.62],[1.19,1.18],[1.22,1.32],[1.08,1.33],[.66,.30],[0,.22]]);
  finish(pitch,stand.name+'OpticalJacket',[jacket],materials.paint);
  const mirror=tube([[.24,.56],[.41,.62],[.68,.86],[.99,1.27],[1.09,1.33],[1.09,1.38],[1.23,1.38],[1.24,1.29],[1.14,1.23],[.33,.61]]);
  const collar=tube([[.60,-1.08],[.67,-1.08],[.68,-.94],[.62,-.94]]);
  finish(pitch,stand.name+'MirrorAndCollar',[mirror,collar],materials.brass);
  const rearHatch=tube([[0,-1.94],[.34,-1.94],[.48,-1.84],[.48,-1.72],[0,-1.72]]);
  const ribs=[rearHatch];
  for(const ring of [-1.43,-1.30,-1.17]){
    const rib=tube([[.58,ring-.025],[.65,ring-.025],[.65,ring+.025],[.58,ring+.025]]);
    ribs.push(rib);
  }
  finish(pitch,stand.name+'RearHousing',ribs,materials.iron);
  const forks=[];
  for(const side of [-1,1]){
    const arm=B.MeshBuilder.CreateTube('hyperboloidCradle',{path:[
      new B.Vector3(.61,-.21,side*.31),new B.Vector3(.34,-.11,side*.83),new B.Vector3(-.11,.37,side*.87),
    ],radius:.16,tessellation:8},scene);
    forks.push(arm);
    const cap=B.MeshBuilder.CreateCylinder('hyperboloidTrunnion',{diameter:.63,height:.19,tessellation:18},scene);
    cap.rotation.x=Math.PI/2;cap.position.set(-.11,.37,side*.87);forks.push(cap);
  }
  finish(yaw,stand.name+'ElevationCradle',forks,materials.iron);
  const iris=tube([[0,.74],[.41,.74],[.45,.82],[.32,.91],[0,.91]]);
  finish(pitch,stand.name+'RecessedIris',[iris],materials.iron);
  const core=place(pitch,B.MeshBuilder.CreateSphere(stand.name+'Aperture',{diameter:.46,segments:16},scene),-.915,0,0);
  core.scaling.x=.37;
  const light=new B.StandardMaterial(stand.name+'Charge',scene);
  light.disableLighting=true;light.emissiveColor.set(.16,.04,.025);core.material=light;
  const muzzle=place(pitch,new B.TransformNode(stand.name+'Muzzle',scene),-1.4,0,0);
  return host.hyperboloid={host,stand,yaw,pitch,muzzle,light,charge:0,readyAt:0};
}

export function aimHyperboloid(rig,target){
  const B=BABYLON;
  const aim=B.Vector3.TransformCoordinates(target,B.Matrix.Invert(rig.stand.computeWorldMatrix(true)));
  aim.y-=rig.yaw.position.y+rig.pitch.position.y;
  rig.yaw.rotation.y=Math.atan2(aim.z,-aim.x);
  rig.pitch.rotation.z=-Math.atan2(aim.y,Math.hypot(aim.x,aim.z));
  return rig.muzzle.computeWorldMatrix(true).getTranslation();
}

export function mountTorpedoRack(ship,[x,y,z],{count,scale=1,yaw=0}){
  const B=BABYLON,scene=ship.getScene(),materials=finishes(scene);
  const name=ship.name+'TorpedoRack'+(ship.torpedoRacks?.length??0);
  const rack=place(ship,new B.TransformNode(name,scene),x,y,z);
  rack.rotation.y=yaw;
  rack.scaling.setAll(scale);
  const cans=[], stores=[];
  for(let i=0;i<count;i++){
    const z=(i-(count-1)/2)*1.12;
    const store=place(rack,new B.TransformNode(name+'Round'+i,scene),0,1.02,z);
    const alongDeck=(mesh,x=0)=>{
      mesh.rotation.z=Math.PI/2;
      mesh.position.x=x;
      return mesh;
    };
    const guide=alongDeck(casting(scene,[[0,-2.6],[.52,-2.6],[.52,-1.9],[.56,-1.75],[.56,-1.51],
      [.46,-1.51],[.46,-1.74],[0,-1.74]]));
    guide.position.set(0,1.02,z);
    cans.push(guide);
    const body=alongDeck(casting(scene,[[0,-1.90],[.42,-1.9],[.43,-1.68],[.43,1.91],
      [.39,2.12],[0,2.12]],16));
    const nose=alongDeck(casting(scene,[[.39,2.08],[.38,2.18],[.31,2.42],[.18,2.59],[0,2.69]],16));
    finish(store,store.name+'Bodies',[body],materials.body);
    finish(store,store.name+'Noses',[nose],materials.brass);
    const clamps=[-.95,1.17].map(x=>alongDeck(casting(scene,[[.43,-.13],[.48,-.13],[.49,-.075],
      [.49,.075],[.48,.13],[.43,.13]],12),x));
    for(const clamp of clamps){clamp.position.y=1.02;clamp.position.z=z;cans.push(clamp);}
    stores.push(store);
  }
  cans.push(casting(scene,[[0,-.05],[1.29,-.05],[1.29,.15],[.98,.22],[.86,.49],[1.21,.56],[1.21,.65],[0,.65]]));
  for(const x of [-1.08,1.08]){
    const beam=B.MeshBuilder.CreateBox('torpedoCradleBeam',{width:.54,height:.19,depth:count*1.12+.08},scene);
    beam.position.set(x,.58,0);
    cans.push(beam);
  }
  finish(rack,name+'Frame',cans,materials.paint);
  (ship.torpedoRacks??=[]).push({rack,count,stores});
}

export function releaseShipTorpedo(ship, target, dt) {
  const armament = ship.torpedoRacks?.find(entry=>entry.stores.length);
  if (!armament) return null;
  const B = BABYLON;
  const {rack,stores} = armament;
  const world = ship.computeWorldMatrix(true);
  const aim = B.Vector3.TransformCoordinates(target,B.Matrix.Invert(world)).subtract(rack.position);
  const bearing = Math.atan2(aim.z,-aim.x);
  const turn = Math.atan2(Math.sin(bearing-rack.rotation.y),Math.cos(bearing-rack.rotation.y));
  rack.rotation.y += Math.max(-.68*dt,Math.min(.68*dt,turn));
  if (Math.abs(turn) > .055) return null;
  rack.computeWorldMatrix(true);
  const round=stores.shift();
  round.computeWorldMatrix(true);
  round.setParent(null);
  return round;
}

// Shared by the flying ship and the longitudinal section in the atlas.
export function fitCruiserLens(root) {
  const B = BABYLON, scene = root.getScene(), paint = finishes(scene);
  const pad = B.MeshBuilder.CreateCylinder('lensBalcony', {
    diameterTop: 5.6, diameterBottom: 4.1, height: .85, tessellation: 28,
  }, scene);
  place(root, pad, -12, 21.075, 18);
  pad.material = paint.iron;
  const edge = B.MeshBuilder.CreateTorus('lensBalconyTrim', {diameter: 5.5, thickness: .16, tessellation: 28}, scene);
  place(pad, edge, 0, .39, 0);
  edge.material = paint.metal;
  const rig = mountHyperboloid(root, [-12, 21.5, 18]);
  rig.yaw.rotation.y = 1.12;
  rig.pitch.rotation.z = -.24;
  const glow = scene.onBeforeRenderObservable.add(() => {
    const v = scene.metadata?.hangarVoltage ?? 1;
    rig.light.emissiveColor.set(.12 + 1.9*v, .04 + .55*v, .025 + .13*v);
  });
  rig.stand.onDisposeObservable.addOnce(() => scene.onBeforeRenderObservable.remove(glow));
  return rig;
}
