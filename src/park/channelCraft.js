import {landingWays} from '../props/landingWays.js';
import {routes} from '../flight17/routes.js';
import {courierTraffic} from './courierTraffic.js';
import {cloudTop} from './cloudDeck.js';
import {wingMist} from './vapour.js';
import {craft} from './serviceFleet.js';
import {planes,builders} from './aviation.js';
import {serviceCraft} from '../props/serviceCraft.js';
import {buildScout} from '../props/scoutCruiser.js';

export {airNames,seaNames} from './aviation.js';

// All gallery links point at vehicles on the Channel clock. Reuse the
// existing escort group, harbour traffic and ocean liner on their routes.
export function channelCraft(world){
  const scene=world.scene,line=world.airLine,yard=world.channel.yard.root;
  const B=BABYLON,V=B.Vector3,views={},ships={},air={},notes={};
  const origin=yard.getAbsolutePosition().clone();
  const owned=[];
  function own(root){
    root.metadata={...root.metadata,independentVisibility:true};
    owned.push(root);return root;
  }
  const escort=line.carrierGroup.ships;
  views.torpedo_boat=[escort[1],[0,5,0],[32,19,63]];
  views.destroyer=[escort[2],[0,7,0],[45,35,102]];
  views.tug=[line.harbourShips[1],[0,4,0],[13,10,26]];
  views.grain_tender=[world.channel.traffic.life.vessels[0].boat,[0,1.4,0],[7,4.7,14]];
  const scout=own(buildScout(scene));
  views.scout=[scout,[0,8,0],[103,49,164]];
  Object.assign(notes,{torpedo_boat:'Ближнее охранение «Чайки»',destroyer:'Головной дозор эскадры',tug:'Маневровая служба порта',
    grain_tender:'«Крот» · снабжение драги',scout:'Дальний дозор · приём бортового самолёта'});
  // Circular patrol lanes separated in altitude, with bank from centripetal
  // acceleration. Positive travel follows local -X, +Y is the world vertical.
  function orbit(root,radius,height,phase,bank=0){
    root.position.set(origin.x-radius*Math.sin(phase),origin.y+height,origin.z-radius*Math.cos(phase));
    root.rotation.y=phase;root.rotation.x=-bank;
  }
  const lanes={surcouf:[315,38],tanker:[264,91],airship:[362,152],submarine:[396,16]};
  for(const [id,v] of Object.entries(craft)){
    const model=ships[id]=serviceCraft(scene,id);
    if(id==='surcouf')model.run.order='dive';
    if(id==='submarine')model.run.level=.62;
    views[id]=[own(model.root),[0,v.centre,0],[v.length*.36,v.centre+v.length*.22,v.length*.84]];
  }
  const speed={g38:34,stipa:23,zveno:39,akron:18,float:59,sprint:61,gyro:21,bugatti:66,avion:34,queen:26,burnelli:43,comet:64,swordfish:34,skua:51,ca60:36,nemeth:24,flea:19};
  for(const [i,v] of planes.entries()){
    const root=own(new B.TransformNode('Route · '+v.name,scene));
    root.metadata.radius=Math.max(24,v.length+v.span*.55);
    // The flight version of Do X omits its interior. Fit the full assembly
    // in the same frame only when that ship is opened for inspection.
    const dox=v.id==='dox';
    if(dox){
      root.parent=line.experimental.flyingBoat.root;
      root.rotation.y=-Math.PI/2;root.position.set(0,-3,-20.025);
    }
    const model=builders[v.id](scene);
    if(v.id==='akron')root.metadata.radius=265;
    model.root.parent=root;
    model.root.setEnabled(!dox);
    const l=Math.max(v.length,v.span*.9),x=v.length/2,y=v.height*.5;
    const eye=[x+l*.71,y+l*.49,-l*1.22];
    air[v.id]={model,root,eye,v,i,r:470+i*69,speed:speed[v.id]};
    views[v.id]=[root,[x,y,0],eye];
    notes[v.id]=v.place;
  }
  const courier=courierTraffic(world,air,own);
  const ops=routes(world,air,own,views,ships,courier,scout);
  let opened='';
  function cut(id){
    if(opened&&air[opened]){
      const {model,eye}=air[opened];model.cut(false);views[opened][2]=eye;
      if(opened==='dox'){
        model.root.setEnabled(false);
        for(const n of line.experimental.flyingBoat.root.getChildren())if(n!==air.dox.root)n.setEnabled(true);
      }
    }
    opened=id;
    if(id&&air[id]){
      const {model,v}=air[id];
      if(id==='dox'){
        for(const n of line.experimental.flyingBoat.root.getChildren())if(n!==air.dox.root)n.setEnabled(false);
        model.root.setEnabled(true);
      }
      model.cut(true);
      views[id][2]=[v.length/2,v.height*.53,-v.length*(id==='c30'?1.1:.89)];
    }
  }
  const {life}=world.channel.traffic,run=life.bunker;
  const quay=(root,x,z,yaw)=>({
    point:B.Vector3.TransformCoordinates(new B.Vector3(x,-2.36,z),root.computeWorldMatrix(true)),
    yaw:root.rotation.y+yaw
  });
  const lines=[landingWays(world.channel.industry.rig.group,0,16,0,13.9,5.76,19,6,1.02),
    landingWays(line.quays[1].root,-55.9,112,-Math.PI/2,7.1,5.76,19,6,1.02)];
  const ends=[quay(world.channel.industry.rig.group,0,29.9,0),quay(line.quays[1].root,-63,112,-Math.PI/2)];
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const turn=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*smooth(u);
  // The civil watch uses the same berths as the tanker pilot.
  run.berths=ends.map(e=>e.point);
  function bunker(m){
    const i=Number(run.end==='boulogne'),a=ends[i],b=ends[1-i];
    const u=run.underway?Math.min(1,(world.simTime-life.origin-run.departed)/run.crossing):0;
    const rise=smooth(Math.min(u,1-u)/.21);
    const yaw=Math.atan2(b.point.z-a.point.z,a.point.x-b.point.x);
    B.Vector3.LerpToRef(a.point,b.point,smooth((u-.21)/.58),m.root.position);
    m.root.position.y+=(176-m.root.position.y)*rise;
    m.root.rotation.y=u<.5?turn(a.yaw,yaw,(u-.09)/.14):turn(b.yaw,yaw,(1-u-.09)/.14);
    lines[0](!run.underway&&!i);lines[1](!run.underway&&!!i);
    m.run.volume=run.volume;
    return rise;
  }
  const wind={};
  // Bank into the transverse component. Filmed craft stay in their
  // assigned corridors, even in time lapse. Mooring suppresses roll.
  function buffet(root,gain){
    const w=world.air.sample(root.position,world.simTime,wind);
    const drift=w.x*Math.sin(root.rotation.y)+w.z*Math.cos(root.rotation.y);
    root.rotation.x+=gain*w.storm*(drift*.005+w.y*.015);
    root.rotation.z+=gain*w.storm*w.y*.008;
    root.position.y+=gain*w.storm*(1.9*Math.sin(time*1.14+root.position.x*.012)+w.y*.15);
  }
  let time=0;
  function frame(dt,selected){
    time+=dt;
    orbit(scout,682,209,time*.023+3.1);
    world.railAirspace?.route(scout,88,26,1,3);
    scout.hoist(.5-.5*Math.cos(time*.24),.83*Math.sin(time*.12));
    let i=0;
    for(const [id,m] of Object.entries(ships)){
      const [r,h]=lanes[id];
      m.run.moored=id==='tanker'&&!run.underway;
      m.run.advance(dt);
      const phase=m.run.angle/r+i++*1.65;
      if(id==='tanker'&&run.disabled){
        lines[0](false);lines[1](false);
        for(const w of m.root.emergencyFans)w.turn.rotation.x+=dt*5*w.dir*(w.shaft?.rpm??1);
        m.run.volume=run.volume;m.render(m.run);continue;
      }
      orbit(m.root,r,h-m.run.depth,phase);
      const rise=id==='tanker'?bunker(m):1;
      m.root.rotation.z=m.run.pitch*rise;
      buffet(m.root,rise*(id==='airship'?.57:.29));
      if(id==='airship')world.railAirspace?.guide(m.root.position,m.root.rotation.y,id);
      if(id==='surcouf'||id==='submarine'){
        const top=cloudTop(m.root.position,world.simTime,scene.metadata.graphicsQuality==='low');
        m.root.position.y=top+5.5-m.run.depth;
        m.top=top;
      }
      world.railAirspace?.route(m.root,craft[id].length*.53,18,rise,2,id==='surcouf'||id==='submarine');
      m.render(m.run);
    }
    courier.frame(dt);ops.frame(dt,selected);
    for(const [id,a] of Object.entries(air)){
      if(a.state||courier.isCourier(id))continue;
      if(id!=='dox'){
        a.root.rotation.z=0;
        orbit(a.root,a.r,255+a.i*39,time*a.speed/a.r+a.i*1.38,id==='akron'?0:Math.atan(a.speed*a.speed/(9.81*a.r)));
        buffet(a.root,id==='akron'?.38:.93);
        if(id==='akron')world.railAirspace?.guide(a.root.position,a.root.rotation.y,id);
        world.railAirspace?.route(a.root,Math.max(a.v.span*.55,a.v.length),Math.max(6,a.v.height),1,id==='akron'?3:1);
      }
      const eye=scene.activeCamera?.position;
      const nearby=!eye||V.DistanceSquared(eye,a.root.position)<650**2;
      if(a.model.root.isEnabled()&&(id===selected||nearby)){
        if(a.model.action&&id!==selected&&id!=='zveno')a.model.action.open=(time%85)>56;
        a.model.tick(time);
      }
    }
  }
  const sectors=owned.map(node=>[node,node.metadata.radius||130]);
  const vapour=scene.metadata.cloudWakes===false?null:wingMist(world,air);
  frame(0,'');
  return {mist(){
    vapour?.update(time,!!opened);
    for(const boat of [ships.surcouf,ships.submarine]){
      const camera=scene.activeCamera.position;
      const hidden=!boat.interior.isEnabled(false)&&boat.run.depth>=(boat===ships.surcouf?27:19)&&camera.y>boat.top+6;
      if(boat.root.isEnabled()===hidden)boat.root.setEnabled(!hidden);
    }
  },sectors,views,notes,air,ships,frame,cut,courier,ops,get open(){return opened},
    dispose(){vapour?.dispose();cut('');for(const root of owned)root.dispose()}};
}
