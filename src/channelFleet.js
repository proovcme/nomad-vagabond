import {lastRepair,collars} from './refit/repair.js';
import {buildHeavyBattleship} from './props/heavyBattleship.js';
import {deck,hangar,cargoX,cargoZ} from './content/cruiserHull.js';
import {fittings} from './props/shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from './props/groundCrew.js';

function ease(t){
  const u=Math.max(0,Math.min(1,t));
  return u*u*(3-2*u);
}

// A captive balloon comes back with its recording drum. The deck crew
// operate on port time, including when both ships are out of frame.
export function soundingCycle(time){
  const t=time%90;
  return {rise:ease((t-5)/8)-ease((t-74)/8),line:ease((t-16)/20)-ease((t-51)/19),
    phase:t<5?'Проверяют самописец':t<13?'Поднимают лебёдку из ангара':t<16?'Готовят зонд к подъёму':
      t<36?'Травят трос':t<51?'Измеряют ветер':t<70?'Выбирают трос':t<74?'Крепят зонд':t<82?'Спускаются в ангар':'Меняют ленту самописца'};
}

// Offset in the moving group's local frame. Stay below the approach
// even on the inside of a turn, where the deck can swing across the track.
export function formationOffset(t,position){
  position.set(-42+11*Math.sin(t*.024),-36+2.6*Math.sin(t*.047),-188);
}

export function channelFleet(world,life,stops){
  const B=BABYLON,V=B.Vector3,scene=world.scene,base=world.vagabondBase,root=base.exterior.root;
  if(!world.refitting&&lastRepair()&&!base.repairCollars)base.repairCollars=collars(scene,root);
  const colossus=buildHeavyBattleship(scene);
  colossus.parent=world.airLine.carrierGroup.root;
  formationOffset(0,colossus.position);
  // In observer mode the player's own plane is hidden. Show its parked
  // counterpart in the same bay as the rest of the workshop fleet.
  world.fleet?.setActiveVariant(null);
  base.cargoHatch.setEnabled(false);
  const carriage=new B.TransformNode('Sounding elevator',scene);
  carriage.parent=root;
  const k=fittings(scene,carriage,'Weather winch');
  const red='#bd4328',gold='#e79428',ink='#153747',teal='#37656d',ivory='#ffecbf';
  k.box(0,-.23,0,4.08,.46,3.04,teal);
  for(const s of [-1,1]){
    k.box(1.95*s,.012,0,.12,.026,3.01,gold);
    k.box(0,.012,1.42*s,3.92,.026,.097,gold);
    for(const z of [-1.4,1.4])k.pipe([1.98*s,0,z],[1.98*s,.91,z],.05,ink);
    k.pipe([1.98*s,.91,-1.4],[1.98*s,.91,1.4],.055,gold);
    k.box(.31*s,.37,0,.086,.74,.92,ink);
    k.pipe([.29*s,.59,0],[.38*s,.59,0],.39,red);
  }
  k.pipe([-.29,.59,0],[.29,.59,0],.31,ivory);
  k.box(0,.24,0,1.69,.45,.92,teal);
  k.box(.66,.64,.06,.42,.49,.59,ink);
  for(let i=0;i<3;i++)k.oval(.66,.9,.16*i-.1,.105,.1,.11,i===0?red:ivory);
  k.finish();
  const hand=buildGroundCrew(carriage,'Weather watch',2,'mechanic');
  hand.root.position.set(1.28,.03,.08);hand.root.rotation.y=-Math.PI*.5;
  const balloon=new B.TransformNode('Brodyaga · captive balloon',scene);
  balloon.parent=carriage;
  const b=fittings(scene,balloon,'Survey balloon');
  b.oval(0,1.93,0,1.93,2.38,1.93,ivory);
  b.oval(0,1.94,0,1.97,1.22,1.97,red);
  b.oval(0,1.93,0,2,.34,2,ivory);
  b.box(0,.14,0,.36,.28,.32,ink);
  b.box(0,.21,0,.38,.064,.34,gold);
  for(const x of [-1,1])for(const z of [-1,1])b.pipe([x*.13,.26,z*.1],[x*.45,1.12,z*.45],.023,teal);
  b.finish();
  const cable=B.MeshBuilder.CreateCylinder('Tether',{diameter:.032,height:1,tessellation:5},scene);
  cable.parent=carriage;cable.material=new B.StandardMaterial('Tether fabric',scene);
  cable.material.diffuseColor=B.Color3.FromHexString(ink);cable.rotationQuaternion=B.Quaternion.Identity();
  const dir=new V(),reading=new V(),deckPoint=stops.cruiser=new V();
  const frame=root.computeWorldMatrix(true),inv=B.Matrix.Invert(frame);
  V.TransformCoordinatesFromFloatsToRef(cargoX,deck,cargoZ,frame,deckPoint);
  const wind={},offset=new V();
  function sample(t,line){
    reading.copyFrom(deckPoint);reading.y+=line*68+1;
    world.air.sample(reading,t+life.origin,wind);
    offset.set(wind.x*line*2.7,line*68,wind.z*line*2.7);
    reading.addInPlaceFromFloats(offset.x,0,offset.z);
  }
  const sounding=life.sounding={report:null,step(t){
    if(this.closed||t%90!==48)return;
    sample(t,1);
    const w=world.air.sample(reading,t+life.origin,wind);
    this.report={time:t,text:Math.round(reading.y)+' м · ветер '+Math.round(w.from)%360+'°, '+w.speed.toFixed(1)+' м/с · '+Math.round(w.temperature)+' °C'};
    life.event('«Бродяга» · промер ветра над палубой · '+this.report.text);
  }};
  let last=0;
  function update(t,camera){
    formationOffset(t,colossus.position);
    const {rise,line}=soundingCycle(t);
    carriage.position.set(cargoX,hangar+(deck-hangar)*rise+.018,cargoZ);
    if(line)sample(t,line);
    else offset.setAll(0);
    V.TransformNormalToRef(offset,inv,dir);dir.y+=.21;
    balloon.position.copyFrom(dir);balloon.position.y+=.94;
    cable.position.copyFrom(dir).scaleInPlace(.5);cable.position.y+=.94;
    cable.scaling.y=dir.length();
    B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,dir.normalize(),cable.rotationQuaternion);
    const close=!camera||V.DistanceSquared(camera,deckPoint)<175**2;
    if(hand.root.isEnabled()!==close)hand.root.setEnabled(close);
    if(close)poseGroundCrew(hand,t,0,true,{lookDown:.34-.68*line});
    // Catch up on the first frame back aboard, without animating the
    // hangar hands at the other end of the strait.
    if(close||last===0){base.exterior.update(t-last,true);last=t}
  }
  return {root,colossus,carriage,balloon,update};
}
