import {dressChannel} from './channel1938.js';
/**
 * Sculpted 1930s Interbellum / Dieselpunk Military Structures (Zero-Cube Geometry):
 * - Würzburg-Riese style Parabolic Lattice Radar (CreateLathe + CreateTorus + CreateTube + CreateSphere)
 */

function c3(hex) {
  return BABYLON.Color3.FromHexString(hex);
}

function getWeatheredIronMat(scene, key, hex, metallic = 0.56, roughness = 0.44) {
  scene._dieselMats ||= {};
  if (!scene._dieselMats[key] || scene._dieselMats[key].isDisposed) {
    const m = new BABYLON.PBRMaterial(`diesel_${key}`, scene);
    m.albedoColor = c3(hex);
    m.metallic = metallic;
    m.roughness = roughness;
    m.environmentIntensity = 0.72;
    if (!(scene.getEngine() instanceof BABYLON.NullEngine)) {
      if (!scene._sharedGunmetalTex) {
        const tex = new BABYLON.Texture('./assets/textures/nomad/aviation-runway-graphite-v1.jpg', scene);
        tex.uScale = tex.vScale = 2.5;
        tex.anisotropicFilteringLevel = 8;
        scene._sharedGunmetalTex = tex;
      }
      if (!scene._sharedGunmetalBump) {
        const bump = new BABYLON.Texture('./assets/benchmark/textures/anti_slip_concrete/nor_gl.jpg', scene);
        bump.uScale = bump.vScale = 3.5;
        bump.gammaSpace = false;
        bump.level = 0.22;
        scene._sharedGunmetalBump = bump;
      }
      m.albedoTexture = scene._sharedGunmetalTex;
      m.bumpTexture = scene._sharedGunmetalBump;
    }
    scene._dieselMats[key] = m;
  }
  return scene._dieselMats[key];
}

function getMetalMat(scene, key, hex, metallic = 0.84, roughness = 0.30) {
  scene._dieselMats ||= {};
  if (!scene._dieselMats[key] || scene._dieselMats[key].isDisposed) {
    const m = new BABYLON.PBRMaterial(`diesel_${key}`, scene);
    m.albedoColor = c3(hex);
    m.metallic = metallic;
    m.roughness = roughness;
    scene._dieselMats[key] = m;
  }
  return scene._dieselMats[key];
}

function mergeInto(name, list, parent, mat, shadowGen = null) {
  if (!list.length) return null;
  list.forEach((m) => m.computeWorldMatrix(true));
  const merged = BABYLON.Mesh.MergeMeshes(list, true, true, undefined, false, false);
  if (!merged) return null;
  merged.name = name;
  merged.parent = parent;
  merged.material = mat;
  merged.receiveShadows = true;
  if (shadowGen) shadowGen.addShadowCaster(merged, false);
  return merged;
}

/**
 * Builds a sculptural WWII / Interbellum Parabolic Lattice Radar ("Редут / Würzburg-Riese").
 * Returns { root, rotor } — rotate `rotor.rotation.y` in update loop for smooth 360° sweep.
 */
export function buildSculptedRadar(scene, name, parent, pos = new BABYLON.Vector3(0, 0, 0), shadowGen = null) {
  const B = BABYLON;
  const root = new B.TransformNode(`${name}_root`, scene);
  if (parent) root.parent = parent;
  root.position.copyFrom(pos);

  const ironMat = getWeatheredIronMat(scene, 'radarIron', '#969c94', 0.56, 0.44);
  const darkIronMat = getWeatheredIronMat(scene, 'radarDarkIron', '#747a76', 0.65, 0.40);
  const brassMat = getMetalMat(scene, 'radarBrass', '#cca052', 0.84, 0.28);
  const copperMat = getMetalMat(scene, 'radarCopper', '#bc6c3c', 0.82, 0.32);

  // 1. Fluted cast-iron pedestal (Lathe silhouette, zero boxes!)
  const pedProfile = [
    new B.Vector3(2.45, 0.0, 0),
    new B.Vector3(2.35, 0.45, 0),
    new B.Vector3(1.65, 0.95, 0),
    new B.Vector3(1.48, 2.55, 0),
    new B.Vector3(1.82, 2.85, 0),
    new B.Vector3(1.70, 3.10, 0),
  ];
  const ped = B.MeshBuilder.CreateLathe(`${name}_pedestal`, { shape: pedProfile, tessellation: 16 }, scene);
  ped.parent = root; ped.material = ironMat; ped.receiveShadows = true;
  if (shadowGen) shadowGen.addShadowCaster(ped, false);

  // 2. Rotating cupola and open wire aerial
  const rotor = new B.TransformNode(`${name}_rotor`, scene);
  rotor.parent = root;
  rotor.position.set(0, 3.1, 0);

  const ironParts = [], brassParts = [], copperParts = [];
  const add = (m, arr, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    m.position.set(px, py, pz); m.rotation.set(rx, ry, rz); m.scaling.set(sx, sy, sz);
    arr.push(m); return m;
  };

  // Rounded cast-iron operator cupola + brass bearing collar + rear cylindrical counterweight
  add(B.MeshBuilder.CreateSphere('cupola', { diameter: 3.1, segments: 12, slice: 0.62 }, scene), ironParts, 0, 0.0, 0, 0, 0, 0, 1.0, 0.88, 1.15);
  add(B.MeshBuilder.CreateTorus('collar', { diameter: 3.1, thickness: 0.28, tessellation: 18 }, scene), brassParts, 0, 0.12, 0);
  add(B.MeshBuilder.CreateCylinder('counterWt', { diameter: 1.45, height: 1.6, tessellation: 12 }, scene), ironParts, 0, 1.05, -1.65, Math.PI * 0.5, 0, 0);
  // Twin curved trunnion support arms carrying the aerial
  for (const sx of [-1.15, 1.15]) {
    const arm = B.MeshBuilder.CreateTube(`arm_${sx}`, {
      path: [new B.Vector3(sx, 0.6, -0.3), new B.Vector3(sx * 1.1, 2.2, 0.2), new B.Vector3(sx * 0.75, 4.1, 0.65)],
      radius: 0.18, tessellation: 8, cap: B.Mesh.CAP_ALL,
    }, scene);
    ironParts.push(arm);
  }

  // The rotating aerial has a freestanding steel frame and enamelled copper loops.
  const rod = (name, points, radius, parts) => {
    const path = points.map(([x, y, z]) => new B.Vector3(x, y, z));
    parts.push(B.MeshBuilder.CreateTube(name, {path, radius, tessellation: 6}, scene));
  };
  rod('aerialFrame', [[-3,3,.6],[3,3,.6],[3,6.3,.6],[-3,6.3,.6],[-3,3,.6]], .12, ironParts);
  for (const side of [-1, 1]) {
    rod('aerialBrace', [[0,3.2,-.4],[side*2.9,6.2,.6]], .085, brassParts);
  }
  for (const x of [-2.2, -.75, .75, 2.2]) {
    rod('aerialLoop', [[x-.48,3,.6],[x-.48,5.8,.6],[x+.48,5.8,.6],[x+.48,3,.6]], .065, copperParts);
  }

  mergeInto(`${name}_ironMesh`, ironParts, rotor, darkIronMat, shadowGen);
  mergeInto(`${name}_brassMesh`, brassParts, rotor, brassMat, null);
  mergeInto(`${name}_copperMesh`, copperParts, rotor, copperMat, null);

  dressChannel([[root,'Watch station',[ped]], [rotor,'Sky lattice',rotor.getChildMeshes(true)]],shadowGen);
  return { root, rotor };
}
