import { FLIGHT_DECK_Y } from '../deckLanding.js';
import { addFlightGallery } from './shipInteriors.js';
import { dressChannel } from './channel1938.js';
import { installLiftPropellers } from './liftPropellers.js';
import { makeSolid } from '../collisions.js?v=mission1';
import { mountServiceEnsign } from './serviceEnsign.js';
import { fieldRepairTexture } from './repairTexture.js';
import { applyIllustrativeLighting, attachIllustrationShape } from './illustrativeLighting.js';
// «Бродяга» measures 196.6 m over the stem and the runway overhang.
// The shortened forecastle ends at frame x = -64. Keep the hangar datum
// unchanged so crew, landing gear and the working lift stay at full scale.
const bowBands = [-97.92, -96.86, -94.74, -93.68];

function c3(hex) {
  return BABYLON.Color3.FromHexString(hex);
}

function textureRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/**
 * Generates color, normal and roughness/metalness maps for naval steel
 * with riveted horizontal strakes, vertical butt joints, and subtle sea-weathering (Babylon.js 8 PBR).
 */
function createNavalHullTextures(scene, deck = false) {
  const prefix = deck ? 'cfDeckPlate' : 'cfNavalHull';
  const albedo = new BABYLON.DynamicTexture(prefix + 'Albedo', { width: 512, height: 512 }, scene, true);
  const normal = new BABYLON.DynamicTexture(prefix + 'Normal', { width: 512, height: 512 }, scene, true);
  const surface = new BABYLON.DynamicTexture(prefix + 'Surface', { width: 512, height: 512 }, scene, true);
  for(const texture of [albedo,normal,surface]){
    texture.updateSamplingMode(BABYLON.Texture.TRILINEAR_SAMPLINGMODE);
    texture.anisotropicFilteringLevel=8;
  }
  normal.gammaSpace = surface.gammaSpace = false;
  const ctx = albedo.getContext();
  const nCtx = normal.getContext();
  const surfaceCtx = surface.getContext();
  const random = textureRandom(deck ? 1941 : 1931);
  surfaceCtx.fillStyle = deck ? 'rgb(255,198,108)' : 'rgb(255,205,24)';
  surfaceCtx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = '#9ea7ae';
  ctx.fillRect(0, 0, 512, 512);
  // Neutral tangent-space normal (128, 128, 255)
  nCtx.fillStyle = 'rgb(128, 128, 255)';
  nCtx.fillRect(0, 0, 512, 512);

  const rows = deck ? 3 : 6;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const shade = (deck ? 111 : 198) + ((r * 17) % 14) - 7;
    ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 11})`;
    ctx.fillRect(0, r * rowH, 512, rowH);
    // Horizontal strake seam (albedo + real 3D normal bevel!)
    ctx.fillStyle = 'rgba(38, 44, 50, 0.42)';
    ctx.fillRect(0, r * rowH, 512, 2);
    ctx.fillStyle = 'rgba(240, 244, 248, 0.24)';
    ctx.fillRect(0, r * rowH + 2, 512, 1);
    nCtx.fillStyle = deck ? 'rgb(128,112,254)' : 'rgb(128,98,249)';
    nCtx.fillRect(0, r * rowH, 512, 2);
    nCtx.fillStyle = deck ? 'rgb(128,145,254)' : 'rgb(128,158,249)';
    nCtx.fillRect(0, r * rowH + 2, 512, 2);

    // Staggered vertical butt-joints, rivets & rain streaks
    const cols = deck ? 2 : 4;
    const colW = 512 / cols;
    const off = (r % 2) * (colW * 0.5);
    for (let c = 0; c < cols; c++) {
      const vx = (c * colW + off) % 512;
      const plateShade = 0.025 + random() * 0.18;
      ctx.fillStyle = `rgba(24,37,50,${plateShade})`;
      ctx.fillRect(vx, r * rowH, colW, rowH);
      if (vx + colW > 512) ctx.fillRect(0, r * rowH, vx + colW - 512, rowH);
      ctx.fillStyle = 'rgba(42, 48, 54, 0.34)';
      ctx.fillRect(vx, r * rowH, 2, rowH);
      nCtx.fillStyle = 'rgb(84, 128, 240)';
      nCtx.fillRect(vx, r * rowH, 2, rowH);
      nCtx.fillStyle = 'rgb(172, 128, 240)';
      nCtx.fillRect(vx + 2, r * rowH, 2, rowH);
      // Subtle rivet dots along plate edge
      for (let ry = 8; ry < rowH - 4; ry += 12) {
        ctx.fillStyle = '#505a63';
        ctx.fillRect(vx + 5, r * rowH + ry, 3, 3);
        ctx.fillStyle = '#b3b9bb';
        ctx.fillRect(vx + 5, r * rowH + ry, 2, 1);
      }
      const grad = ctx.createLinearGradient(0, r * rowH, 0, r * rowH + rowH * 0.78);
      grad.addColorStop(0, 'rgba(118, 62, 36, 0.46)');
      grad.addColorStop(1, 'rgba(65, 58, 52, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(vx + 2, r * rowH + 2, 5 + random() * 11, rowH * 0.78);
    }
  }
  // Layer broad worn regions with fine patches, so adjacent plates respond differently to light.
  for (let i = 0; i < 46; i++) {
    const x = random() * 512, y = random() * 512;
    const width = 8 + random() * 37, height = 4 + random() * (deck ? 20 : 42);
    const patina = ctx.createRadialGradient(x,y,1,x,y,Math.max(width,height));
    patina.addColorStop(0, i % 3 === 0 ? 'rgba(82,49,29,.27)' : 'rgba(40,45,50,.25)');
    patina.addColorStop(1, 'rgba(45,46,47,0)');
    ctx.fillStyle = patina;
    ctx.fillRect(x-width, y-height, width*2, height*2);
  }
  // Chips are clustered along panel joints, with exposed steel and an oxide edge.
  for (let i = 0; i < 86; i++) {
    const y = Math.floor(random() * rows) * rowH + 3 + random() * 9;
    const x = random() * 512;
    const width = 2 + random() ** 2 * 19;
    ctx.fillStyle = 'rgba(65,43,34,.63)';
    ctx.fillRect(x, y, width, 2 + random() * 3);
    ctx.fillStyle = 'rgba(181,175,155,.64)';
    ctx.fillRect(x + 1, y + 1, width * .68, 1.3);
    surfaceCtx.fillStyle = 'rgb(255,154,177)';
    surfaceCtx.fillRect(x + 1, y + 1, width * .68, 1.3);
  }
  // Sparse scuffs expose the steel. The same strokes carry lower roughness and higher metalness.
  for (let i = 0; i < 580; i++) {
    const x = random() * 512, y = random() * 512, width = 1 + random() ** 3 * 12;
    ctx.fillStyle = i % 3 ? 'rgba(202,207,211,0.24)' : 'rgba(37,40,45,0.20)';
    ctx.fillRect(x, y, width, 1);
    surfaceCtx.fillStyle = i % 3 ? 'rgb(255,135,180)' : 'rgb(255,230,16)';
    surfaceCtx.fillRect(x, y, width, 1);
  }
  albedo.update();
  normal.update();
  surface.update();
  albedo.uScale = normal.uScale = surface.uScale = deck ? 1 : 1.2;
  for (const tex of [albedo,normal,surface]) tex.wrapU=tex.wrapV=BABYLON.Texture.WRAP_ADDRESSMODE;
  if (deck) albedo.coordinatesIndex = normal.coordinatesIndex = surface.coordinatesIndex = 1;
  albedo.anisotropicFilteringLevel = normal.anisotropicFilteringLevel = 8;
  return { albedo, normal, surface };
}

const fleetPaint = {
  coasterHull:'Petrel', tugHull:'Harbour', tenderHull:'Packet', fleetCarrierHull:'Seagull',
  fleetTorpedoBoatHull:'Swift', colossusHull:'Colossus',
};

export function createLoftedHull(scene, name, stations, mats, parent, shadowGen = null, { decorate = true, bands = [-128,-126,-122,-120], bowRake = decorate ? 9.5 : 0, deckHatch = null, platedDeck = false, solid = false, brokenStern = false, skin = fleetPaint[name] } = {}) {
  const B = BABYLON;
  const positions = [];
  const steel = [], oxide = [], redBand = [], stripe = [], foredeck = [];
  const uvs = [], deckUvs = [];
  const ringPts = 13;
  // A stem must not fold back across its first neighbour below the deck.
  if(!decorate)bowRake=Math.min(bowRake,.89*(stations[1].x-stations[0].x));
  const xMin = stations[0].x;
  const xSpan = Math.max(1, stations[stations.length - 1].x - xMin);

  for (let i = 0; i < stations.length; i++) {
    const s = stations[i];
    const u = ((s.x - xMin) / xSpan) * 6.0;
    // Flared topsides, a rounded turn of bilge and a narrow keel.
    const side = [
      [s.yTop, s.halfBeamTop],
      [s.yMid + (s.yTop - s.yMid) * .57, s.halfBeamMid + (s.halfBeamTop - s.halfBeamMid) * .43],
      [s.yMid, s.halfBeamMid],
      [s.yMid + (s.yKeel - s.yMid) * .41, s.halfBeamMid * .84 + s.halfBeamKeel * .16],
      [s.yMid + (s.yKeel - s.yMid) * .74, s.halfBeamMid * .48 + s.halfBeamKeel * .52],
      [s.yKeel + Math.min(.75,(s.yMid-s.yKeel)*.21), s.halfBeamKeel * .69],
    ];
    const section = [...side, [s.yKeel, 0], ...side.slice().reverse().map(([y,z]) => [y,-z])];
    const pts = section.map(([y,z],j) => {
      const depth = (s.yTop - y) / (s.yTop - s.yKeel);
      const rake = i === 0 ? bowRake * depth : 0;
      const stern = decorate && i === stations.length - 1 ? 6.4 * depth : 0;
      const tear=brokenStern&&i===stations.length-1 ? 1.35*Math.sin(j*2.41)+.56*Math.cos(j*1.7) : 0;
      return [s.x + rake - stern + tear, y, z];
    });
    for (let j = 0; j < ringPts; j++) {
      positions.push(pts[j][0], pts[j][1], pts[j][2]);
      uvs.push(u, (j / (ringPts - 1)) * 1.4);
      deckUvs.push(pts[j][0] / 6.4, pts[j][2] / 6.4);
    }
  }

  for (let i = 0; i < stations.length - 1; i++) {
    const rowA = i * ringPts;
    const rowB = (i + 1) * ringPts;
    for (let j = 0; j < ringPts - 1; j++) {
      const a = rowA + j, b = rowB + j, c = rowB + j + 1, d = rowA + j + 1;
      const middleX = (stations[i].x + stations[i + 1].x) * 0.5;
      const lowerBelt = j >= 3 && j < ringPts - 4;
      const band = decorate && middleX >= bands[0] && middleX < bands[3];
      const paintedRed = middleX >= bands[1] && middleX < bands[2];
      const faces = lowerBelt ? oxide : band && paintedRed ? redBand : band ? stripe : steel;
      faces.push(a, b, d, b, c, d);
    }
  }

  // A plate edge is a hard crease. Keep the top normals independent of the flared shell.
  const deckRows = stations.map((station, i) => {
    const row = i * ringPts;
    for (const j of [0, ringPts - 1]) {
      const vertex = row + j;
      positions.push(...positions.slice(vertex * 3, vertex * 3 + 3));
      uvs.push(deckUvs[vertex * 2], deckUvs[vertex * 2 + 1]);
      deckUvs.push(deckUvs[vertex * 2], deckUvs[vertex * 2 + 1]);
    }
    return positions.length / 3 - 2;
  });
  const hatchEdge = (station, z) => {
    const vertex = positions.length / 3;
    positions.push(station.x, station.yTop, z);
    uvs.push(station.x / 6.4, z / 6.4);
    deckUvs.push(station.x / 6.4, z / 6.4);
    return vertex;
  };
  const face = (indices, a, b, c, d) => indices.push(a,b,c,c,b,d);
  for (let i = 0; i < stations.length - 1; i++) {
    const a = deckRows[i], b = deckRows[i + 1];
    const faces = platedDeck || (decorate && stations[i + 1].x <= -64) ? foredeck : steel;
    if (deckHatch && stations[i].x >= deckHatch.min && stations[i + 1].x <= deckHatch.max) {
      const [s,t] = stations.slice(i,i+2);
      face(faces,a,hatchEdge(s,deckHatch.halfWidth),b,hatchEdge(t,deckHatch.halfWidth));
      face(faces,hatchEdge(s,-deckHatch.halfWidth),a+1,hatchEdge(t,-deckHatch.halfWidth),b+1);
    } else face(faces,a,a+1,b,b+1);
  }

  // End seals share the skin's section edges and carry the same lower belt.
  for (const end of [0, stations.length - 1]) {
    if(brokenStern&&end===stations.length-1)continue;
    const station = stations[end];
    const row = end * ringPts;
    const center = positions.length / 3;
    positions.push(station.x + (end === 0 ? bowRake / 2 : decorate ? -3.2 : 0), (station.yTop + station.yKeel) * 0.5, 0);
    uvs.push(end === 0 ? 0 : 6, 0.5);
    deckUvs.push(station.x / 6.4, 0);
    for (let j = 0; j < ringPts; j++) {
      const a = row + j, b = row + (j + 1) % ringPts;
      const faces = j >= 3 && j < ringPts - 4 ? oxide : steel;
      if (end === 0) faces.push(center, a, b);
      else faces.push(center, b, a);
    }
  }
  const indices = [...steel, ...oxide, ...redBand, ...stripe, ...foredeck];

  const normals = [];
  B.VertexData.ComputeNormals(positions, indices, normals);
  const vd = new B.VertexData();
  vd.positions = positions;
  vd.indices = indices;
  vd.normals = normals;
  vd.uvs = uvs;
  vd.uvs2 = deckUvs;

  const mesh = new B.Mesh(name, scene);
  vd.applyToMesh(mesh);
  mesh.parent = parent;
  const paint = new B.MultiMaterial(`${name}Paint`, scene);
  paint.subMaterials.push(mats.hull,mats.underbody??mats.crimson,mats.crimson,mats.white,mats.deckSteel);
  mesh.material = paint;
  mesh.releaseSubMeshes();
  let offset = 0;
  for (const [slot, faces] of [steel,oxide,redBand,stripe,foredeck].entries()) {
    if (faces.length) new B.SubMesh(slot, 0, positions.length / 3, offset, faces.length, mesh);
    offset += faces.length;
  }
  mesh.receiveShadows = true;
  mesh.isPickable = false;
  if (solid) makeSolid(mesh);
  if (shadowGen) shadowGen.addShadowCaster(mesh, false);
  if(scene.metadata?.fleetExhibit)parent.sectionLines={stations,bowRake};
  if (skin && !brokenStern) dressChannel([[parent,skin,[mesh]]],shadowGen,'flotilla');
  return mesh;
}

// Apply the same metre-scale steel plates to the runway, gallery and hangar floor.
export function applyCruiserDeckMaterial(mesh, material) {
  mesh.material = material;
  const positions = mesh.getVerticesData('position');
  const normals = mesh.getVerticesData('normal');
  const uvs = [];
  const paintUVs = [];
  for (let i = 0; i < positions.length; i += 3) {
    const [x, y, z] = [positions[i], positions[i + 1], positions[i + 2]];
    const top = Math.abs(normals[i + 1]) > .5;
    const side = Math.abs(normals[i + 2]) > .5;
    uvs.push((top || side ? x : z) / 6.4, (top ? z : y) / 6.4);
    if (material.metadata?.flightDeckPaint) {
      if (normals[i + 1] > .5) paintUVs.push(.5 + x / 84, .625 + .75 * z / 28);
      else paintUVs.push(.5 + (top || side ? x / 84 : z / 28), top ? .08 + .10 * (z / 28 + .5) : .09 + .12 * y);
    }
  }
  mesh.setVerticesData('uv2', uvs);
  if (paintUVs.length) mesh.setVerticesData('uv', paintUVs);
}

function createFlightDeckPaint(scene, steel) {
  const B = BABYLON;
  const material = new B.PBRMaterial('cfCruiserFlightDeckMat', scene);
  material.albedoColor = c3('#dfebef').toLinearSpace();
  // The render surface is the painted, grit-coated top of the armoured deck.
  material.roughness = 1;
  material.metallic = .64;
  material.metadata = {flightDeckPaint: true};
  if (scene.getEngine() instanceof B.NullEngine) return material;
  material.bumpTexture = steel.bumpTexture;
  material.metallicTexture = steel.metallicTexture;
  material.useRoughnessFromMetallicTextureAlpha = false;
  material.useRoughnessFromMetallicTextureGreen = true;
  material.useMetallnessFromMetallicTextureBlue = true;
  material.specularIntensity = .42;

  const width = 2048, height = 1024, deckHeight = 768;
  const texture = new B.DynamicTexture('cfFlightDeckPaint', {width,height}, scene, true);
  const ctx = texture.getContext();
  const plates = steel.albedoTexture.getContext().canvas;
  const pixelX = width / 84, pixelZ = deckHeight / 28;
  for (let z = 0; z < height; z += pixelZ * 6.4) {
    for (let x = 0; x < width; x += pixelX * 6.4) {
      ctx.drawImage(plates, x, z, pixelX * 6.4, pixelZ * 6.4);
    }
  }
  ctx.save();
  ctx.translate(0, deckHeight / 2);
  ctx.scale(pixelX, -pixelZ);
  ctx.fillStyle = '#eee3cc';
  for (let x = 8; x <= 73; x += 6) ctx.fillRect(x - 1.6, -.27, 3.2, .54);
  for (const side of [-1,1]) {
    for (const [from,to] of [[3,38.8],[44,81.4]]) {
      ctx.fillRect(from, side * 12.8 - .17, to-from, .34);
    }
    for (const z of [2,4,6,8,10]) ctx.fillRect(78.8, side * z - .20, 2.65, .40);
  }
  ctx.fillStyle = '#d78b36';
  ctx.fillRect(82, -12.8, .8, 25.6);
  // Paint the elevator sill into the deck instead of layering coplanar faces.
  ctx.lineWidth=.16;
  ctx.strokeStyle='#e3a343';
  ctx.setLineDash([.56,.54]);
  ctx.strokeRect(7.875,-5.7,13.65,11.4);
  ctx.restore();

  ctx.save();
  ctx.translate(69.2 * pixelX, deckHeight / 2 - 7.6 * pixelZ);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#eee3cc';
  ctx.font = 'bold 118px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('01', 0, 0);
  ctx.restore();
  const random = textureRandom(8126);
  for (let i = 0; i < 5800; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(43,49,51,.16)' : 'rgba(154,161,157,.27)';
    ctx.fillRect(random() * width, random() * deckHeight, 1 + random() * 7, 1 + random() * 2);
  }
  texture.wrapU = texture.wrapV = B.Texture.CLAMP_ADDRESSMODE;
  texture.updateSamplingMode(B.Texture.TRILINEAR_SAMPLINGMODE);
  texture.anisotropicFilteringLevel = 8;
  texture.update();
  material.albedoTexture = texture;
  return material;
}

// A vertex shared by two charts gets a separate UV corner at the seam.
// Keep the authored normals so the split only affects the paint.
function unwrapCruiserArmor(mesh, material) {
  const {Vector3, Axis} = BABYLON;
  const indices = mesh.getIndices();
  const points = mesh.getVerticesData('position');
  const normals = mesh.getVerticesData('normal');
  const charts = new Map();
  const vertices = [], shading = [], uvs = [], triangles = [];
  const pointAt = index => Vector3.FromArray(points, index * 3);
  for (let i = 0; i < indices.length; i += 3) {
    const a = pointAt(indices[i]), b = pointAt(indices[i+1]), c = pointAt(indices[i+2]);
    const normal = Vector3.Cross(b.subtract(a), c.subtract(a));
    if (normal.lengthSquared() < 1e-12) continue;
    normal.normalize();
    const key = normal.asArray().map(n => Math.round(n * 100000)).join(',');
    if (!charts.has(key)) {
      const u = Vector3.Cross(Math.abs(normal.y) > .7 ? Axis.Z : Axis.Y, normal).normalize();
      charts.set(key, {u, v: Vector3.Cross(normal, u), corners: new Map()});
    }
    const {u, v, corners} = charts.get(key);
    for (let corner = 0; corner < 3; corner++) {
      const old = indices[i + corner];
      if (!corners.has(old)) {
        const point = pointAt(old), at = old * 3;
        corners.set(old, vertices.length / 3);
        vertices.push(point.x, point.y, point.z);
        shading.push(normals[at], normals[at + 1], normals[at + 2]);
        uvs.push(Vector3.Dot(point, u) / 7.8, Vector3.Dot(point, v) / 7.8);
      }
      triangles.push(corners.get(old));
    }
  }
  const data = new BABYLON.VertexData();
  Object.assign(data, {positions: vertices, normals: shading, indices: triangles, uvs});
  data.applyToMesh(mesh);
  mesh.releaseSubMeshes();
  new BABYLON.SubMesh(0, 0, vertices.length / 3, 0, triangles.length, mesh);
  mesh.material = material;
}

function mergeKit(meshes, name, parent, material, shadowGen = null) {
  if (!meshes.length) return null;
  for (const m of meshes) m.computeWorldMatrix(true);
  const merged = BABYLON.Mesh.MergeMeshes(meshes, true, true, undefined, false, false);
  if (!merged) return null;
  merged.name = name;
  merged.parent = parent;
  if (material.metadata?.armorUV) unwrapCruiserArmor(merged,material);
  else if (material.name === 'cfCruiserDeckSteelMat') applyCruiserDeckMaterial(merged, material);
  else merged.material = material;
  merged.receiveShadows = true;
  merged.isPickable = false;
  if (shadowGen) shadowGen.addShadowCaster(merged, false);
  return merged;
}

// A non-repeating port/starboard atlas. Red carries oxide, green carries soot
// and runoff, blue separates fresh repair panels from sun-bleached paint.
class CruiserServiceWear extends BABYLON.MaterialPluginBase {
  constructor(material,texture,warmPaint=false,hullEnamel=false) {
    super(material,'CruiserServiceWear',216,{
      CF_SERVICE_WEAR:false,CF_WARM_PAINT:false,CF_PAINTED_STEEL:false,CF_PAINTED_SHELL:false,CF_PRINT_SHELL:false,
    },true);
    this.texture=texture;
    this.warmPaint=warmPaint;
    this.hullEnamel=hullEnamel;
    this._enable(true);
  }
  prepareDefines(defines,scene,mesh) {
    defines.CF_SERVICE_WEAR=!!mesh?.name.startsWith('cf') && !mesh.name.startsWith('cfTurret');
    defines.CF_WARM_PAINT=defines.CF_SERVICE_WEAR&&this.warmPaint;
    defines.CF_PAINTED_STEEL=defines.CF_SERVICE_WEAR&&scene.metadata?.paintedIllustration===true;
    defines.CF_PAINTED_SHELL=defines.CF_PAINTED_STEEL&&this.hullEnamel&&mesh.name.startsWith('cfLoftedMainHull');
    defines.CF_PRINT_SHELL=defines.CF_PAINTED_SHELL&&scene.metadata.printShapes;
  }
  getSamplers(list) {list.push('cfWearAtlas');}
  bindForSubMesh(buffer) {buffer.setTexture('cfWearAtlas',this.texture);}
  getCustomCode(type) {
    if(type==='vertex') return {
      CUSTOM_VERTEX_DEFINITIONS:'#ifdef CF_SERVICE_WEAR\nvarying vec3 cfShipPoint;\n#endif',
      CUSTOM_VERTEX_MAIN_BEGIN:'#ifdef CF_SERVICE_WEAR\ncfShipPoint=position;\n#endif',
    };
    if(type!=='fragment')return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS:'#ifdef CF_SERVICE_WEAR\nvarying vec3 cfShipPoint; uniform sampler2D cfWearAtlas; vec3 cfWear;\n#endif',
      CUSTOM_FRAGMENT_UPDATE_ALBEDO:`
        #ifdef CF_SERVICE_WEAR
        vec2 wearUV=vec2((cfShipPoint.x+154.)/240.,1.-clamp((40.-cfShipPoint.y)/56.,.001,.999)*.5-step(0.,cfShipPoint.z)*.5);
        cfWear=texture2D(cfWearAtlas,wearUV).rgb;
        float oxidation=smoothstep(.14,.84,cfWear.r);
        vec3 rust=toLinearSpace(mix(vec3(.35,.17,.09),vec3(.70,.39,.18),cfWear.r));
        #if defined(CF_PAINTED_STEEL)
        // The hull chart carries the long strakes and butt joints in ship coordinates.
        #ifdef CF_PAINTED_SHELL
        #ifdef CF_WARM_PAINT
        surfaceAlbedo *= mix(.47,.67,cfWear.b);
        surfaceAlbedo = mix(surfaceAlbedo,rust*.48,oxidation*.28);
        surfaceAlbedo *= 1.-.40*cfWear.g;
        #else
        surfaceAlbedo *= mix(.35,.75,cfWear.b);
        surfaceAlbedo = mix(surfaceAlbedo,rust*.48,oxidation*.49);
        surfaceAlbedo *= 1.-.68*cfWear.g;
        #endif
        #ifdef CF_PRINT_SHELL
        // Pick out the atlas's staggered joints with a dark line and a
        // narrower sunward edge. Both use the same mip chain as the paint.
        float seam = smoothstep(.015,.23,cfWear.g);
        float lip = texture2D(cfWearAtlas,wearUV-vec2(.13/240.,.14/112.)).g;
        float glint = max(0.,lip-cfWear.g);
        surfaceAlbedo *= clamp(.96+1.4*(cfWear.b-.53),.61,1.3)*(1.-.56*seam);
        surfaceAlbedo += vec3(.115,.078,.041)*glint;
        #endif
        #else
        surfaceAlbedo *= mix(.86,1.13,cfWear.b);
        surfaceAlbedo = mix(surfaceAlbedo,rust*.51,oxidation*.28);
        surfaceAlbedo *= 1.-.19*cfWear.g;
        #endif
        #elif defined(CF_WARM_PAINT)
        surfaceAlbedo=mix(surfaceAlbedo*.88,surfaceAlbedo*1.20+vec3(.015,.014,.011),cfWear.b);
        surfaceAlbedo=mix(surfaceAlbedo,rust,oxidation*.76);
        surfaceAlbedo*=1.-.62*cfWear.g;
        #else
        surfaceAlbedo=mix(surfaceAlbedo*.72,surfaceAlbedo*1.32+vec3(.015,.014,.011),cfWear.b);
        surfaceAlbedo=mix(surfaceAlbedo,rust,oxidation*.89);
        surfaceAlbedo*=1.-.80*cfWear.g;
        #endif
        #endif`,
      CUSTOM_FRAGMENT_UPDATE_METALLICROUGHNESS:`
        #ifdef CF_SERVICE_WEAR
        metallicRoughness.r*=1.-cfWear.r*.92;
        metallicRoughness.g=mix(metallicRoughness.g,.94,clamp(cfWear.r+cfWear.g*.42,0.,1.));
        #endif`,
    };
  }
}

export function createCruiserMaterials(scene) {
  const B = BABYLON;
  const isNull = scene.getEngine() instanceof B.NullEngine;
  const painted = scene.metadata?.paintedIllustration;

  const hull = new B.PBRMaterial('cfCruiserHullMat', scene);
  hull.albedoColor = c3(painted ? '#3d5577' : '#4c769b').toLinearSpace();
  hull.metallic = 0.12;
  hull.roughness = 0.83;
  hull.environmentIntensity = 1.02;

  const hullDark = new B.PBRMaterial('cfCruiserHullDarkMat', scene);
  hullDark.albedoColor = c3(painted ? '#344969' : '#365677').toLinearSpace();
  hullDark.metallic = 0.15;
  hullDark.roughness = 0.82;
  hullDark.environmentIntensity = 0.75;

  const darkSteel = new B.PBRMaterial('cfCruiserDarkSteelMat', scene);
  darkSteel.albedoColor = c3('#3d454d');
  darkSteel.metallic = 0.62;
  darkSteel.roughness = 0.42;
  darkSteel.environmentIntensity = 0.72;

  const deckSteel = new B.PBRMaterial('cfCruiserDeckSteelMat', scene);
  deckSteel.albedoColor = c3('#d4d3cb').toLinearSpace();
  deckSteel.metallic = .38;
  deckSteel.roughness = .78;
  const boatWood = new B.PBRMaterial('cfBoatSeatWood', scene);
  boatWood.albedoColor = c3('#80644b').toLinearSpace();
  boatWood.metallic = 0;
  boatWood.roughness = .94;

  const redPaint=(name,color)=>{
    const material=new B.PBRMaterial(name,scene);
    material.albedoColor=c3(color).toLinearSpace();
    material.metallic=.06;material.roughness=.91;material.environmentIntensity=1.06;
    return material;
  };
  const crimson=redPaint('cfCruiserCrimsonMat',painted?'#e34432':'#f35037');
  const underbody=redPaint('cfCruiserUnderbodyVermilion',painted?'#cd4235':'#ed593e');
  if (!isNull) {
    const applyPlates = (material, maps, metallic = 1) => {
      material.albedoTexture = maps.albedo;
      material.bumpTexture = maps.normal;
      material.metallicTexture = maps.surface;
      material.useRoughnessFromMetallicTextureAlpha = false;
      material.useRoughnessFromMetallicTextureGreen = true;
      material.useMetallnessFromMetallicTextureBlue = true;
      material.metallic = metallic;
      material.roughness = 1;
    };
    const plates = createNavalHullTextures(scene);
    plates.normal.level = .28;
    for (const material of [hull, hullDark]) applyPlates(material, plates);
    applyPlates(crimson, plates, .16);
    applyPlates(underbody,plates,.11);
    if(painted){
      for(const material of [hull,crimson,underbody]){
        material.albedoTexture=null;
        material.metallicTexture=null;
        material.bumpTexture=null;
        material.metallic=.06;
        material.roughness=.91;
      }
    }
    const deckPlates = createNavalHullTextures(scene, true);
    deckPlates.normal.level = .37;
    applyPlates(deckSteel, deckPlates);
  }

  const white = new B.PBRMaterial('cfCruiserWhiteMat', scene);
  white.albedoColor = c3('#f2e7ce').toLinearSpace();
  white.metallic = 0.06;
  white.roughness = 0.82;

  const steelGrain=isNull?null:new B.Texture('./assets/textures/nomad/colossus-armor.webp',scene);
  if(steelGrain){
    steelGrain.anisotropicFilteringLevel=8;
  }
  // The armor parts use metre-scale paint grain in place of shell plate strips.
  const upperFinish=(name,color)=>{
    const material=new B.PBRMaterial(name,scene);
    material.albedoColor=c3(color).toLinearSpace();
    material.albedoTexture=steelGrain;
    material.metallic=.14;
    material.roughness=.85;
    material.environmentIntensity=.78;
    material.metadata={armorUV:true};
    return material;
  };
  const upperArmor=upperFinish('cfCruiserPressedBlue',painted?'#506b8b':'#6387a5');
  const upperDark=upperFinish('cfCruiserPressedDark',painted?'#3d526e':'#486585');

  const brass = new B.PBRMaterial('cfCruiserBrassMat', scene);
  brass.albedoColor = c3('#cfa24c');
  brass.metallic = 0.82;
  brass.roughness = 0.30;

  const amberGlow = new B.StandardMaterial('cfCruiserAmberGlowMat', scene);
  amberGlow.emissiveColor = c3('#ffaa38');
  amberGlow.diffuseColor = c3('#ffe29c');
  amberGlow.disableLighting = true;

  return { hull, hullDark, darkSteel, deckSteel, boatWood, crimson, underbody, white, brass, amberGlow, upperArmor, upperDark };
}

/**
 * Module 1: Cruiser hull and collision proxy.
 */
function buildCruiserHull(scene, parent, mats, shadowGen) {
  const B = BABYLON;
  const hullStations = [
    // Sharp flared clipper bow (-X = forward)
    { x: -110.64, halfBeamTop: 0.7,  halfBeamMid: 0.45, halfBeamKeel: 0.2,  yTop: 12.0, yMid: 4.5,  yKeel: -4.8 },
    { x: -102.16, halfBeamTop: 6.4,  halfBeamMid: 4.4,  halfBeamKeel: 1.6,  yTop: 11.0, yMid: 2.6,  yKeel: -8.7 },
    { x: -91.56, halfBeamTop: 11.6, halfBeamMid: 9.4,  halfBeamKeel: 4.4,  yTop: 10.2, yMid: 1.0,  yKeel: -11.6 },
    { x:  -78.84, halfBeamTop: 15.6, halfBeamMid: 13.8, halfBeamKeel: 7.4,  yTop: 9.6,  yMid: -0.2, yKeel: -12.5 },
    { x:  -64, halfBeamTop: 18.6, halfBeamMid: 17.2, halfBeamKeel: 10.0, yTop: 9.2,  yMid: -1.2, yKeel: -12.9 },
    // Midships & Aft hull cleanly supporting the wide 28m x 80m flat flight deck (yTop=2.25 below runway!)
    { x:  -40, halfBeamTop: 19.6, halfBeamMid: 18.4, halfBeamKeel: 11.0, yTop: 2.35, yMid: -2.0, yKeel: -13.0 },
    { x:  -10, halfBeamTop: 19.6, halfBeamMid: 18.4, halfBeamKeel: 10.8, yTop: 2.25, yMid: -2.2, yKeel: -12.8 },
    { x:   18, halfBeamTop: 18.0, halfBeamMid: 16.6, halfBeamKeel: 9.2,  yTop: 2.25, yMid: -2.2, yKeel: -11.6 },
    { x:   44, halfBeamTop: 16.2, halfBeamMid: 14.2, halfBeamKeel: 6.8,  yTop: 2.25, yMid: -2.0, yKeel: -9.6 },
    { x:   66, halfBeamTop: 14.2, halfBeamMid: 11.4, halfBeamKeel: 4.4,  yTop: 2.25, yMid: -1.6, yKeel: -7.4 },
    { x:   82, halfBeamTop: 12.8, halfBeamMid: 9.2,  halfBeamKeel: 3.0,  yTop: 2.25, yMid: -1.2, yKeel: -5.4 },
  ];
  // Add section boundaries for paint bands. Interpolation preserves the hull surface.
  const bowShoulder = hullStations[1], bowFlare = hullStations[2];
  const paintStations = bowBands.map(x => {
    const t = (x - bowShoulder.x) / (bowFlare.x - bowShoulder.x);
    return Object.fromEntries(Object.keys(bowShoulder).map(key => [
      key, key === 'x' ? x : bowShoulder[key] + t * (bowFlare[key] - bowShoulder[key]),
    ]));
  });
  hullStations.splice(2, 0, ...paintStations);
  const hull = createLoftedHull(scene, 'cfLoftedMainHull', hullStations, mats, parent, shadowGen, { bowRake: 7.685, bands: bowBands });
  attachIllustrationShape(hull, bowLight);
  const hullWorld = hull.computeWorldMatrix(true);
  const toLocal = B.Matrix.Invert(hullWorld);

  const brassParts = [], darkParts = [], glowParts = [], lipParts = [];
  const put = (arr, m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); arr.push(m); };

  const hullSide = (x, y, side) => {
    const origin = B.Vector3.TransformCoordinates(new B.Vector3(x, y, side * 36), hullWorld);
    const direction = B.Vector3.TransformNormal(new B.Vector3(0, 0, -side), hullWorld).normalize();
    const hit = new B.Ray(origin, direction, 36).intersectsMesh(hull);
    return hit.hit ? B.Vector3.TransformCoordinates(hit.pickedPoint, toLocal).z : null;
  };

  // Follow the flared bow with a segmented paint mask in hull coordinates.
  if (!(scene.getEngine() instanceof B.NullEngine)) {
    const patchParts=[];
    // Donor sheets sit on the sampled shell, including the bow flare.
    for(const [cx,cy,w,h,side,tile,tilt] of [
      [-89,.15,5.6,2.7,-1,0,.10],[-84,.2,3.8,2.4,-1,3,-.04],
      [-68,3.4,5.1,2.0,-1,3,-.11],[-57,1.0,9.2,3.8,-1,1,-.09],
      [-16,-2.7,10.4,3.1,-1,0,.08],[30,-3.0,8.9,2.6,-1,3,.06],
      [-95,4.4,3.4,2.4,1,0,-.05],[-86,-.6,7.8,3.1,1,1,-.06],
      [-78,-.8,4.4,2.6,1,3,-.19],[-66,3.3,4.1,3.1,1,3,.13],
      [-4,-1.1,13.2,2.9,1,0,-.07],[52,-3.6,8.4,3.0,1,1,.14],
    ]) {
      const positions=[],normals=[],uvs=[],indices=[];
      for(let j=0;j<=4;j++)for(let i=0;i<=8;i++) {
        const u=i/8,v=j/4,x=cx+(u-.5)*w,y=cy+(v-.5)*h+(u-.5)*w*tilt;
        const z=hullSide(x,y,side);
        if(z===null)continue;
        const ridge=tile===1 ? .18*Math.sin(Math.PI*u)*Math.sin(Math.PI*v) : 0;
        positions.push(x,y,z+side*(.14+ridge));
        uvs.push((tile%2+u)*.5,(1-Math.floor(tile/2)+v)*.5);
        if(i&&j){
          const k=j*9+i;
          if(side<0)indices.push(k-10,k-9,k,k-10,k,k-1);
          else indices.push(k-10,k,k-9,k-10,k-1,k);
        }
      }
      if(positions.length!==45*3)continue;
      B.VertexData.ComputeNormals(positions,indices,normals);
      if(tile===0) {
        // A strap from a different stock bridges the damaged edge of the donor sheet.
        const strap=[];
        for(let j=0;j<5;j++){
          const x=cx+w*(.29+j*.025), y=cy+h*(-.67+j*.33),z=hullSide(x,y,side);
          if(z===null)continue;
          strap.push(new B.Vector3(x,y,z+side*.20));
          if(j%2===0)put(brassParts,B.MeshBuilder.CreateCylinder('cfFieldWasher',{diameter:.24,height:.11,tessellation:6},scene),x,y,z+side*.32,Math.PI/2);
        }
        if(strap.length>1)darkParts.push(B.MeshBuilder.CreateTube('cfFieldFishplate',{path:strap,radius:.20,tessellation:4,cap:B.Mesh.CAP_ALL},scene));
      }
      if(tile===1){
        // Short, uneven beads pick up light beneath the buckled donor plate.
        for(let j=0;j<7;j++){
          const x=cx+w*(-.40+.13*j),y=cy-h*.41+(x-cx)*tilt;
          const a=hullSide(x,y,side),b=hullSide(x+.36,y+.035,side);
          if(a===null||b===null)continue;
          darkParts.push(B.MeshBuilder.CreateTube('cfRepairWeld',{
            path:[new B.Vector3(x,y,a+side*.30),new B.Vector3(x+.36,y+.035,b+side*.30)],
            radius:.072,tessellation:5,cap:B.Mesh.CAP_ALL
          },scene));
        }
      }
      const panel=new B.Mesh('cfRivetedDonorPanel',scene), vd=new B.VertexData();
      Object.assign(vd,{positions,normals,uvs,indices});vd.applyToMesh(panel);patchParts.push(panel);
    }
    const donor=new B.PBRMaterial('cfSalvagedPlate',scene);
    donor.albedoTexture=fieldRepairTexture(scene);donor.useAlphaFromAlbedoTexture=true;
    donor.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHATEST;donor.backFaceCulling=false;
    donor.roughness=.76;donor.metallic=.30;
    if(scene.metadata?.paintedIllustration){
      donor.albedoColor=c3('#e9deca').toLinearSpace();
      donor.roughness=.93;
      donor.metallic=.11;
      applyIllustrativeLighting(donor,.43,parent);
    }
    mergeKit(patchParts,'cfHullRepairs',parent,donor);
    const lettering = new B.DynamicTexture('cfBowLettering',{width:768,height:128},scene,true);
    const ctx = lettering.getContext();
    ctx.fillStyle='#ead9aa';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 88px Georgia, serif';ctx.fillText('БРОДЯГА',384,65);
    for(let i=0;i<3;i++) {
      const w=74-i*16;
      for(const x of [76,692]) ctx.fillRect(x-w/2,47+i*12,w,4);
    }
    // Compass rose between stepped wings on both bow nameplates.
    for(const x of [76,692]){
      ctx.fillStyle='#284b50';ctx.beginPath();ctx.arc(x,65,23,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#e4c88b';ctx.lineWidth=3;ctx.stroke();
      ctx.fillStyle='#eed9a7';ctx.beginPath();
      for(let i=0;i<8;i++){const angle=i*Math.PI/4,r=i%2?5:18;
        const px=x+Math.sin(angle)*r,py=65-Math.cos(angle)*r;
        if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);}
      ctx.closePath();ctx.fill();
    }
    const chip=textureRandom(1936);
    ctx.globalCompositeOperation='destination-out';
    for(let i=0;i<640;i++)ctx.fillRect(chip()*768,chip()*128,1+chip()**2*10,.7+chip()*2.2);
    ctx.globalCompositeOperation='source-over';
    lettering.update();lettering.hasAlpha=true;
    const enamel=new B.PBRMaterial('cfIvoryLetterPaint',scene);
    enamel.albedoTexture=lettering;enamel.useAlphaFromAlbedoTexture=true;
    enamel.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHATEST;
    enamel.backFaceCulling=false;enamel.roughness=.84;enamel.metallic=0;
    const parts=[];
    for(const side of [-1,1]) {
      const points=[],uv=[],faces=[],n=[];
      for(let i=0;i<=12;i++) {
        const u=i/12,x=-87+(side>0?u:1-u)*16;
        for(const y of [1.85,5.02]) {
          const z=hullSide(x,y,side);
          points.push(x,y,z+side*.105);uv.push(u,(y-1.85)/3.17);
          n.push(0,.12,side*.993);
        }
        if(i) {const k=i*2;faces.push(k-2,k-1,k,k,k-1,k+1);}
      }
      const mesh=new B.Mesh('cfHullLetters',scene),vd=new B.VertexData();
      vd.positions=points;vd.uvs=uv;vd.indices=faces;vd.normals=n;vd.applyToMesh(mesh);parts.push(mesh);
    }
    mergeKit(parts,'cfBowName',parent,enamel);
  }
  // Recessed-looking glazing mounted on the actual side of the loft.
  for (const side of [-1, 1]) {
    // Half-round rubbing strake follows the sheer line through every station.
    const sheer = hullStations.slice(1,-1).map(st => {
      const y = st.yTop - .77;
      return new B.Vector3(st.x, y, hullSide(st.x,y,side) ?? side*st.halfBeamTop);
    });
    darkParts.push(B.MeshBuilder.CreateTube('cfSheerStrake', {path:sheer, radius:.21, tessellation:8}, scene));
    const lip=hullStations.filter(st=>st.x<=-64).map(st=>new B.Vector3(st.x,st.yTop+.015,side*st.halfBeamTop));
    lipParts.push(B.MeshBuilder.CreateTube('cfForedeckLip',{path:lip,radius:.16,tessellation:6},scene));
    const hawseZ = hullSide(-102.16, 6.6, side);
    if (hawseZ !== null) {
      const z = hawseZ + side * .12;
      put(darkParts, B.MeshBuilder.CreateCylinder(`cfHawseWell_${side}`, { diameter: 1.44, height: .3, tessellation: 12 }, scene), -102.16, 6.6, z, Math.PI / 2);
      put(brassParts, B.MeshBuilder.CreateTorus(`cfHawseRim_${side}`, { diameter: 1.34, thickness: .17, tessellation: 12 }, scene), -102.16, 6.6, z + side * .12, Math.PI / 2);
      // Stowed stockless anchor. Follow the skin as the bow narrows towards the keel.
      const at = (dx, y) => {
        const x = -102.16 + dx;
        return new B.Vector3(x,y,(hullSide(x,y,side) ?? hawseZ) + side*.38);
      };
      for (const arm of [-1,1]) {
        const path = [at(0,2.7),at(arm*.85,2.8),at(arm*1.65,3.24),at(arm*2.05,4.02)];
        darkParts.push(B.MeshBuilder.CreateTube('cfAnchorPalm',{path,radius:.32,tessellation:7,cap:B.Mesh.CAP_ALL},scene));
      }
      darkParts.push(B.MeshBuilder.CreateTube('cfAnchorShank',{path:[at(0,2.65),at(.15,5.5),at(0,6.57)],radius:.30,tessellation:8},scene));
      for(let link=0;link<20;link++) {
        const t=link/19, x=-104+5.6*t, y=11.35-.56*t;
        const chain=B.MeshBuilder.CreateTorus('cfForedeckCable',{diameter:.54,thickness:.115,tessellation:10},scene);
        chain.scaling.x=1.52;chain.rotation.x=link%2?.96:.16;
        chain.position.set(x,y,side*(2.24-.44*t));darkParts.push(chain);
      }
      const drum = B.MeshBuilder.CreateLathe('cfAnchorWindlass',{shape:[[0,0],[.99,0],[1,.18],[.68,.35],[.68,1.05],[1,1.18],[.97,1.34],[0,1.34]].map(([r,h])=>new B.Vector3(r,h,0)),tessellation:16},scene);
      put(darkParts,drum,-99.2,10.68,side*1.8);

    }
    for (const [height, start, end] of [[5.8, -90, -65], [0.4, -37, 69]]) {
      for (let x = start; x <= end; x += 4.6) {
        const z = hullSide(x, height, side);
        if (z === null) continue;
        const name = `${side}_${height}_${x}`;
        put(darkParts, B.MeshBuilder.CreateCylinder(`cfPortRecess_${name}`, { diameter: 1.08, height: .34, tessellation: 12 }, scene), x, height, z, Math.PI / 2);
        put(brassParts, B.MeshBuilder.CreateTorus(`cfPortRim_${name}`, { diameter: .84, thickness: .11, tessellation: 10 }, scene), x, height, z + side * .18, Math.PI / 2);
        if (Math.round((x - start) / 4.6) % 4 !== 2) {
          put(glowParts, B.MeshBuilder.CreateCylinder(`cfPortGlass_${name}`, { diameter: .68, height: .10, tessellation: 10 }, scene), x, height, z + side * .16, Math.PI / 2);
        }
      }
    }
    const deckEdge = hullStations.filter(station => station.x >= -102.16 && station.x <= -64);
    for (const height of [.46, 1.02]) {
      const path = deckEdge.map(station => new B.Vector3(station.x, station.yTop + height, side * (station.halfBeamTop - .36)));
      darkParts.push(B.MeshBuilder.CreateTube(`cfForedeckRail_${side}_${height}`, { path, radius: .075, tessellation: 6, cap: B.Mesh.CAP_ALL }, scene));
    }
    for (let i = 1; i < deckEdge.length; i++) {
      const a = deckEdge[i - 1], b = deckEdge[i];
      const count = Math.ceil((b.x - a.x) / 3.5);
      for (let j = 0; j < count; j++) {
        const t = j / count;
        const x = a.x + (b.x - a.x) * t;
        const y = a.yTop + (b.yTop - a.yTop) * t;
        const z = side * (a.halfBeamTop + (b.halfBeamTop - a.halfBeamTop) * t - .36);
        put(darkParts, B.MeshBuilder.CreateCylinder(`cfForedeckStanchion_${side}_${i}_${j}`, { diameter: .17, height: 1.08, tessellation: 6 }, scene), x, y + .52, z);
      }
    }
  }
  put(brassParts, B.MeshBuilder.CreateCylinder('cfBowCapstan', { diameterTop: 1.5, diameterBottom: 2.0, height: 1.3, tessellation: 10 }, scene), -101, 11.0, 0);

  mergeKit(brassParts, 'cfHullBrassKit', parent, mats.brass, null);
  mergeKit(lipParts, 'cfForedeckEdge', parent, mats.white, null);
  mergeKit(darkParts, 'cfHullFittings', parent, mats.darkSteel, null);
  mergeKit(glowParts, 'cfHullPortholes', parent, mats.amberGlow, null);
}

/**
 * Module 2: TWO Large Animation-Ready Superfiring Triple-Barrel 6-inch Cruiser Turrets (A, B).
 * Uses Babylon.js 8 Pivot-Before-Geometry hierarchy: yawPivot -> pitchPivot so turrets rotate & elevate live!
 */
function createGunhouse(scene, name) {
  const B = BABYLON;
  const outline = [[-6.5,-3.06],[-4.95,-4.25],[-2.1,-4.73],[3.9,-4.70],[6.02,-3.84],[7,-2.42],
    [7,2.42],[6.02,3.84],[3.9,4.70],[-2.1,4.73],[-4.95,4.25],[-6.5,3.06]];
  const sections = [
    { height: .16, scale: .91, shift: .12 },
    { height: .64, scale: 1, shift: 0 },
    { height: 2.89, scale: .94, shift: .12 },
    { height: 3.86, scale: .75, shift: .79 },
  ];
  const positions = [], indices = [], uvs = [], normals = [];
  const count = outline.length;
  for (const [row, section] of sections.entries()) {
    for (const [i, [x,z]] of outline.entries()) {
      positions.push(x * section.scale + section.shift, section.height, z * section.scale);
      uvs.push((x + 6.5) / 13.5, (z + 4.73) / 9.46);
      if (row === 0) continue;
      const a = (row - 1) * count + i;
      const b = (row - 1) * count + (i + 1) % count;
      indices.push(a, b, a + count, b, b + count, a + count);
    }
  }
  const top = (sections.length - 1) * count;
  for (let i = 1; i < count - 1; i++) indices.push(0, i + 1, i, top, top + i, top + i + 1);
  B.VertexData.ComputeNormals(positions, indices, normals);
  const mesh = new B.Mesh(name, scene);
  Object.assign(new B.VertexData(), { positions, indices, normals, uvs }).applyToMesh(mesh);
  return mesh.convertToFlatShadedMesh();
}

function buildMainBatteryTurrets(scene, parent, mats, shadowGen) {
  const B = BABYLON;
  const staticBarbParts = [], staticBrassParts = [];
  const turretHandles = [];

  const specs = [
    { id: 'A', x: -89.44, y: 10.6, elev: 0.11 },
    { id: 'B', x:  -74.6, y: 15.2, elev: 0.14 },
  ];
  for (const t of specs) {
    const barbH = t.y - 8.4;
    const barb = B.MeshBuilder.CreateCylinder(`cfBarb_${t.id}`, { diameter: 11.2, height: barbH, tessellation: 18 }, scene);
    barb.position.set(t.x, 8.4 + barbH * 0.5, 0); staticBarbParts.push(barb);
    const ring = B.MeshBuilder.CreateTorus(`cfBarbRing_${t.id}`, { diameter: 11.4, thickness: 0.36, tessellation: 20 }, scene);
    ring.position.set(t.x, t.y + 0.1, 0); staticBrassParts.push(ring);

    // 1. Yaw pivot at turret center
    const yawPivot = new B.TransformNode(`cfMainTurretYaw_${t.id}`, scene);
    yawPivot.parent = parent;
    yawPivot.position.set(t.x, t.y, 0);

    // Turret gunhouse geometry (merged per-turret under yawPivot so it rotates cleanly as 1 draw call!)
    const houseParts = [], armorParts = [], brassParts = [];
    const putLocal = (arr, m, lx, ly, lz, rx = 0, ry = 0, rz = 0) => { m.position.set(lx, ly, lz); m.rotation.set(rx, ry, rz); arr.push(m); };
    houseParts.push(createGunhouse(scene, `cfGunHouse_${t.id}`));
    putLocal(armorParts, B.MeshBuilder.CreateCylinder(`cfGunRF_${t.id}`, { diameter: 0.92, height: 12.2, tessellation: 10 }, scene), 3.6, 3.1, 0, Math.PI * 0.5, 0, 0);
    putLocal(brassParts, B.MeshBuilder.CreateBox(`cfGunSight_${t.id}`, { width: 1.4, height: 0.7, depth: 2.2 }, scene), -1.5, 4.18, 0);
    for (const bz of [-2.4, 0.0, 2.4]) {
      putLocal(armorParts, B.MeshBuilder.CreateSphere(`cfBlastBag_${t.id}_${bz}`, { diameterX: 2.4, diameterY: 1.6, diameterZ: 1.6, segments: 8 }, scene), -6.6, 2.5, bz);
    }
    mergeKit(houseParts, `cfTurretHouse_${t.id}`, yawPivot, mats.upperArmor, shadowGen);
    mergeKit(armorParts, `cfTurretArmor_${t.id}`, yawPivot, mats.upperDark, shadowGen);
    mergeKit(brassParts, `cfTurretBrass_${t.id}`, yawPivot, mats.brass, null);

    // 2. Pitch pivot at trunnion axis (-6.6, 2.5, 0) for triple 19m barrels
    const pitchPivot = new B.TransformNode(`cfMainTurretPitch_${t.id}`, scene);
    pitchPivot.parent = yawPivot;
    pitchPivot.position.set(-6.6, 2.5, 0);
    pitchPivot.rotation.z = -t.elev;
    const barrelParts = [];
    for (const bz of [-2.4, 0.0, 2.4]) {
      putLocal(barrelParts, B.MeshBuilder.CreateCylinder(`cfSleeve_${t.id}_${bz}`, { diameter: 1.05, height: 4.8, tessellation: 10 }, scene), -2.2, 0, bz, 0, 0, Math.PI * 0.5);
      putLocal(barrelParts, B.MeshBuilder.CreateCylinder(`cfBarrel_${t.id}_${bz}`, { diameterTop: 0.42, diameterBottom: 0.68, height: 18.8, tessellation: 10 }, scene), -9.8, 0, bz, 0, 0, Math.PI * 0.5);
    }
    mergeKit(barrelParts, `cfTurretBarrels_${t.id}`, pitchPivot, mats.darkSteel, shadowGen);
    turretHandles.push({ id: t.id, yawPivot, pitchPivot, baseElev: t.elev });
  }

  mergeKit(staticBarbParts, 'cfMainBarbettesHull', parent, mats.upperDark, shadowGen);
  mergeKit(staticBrassParts, 'cfMainBarbettesBrass', parent, mats.brass, null);
  return turretHandles;
}

/**
 * Cruiser superstructure with a rounded liner bridge, stepped observation decks,
 * a short rigged foremast and two raked funnels.
 */
function buildMidshipsSuperstructure(scene, parent, mats, shadowGen) {
  const B = BABYLON;
  const hullParts = [], darkHullParts = [], darkParts = [], crimsonParts = [], brassParts = [], glowParts = [], deckParts = [];
  const put = (arr, m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scaling.set(sx, sy, sz);
    arr.push(m);
  };

  // Sculpted Stepped 1930s Cruiser Waist (NO giant 18m rectangular shipping-container box!)
  // Lower hull freeboard continues smoothly from the bow forecastle (y = 2.6..10.6), then steps INWARD
  // with an open waist promenade, angled cruiser stanchions, lifeboats & curved deckhouse galleries!
  // The widened starboard hangar replaces the old starboard waist. Its outer
  // shoulder is built by buildHangarOuterPlating, outside the two starboard bays.
  const side = -1;
  {
    // Lower waist hull strake matching forecastle height (only 8m tall instead of 18m!)
    put(hullParts, B.MeshBuilder.CreateBox(`cfWaistLower_${side}`, { width: 58.0, height: 8.2, depth: 3.6 }, scene), -27.0, 6.8, side * 18.2, side * -0.08);
    // Open waist promenade deck + brass safety railing at y = 11.0 (breaks up the side silhouette!)
    put(deckParts, B.MeshBuilder.CreateBox(`cfWaistWalk_${side}`, { width: 54.0, height: 0.45, depth: 4.8 }, scene), -26.0, 11.0, side * 16.68);
    put(brassParts, B.MeshBuilder.CreateBox(`cfWaistRail_${side}`, { width: 54.0, height: 0.22, depth: 0.16 }, scene), -26.0, 12.1, side * 18.8);
    // Recessed, stepped upper shelter-deck coaming & angled naval support pillars (airy 1930s cruiser architecture!)
    for (let px = -50; px <= 0; px += 8.2) {
      put(darkHullParts, B.MeshBuilder.CreateCylinder(`cfWaistStanchion_${side}_${px}`, { diameterTop: 0.65, diameterBottom: 0.95, height: 9.8, tessellation: 8 }, scene), px, 16.0, side * 17.6, side * 0.10);
    }
    // Curved/stepped armored bridge-wing gallery mid-waist (breaks the straight horizontal box line!)
    put(hullParts, B.MeshBuilder.CreateCylinder(`cfWaistSponson_${side}`, { diameter: 9.5, height: 3.6, tessellation: 12 }, scene), -38.0, 13.4, side * 16.8);
    put(brassParts, B.MeshBuilder.CreateTorus(`cfWaistSponsonRim_${side}`, { diameter: 9.7, thickness: 0.22, tessellation: 16 }, scene), -38.0, 15.2, side * 16.8);
    // Lower hull portholes along the sleek waist freeboard
    for (let px = -50; px <= -4; px += 6.0) {
      put(glowParts, B.MeshBuilder.CreateCylinder(`cfCitPortB_${side}_${px}`, { diameter: 0.80, height: 0.25, tessellation: 8 }, scene), px, 8.2, side * 20.1, Math.PI * 0.5);
    }
  }
  // Tapered shoulders connect the forecastle with the sheltered midships deck.
  const shoulders = [
    { x:-70, halfBeamTop:7.8, halfBeamMid:9.5, halfBeamKeel:9.1, yTop:13.5, yMid:11.3, yKeel:9.15 },
    { x:-66, halfBeamTop:9.1, halfBeamMid:11.25, halfBeamKeel:10.1, yTop:15.1, yMid:12.0, yKeel:8.98 },
    { x:-61, halfBeamTop:11.3, halfBeamMid:13.8, halfBeamKeel:12.1, yTop:18.9, yMid:13.35, yKeel:8.9 },
    { x:-55, halfBeamTop:14.2, halfBeamMid:16.45, halfBeamKeel:14, yTop:20.88, yMid:14.7, yKeel:8.8 },
    { x:-49, halfBeamTop:16.4, halfBeamMid:17.5, halfBeamKeel:15, yTop:21.1, yMid:15, yKeel:8.8 },
  ];
  const fairing=createLoftedHull(scene,'cfForecastleShoulders',shoulders,{...mats,underbody:mats.hullDark},parent,shadowGen,{decorate:false});
  unwrapCruiserArmor(fairing,mats.upperArmor);
  // Frame the upper stair hatch into the steel deck itself.
  for(const [left,right,near,far] of [
    [-49,-18.9,-16.7,16.7],[-11.6,1,-16.7,16.7],
    [-18.9,-11.6,-16.7,-14.9],[-18.9,-11.6,-9.2,16.7],
  ]){
    put(deckParts,B.MeshBuilder.CreateBox('cfUpperDeckMain',{width:right-left,height:.65,depth:far-near},scene),
      (left+right)*.5,20.78,(near+far)*.5);
  }
  put(darkHullParts, B.MeshBuilder.CreateBox('cfUpperRailL', { width: 54.2, height: 0.7, depth: 0.35 }, scene), -25.0, 21.6, -17.0);
  put(darkHullParts, B.MeshBuilder.CreateBox('cfUpperRailR', { width: 54.2, height: 0.7, depth: 0.35 }, scene), -25.0, 21.6,  17.0);

  // Three low, enclosed observation levels share the rounded profile of a liner.
  const bx = -41.015, bz = -18.9;
  const bridgeIvory = [], panes = [];
  const curvedEndSteps = 12;
  const wrap = (length, width) => [-1, 1].flatMap(end => {
    const offset = end * (length - width) / 2;
    return Array.from({length: curvedEndSteps + 1}, (_, i) => {
      const angle = Math.PI * (i / curvedEndSteps + (end === -1 ? .5 : -.5));
      return [offset + Math.cos(angle) * width / 2, Math.sin(angle) * width / 2];
    });
  });
  const ribbon = (name, x, bands, closed = false) => {
    const positions = [], indices = [], normals = [], uvs = [];
    const count = (curvedEndSteps + 1) * 2;
    for (const [row, [y, length, width]] of bands.entries()) {
      wrap(length, width).forEach(([px, z], i) => {
        positions.push(-34+(x+px+42.5)*.61, y, bz+z*.36);
        uvs.push(i / count, y * .21);
        if (!row) return;
        const a = (row - 1) * count + i, b = (row - 1) * count + (i + 1) % count;
        indices.push(a, b, a + count, b, b + count, a + count);
      });
    }
    if (closed) {
      const [y, length, width] = bands.at(-1), rim = positions.length / 3;
      for (const [px, z] of wrap(length, width)) {
        positions.push(-34+(x+px+42.5)*.61, y, bz+z*.36); uvs.push(px / length + .5, z / width + .5);
      }
      for (let i = 1; i < count - 1; i++) indices.push(rim, rim + i, rim + i + 1);
    }
    B.VertexData.ComputeNormals(positions, indices, normals);
    const mesh = new B.Mesh(name, scene);
    Object.assign(new B.VertexData(), {positions, indices, normals, uvs}).applyToMesh(mesh);
    return mesh;
  };
  for (const [x, base, length, width, sill, glassHeight, eyebrow] of [
    [-42.5, 21.06, 37, 19.6, 2.77, 2.13, 1.06],
    [-48.0, 27.02, 25, 16.4, 1.14, 2.16, 1.04],
    [-51.0, 31.36, 17, 12.5, 1.00, 1.76, 1.24],
  ]) {
    const bottom = base + sill, top = bottom + glassHeight;
    bridgeIvory.push(ribbon('cfBridgeCoaming', x, [
      [base, length - 1.2, width - .95], [base + .32, length, width],
      [bottom - .19, length, width], [bottom, length + .21, width + .21],
    ]));
    panes.push(ribbon('cfBridgeGlazing', x, [[bottom, length - .26, width - .26], [top, length - .26, width - .26]]));
    bridgeIvory.push(ribbon('cfBridgeEyebrow', x, [
      [top, length + .44, width + .44], [top + eyebrow * .53, length + .30, width + .30],
      [top + eyebrow, length - .62, width - .62],
    ], true));

    const post = (px, z, angle) => put(bridgeIvory,
      B.MeshBuilder.CreateBox('cfBridgeMullion', {width: .32, height: glassHeight + .12, depth: .23}, scene),
      -34+(x+px+42.5)*.61, (bottom + top) * .5, bz+z*.36, 0, -angle);
    const radius = (width - .10) * .5, span = (length - width) * .5;
    for (const end of [-1, 1]) {
      for (let i = 0; i <= 8; i++) {
        const angle = Math.PI * (i / 8 + (end < 0 ? .5 : -.5));
        post(end * span + radius * Math.cos(angle), radius * Math.sin(angle), angle);
      }
    }
    const posts = Math.ceil(span * 2 / 2.10);
    for (let i = 1; i < posts; i++) {
      const px = -span + (i / posts) * span * 2;
      for (const side of [-1, 1]) post(px, side * radius, side * Math.PI / 2);
    }
  }
  // The rangefinder and foremast grow out of the upper roof.
  put(bridgeIvory, B.MeshBuilder.CreateCylinder('cfDirectorBase', {diameterTop: 3.65, diameterBottom: 5.2, height: 2.85, tessellation: 24}, scene), bx, 36.72, bz);
  put(brassParts, B.MeshBuilder.CreateBox('cfDirectorRangefinder', {width: .86, height: .58, depth: 6.7}, scene), bx - .27, 38.25, bz);

  const glass = new B.PBRMaterial('cfBridgeGlass', scene);
  glass.albedoColor = c3('#30464b').toLinearSpace();
  glass.emissiveColor = c3('#bd814c').toLinearSpace().scale(.028);
  glass.metallic = .06;
  glass.roughness = .83;
  glass.environmentIntensity = .48;
  mergeKit(panes, 'cfBridgePanoramicGlazing', parent, glass);
  // Searchlights sit just above the lower roof on the outboard bridge wings.
  for (const sz of [bz-3.3, bz+3.3]) {
    put(darkHullParts, B.MeshBuilder.CreateCylinder(`cfSlPod_\${sz}`, {diameter: 2.6, height: .72, tessellation: 16}, scene), -36, 27.25, sz);
    put(brassParts, B.MeshBuilder.CreateCylinder(`cfSlDrum_\${sz}`, {diameter: 1.35, height: 1.6, tessellation: 16}, scene), -36.6, 28.1, sz, 0, 0, Math.PI * .5);
    put(glowParts, B.MeshBuilder.CreateDisc(`cfSlLens_\${sz}`, {radius: .6, tessellation: 16}, scene), -37.43, 28.1, sz, 0, -Math.PI * .5, 0);
  }

  put(darkParts, B.MeshBuilder.CreateCylinder('cfMastMain', {diameterTop: .23, diameterBottom: 1.12, height: 16.0, tessellation: 10}, scene), bx, 45.75, bz);
  put(darkParts, B.MeshBuilder.CreateBox('cfYardMain', {width: .21, height: .19, depth: 15.0}, scene), bx, 48.8, bz);
  put(darkParts, B.MeshBuilder.CreateBox('cfYardUpper', {width: .16, height: .15, depth: 8.5}, scene), bx, 51.45, bz);
  mountServiceEnsign(scene, parent, new B.Vector3(bx, 53.55, bz), 7.8, 2.6);
  const riggingSpans = [
    [new B.Vector3(bx, 51.45, bz), new B.Vector3(-108.52, 12.2, 0)],
    [new B.Vector3(bx, 48.8, bz-7.3), new B.Vector3(-29.5, 30.0, -16.3)],
    [new B.Vector3(bx, 48.8, bz+7.3), new B.Vector3(-24, 22, -15.6)],
  ];
  riggingSpans.forEach(([a, b], i) => {
    const mid = B.Vector3.Lerp(a, b, .5); mid.y -= 1.1;
    darkParts.push(B.MeshBuilder.CreateTube(`cfRigging_\${i}`, {path: [a, mid, b], radius: .075, tessellation: 6}, scene));
  });

  // Shared turned profiles keep the red collar and black lip flush with the stack.
  const jackets = [], funnelCaps = [];
  const firstStack = [-13, 17.4];
  const stackBase = 20.94, stackRake = .125, stackZ = -18.9;
  for (const [x, height] of [firstStack, [-3, 15.5]]) {
    const stack = (parts, name, sections) => {
      const shape = sections.map(([r, y]) => new B.Vector3(r, y * height, 0));
      put(parts, B.MeshBuilder.CreateLathe(name, {shape, tessellation: 36}, scene),
        x, stackBase, stackZ, 0, 0, -stackRake, 1.13, 1, .84);
    };
    stack(darkHullParts, 'cfFunnelFoot', [[4.40, 0], [4.23, .11], [3.92, .13]]);
    stack(jackets, 'cfFunnelOchreShell', [[3.92, .13], [3.82, .25], [3.54, .69], [3.51, .745]]);
    stack(crimsonParts, 'cfFunnelRedCollar', [[3.51, .745], [3.48, .806]]);
    stack(jackets, 'cfFunnelCrown', [[3.48, .806], [3.44, .848]]);
    stack(funnelCaps, 'cfFunnelLip', [[3.44, .848], [3.49, .927], [3.56, .969], [3.51, 1], [3.19, 1], [3.08, .93], [2.95, .75], [0, .74]]);
    for (const side of [-1, 1]) {
      const pipe = [
        new B.Vector3(x - 3.53, 21.16, stackZ + side * 1.84),
        new B.Vector3(x - 3.70, 24.9, stackZ + side * 1.86),
        new B.Vector3(x - 2.76, stackBase + height * .64, stackZ + side * 1.66),
      ];
      brassParts.push(B.MeshBuilder.CreateTube('cfFunnelSteamPipe', {path: pipe, radius: .16, tessellation: 8}, scene));
    }
  }

  const buff = new B.PBRMaterial('cfFunnelOchre', scene);
  buff.metallic = .035;
  buff.roughness = .91;
  buff.albedoColor = c3('#c58a3d').toLinearSpace();
  const funnelMetal = new B.PBRMaterial('cfFunnelCapMetal', scene);
  funnelMetal.albedoColor = c3('#45413d').toLinearSpace();
  funnelMetal.metallic = .10;
  funnelMetal.roughness = .86;
  const ivory = new B.PBRMaterial('cfBridgeIvory', scene);
  ivory.albedoColor = c3('#d8bf98').toLinearSpace();
  ivory.metallic = .025;
  ivory.roughness = .93;
  ivory.environmentIntensity = .78;
  mergeKit(bridgeIvory, 'cfIvoryBridgeGalleries', parent, ivory, shadowGen);
  mergeKit(jackets, 'cfFunnelJackets', parent, buff, shadowGen);
  mergeKit(funnelCaps, 'cfFunnelCaps', parent, funnelMetal, shadowGen);
  applyIllustrativeLighting(ivory, .62, parent);
  applyIllustrativeLighting(buff, .71, parent);
  mergeKit(hullParts, 'cfSuperstructureHull', parent, mats.upperArmor, shadowGen);
  mergeKit(darkHullParts, 'cfSuperstructureArmor', parent, mats.upperDark, shadowGen);
  mergeKit(darkParts, 'cfSuperstructureDark', parent, mats.darkSteel, null);
  mergeKit(crimsonParts, 'cfSuperstructureCrimson', parent, mats.crimson, null);
  mergeKit(brassParts, 'cfSuperstructureBrass', parent, mats.brass, null);
  mergeKit(glowParts, 'cfSuperstructureGlow', parent, mats.amberGlow, null);
  mergeKit(deckParts, 'cfSuperstructureDeck', parent, mats.deckSteel, shadowGen);
  const [x, height] = firstStack;
  return new B.Vector3(x + height * Math.sin(stackRake), stackBase + height * Math.cos(stackRake), stackZ);
}

function hullDarkPartsSafe(arr) { return arr; }

/**
 * Module 4: Wide, Unobstructed 28m x 82m Aft Flight Deck (x = +2..+84, y = 3.32 flush with runway!),
 * cantilevered carrier stern overhang (ZERO stern rocket nozzles!), lifeboats & deck cranes.
 */
function createShipBoat(scene, name) {
  const B = BABYLON;
  const plan = [[-3,0],[-2.2,-.67],[-.9,-1],[.8,-1.05],[2.45,-.77],[2.8,-.47],
    [2.8,.47],[2.45,.77],[.8,1.05],[-.9,1],[-2.2,.67]];
  const positions = [], indices = [], normals = [], uvs = [];
  const size = plan.length;
  // From the exterior bilge over the gunwale and down into the interior.
  for (const [row, [sx, sz, y]] of [[.78,.36,-.9],[.96,.84,-.46],[1,1,.18],[.97,.88,.18],[.74,.55,-.53]].entries()) {
    for (const [i, [x, z]] of plan.entries()) {
      positions.push(x * sx, y, z * sz);
      uvs.push((x + 3) / 5.8, row / 4);
      if (row === 0) continue;
      const a = (row - 1) * size + i;
      const b = (row - 1) * size + (i + 1) % size;
      indices.push(a, b, a + size, b, b + size, a + size);
    }
  }
  const inner = 4 * size;
  for (let i = 1; i < size - 1; i++) indices.push(0, i + 1, i, inner, inner + i, inner + i + 1);
  B.VertexData.ComputeNormals(positions, indices, normals);
  const boat = new B.Mesh(name, scene);
  Object.assign(new B.VertexData(), { positions, indices, normals, uvs }).applyToMesh(boat);
  return boat;
}

function buildWideAftFlightDeck(scene, parent, mats, shadowGen) {
  const B = BABYLON;
  const hullParts = [], darkParts = [], whiteParts = [], brassParts = [], crimsonParts = [], boatSeats = [];
  const put = (arr, m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); arr.push(m); };
  const strut = (name, a, b, radius) => {
    const start = B.Vector3.FromArray(a), end = B.Vector3.FromArray(b);
    darkParts.push(B.MeshBuilder.CreateTube(name, { path: [start,end], radius, tessellation: 6, cap: B.Mesh.CAP_ALL }, scene));
  };

  for (const side of [-1, 1]) {
    // Outboard recessed catwalk gallery & steel safety coaming along the 28m deck edge (never obstructs wings!)
    put(darkParts, B.MeshBuilder.CreateBox(`cfCatwalkFloor_${side}`, { width: 78.0, height: 0.35, depth: 1.9 }, scene), 43.0, 2.25, side * 14.9);
    put(brassParts, B.MeshBuilder.CreateBox(`cfCatwalkRail_${side}`, { width: 78.0, height: 0.22, depth: 0.16 }, scene), 43.0, 2.95, side * 15.8);
    // The aft gallery hangs from triangular knees rather than solid blocks.
    for (let x = 18; x <= 78; x += 6) {
      const joint = [x, 1.97, side * 15.68];
      strut(`cfGalleryKnee_${side}_${x}`, [x,-1.6,side * (15.4 - (x - 18) * .1)], joint, .23);
      strut(`cfGalleryOutrigger_${side}_${x}`, [x,1.97,side * 12.8], joint, .16);
      strut(`cfGalleryStanchion_${side}_${x}`, joint, [x,2.95,side * 15.8], .105);
    }
    // Open wooden boats with seats, suspended from paired curved davits.
    for (const x of side>0 ? [-44, -34, -20] : []) {
      const z = side * 20.5;
      put(whiteParts, createShipBoat(scene, `cfBoat_${side}_${x}`), x, 22.7, z);
      for (const seat of [-1.55, 0, 1.66]) {
        put(boatSeats, B.MeshBuilder.CreateBox(`cfBoatSeat_${side}_${x}_${seat}`, { width:.41, height:.11, depth:1.34 }, scene), x + seat, 22.67, z);
      }
      for (const dx of [-1.85, 1.85]) {
        const armX = x + dx;
        const path = [[armX,21.15,side*16.4],[armX,24,side*16.7],
          [armX,24.65,side*18.4],[armX,24.25,z]].map(coords => B.Vector3.FromArray(coords));
        darkParts.push(B.MeshBuilder.CreateTube(`cfDavit_${side}_${x}_${dx}`, { path, radius:.12, tessellation:8 }, scene));
        strut(`cfBoatFall_${side}_${x}_${dx}`, [armX,24.25,z], [armX,22.81,z], .036);
      }
    }
    // 1930s cowl ventilators on upper deck flanks
    for (const vx of side>0 ? [-48, -10] : []) {
      put(brassParts, B.MeshBuilder.CreateCylinder(`cfVentPipe_${side}_${vx}`, { diameter: 0.72, height: 2.5, tessellation: 8 }, scene), vx, 22.8, side * 18.8);
      put(crimsonParts, B.MeshBuilder.CreateSphere(`cfVentCowl_${side}_${vx}`, { diameter: 1.35, segments: 8 }, scene), vx, 24.0, side * 18.8);
    }
  }
  // Clean squared-off 1930s carrier stern overhang transom + transverse under-deck stern beam (ZERO rocket nozzles!)
  put(hullParts, B.MeshBuilder.CreateBox('cfSternOverhangBeam', { width: 2.4, height: 2.6, depth: 27.6 }, scene), 83.0, 1.9, 0.0);
  // Extra cross-deck arrestor wires on the extended 82m aft landing zone
  for (const ax of [58, 66, 74]) {
    put(darkParts, B.MeshBuilder.CreateCylinder(`cfAftWire_${ax}`, { diameter: 0.11, height: 25.0, tessellation: 6 }, scene), ax, FLIGHT_DECK_Y+.055, 0.0, Math.PI * 0.5);
  }

  mergeKit(boatSeats, 'cfBoatThwarts', parent, mats.boatWood);
  mergeKit(hullParts, 'cfSternOverhangMesh', parent, mats.hull, shadowGen);
  mergeKit(darkParts, 'cfFlightDeckGirders', parent, mats.darkSteel, null);
  mergeKit(whiteParts, 'cfShipBoats', parent, mats.white, null);
  mergeKit(brassParts, 'cfFlightDeckBrass', parent, mats.brass, null);
  mergeKit(crimsonParts, 'cfFlightDeckVents', parent, mats.crimson, null);
}

// New outer plating around the existing hangar. The service stairs run along
// the port face; the wider starboard shoulder covers the offset second bay.
function buildHangarOuterPlating(scene, parent, mats) {
  const B = BABYLON;
  const portSections = [
    [-49, [8.8,9.8,11.5,12.4,13.5]],
    [-39, [10.76,10.82,10.83,10.74,10.38]],
    [ -6, [10.76,10.82,10.83,10.74,10.38]],
    [2.54, [10.75,10.78,10.78,10.68,10.2]],
    [5.18, [10.23,10.31,10.31,10.22,9.8]],
  ];
  const starboardSections = [
    [-62,[17.6,19.3,19.8,18.9,16.2]],
    [-51,[18.1,24.1,25.8,24.1,16.6]],
    [-43,[18.4,27.7,30.0,27.8,16.7]],
    [-39,[18.7,31.2,31.4,30.5,16.7]],
    [-22,[18.8,32.3,33.1,31.3,16.7]],
    [ -6,[18.5,31.8,32.4,30.9,16.7]],
    [3.38,[18.4,31.2,31.5,30.4,16.7]],
    [  10,[17.9,27.9,28.1,26.6,16.6]],
    [  18,[17.0,21.8,22.3,21.6,16.0]],
    [  24,[16.4,17.2,17.8,17.4,15.8]],
  ];
  // Beyond the working bay, the armour rolls down into the quarterdeck.
  const sectionY=(side,x,y)=>{
    if(side<0)return y;
    const shoulder=x>3.38?Math.min(1,(x-3.38)/20.62):Math.min(1,Math.max(0,(-39-x)/23));
    return y-(Math.max(0,y-2.8)*shoulder*.98);
  };
  const trim = [];
  for (const [side, sections, heights] of [
    [-1, portSections, [3.25,6.5,15.33,16.85,21.09]],
    [ 1, starboardSections, [-2.25,3.30,14.99,17.0,21.09]],
  ]) {
    const positions = [], uvs = [], normals = [], indices = [];
    const rows = heights.length;
    for (const [section, [x, widths]] of sections.entries()) {
      for (const [row, y] of heights.entries()) {
        positions.push(x, sectionY(side,x,y), side * widths[row]);
        uvs.push((x + 54) / 28, row * .26);
        if (section === 0 || row === 0) continue;
        const a = (section - 1) * rows + row - 1, b = a + rows;
        if (side === 1) indices.push(a, a + 1, b, b, a + 1, b + 1);
        else indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    B.VertexData.ComputeNormals(positions, indices, normals);
    const skin = new B.Mesh(side < 0 ? 'cfHangarPortArmor' : 'cfHangarStarboardArmor', scene);
    Object.assign(new B.VertexData(), { positions, indices, normals, uvs }).applyToMesh(skin);
    skin.parent = parent;
    skin.material = mats.hull;
    skin.isPickable = false;
    skin.receiveShadows = true;
    skin.metadata = { visualOnly: true };

    // Close the two tapered ends above the outer runway coaming.
    if(side>0){
      for(const run of [sections.slice(0,4),sections.slice(-4)]){
        const top=run.map(([x,w])=>new B.Vector3(x,sectionY(side,x,heights[4]),w[4]));
        const inboard=top.map(p=>new B.Vector3(p.x,2.48,15.78));
        trim.push(B.MeshBuilder.CreateRibbon('cfShoulderInboard',{pathArray:[top,inboard],sideOrientation:B.Mesh.DOUBLESIDE},scene));
      }
    }
    const strakeRow = side < 0 ? 3 : 2;
    const path = sections.map(([x, widths]) => new B.Vector3(x, sectionY(side,x,heights[strakeRow]), side * (widths[strakeRow] + .10)));
    trim.push(B.MeshBuilder.CreateTube(`cfHangarStrake_${side}`, { path, radius:.14, tessellation:6 }, scene));
  }

  // Flush longitudinal rubbing strake and screened vents follow the curved skin.
  const vents=[];
  for(let i=1;i<starboardSections.length;i++){
    const [x,w]=starboardSections[i], [prev,pw]=starboardSections[i-1];
    const rim=(x,w,y)=>new B.Vector3(x,sectionY(1,x,y),w[1]+(w[2]-w[1])*(y-3.30)/11.69+.12);
    trim.push(B.MeshBuilder.CreateTube('cfShoulderBelt',{path:[rim(prev,pw,6.9),rim(x,w,6.9)],radius:.18,tessellation:6},scene));
    if(prev < -39 || x>3.38)continue;
    for(const t of [.22,.54,.86]){
      const px=prev+(x-prev)*t;
      const width=pw.map((v,j)=>v+(w[j]-v)*t);
      const grille=B.MeshBuilder.CreateCylinder('cfShoulderVent',{height:.22,diameter:1,tessellation:12},scene);
      grille.scaling.set(2.1,1,1.05);grille.rotation.x=Math.PI/2;
      grille.position.copyFrom(rim(px,width,11.9));vents.push(grille);
    }
  }
  mergeKit(vents,'cfShoulderVents',parent,mats.darkSteel);
  const portal = B.MeshBuilder.CreateBox('cfHangarHeaderFace', { width:.12, height:1.38, depth:22.8 }, scene);
  portal.position.set(5.27,16.01,.58);
  trim.push(portal);
  const trimMesh = mergeKit(trim, 'cfHangarArmorReturns', parent, mats.hullDark);
  if (trimMesh) trimMesh.metadata = { visualOnly: true };
}

function bowLight(x, y) {
  // Let the shadow climb toward the stem. The narrower top band follows
  // the sheer of the forecastle and rolls into open light aft.
  const bow = Math.min(1, Math.max(0, (-x - 64) / 46.64));
  const shadowLine = .5 + 6.4 * bow**1.36 + .42 * Math.sin(bow * Math.PI);
  const edgeLine = 8.38 + 2.67 * bow;
  const weight = Math.min(1, Math.max(0, (-x - 52) / 31));
  return [(y - shadowLine) / 2.1, (y - edgeLine) / .70, weight];
}

// Fixed collision meshes, the working deck and animated fittings remain in
// carrier space. Replace only the matching visual parts once the GLB is ready.
async function installLinerExterior(scene, parent, mats, shadowGen) {
  if (scene.getEngine() instanceof BABYLON.NullEngine) return;
  const replaced = new Set([
    'cfLoftedMainHull', 'cfForecastleShoulders', 'cfBridgePanoramicGlazing', 'cfIvoryBridgeGalleries',
    'cfFunnelJackets', 'cfFunnelCaps', 'cfSuperstructureCrimson', 'liftGearboxes',
  ]);
  const proxies = parent.getChildMeshes().filter(mesh => replaced.has(mesh.name));
  let kit;
  try {
    kit = await BABYLON.SceneLoader.LoadAssetContainerAsync('./assets/models/', 'brodyaga.glb', scene);
    if (scene.isDisposed || parent.isDisposed()) { kit.dispose(); return; }
    const paints = new Map([
      ['Topsides', mats.hull], ['Belt', mats.underbody], ['Flash', mats.crimson],
      ['Ivory', mats.white], ['Foredeck', mats.deckSteel],
    ]);
    const required = [...paints.keys(), 'Breakwater', 'Promenade', 'Pilothouse', 'Twin funnels', 'Six lift nacelles'];
    for (const name of required) {
      if (!kit.meshes.some(mesh => mesh.name === name && mesh.getTotalVertices())) {
        throw new Error('Missing exterior part: ' + name);
      }
    }
    const root = kit.meshes.find(mesh => !mesh.parent);
    root.name = 'Brodyaga exterior';
    for (const mesh of kit.meshes) {
      if (!mesh.getTotalVertices()) continue;
      mesh.metadata = {...mesh.metadata, visualOnly:true};
      mesh.isPickable = false;
      mesh.receiveShadows = true;
      const paint = paints.get(mesh.name);
      if (paint) {
        // In the game the hull gets the same service-wear atlas and authored
        // lighting as the rest of the carrier. Blender has its own swatches.
        mesh.removeVerticesData('color');
        if (paint === mats.deckSteel) applyCruiserDeckMaterial(mesh, paint);
        else mesh.material = paint;
        if (paint === mats.hull) attachIllustrationShape(mesh, bowLight);
        mesh.name = 'cfLoftedMainHull_' + mesh.name;
      } else {
        mesh.material.environmentIntensity = .65;
        mesh.material.specularIntensity = .42;
        applyIllustrativeLighting(mesh.material, .58, parent);
      }
    }
    kit.addAllToScene();
    root.parent = parent;
    for (const mesh of kit.meshes) {
      if (mesh.getTotalVertices()) shadowGen?.addShadowCaster(mesh, false);
    }
    for (const proxy of proxies) {
      proxy.visibility = 0;
      shadowGen?.removeShadowCaster(proxy, false);
    }
  } catch (error) {
    kit?.dispose();
    if (!scene.isDisposed) console.warn('Using built-in cruiser exterior', error);
  }
}

/**
 * Builds all 5 modular subsystems of the 1930s Flight-Deck Cruiser (CF) «Бродяга».
 */
export function buildFlightDeckCruiserModel(asteroidBase, scene, shadowGen = null) {
  if (!asteroidBase?.group || !scene) return null;
  asteroidBase.pilotHeadingOffset = -Math.PI / 2; // The cruiser bow faces local −X.
  const mats = createCruiserMaterials(scene);
  buildCruiserHull(scene, asteroidBase.group, mats, shadowGen);
  asteroidBase.mainTurrets = buildMainBatteryTurrets(scene, asteroidBase.group, mats, shadowGen);
  asteroidBase.flightDeckY = FLIGHT_DECK_Y;
  const flightDeckMat = createFlightDeckPaint(scene, mats.deckSteel);
  const strip = BABYLON.MeshBuilder.CreateBox('vagCarrierRunway', {width:80,height:1.04,depth:28},scene);
  strip.parent = asteroidBase.group;
  strip.position.set(44,FLIGHT_DECK_Y-.52,0);
  strip.receiveShadows = true;
  applyCruiserDeckMaterial(strip,flightDeckMat);
  addFlightGallery(scene,asteroidBase.group);
  const funnelOutlet = buildMidshipsSuperstructure(scene, asteroidBase.group, mats, shadowGen);
  buildWideAftFlightDeck(scene, asteroidBase.group, mats, shadowGen);
  buildHangarOuterPlating(scene, asteroidBase.group, mats);
  asteroidBase.liftDrive=installLiftPropellers(asteroidBase.group,[
    {x:-77.78,y:-15,offset:17,radius:13,anchorY:-4,anchorZ:9},
    {x:-27,y:-17,offset:22,radius:16,anchorY:-5,anchorZ:12},
    {x:43,y:-14,offset:18,radius:14,anchorY:-4,anchorZ:9},
  ],{mount:mats.hullDark,blade:mats.white});
  if (!(scene.getEngine() instanceof BABYLON.NullEngine)) {
    const wearFile=scene.metadata?.paintedIllustration?'cruiser-painted-wear.webp':'cruiser-service-wear.webp';
    const wear=new BABYLON.Texture('./assets/textures/nomad/'+wearFile,scene);
    wear.gammaSpace=false;
    wear.wrapU=wear.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;
    wear.anisotropicFilteringLevel=4;
    const shellEnamels = new Set([mats.hull,mats.crimson,mats.underbody]);
    for(const material of [mats.hull,mats.hullDark,mats.upperArmor,mats.upperDark,mats.crimson,mats.underbody,mats.white,scene.getMaterialByName('cfBridgeIvory'),scene.getMaterialByName('cfFunnelOchre')]) {
      new CruiserServiceWear(material,wear,material===mats.crimson||material===mats.underbody,shellEnamels.has(material));
    }
    for (const material of [mats.hull,mats.hullDark,mats.upperArmor,mats.upperDark,mats.crimson,mats.underbody]) {
      applyIllustrativeLighting(material,.88,asteroidBase.group);
    }
    applyIllustrativeLighting(mats.white,.38,asteroidBase.group);
  }
  asteroidBase.exteriorReady = installLinerExterior(scene, asteroidBase.group, mats, shadowGen);
  return { hullMat: mats.hull, deckMat: mats.deckSteel, flightDeckMat, mainTurrets: asteroidBase.mainTurrets, funnelOutlet };
}
