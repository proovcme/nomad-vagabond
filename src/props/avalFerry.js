import {landingWays} from './landingWays.js';
import {roofBoiler} from '../park/boiler.js';
import {mouettePlant} from './mouettePlant.js';
import {ferryDrive} from '../machineMotion.js';
import {dressMouette,fanCage} from './mouette.js';
import {fittings,plaque} from './shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';
import {crossing} from '../avalLine.js';
import {makeSolid} from '../collisions.js?v=mission1';

const blue='#13394b',red='#b63a24',ivory='#ffedbd',teal='#2b797b',steel='#5b7782',gold='#efa129';
const clamp=t=>Math.max(0,Math.min(1,t));
function smooth(t){const u=clamp(t);return u*u*(3-2*u)}

// Both berths use metres, +Z outboard. Deck at y=0. The hull, ramp, baggage
// trucks and passengers stay in the same frame through the whole transfer.
export function avalFerry(channel,east,state){
  const B=BABYLON,V=B.Vector3,scene=east.getScene(),yard=channel.yard.root;
  function pivot(parent,name,x=0,y=0,z=0){
    const p=new B.TransformNode(name,scene);p.parent=parent;p.position.set(x,y,z);return p;
  }
  function board(parent,title,x,y,z,w){
    if(!(scene.getEngine() instanceof B.NullEngine))plaque(scene,parent,title,title,[x,y,z],0,w,.95,blue);
  }
  const mill=pivot(east,'Boulogne · rolling mill',-39,0,57);
  const quay=pivot(yard,'Aval landing',86,0,22);quay.rotation.y=Math.PI/2;
  for(const port of [mill,quay]){
    const f=fittings(scene,port,'Ferry quay');
    const deep=port===mill?23:5.2;
    f.box(0,-.52,-deep/2,20,1.04,deep,steel);
    f.box(0,-.36,0,20,.36,.19,ivory);
    for(const s of [-1,1]){
      f.bar([s*8,-1,0],[s*8,-6,-deep],.33,blue);
      for(let j=0;j<deep;j+=3)f.box(s*9.7,.53,-j, .09,1.12,.09,gold);
      f.box(s*9.7,1.08,-deep/2,.12,.12,deep,gold);
      f.box(s*7,.61,-1,.46,1.22,.46,blue);
      f.box(s*7,1.4,-1,.42,.42,.42,red);
    }
    for(let i=0;i<8;i++)f.box(-5+i*.67,.03,-.35,.34,.04,.48,ivory);
    for(const x of [-5.7,.95])f.box(x,1.7,-1,.18,3.4,.18,teal);
    f.box(-2.37,3.41,-2.16,7.23,.26,3.6,red);
    board(port,port===mill?'PORT-AVAL  →':'BOULOGNE  →',-2.37,2.9,-.64,6.83);
    // Keep a clear passage from the gangway through to the square.
    f.box(-2.51,2.52,-5.7,5.04,.28,4.59,teal);
    for(const s of [-1,1]){
      f.box(-2.51+s*1.98,1.22,-5.7,.58,2.48,4.43,ivory);
      f.box(-2.51+s*1.69,1.32,-5.71,.12,1.27,3.98,blue);
    }
    f.box(-2.51,2.23,-7.83,3.54,.35,.19,ivory);
    if(port===mill)f.box(-2.51,1.09,-7.83,2.92,2.18,.15,blue);
    else{
      // Two steps up to the square and another two to the customs arcade.
      for(let j=0;j<2;j++){
        f.box(-2.51,.045+j*.05,-6.37-j*.42,3.39,.09+j*.10,.43,steel);
        f.box(-5.65-j*.36,.23+j*.08,-11.4,.37,.46+j*.16,3.72,ivory);
      }
    }
    f.box(-2.51,2.24,-3.53,3.42,.45,.16,red);
    if(port===mill){
      f.box(4.65,2.8,-15,9.3,5.6,12,red);
      f.box(4.65,4.52,-8.93,8.5,1.26,.15,blue);
      f.box(4.65,5.81,-15,9.86,.47,12.6,ivory);
      f.box(4,1.67,-8.9,5.93,3.33,.26,blue);
      f.pipe([7,5,-18],[7,14,-18],.72,red);
      f.pipe([7,12,-18],[7,13,-18],.74,ivory);
      board(port,'LAMINOIR',4.65,4.5,-8.81,6.7);
      for(const s of [-1,1])f.box(4+s*2.7,1.16,-7,.45,2.33,1.11,blue);
      for(const y of [.65,1.9])f.pipe([1.25,y,-7],[6.75,y,-7],.52,steel);
      for(let j=0;j<6;j++)f.pipe([1.41,.84,-6+j*.62],[6.6,.84,-6+j*.62],.21,blue);
    }else{
      // Receiving shed at the inner end of the rail, separate from the queue.
      f.box(4,2.19,-9.6,6.1,3.86,5.12,teal);
      f.box(4,4.26,-9.6,6.58,.36,5.62,ivory);
      f.box(4,1.69,-6.98,5.26,2.77,.16,blue);
      board(port,'TÔLES',4,3.55,-6.88,4.3);
      for(const s of [-1,1])f.bar([4+s*1.77,.055,0],[4+s*1.77,.36,-7.12],.06,steel);
    }
    makeSolid(f.finish());
  }
  const boat=pivot(null,'«Чайка»');
  const boiler=roofBoiler(mill,state);
  const rollers=[.65,1.9].map(y=>{
    const axle=pivot(mill,'Laminage',4,y,-7),b=fittings(scene,axle,'Forged end caps');
    for(const side of [-1,1]){
      const x=side*2.99;
      b.pipe([side*2.62,0,0],[x,0,0],.39,blue);
      b.hoop(x,0,0,.76,.081,gold);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        b.oval(x,.28*Math.cos(a),.28*Math.sin(a),.091,.074,.074,ivory);
      }
    }
    b.box(0,.52,0,5.1,.023,.058,ivory);b.finish();return axle;
  });
  const hot=pivot(mill,'Plate on roll table',4,1.26,-7);
  const metal=fittings(scene,hot,'Reclaimed hull plate');
  metal.box(0,0,0,4.76,.115,2.11,steel);metal.box(0,.064,.84,4.7,.014,.1,gold);metal.finish();
  const {plant,instruments,captain,fans,ramp}=fitFerry(boat,pivot);
  let inspection='',drive=ferryDrive(0,false,true,0);
  const load=pivot(boat,'Sheet wagon',4,0,0);
  const bundle=fittings(scene,load,'Stamped plate');
  for(let i=0;i<6;i++)bundle.box(0,.41+.147*i,0,4.72,.12,2.14,steel);
  for(const s of [-1,1]){
    bundle.box(s*1.54,.72,0,.135,.99,2.24,gold);
    for(const j of [-1,1])bundle.pipe([1.77*s,.176,.78*j],[1.77*s,.176,1.06*j],.18,blue);
  }
  bundle.finish();
  const transit=pivot(boat,'Защита Г-2',4,0,0),crate=fittings(scene,transit,'Транспортная кассета');
  crate.box(0,.84,0,1.76,1.68,.37,'#a8754b');
  crate.hoop(0,.84,.21,1.41,.054,gold,'z');
  for(const s of [-1,1]){
    crate.box(.77*s,.85,0,.112,1.71,.51,red);
    crate.box(.64*s,.08,0,.23,.16,1.34,blue);
  }
  crate.finish();
  const roles=['mechanic','traveller','dispatch'];
  const people=roles.map((role,i)=>buildGroundCrew(boat,'Mouette '+i,i,role));
  // Two files pass under the canopy. Keep arrivals in the island frame so
  // the ferry can leave while they are still clearing customs.
  const arrivals=roles.map((role,i)=>buildGroundCrew(yard,'Douane '+i,i,role));
  const paths=[-1,1].map(side=>{
    const lane=side*.45;
    const points=[[91.7,24.5+lane],[78.2,24.5+lane],[71.7,31.7+lane],[62+lane,31.7+lane],[62+lane,35.8]];
    let length=0;
    const legs=points.slice(1).map(([x,z],i)=>{
      const [x0,z0]=points[i],dx=x-x0,dz=z-z0,start=length,len=Math.hypot(dx,dz);
      length+=len;
      return {x0,z0,dx,dz,start,len,yaw:Math.atan2(dx,dz)};
    });
    return {length,legs};
  });
  function promenade(p,age,inbound,near,t){
    const path=paths[+inbound],travel=age*(inbound?1.88:1.36);
    const walking=near&&travel>=0&&travel<=path.length;
    if(p.root.isEnabled()!==walking)p.root.setEnabled(walking);
    if(!walking)return;
    p.seated=false;
    if(p.root.parent!==yard)p.root.parent=yard;
    const d=inbound?travel:path.length-travel;
    const l=path.legs.find(leg=>d<=leg.start+leg.len)||path.legs.at(-1);
    const q=(d-l.start)/l.len,x=l.x0+l.dx*q,z=l.z0+l.dz*q;
    const y=.035+.27*smooth((79.9-x)/1.07)+.48*smooth((z-27.32)/1.12);
    p.root.position.set(x,y,z);
    p.root.rotation.y=l.yaw+(inbound?0:Math.PI);
    poseGroundCrew(p,t,1,false,{travel});
  }
  const berths=[mill,quay],at=berths.map(p=>V.TransformCoordinates(new V(0,0,6.3),p.computeWorldMatrix(true)));
  const lines=berths.map(p=>landingWays(p,0,0,0,6.3,2.66,4.82,3.3));
  const angles=[east.rotation.y,Math.PI/2];
  const courses=at.map((v,i)=>Math.atan2(at[1-i].z-v.z,v.x-at[1-i].x));
  const turn=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
  function update(t,camera){
    boiler.update(t);
    const progress=state.pressTime+(state.pressing?t-Math.floor(t):0);
    hot.setEnabled(!!state.pressTime);
    hot.position.z=-8.2+progress*.21;
    rollers[0].rotation.x=progress*.4;
    rollers[1].rotation.x=-progress*.4;
    const a=state.from,elapsed=t-state.since,u=state.sailing?clamp(elapsed/crossing):0;
    const h=smooth((u-.22)/.56);
    V.LerpToRef(at[a],at[1-a],h,boat.position);
    boat.position.y=u<.5?at[a].y+(295-at[a].y)*smooth(u/.22):at[1-a].y+(295-at[1-a].y)*smooth((1-u)/.22);
    // Clear the pier before turning. Round off both turns before touchdown.
    const out=smooth((u-.06)/.19),into=smooth((u-.75)/.19);
    const first=turn(angles[a],courses[a]),last=turn(courses[a],angles[1-a]);
    const rudder=first*out*(1-out)+last*into*(1-into);
    boat.rotation.y=angles[a]+first*out+last*into;
    boat.rotation.x=-.089*rudder;
    boat.rotation.z=.034*Math.sin(2*Math.PI*h);


    const fast=!state.sailing&&(elapsed<22||state.detained||state.waiting);
    lines[0](fast&&!a);lines[1](fast&&!!a);
    const open=state.sailing?0:smooth(Math.min(elapsed,23-elapsed)/1.8);
    ramp.rotation.x=(1-open)*1.47;
    const near=V.DistanceSquared(camera,boat.position)<95**2;
    const dt=t-(boat.lastSpinTime??t);
    drive=ferryDrive(u,!!state.hold,!state.sailing,fast?0:elapsed);
    plant.update(dt,drive,smooth((open-.32)/.68),near);
    instruments.update(rudder,open,drive.lift);
    const spin=dt*(drive.lift*11+Math.min(3,drive.diesel*12.5));
    boat.lastSpinTime=t;
    for(const [i,p] of fans.entries())p.rotation.y+=spin*(i%2?1:-1);
    transit.setEnabled(!!state.glassHold);
    load.setEnabled(!!state.hold);
    load.position.z=state.sailing?0:a?-15.3*smooth((elapsed-2)/7):-14.5*(1-smooth((elapsed-12)/8));
    load.position.y=clamp((-load.position.z-6.3)/6.7)*(a ? .30 : 1.04);
    const nearby=V.DistanceSquared(camera,at[1])<110**2;
    const docked=state.sailing&&!a?state.since+crossing:state.arrival;
    // Keep each traveller in one frame until they cross the customs door.
    // The nearest seat empties first and fills last, leaving the aisle clear.
    function passenger(p,i,out){
      const x=-5.87+i*1.03,gate=out?-2.05:-2.95;
      const aisle=gate-x,run=13.12+aisle+1.24;
      const boardAt=10.14+i*.82,leaveAt=.25+(2-i)*.32;
      const toShore=state.sailing?0:(elapsed-leaveAt)*1.84;
      if(out&&(state.sailing||toShore>=run)){
        const age=t-state.arrival-leaveAt-run/1.84;
        promenade(p,age,true,nearby&&state.arrival!==null,t);
        return;
      }
      if(!out&&((a&&!state.sailing&&elapsed<boardAt)||(!a&&state.sailing))){
        promenade(p,t-docked+paths[0].length/1.36-boardAt,false,nearby,t);
        return;
      }
      if(p.root.parent!==boat)p.root.parent=boat;
      const travel=out?toShore:(elapsed-boardAt)*1.56;
      const active=near&&(out?state.trips>0:state.sailing||travel>=0);
      if(p.root.isEnabled()!==active)p.root.setEnabled(active);
      if(!active)return;
      const distance=state.sailing?0:Math.max(0,out?travel:run-travel);
      const seated=distance<.28;
      p.seated=seated;
      const dx=clamp((distance-1.24)/aisle)*aisle;
      const z=2.36-Math.min(1.24,distance)-Math.max(0,distance-1.24-aisle);
      p.root.position.set(x+dx,.042-.407*(1-smooth(distance/.44)),z);
      p.root.rotation.y=seated?Math.PI:distance>=1.24&&dx<aisle?(out?1:-1)*Math.PI/2:out?Math.PI:0;
      poseGroundCrew(p,t,seated?0:1,false,{travel:distance,rest:seated});
    }
    arrivals.forEach((p,i)=>passenger(p,i,true));
    people.forEach((p,i)=>passenger(p,i,false));
    captain.root.setEnabled(near&&inspection!=='wheelhouse');
    if(captain.root.isEnabled()){
      const matrix=instruments.helm.computeWorldMatrix(true);
      const grip=z=>V.TransformCoordinates(new V(.02,.19,z),matrix);
      poseGroundCrew(captain,t,0,false,{left:grip(-.296),right:grip(.296),lean:.08});
    }
  }
  return {boat,mill,boiler,quay,at,update,get drive(){return drive},
    inspect(view){inspection=view;plant.panel.setEnabled(view!=='ferryCut')}};

}

// Dispatch piers on the print island and behind the post office, connected
// to the public decks. The courier is idle unless the press has a new issue.
export function newsLaunch(channel,mail){
  const B=BABYLON,V=B.Vector3,scene=channel.yard.root.getScene();
  const anchors=[];
  for(const [root,x,z,dir,depth] of [[channel.tower.root,0,222,0,73],[channel.yard.root,-84,22,-Math.PI/2,4]]){
    const landing=new B.TransformNode('Poste · mail pier',scene);
    landing.parent=root;landing.position.set(x,0,z);landing.rotation.y=dir;
    const f=fittings(scene,landing,'Postal landing');
    f.box(0,-.54,-depth/2,9,1.08,depth,blue);
    for(const s of [-1,1]){
      f.box(s*4.29,1,-depth/2,.095,.104,depth,gold);
      for(let j=0;j<depth;j+=3.8)f.box(s*4.29,.5,-j,.13,1,.13,blue);
      f.bar([s*4,0,0],[s*4,-6,-Math.min(14,depth)],.31,steel);
      f.box(3*s,1.21,-.5,.4,2.42,.4,red);
      f.box(3*s,2.54,-.5,.42,.29,.42,ivory);
    }
    for(let i=0;i<depth-1;i+=3)f.box(0,.01,-i,.21,.03,1.2,ivory);
    makeSolid(f.finish());
    anchors.push(V.TransformCoordinates(new V(0,.62,3.54),landing.computeWorldMatrix(true)));
  }
  const boat=new B.TransformNode('Le Martinet',scene);
  const c=fittings(scene,boat,'Courrier express');
  c.rounded(0,0,0,12.8,1.14,4.1,red);
  c.rounded(0,-.82,0,11.1,.69,3.5,blue);
  c.rounded(0,.43,0,12.92,.17,4.15,ivory);
  c.rounded(-2.6,1.63,0,5.3,2.22,3.1,ivory);
  c.rounded(-2.6,2.18,0,5.38,.83,3.2,blue);
  c.rounded(-2.6,2.78,0,5.62,.21,3.43,red);
  c.pipe([0,.56,0],[0,4.83,0],.07,gold);
  c.cloth([0,4.81,0],[2.43,4.53,.1],1.22,red);
  if(!(scene.getEngine() instanceof B.NullEngine))plaque(scene,boat,'Postal flag','POSTE',[-2.6,1.14,1.58],0,3.38,.87,blue);
  const rotors=[];
  for(const s of [-1,1]){
    c.bar([5*s,-.38,0],[s*8.81,-.38,0],.22,gold);
    c.hoop(s*8.81,-.38,0,4.79,.16,blue,'y');
    const axle=new B.TransformNode('Courier fan',scene);axle.parent=boat;axle.position.set(s*8.81,-.38,0);
    const blades=fittings(scene,axle,'Postal lift');
    for(let i=0;i<3;i++)blades.box(0,0,0,4.48,.14,.29,ivory,i*Math.PI/3);
    blades.finish();rotors.push(axle);
  }
  c.finish();
  const gate=new B.TransformNode('Postal gangway',scene);
  gate.parent=boat;gate.position.set(2,.54,-2);
  const ramp=fittings(scene,gate,'Postal ladder');
  ramp.box(0,0,-1.08,1.57,.14,2.16,blue);
  for(let i=1;i<7;i++)ramp.box(0,.08,-i*.29,1.46,.048,.075,ivory);
  ramp.finish();
  const papers=fittings(scene,boat,'Bundled newsprint');
  for(const x of [1.32,2.85,4.38])for(const z of [-.61,.61]){
    papers.box(x,1.07,z,1.31,1,1.14,ivory);
    papers.box(x,1.07,z,.14,1.04,1.16,red);
    papers.box(x,1.07,z,1.33,1.06,.08,blue);
  }
  const cargo=papers.finish();
  const wake={rotors:rotors.map((axle,i)=>({local:axle.position,r:2.24,side:i?1:-1})),power:0};
  function update(t){
    const age=mail.start===null?0:t-mail.start;
    const u=clamp(Math.min(age,88-age)/36),h=smooth((u-.24)/.52);
    V.LerpToRef(anchors[0],anchors[1],h,boat.position);
    boat.position.y=u<.5?anchors[0].y+(318-anchors[0].y)*smooth(u/.24):anchors[1].y+(318-anchors[1].y)*smooth((1-u)/.24);
    boat.rotation.y=-h*Math.PI/2;
    const up=age<36?smooth(age/2)*smooth((36-age)/2):smooth((age-50)/2)*smooth((88-age)/2);
    wake.power=up;
    gate.rotation.x=-.57+up*2.13;
    const spin=age>0&&age<88?9:.24;
    rotors[0].rotation.y=t*spin;rotors[1].rotation.y=-t*spin;
    if(cargo.isEnabled()!==mail.carrying)cargo.setEnabled(mail.carrying);
  }
  return {boat,anchors,wake,update};
}

// Exercise craft and scheduled service share a single layout and moving gear.
export function fitFerry(boat,pivot){
  const scene=boat.getScene();
  const deck=fittings(scene,boat,'Ferry · passenger saloon');
  const plant=mouettePlant(boat,deck,pivot);

  const instruments=dressMouette(boat,deck,pivot);
  deck.box(-5,4.95,1,4,.34,3.6,ivory);
  deck.pipe([-.84,2,1.38],[-.84,5.4,1.38],.74,red);
  deck.pipe([-.84,4.41,1.38],[-.84,4.95,1.38],.75,ivory);
  const captain=buildGroundCrew(boat,'Mouette skipper',3,'dispatch');
  captain.root.position.set(-5.447,3.07,1);captain.root.rotation.y=-Math.PI/2;
  const fans=[];
  for(const x of [-7,7])for(const z of [-1,1]){
    const h=pivot(boat,'Lift',x,-.65,z*4.52),r=fittings(scene,h,'Ferry · vanes');
    deck.bar([x,-.88,2*z],[x,-.29,4.52*z],.115,blue);
    deck.hoop(x,-.65,z*4.52,2.63,.18,gold,'y');
    fanCage(deck,r,x,z*4.52);
    r.finish();fans.push(h);
  }
  deck.finish();
  const ramp=pivot(boat,'Gangway',0,0,-3.3),gang=fittings(scene,ramp,'Gangway deck');
  for(const [x,w] of [[-2.5,2.3],[4,5.2]]){
    gang.box(x,-.04,-1.51,w,.1,3.08,blue);
    for(const s of [-1,1])gang.box(x+s*(w/2-.09),.02,-1.51,.18,.06,3.07,gold);
  }
  gang.finish();
  return {plant,instruments,captain,fans,ramp};
}
