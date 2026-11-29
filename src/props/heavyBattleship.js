import {fleetDeckMaterial} from './fleetFittings.js';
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
    armor.albedoColor=B.Color3.FromHexString('#86938f').toLinearSpace();
    armor.albedoTexture=mat('HullDark')?.albedoTexture;
    armor.bumpTexture=mat('HullDark')?.bumpTexture;
    armor.metallic=.17;armor.roughness=.84;
  }
  const timber=fleetDeckMaterial(scene);
  let fittings=scene.getMaterialByName('colossusSteelTrim');
  if(!fittings){
    fittings=new B.PBRMaterial('colossusSteelTrim',scene);
    fittings.albedoColor=B.Color3.FromHexString('#8e958b').toLinearSpace();
    fittings.roughness=.80;fittings.metallic=.22;
  }
  const mats = {
    hull: armor || mat('Hull'),
    crimson: mat('Crimson') || mat('HullDark'),
    white: mat('White'),
    deckSteel: timber,
  };

  // A finer forebody and a rounded, compact stern separate the Nelson profile from the carrier.
  const stations = [
    [-116,.11,12.5,-.90],[-112,2.26,12.1,-3.8],[-106,4.4,11.49,-6.5],
    [-97,7.68,10.7,-9.1],[-84,11.43,10.0,-12.1],[-68,14.7,9.1,-13.5],
    [-50,16.2,8.54,-14.1],[-23,17.00,8.21,-14.33],[10,17.2,8.22,-14.32],
    [32,17.08,8.21,-14.05],[52,16.78,8.22,-13.22],[72,14.31,8.35,-11.3],
    [84,11.68,8.43,-8.44],[92,8.56,8.48,-6.15],[98,5.41,8.54,-4.74],
    [101,2.4,8.55,-3.25],[102,.32,8.55,-2.81],
  ].map(([x,w,y,k])=>({x,halfBeamTop:w,halfBeamMid:w*.88,halfBeamKeel:w*.33,yTop:y,yMid:.73,yKeel:k}));
  createLoftedHull(scene,'colossusHull',stations,mats,root,null,{decorate:false,bowRake:6.45,platedDeck:true});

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

  // Broad lower deckhouses define the silhouette before it rises into the citadel.
  house('Hull',7,50,12.4,8.12,12.7,5.3,.95);
  house('HullDark',12,56,10.7,12.62,15.3,4.1,.965);
  house('DeckSteel',11.6,56.4,11.32,15.34,15.67,4.1);
  house('Hull',17.2,41.4,7.27,15.62,21.25,2.94,.82);
  house('HullDark',16.3,42.1,8.03,21.24,22.08,2.52,.96);
  house('ArmorTrim',18.5,39.7,6.5,22.02,25.21,2.94,.90);
  house('DarkSteel',17.96,40.3,6.99,25.25,25.58,2.92);
  house('Hull',22,31.1,4.11,25.60,28.47,1.7,.87);
  drum('HullDark',26.4,29.0,0,2.08,1.4,1.25,.9,16);
  spar('ArmorTrim',[26.1,29.82,-3.43],[26.1,29.82,3.43],.63,.53);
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
    // Follow the taper of the actual hull for the narrow grey armour strake.
    const shoulder=stations.slice(4,-4).map(({x,halfBeamTop})=>[x,3.4,side*(halfBeamTop*.936+.15)]);
    for(let i=1;i<shoulder.length;i++)spar('ArmorTrim',shoulder[i-1],shoulder[i],.15);
    for(const [start,end] of [[-64,-22],[57,85]]){
      for(let x=start;x<=end;x+=4.3){
        const endIndex=stations.findIndex(station=>station.x>=x);
        const a=stations[endIndex-1],b=stations[endIndex],progress=(x-a.x)/(b.x-a.x);
        const beam=a.halfBeamTop+(b.halfBeamTop-a.halfBeamTop)*progress;
        const z=side*(beam*.977+.03);
        const frame=drum('ArmorTrim',x,6.58,z,.27,.27,.15,1,10);
        frame.rotation.x=Math.PI/2;
        const glass=drum('DarkSteel',x,6.58,z+side*.081,.18,.18,.05,1,10);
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
      const x=-104+i*1.42,y=11.5-i*.12,z=side*(1.25+i*.25);
      const link=drum('DarkSteel',x,y,z,.74,.19,.18,1,10);
      link.rotation.y=-side*.17;
    }
    drum('DarkSteel',-91.1,10.43,side*3.35,1.0,.92,.48);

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
    batch.material = finish==='Hull' ? mats.hull : finish==='ArmorTrim' ? fittings : (mat(finish)||mats.hull);
    if(finish==='DeckSteel')applyCruiserDeckMaterial(batch,batch.material);
    batch.parent = root;
    batch.isPickable = false;
    batch.receiveShadows = true;
  }

  // 4. THREE Animated All-Forward Triple 16-inch Main Turrets (A, B, X — exact HMS Nelson silhouette!)
  root.mainTurrets = [];
  const turretSpecs = [
    { id: 'A', x: -72, y: 9.2,  elev: 0.12 },
    { id: 'B', x: -46, y: 13.4, elev: 0.14 },
    { id: 'X', x: -20, y: 10.6, elev: 0.10 },
  ];
  for (const t of turretSpecs) {
    const barbH = Math.max(1.6, t.y - 7.8);
    const barb = B.MeshBuilder.CreateCylinder(`colBarb_${t.id}`, { diameter: 11.8, height: barbH, tessellation: 16 }, scene);
    barb.parent = root; barb.position.set(t.x, 7.8 + barbH * 0.5, 0); barb.material = mats.hull; barb.isPickable = false;

    const yawPivot = new B.TransformNode(`colTurretYaw_${t.id}`, scene);
    yawPivot.parent = root;
    yawPivot.position.set(t.x, t.y, 0);

    // One folded turret shell with a sloped face, roof and tapered rear quarter.
    const lower=[[-7.1,-3.78],[-5.48,-5.37],[4.88,-5.21],[6.0,-3.62],[6.0,3.62],[4.88,5.21],[-5.48,5.37],[-7.1,3.78]];
    const roof=[[-5.68,-3.02],[-4.2,-4.12],[4.42,-4.02],[5.22,-3.1],[5.22,3.1],[4.42,4.02],[-4.2,4.12],[-5.68,3.02]];
    const positions=[],indices=[],uvs=[],normals=[];
    for(const [plan,y] of [[lower,.10],[roof,4.08]])for(const [x,z] of plan){
      positions.push(x,y,z);uvs.push(x*.10,z*.10+y*.22);
    }
    for(let i=0;i<8;i++){
      const j=(i+1)%8;indices.push(i,j,i+8,j,j+8,i+8);
    }
    for(let i=1;i<7;i++)indices.push(8,8+i,9+i);
    B.VertexData.ComputeNormals(positions,indices,normals);
    const shell=new B.Mesh('colTurretBody_'+t.id,scene),vd=new B.VertexData();
    Object.assign(vd,{positions,indices,uvs,normals});vd.applyToMesh(shell);
    shell.convertToFlatShadedMesh();shell.parent=yawPivot;shell.material=mats.hull;shell.isPickable=false;

    const pitchPivot = new B.TransformNode(`colTurretPitch_${t.id}`, scene);
    pitchPivot.parent = yawPivot;
    pitchPivot.position.set(-6.8, 2.6, 0);
    pitchPivot.rotation.z = -t.elev;

    const bParts = [];
    for (const bz of [-2.5, 0, 2.5]) {
      const barrel = B.MeshBuilder.CreateCylinder(`colTBar_${t.id}_${bz}`, { diameterTop: 0.48, diameterBottom: 0.80, height: 19.5, tessellation: 10 }, scene);
      barrel.position.set(-9.6, 0, bz); barrel.rotation.z = Math.PI * 0.5; bParts.push(barrel);
    }
    const barMerged = B.Mesh.MergeMeshes(bParts, true, true);
    if (barMerged) {
      barMerged.name = `colTurretBarrels_${t.id}`;
      barMerged.parent = pitchPivot;
      barMerged.material = mat('DarkSteel') || mats.deckSteel;
      barMerged.isPickable = false;
    }
    root.mainTurrets.push({ id: t.id, yawPivot, pitchPivot, baseElev: t.elev });
  }

  // 5. Working Anti-Aircraft Wing Mounts on bridge flanks (same interface as pursuitDestroyer.js!)
  root.antiAircraftMounts = [];
  for (const side of [-1, 1]) {
    const swivel = new B.TransformNode(`colAA_${side}`, scene);
    swivel.parent = root;
    swivel.position.set(28, 15.67, side * 9.8);
    const pivot = new B.TransformNode(`colAAPivot_${side}`, scene);
    pivot.parent = swivel;
    pivot.position.y = 0.9;
    const gun = B.MeshBuilder.CreateCylinder(`colAAGun_${side}`, { diameterTop: 0.18, diameterBottom: 0.28, height: 4.2, tessellation: 8 }, scene);
    gun.parent = pivot; gun.position.set(-1.8, 0, 0); gun.rotation.z = Math.PI * 0.5;
    gun.material = mat('DarkSteel') || mats.deckSteel; gun.isPickable = false;
    root.antiAircraftMounts.push({ side, swivel, pivot });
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
    {x:-60,y:-15,offset:16,radius:12,anchorY:-4,anchorZ:8},
    {x:0,y:-17,offset:19,radius:14,anchorY:-5,anchorZ:9},
    {x:66,y:-14,offset:15,radius:12,anchorY:-4,anchorZ:7}
  ],{mount:mat('HullDark'),blade:mat('White')},{cowled:true});
  return root;
}
