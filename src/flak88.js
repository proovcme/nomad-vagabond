import {dressChannel} from './props/channel1938.js';
import {makeSolid} from './collisions.js?v=mission1';

/**
 * Sculpted Interbellum / Dieselpunk Anti-Aircraft Gun ("Зенитная пушка"):
 * - Zero boxy cubes: fluted CreateLathe pedestal, tubular outriggers, curved cast-armor wings,
 *   wide open-top elevation slot + rotating gun mantlet so the barrel NEVER clips through the shield!
 * - Weathered iron PBR texture + burnished copper hydraulics + tarnished brass handwheels & muzzle brake.
 */

function c3(hex) {
  return BABYLON.Color3.FromHexString(hex);
}

function batchDeckMount(parts, shadowGen) {
  const groups = new Map();
  for (const {mesh, castShadow} of parts) {
    const key = `${mesh.parent.uniqueId}/${mesh.material.uniqueId}/${castShadow}`;
    if (!groups.has(key)) groups.set(key, {meshes:[], castShadow});
    groups.get(key).meshes.push(mesh);
  }
  for (const {meshes, castShadow} of groups.values()) {
    const [{parent, material}] = meshes;
    let result = meshes;
    if (meshes.length > 1) {
      // Each rigid part stays on its original yaw, pitch, or recoil pivot.
      const toLocal = BABYLON.Matrix.Invert(parent.computeWorldMatrix(true));
      const merged = BABYLON.Mesh.MergeMeshes(meshes, true, true);
      if (merged) {
        merged.name = `${parent.name}_${material.name}_${castShadow ? 'cast' : 'detail'}`;
        merged.bakeTransformIntoVertices(toLocal);
        merged.parent = parent;
        merged.material = material;
        merged.isPickable = false;
        merged.receiveShadows = true;
        merged.metadata = {visualOnly:true};
        result = [merged];
      }
    }
    if (castShadow && shadowGen) {
      for (const mesh of result) shadowGen.addShadowCaster(mesh, false);
    }
  }
}

export function buildFlak88Turret(scene, name, parent, pos = new BABYLON.Vector3(0, 0, 0), rotY = 0, shadowGen = null, deckMount = false) {
  const B = BABYLON;
  const root = new B.TransformNode(`${name}_root`, scene);
  if (parent) root.parent = parent;
  root.position.copyFrom(pos);
  root.rotation.y = rotY;

  const isNull = scene.getEngine() instanceof B.NullEngine;
  let ironTex = null;
  if (!isNull) {
    if (!scene._sharedGunmetalTex) {
      const t = new B.Texture('./assets/textures/nomad/aviation-runway-graphite-v1.jpg', scene);
      t.uScale = t.vScale = 2.5;
      t.anisotropicFilteringLevel = 8;
      scene._sharedGunmetalTex = t;
    }
    ironTex = scene._sharedGunmetalTex;
  }

  const armorMat = new B.PBRMaterial(`${name}_armorMat`, scene);
  armorMat.albedoColor = c3(deckMount?'#83959a':'#8c9288');
  armorMat.metallic = deckMount?.28:.54;
  armorMat.roughness = deckMount?.68:.46;
  armorMat.environmentIntensity = 0.72;
  if (ironTex) armorMat.albedoTexture = ironTex;

  const barrelMat = new B.PBRMaterial(`${name}_barrelMat`, scene);
  barrelMat.albedoColor = c3('#343838');
  barrelMat.metallic = 0.76;
  barrelMat.roughness = 0.34;

  const brassMat = new B.PBRMaterial(`${name}_brassMat`, scene);
  brassMat.albedoColor = c3(deckMount?'#a48751':'#caa050');
  brassMat.metallic = 0.86;
  brassMat.roughness = 0.28;

  const copperMat = new B.PBRMaterial(`${name}_copperMat`, scene);
  copperMat.albedoColor = c3('#ba6838');
  copperMat.metallic = 0.84;
  copperMat.roughness = 0.32;

  const mechanismMat = deckMount ? barrelMat : copperMat;

  const gaugeMat = new B.StandardMaterial(`${name}_gaugeMat`, scene);
  gaugeMat.emissiveColor = c3('#ffbe55');
  gaugeMat.disableLighting = true;

  const deckParts = [];
  const reg = (mesh, mat, castShadow = true) => {
    mesh.material = mat;
    mesh.receiveShadows = true;
    mesh.isPickable = false;
    mesh.checkCollisions = false;
    if (deckMount) {
      mesh.metadata = {visualOnly:true};
      deckParts.push({mesh, castShadow});
    } else if (castShadow && shadowGen) shadowGen.addShadowCaster(mesh, false);
    return mesh;
  };

  // 1. Fluted Cast-Iron Cruciform Base & Tubular Outrigger Legs (zero cubes!)
  const hubProf = [
    new B.Vector3(1.38, 0.0, 0),
    new B.Vector3(1.28, 0.28, 0),
    new B.Vector3(1.05, 0.54, 0),
  ];
  const centerHub = reg(B.MeshBuilder.CreateLathe(`${name}_hub`, { shape: hubProf, tessellation: 16 }, scene), armorMat);
  centerHub.parent = root;

  if(deckMount){
    const flange=reg(B.MeshBuilder.CreateCylinder(name+'_deckFlange',{height:.17,diameter:2.91,tessellation:24},scene),armorMat);
    flange.parent=root;flange.position.y=.085;
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      const bolt=reg(B.MeshBuilder.CreateCylinder(name+'_anchorBolt',{height:.10,diameter:.14,tessellation:6},scene),barrelMat,false);
      bolt.parent=root;bolt.position.set(Math.cos(a)*1.31,.22,Math.sin(a)*1.31);
    }
    const pedestalCollision=B.MeshBuilder.CreateCylinder(name+'_fixedMountCollision',{height:2.3,diameter:2.48,tessellation:16},scene);
    pedestalCollision.parent=root;pedestalCollision.position.y=1.15;pedestalCollision.isVisible=false;pedestalCollision.isPickable=false;
    pedestalCollision.metadata={collisionProxy:true};makeSolid(pedestalCollision);
  }
  for (let i = 0; !deckMount && i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const legNode = new B.TransformNode(`${name}_legNode_${i}`, scene);
    legNode.parent = root;
    legNode.rotation.y = ang;

    const strut = reg(B.MeshBuilder.CreateCylinder(`${name}_leg_${i}`, { diameterTop: 0.28, diameterBottom: 0.42, height: 2.65, tessellation: 10 }, scene), armorMat);
    strut.parent = legNode;
    strut.rotation.x = Math.PI * 0.5;
    strut.position.set(0, 0.22, 1.82);

    const pad = reg(B.MeshBuilder.CreateCylinder(`${name}_pad_${i}`, { diameterTop: 0.72, diameterBottom: 0.88, height: 0.16, tessellation: 12 }, scene), barrelMat, false);
    pad.parent = legNode;
    pad.position.set(0, 0.08, 3.12);

    const jack = reg(B.MeshBuilder.CreateCylinder(`${name}_jack_${i}`, { diameter: 0.22, height: 0.58, tessellation: 10 }, scene), brassMat, false);
    jack.parent = legNode;
    jack.position.set(0, 0.38, 3.12);
  }

  // 2. Rotating Turntable Pedestal (yawNode)
  const yawNode = new B.TransformNode(`${name}_yaw`, scene);
  yawNode.parent = root;
  yawNode.position.y = 0.54;

  const ring = reg(B.MeshBuilder.CreateTorus(`${name}_ring`, { diameter: 1.98, thickness: 0.22, tessellation: 20 }, scene), deckMount?barrelMat:brassMat);
  ring.parent = yawNode;
  ring.position.y = 0.08;

  const pedProf = [
    new B.Vector3(0.92, 0.0, 0),
    new B.Vector3(0.76, 0.35, 0),
    new B.Vector3(0.62, 1.15, 0),
    new B.Vector3(0.74, 1.32, 0),
  ];
  const pedestal = reg(B.MeshBuilder.CreateLathe(`${name}_pedestal`, { shape: pedProf, tessellation: 16 }, scene), armorMat);
  pedestal.parent = yawNode;

  // Curved cast-iron trunnion yokes supporting the elevating barrel (wide clearance: x = ±0.64!)
  for (const sx of [-0.64, 0.64]) {
    const yoke = reg(B.MeshBuilder.CreateTube(`${name}_yoke_${sx}`, {
      path: [new B.Vector3(sx * 0.75, 0.95, 0.05), new B.Vector3(sx, 1.38, 0.02), new B.Vector3(sx, 1.82, 0.0)],
      radius: 0.14, tessellation: 8, cap: B.Mesh.CAP_ALL,
    }, scene), armorMat);
    yoke.parent = yawNode;
    if (deckMount) {
      const bearing = reg(B.MeshBuilder.CreateCylinder(name+'_bearing',{diameter:.47,height:.31,tessellation:12},scene),barrelMat,false);
      bearing.parent=yawNode;bearing.position.set(sx,1.8,0);bearing.rotation.z=Math.PI/2;
      const brace = reg(B.MeshBuilder.CreateTube(name+'_pedestalBrace',{
        path:[new B.Vector3(sx*1.55,.14,.52),new B.Vector3(sx*1.14,.43,.35),new B.Vector3(sx*1.02,.85,.22)],
        radius:.11,tessellation:6,cap:B.Mesh.CAP_ALL,
      },scene),armorMat,false);
      brace.parent=yawNode;
    }
  }

  // Curved Cast-Armor Side Shields with WIDE 1.16m open-top slot (NO top brow -> barrel NEVER clips!)
  for (const sx of [-1, 1]) {
    const shieldCurve = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const x = sx * (0.68 + t * 0.96);
      const z = -0.92 + t * t * 0.58;
      shieldCurve.push(new B.Vector3(x, 0, z));
    }
    const wingMesh = reg(B.MeshBuilder.CreateRibbon(`${name}_curvedShield_${sx}`, {
      pathArray: [
        shieldCurve.map((p) => new B.Vector3(p.x, 0.58, p.z + 0.16)),
        shieldCurve.map((p) => new B.Vector3(p.x, 1.48, p.z)),
        shieldCurve.map((p) => new B.Vector3(p.x, 2.28, p.z - 0.14)),
      ],
      sideOrientation: B.Mesh.DOUBLESIDE,
    }, scene), armorMat);
    wingMesh.parent = yawNode;

    // Brass top beading along the curved shield edge
    const bead = reg(B.MeshBuilder.CreateTube(`${name}_shieldBead_${sx}`, {
      path: shieldCurve.map((p) => new B.Vector3(p.x, 2.29, p.z - 0.14)),
      radius: 0.045, tessellation: 6,
    }, scene), brassMat, false);
    bead.parent = yawNode;
  }

  // Gunner seat, brass elevation handwheels, copper pressure tank, curved exhaust & glowing amber dial
  const seatPost = reg(B.MeshBuilder.CreateCylinder(`${name}_seatPost`, { diameter: 0.13, height: 0.78, tessellation: 8 }, scene), barrelMat, false);
  seatPost.parent = yawNode; seatPost.position.set(0.88, 0.65, 0.54);
  const seatPan = reg(B.MeshBuilder.CreateSphere(`${name}_seatPan`, { diameter: 0.58, segments: 10, slice: 0.4 }, scene), armorMat, false);
  seatPan.parent = yawNode; seatPan.position.set(0.88, 1.06, 0.54); seatPan.rotation.x = Math.PI;

  for (const [wx, wy, wz] of [[0.78, 1.44, 0.22], [-0.78, 1.48, 0.18]]) {
    const wheel = reg(B.MeshBuilder.CreateTorus(`${name}_wheel_${wx}`, { diameter: 0.44, thickness: 0.055, tessellation: 14 }, scene), brassMat, false);
    wheel.parent = yawNode; wheel.position.set(wx, wy, wz); wheel.rotation.z = Math.PI * 0.5;
  }
  const hydroTank = reg(B.MeshBuilder.CreateCylinder(`${name}_hydroTank`, { diameter: 0.44, height: 1.05, tessellation: 12 }, scene), mechanismMat, false);
  hydroTank.parent = yawNode; hydroTank.position.set(-0.86, 1.05, 0.64); hydroTank.rotation.x = Math.PI * 0.5;

  const exhaust = reg(B.MeshBuilder.CreateTube(`${name}_exhaust`, {
    path: [new B.Vector3(-0.86, 1.05, 0.92), new B.Vector3(-1.05, 1.45, 1.05), new B.Vector3(-1.08, 2.15, 1.15)],
    radius: 0.085, tessellation: 8, cap: B.Mesh.CAP_ALL,
  }, scene), barrelMat, false);
  exhaust.parent = yawNode;

  const dialFace = reg(B.MeshBuilder.CreateCylinder(`${name}_dial`, { diameter: 0.22, height: 0.05, tessellation: 12 }, scene), gaugeMat, false);
  dialFace.parent = yawNode; dialFace.position.set(0.68, 1.66, 0.34); dialFace.rotation.x = Math.PI * 0.5;

  // 3. Elevating Cradle (pitchNode: rotates cleanly up to +82° inside the open slot!)
  const pitchNode = new B.TransformNode(`${name}_pitch`, scene);
  pitchNode.parent = yawNode;
  pitchNode.position.set(0, 1.80, 0.0);
  pitchNode.rotation.x = 0.38;

  // Rounded cast-armor gun mantlet (rotates WITH the barrel so it protects the slot at EVERY elevation!)
  const mantlet = reg(B.MeshBuilder.CreateCylinder(`${name}_mantlet`, { diameter: 0.96, height: 1.12, tessellation: 14 }, scene), armorMat);
  mantlet.parent = pitchNode; mantlet.rotation.z = Math.PI * 0.5; mantlet.position.set(0, 0.02, -0.45);

  // Twin copper/blued hydraulic recuperator cylinders + brass rotary ammo drum
  for (const cy of [0.38, -0.32]) {
    const cyl = reg(B.MeshBuilder.CreateCylinder(`${name}_recup_${cy}`, { diameter: 0.24, height: 2.35, tessellation: 12 }, scene), cy > 0 ? mechanismMat : barrelMat);
    cyl.parent = pitchNode; cyl.rotation.x = Math.PI * 0.5; cyl.position.set(0, cy, -0.58);
  }
  const ammoDrum = reg(B.MeshBuilder.CreateCylinder(`${name}_ammoDrum`, { diameter: 0.64, height: 0.36, tessellation: 14 }, scene), deckMount?armorMat:brassMat, false);
  ammoDrum.parent = pitchNode; ammoDrum.rotation.z = Math.PI * 0.5; ammoDrum.position.set(-0.56, 0.16, 0.36);

  // 4. Recoiling Barrel Assembly (slides cleanly along +Z on fire)
  const recoilNode = new B.TransformNode(`${name}_recoil`, scene);
  recoilNode.parent = pitchNode;

  // Rounded cylindrical breech block (no ugly square box!)
  const breech = reg(B.MeshBuilder.CreateCylinder(`${name}_breech`, { diameter: 0.58, height: 0.92, tessellation: 12 }, scene), barrelMat);
  breech.parent = recoilNode; breech.rotation.x = Math.PI * 0.5; breech.position.set(0, 0.02, 0.88);
  const breechCap = reg(B.MeshBuilder.CreateSphere(`${name}_breechCap`, { diameter: 0.58, segments: 10 }, scene), deckMount?barrelMat:brassMat, false);
  breechCap.parent = recoilNode; breechCap.position.set(0, 0.02, 1.32);

  if (deckMount) {
    const slide = reg(B.MeshBuilder.CreateBox(name+'_BreechSlide',{width:.74,height:.22,depth:.93},scene),armorMat,false);
    slide.parent=recoilNode;slide.position.set(0,.12,.86);
    const block = reg(B.MeshBuilder.CreateBox(name+'_BreechBlock',{width:.46,height:.62,depth:.34},scene),barrelMat,false);
    block.parent=recoilNode;block.position.set(.035,.03,1.31);
    const hinge = reg(B.MeshBuilder.CreateCylinder(name+'_LoadingHinge',{diameter:.20,height:.55,tessellation:8},scene),brassMat,false);
    hinge.parent=recoilNode;hinge.position.set(.33,.07,1.43);
    const sightBar = reg(B.MeshBuilder.CreateTube(name+'_SightSupport',{
      path:[new B.Vector3(-.47,.30,.40),new B.Vector3(-.56,.68,.23),new B.Vector3(-.56,.79,-.11)],
      radius:.036,tessellation:6,cap:B.Mesh.CAP_ALL,
    },scene),barrelMat,false);
    sightBar.parent=pitchNode;
    const sight = reg(B.MeshBuilder.CreateTorus(name+'_RingSight',{diameter:.35,thickness:.027,tessellation:16},scene),barrelMat,false);
    sight.parent=pitchNode;sight.position.set(-.56,.92,-.11);sight.rotation.x=Math.PI/2;
  }

  // Multi-stage tapered rifled barrel with copper cooling fins & sculpted Lathe muzzle brake
  const barrelRear = reg(B.MeshBuilder.CreateCylinder(`${name}_barrelRear`, { diameterTop: 0.28, diameterBottom: 0.40, height: 2.15, tessellation: 14 }, scene), barrelMat);
  barrelRear.parent = recoilNode; barrelRear.rotation.x = -Math.PI * 0.5; barrelRear.position.set(0, 0.02, -1.35);
  for (const fz of [-1.05, -1.45, -1.85]) {
    const fin = reg(B.MeshBuilder.CreateTorus(`${name}_coolFin_${fz}`, { diameter: 0.42, thickness: 0.07, tessellation: 14 }, scene), mechanismMat, false);
    fin.parent = recoilNode; fin.rotation.x = Math.PI * 0.5; fin.position.set(0, 0.02, fz);
  }

  const barrelFront = reg(B.MeshBuilder.CreateCylinder(`${name}_barrelFront`, { diameterTop: 0.19, diameterBottom: 0.28, height: 3.35, tessellation: 14 }, scene), barrelMat);
  barrelFront.parent = recoilNode; barrelFront.rotation.x = -Math.PI * 0.5; barrelFront.position.set(0, 0.02, -4.05);

  const collar = reg(B.MeshBuilder.CreateTorus(`${name}_collar`, { diameter: 0.34, thickness: 0.08, tessellation: 14 }, scene), deckMount?armorMat:brassMat, false);
  collar.parent = recoilNode; collar.rotation.x = Math.PI * 0.5; collar.position.set(0, 0.02, -2.42);

  const muzzleBrake = reg(B.MeshBuilder.CreateLathe(`${name}_muzzleBrake`, {
    shape: [
      new B.Vector3(0.11, 0.0, 0),
      new B.Vector3(0.18, 0.12, 0),
      new B.Vector3(0.14, 0.24, 0),
      new B.Vector3(0.21, 0.38, 0),
      new B.Vector3(0.17, 0.48, 0),
    ],
    tessellation: 14,
  }, scene), deckMount?barrelMat:brassMat, false);
  muzzleBrake.parent = recoilNode; muzzleBrake.rotation.x = -Math.PI * 0.5; muzzleBrake.position.set(0, 0.02, -5.65);

  const muzzleNode = new B.TransformNode(`${name}_muzzle`, scene);
  muzzleNode.parent = recoilNode;
  muzzleNode.position.set(0, 0.02, -6.15);

  if (deckMount) batchDeckMount(deckParts, shadowGen);
  dressChannel([[yawNode,'Deck pennant']],shadowGen);

  return {
    root,
    yawNode,
    pitchNode,
    recoilNode,
    muzzleNode,
    traverseLimit:deckMount?1.48:Infinity,
    recoil: 0,
  };
}

export function traverseFlak(rig,yaw){
  const span=rig.traverseLimit;
  return Math.max(-span,Math.min(span,yaw));
}
