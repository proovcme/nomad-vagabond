import {sidedIndices} from './surfaceSides.js';
import {applyIllustrativeLighting} from './illustrativeLighting.js';

// Each Blender object's origin is its attachment point. Ignore the spacing
// used to lay out the collection in the workshop. Share geometry across routes.
const collections = new WeakMap();
function collection(scene,pack) {
  if (!collections.has(scene)) collections.set(scene,new Map());
  const pending = collections.get(scene);
  if (!pending.has(pack)) {
    const load = BABYLON.SceneLoader.LoadAssetContainerAsync('./assets/models/', pack+'.glb', scene)
      .then(kit => {
        if (scene.isDisposed) { kit.dispose(); return null; }
        scene.onDisposeObservable.addOnce(() => kit.dispose());
        const enamel = new BABYLON.PBRMaterial(pack+' enamel', scene);
        enamel.roughness = .79;
        enamel.metallic = .09;
        enamel.specularIntensity = .29;
        enamel.environmentIntensity = .78;
        enamel.backFaceCulling = true;
        applyIllustrativeLighting(enamel, .71);
        const parts = new Map(kit.meshes.filter(m => m.geometry).map(m => [m.name,m]));
        // Prepare just once per shared GLB, before instancing it along routes.
        for(const mesh of parts.values()){
          const indices=mesh.getIndices();
          const prepared=sidedIndices(mesh.getVerticesData('position'),indices);
          if(prepared!==indices)mesh.setIndices(prepared);
        }
        return {parts,enamel};
      })
      .catch(error => { console.warn('Using built-in transport models', error); return null; });
    pending.set(pack,load);
  }
  return pending.get(pack);
}

// Leave the original collision surfaces and animated children in their rigs.
// A missing asset must never remove a working vehicle.
export async function dressChannel(parts, shadow = null, pack = 'channel1938') {
  const B = BABYLON, scene = parts[0][0].getScene();
  if (!scene.metadata?.[pack] || scene.getEngine() instanceof B.NullEngine) return;
  const kit = await collection(scene,pack);
  if (!kit || scene.isDisposed || parts.some(([parent,name]) =>
    parent.isDisposed() || !kit.parts.has(name))) return;
  for (const [parent,name,old = []] of parts) {
    const source = kit.parts.get(name);
    const mesh = new B.Mesh(parent.name+' · '+name,scene);
    source.geometry.applyToMesh(mesh);
    mesh.parent = parent;
    mesh.sideOrientation = source.sideOrientation;
    mesh.material=kit.enamel;
    mesh.receiveShadows = true;
    mesh.isPickable = false;
    mesh.metadata = {visualOnly:true,[pack]:name};
    if (shadow) shadow.addShadowCaster(mesh,false);
    for (const piece of old) {
      piece.isVisible = false;
      shadow?.removeShadowCaster(piece,false);
    }
  }
}
