import {finishNavalAircraft} from './serviceFinish.js';

/** Weathered timber over steel beams. UV2 uses the same metre scale as the cruiser plating. */
export function fleetDeckMaterial(scene){
  const B=BABYLON;
  const name='capitalFleetTeak';
  const existing=scene.getMaterialByName(name);
  if(existing)return existing;
  const material=new B.PBRMaterial(name,scene);
  material.albedoTexture=new B.Texture('./assets/textures/nomad/fleet-deck-teak.webp',scene);
  material.albedoTexture.coordinatesIndex=1;
  material.albedoTexture.anisotropicFilteringLevel=8;
  material.albedoColor=B.Color3.FromHexString('#e3ddd0').toLinearSpace();
  material.roughness=.92;
  material.metallic=.035;
  return material;
}

// Stowed aircraft are the same airframe used in the player's hangar.
export async function parkCarrierAircraft(root){
  const scene=root.getScene(),B=BABYLON;
  if(scene.getEngine() instanceof B.NullEngine)return;
  try{
    const container=await B.SceneLoader.LoadAssetContainerAsync('./assets/aircraft/','fleet_biplane.glb',scene);
    if(root.isDisposed()){container.dispose();return;}
    for(const material of container.materials){
      if(material.name.includes('Marine dope and linen'))finishNavalAircraft(material,'torpedo');
    }
    const staged=[];
    for(const [i,[x,z]] of [[48,8.3],[61,9.45],[73,6.72]].entries()){
      const bay=new B.TransformNode('carrierAircraftBay_'+i,scene);
      bay.position.set(x,18.55,z);
      bay.rotation.y=Math.PI/2-.08+i*.09;
      bay.scaling.setAll(.71);
      bay.parent=root;
      const imported=container.instantiateModelsToScene(name=>'deck_'+i+'_'+name,false);
      for(const node of imported.rootNodes)node.parent=bay;
      for(const mesh of bay.getChildMeshes()){
        mesh.isPickable=false;
        mesh.receiveShadows=true;
      }
      staged.push(imported);
    }
    root.onDisposeObservable.addOnce(()=>{
      for(const models of staged)models.dispose();
      container.dispose();
    });
  }catch(error){
    if(!root.isDisposed())console.warn('Carrier deck aircraft:',error.message);
  }
}
