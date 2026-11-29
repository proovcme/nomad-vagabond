import {fleetDeckMaterial} from './fleetFittings.js';
import {mountShipFlak} from './navalFittings.js';
import { installLiftPropellers } from './liftPropellers.js';
/**
 * Interwar Sky-Battleship «Колосс» (inspired by HMS Nelson / Rodney, 1927):
 * Three forward turrets, a compact citadel bridge, a tripod mast and a single funnel aft.
 * Built with lofted hull, flat-shaded beveled deckhouses, batched materials, and destructible subsystems.
 */
import { createLoftedHull, applyCruiserDeckMaterial } from './flightDeckCruiser.js';

export function buildHeavyBattleship(scene) {
  const B = BABYLON;
  const root = new B.TransformNode('colossusBattleship', scene);
  const mat = name => scene.getMaterialByName('cfCruiser' + name + 'Mat');
  let armor=scene.getMaterialByName('colossusArmor');
  if(!armor){
    armor=new B.PBRMaterial('colossusArmor',scene);
    armor.albedoColor=B.Color3.FromHexString('#64757e').toLinearSpace();
    armor.albedoTexture=mat('HullDark')?.albedoTexture;
    armor.bumpTexture=mat('HullDark')?.bumpTexture;
    armor.metallic=.17;armor.roughness=.84;
  }
  const timber=fleetDeckMaterial(scene);
  let fittings=scene.getMaterialByName('colossusSteelTrim');
  if(!fittings){
    fittings=new B.PBRMaterial('colossusSteelTrim',scene);
    fittings.albedoColor=B.Color3.FromHexString('#697c83').toLinearSpace();
    fittings.roughness=.80;fittings.metallic=.22;
  }
  const mats = {
    hull: armor || mat('Hull'),
    crimson: mat('Crimson') || mat('HullDark'),
    white: mat('White'),
    deckSteel: timber,
  };
  let castArmor=scene.getMaterialByName('colossusCastArmor');
  if(!castArmor){
    castArmor=new B.PBRMaterial('colossusCastArmor',scene);
    castArmor.albedoColor=B.Color3.FromHexString('#535f69').toLinearSpace();
    castArmor.roughness=.83;
    castArmor.metallic=.28;
  }

  // A finer forebody and a rounded, compact stern separate the Nelson profile from the carrier.
  const stations = [
    [-123,.13,15.0,-1.4],[-119,2.48,14.4,-5.2],[-110,5.71,13.2,-9.5],
    [-99,9.68,11.8,-13.1],[-84,14.4,10.2,-17.1],[-68,17.8,9.1,-18.6],
    [-50,19.32,8.54,-19.4],[-23,20.4,8.21,-19.8],[10,20.6,8.22,-19.81],
    [32,20.46,8.21,-19.3],[52,19.86,8.22,-18.1],[72,17.17,8.35,-15.4],
    [84,13.44,8.43,-12.6],[92,9.55,8.48,-8.18],[98,6.16,8.54,-6.12],
    [101,2.77,8.55,-4.25],[102,.32,8.55,-3.81],
  ].map(([x,w,y,k])=>({x,halfBeamTop:w,halfBeamMid:w*.91,halfBeamKeel:w*.37,yTop:y,yMid:-1.32,yKeel:k}));
  createLoftedHull(scene,'colossusHull',stations,mats,root,null,{decorate:false,bowRake:10.7,platedDeck:true});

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

  // Beveled armor strakes slightly proud of the main shell.
  for(const side of [-1,1]){
    const armorRows=stations.slice(3,-3);
    const positions=[],indices=[],uvs=[],normals=[];
    for(const [i,{x,yTop,halfBeamTop}] of armorRows.entries()){
      const projection=i===0||i===armorRows.length-1?.08:.92;
      for(const [drop,width,edge] of [[.76,.994,.02],[1.42,.991,projection],[5.51,.969,projection],[6.42,.949,.02]]){
        positions.push(x,yTop-drop,side*(halfBeamTop*width+edge));
        uvs.push(x/30,drop/8);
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
    add('Hull',belt,0,0,0);
  }

  // Broad lower deckhouses define the silhouette before it rises into the citadel.
  house('Hull',7,50,12.4,8.12,12.7,5.3,.95);
  house('HullDark',12,56,10.7,12.62,15.3,4.1,.965);
  house('DeckSteel',11.6,56.4,11.32,15.34,15.67,4.1);
  house('Hull',17.2,41.4,7.27,15.62,21.25,2.94,.82);
  house('HullDark',16.3,42.1,8.03,21.24,22.08,2.52,.96);
  house('ArmorTrim',18.5,39.7,6.5,22.02,25.21,2.94,.90);
  house('DarkSteel',17.96,40.3,6.99,25.25,25.58,2.92);
  house('Casting',21.1,32,5.76,25.51,30.10,2.1,.67);
  drum('HullDark',24.4,31.31,0,2.85,2.3,2.54,.74,16);
  spar('ArmorTrim',[24.1,32.17,-4.47],[24.1,32.17,4.47],.51,.46);
  for(const side of [-1,1]){
    const optic=drum('Casting',24.1,32.17,side*4.28,.87,.64,1.29,.88,12);
    optic.rotation.x=Math.PI/2;
    house('HullDark',9,28.3,2.84,8.16,11.67,3.3,.89,side*14.7);
    house('Casting',12.5,26.1,2.20,11.47,12.41,2.24,.79,side*14.7);
    spar('ArmorTrim',[14.4,12.45,side*15.73],[24.43,12.45,side*15.73],.082);
  }
  // Slim tripod and rigging keep the mass low against the silhouette.
  for(const side of [-1,1])spar('DarkSteel',[39,20.9,side*4.6],[45,38.9,0],.28,.081);
  spar('DarkSteel',[45,24.6,0],[46.03,46.1,0],.38,.115);
  spar('DarkSteel',[45.40,40.1,-6.6],[45.40,40.1,6.6],.14,.12);
  for(const side of [-1,1]){
    spar('DarkSteel',[45.39,40.27,side*6.3],[46,45.82,0],.036);
    spar('DarkSteel',[45.39,40.27,side*6.3],[72,12.1,side*3.5],.038);
  }
  // A single dark-rimmed funnel rises aft of the bridge.
  house('HullDark',47.5,66,6.87,8.1,13.2,2.7,.89);
  drum('Hull',55.71,18.94,0,3.45,2.77,11.96,.87,22,-.14);
  drum('DarkSteel',56.42,24.99,0,3.2,2.65,1.21,.94,22,-.14);
  const soot=drum('Casting',56.42,25.66,0,2.60,2.16,.10,.96,22,-.14);
  soot.rotation.z=-.14;
  spar('ArmorTrim',[52.71,13.3,0],[53.63,24.38,0],.23,.19);

  // 3. Aft secondary 6-inch twin turrets flanking the funnel & quarterdeck
  for (const side of [-1, 1]) {
    for (const sx of [61, 75]) {
      drum('HullDark', sx, 9.4, side * 9.8, 2.6, 2.4, 2.2);
      house('Hull', sx - 2.6, sx + 2.8, 2.3, 10.4, 12.6, 1.1, 0.85,side * 9.8);
      for (const bz of [-0.65, 0.65]) {
        spar('DarkSteel', [sx + 2.2, 11.6, side * 9.8 + bz], [sx + 8.6, 12.1, side * 9.8 + bz], 0.24, 0.16);
      }
    }
    // The bridge's side glazing follows the taper below the projecting visor.
    const bridgeGlass = B.MeshBuilder.CreateBox('colBridgeGlass',{width:14.3,height:.94,depth:.12},scene);
    bridgeGlass.rotation.x=side*.19;
    add('DarkSteel',bridgeGlass,29.36,24.23,side*6.10);
    for(const x of [23.8,27.45,33.92]){
      const pane=B.MeshBuilder.CreateBox('colBridgeLamp',{width:.67,height:.23,depth:.07},scene);
      pane.rotation.x=side*.19;
      add('AmberGlow',pane,x,24.08,side*6.19);
    }
    for(let k=0;k<7;k++){
      const x=22.6+k*2.23;
      spar('ArmorTrim',[x,23.75,side*6.26],[x,24.72,side*6.07],.054);
    }
    const bridgeWalk=[18.55,41.14];
    spar('DarkSteel',[bridgeWalk[0],22.84,side*7.12],[bridgeWalk[1],22.84,side*7.12],.055);
    for(let x=19.4;x<41;x+=3.4)spar('ArmorTrim',[x,22.04,side*7.12],[x,22.84,side*7.12],.046);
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
        const beam=a.halfBeamTop+(b.halfBeamTop-a.halfBeamTop)*progress;
        const z=side*(beam*.986+.38);
        const y=a.yTop+(b.yTop-a.yTop)*progress-2.9;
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
    // Anchor lead runs flush along the foredeck.
    for(let i=0;i<9;i++){
      const x=-108+i*1.54,y=13.09-i*.19,z=side*(1.25+i*.25);
      const link=drum('DarkSteel',x,y,z,.74,.19,.18,1,10);
      link.rotation.y=-side*.17;
    }
    drum('DarkSteel',-94.9,11.45,side*3.35,1.9,1.08,.45);

  }

  // Crimson battle ensign streaming from the aft mast
  const flag = B.MeshBuilder.CreateRibbon('colossusEnsign', {
    pathArray: [
      [[46.03,45.8,0],[49.01,45.55,.3],[52.5,45.8,-.32]],
      [[46.03,43.6,0],[49.01,44.02,.3],[52.1,44.59,-.32]],
    ].map(row => row.map(p => B.Vector3.FromArray(p))),
    sideOrientation: B.Mesh.DOUBLESIDE,
  }, scene);
  add('Crimson', flag, 0, 0, 0);

  // Merge static batches by material
  for (const [finish, meshes] of groups) {
    const batch = B.Mesh.MergeMeshes(meshes, true, true);
    if (!batch) continue;
    batch.name = 'colossus' + finish;
    batch.material = finish==='Hull' ? mats.hull : finish==='ArmorTrim' ? fittings : finish==='Casting' ? castArmor : (mat(finish)||mats.hull);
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

    // One folded turret shell with a sloped face, roof and tapered rear quarter.
    const lower=[[-7.1,-3.78],[-5.48,-5.37],[4.88,-5.21],[6.0,-3.62],[6.0,3.62],[4.88,5.21],[-5.48,5.37],[-7.1,3.78]];
    const roof=[[-5.68,-3.02],[-4.2,-4.12],[4.42,-4.02],[5.22,-3.1],[5.22,3.1],[4.42,4.02],[-4.2,4.12],[-5.68,3.02]];
    const positions=[],indices=[],uvs=[],normals=[];
    for(const [plan,y] of [[lower,.10],[roof,5.37]])for(const [x,z] of plan){
      positions.push(x*1.25,y,z*1.50);uvs.push(x*.033,z*.06+y*.09);
    }
    for(let i=0;i<8;i++){
      const j=(i+1)%8;indices.push(i,j,i+8,j,j+8,i+8);
    }
    for(let i=1;i<7;i++)indices.push(8,8+i,9+i);
    B.VertexData.ComputeNormals(positions,indices,normals);
    const shell=new B.Mesh('colTurretBody_'+t.id,scene),vd=new B.VertexData();
    const colors=Array.from({length:positions.length/3},(_,i)=>{
      const shade=(i<lower.length?.88:.94)+(i%3)*.025;
      return [shade,shade,shade+.01,1];
    }).flat();
    Object.assign(vd,{positions,indices,uvs,normals,colors});vd.applyToMesh(shell);
    shell.convertToFlatShadedMesh();shell.parent=yawPivot;shell.material=castArmor;shell.isPickable=false;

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
    hatch.position.set(3.18,5.47,2.02);faces.push(hatch);
    const hood=B.MeshBuilder.CreateBox('colTurretRangefinder',{width:1.56,height:.64,depth:1.91},scene);
    hood.rotation.z=.23;
    hood.position.set(1.87,5.60,-2.9);faces.push(hood);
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

  root.liftDrive=installLiftPropellers(root,[
    {x:-60,y:-20,offset:17,radius:12,anchorY:-9,anchorZ:9},
    {x:0,y:-22,offset:20,radius:14,anchorY:-9,anchorZ:9},
    {x:66,y:-17,offset:16,radius:12,anchorY:-8,anchorZ:7}
  ],{mount:mat('HullDark'),blade:mat('White')},{cowled:true});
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
