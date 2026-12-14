import {buildGrainTender} from './harbourShips.js';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';
import {buildBaggage,updateBaggageTeam} from './airfieldBaggage.js';
import {easeCrew} from './crewMotion.js';
import {buildFuelTruck,buildTowTractor,setWheelTravel} from './groundVehicles.js';
import {paintTerminalConcrete,layPavingUV} from './freightQuays.js';
import {makeSolid} from '../collisions.js?v=mission1';
import { FAIRWAY } from '../content/fairway.js';
import { channelPorts } from '../content/channelGeography.js';

function buildIslandAccessPier(scene, island, port, side, axis, index, material) {
  const B=BABYLON,origin=island.group.position;
  const anchor=index?[-34,26]:[0,26];
  const land=offset=>{
    const x=anchor[0]+axis.x*offset,z=anchor[1]+axis.z*offset;
    return origin.add(new B.Vector3(x,island.getTopHeightLocal(x,z)-.10,z));
  };
  const from=land(0);
  const apron=port.add(side.scale(index?24:12)).addInPlace(axis.scale(index?17.4:-31.5));
  const width=2.1;
  const corners=[land(-width),land(width),apron.add(axis.scale(-width)),apron.add(axis.scale(width))];
  const profile=[0,1,3,2];
  const positions=[],uvs=[],indices=[],normals=[];
  const face=points=>{
    const at=positions.length/3;
    const u=points[1].subtract(points[0]).normalize();
    const v=points[3].subtract(points[0]);
    v.subtractInPlace(u.scale(B.Vector3.Dot(u,v))).normalize();
    for(const point of points){
      const local=point.subtract(points[0]);
      positions.push(point.x,point.y,point.z);
      uvs.push(B.Vector3.Dot(local,u)/4.8,B.Vector3.Dot(local,v)/4.8);
    }
    indices.push(at,at+1,at+2,at,at+2,at+3);
  };
  const bottom=corners.map(p=>p.add(new B.Vector3(0,-.72,0)));
  face(profile.map(i=>corners[i]));
  face([...profile].reverse().map(i=>bottom[i]));
  for(let i=0;i<profile.length;i++){
    const a=profile[i],b=profile[(i+1)%profile.length];
    // The apron already closes the terminal end. Retain the ramp top and
    // both longitudinal sides without drawing a second coincident end cap.
    if(a===3&&b===2)continue;
    face([corners[b],corners[a],bottom[a],bottom[b]]);
  }
  B.VertexData.ComputeNormals(positions,indices,normals);
  if(normals[1]<0){
    for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
    B.VertexData.ComputeNormals(positions,indices,normals);
  }
  const mesh=new B.Mesh('airfieldAccessPier'+index,scene),data=new B.VertexData();
  Object.assign(data,{positions,indices,normals,uvs});data.applyToMesh(mesh);
  mesh.material=material;mesh.receiveShadows=true;mesh.isPickable=false;
  mesh.metadata={routeStart:from,routeEnd:apron};
  makeSolid(mesh);
  return mesh;
}

// Local +Z follows the route between the two terminals.
export function buildAirfields(scene, islands, materials) {
  const B = BABYLON;
  // Leave room off the enlarged chalk coast for the entire approach slope.
  const ports = islands.map((island,i) => island.group.position.add(i ? new B.Vector3(-76,13,159) : new B.Vector3(0,13,94)));
  const axis = ports[1].subtract(ports[0]); axis.y = 0; axis.normalize();
  const side = new B.Vector3(axis.z, 0, -axis.x);
  const yaw = Math.atan2(axis.x, axis.z);
  const services = [];
  const apron = materials.get('apron');
  apron.albedoTexture = new B.Texture('./assets/textures/nomad/aviation-runway-graphite-v1.jpg',scene);
  apron.albedoTexture.uScale=2; apron.albedoTexture.vScale=6;
  apron.albedoColor=B.Color3.FromHexString('#d5c9b1').toLinearSpace();
  const runwayPaint=new B.PBRMaterial('airfieldPaintedRunway',scene);
  runwayPaint.albedoColor.copyFrom(apron.albedoColor);
  runwayPaint.albedoTexture=new B.Texture('./assets/textures/nomad/airfield-painted-runway.webp',scene);
  runwayPaint.albedoTexture.anisotropicFilteringLevel=8;
  runwayPaint.albedoTexture.wrapU=runwayPaint.albedoTexture.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  runwayPaint.metallic=0;runwayPaint.roughness=.94;
  const paving=new B.PBRMaterial('terminalConcrete',scene);
  if (!(scene.getEngine() instanceof B.NullEngine)) paving.albedoTexture=paintTerminalConcrete(scene);
  paving.albedoColor=B.Color3.FromHexString('#dad2bd').toLinearSpace();
  paving.metallic=0;paving.roughness=.94;
  materials.set('concrete',paving);
  const render=new B.PBRMaterial('terminalLimeRender',scene);
  render.albedoColor=B.Color3.FromHexString('#e2ceb2').toLinearSpace();
  render.metallic=0;render.roughness=.94;render.specularIntensity=.28;
  materials.set('limeRender',render);
  for (const [i, port] of ports.entries()) {
    const root = new B.TransformNode(i ? 'eastAirfield' : 'westAirfield', scene);
    root.position.copyFrom(port); root.rotation.y = yaw;
    const batches = new Map();
    const add = (material, mesh, x, y, z) => {
      mesh.position.set(x,y,z);
      if (!batches.has(material)) batches.set(material, []);
      batches.get(material).push(mesh);
      return mesh;
    };
    const slab = (ink,x,y,z,w,h,d) => add(ink,B.MeshBuilder.CreateBox('airfieldFitting',{width:w,height:h,depth:d},scene),x,y,z);
    const drum = (ink,x,y,z,top,bottom,h) => add(ink,B.MeshBuilder.CreateCylinder('airfieldDrum',{height:h,diameterTop:top,diameterBottom:bottom,tessellation:16},scene),x,y,z);
    // A cantilevered landing stage with exposed ribs and a stepped passenger terminal.
    const deck = B.MeshBuilder.CreateBox('passengerRunway'+i,{width:24,height:.8,depth:81},scene);
    const positions=deck.getVerticesData(B.VertexBuffer.PositionKind);
    const normals=deck.getVerticesData(B.VertexBuffer.NormalKind);
    const uv=deck.getVerticesData(B.VertexBuffer.UVKind);
    for(let vertex=0;vertex<positions.length/3;vertex++){
      if(normals[vertex*3+1]>.5){
        uv[vertex*2]=.5+positions[vertex*3]/24;
        uv[vertex*2+1]=.5625+(.875/81)*positions[vertex*3+2];
      }else uv[vertex*2+1]=.015+.085*uv[vertex*2+1];
    }
    deck.setVerticesData(B.VertexBuffer.UVKind,uv);
    deck.parent=root;deck.position.y=-.4;deck.material=runwayPaint;makeSolid(deck);deck.receiveShadows=true;

    for(const x of [-11.5,11.5]){
      slab('ochre',x,-.9,0,.65,1.05,80.76);
      for(let z=-36;z<=36;z+=9){
        slab('ivory',x,.18,z,.45,.38,.65);
        slab('blue',x*.64,-2.2,z,.7,4.6,1).rotation.z=-Math.sign(x)*.65;
      }
    }
    slab('blue',0,-4,0,12,.8,78);
    const terminal = i ? 1 : -1;
    const counter = (ink,x,y,z,w,h,d) => slab(ink,x*terminal,y,z*terminal,w,h,d);
    const terminalDeck=counter('concrete',18,-.55,11,12,1.1,54);
    layPavingUV(terminalDeck);
    counter('limeRender',19,2.3,4,8.5,4.6,22);
    counter('glass',19,3.5,4,8.7,1.23,21.6);
    for(let z=-5;z<=13;z+=3)counter('ivory',14.62,3.5,z,.25,1.3,.2);
    // The workshop-like steel grid remains legible within the terminal's
    // horizontal glazing, particularly from the apron at walking height.
    counter('blue',14.63,3.63,4,.09,.07,21.5);
    counter('blue',14.62,3.27,4,.10,.055,21.5);
    for(let z=-6;z<=14;z+=.75)counter('blue',14.61,3.48,z,.08,1.17,.068);
    counter('red',19,4.68,4,9,.32,22.5);
    counter('ivory',19,4.89,4,8.72,.10,22.18);
    counter('blue',14.6,2.7,8,3,.24,13.8);
    counter('ivory',13.05,2.71,8,.15,.11,13.68);
    for(const z of [2,8,14])counter('blue',13.4,1.25,z,.13,2.5,.13);
    for(const z of [-2,4,10])counter('blue',14.6,1,z,.17,2,1.4);
    drum('limeRender',19*terminal,4.2,-6*terminal,5,6,8);
    drum('glass',19*terminal,8.8,-6*terminal,6.3,5.7,1.9);
    drum('red',19*terminal,9.9,-6*terminal,6.6,6.6,.35);
    drum('ivory',19*terminal,7.94,-6*terminal,6.18,6.12,.24);
    drum('blue',19*terminal,1.07,-6*terminal,5.91,6.04,.34);
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4;
      drum('ivory',19*terminal+2.9*Math.sin(a),8.8,-6*terminal+2.9*Math.cos(a),.15,.15,2.02);
    }
    slab('ivory',19*terminal,12,-6*terminal,.18,4.3,.18);
    const sock=drum('red',19*terminal,13.75,-6*terminal+1,.4,.77,2.2);sock.rotation.x=1.32;
    // Daylight lantern over the booking hall. The ribs follow the curved glazing.
    const hall=add('glass',B.MeshBuilder.CreateSphere('bookingHallLantern',{diameter:2,segments:18,slice:.5},scene),19*terminal,4.91,4*terminal);
    hall.scaling.set(3.45,2.35,5.0);
    for(const angle of [0,Math.PI/4,Math.PI/2,3*Math.PI/4]){
      const path=Array.from({length:17},(_,n)=>{
        const a=n*Math.PI/16;
        return new B.Vector3(Math.cos(a)*Math.cos(angle)*3.49,Math.sin(a)*2.39,Math.cos(a)*Math.sin(angle)*5.05);
      });
      add('ochre',B.MeshBuilder.CreateTube('glazingBar',{path,radius:.09,tessellation:6},scene),19*terminal,4.91,4*terminal);
    }
    const clockRoot=new B.TransformNode('stationClock'+i,scene);
    clockRoot.parent=root;clockRoot.position.set(16.17*terminal,6.15,-6*terminal);
    clockRoot.rotation.y=-terminal*Math.PI/2;
    const clockFace=B.MeshBuilder.CreateCylinder('enamelClock',{height:.23,diameter:2.65,tessellation:28},scene);
    clockFace.parent=clockRoot;clockFace.rotation.x=Math.PI/2;clockFace.material=materials.get('ivory');
    const clockMarks=[];
    for(let n=0;n<12;n++){
      const a=n*Math.PI/6;
      const mark=B.MeshBuilder.CreateBox('clockIndex',{width:.09,height:n%3?.18:.30,depth:.065},scene);
      mark.position.set(Math.sin(a)*1.08,Math.cos(a)*1.08,.15);mark.rotation.z=-a;clockMarks.push(mark);
    }
    const marks=B.Mesh.MergeMeshes(clockMarks,true,true);marks.parent=clockRoot;marks.material=materials.get('blue');
    const hands=[.63,.96].map((length,j)=>{
      const pivot=new B.TransformNode('stationHand',scene);pivot.parent=clockRoot;
      const hand=B.MeshBuilder.CreateBox('clockHand',{width:j?.09:.15,height:length,depth:.05},scene);
      hand.parent=pivot;hand.position.set(0,length*.45,.23+j*.065);hand.material=materials.get('blue');return pivot;
    });
    const board=B.MeshBuilder.CreatePlane('terminalLettering',{width:10.5,height:1.55,sideOrientation:B.Mesh.DOUBLESIDE},scene);
    board.parent=root;board.position.set(14.68*terminal,5.55,4*terminal);
    board.rotation.y=terminal*Math.PI/2;
    const enamel=new B.StandardMaterial('terminalEnamel',scene);
    enamel.diffuseTexture=new B.Texture('./assets/textures/nomad/airfield-'+(i?'east':'west')+'.webp',scene);
    enamel.specularColor=B.Color3.Black(); board.material=enamel;
    counter('blue',14.85,5.45,4,.24,1.7,11);
    const panel=B.MeshBuilder.CreatePlane('terminalFreightMural'+i,{width:7.4,height:2.8,sideOrientation:B.Mesh.DOUBLESIDE},scene);
    panel.parent=root;panel.position.set(19*terminal,1.91,15.06*terminal);
    panel.rotation.y=terminal>0?Math.PI:0;
    let print=scene.getMaterialByName('portFreightEnamel');
    if(!print){
      print=new B.StandardMaterial('portFreightEnamel',scene);
      print.diffuseTexture=new B.Texture('./assets/textures/nomad/terminal-freight-panel.webp',scene);
      print.emissiveColor=new B.Color3(.19,.16,.12);print.specularColor=B.Color3.Black();
    }
    panel.material=print;panel.isPickable=false;
    let cargoHoist=null;
    if(i===1){

      for(const z of [22,26.8,31.6]){
        drum('ivory',20,6.2,z,4.45,4.45,12.4);
        drum('ochre',20,12.70,z,2.45,4.6,.60);
        drum('blue',20,1.12,z,4.48,4.48,.24);
      }
      counter('ochre',20,13.48,27,1.45,1,11.4);
      counter('blue',20,14.09,27,1.7,.22,11.7);
      counter('ivory',20,8.5,35.55,3.5,17,3.3);
      counter('glass',20,16.2,35.55,3.57,.8,3.37);
      counter('red',20,17.23,35.55,4,.42,3.8);
      // The grain tender lies outboard of the silos, clear of the runway.
      counter('blue',25,0,28.05,4.5,.72,16.9);
      for(const z of [21,32])drum('ochre',26,.74,z,.52,.66,1.05);
      // A travelling hoist moves sacks from the landing stage to the tender.
      for(const z of [22.5,25.5])counter('blue',24,3.6,z,.32,7.2,.32);
      counter('blue',24,7.28,24,.5,.36,3.6);
      counter('blue',27.4,7.48,24,7.5,.34,.38);
      const brace=counter('blue',26.6,5.93,24,6.02,.26,.27);
      brace.rotation.z=.50;
      const hook=new B.TransformNode('grainHoist',scene);hook.parent=root;
      const rope=B.MeshBuilder.CreateCylinder('hoistWire',{diameter:.065,height:1,tessellation:6},scene);
      rope.parent=hook;rope.material=materials.get('blue');
      const sack=B.MeshBuilder.CreateLathe('grainSling',{shape:[[.2,0],[.64,.2],[.72,.64],[.51,1],[.15,1.26]].map(([r,y])=>new B.Vector3(r,y,0)),tessellation:10},scene);
      sack.parent=hook;sack.material=materials.get('ochre');
      const block=B.MeshBuilder.CreateSphere('grainHookBlock',{diameter:.31,segments:8},scene);
      block.parent=hook;block.material=materials.get('blue');
      cargoHoist={hook,rope,sack,block};
      const tender=buildGrainTender(scene,materials);
      tender.parent=root;
      tender.position.set(29.6,-.88,26);
      tender.rotation.y=Math.PI/2;
      const chute=counter('ochre',17.25,7.5,28,1,1.15,14);
      chute.rotation.x=-.70;chute.rotation.y=.24;

    }
    for(const [ink,parts] of batches){
      const mesh=B.Mesh.MergeMeshes(parts,true,true);mesh.parent=root;mesh.name=root.name+'_'+ink;
      mesh.material=materials.get(ink);mesh.receiveShadows=true;mesh.isPickable=false;
      if(ink!=='glass')makeSolid(mesh);
    }
    const cart=new B.TransformNode('baggageCart'+i,scene);
    cart.parent=root;
    const fitting=(mesh,ink,x,y,z)=>{
      mesh.parent=cart;mesh.position.set(x,y,z);mesh.material=materials.get(ink);mesh.isPickable=false;
      return mesh;
    };
    const bed=(ink,x,y,z,w,h,d)=>fitting(B.MeshBuilder.CreateBox('baggage',{width:w,height:h,depth:d},scene),ink,x,y,z);
    bed('ochre',0,.55,0,1.34,.25,2.3);
    bed('ochre',.34,.775,.22,.33,.19,.67);
    bed('blue',.34,.879,.22,.092,.016,.677);
    bed('blue',0,.42,1.21,.17,.10,.45);
    const cartWheels=[];
    for (const x of [-.62,.62])for(const z of [-.76,.76]){
      const axle=fitting(new B.TransformNode('baggageAxle',scene),'blue',x,.295,z);
      const wheel=fitting(B.MeshBuilder.CreateCylinder('cartWheel',{diameter:.59,height:.18,tessellation:12},scene),'blue',0,0,0);
      wheel.parent=axle;wheel.rotation.z=Math.PI/2;
      const hub=fitting(B.MeshBuilder.CreateCylinder('cartHub',{diameter:.28,height:.21,tessellation:10},scene),'ochre',0,0,0);
      hub.parent=axle;hub.rotation.z=Math.PI/2;
      cartWheels.push(axle);
    }
    const tractor=buildTowTractor(root,'serviceTractor'+i,i?'#8e4833':'#536a56');
    const driver=buildGroundCrew(tractor.root,'tractorDriver'+i,i+1,'driver');
    driver.root.position.set(0,.29,-.67);
    const tanker=buildFuelTruck(root,'airfieldTanker'+i,i?'#8c523b':'#4a7277');
    tanker.root.position.set(13.35*terminal,0,-12.58*terminal);
    tanker.root.rotation.y=terminal>0?0:Math.PI;
    const workers=['marshal','porter','porter'].map((duty,n)=>buildGroundCrew(root,'groundCrew'+i+'_'+n,i+n,duty));
    const cases=['red','ochre'].map((ink,n)=>buildBaggage(root,'airfieldCase'+i+'_'+n,materials,ink));
    const pier=buildIslandAccessPier(scene,islands[i],port,side,axis,i,materials.get('apron'));
    services.push({root,cart,cartWheels,workers,cases,tractor,driver,tanker,hands,cargoHoist,sign:terminal,pier});
  }
  return {ports,axis,side,services};
}

const calls = [
  [5,'dispatcher',null,'Ласточка, документы на борту. Счастливого рейса.','civil-depart'],
  [36,'pilot',FAIRWAY.service.callsign,'Вижу полосу. Пассажирский тридцать шестой, разрешите посадку.','civil-approach'],
  [42,'dispatcher',null,'Ласточка, ветер вдоль полосы. Посадку разрешаю.','civil-cleared'],
  [61,'pilot',FAIRWAY.service.callsign,'У перрона. Почту и пассажиров можно принимать.','civil-parked'],
];

export function updateShuttle(line, time) {
  const {ports,axis,side} = line.fields;
  const grounded=Boolean(line.shuttleGrounded);
  const clock=grounded?0:time+26, leg=Math.floor(clock/68), t=clock%68, origin=leg%2, sign=origin?-1:1;
  const flight=line.planes[1];
  const from=ports[origin], to=ports[1-origin], plane=flight.root;
  const length=Math.hypot(to.x-from.x,to.z-from.z);
  const speed=(length-48)/(46-12);
  const point=plane.position;
  let travel, lateral=-4*sign, yawOffset=0, height=0, pitch=0;
  if(t<6) travel=-27;
  else if(t<12){const u=(t-6)/6; travel=-27+51*u*u;}
  else if(t<46){
    const u=(t-12)/34;
    travel=24+(length-48)*u;
    height=(to.y-from.y)*u+32*Math.sin(Math.PI*u);
    pitch=Math.atan2((to.y-from.y+32*Math.PI*Math.cos(Math.PI*u))/34,speed);
  }else{
    height=to.y-from.y;
    if(t<52){const u=(t-46)/6; travel=length-24+51*(2*u-u*u);}
    else{
      const a=Math.PI*Math.min(1,(t-52)/6);
      travel=length+27+4*Math.sin(a);
      lateral=-4*sign*Math.cos(a);
      yawOffset=a;
    }
  }
  if(t>=12&&t<46&&line.routes){
    line.navigation.pose(line.routes.shuttle[origin],(t-12)/34,plane);
  }else{
    point.set(from.x+axis.x*sign*travel+side.x*lateral,from.y+height+1.83,
      from.z+axis.z*sign*travel+side.z*lateral);
    plane.rotation.set(pitch,Math.atan2(-sign*axis.x,-sign*axis.z)+yawOffset,0);
  }
  const parked=grounded?-1:t>=58?t-58:t<6?t+10:-1;
  if(flight.baggageDoor)flight.baggageDoor.rotation.z=1.63*easeCrew(parked/1.5)*(1-easeCrew((parked-11.25)/1.7));
  for(const hub of flight.hubs)hub.rotation.z=grounded?0:time*(parked>=0?7:32);
  // The ramp team comes out only after the aircraft has turned and stopped.
  for(const [index,service] of line.fields.services.entries()){
    const {cart,cartWheels,workers,tractor,driver,hands,cargoHoist,sign:station}=service;
    const dwell=grounded?-1:index===1-origin && t>=58?t-58:index===origin && t<6?t+10:-1;
    if(cargoHoist){
      const {hook,rope,sack,block}=cargoHoist;
      const phase=(time%20)/20,cross=(1-Math.cos(phase*2*Math.PI))*.5;
      hook.position.set(24+5.6*cross,7.18,24);
      const drop=2.2+3.15*Math.pow(Math.cos(phase*2*Math.PI),6);
      rope.scaling.y=drop;rope.position.y=-drop/2;block.position.y=-drop;
      sack.position.y=-drop-1.24;sack.isVisible=phase<.5;
    }
    if(hands){
      const minutes=8*60+time;
      hands[0].rotation.z=-minutes*Math.PI/360;hands[1].rotation.z=-minutes*Math.PI/30;
    }
    const ramp=dwell<0?0:Math.max(0,Math.min(1,dwell/3,(16-dwell)/4));
    const z=18+13.2*ramp, x=14.12-3.8*ramp;
    tractor.root.position.set(station*x,0,station*z);
    tractor.root.rotation.y=station>0?0:Math.PI;
    setWheelTravel(tractor,13.2*ramp);
    poseGroundCrew(driver,time);
    cart.position.set(station*x,0,station*(z-2.65));
    cart.rotation.y=tractor.root.rotation.y;
    for(const axle of cartWheels)axle.rotation.x=13.2*ramp/.295;
    const marshal=workers[0];
    marshal.root.position.set(station*11.1,0,station*20.4);
    marshal.root.rotation.y=-station*Math.PI/2;
    const arriving=index===1-origin&&t>=49&&t<58;
    const departing=index===origin&&t>=4&&t<12;
    poseGroundCrew(marshal,time,0,arriving||departing,{signalSide:arriving?1:-1});
    if(service.cases)updateBaggageTeam(service,dwell,time);
  }
  const since=line.lastClock??clock;
  for(let cycle=Math.floor(since/68);cycle<=leg;cycle++){
    const departure=cycle%2;
    for(const [at,who,call,text,clip] of calls){
      const eventTime=cycle*68+at;
      if(since>=eventTime || clock<eventTime)continue;
      const field=channelPorts[at===5?departure:1-departure].airfield;
      if(at===61)line.ledger?.unload(1-departure);
      if(at===5)line.ledger?.load(departure);
      if(clock-eventTime<5)line.onRadio?.(who,call||field,text,clip);
    }
  }
  line.lastClock=clock;
}
