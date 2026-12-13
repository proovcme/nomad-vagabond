import {trimShip} from '../content/fleetTrim.js';
import {fleetDeckMaterial} from './fleetFittings.js';
import {mountShipFlak} from './navalFittings.js';
import { installLiftPropellers } from './liftPropellers.js';
/**
 * Interwar Sky-Battleship «Колосс» (inspired by HMS Nelson / Rodney, 1927):
 * Three forward turrets, a compact citadel bridge, a tripod mast and a single funnel aft.
 * Built with lofted hull, flat-shaded beveled deckhouses, batched materials, and destructible subsystems.
 */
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

  // Raked stem, gently rising forecastle and a visibly stepped-down quarterdeck.
  const stations = [
    [-133,.12,10.62,-.8],[-127,1.96,10.24,-4.2],[-116,4.75,9.71,-7.6],
    [-104,8.16,9.26,-10.7],[-90,11.73,8.92,-12.6],[-72,14.8,8.62,-14.35],
    [-51,17.36,8.36,-15.5],[-25,18.15,8.22,-15.8],[8,18.3,8.22,-15.78],
    [31,18.2,8.22,-15.39],[52,17.76,8.21,-14.36],[67,16.36,8.2,-13.1],
    [72,15.33,6.37,-12.2],[84,11.86,6.39,-10.31],[92,8.9,6.58,-8.03],
    [99,5.12,6.76,-5.6],[102,2.37,6.88,-3.85],[104,.46,6.96,-2.45],
  ].map(([x,w,y,k])=>({x,halfBeamTop:w,halfBeamMid:w*.80,halfBeamKeel:w*.21,yTop:y,yMid:Math.max(k+.96,-4.8),yKeel:k}));
  createLoftedHull(scene,'colossusHull',stations,mats,root,null,{decorate:false,solid:true,bowRake:4.85,skin:null,platedDeck:true});

  const groups = new Map();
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
    return add(finish, mesh, 0, 0, 0);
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

  // The projecting armored conning tower and the bridge share a single sloped base.
  house('Hull',-4,55,13.4,8.12,13.34,7.6,.97);
  house('ShadowSteel',1,51.4,12.8,13.31,16.34,6.4,.94);
  house('Shoulder',9,46,8.82,16.30,24.48,5.5,.89);
  drum('Shoulder',8.1,19.38,0,6.44,7.36,8.2,.79,18,-.08);
  drum('Casting',7.83,23.62,0,5.20,6.12,.98,.94,18,-.08);
  house('ShadowSteel',11.2,41.3,8.31,24.43,26.14,3.4);
  house('Shoulder',10.6,42.4,8.69,26.10,26.59,3.8,.97);
  house('Casting',15.4,31.2,5.58,26.49,31.66,3.1,.78);
  drum('HullDark',20.91,32.67,0,2.93,2.21,2.25,.74,16);
  spar('ArmorTrim',[20.59,33.25,-5.1],[20.59,33.25,5.1],.51,.46);
  for(const side of [-1,1]){
    const optic=drum('Casting',20.59,33.25,side*5.01,.87,.64,1.29,.88,12);
    optic.rotation.x=Math.PI/2;
    house('ShadowSteel',7,32.8,3.45,8.11,11.90,5.6,.91,side*14.7);
    house('Casting',12.5,29.1,2.86,11.61,12.41,3.14,.88,side*14.7);
    spar('ArmorTrim',[14.4,12.45,side*15.73],[24.43,12.45,side*15.73],.082);
  }
  // Tripod mast seated on the bridge shoulders. The lookout has a small enclosed cab.
  for(const side of [-1,1])spar('ShadowSteel',[33.6,24.9,side*6.1],[40.66,40.1,0],.53,.20);
  spar('DarkSteel',[41,23.6,0],[40.82,50.1,0],.51,.12);
  drum('ShadowSteel',40.64,39.30,0,1.79,1.96,2.14,.81,12);
  drum('Casting',40.64,40.56,0,1.77,1.96,.42,.94,12);
  spar('DarkSteel',[40.72,43.2,-8.2],[40.72,43.2,8.2],.18,.13);
  for(const side of [-1,1]){
    spar('DarkSteel',[40.72,43.25,side*7.92],[40.83,49.82,0],.045);
    spar('DarkSteel',[40.72,43.25,side*7.92],[77,11.1,side*3.5],.042);
  }
  // A single dark-rimmed funnel rises aft of the bridge.
  house('HullDark',47.5,66,6.87,8.1,13.2,2.7,.89);
  drum('Hull',55.71,18.94,0,4.0,3.27,11.96,.88,22,-.14);
  drum('Shoulder',56.18,22.73,0,3.72,3.04,.41,.98,22,-.14);
  drum('DarkSteel',56.42,24.99,0,3.86,3.14,1.21,.94,22,-.14);
  drum('ShadowSteel',56.42,25.66,0,2.99,2.42,.10,.96,22,-.14);
  spar('ArmorTrim',[52.71,13.3,0],[53.63,24.38,0],.23,.19);

  // 3. Aft secondary 6-inch twin turrets flanking the funnel & quarterdeck
  for (const side of [-1, 1]) {
    for (const sx of [61, 75]) {
      const deck=sx===61?8.21:6.37;
      drum('HullDark', sx, deck+1.1, side * 9.8, 2.6, 2.4, 2.2);
      house('Hull', sx - 2.6, sx + 2.8, 2.3, deck+2.13, deck+4.24, 1.1, 0.85,side * 9.8);
      for (const bz of [-0.65, 0.65]) {
        spar('DarkSteel', [sx + 2.2, deck+3.46, side * 9.8 + bz], [sx + 8.6, deck+3.78, side * 9.8 + bz], 0.24, 0.16);
      }
    }
    // Slit glazing sits below the projecting visor.
    for(const x of [17.1,19.9,22.7,25.5,28.3,31.1,33.9,36.7]){
      spar('DarkSteel',[x-.85,25.44,side*8.36],[x+.85,25.44,side*8.36],.31,.31);
    }
    for(const x of [19.9,25.5,31.1]){
      spar('AmberGlow',[x-.27,25.36,side*8.66],[x+.27,25.36,side*8.66],.064);
    }
    spar('DarkSteel',[15.65,27.34,side*8.33],[40.38,27.34,side*8.33],.055);
    for(let x=15.65;x<41;x+=3.4)spar('ArmorTrim',[x,26.52,side*8.33],[x,27.34,side*8.33],.046);
    // Guardrails follow the actual sheer. Rails and deck fittings expose the hull's scale.
    for(let i=1;i<stations.length-2;i++){
      const a=stations[i],b=stations[i+1],steps=Math.ceil((b.x-a.x)/4.1);
      const point=(t,h)=>[a.x+(b.x-a.x)*t,a.yTop+(b.yTop-a.yTop)*t+h,
        side*(a.halfBeamTop+(b.halfBeamTop-a.halfBeamTop)*t-.43)];
      for(let j=0;j<steps;j++)spar('DarkSteel',point(j/steps,.03),point(j/steps,1.11),.075);
      for(const h of [.51,1.08])spar('DarkSteel',point(0,h),point(1,h),.061);
    }
    for(const [x,inner,outer] of [[11.5,10.7,13.9],[27,10,15.8],[42,10.1,14.9]]){
      spar('ArmorTrim',[x,13.4,side*inner],[x,15.3,side*outer],.17);
      spar('DeckSteel',[x-1.37,15.36,side*outer],[x+1.37,15.36,side*outer],.13);
      spar('DarkSteel',[x-1.37,16.24,side*outer],[x+1.37,16.24,side*outer],.048);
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
    {x:-62,y:-16.78,offset:13.10,radius:9.5,anchorY:-7.80,anchorZ:8.05},
    {x:0,y:-17.35,offset:14.80,radius:10.9,anchorY:-8.10,anchorZ:8.70},
    {x:65,y:-14.68,offset:12.65,radius:9.15,anchorY:-6.50,anchorZ:7.93}
  ];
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

  // Crimson battle ensign streaming from the aft mast
  const flag = B.MeshBuilder.CreateRibbon('colossusEnsign', {
    pathArray: [
      [[40.82,49.9,0],[44.8,49.48,.47],[49.2,49.88,-.39]],
      [[40.82,46.85,0],[44.8,47.39,.47],[48.7,48.03,-.39]],
    ].map(row => row.map(p => B.Vector3.FromArray(p))),
    sideOrientation: B.Mesh.DOUBLESIDE,
  }, scene);
  add('Crimson', flag, 0, 0, 0);

  // Merge static batches by material
  const finishes={Hull:mats.hull,ArmorTrim:fittings,Casting:castArmor,ShadowSteel:shadowSteel,Shoulder:shoulder};
  for (const [finish, meshes] of groups) {
    const batch = B.Mesh.MergeMeshes(meshes, true, true);
    if (!batch) continue;
    batch.name = 'colossus' + finish;
    batch.material=finishes[finish]??mat(finish)??mats.hull;
    if(finish==='DeckSteel')applyCruiserDeckMaterial(batch,batch.material);
    batch.parent = root;
    batch.isPickable = false;
    batch.receiveShadows = true;
  }

  // 4. THREE Animated All-Forward Triple 16-inch Main Turrets (A, B, X — exact HMS Nelson silhouette!)
  root.mainTurrets = [];
  const turretSpecs = [
    { id: 'A', x: -74, y: 9.88, elev: 0.12 },
    { id: 'B', x: -47, y: 15.5, elev: 0.14 },
    { id: 'X', x: -18, y: 10.8, elev: 0.10 },
  ];
  for (const t of turretSpecs) {
    const barbH = Math.max(1.6, t.y - 7.8);
    const barb = B.MeshBuilder.CreateCylinder(`colBarb_${t.id}`, { diameter: 16.4, height: barbH, tessellation: 20 }, scene);
    barb.parent = root; barb.position.set(t.x, 7.8 + barbH * 0.5, 0); barb.material = mats.hull; barb.isPickable = false;

    const yawPivot = new B.TransformNode(`colTurretYaw_${t.id}`, scene);
    yawPivot.parent = root;
    yawPivot.position.set(t.x, t.y, 0);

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
    shell.convertToFlatShadedMesh();shell.parent=yawPivot;shell.material=castArmor;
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
      const barrel = B.MeshBuilder.CreateLathe('colRecessedBarrel',{
        shape:[[0,0],[.66,0],[.52,5.3],[.41,21.85],[.47,22.34],[.47,22.78],[.25,22.79],
          [.24,22.12],[0,22.12]].map(([r,y])=>new B.Vector3(r,y,0)),tessellation:14
      },scene);
      barrel.position.z=bz;barrel.rotation.z=Math.PI*.5;bParts.push(barrel);
    }
    const hatch=B.MeshBuilder.CreateCylinder('colRoofHatch',{diameter:1.23,height:.23,tessellation:10},scene);
    hatch.position.set(3.18,5.63,2.02);faces.push(hatch);
    const hood=B.MeshBuilder.CreateBox('colTurretRangefinder',{width:1.56,height:.64,depth:1.91},scene);
    hood.rotation.z=.23;
    hood.position.set(1.87,5.78,-2.9);faces.push(hood);
    const mantlets=B.Mesh.MergeMeshes(faces,true,true);
    mantlets.name='colTurretMantlets_'+t.id;mantlets.parent=yawPivot;
    mantlets.material=mat('HullDark');mantlets.isPickable=false;
    const barMerged = B.Mesh.MergeMeshes(bParts, true, true);
    if (barMerged) {
      barMerged.name = `colTurretBarrels_${t.id}`;
      barMerged.parent = pitchPivot;
      barMerged.material = castArmor;
      barMerged.isPickable = false;
    }
    root.mainTurrets.push({ id: t.id, yawPivot, pitchPivot, baseElev: t.elev });
  }

  for(const side of [-1,1]){
    mountShipFlak(root,[23,12.40,side*14.7],{scale:1.42,gallery:true});
    mountShipFlak(root,[54,8.23,side*15.8],{scale:1.31});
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
  trimShip(root,stations,'colossus');
  return root;
}

export function mountBattleshipExhaust(ship,texture){
  if(!texture)return null;
  const B=BABYLON,scene=ship.getScene();
  const outlet=new B.TransformNode('colossusFunnelOutlet',scene);
  outlet.parent=ship;
  outlet.position.set(56.55,25.71,0);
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
