import {atlasHull,deck,wells} from './cruiserHull.js';
import {fittings} from '../props/shipInteriors.js';
import {animateLiftPropellers} from '../props/liftPropellers.js';

export function shipStage(canvas){
  const B=BABYLON,V=B.Vector3;
  const engine=new B.Engine(canvas,true,{alpha:true});
  const scene=new B.Scene(engine);
  scene.metadata={paintedIllustration:true,printShapes:true,graphicsQuality:'high'};
  scene.useRightHandedSystem=true;
  scene.clearColor=new B.Color4(0,0,0,0);
  const camera=new B.ArcRotateCamera('Plate',1.25,1.31,530,new V(-12,10,0),scene);
  camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
  camera.minZ=1;camera.maxZ=1050;
  const sky=new B.HemisphericLight('Diffuse skylight',new V(.15,1,.6),scene);
  sky.intensity=1.27;sky.groundColor.set(.64,.62,.65);
  const key=new B.DirectionalLight('Warm sunlight',new V(.5,-.87,-.42),scene);
  key.diffuse.set(1,.9,.72);key.intensity=1.65;
  const ship={group:new B.TransformNode('Brodyaga',scene)};
  const hull=atlasHull(scene,ship);
  hull.ends.setEnabled(false);
  const platforms=fittings(scene,ship.group,'Elevators');
  for(const [x,w,z,d] of wells)platforms.box(x,deck-.46,z,w-.1,.92,d-.1,'#425867');
  platforms.finish();
  ship.liftDrive.speed=ship.liftDrive.power=1;
  function resize(){
    engine.setHardwareScalingLevel(1/Math.min(1.6,devicePixelRatio));
    engine.resize();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);resize();
  function draw(width,height,dt){
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    const span=Math.max(width,height*aspect);
    camera.orthoLeft=-span/2;camera.orthoRight=span/2;
    camera.orthoTop=span/2/aspect;camera.orthoBottom=-camera.orthoTop;
    animateLiftPropellers(scene,dt);ship.stern.update(dt,1);
    scene.render();
  }
  return {scene,engine,camera,cruiser:ship.group,draw,dispose(){observer.disconnect();engine.dispose()}};
}
