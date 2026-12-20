import {reducer} from './reducer.js';
import {fittings,plaque} from '../props/shipInteriors.js';
import {fitFerry} from '../props/avalFerry.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {launch} from '../rescue/scenery.js';
import {gantry,part} from '../shore/machines.js';
import {loadFlight} from '../props/fleetFittings.js';
import {cockpitCrew} from '../channelPatrol.js';

const iron='#163947',red='#b63720',gold='#ecaa33',cream='#ffebba',steel='#648493',teal='#207d79';

function cable(root,name,radius,color){
  const B=BABYLON,scene=root.getScene(),path=Array.from({length:25},()=>new B.Vector3());
  let mesh;
  return (visible,point)=>{
    if(!visible){if(mesh)mesh.setEnabled(false);return}
    path.forEach((v,i)=>point(v,i/24));
    if(mesh){
      mesh.setEnabled(true);
      B.MeshBuilder.CreateTube(name,{path,instance:mesh},scene);
    }else{
      mesh=B.MeshBuilder.CreateTube(name,{path,radius,tessellation:7,updatable:true},scene);
      mesh.parent=root;mesh.isPickable=false;
      mesh.material=new B.StandardMaterial(name,scene);
      mesh.material.diffuseColor=B.Color3.FromHexString(color);
    }
  };
}
function jetty(root,x,z,w,title){
  const scene=root.getScene(),d=fittings(scene,root,'Service berth');
  d.box(x,-.62,z,w,1.22,5,teal);
  d.box(x,-.028,z,w,.16,5.1,steel);
  for(const s of [-1,1]){
    d.pipe([x+s*w*.41,0,z],[x+s*w*.41,4.7,z],.13,red);
    d.box(x+s*w*.41,4.87,z,.43,.45,.43,gold);
    d.bar([x+s*w*.43,-1,z-2.31],[x+s*w*.43,-5.2,z+2.35],.22,iron);
  }
  d.box(x,3.8,z,w*.85,1.31,.17,iron);
  for(let i=-5;i<=5;i++){
    d.box(x+i*w/12,.069,z-2.18,w/23,.033,.46,gold,.3);
    d.hoop(x+i*w/12,-.56,z-2.57,.82,.16,iron,'z');
  }
  d.finish();
  plaque(scene,root,title,title,[x,3.8,z-.112],Math.PI,6.48,1.03,iron);
}
function towModel(yard){
  const root=part(yard,'Repair lane',12,0,-58.2),scene=root.getScene();
  const tug=launch(scene,root,true),boat=launch(scene,root,false);
  const gearbox=reducer(tug,5.98,1.76,.81,.41);
  const rope=cable(root,'Пеньковый буксир',.072,'#db924a');
  const mechanic=buildGroundCrew(boat,'Мадлен · приём конца',2,'mechanic');
  mechanic.root.position.set(-5.41,1.27,.23);mechanic.root.rotation.y=-Math.PI*.5;
  jetty(root,-15,6.28,24,'ATELIER    •    04');
  const clamp=part(root,'Repair clamps',-15,0,0),b=fittings(scene,clamp,'Cradle jaws');
  for(const x of [-4,0,4]){
    b.box(x,-2.36,.96,.29,.34,6.12,gold);
    b.box(x,-1.47,3.73,.29,2.1,.42,red);
    b.bar([x,-2.29,-1.64],[x,-1.45,-1.14],.2,iron);
  }
  b.finish();
  return {root,views:{first:tug,tow:tug,towCut:tug,roller:tug,bow:boat,bay:root},
    render(a,dt,spot){
      gearbox.cut(spot==='towCut');gearbox.turn(-a.paid/.326);
      tug.position.x=-a.x;boat.position.x=-a.target;
      boat.position.y=-.11*Math.sin(a.time);
      tug.winch.rotation.z=-a.paid/.326;
      poseGroundCrew(mechanic,a.time,0,false,{lookDown:.17});
      const length=Math.max(0,a.line-a.gap);
      const dip=Math.sqrt(length*(a.gap+length)*.34)+.08;
      rope(a.attached,(v,t)=>v.set(7.33-a.x+t*a.gap,2.031+t*(boat.position.y-.091)-4*t*(1-t)*dip,0));
      clamp.position.y=a.done?0:-2.2;
      clamp.position.x=a.done?-a.target:-15;
    }};
}
function singleModel(yard){
  const root=part(yard,'Engine trial',54,0,-66),boat=part(root,'Mouette · essai');
  const {plant,instruments,captain,fans,ramp}=fitFerry(boat,part);
  jetty(root,-103,11.8,24,'PORT-AVAL');
  const d=fittings(root.getScene(),root,'Fairway beacons');
  d.box(-103,-1.36,14.18,19,2.46,1.7,teal);
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=-19*i,z=15*s;
    d.oval(x,-2,z,1.82,1.62,1.82,s<0?teal:red);
    d.pipe([x,-1.33,z],[x,1.36,z],.079,iron);
    d.oval(x,1.5,z,.46,.74,.46,gold);
    d.hoop(x,-1.8,z,1.8,.19,cream,'y');
  }
  d.finish();
  return {root,views:{run:boat,singleCut:boat,motors:boat,pilot:boat,course:root},
    render(a,dt,spot){
      boat.position.set(-a.x,0,-a.z);boat.rotation.y=-a.yaw;boat.rotation.x=-a.rate*.3;
      plant.panel.setEnabled(spot!=='singleCut');
      captain.root.setEnabled(spot!=='pilot');
      const m=instruments.helm.computeWorldMatrix(true),V=BABYLON.Vector3;
      const grip=z=>V.TransformCoordinates(new V(.02,.19,z),m);
      poseGroundCrew(captain,a.time,0,false,{left:grip(-.296),right:grip(.296),lean:.08});
      ramp.rotation.x=1.47;
      const rpm=360+300*a.thrust;
      plant.update(dt,{rpm,disabled:0,thrust:a.thrust,vane:a.trim*.107},0,true);
      instruments.update(a.trim/5,0,.79);
      fans.forEach((p,i)=>p.rotation.y=a.time*(i%2?12:-12));
    }};
}
function craneModel(yard){
  const root=part(yard,'Assembly line',-65,0,-5.7),scene=root.getScene();
  const bridge=gantry(root,true);
  const gearbox=reducer(bridge.car,0,3.61,.71,.29);
  const worker=buildGroundCrew(root,'Стропальщик',1,'marshal');
  worker.root.position.set(-3.06,0,1.55);worker.root.rotation.y=2.58;
  const d=fittings(scene,root,'Assembly stand');
  for(const x of [-3.02,3.02])for(const z of [-1.34,1.34])d.box(x,.01,z,1.17,.019,.1,gold);
  d.box(0,4.04,0,7.44,.093,.88,steel);
  d.finish();
  const seated=part(root,'Обшивка № 4'),f=fittings(scene,seated,'Fixed plating');
  f.box(0,.781,0,1.26,.082,1.1,steel);
  for(const s of [-1,1])f.box(s*.48,.86,0,.068,.106,1.07,iron);
  f.finish();
  return {root,views:{first:root,stand:root,craneCut:bridge.car,rigging:root,seat:root},render(a,dt,spot){
    bridge.render(a.hoist,a.hooked,a.done);
    gearbox.cut(spot==='craneCut');gearbox.turn(bridge.drum.rotation.z);
    seated.position.x=a.hoist.loadX;seated.setEnabled(a.done);
    poseGroundCrew(worker,a.time,0,a.hooked&&!a.done);
  }};
}

function postModel(carrier){
  const scene=carrier.getScene(),root=part(carrier,'Postal circuit',0,18.55,0);
  const airframe=part(root,'Courrier'),bay={root:airframe,props:[],section:true};
  // A flying child leaves the carrier's culling sphere on the downwind leg.
  airframe.metadata={independentVisibility:true};
  const delivery=part(root,'Пост выдачи');
  const crew=cockpitCrew(scene);
  airframe.scaling.setAll(.71);
  // Only the training aircraft receives a clipping plane. The instances
  // on the rest of the carrier use their original shared materials.
  const surfaces=[],cut=new BABYLON.Plane(1,0,0,0);
  loadFlight(root,[bay]).then(ready=>{
    if(!ready||root.isDisposed())return;
    const copies=new Map();
    for(const mesh of bay.imported||[]){
      const mat=mesh.material;
      if(!mat)continue;
      if(!copies.has(mat)){
        const local=mat.clone('Postal section '+mat.name);
        local.backFaceCulling=false;local.twoSidedLighting=true;
        copies.set(mat,local);surfaces.push(local);
      }
      mesh.material=copies.get(mat);
    }
    root.onDisposeObservable.addOnce(()=>surfaces.forEach(m=>m.dispose()));
  });
  const section=part(airframe,'Postal biplane section'),f=batchLinen(section);
  function batchLinen(parent){
    const d=fittings(scene,parent,'Longerons, seats and radial engine');
    for(const z of [-.82,.16,1.2]){
      const floor=1.71+.06*z;
      d.box(0,floor,z,.72,.082,.89,steel);
      d.box(0,2.13,z,.44,.51,.36,iron);
      d.box(0,2.3,z,.5,.13,.47,'#86482b');
      d.box(0,2.4,z+.24,.49,.5,.072,'#965331');
      for(const s of [-1,1]){
        d.bar([s*.12,2.34,z],[s*.12,2.27,z-.29],.084,iron);
        d.bar([s*.12,2.27,z-.29],[s*.12,1.85,z-.38],.073,iron);
        d.box(s*.12,1.81,z-.42,.15,.13,.26,'#362825');
      }
    }
    const rings=[[-3,1.32,2.68],[-2.2,1.27,2.73],[-1.28,1.33,2.62],[-.34,1.43,2.51],[.68,1.51,2.45],[1.68,1.59,2.41],[2.65,1.78,2.42],[3.6,1.93,2.39],[4.54,2.12,2.32]];
    for(let i=1;i<rings.length;i++){
      const [a,b,c]=rings[i-1],[z,h,y]=rings[i];
      d.bar([.03,h,z],[.03,y,z],.031,gold);
      d.bar([.03,b,a],[.03,h,z],.031,gold);
      d.bar([.03,c,a],[.03,y,z],.031,gold);
      if(z>2||z< -1.27)d.bar([0,c,a],[0,h,z],.024,cream);
    }
    d.pipe([0,2,-3.81],[0,2,-2.91],.24,steel);
    for(let i=0;i<9;i++){
      const p=r=>[r*Math.cos(i*2*Math.PI/9),2+r*Math.sin(i*2*Math.PI/9),-3.32];
      d.pipe(p(.24),p(.67),.133,iron);d.pipe(p(.58),p(.65),.15,gold);
    }
    d.box(0,2.01,-2.15,.84,.72,1.05,red);
    for(const z of [-2.46,-1.84])d.box(0,2,z,.86,.75,.084,steel);
    return d;
  }
  f.finish();
  // The arrestor bears on a pair of triangulated frames, ahead of the
  // tailwheel. The deployed tip reaches the wire at deck level.
  const bearer=fittings(scene,airframe,'Tail hook brackets');
  for(const sign of [-1,1]){
    bearer.bar([sign*.27,2.08,1.94],[sign*.12,1.37,2.41],.055,iron);
    bearer.bar([sign*.19,2.16,2.95],[sign*.12,1.37,2.41],.05,steel);
    bearer.bar([sign*.19,2.01,1.08],[sign*.19,1.36,1.71],.054,iron);
  }
  bearer.pipe([-.197,1.37,2.41],[.197,1.37,2.41],.112,gold);
  bearer.box(0,1.34,1.4,.74,.074,.79,iron);
  bearer.finish();
  const hook=part(airframe,'Tail hook',0,1.37,2.41),h=fittings(scene,hook,'Landing hook');
  h.pipe([0,0,0],[0,0,2.28],.067,iron);
  h.bar([0,0,2.28],[0,.18,2.38],.08,red);h.finish();
  const runner=buildGroundCrew(root,'Вахтенный почты',0,'porter');
  const satchel=part(root,'Дипломатическая почта'),s=fittings(scene,satchel,'Sac postal');
  s.rounded(0,0,0,.71,.46,.32,red);
  s.box(0,0,0,.123,.477,.34,cream);
  s.hoop(0,.24,0,.24,.046,iron,'z');s.finish();
  const wires=[51,63,75,87].map(x=>({x,draw:cable(root,'Финишёр '+x,.042,iron)}));
  return {root,views:{first:airframe,tail:airframe,postCut:airframe,wing:airframe,trap:root,parcel:delivery},
    render(a,dt,spot){
      const flying=a.phase==='turn';
      const bank=flying?-.55*Math.min(1,Math.abs(Math.sin(a.yaw))*4):0;
      airframe.position.set(a.x,a.y,a.z);
      airframe.rotation.set(a.phase==='climb'?.17:a.phase==='final'?-.055:0,Math.PI/2+a.yaw,bank);
      section.setEnabled(spot==='postCut');
      if(spot==='postCut'){
        const m=airframe.computeWorldMatrix(true),V=BABYLON.Vector3;
        V.TransformNormalToRef(BABYLON.Axis.X,m,cut.normal);
        cut.normal.normalize();
        cut.d=-V.Dot(cut.normal,airframe.getAbsolutePosition())-.055;
      }
      for(const mat of surfaces)mat.clipPlane=spot==='postCut'?cut:null;
      for(const p of bay.props)p.rotation.z=a.time*31;
      hook.rotation.x=a.hook?.59:.02;
      crew(bay,a.time,4,true);
      const caught=a.wire!==undefined,receive=['park','deliver'].includes(a.phase);
      for(const wire of wires){
        const x=wire.x;
        const dragged=caught&&a.wire===x&&!receive?Math.min(0,a.x+3-x):0;
        if(wire.last===dragged)continue;
        wire.last=dragged;
        wire.draw(true,(v,u)=>v.set(x+dragged*(1-Math.abs(2*u-1)),.092,-10.7+16*u));
      }
      const x=receive?a.x+1:24,side=-5.32;
      delivery.position.set(x,0,side);
      runner.root.position.set(x,0,receive?side:-10.82);
      runner.root.rotation.y=0;
      const t=a.bag;
      if(receive){
        satchel.parent=root;
        satchel.position.set(x,1.23+.28*Math.sin(t*Math.PI)-.40*t,a.z-2.26*t);
      }else{
        satchel.parent=airframe;satchel.position.set(0,1.73,1.41);
      }
      const grip=z=>BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(z,.23,0),satchel.computeWorldMatrix(true));
      poseGroundCrew(runner,a.time,0,false,t>.76?{lean:.16,left:grip(-.12),right:grip(.12)}:{});

    }};
}

export function buildModel(id,world){
  const yard=world.channel.yard.root;
  if(id==='post')return postModel(world.channel.traffic.patrol.carrier);
  return ({tow:towModel,single:singleModel,crane:craneModel})[id](yard);
}
