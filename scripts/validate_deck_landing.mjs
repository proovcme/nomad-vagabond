import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {approachAction,contactDeck,deckFrame,flyApproach} from '../src/deckLanding.js';
import {AsteroidBase} from '../src/asteroidBase.js';

const B=globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const {AIRCRAFT_GROUND_PROFILES}=await import('../src/explorerAircraft.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine);
scene.useRightHandedSystem=true;
function setup(variant='cargo',x=110,z=0,y=5,speed=21){
  const base=Object.assign(Object.create(AsteroidBase.prototype),{
    group:new B.TransformNode('base',scene),velocity:new B.Vector3(4,.4,1),helmYawRate:.025,
    maxSpeed:22,enginePower:.2,liftDrive:{collective:1},pilotHeadingOffset:-Math.PI/2,
  });
  base.group.position.set(45,76,-90);
  base.group.rotation.y=1.1;
  const plane={
    group:new B.TransformNode('plane',scene),groundProfile:AIRCRAFT_GROUND_PROFILES[variant],
    keys:{},fuel:80,throttle:.25,wheels:[],hull:100,_gearDeployProgress:1,
    getGroundClearance(){return -this.groundProfile.gearBottom;},
    _setLandingGear(on){this._gearDeployProgress=Number(on);},_stepPropeller(){},_updateChaseCamera(){},
  };
  const matrix=base.group.computeWorldMatrix(true);
  plane.group.position.copyFrom(B.Vector3.TransformCoordinates(new B.Vector3(x,21.73+plane.getGroundClearance()+y,z),matrix));
  plane.group.rotationQuaternion=B.Quaternion.RotationYawPitchRoll(1.1+Math.PI/2,0,0);
  plane.velocity=B.Vector3.TransformNormal(new B.Vector3(-speed+base.helmYawRate*z,0,-base.helmYawRate*x),matrix).addInPlace(base.velocity);
  return {plane,base};
}
function run(hz,brake,variant){
  const {plane,base}=setup(variant,140,11,11,26);
  const dt=1/hz;
  approachAction(plane,base).execute();
  assert.equal(plane.deckLanding.phase,'guide');
  let touch=null;
  for(let i=0;i<hz*14;i++){
    base.group.position.addInPlace(base.velocity.scale(dt));
    base.group.rotation.y+=base.helmYawRate*dt;
    assert(flyApproach(plane,dt));
    const {local:p,height}=deckFrame(plane,base);
    if(p.x>82)assert(height>.25);
    contactDeck(plane,base,()=>{});
    if(!touch && plane.deckLanding?.phase==='roll'){
      touch=p.x;
      assert(Math.abs(p.z)<.25);
      assert(Math.abs(height)<.1);
      plane.keys.KeyS=brake;
    }
    if(plane.deckLanding?.stopped>.45){
      assert(touch>p.x+4 && p.x>6);
      assert(Math.abs(height)<.002);
      return p.x;
    }
  }
  assert.fail('Failed to arrest '+variant);
}
for(const variant of Object.keys(AIRCRAFT_GROUND_PROFILES)){
  const stops=[30,60,120].map(hz=>run(hz,false,variant));
  assert(Math.max(...stops)-Math.min(...stops)<1.1,variant+' '+stops);
  assert(run(60,true,variant)>stops[1]);
}
for(const [x,z,height,speed] of [[120,31,5,21],[128,2,38,25],[140,2,8,42],[30,0,4,12]]){
  const {plane,base}=setup('cargo',x,z,height,speed);
  approachAction(plane,base)?.execute();
  assert(!plane.deckLanding);
  contactDeck(plane,base,()=>{});
  assert(!plane.deckLanding);
}
for(const cancelByPower of [false,true]){
  const {plane,base}=setup();
  approachAction(plane,base).execute();
  if(cancelByPower){plane.keys.KeyW=true;assert(!flyApproach(plane,1/60));}
  else approachAction(plane,base).execute();
  assert(!plane.deckLanding);
}
for(const [sink,gear,z,expected] of [[2,1,0,'roll'],[7,1,0,'bounce'],[2,0,0,'bounce'],[2,1,7,'bounce']]){
  const {plane,base}=setup('cargo',52,z,.01);
  plane.velocity.y-=sink;
  plane._gearDeployProgress=gear;
  contactDeck(plane,base,()=>{});
  if(expected==='bounce')assert(!plane.deckLanding && plane.velocity.y>base.velocity.y);
  else assert.equal(plane.deckLanding.phase,'roll');
}
const {base}=setup();
base.velocity.setAll(0);base.helmYawRate=0;
base.applyCruiserHelm({KeyW:true,KeyA:true},1/60);
assert(base.shaftLoad<.03 && base.helmYawRate<.01);
for(let i=0;i<180;i++)base.applyCruiserHelm({KeyW:true,KeyA:true},1/60);
const speed=base.velocity.length(),yaw=base.helmYawRate;
assert(speed>4 && yaw>.06);
base.applyCruiserHelm({},1/60);
assert(base.helmYawRate>0 && base.helmYawRate<yaw);
for(let i=0;i<40;i++)base.applyCruiserHelm({KeyS:true},1/60);
assert(base.velocity.length()<speed-2);
engine.dispose();
console.log('PASS deck approach, contact, braking, bounce, cancellation and helm response');
