import {HANGAR_FLEET_BAYS,HANGAR_Y} from './hangar.js';
import { AircraftStores } from './weapons/aircraftStores.js';
import { hangarAirframes } from './content/hangarAirframes.js';
import { configureImportedAircraftMaterial } from './explorerAircraft.js?v=mission1';
export const HANGAR_FLEET=Object.freeze([
 {variant:'torpedo',name:'Торпедоносец «Рыба-меч»',role:'Палубный биплан · учебная торпеда'},
 {variant:'diver',name:'Пикировщик «Поморник»',role:'Палубный моноплан · воздушный тормоз'},
 {variant:'cargo',name:'Грузовой «Бродяга»',role:'Доставка припасов'},
 {variant:'bomber',name:'Бомбардировщик «Молот»',role:'Бомбометание по складам'},
 {variant:'fighter',name:'Истребитель «Оса»',role:'Воздушный перехват'},
 {variant:'attacker',name:'Штурмовик «Клык»',role:'Подавление наземных орудий'},
].map(r=>{
  const {file,prototype}=hangarAirframes[r.variant];
  return {...r,file,prototype,role:prototype+' · '+r.role,...HANGAR_FLEET_BAYS.find(b=>b.variant===r.variant)};
}));
/** Six airframes. Active aircraft is controlled by ExplorerAircraft, not duplicated. */
export class HangarFleet {
 constructor(scene,base,shadowGenerator=null){
  this.scene=scene;this.base=base;this.shadowGenerator=shadowGenerator;
  this.activeVariant='cargo';this.disposed=false;
  this.records=HANGAR_FLEET.map(d=>({...d,root:null,loaded:false,error:null}));
  scene.onDisposeObservable.addOnce(()=>{this.disposed=true});
  if(!scene.metadata?.observerMode||scene.getEngine() instanceof BABYLON.NullEngine)this.load();
  else{
   // Defer both network and GLB decoding until the camera approaches the bays.
   this.approach=scene.onAfterRenderObservable.add(()=>{
    if(scene.getFrameId()<3)return;
    const eye=scene.activeCamera?.position;
    if(eye&&BABYLON.Vector3.DistanceSquared(eye,base.group.getAbsolutePosition())<210**2)this.load();
   });
  }
 }
 load(){
  if(this.approach)this.scene.onAfterRenderObservable.remove(this.approach);
  this.approach=null;
  return this.loading??=Promise.all(this.records.map(r=>this._load(r)));
 }
 get readyPromise(){return this.load()}
 async _load(record){
  if(this.scene.getEngine() instanceof BABYLON.NullEngine)return;
  try{
   const res=await BABYLON.SceneLoader.ImportMeshAsync('','./assets/aircraft/',record.file,this.scene);
   if(this.disposed){res.meshes.forEach(m=>m.dispose());return;}
   const root=new BABYLON.TransformNode(`parkedAircraft_${record.variant}`,this.scene);
   root.rotationQuaternion=BABYLON.Quaternion.RotationYawPitchRoll(-Math.PI/2,0,0);
   for(const n of res.meshes.filter(m=>!m.parent))n.parent=root;
   root.computeWorldMatrix(true);const bounds=root.getHierarchyBoundingVectors(true);
   root.position.set(record.x,HANGAR_Y-bounds.min.y,record.z);root.parent=this.base.group;
   for(const m of res.meshes){m.isPickable=false;m.checkCollisions=true;if(!m.sourceMesh)m.receiveShadows=true;configureImportedAircraftMaterial(m.material,this.scene.getEngine(),record.variant);if(m.getTotalVertices()>0)this.shadowGenerator?.addShadowCaster(m,false);}
   const shadowMaterial=this.scene.getMaterialByName('acContactShadowMat');
   if(shadowMaterial){
     const footprint=BABYLON.MeshBuilder.CreateGround('hangarAircraftContact',{
       width:(bounds.max.z-bounds.min.z)*.88, height:(bounds.max.x-bounds.min.x)*.84
     },this.scene);
     footprint.parent=root;footprint.position.y=bounds.min.y+.024;
     footprint.material=shadowMaterial;footprint.isPickable=false;
   }
   new AircraftStores(root, record.variant);
   record.root=root;record.loaded=true;record.floorOffset=-bounds.min.y;record.bounds={min:bounds.min.asArray(),max:bounds.max.asArray()};root.setEnabled(record.variant!==this.activeVariant);
  }catch(e){record.error=String(e?.message||e);console.warn('Hangar aircraft could not load',record.variant,e);}
 }
 setActiveVariant(variant){this.activeVariant=variant;for(const r of this.records)r.root?.setEnabled(r.variant!==variant);}
 point(record){this.base.group.computeWorldMatrix(true);return BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(record.x+5.1,HANGAR_Y+1,record.z+3),this.base.group.getWorldMatrix());}
 nearest(position){let best=null,distance=Infinity;for(const r of this.records){if(!r.loaded)continue;const d=BABYLON.Vector3.Distance(position,this.point(r));if(d<distance){best=r;distance=d;}}return distance<7?best:null;}
 parkActive(ship){const r=this.records.find(r=>r.variant===ship.variant);if(!r)return;ship.dockOnAsteroid(this.base,{localPad:{x:r.x,y:HANGAR_Y,z:r.z}});this.setActiveVariant(ship.variant);}

 get snapshot(){return {activeVariant:this.activeVariant,bays:this.records.map(({variant,x,z,loaded,error})=>({variant,x,z,loaded,error}))};}
}
