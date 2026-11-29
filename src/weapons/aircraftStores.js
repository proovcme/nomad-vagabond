// Authored display geometry in game units. Store models have their nose along +Y.
// The aircraft frame has +Y up and its nose along -Z.
const FINISHES = {
  olive: ['#707459', .67, .27],
  steel: ['#4d575b', .55, .48],
  band: ['#c9a056', .67, .26],
  bronze: ['#977040', .51, .47],
  paint: ['#50616a', .72, .22],
};
const FITTINGS = {
  attacker: [
    ['rocket', -3.4, 1.39, -1.30, .83],
    ['rocket',  3.4, 1.39, -1.30, .83],
  ],
  bomber: [
    ['bomb', -.54, .92, -.64, .88],
    ['bomb',  .54, .92, -.64, .88],
  ],
  diver: [['bomb', 0, 1.15, -.66, .77]],
  torpedo: [['torpedo', 0, 1.17, -.46, .95]],
};
const STORE_LOAD = {rocket:.018,bomb:.039,torpedo:.095};

function finish(scene, id) {
  const name = 'storeFinish_' + id;
  const existing = scene.getMaterialByName(name);
  if (existing) return existing;
  const [color, roughness, metallic] = FINISHES[id];
  const mat = new BABYLON.PBRMaterial(name, scene);
  mat.albedoColor = BABYLON.Color3.FromHexString(color).toLinearSpace();
  mat.roughness = roughness;
  mat.metallic = metallic;
  return mat;
}

function batch(parent, name, parts, material) {
  const mesh = parts.length === 1 ? parts[0] : BABYLON.Mesh.MergeMeshes(parts, true, true);
  mesh.name = name;
  mesh.parent = parent;
  mesh.material = material;
  mesh.isPickable = false;
  mesh.receiveShadows = true;
  return mesh;
}

export function createStoreModel(scene, kind, name, scale = 1) {
  const B = BABYLON;
  const root = new B.TransformNode(name, scene);
  root.scaling.setAll(scale);
  const groups = new Map();
  const add = (id, mesh) => {
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(mesh);
  };
  const lathe = (id, profile, tessellation = 16) => {
    add(id, B.MeshBuilder.CreateLathe(name, {
      shape: profile.map(([r, y]) => new B.Vector3(r, y, 0)), tessellation,
    }, scene));
  };
  const band = (id, radius, y, width) => {
    const lo=y-width/2, hi=y+width/2;
    lathe(id, [[radius-.025,lo], [radius,lo], [radius,hi], [radius-.025,hi]]);
  };
  const fin = (id, radius, span, rear, chord, sweep, angle) => {
    const mesh = B.MeshBuilder.CreateBox(name, { width:span, height:chord, depth:.025, updatable:true }, scene);
    const data = mesh.getVerticesData(B.VertexBuffer.PositionKind);
    for (let i = 0; i < data.length; i += 3) {
      if (data[i] > 0) data[i+1] -= sweep * (.35 + .65 * (data[i+1] > 0));
    }
    const normals = [];
    B.VertexData.ComputeNormals(data, mesh.getIndices(), normals);
    mesh.updateVerticesData(B.VertexBuffer.PositionKind, data, true);
    mesh.updateVerticesData(B.VertexBuffer.NormalKind, normals);
    const offset = radius + span/2 - .025;
    mesh.position.set(offset*Math.cos(angle), rear+chord/2, -offset*Math.sin(angle));
    mesh.rotation.y = angle;
    add(id, mesh);
  };

  if (kind === 'rocket') {
    lathe('steel', [[0,-1.51],[.10,-1.51],[.12,-1.39],[.108,-1.2],[.108,.76],[0,.76]]);
    lathe('olive', [[.10,.60],[.169,.67],[.171,.89],[.138,1.14],[.068,1.32],[.014,1.36],[0,1.36]]);
    band('band', .172, .84, .075);
    for (let i=0; i<4; i++) fin('steel', .10, .23, -1.38, .44, .23, i*Math.PI/2);
  } else if (kind === 'bomb') {
    lathe('olive', [[0,-.58],[.11,-.58],[.22,-.40],[.294,-.13],[.30,.29],[.26,.53],[.174,.72],[.07,.80],[0,.80]]);
    lathe('steel', [[0,-1.07],[.068,-1.07],[.104,-.84],[.118,-.51],[0,-.51]]);
    band('band', .294, .43, .058);
    // The open box tail reads as a square around the four shorter stiffeners.
    for (let i=0; i<4; i++) fin('paint', .073, .23, -1.04, .56, .19, Math.PI/4+i*Math.PI/2);
    for (let i=0; i<4; i++) {
      const angle = Math.PI/2*i;
      const panel = B.MeshBuilder.CreateBox(name, {width:.44,height:.30,depth:.027}, scene);
      panel.position.set(Math.sin(angle)*.22,-.91,Math.cos(angle)*.22);
      panel.rotation.y=angle;
      add('paint',panel);
    }
  } else {
    lathe('paint', [[0,-1.76],[.095,-1.76],[.153,-1.62],[.25,-1.37],[.302,-1.09],[.302,1.30]]);
    lathe('steel', [[.302,1.30],[.299,1.57],[.262,1.77],[.194,1.95],[.10,2.04],[0,2.07]]);
    band('band', .304, 1.19, .092);
    band('steel', .304, -.89, .084);
    for (let i=0; i<4; i++) fin('paint', .11, .23, -1.70, .58, .18, i*Math.PI/2);
    lathe('bronze', [[0,-1.92],[.07,-1.92],[.108,-1.84],[.098,-1.73],[0,-1.73]]);
    for (let i=0; i<3; i++) fin('bronze', .067, .17, -1.81, .11, .04, i*2*Math.PI/3);
  }
  for (const [id, parts] of groups) batch(root, name + '_' + id, parts, finish(scene, id));

  if (kind !== 'bomb') {
    const exhaust = B.MeshBuilder.CreateCylinder(name+'_exhaust', {
      diameterTop:kind==='torpedo'?.19:.13, diameterBottom:.025, height:.78, tessellation:8,
    },scene);
    exhaust.parent = root;
    exhaust.position.y = kind==='torpedo' ? -2.24 : -1.84;
    exhaust.isPickable = false;
    exhaust.setEnabled(false);
    root._trailAnchor = exhaust;
  }
  return root;
}

export class AircraftStores {
  constructor(parent, variant, modelOffset = 0) {
    this.scene = parent.getScene();
    this.root = new BABYLON.TransformNode('externalStores', this.scene);
    this.root.parent = parent;
    this.root.position.y = modelOffset;
    this.slots = [];
    for (const [kind, x, y, z, scale] of FITTINGS[variant] || []) this.mount(kind, x, y, z, scale);
  }

  mount(kind, x, y, z, scale) {
    const B = BABYLON;
    const station = new B.TransformNode(kind+'Rail', this.scene);
    station.parent = this.root;
    station.position.set(x, y, z);
    const length = kind==='rocket' ? 1.88 : kind==='torpedo' ? 1.35 : .82;
    const beam = B.MeshBuilder.CreateBox(kind+'Beam', {width:.15,height:.13,depth:length},this.scene);
    const feet = [-.27,.27].map(z => {
      const foot = B.MeshBuilder.CreateBox(kind+'Saddle', {width:.25,height:.28,depth:.16},this.scene);
      foot.position.set(0,.11,z*length);
      foot.rotation.x = Math.sign(z)*.16;
      return foot;
    });
    batch(station,kind+'Suspension',[beam,...feet],finish(this.scene,'steel'));
    const slot = {kind, rail:station, scale, store:null};
    this.slots.push(slot);
    this.load(slot);
  }

  load(slot) {
    const store = createStoreModel(this.scene, slot.kind, slot.kind+'Store', slot.scale);
    store.parent = slot.rail;
    store.position.y = slot.kind==='rocket' ? -.18 : -.30;
    store.rotation.x = -Math.PI/2;
    slot.store = store;
  }

  reload() {
    for (const slot of this.slots) if (!slot.store) this.load(slot);
  }

  count(kind) {
    return this.slots.filter(slot => slot.kind === kind && slot.store).length;
  }

  get loadFactor() {
    return this.slots.reduce((total,slot)=>total+(slot.store ? STORE_LOAD[slot.kind] : 0),0);
  }

  next(kind) {
    return this.slots.find(slot => slot.kind === kind && slot.store)?.store;
  }

  release(kind) {
    const slot = this.slots.find(s => s.kind === kind && s.store);
    if (!slot) return null;
    const store = slot.store;
    for (let node = store; node; node = node.parent) node.computeWorldMatrix(true);
    store.computeWorldMatrix(true);
    store.setParent(null);
    slot.store = null;
    return store;
  }
}
