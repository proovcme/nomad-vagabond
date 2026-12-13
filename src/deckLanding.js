// The ship's runway runs from local +X toward the hangar. All approach
// measurements are relative to the moving, turning deck, in metres and seconds.
export const FLIGHT_DECK_Y = 21.73;
const DECK = FLIGHT_DECK_Y, EDGE = 82, AIM = 52;
const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
const follow = (x,target,rate,dt) => target+(x-target)*Math.exp(-rate*dt);

export function deckFrame(plane,base) {
  const B=BABYLON;
  const matrix=base.group.computeWorldMatrix(true);
  const inverse=matrix.clone().invert();
  const local=B.Vector3.TransformCoordinates(plane.group.position,inverse);
  const rotation=B.Matrix.FromQuaternionToRef(plane.group.rotationQuaternion,new B.Matrix());
  const forward=B.Vector3.TransformNormal(B.Vector3.TransformNormal(new B.Vector3(0,0,-1),rotation),inverse);
  const yaw=base.helmYawRate||0;
  const velocity=B.Vector3.TransformNormal(plane.velocity.subtract(base.velocity),inverse);
  velocity.x-=yaw*local.z;
  velocity.z+=yaw*local.x;
  const height=local.y-DECK-plane.getGroundClearance();
  const speed=-velocity.x;
  const lane=Math.max(2,10.5-plane.groundProfile.wingspan*.5);
  return {local,velocity,forward,height,speed,lane,matrix};
}

export function approachAction(plane,base) {
  if(plane._takeoffPitchGrace>0 || plane.dockedAsteroid)return null;
  const state=plane.deckLanding;
  if(state?.phase==='roll')return {
    label:'Пробег  ·  '+Math.round(state.speed*3.6)+' км/ч  ·  S тормоз',execute(){}};
  if(!state && BABYLON.Vector3.DistanceSquared(plane.group.position,base.group.position)>210**2)return null;
  const {local:p,height,speed,forward,velocity}=deckFrame(plane,base);
  if(!state && (p.x<0 || p.x>200 || height<-.5 || height>46 || Math.abs(p.z)>55 || forward.x>-.35))return null;
  const data=Math.max(0,height).toFixed(1)+' м  ·  '+Math.round(Math.max(0,speed)*3.6)+' км/ч';
  if(state)return {label:'Помощь  ·  '+data+'  ·  E отмена',execute(){plane.deckLanding=null;}};
  let cue;
  const range=p.x-AIM;
  if(p.x<EDGE+3)cue=height>3?'На второй круг':'Выровняйте самолёт';
  else if(Math.abs(p.z)>Math.min(33,range*.22)||forward.x>-.79||Math.abs(velocity.z)>12)cue='Совместите курс с полосой';
  else if(height>range*.22+1)cue='Снизьтесь к полосе';
  else if(speed>36 || speed>range*.46+12)cue='S сбросить скорость';
  else if(speed<7)cue='W добавить тягу';
  if(plane._gearDeployTarget===0 && p.x<EDGE+3)cue='L выпустить шасси';
  if(cue)return {label:cue+'  ·  '+data,execute(){}};
  return {label:'E помощь при посадке  ·  '+data,execute(){
    const {local,velocity}=deckFrame(plane,base);
    plane.deckLanding={phase:'guide',base,local,velocity,waitingForRelease:!!plane.keys.KeyW};
    plane._controlResponse=null;
    plane._gearRetractY=undefined;
    plane._setLandingGear(true);
  }};
}

// Guide rates, never warp to the runway. Keep the path above the deck lip,
// then reduce the descent rate as the wheels approach the surface.
export function flyApproach(plane,dt) {
  const state=plane.deckLanding,base=state.base;
  // Retain deck coordinates across ticks: the carrier has already moved this frame.
  const {local:p,velocity:v}=state;
  const height=p.y-DECK-plane.getGroundClearance(),speed=-v.x;
  const matrix=base.group.computeWorldMatrix(true);
  const B=BABYLON,rolling=state.phase==='roll';
  if(!plane.keys.KeyW)state.waitingForRelease=false;
  if(!rolling && (p.x<12 || (plane.keys.KeyW && !state.waitingForRelease) || plane.fuel<=0)){
    plane.deckLanding=null;
    return false;
  }
  if(rolling){
    const braking=plane.keys.KeyS;
    const cable=p.x<=74 && p.x>=16;
    const decel=(braking?12:4.5)+(cable?state.speed*.68:0);
    const next=Math.max(0,state.speed-decel*dt);
    p.x-=.5*(state.speed+next)*dt;
    state.speed=next;
    // Keep a late touchdown out of the hangar wall.
    if(p.x<5){p.x=5;state.speed=0;}
    v.x=-state.speed;
    v.z=0;
    state.age+=dt;
    const compression=state.compression*Math.exp(-state.age*9)*Math.sin(state.age*22);
    p.y=DECK+plane.getGroundClearance()-compression;
    v.y=0;
    for(const wheel of plane.wheels)wheel.rotation.x-=state.speed*dt*2.5;
    if(!state.speed)state.stopped+=dt;
  }else{
    const distance=Math.max(0,p.x-AIM);
    const glide=distance*.085;
    const targetSpeed=clamp(plane.groundProfile.liftoffSpeed-2,16,22);
    v.x=-follow(speed,targetSpeed,1.8,dt);
    v.z=follow(v.z,clamp(-p.z*1.65,-11,11),5.5,dt);
    const sink=clamp((glide-height)*2.1-.085*targetSpeed,-7,3);
    v.y=follow(v.y,height<1.1?clamp(sink,-1.15,.85):sink,6,dt);
    p.addInPlace(v.scale(dt));
    if(p.x>EDGE && p.y<DECK+plane.getGroundClearance()+.3){
      p.y=DECK+plane.getGroundClearance()+.3;
      v.y=Math.max(v.y,0);
    }
    plane.fuel=Math.max(0,plane.fuel-.12*dt);
  }
  plane.group.position.copyFrom(B.Vector3.TransformCoordinates(p,matrix));
  const yaw=base.helmYawRate||0;
  plane.velocity.copyFrom(B.Vector3.TransformNormal(new B.Vector3(v.x+yaw*p.z,v.y,v.z-yaw*p.x),matrix)).addInPlace(base.velocity);
  const heading=base.group.rotation.y+Math.PI/2+Math.atan2(v.z,Math.max(1,-v.x));
  const pitch=rolling?0:clamp(v.y*.028+.04,-.11,.07);
  const target=B.Quaternion.RotationYawPitchRoll(heading,pitch,0);
  plane.group.rotationQuaternion.copyFrom(B.Quaternion.Slerp(plane.group.rotationQuaternion,target,1-Math.exp(-dt*6)));
  plane.throttle=follow(plane.throttle,rolling?0:.19,4,dt);
  plane.airspeed=v.length();
  plane.isStalling=false;
  plane._stepPropeller(dt,plane.airspeed,plane.throttle,plane.fuel>0?'running':'off');
  plane.audio?.setAircraftEngine?.(plane.engineSpeedRatio,plane.airspeed,false,plane.fuel<=0,plane.engineSpeedRatio);
  const rotation=B.Matrix.FromQuaternionToRef(plane.group.rotationQuaternion,new B.Matrix());
  const forward=B.Vector3.TransformNormal(new B.Vector3(0,0,-1),rotation);
  plane._updateChaseCamera(dt,forward,B.Vector3.TransformNormal(B.Axis.Y,rotation),15,5.1);
  return true;
}

export function contactDeck(plane,base,toast){
  if(plane._takeoffPitchGrace>0 || plane.deckLanding?.phase==='roll' || plane.hull<=0)return;
  if(BABYLON.Vector3.DistanceSquared(plane.group.position,base.group.position)>90**2)return;
  const {local:p,velocity:v,height,speed,forward,lane,matrix}=deckFrame(plane,base);
  if(p.x<6 || p.x>EDGE || Math.abs(p.z)>10.5 || height>.055 || height<-.9 || v.y>.05)return;
  const sink=-v.y;
  const hard=sink>4.5 || (plane._gearDeployProgress??1)<.8;
  const bank=BABYLON.Vector3.TransformNormal(BABYLON.Axis.X,BABYLON.Matrix.FromQuaternionToRef(plane.group.rotationQuaternion,new BABYLON.Matrix())).y;
  const offLine=Math.abs(bank)>.22 || Math.abs(p.z)>lane || forward.x>-.84 || Math.abs(v.z)>5 || speed>37;
  p.y=DECK+plane.getGroundClearance();
  plane.group.position.copyFrom(BABYLON.Vector3.TransformCoordinates(p,matrix));
  if((plane.deckBounceTime||0)>0)return;
  plane.audio?.playTouchdown?.(sink,hard||offLine);
  plane.recoilShake=Math.max(plane.recoilShake||0,.09+Math.min(.46,sink*.055));
  if(hard||offLine){
    plane.deckLanding=null;
    plane.deckBounceTime=.32;
    plane.velocity.y=base.velocity.y+clamp(sink*.46,2.4,6);
    plane._setLandingGear(true);
    toast(offLine?'Уходите на второй круг · W и ↑':'Жёсткое касание · выровняйте самолёт',1750);
    return;
  }
  plane.deckLanding={phase:'roll',base,local:p,velocity:v,speed:Math.max(0,speed),age:0,stopped:0,compression:clamp(sink*.115,.045,.27)};
  plane.velocity.y=base.velocity.y;
  plane.throttle=0;
  toast(sink<1.6?'Мягкое касание':'Касание полосы',1200);
}
