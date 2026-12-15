import {shipCat} from '../content/shipCat.js';
import {duty} from '../content/shipService.js';
import {atlasHull,deck,hangar,wells,cargoX} from '../content/cruiserHull.js';
import {fittings,plaque} from './shipInteriors.js';
import {FLIGHT_DECK_Y as top} from '../deckLanding.js';
import {HANGAR_Y as floor} from '../hangar.js';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';

const ink='#152e3f',teal='#305869',cream='#ffe2a1',ochre='#e8972d',red='#bc3924';
const rise=top-floor;
function interior(scene,base,root){
  const k=fittings(scene,root,'Hangar · frames and equipment');
  const {box,bar,pipe,hoop}=k;
  const wall=(x,y,z,w,h,d)=>{
    const m=BABYLON.MeshBuilder.CreateBox('Cruiser bulkhead',{width:w,height:h,depth:d},scene);
    m.parent=root;m.position.set(x,y,z);m.isVisible=false;m.isPickable=false;
    m.metadata={collisionProxy:true};m.checkCollisions=true;
  };
  for(const [x,w,z,d] of wells){
    if(x===cargoX){
      const cover=fittings(scene,root,'Cargo hatch');
      cover.box(x,deck-.46,z,w-.1,.92,d-.1,'#425867');
      base.cargoHatch=cover.finish();
    }else box(x,deck-.46,z,w-.1,.92,d-.1,'#425867');
    box(x,hangar-.21,z,w-.1,.42,d-.1,'#285164');
    for(const s of [-1,1])box(x+s*(w/2-.23),deck+.029,z,.18,.068,d-.11,ochre);
  }
  for(const side of [-1,1]){
    const z=8.91*side;
    wall(21,6.32,z,126,5.87,.14);
    for(const [y,h,c] of [[4.39,1.94,teal],[5.41,.105,red],[5.59,.097,ochre],[7.42,3.54,'#d7cba5']])
      box(21,y,z,126,h,.075,c);
    if(side<0){
      // Route the overhead line around the travel of the cargo lift.
      pipe([-41,8.85,z*.96],[21.5,8.85,z*.96],.12,ochre);
      pipe([21.5,8.85,z*.96],[21.5,8.85,-5.78],.12,ochre);
      pipe([21.5,8.85,-5.78],[26.5,8.85,-5.78],.12,ochre);
      pipe([26.5,8.85,-5.78],[26.5,8.85,z*.96],.12,ochre);
      pipe([26.5,8.85,z*.96],[84,8.85,z*.96],.12,ochre);
    }else pipe([-41,8.85,z*.96],[84,8.85,z*.96],.12,ochre);
    for(let i=0;i<30;i++){
      const x=-39+4.1*i;
      box(x,6.4,z*.977,.156,5.9,.26,ink);
      box(x+2,7.44,z*.986,3.56,1.55,.105,teal);
      for(let j=0;j<4;j++)box(x+.76+j*.817,7.44,z*.975,.74,1.29,.061,'#92bbba');
      if((side<0?x<21||x>27:x<-6||x>7))bar([x,7.65,z*.967],[x,9.17,z*.718],.076,teal);
    }
    for(let x=-37;x<84;x+=3.1)box(x,hangar+.021,side*7.6,1.97,.052,.065,cream);
    for(let x=-38;x<84;x+=6){
      box(x,9.06,side*3.35,.174,.26,6.55,teal);
      box(x,8.91,side*3.3,.51,.115,2.24,cream);
    }
  }
  for(const x of [-41.56,84.63])wall(x,6.35,0,.2,6,18);
  wall(-9,deck+3,-10.51,24,6,5.1);
  wall(10.98,deck+1.6,-10.57,16.9,3.2,4.7);
  // Companionway, cut through the same deck mesh used by the aircraft.
  for(let i=0;i<32;i++)box(6-(i+.5)*11/32,hangar+(i+.5)*rise/32-.082,7.3,.344,.165,2.3,teal);
  for(const z of [6.16,8.44]){
    bar([6,hangar,z],[-5,deck,z],.085,ink);
    pipe([6,hangar+1,z],[-5,deck+1,z],.053,ochre);
    pipe([-5,deck+1,z],[6,deck+1,z],.042,cream);
    for(let x=-5;x<=6;x+=1.375){
      const y=hangar+(6-x)*rise/11;
      pipe([x,y,z],[x,y+1,z],.04,ink);
      pipe([x,deck,z],[x,deck+1,z],.042,ink);
    }
  }
  // Ship's elevator and the local wheel stand.
  for(const x of [-9.21,-6.79])pipe([x,hangar,8.31],[x,deck-.96,8.31],.087,ochre);
  for(const y of [deck,hangar]){
    box(-8,y+.033,6.52,2.96,.069,2.72,teal);
    for(const x of [-9.42,-6.58])box(x,y+.087,6.52,.083,.05,2.73,ochre);
  }
  const hx=-3,hz=-5.85;
  base.helmLocalPos.set(hx,floor,hz);
  box(hx,hangar+.55,hz,1.68,1.1,.76,ink);
  box(hx,hangar+1.13,hz,1.82,.14,.82,ochre);
  hoop(hx,hangar+1.32,hz+.56,.91,.078,'#864529','z');
  pipe([hx,hangar+1.32,hz],[hx,hangar+1.32,hz+.64],.125,ochre);
  for(let i=0;i<4;i++){
    const dx=.56*Math.cos(i*Math.PI/4),dy=.56*Math.sin(i*Math.PI/4);
    pipe([hx+dx,hangar+1.32+dy,hz+.56],[hx-dx,hangar+1.32-dy,hz+.56],.034,ochre);
  }
  box(-38,4,6.94,4.9,1.21,1.63,teal);
  box(-38,4.7,6.94,5.05,.17,1.74,ochre);
  const label=(title,x,y,z,w)=>plaque(scene,root,title,title,[x,y,z],0,w,.77);
  label('ШТУРВАЛ',hx,6.35,-8.47,3.6);
  label('ПИТАНИЕ',2,6.35,-8.47,3.6);
  label('МАСТЕРСКАЯ',-38,5.54,6.97,4.49);
  plaque(scene,root,'Lift','ПАЛУБА  ↑',[-8,6.36,8.18],Math.PI,3.1,.84);
  k.finish();
  const people=[[-20,6.4],[10,-5.7],[26,5.9],[44,-5.4]].map(([x,z],i)=>{
    const p=buildGroundCrew(root,'Hangar hand '+i,i,i%2?'porter':'mechanic');
    p.root.position.set(x,hangar,z);p.root.rotation.y=i%2?1:-1;return p;
  });
  let elapsed=0;
  base.playerSpawnLocal.set(2,floor,-4.75);
  base.padLocalPos.set(51,floor,-.99);
  base.colliders=[{x:hx,z:hz,r:1}];
  const stair=(x,z)=>x>=-5&&x<=6&&z>=6.1&&z<=8.5;
  base.getLocalSurfaceY=(x,z,y=floor)=>stair(x,z)?floor+(6-x)*rise/11:y>=top-.85?top:floor;
  base.clampWalkPos=(p,previous)=>{
    const high=p.y>=top-.85;
    p.x=Math.max(-40.7,Math.min(high?85.8:83.8,p.x));
    const limit=high?12.07:8.31;
    p.z=Math.max(-limit,Math.min(limit,p.z));
    if(!previous)return;
    const inside=stair(previous.x,previous.z);
    if(inside&&p.x>=-5&&p.x<=6)p.z=Math.min(8.13,Math.max(6.47,p.z));
    else if(!inside&&stair(p.x,p.z)&&previous.x>=-5&&previous.x<=6)p.z=previous.z;
    if(!high&&!inside&&p.x<6&&p.x>=-5&&previous.x<-5&&stair(p.x,p.z))p.x=-5.08;
    if(high&&!inside&&previous.x>6&&stair(p.x,p.z))p.x=6.08;
    if(!high&&!inside&&!stair(p.x,p.z))p.y=Math.min(p.y,floor+3.46);
  };
  const bunk=fittings(scene,root,'Sea chest and enamel saucer');
  bunk.box(8.67,hangar+.018,5.86,1.58,.028,1.33,'#935134');
  for(const z of [5.26,5.35,6.37,6.46])bunk.box(8.67,hangar+.036,z,1.55,.016,.03,cream);
  bunk.box(8.67,hangar+.228,5.36,1.18,.38,.55,'#84402a');
  bunk.box(8.67,hangar+.445,5.36,1.23,.08,.56,'#ac6937');
  for(const x of [8.24,9.1])bunk.box(x,hangar+.248,5.36,.063,.49,.59,ink);
  for(const z of [5.22,5.44]){
    bunk.oval(8.71,hangar+.532,z,.97,.14,.29,teal);
    bunk.oval(8.71,hangar+.59,z,.88,.136,.25,'#42767c');
  }
  bunk.oval(8.11,hangar+.078,6.08,.32,.11,.32,cream);
  bunk.hoop(8.11,hangar+.127,6.08,.285,.027,teal,'y');
  bunk.oval(8.11,hangar+.117,6.08,.269,.032,.269,'#9cc5cb');
  bunk.finish();
  const cat=shipCat(root,'cruiser',8.62,hangar+.03,6.12);
  return dt=>{
    elapsed+=dt;cat.update(elapsed);
    people.forEach((p,i)=>{
      if(i===0)duty(p,-21,-13,elapsed);
      else if(i===2)duty(p,28,37,elapsed+4);
      else poseGroundCrew(p,elapsed+i,0,i===1);
    });
  };
}

// The original island builder still owns mission systems, which can load
// asynchronously. Retire only its scenery and collision surfaces.
export function installCruiser(scene,base){
  if(base.exterior)return;
  const B=BABYLON,ship={group:new B.TransformNode('Brodyaga · exterior',scene)};
  const root=ship.group;
  root.parent=base.group;
  root.position.y=top-deck;
  const model=atlasHull(scene,ship,{stairs:true});
  model.ends.setEnabled(false);
  const animate=interior(scene,base,root);
  for(const mesh of root.getChildMeshes()){
    mesh.isPickable=false;
    if(mesh.material instanceof B.PBRMaterial){
      mesh.material.environmentIntensity=.35;
      mesh.material.specularIntensity=.32;
    }
  }
  const emitter=scene.getTransformNodeByName('vagFunnelSmokeEmitter');
  emitter?.position.set(-1.61,root.position.y+23.95,-10.64);
  const keep=/^(parkedAircraft_|vagabondPatrolAircraft_|vagPowerLever|construction|built_|vagAetherShield)/;
  const retired=new WeakSet();
  let meshCount=0;
  function refresh(){
    for(const m of base.group.getChildMeshes()){
      if(retired.has(m)||m.isDescendantOf(root))continue;
      let n=m;
      while(n.parent&&n.parent!==base.group)n=n.parent;
      if(keep.test(n.name))continue;
      m.layerMask=0;m.checkCollisions=false;
      retired.add(m);
    }
    meshCount=scene.meshes.length;
  }
  refresh();
  base.exterior={root,update(dt,watch=false){
    if(scene.meshes.length!==meshCount)refresh();
    animate(dt);
    ship.liftDrive.speed=ship.liftDrive.power=watch ? .73 : base.liftDrive.speed;
    ship.stern.update(dt,Math.min(1,base.velocity.length()*.065));
  }};
}
