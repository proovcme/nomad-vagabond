import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const [{buildCarrierGroup},{buildGrainTender,buildHarbourShips},
  {buildHeavyBattleship},{buildPursuitDestroyer},{aimShipFlak,releaseShipTorpedo}]=await Promise.all([
    import('../src/props/carrierGroup.js'),import('../src/props/harbourShips.js'),
    import('../src/props/heavyBattleship.js'),import('../src/props/pursuitDestroyer.js'),
    import('../src/props/navalFittings.js')
  ]);
const B=BABYLON,engine=new B.NullEngine(),scene=new B.Scene(engine);
try{
  for(const name of ['Hull','HullDark','White','Crimson','Brass','DeckSteel','DarkSteel','AmberGlow']){
    new B.PBRMaterial('cfCruiser'+name+'Mat',scene);
  }
  const [carrier,torpedoBoat]=buildCarrierGroup(scene).ships;
  const [coaster,tug]=buildHarbourShips(scene);
  const tenderMaterials=new Map(['ivory','blue','glass','ochre','alloy','apron']
    .map(name=>[name,new B.PBRMaterial('testTender'+name,scene)]));
  const tender=buildGrainTender(scene,tenderMaterials);
  const destroyer=buildPursuitDestroyer(scene);
  const battleship=buildHeavyBattleship(scene);
  const hull=scene.getMeshByName('colossusHull').getBoundingInfo().boundingBox;
  const size=hull.maximum.subtract(hull.minimum);
  assert(size.x/size.z>6.4,'battleship beam must preserve its narrow silhouette');
  assert(-hull.minimum.y<16,'battleship keel must preserve its shallow silhouette');
  const lowestRotor=Math.min(...battleship.liftDrive.rotors.map(({mesh})=>mesh.position.y));
  assert(hull.minimum.y-lowestRotor<2,'battleship rotors should sit close to the keel');
  // The civilian survey models have their own fittings and no combat mounts.
  for(const [ship,id,length] of [[coaster,'coaster',66],[tug,'tug',31.9],[tender,'tender',15.26]]){
    const skin=ship.getChildMeshes().find(m=>m.name===id+'Hull');
    assert(skin?.isVisible,id+' missing hull');
    const {minimum,maximum}=skin.getBoundingInfo().boundingBox;
    assert(Math.abs(maximum.x-minimum.x-length)<.01,id+' overall length');
    assert.equal(ship.antiAircraftMounts?.length??0,0,id);
    assert.equal(ship.torpedoRacks?.length??0,0,id);
  }
  assert.equal(coaster.derricks.length,2);
  assert.equal(coaster.hatchLeaves.length,2);
  assert.equal(tug.shafts.shafts.length,0);
  assert.deepEqual(tug.paddles.map(p=>p.side),[-1,1]);
  const start=tug.paddles.map(p=>p.wheel.rotation.z);
  tug.shafts.update(.1,1);
  assert(tug.paddles.every(({wheel},i)=>wheel.rotation.z>start[i]));
  assert.equal(tender.liftDrive.rotors.length,4);
  const ships=[
    [carrier,4,[]],[torpedoBoat,2,[2,2]],[destroyer,2,[4]],
    [battleship,4,[]]
  ];
  for(const [ship,flak,racks] of ships){
    assert.equal(ship.antiAircraftMounts?.length,flak,ship.name);
    for(const {pivot} of ship.antiAircraftMounts){
      assert(pivot.getChildMeshes().some(mesh=>mesh.name.endsWith('Barrels')&&mesh.getTotalVertices()>0),ship.name);
    }
    assert.deepEqual((ship.torpedoRacks??[]).map(({count})=>count),racks,ship.name);
    for(const {rack} of ship.torpedoRacks??[]){
      assert(rack.getChildMeshes().some(mesh=>mesh.name.endsWith('Noses')&&mesh.getTotalVertices()>0),ship.name);
    }
  }
  for(const ship of [destroyer,battleship]){
    ship.position.set(56,-3,118);
    ship.rotation.set(.05,1.4,.15);
    for(const side of [-1,1]){
      const mount=ship.antiAircraftMounts.find(item=>item.side===side);
      const target=B.Vector3.TransformCoordinates(new B.Vector3(-42,44,side*95),ship.computeWorldMatrix(true));
      const muzzle=aimShipFlak(ship,target);
      const forward=B.Vector3.TransformNormal(new B.Vector3(-1,0,0),mount.pivot.computeWorldMatrix(true)).normalize();
      assert(B.Vector3.Dot(forward,target.subtract(muzzle).normalize())>.999,ship.name);
    }
  }
  const bank=destroyer.torpedoRacks[0],expected=bank.stores[0];
  const oldMatrix=expected.computeWorldMatrix(true).clone();
  const aim=B.Vector3.TransformCoordinates(new B.Vector3(-100,0,0),bank.rack.computeWorldMatrix(true));
  const round=releaseShipTorpedo(destroyer,aim,1/60);
  assert.equal(round,expected);
  assert.equal(round.parent,null);
  assert.equal(bank.stores.length,3);
  assert(oldMatrix.asArray().every((entry,i)=>Math.abs(round.computeWorldMatrix(true).asArray()[i]-entry)<1e-4));
  assert(bank.rack.getChildMeshes().some(mesh=>mesh.name.endsWith('Frame')));
  console.log('Checked seven ship fits and both sides of the moving destroyer and battleship');
}finally{
  engine.dispose();
}
