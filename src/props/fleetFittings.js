import {FLIGHT_DECK_Y} from '../deckLanding.js';
import {finishNavalAircraft} from './serviceFinish.js';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';
import {makeSolid} from '../collisions.js?v=mission1';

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

const airframes=new WeakMap();

export async function loadFlight(root,bays){
  const scene=root.getScene(),B=BABYLON;
  if(scene.getEngine() instanceof B.NullEngine || scene.getEngine().constructor.name==='NullEngine')return true;
  try{
    if(!airframes.has(scene)){
      const loading=B.SceneLoader.LoadAssetContainerAsync('./assets/aircraft/','fleet_biplane.glb',scene).then(container=>{
        if(scene.isDisposed){container.dispose();return null;}
        for(const material of container.materials){
          if(material.name.includes('Marine dope and linen'))finishNavalAircraft(material,'torpedo');
        }
        scene.onDisposeObservable.addOnce(()=>container.dispose());
        return container;
      });
      airframes.set(scene,loading);
    }
    const container=await airframes.get(scene);
    if(!container||root.isDisposed())return false;
    const staged=[];
    for(const bay of bays){
      const imported=container.instantiateModelsToScene(name=>bay.root.name+'_'+name,false);
      for(const node of imported.rootNodes)node.parent=bay.root;
      if(bay.section)bay.imported=imported.rootNodes.flatMap(n=>n.getChildMeshes());
      bay.props=bay.root.getDescendants().filter(node=>node.name.includes('_propeller_'));
      for(const mesh of bay.root.getChildMeshes())mesh.receiveShadows=true;
      staged.push(imported);
      bay.collider?.setEnabled(true);
    }
    root.onDisposeObservable.addOnce(()=>staged.forEach(models=>models.dispose()));
    return true;
  }catch(error){
    if(!root.isDisposed())console.warn('Carrier deck aircraft:',error.message);
    return false;
  }
}

function buildAirWing(root,{prefix,deck,edge,direction,stands,period=0}){
  const B=BABYLON,scene=root.getScene();
  const bays=stands.map(([x,z],i)=>{
    const plane=new B.TransformNode(prefix+i,scene);
    plane.position.set(x,deck,z);
    plane.rotation.y=-direction*Math.PI/2;
    plane.scaling.setAll(.71);
    plane.parent=root;
    const collider=B.MeshBuilder.CreateBox(plane.name+'AirframeCollision',{width:10.4,height:2.1,depth:5.4},scene);
    collider.position.y=1.11;collider.parent=plane;
    collider.isVisible=false;collider.isPickable=false;makeSolid(collider);
    const headless=scene.getEngine() instanceof B.NullEngine;
    collider.setEnabled(headless);
    return {root:plane,collider,props:[],x,z};
  });
  const marshal=buildGroundCrew(root,prefix+'Signalman',1,'marshal');
  marshal.root.position.set(stands[0][0]+direction*9,deck,stands[0][1]<0?-10.3:10.3);
  const point=(along,height,across)=>new B.Vector3(edge+direction*along,deck+height,across);
  const path=[
    [0,point(-6,0,0)],[4,point(53,17,0)],[10,point(135,38,30)],
    [17,point(139,53,-93)],[24,point(56,57,-172)],[31,point(-54,60,-176)],
    [39,point(-142,66,-116)],[47,point(-163,64,12)],[55,point(-86,63,155)],
    [63,point(39,53,174)],[71,point(157,38,109)],[78,point(174,25,18)],
    [83,point(96,14,0)],[88,point(14,1,0)],[89,point(-3,0,0)],
  ];
  function pose(bay,seconds){
    const start=direction*(bay.x-edge);
    const course=[[-11,point(start,0,bay.z)],[-6,point(start-9,0,0)],...path,
      [94,point(start-6,0,0)],[99,point(start,0,bay.z)]];
    const t=Math.min(99,seconds-11);
    const next=Math.max(1,course.findIndex(([at])=>at>=t));
    const [aTime,a]=course[next-1],[bTime,b]=course[next];
    const u=Math.max(0,(t-aTime)/(bTime-aTime));
    const prev=course[Math.max(0,next-2)][1],after=course[Math.min(course.length-1,next+1)][1];
    const p=B.Vector3.CatmullRom(prev,a,b,after,u);
    const d=B.Vector3.CatmullRom(prev,a,b,after,Math.min(1,u+.015)).subtract(p);
    p.y=Math.max(deck,p.y);bay.root.position.copyFrom(p);
    if(d.lengthSquared()>.00001){
      bay.root.rotation.y=Math.atan2(-d.x,-d.z);
      bay.root.rotation.x=Math.max(-.23,Math.min(.23,Math.atan2(d.y,Math.hypot(d.x,d.z))));
    }
    bay.root.rotation.z=p.y>deck+5?.15*direction*Math.sin(t*.27):0;
  }
  const wing={ready:false,phase:'parked',sortie:null,sequence:0,bays,marshal,
    launch(time){
      if(!this.ready||this.sortie)return false;
      this.sortie={bay:bays[this.sequence++%bays.length],start:time};
      return true;
    },
    update(time,onPhase){
      if(this.observing)return;
      if(period&&this.ready&&!this.sortie)this.launch(time);
      let phase='parked';
      if(this.sortie){
        const {bay,start}=this.sortie,elapsed=time-start;
        pose(bay,elapsed);
        phase=elapsed<11?'taxi':elapsed<94?'patrol':elapsed<110?'landing':'parked';
        if(phase==='parked'){
          bay.root.rotation.set(0,-direction*Math.PI/2,0);
          this.sortie=null;
        }
        for(const prop of bay.props)prop.rotation.z=time*34;
      }
      poseGroundCrew(marshal,time,0,phase==='taxi'||phase==='landing');
      if(this.phase!==phase){this.phase=phase;onPhase?.(phase);}
    },
  };
  wing.loaded=loadFlight(root,bays).then(ready=>{
    wing.ready=ready;
    if(ready&&period&&!wing.observing)wing.launch(-29);
    return ready;
  });
  return wing;
}

export function buildCarrierAirWing(root){
  const wing=buildAirWing(root,{prefix:'carrierAircraftBay_',deck:18.55,edge:-62.8,direction:-1,
    stands:[[48,8.9],[61,7.36],[74,-6.7]],period:110});
  root.deckAircraftReady=wing.loaded;
  return wing;
}

export function buildVagabondAirWing(root){
  return buildAirWing(root,{prefix:'vagabondPatrolAircraft_',deck:FLIGHT_DECK_Y,edge:79,direction:1,stands:[[56,-9]]});
}
