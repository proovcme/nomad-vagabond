import {matchPaint,turnedMesh} from './bore.js';
import {trimShip} from '../content/fleetTrim.js';
import {fleetDeckMaterial} from './fleetFittings.js';
import {mountShipFlak} from './navalFittings.js';
import { installLiftPropellers } from './liftPropellers.js';
// Sky battleship «Колосс». Hull stations follow the published N3 reconstruction.
import { createLoftedHull, applyCruiserDeckMaterial } from './flightDeckCruiser.js';
import { paintShipSteel } from './serviceFinish.js';

export function buildHeavyBattleship(scene,shadowGenerator=null) {
  const B = BABYLON;
  const root = new B.TransformNode('colossusBattleship', scene);
  const mat = name => scene.getMaterialByName('cfCruiser' + name + 'Mat');
  const armor=paintShipSteel(scene,'colossusArmor','#213e56',{
    panels:[14.2,4.8],repair:[-63,1.9,9.6],patchSize:[9.2,3.4],tile:3,wear:.76,
  });
  const armorTexture=scene.getTextureByName('colossusArmorSurface')??new B.Texture('./assets/textures/nomad/colossus-armor.webp',scene);
  armorTexture.name='colossusArmorSurface';
  function paint(name,hex,roughness,metallic){
    const existing=scene.getMaterialByName(name);
    if(existing)return existing;
    const material=new B.PBRMaterial(name,scene);
    material.albedoColor=B.Color3.FromHexString(hex).toLinearSpace();
    material.roughness=roughness;
    material.metallic=metallic;
    material.albedoTexture=armorTexture;
    return material;
  }
  const timber=paint('colossusWeatheredTimber','#cfb992',.91,.04);
  timber.albedoTexture=fleetDeckMaterial(scene).albedoTexture;
  const keel=paintShipSteel(scene,'colossusOxide','#c55235',{
    panels:[13.2,4.0],repair:[24,-8.8,8],patchSize:[7,3.05],tile:0,wear:.7,
  });
  const shoulder=paint('colossusRolledArmor','#2b5266',.87,.21);
  const castArmor=paint('colossusCastArmor','#7498af',.83,.26);
  const shadowSteel=paint('colossusShadowSteel','#414e58',.87,.23);
  let fittings=scene.getMaterialByName('colossusSteelTrim');
  if(!fittings){
    fittings=new B.PBRMaterial('colossusSteelTrim',scene);
    fittings.albedoColor=B.Color3.FromHexString('#697c83').toLinearSpace();
    fittings.roughness=.80;fittings.metallic=.22;
  }
  const mats = {
    hull: armor,
    crimson: keel,
    white: mat('White'),
    deckSteel: timber,
  };

  // The sheer is almost level. The after deck rises behind the main bridge.
  const stations = [
    [-133,.12,9.78,-8.19],[-129.8,1.1,9.68,-8.48],[-116,4.39,9.21,-8.48],
    [-104,7.27,8.85,-8.48],[-90,10.05,8.44,-8.48],[-72,12.18,8.22,-8.48],
    [-51,14.06,8.22,-8.48],[-25,14.97,8.22,-8.48],[8,15.31,8.22,-8.48],
    [31,15.06,8.22,-8.48],[52,14.34,8.22,-8.48],[62,13.67,8.22,-8.48],
    [63,13.53,10.92,-8.48],[84,9.52,11.15,-8.48],[89,8.35,11.2,-5.7],
    [97,6.82,11.33,-3.96],[98,6.47,11.35,-1.49],[104,4.31,11.47,-.15],
  ].map(([x,w,y,k])=>({x,halfBeamTop:w,halfBeamMid:w*.955,halfBeamKeel:w*.21,yTop:y,yMid:Math.max(k+3.1,-.28),yKeel:k}));
  createLoftedHull(scene,'colossusHull',stations,mats,root,null,{decorate:false,solid:true,bowRake:2.2,platedDeck:true});

  let groups = new Map();
  const add = (finish, mesh, x, y, z) => {
    mesh.position.set(x, y, z);
    if (!groups.has(finish)) groups.set(finish, []);
    groups.get(finish).push(mesh);
    return mesh;
  };

  function drum(finish, x, y, z, rx, rz, height, taper = 1, sides = 14, rake = 0) {
    const m = B.MeshBuilder.CreateCylinder('colDrum', { height, diameterBottom: 2, diameterTop: 2 * taper, tessellation: sides }, scene);
    m.scaling.set(rx, 1, rz);
    m.rotation.z = rake;
    return add(finish, m, x, y, z);
  }

  function spar(finish, from, to, radius, endRadius = radius) {
    const a = B.Vector3.FromArray(from), b = B.Vector3.FromArray(to), axis = b.subtract(a);
    const m = B.MeshBuilder.CreateCylinder('colSpar', { height: axis.length(), diameterBottom: radius * 2, diameterTop: endRadius * 2, tessellation: 7 }, scene);
    m.rotationQuaternion = B.Quaternion.FromUnitVectorsToRef(B.Axis.Y, axis.normalize(), new B.Quaternion());
    const mid = a.add(b).scale(0.5);
    return add(finish, m, mid.x, mid.y, mid.z);
  }

  function house(finish, fore, aft, beam, bottom, top, cut, taper = 1, offset = 0) {
    const plan = [
      [fore, -beam * 0.6], [fore + cut, -beam], [aft - 0.9, -beam], [aft, -beam * 0.85],
      [aft, beam * 0.85], [aft - 0.9, beam], [fore + cut, beam], [fore, beam * 0.6],
    ];
    const center = (fore + aft) / 2, positions = [], indices = [];
    for (const [y, factor] of [[bottom, 1], [top, taper]]) {
      for (const [x, z] of plan) positions.push(center + (x - center) * factor, y, offset + z * factor);
    }
    for (let i = 0; i < 8; i++) {
      const next = (i + 1) % 8;
      indices.push(i, next, next + 8, i, next + 8, i + 8);
      if (i > 0 && i < 7) indices.push(8, 8 + i, 9 + i);
    }
    const mesh = new B.Mesh('colHouse', scene), data = new B.VertexData();
    data.positions = positions; data.indices = indices; data.normals = [];
    data.uvs = positions.flatMap((v, i) => (i % 3 === 0 ? [v / 12, (positions[i + 1] + positions[i + 2]) / 12] : []));
    B.VertexData.ComputeNormals(positions, indices, data.normals);
    data.applyToMesh(mesh);
    mesh.convertToFlatShadedMesh();
    const bridge=scene.metadata?.fleetExhibit&&offset===0&&fore<42;
    return add(bridge?'Bridge_'+finish:finish, mesh, 0, 0, 0);
  }

  function halfBreadth(station,y){
    const {halfBeamTop:deck,halfBeamMid:water,halfBeamKeel:keel,yTop,yMid,yKeel}=station;
    const upper=water+(deck-water)*.43;
    const shoulder=water*.84+keel*.16;
    const bilge=water*.48+keel*.52;
    const sections=[
      [yTop,deck],[yMid+(yTop-yMid)*.57,upper],[yMid,water],
      [yMid+(yKeel-yMid)*.41,shoulder],[yMid+(yKeel-yMid)*.74,bilge],[yKeel+.75,keel*.69],[yKeel,0]
    ];
    const next=sections.findIndex(([level])=>y>=level);
    const [high,outer]=sections[Math.max(0,next-1)], [low,inner]=sections[Math.max(0,next)];
    return high===low?outer:outer+(inner-outer)*(high-y)/(high-low);
  }

  const beltStations=stations.slice(3,-3);
  const beltProjection=index=>{
    const row=index-3;
    if(row<0||row>=beltStations.length)return 0;
    if(row===0||row===beltStations.length-1)return .024;
    return Math.min(1,(row+1)*.39,(beltStations.length-row)*.39);
  };

  function sidePlates(side){
    const positions=[],indices=[],uvs=[],normals=[];
    for(const [i,station] of beltStations.entries()){
      const projection=beltProjection(i+3);
      const {yTop}=station;
      const profile=[[yTop-.76,.035],[yTop-1.05,.31],[yTop-4.10,.38],[yTop-4.47,.04]];
      for(const [y,offset] of profile){
        positions.push(station.x,y,side*(halfBreadth(station,y)+offset*projection));
        uvs.push(station.x/38,y/12);
      }
      if(i===0)continue;
      for(let row=0;row<3;row++){
        const a=(i-1)*4+row,b=i*4+row;
        if(side===1)indices.push(a,b,a+1,b,b+1,a+1);
        else indices.push(a,a+1,b,b,a+1,b+1);
      }
    }
    B.VertexData.ComputeNormals(positions,indices,normals);
    const belt=new B.Mesh('colossusArmorStrake',scene),data=new B.VertexData();
    Object.assign(data,{positions,indices,uvs,normals});
    data.applyToMesh(belt);
    belt.convertToFlatShadedMesh();
    belt.material=shoulder;
    belt.parent=root;belt.receiveShadows=true;belt.isPickable=false;
    if(scene.metadata?.fleetExhibit)belt.material=shoulder.clone('Colossus belt');
  }
  for(const side of [-1,1]){
    sidePlates(side);
  }

  // The N3 study separates its narrow bridge, the broad stack and the two
  // open masts. They are individual masses, with clear deck between them.
  house('Hull',-29.1,-11,6.85,8.12,12.41,3.8,.93);
  house('Shoulder',-26.52,-11.2,6.3,12.33,17.42,3.2,.92);
  house('ShadowSteel',-23.9,-11.2,5.6,17.4,25.1,1.9,.95);
  house('Casting',-23.5,-11.6,4.6,25.05,31.66,1.8,.93);
  for(const side of [-1,1]){
    house('ShadowSteel',17.1,32.8,2.48,8.11,11.90,3.6,.91,side*11.87);
    house('Casting',18.2,29.1,2.34,11.61,12.41,2.14,.88,side*11.87);
    spar('ArmorTrim',[18.4,12.45,side*12.73],[24.43,12.45,side*12.73],.082);
    spar('ShadowSteel',[29.3,10.6,side*4.3],[24.72,27.28,0],.26,.14);
    spar('ShadowSteel',[84,11.05,side*3.4],[83.42,28,0],.21,.13);
    if(side===1)spar('DarkSteel',[83.42,28,0],[83.42,44.3,0],.15,.095);
    spar('DarkSteel',[83.42,32.35,0],[83.42,32.35,side*6.38],.16,.11);
    spar('DarkSteel',[83.42,43.6,0],[83.42,32.35,side*6.38],.04);
  }
  spar('DarkSteel',[24.72,8.2,0],[24.72,27.28,0],.36,.15);
  house('HullDark',18,60,6.47,8.12,11.76,3,.94);
  house('Shoulder',28,47,5.21,11.61,14.18,3,.86);
  // 3. Aft secondary 6-inch twin turrets flanking the funnel & quarterdeck
  for (const side of [-1, 1]) {
    for (const sx of [61, 75]) {
      const deck=sx===61?8.22:11.05;
      drum('HullDark', sx, deck+1.1, side * 8.44, 2.6, 2.4, 2.2);
      house('Hull', sx - 2.6, sx + 2.8, 2.3, deck+2.13, deck+4.24, 1.1, 0.85,side * 8.44);
      for (const bz of [-0.65, 0.65]) {
        spar('DarkSteel', [sx + 2.2, deck+3.46, side * 8.44 + bz], [sx + 8.6, deck+3.78, side * 8.44 + bz], 0.24, 0.16);
      }
    }
    // Guardrails follow the actual sheer. Rails and deck fittings expose the hull's scale.
    for(let i=1;i<stations.length-2;i++){
      const a=stations[i],b=stations[i+1],steps=Math.ceil((b.x-a.x)/4.1);
      const point=(t,h)=>[a.x+(b.x-a.x)*t,a.yTop+(b.yTop-a.yTop)*t+h,
        side*(a.halfBeamTop+(b.halfBeamTop-a.halfBeamTop)*t-.43)];
      for(let j=0;j<steps;j++)spar('DarkSteel',point(j/steps,.03),point(j/steps,1.11),.075);
      for(const h of [.51,1.08])spar('DarkSteel',point(0,h),point(1,h),.061);
    }
    for(const [x,inner,outer] of [[42,4.7,11.9]]){
      spar('ArmorTrim',[x,11.5,side*inner],[x,15.3,side*outer],.17);
      spar('DeckSteel',[x-1.37,15.36,side*outer],[x+1.37,15.36,side*outer],.13);

    }
    for(const [start,end] of [[-90,-74],[79,89]]){
      for(let x=start;x<=end;x+=4.3){
        const endIndex=stations.findIndex(station=>station.x>=x);
        const a=stations[endIndex-1],b=stations[endIndex],progress=(x-a.x)/(b.x-a.x);
        const drop=2.9, y=a.yTop+(b.yTop-a.yTop)*progress-drop;
        const near=halfBreadth(a,a.yTop-drop), far=halfBreadth(b,b.yTop-drop);
        const plating=.352*(beltProjection(endIndex-1)*(1-progress)+beltProjection(endIndex)*progress);
        const z=side*(near+(far-near)*progress+plating+.064);
        const frame=drum('ArmorTrim',x,y,z,.27,.27,.15,1,10);
        frame.rotation.x=Math.PI/2;
        const glass=drum('DarkSteel',x,y,z+side*.081,.18,.18,.05,1,10);
        glass.rotation.x=Math.PI/2;
      }
    }
    // Open cradles with a curved boat shell and slender davits aft of the bridge.
    const z=side*10.45;
    const launch=drum('HullDark',45,12.21,z,6.6,1.38,1.16,.92,18);
    launch.rotation.x=.02;
    drum('Brass',45,12.82,z,5.72,1.12,.11,1,16);
    for(const x of [40.2,50.6]){
      spar('DarkSteel',[x,8.2,side*11.6],[x,13.8,side*12.4],.22,.13);
      spar('DarkSteel',[x,13.8,side*12.4],[x,14.12,side*10.52],.155,.08);
      spar('DarkSteel',[x,14.1,side*10.52],[x,12.85,z],.07);
    }
    const deckAt=x=>{
      const i=stations.findIndex(s=>s.x>=x),a=stations[i-1],b=stations[i];
      return a.yTop+(b.yTop-a.yTop)*(x-a.x)/(b.x-a.x);
    };
    const anchor=(x,drop,z)=>[x,deckAt(x)-drop,side*z];
    const hawse=drum('ShadowSteel',...anchor(-116.8,1.66,4.41),.94,.58,.46,1,12);
    hawse.rotation.set(Math.PI/2,side*.32,0);
    spar('Casting',anchor(-116.79,1.9,4.42),anchor(-112.33,3.8,5.39),.22,.17);
    spar('Casting',anchor(-114.81,3.94,5.02),anchor(-112.58,3.8,5.39),.24,.16);
    spar('Casting',anchor(-112.58,3.8,5.39),anchor(-111.37,2.52,5.69),.24,.16);
    for(let i=0;i<9;i++){
      const x=-114.9+i*1.65;
      const link=drum('DarkSteel',...anchor(x,-.081,1.7+i*.25),.74,.19,.18,1,10);
      link.rotation.y=-side*.17;
    }
    drum('DarkSteel',...anchor(-99.8,-.25,3.95),1.9,1.08,.62);
  }

  const liftStations=[
    {x:-62,y:-10.08,offset:13.10,radius:9.5,anchorY:-2.8,anchorZ:8.05},
    {x:0,y:-10.22,offset:14.80,radius:10.9,anchorY:-2.6,anchorZ:8.70},
    {x:65,y:-10.04,offset:12.65,radius:9.15,anchorY:-2.5,anchorZ:7.93}
  ];
  // Batch the optional sky conversion separately for the drawing comparison.
  const airframe=new Map();
  const shipGroups=groups;groups=airframe;
  for(const {x,y,offset,anchorY,anchorZ} of liftStations){
    for(const side of [-1,1]){
      const profile=[[.87,-.16],[1.50,.21],[2.04,.89],[2.32,1.78],[2.30,2.55],[1.60,3.34],[.90,3.61],[0,3.72]];
      const pod=B.MeshBuilder.CreateLathe('colArmoredGearcase',{
        shape:profile.map(([r,h])=>new B.Vector3(r,h,0)),tessellation:18
      },scene);
      pod.scaling.x=2.33;
      add('ShadowSteel',pod,x,y+.65,side*offset);
      const support=B.MeshBuilder.CreateTube('colPropulsionSupport',{
        path:[[x+1,anchorY+2,side*anchorZ],[x+.5,y+6.2,side*(offset-2.35)],[x,y+3.8,side*offset]]
          .map(v=>B.Vector3.FromArray(v)),
        radiusFunction:i=>[1.8,1.47,.89][i],tessellation:10,cap:B.Mesh.CAP_ALL
      },scene);
      add('Hull',support,0,0,0);
      for(const shift of [-3.8,3.8]){
        spar('ArmorTrim',[x+shift*.8,anchorY+1.6,side*anchorZ],[x+shift,y+2.88,side*offset],.29,.21);
      }
      for(const height of [2.48,2.72,2.96]){
        spar('Casting',[x-1.36,y+height,side*(offset+2.28)],[x+1.36,y+height,side*(offset+2.28)],.073);
      }
    }
  }

  groups=shipGroups;
  // Capped tripod, tiered observation platform and aft rigging.
  for(const [x,y,r] of [[24.72,27.28,2.13],[83.42,32.35,2.47]]){
    drum('HullDark',x,y,0,r,r*.81,.38);
    drum('ArmorTrim',x,y+.22,0,r*1.06,r*.87,.143);
    for(let j=0;j<12;j++){
      const at=(a,h)=>[x+r*Math.cos(a),y+h,r*.81*Math.sin(a)];
      const a=j*Math.PI/6;
      spar('Casting',at(a,.26),at(a,1.15),.056);
      spar('ArmorTrim',at(a,1.15),at(a+Math.PI/6,1.15),.06);
    }
  }
  for(const sign of [-1,1]){
    spar('DarkSteel',[83.42,41.71,0],[99.1,11.5,sign*2.72],.046);
    spar('DarkSteel',[24.72,27.34,0],[38.11,14.01,sign*3.08],.053);
  }

  // Crimson battle ensign streaming from the aft mast
  const flag = B.MeshBuilder.CreateRibbon('colossusEnsign', {
    pathArray: [
      [[83.42,44.2,0],[87.4,43.78,.47],[91.8,44.18,-.39]],
      [[83.42,41.15,0],[87.4,41.69,.47],[91.3,42.33,-.39]],
    ].map(row => row.map(p => B.Vector3.FromArray(p))),
    sideOrientation: B.Mesh.DOUBLESIDE,
  }, scene);
  add('Crimson', flag, 0, 0, 0);

  // Merge static batches by material
  const finishes={Hull:mats.hull,ArmorTrim:fittings,Casting:castArmor,ShadowSteel:shadowSteel,Shoulder:shoulder};
  for (const [finish, meshes] of [...groups,...airframe]) {
    const batch = B.Mesh.MergeMeshes(meshes, true, true);
    if (!batch) continue;
    batch.name = (airframe.get(finish)===meshes?'liftSupport':'colossus') + finish;
    const name=finish.replace(/^Bridge_/,'');
    const material=finishes[name]??mat(name)??mats.hull;
    batch.material=name===finish?material:material.clone(batch.name);
    if(finish==='DeckSteel')applyCruiserDeckMaterial(batch,batch.material);
    batch.parent = root;
    batch.isPickable = false;
    batch.receiveShadows = true;
  }

  // Existing gallery animation pivots follow the revised silhouette.
  root.mainTurrets = [];
  const turretSpecs = [
    { id: 'A', x: -61.57, y: 8.86, elev: 0.01 },
    { id: 'B', x: -40.71, y: 11.84, elev: 0.01 },
    { id: 'X', x: -1.05, y: 9.67, elev: 0.01 },
  ];
  for (const t of turretSpecs) {
    const barbH = t.y - 7.8 + .17;
    const barb = B.MeshBuilder.CreateCylinder(`colBarb_${t.id}`, { diameter: 13.45, height: barbH, tessellation: 20 }, scene);
    barb.parent = root; barb.position.set(t.x, 7.8 + barbH * 0.5, 0); barb.material = mats.hull; barb.isPickable = false;

    const yawPivot = new B.TransformNode(`colTurretYaw_${t.id}`, scene);
    yawPivot.parent = root;
    yawPivot.position.set(t.x, t.y, 0);
    // Keep trim and caps attached when fitting the whole silhouette.
    yawPivot.scaling.set(.91,.76,.82);
    const rest=t.id==='X'?2.17:0;
    yawPivot.rotation.y=rest;

    // The armored faces rise out of a narrow turret ring, then fold into a raked roof.
    const lower=[[-6.68,-3.62],[-5.02,-5.04],[4.48,-4.83],[5.76,-3.32],[5.76,3.32],[4.48,4.83],[-5.02,5.04],[-6.68,3.62]];
    const shoulder=[[-7.42,-4.04],[-5.89,-5.60],[5.07,-5.19],[6.5,-3.54],[6.5,3.54],[5.07,5.19],[-5.89,5.60],[-7.42,4.04]];
    const upper=[[-6.17,-3.68],[-4.83,-5.08],[4.75,-4.87],[6.20,-3.4],[6.20,3.4],[4.75,4.87],[-4.83,5.08],[-6.17,3.68]];
    const roof=[[-4.95,-2.88],[-3.75,-4.43],[4.52,-4.06],[5.78,-2.83],[5.78,2.83],[4.52,4.06],[-3.75,4.43],[-4.95,2.88]];
    const positions=[],indices=[],uvs=[],normals=[];
    for(const [plan,y] of [[lower,.16],[shoulder,1.04],[upper,4.38],[roof,5.53]])for(const [x,z] of plan){
      positions.push(x*1.25,y,z*1.50);uvs.push(x*.033,z*.06+y*.09);
    }
    for(let row=0;row<3;row++)for(let i=0;i<8;i++){
      const a=row*8+i,b=row*8+(i+1)%8;
      indices.push(a,b,a+8,b,b+8,a+8);
    }
    for(let i=1;i<7;i++)indices.push(24,24+i,25+i);
    B.VertexData.ComputeNormals(positions,indices,normals);
    const shell=new B.Mesh('colTurretBody_'+t.id,scene),vd=new B.VertexData();
    const colors=Array.from({length:positions.length/3},(_,i)=>{
      const shade=(i<8?.76:i<16?.87:.93)+(i%3)*.025;
      return [shade,shade,shade+.01,1];
    }).flat();
    Object.assign(vd,{positions,indices,uvs,normals,colors});vd.applyToMesh(shell);
    shell.convertToFlatShadedMesh();shell.parent=yawPivot;
    shell.material=scene.metadata?.fleetExhibit?castArmor.clone('colTurretArmor_'+t.id):castArmor;
    shell.isPickable=false;shell.receiveShadows=true;

    const pitchPivot = new B.TransformNode(`colTurretPitch_${t.id}`, scene);
    pitchPivot.parent = yawPivot;
    pitchPivot.position.set(-8.4, 3.0, 0);
    pitchPivot.rotation.z = -t.elev;

    const bParts = [], faces=[];
    for (const bz of [-3.3, 0, 3.3]) {
      const apron=B.MeshBuilder.CreateBox('colTurretMantlet',{width:.44,height:2.35,depth:2.57},scene);
      apron.position.set(-8.15,3.12,bz);apron.rotation.z=-.28;faces.push(apron);
      const sleeve = B.MeshBuilder.CreateCylinder('colBarrelSleeve',{diameterTop:1.52,diameterBottom:2.2,height:4.43,tessellation:12},scene);
      sleeve.position.set(-1.68,0,bz);sleeve.rotation.z=Math.PI*.5;bParts.push(sleeve);
      const barrel = turnedMesh(scene,'colRecessedBarrel',[
        [0,0],[.66,0],[.52,5.3],[.41,21.85],[.47,22.34],[.47,22.75],[.43,22.79,1.3],
        [.26,22.79,1.3],[.24,22.74,.22],[.24,20.54,.018],[0,20.54,.01]],24);
      barrel.position.z=bz;barrel.rotation.z=Math.PI*.5;bParts.push(barrel);
    }
    const hatch=B.MeshBuilder.CreateCylinder('colRoofHatch',{diameter:1.23,height:.23,tessellation:10},scene);
    hatch.position.set(3.18,5.63,2.02);faces.push(hatch);
    const hood=B.MeshBuilder.CreateBox('colTurretRangefinder',{width:1.56,height:.64,depth:1.91},scene);
    hood.rotation.z=.23;
    hood.position.set(1.87,5.78,-2.9);faces.push(hood);
    const mantlets=B.Mesh.MergeMeshes(faces,true,true);
    mantlets.name='colTurretMantlets_'+t.id;mantlets.parent=yawPivot;
    mantlets.material=scene.metadata?.fleetExhibit?mat('HullDark').clone('colTurretMantletMat_'+t.id):mat('HullDark');mantlets.isPickable=false;
    const barMerged = B.Mesh.MergeMeshes(matchPaint(bParts), true, true);
    if (barMerged) {
      barMerged.name = `colTurretBarrels_${t.id}`;
      barMerged.parent = pitchPivot;
      barMerged.material = castArmor;
      barMerged.isPickable = false;
    }
    root.mainTurrets.push({ id: t.id, yawPivot, pitchPivot, rest, baseElev: t.elev });
  }

  for(const side of [-1,1]){
    mountShipFlak(root,[23,12.40,side*11.87],{scale:1.42,gallery:true});
    mountShipFlak(root,[54,8.23,side*12.71],{scale:1.31});
  }

  // 6. Three Destructible Combat Subsystems (for Dover Convoy mission & torpedo/bomb strikes!)
  root.subsystems = [
    { id: 'bow_battery',  name: 'Носовая батарея ГК', localPos: new B.Vector3(-52, 14, 0), hp: 220, maxHp: 220, alive: true },
    { id: 'citadel',      name: 'Цитадель и мостик',  localPos: new B.Vector3( 28, 26, 0), hp: 260, maxHp: 260, alive: true },
    { id: 'propulsion',   name: 'Кормовые турбины',   localPos: new B.Vector3( 62, 16, 0), hp: 220, maxHp: 220, alive: true },
  ];
  root.hp = 900;
  root.maxHp = 900;
  root.alive = true;

  root.liftDrive=installLiftPropellers(root,liftStations,{mount:shadowSteel,blade:mat('White')});
  if(shadowGenerator)for(const mesh of root.getChildMeshes()){
    mesh.receiveShadows=true;
    shadowGenerator.addShadowCaster(mesh,false);
  }
  root.scaling.setAll(250/237);
  trimShip(root,stations,'colossus');
  return root;
}

export function mountBattleshipExhaust(ship,texture){
  if(!texture)return null;
  const B=BABYLON,scene=ship.getScene();
  const outlet=new B.TransformNode('colossusFunnelOutlet',scene);
  outlet.parent=ship;
  outlet.position.set(37.2,24.09,0);
  const wake=new B.ParticleSystem('colossusFunnelWake',92,scene);
  wake.particleTexture=texture;
  wake.emitter=outlet;
  wake.minEmitBox.set(-1.6,0,-1.25);
  wake.maxEmitBox.set(1.6,.35,1.25);
  wake.direction1.set(8.0,3.6,-1.0);
  wake.direction2.set(14.4,5.8,1.25);
  wake.minLifeTime=3.4;wake.maxLifeTime=5.2;wake.emitRate=17;
  wake.minSize=4.9;wake.maxSize=6.7;
  wake.minAngularSpeed=-.15;wake.maxAngularSpeed=.22;
  wake.addSizeGradient(0,.82);wake.addSizeGradient(1,3.75);
  wake.addColorGradient(0,new B.Color4(.16,.18,.21,.79));
  wake.addColorGradient(.45,new B.Color4(.26,.28,.30,.47));
  wake.addColorGradient(1,new B.Color4(.46,.44,.42,0));
  wake.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;
  ship.onDisposeObservable.addOnce(()=>wake.dispose(false));
  wake.start();
  return wake;
}
