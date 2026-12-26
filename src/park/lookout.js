import {fittings,plaque} from '../props/shipInteriors.js';

// Eye points measured in the flight model frame, x aft from nose.
// The removable navigator's sight is attached to the vehicle, not the HUD.
const eyes={
  dox:[8.1,6.42,.4],g38:[3.44,5.08,.38],stipa:[1.38,3.35,0],
  zveno:[3.61,6.79,-.44],akron:[37.05,4.11,0],float:[4.81,2.77,0],
  sprint:[3.64,2.62,0],gyro:[3.23,2.29,0],bugatti:[2.41,2.69,0],
  avion:[1.33,2.83,-.4],queen:[2.86,2.55,0],burnelli:[1.65,3.26,-.32],
  comet:[4.52,2.92,0],swordfish:[3.05,3.16,0],skua:[2.83,3.48,0],
  reliant:[2.39,2.01,-.21],rapide:[1.63,2.05,0],ca60:[2.18,4.11,-.44],nemeth:[2.53,1.98,0],flea:[1.38,1.49,0]
};
export function lookout(world,service){
  const B=BABYLON,V=B.Vector3,scene=world.scene;
  const frame=new B.TransformNode('Козырёк наблюдателя',scene);
  frame.metadata={independentVisibility:true};
  const f=fittings(scene,frame,'Путевой прибор'),gold='#d19439',ink='#112632',cream='#f2e7c4';
  f.box(-.61,-.47,0,.082,.48,1.28,ink);
  f.pipe([-.56,-.224,-.66],[-.56,-.224,.66],.021,'#a76938');
  for(const s of [-1,1]){
    f.bar([-.57,-.22,.54*s],[-.69,.184,.396*s],.012,ink);
    f.bar([-.69,.184,.396*s],[-.73,.227,0],.012,ink);
    f.bar([-.57,-.22,.553*s],[-.72,-.16,.41*s],.017,gold);
  }
  for(const s of [-1,1]){
    f.box(-.55,-.37,s*.48,.064,.24,.135,'#604633');
    for(let i=0;i<3;i++){
      const y=-.283-i*.075;
      f.pipe([-.525,y,s*.48],[-.486,y,s*.48],.026,gold);
      f.pipe([-.484,y,s*.48],[-.453,y-.026,s*.48],.011,cream);
      f.oval(-.449,y-.03,s*.48,.032,.031,.035,i===0?'#ab3023':ink);
    }
    for(let j=0;j<7;j++){
      f.pipe([-.568,-.249,s*(.064+j*.082)],[-.552,-.249,s*(.064+j*.082)],.006,'#a4a59e');
    }
    f.bar([-.467,-.624,s*.22],[-.41,-.49,s*.228],.019,'#95522c');
    f.oval(-.41,-.49,s*.228,.044,.058,.048,'#88522b');
  }
  f.hoop(-.417,-.641,0,.461,.033,'#6f3a29');
  const units=['0   М/С   40','−8   ↑   +8','0   М   1000'];
  for(const [index,z] of [.24,0,-.24].entries()){
    plaque(scene,frame,'Шкала '+index,units[index],[-.558,-.486,z],Math.PI/2,.196,.044,'#2d4346');
    f.pipe([-.57,-.353,z],[-.548,-.353,z],.105,'#735340');
    f.pipe([-.547,-.353,z],[-.545,-.353,z],.094,ink);
    f.hoop(-.543,-.353,z,.183,.009,gold);
    for(let i=0;i<21;i++){
      const a=2.6-i*.26;
      f.bar([-.54,-.353+.082*Math.cos(a),z+.082*Math.sin(a)],
        [-.54,-.353+.066*Math.cos(a),z+.066*Math.sin(a)],.0025,i>17?'#db4528':cream);
    }
  }
  f.finish();
  const pointers=[.24,0,-.24].map(z=>{
    const n=new B.TransformNode('Стрелка',scene);n.parent=frame;n.position.set(-.532,-.353,z);
    const hand=fittings(scene,n,'Стрелка');hand.box(0,.026,0,.005,.087,.007,cream);
    hand.pipe([0,0,0],[.01,0,0],.011,gold);hand.finish();return n;
  });
  // Keep the near cockpit in a separate depth pass, so an opaque
  // canopy from the flight LOD never cuts through the gauges.
  for(const mesh of frame.getChildMeshes())mesh.renderingGroupId=2;
  const wind={};frame.setEnabled(false);
  let aboard='';
  return {
    get active(){return aboard},
    set(id){
      if(aboard&&service.air[aboard].state)service.air[aboard].model.root.setEnabled(true);
      if(id&&service.air[id].state)service.air[id].model.root.setEnabled(false);
      aboard=id;frame.parent=id?service.air[id].root:null;
      if(id){
        frame.position.copyFromFloats(...(service.air[id].v.eye||eyes[id]));
        frame.scaling.z=id==='akron'||id==='dox'||id==='ca60'?1.26:id==='flea'||id==='stipa'?.83:1;
      }
      frame.setEnabled(!!id);
    },
    track(camera,focus,yaw,pitch,zoom){
      const matrix=frame.computeWorldMatrix(true);
      const eye=matrix.getTranslation();
      world.air.sample(eye,world.simTime,wind);
      pointers[0].rotation.x=2.6-Math.min(5.2,wind.speed*.13);
      pointers[1].rotation.x=-Math.min(2.6,Math.max(-2.6,wind.y*.32));
      pointers[2].rotation.x=2.6-Math.min(5.2,Math.max(0,eye.y*.0052));
      focus.copyFrom(eye);camera.position.copyFrom(eye);
      camera.fov=Math.max(.78,Math.min(1.59,1.39*zoom));
      const a=Math.max(-2.32,Math.min(2.32,yaw)),b=Math.max(-.88,Math.min(1.1,pitch+.29));
      camera.setTarget(V.TransformCoordinates(new V(-Math.cos(a)*Math.cos(b),-Math.sin(b),Math.sin(a)*Math.cos(b)),matrix));
    },
    dispose(){frame.dispose(false,true)}
  };
}
