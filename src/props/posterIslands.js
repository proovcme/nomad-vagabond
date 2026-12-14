import { buildGroundCrew, poseGroundCrew } from './groundCrew.js';
import { makeSolid } from '../collisions.js?v=mission1';
import { applyIllustrativeLighting } from './illustrativeLighting.js';
import { buildVillageMooringMast } from './islandStations.js';

// Both versions inherit the same orbit, tilt and floating-origin corrections.
// The original settlement stays active until the entire replacement is ready.
export async function installPosterIsland(scene,satellite,name) {
  const B = BABYLON;
  const {node,original} = satellite;
  let kit;
  try {
    kit = await B.SceneLoader.LoadAssetContainerAsync('./assets/models/',name+'.glb',scene);
    if (scene.isDisposed || node.isDisposed()) { kit.dispose(); return; }
    const root = kit.meshes.find(m => !m.parent);
    const required = ['Strata','Envelope','Gardens','Joinery',...(name === 'bellevue'
      ? ['Belvedere','Promenade','Mansards'] : ['Abbey','Beacon','Cottages'])];
    if (!root || required.some(part => !kit.meshes.some(m => m.name === part && m.getTotalVertices()))) {
      throw new Error('Incomplete island model');
    }
    root.name = name;
    for (const mesh of kit.meshes) {
      if (!mesh.getTotalVertices()) continue;
      const envelope = mesh.name === 'Envelope';
      mesh.isVisible = !envelope;
      mesh.receiveShadows = !envelope;
      mesh.isPickable = envelope || mesh.name === 'Strata';
      makeSolid(mesh,mesh.isPickable);
      // End the Bellevue boardwalk at the plaza edge. Moving both upper
      // and lower seam vertices keeps the fascia closed across UV seams.
      if(name==='bellevue'&&mesh.name==='Promenade'){
        const points=mesh.getVerticesData('position',true,true);
        for(let i=0;i<points.length;i+=3){
          if(Math.abs(Math.abs(points[i])-24.75)<.0001 && Math.abs(points[i+2]-11.1)<.0001 &&
             (Math.abs(points[i+1]-7.288)<.0001||Math.abs(points[i+1]-7.032)<.0001))points[i+2]=11.5;
        }
        mesh.setVerticesData('position',points);
      }
      mesh.name = name+'_'+mesh.name;
      mesh.material.environmentIntensity = .7;
      mesh.material.specularIntensity = .12;
      applyIllustrativeLighting(mesh.material,.68,node);
    }
    kit.addAllToScene();
    root.parent = node;
    satellite.model = root;
    const berth=name==='bellevue'?new B.Vector3(31.5,2.1,10.1):new B.Vector3(-32,2.1,11.8);
    satellite.mooringMast=buildVillageMooringMast(scene,node,berth);
    original.setEnabled(false);
    if (satellite.wreck) satellite.wreck.position.set(6,2.15,-17);
  } catch (error) {
    kit?.dispose();
    console.warn('Using generated island for '+name,error);
    return;
  }
  if (scene.metadata?.posterPeople) addPedestrians(scene,satellite,name==='bellevue');
}

// Two lanes joined by half circles let pedestrians turn without reversing
// their gait. Travel is measured along the path for the existing foot solver.
function addPedestrians(scene,satellite,city) {
  const B = BABYLON;
  const street = new B.TransformNode(satellite.model.name+' promenade',scene);
  street.parent = satellite.node;
  street.position.set(0,city ? 7.30 : 2.055,city ? 12.36 : 12.25);
  street.scaling.y = 1/satellite.node.scaling.y;
  const people = ['traveller','porter','dispatch','driver'].map((role,i)=>
    buildGroundCrew(street,satellite.model.name+' walker '+i,i,role));
  const radius = city ? .40 : .68, half = 19+Math.PI*radius;
  const update = () => {
    if (!scene.activeCamera) return;
    const near = B.Vector3.DistanceSquared(scene.activeCamera.globalPosition,street.getAbsolutePosition()) < 155**2;
    if (near !== street.isEnabled(false)) street.setEnabled(near);
    if (!near || !street.isEnabled()) return;
    const time = scene.getEngine().getDeltaTime()/1000;
    for (let i=0;i<people.length;i++) {
      const person = people[i];
      person.travel = (person.travel ?? (i%2 ? half+5 : 3)) + Math.min(.05,time)*.96;
      const t = person.travel%(2*half), side = t<half ? 1 : -1;
      const u = t%half, turn = Math.max(0,u-19)/radius;
      const x = u<19 ? u-9.5 : 9.5+radius*Math.sin(turn);
      person.root.position.set((i<2 ? -10.8 : 10.8)+x*side,0,side*radius*Math.cos(turn));
      person.root.rotation.y = side*Math.PI/2+turn;
      poseGroundCrew(person,person.travel,1,false,{travel:person.travel});
    }
  };
  const observer=scene.onBeforeRenderObservable.add(update);
  street.onDisposeObservable.addOnce(()=>scene.onBeforeRenderObservable.remove(observer));
}

// Camera coordinates follow the same local frame as the piers and houses.
export function islandCamera(world,camera,shot,params) {
  const B = BABYLON;
  const tour = shot === 'arch_islands';
  const close = params.has('close');
  let elapsed = 0;
  return dt => {
    elapsed = (elapsed+dt)%16;
    const coast = tour ? elapsed >= 8 : shot === 'arch_northlight';
    const island = world.satelliteNodes.get(coast ? 'sky_sat_0' : 'sky_sat_2');
    const matrix = island.node.computeWorldMatrix(true);
    const local = (x,y,z) => B.Vector3.TransformCoordinates(new B.Vector3(x,y,z),matrix);
    const t = (elapsed%8)/8;
    const approach = tour ? t*t*(3-2*t) : Number(close);
    const degrees = tour ? 46-54*t : Number(params.get('angle') ?? 24);
    const angle = degrees*Math.PI/180;
    const distance = (coast ? 124 : 138)*(1-approach)+(tour ? 53 : 68)*approach;
    const height = tour ? 4+14*Math.sin(t*2.7) : close ? 15 : 19;
    camera.position.copyFrom(local(distance*Math.sin(angle),height,distance*Math.cos(angle)));
    camera.setTarget(local(0,(coast ? 8 : 12)*approach,5*approach));
    camera.fov = .89-.14*approach;
  };
}
