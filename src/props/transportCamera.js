// The tour follows the live models. Each shot starts in the vehicle's local frame.
export function transportCamera(scene,camera,world,selection) {
  const B = BABYLON;
  const [coast,,goods] = world.channel.railways;
  const [express,courier] = world.airLine.planes;
  const {tanker,tractor} = world.airLine.fields.services[0];
  const deck = scene.getTransformNodeByName('vagFlak88Main_yaw');
  const radio = scene.getTransformNodeByName('vagRadar_root');
  const shots = ['goods','rail','tanker','tractor','turret','radar','feeder','express'];
  // A supply flight crosses the lens on the short deck shot.
  const airship = scene.getTransformNodeByName('skySupplyAirshipAlbatross');
  const duration = 3;
  let time = 0;
  function follow(root, eye, target, fov) {
    const frame = root.computeWorldMatrix(true);
    const local = pos => B.Vector3.TransformCoordinates(B.Vector3.FromArray(pos),frame);
    camera.position.copyFrom(local(eye));
    camera.setTarget(local(target));
    camera.fov = fov;
  }
  return dt => {
    time = (time + dt) % (shots.length * duration);
    const chosen = shots.includes(selection);
    const view = chosen ? selection : shots[Math.floor(time/duration)];
    if (airship && airship.isEnabled(false) === (view === 'radar')) {
      airship.setEnabled(view !== 'radar');
    }
    const u = chosen ? .5-.5*Math.cos(time*Math.PI/6) : time%duration/duration;
    // Keep both trains on the open span for the close shots.
    if (view === 'goods' || view === 'rail') {
      const rail = view === 'goods' ? goods : coast;
      rail.update(5+rail.run*.5-rail.phase+(chosen ? time-12 : 3*u-1.5));
    }
    if (view === 'feeder') {
      // Hold the preview over open sky even when the regular shuttle is parked.
      const leg = chosen ? .25 + time/48 : .39 + u*.095;
      world.airLine.navigation.pose(world.airLine.routes.shuttle[0],leg,courier.root);
      courier.baggageDoor.rotation.z=0;
      for (const hub of courier.hubs) hub.rotation.z=time*32;
    }
    switch (view) {
      case 'goods': follow(goods.vehicle,[13-u*5,5.9-u*2.6,12.7],[-2,2.1,0],.65); break;
      case 'rail': follow(coast.vehicle,[12-7*u,4.6,-14-u*4],[-3,2,0],.61); break;
      case 'tanker': follow(tanker.root,[-5.7,2.04+u*.88,4.9-u*1.7],[0,1.22,-.26],.604); break;
      case 'tractor': follow(tractor.root,[4.18,1.73+.47*u,3.8-u*1.4],[0,1.21,-.19],.65); break;
      case 'turret': follow(deck,[8.6-1.5*u,4.5-.53*u,-8.6],[0,2.1,-1.92],.745); break;
      case 'radar': follow(radio,[11.7-2.8*u,3.8+1.6*u,-9.6],[0,4.06,0],.746); break;
      case 'feeder': follow(courier.root,[17.7,3.4-3.5*u,-11.6+7.5*u],[0,0,-.8],.645); break;
      case 'express': follow(express.root,[20.5,3.7-6.85*u,-25.1+9*u],[0,0,-1.85],.76); break;
    }
  };
}

// A short exhibition reel. Stay outboard of the two escorts in the formation.
export function flotillaCamera(scene,camera,line,colossus) {
  const B = BABYLON;
  const [carrier,swift,port,starboard] = line.carrierGroup.ships;
  const [coaster,tug] = line.harbourShips;
  const tender = scene.getTransformNodeByName('eastGrainTender');
  // Subject, start and end of tracking move, local point of interest, vertical field of view.
  const shots = [
    [carrier,[-175,73,202],[-83,96,211],[-5,11,0],.655],
    [swift,[-54,12,70],[-30,18,65],[-3,4,0],.64],
    [port,[-92,27,105],[-52,15,108],[-5,5,0],.63],
    [starboard,[88,20,-109],[44,34,-112],[0,6,0],.63],
    [tender,[-13,4,16],[-6,5.7,16],[-.9,1.3,0],.612],
    [tug,[-22,10,36],[-11,13,35],[-.8,4.7,0],.68],
    [coaster,[-46,23,-71],[-18,26,-72],[-1,10,0],.608],
    [colossus,[-163,37,240],[-77,67,243],[-16,11,0],.63],
  ];
  let time=0;
  return dt=>{
    time=(time+dt)%(shots.length*3);
    const [ship,from,to,look,fov]=shots[Math.floor(time/3)];
    const frame=ship.computeWorldMatrix(true);
    const eye=B.Vector3.Lerp(B.Vector3.FromArray(from),B.Vector3.FromArray(to),time%3/3);
    camera.position.copyFrom(B.Vector3.TransformCoordinates(eye,frame));
    camera.setTarget(B.Vector3.TransformCoordinates(B.Vector3.FromArray(look),frame));
    camera.fov=fov;
  };
}
