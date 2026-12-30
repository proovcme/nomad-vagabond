import {buildPursuitDestroyer} from './pursuitDestroyer.js';
import {AtlanticLine,convoyPose,ease,pierStops,escortPosition} from '../atlanticLine.js';
import {fittings,plaque} from './shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';
import {buildGrainTender} from './harbourShips.js';

const iron='#173646',cream='#ffedbf',teal='#2a6972',gold='#e89c29',red='#bd4632',
  glass='#284d60',timber='#b2723d',concrete='#ad9980';
function node(parent,name,x=0,y=0,z=0){
  const n=new BABYLON.TransformNode(name,parent.getScene());
  n.parent=parent;n.position.set(x,y,z);return n;
}
function enable(root,on){if(root.isEnabled()!==on)root.setEnabled(on)}

function wharf(root){
  const scene=root.getScene(),k=fittings(scene,root,'Atlantic pier');
  // The covered customs shed joins the road on the landward side of
  // West Pier. Leave the shift boat's gate and its approach clear.
  k.box(-27,-.55,-50,5,1.1,44,concrete);
  k.box(-38,-.6,-161,30,1.2,186,concrete);
  k.box(-38,-1.7,-161,30.5,1.36,186,teal);
  for(let z=-73;z>-254;z-=12){
    k.bar([-26,-2,z],[-36,-10,z],.41,iron);
    k.bar([-36,-10,z],[-52,-2,z],.41,iron);
    k.bar([-36,-10,z],[-36,-10,Math.max(-253,z-12)],.42,iron);
    k.box(-53,-1.7,z,.64,4,1.46,iron);
    k.box(-51.5,.4,z,.75,.83,.75,iron);
    k.box(-51.5,.82,z,1.21,.16,1.21,gold);
    k.box(-27,.025,z,.18,.04,5,cream);
    k.box(-50,.025,z,.18,.04,8,cream);
  }
  for(const z of pierStops){
    k.box(-34,3,z,8,6,58,teal);
    k.box(-34,6.14,z,9.3,.39,59.6,cream);
    for(let i=-2;i<=2;i++){
      k.box(-38.1,2.1,z+11*i,.25,4.2,8.35,iron);
      for(let j=0;j<7;j++)k.box(-38.26,.3+.57*j,z+11*i,.14,.515,8.12,timber);
      k.box(-38.17,5.1,z+11*i,.16,1.16,9.65,glass);
      for(let j=-3;j<=3;j++)k.box(-38.29,5.1,z+11*i+1.48*j,.09,1.17,.085,cream);
      k.box(-39.25,4.36,z+11*i,3,.18,9.63,red);
    }
    for(const a of [-1,1]){
      const end=z+a*32;
      for(let j=0;j<3;j++){
        k.box(-39,.7+j*1.35,end,2.53,1.28,3.8,timber);
        k.box(-39.1,.7+j*1.35,end,2.57,.14,3.86,cream);
      }
    }
    plaque(scene,root,'Bonded store','DOVER  •  '+(z===pierStops[0]?'I':'II'),[-38.43,5.18,z],-Math.PI/2,7.56,1.23);
  }
  // Passenger launch landing and a continuous rail to the old quay.
  k.box(-56.6,-.22,-72,7.2,.44,3.8,teal);
  for(const z of [-73.6,-70.4])k.box(-59.8,-.4,z,.34,1.8,.34,gold);
  k.box(-39,-.27,-68,12,.54,3,teal);
  for(const x of [-29.36,-24.64]){
    k.pipe([x,1,-35],[x,1,-68],.066,gold);
    for(let z=-35;z>=-68;z-=3)k.pipe([x,0,z],[x,1,z],.05,iron);
  }
  for(const x of [-51,-24]){
    for(const z of [-71,-251]){
      k.pipe([x,0,z],[x,9,z],.138,iron);
      k.oval(x,9.14,z,.77,.94,.77,gold);
    }
  }
  k.finish();
}

function handcart(base){
  const scene=base.getScene(),cart=node(base,'Warehouse trolley');
  const k=fittings(scene,cart,'Iron cart');
  k.box(0,.29,0,2.88,.18,2.96,teal);
  for(const a of [-1,1]){
    k.pipe([.84*a,.38,-1.34],[.84*a,1.08,-1.64],.045,iron);
    for(const z of [-1,1])k.pipe([a*1.14,.18,z],[a*1.3,.18,z],.18,iron);
  }
  k.pipe([-.84,1.08,-1.64],[.84,1.08,-1.64],.055,gold);k.finish();
  const freight=node(cart,'Bonded freight',0,.4,0),b=fittings(scene,freight,'Cases');
  for(const x of [-.61,.61])for(const z of [-.62,.62]){
    b.box(x,.61,z,1.17,1.2,1.21,timber);
    b.box(x,.56,z,1.2,.12,1.25,cream);
  }
  b.finish();
  const worker=buildGroundCrew(cart,'Pier porter',1,'porter');
  worker.root.position.set(0,0,-2.14);
  const a=new BABYLON.Vector3(),c=new BABYLON.Vector3();
  return (v,p,t,near)=>{
    // Cases land on this trolley. Cross to the bonded store next door,
    // exchange at the sliding door and roll back under the jib.
    const u=ease((p-156)/3)-ease((p-159)/3);
    cart.position.set(6,0,u*6.8);
    enable(freight,p>=156&&p<159&&v.landed>0||p>=159&&p<162&&v.outgoing>0);
    enable(worker.root,near);
    if(!near)return;
    const m=cart.computeWorldMatrix(true);
    BABYLON.Vector3.TransformCoordinatesFromFloatsToRef(-.21,1.08,-1.64,m,a);
    BABYLON.Vector3.TransformCoordinatesFromFloatsToRef(.21,1.08,-1.64,m,c);
    poseGroundCrew(worker,t,u>0&&u<1?1:0,false,{left:a,right:c,travel:6.8*u,lean:.12});
  };
}

function mailBoat(root,materials){
  const boat=buildGrainTender(root.getScene(),materials);
  boat.parent=root;boat.name='Atlantic packet';
  const bag=node(boat,'Ocean mail'),k=fittings(root.getScene(),bag,'Sealed sacks');
  for(const x of [-1.4,-.54,.32,1.18]){
    k.oval(x,1.89,-.53,.81,1.16,.83,cream);
    k.oval(x,1.88,-.53,.84,.41,.88,red);
    k.pipe([x,2.37,-.53],[x,2.52,-.53],.16,timber);
  }
  k.finish();
  const cabin=fittings(root.getScene(),boat,'Postal colours');
  cabin.box(-4.1,1.75,0,1.47,.65,1.56,red);
  cabin.box(-4.1,2.09,0,1.6,.12,1.69,cream);
  cabin.finish();
  function pose(p,out){
    const yaw=convoyPose(p,0,out);
    out.x-=Math.sin(yaw)*42+Math.cos(yaw)*34;
    out.z+=-Math.cos(yaw)*42+Math.sin(yaw)*34;out.y+=12;
    const u=ease((p-80)/43)-ease((p-182)/32);
    out.x+=(-62-out.x)*u-99*Math.sin(u*Math.PI);
    out.z+=(-72-out.z)*u;
    // Clear the drifting lighthouse rock before descending into the gap.
    out.y+=110*u;
    out.y+=(-1.33-out.y)*ease((p-118)/9)*(1-ease((p-182)/8));
  }
  const pre=new BABYLON.Vector3(),post=new BABYLON.Vector3();
  return {boat,update(p){
    pose(p,boat.position);pose(p-.1,pre);pose(p+.1,post);
    const dx=post.x-pre.x,dz=post.z-pre.z;
    const heading=Math.atan2(dz,-dx);
    const turn=ease((p-120)/3)*(1-ease((p-182)/4));
    boat.rotation.y=heading+turn*Math.atan2(Math.cos(heading),Math.sin(heading));
    enable(bag,p<128||p>=176);
  }};
}

function cargoCrane(root,z){
  const scene=root.getScene(),base=node(root,'Travelling crane',-48,0,z);
  const k=fittings(scene,base,'Crane trestle');
  for(const x of [-1.4,1.4])for(const a of [-1.8,1.8]){
    k.bar([x,0,a],[x*.45,11,a*.52],.22,teal);
    k.bar([x,1,a],[-x*.52,9,a*.52],.107,gold);
    k.box(x,.4,a,.83,.85,1.52,iron);
  }
  k.box(0,10.4,0,3.9,.45,4.8,teal);
  k.box(.31,11.67,1.54,2.3,2.25,1.68,cream);
  k.box(.31,12,1.54,2.35,.96,1.78,glass);
  k.box(.31,12.86,1.54,2.62,.22,2.06,red);
  k.finish();
  const arm=node(base,'Folding boom',0,14,0);
  const boom=fittings(scene,arm,'Lattice jib');
  for(const side of [-.7,.7]){
    for(const y of [0,1.52])boom.box(-4.83,y,side,22.64,.21,.19,gold);
    for(let x=-16;x<6;x+=2)boom.bar([x,0,side],[x+1,1.51,side],.085,teal);
  }
  boom.box(4.79,.9,0,2.94,1.53,2.47,iron);
  boom.finish();
  const head=node(arm,'Crab'),car=fittings(scene,head,'Crab frame');
  car.box(0,-.32,0,1.98,.61,2.06,red);car.finish();
  const cable=node(head,'Hoist'),wire=fittings(scene,cable,'Wire ropes');
  for(const s of [-1,1])wire.box(0,-.5,s*.8,.058,1,.058,iron);
  wire.finish();
  const sling=node(head,'Slings'),load=fittings(scene,sling,'Pallet');
  load.box(0,-1.94,0,2.63,.19,2.87,iron);
  for(const s of [-1,1])for(const j of [-1,1]){
    load.bar([0,0,s*.8],[1.24*j,-1.9,s*1.34],.043,iron);
    load.box(.61*s,-1.24,.62*j,1.17,1.19,1.21,timber);
    load.box(.61*s,-1.28,.62*j,1.2,.12,1.25,cream);
  }
  load.finish();
  const push=handcart(base);
  return (v,p,t,near)=>{
    const inbound=p<159;
    const stretch=ease((p-140)/1.8)*(1-ease((p-177)/3));
    arm.rotation.z=-1.24*(1-stretch);
    const u=inbound?p-143:p-162;
    const lifted=ease(u/4)-ease((u-9)/4);
    const across=inbound?ease((u-4)/5):1-ease((u-4)/5);
    const x=-15+21*across;
    head.position.x=stretch*x;
    // The hoist is clear of the hatch covers before either crossing.
    const working=u>=0&&u<13;
    const low=13.7-2.69*across;
    const down=ease((p-141.8)/1.2)*(1-ease((p-175)/2));
    const length=2.4+(low-2.4)*down*(1-lifted);
    cable.scaling.y=length;
    // The crate lags the accelerating trolley, then swings past it as it brakes.
    const cross=Math.max(0,Math.min(1,(u-4)/5));
    const swing=(inbound?-1:1)*.19*Math.sin(2*Math.PI*cross)*Math.sin(Math.PI*cross);
    cable.rotation.z=swing;
    sling.position.set(Math.sin(swing)*length,-Math.cos(swing)*length,0);
    enable(sling,working&&(inbound?v.incoming>0:v.outgoing>0));
    push(v,p,t,near);
  };
}

// Reuse the port's hull geometry and materials. The extra deck loads and
// funnel colours distinguish the two lines even at a distance.
function merchant(source,root,v,i,accent){
  const ship=source.clone(v.names[i],root);
  const scene=root.getScene(),k=fittings(scene,ship,'Ocean mail fittings');
  ship.scaling.setAll(i?.88:1);
  k.pipe([11.46,9.75,0],[11.46,11.54,0],.917,accent);
  for(const s of [-1,1]){
    k.box(14.74,7.87,s*3.93,6.52,.47,.12,accent);
    for(let j=0;j<3;j++){
      const x=-10.3-2.66*j;
      if(i){
        k.pipe([x,2.76,s*1.34],[x,4.52,s*1.34],1.02,accent);
        k.pipe([x,4.13,s*1.34],[x,4.36,s*1.34],1.05,cream);
      }else{
        k.box(x,3.75,s*1.38,2.46,2.38,2.56,accent);
        for(const a of [-.9,.9])k.box(x+a,3.75,s*1.38,.13,2.43,2.61,cream);
      }
    }
  }
  k.finish();
  const hinges=ship.getDescendants().filter(n=>/coasterHatchHinge-?1$/.test(n.name));
  const seal=ship.getDescendants().find(n=>n.name.endsWith('coasterSeal'));
  const rotors=ship.getChildMeshes().filter(m=>m.name.endsWith('liftPropeller'));
  ship.emergencyFans=rotors.map(mesh=>({mesh}));
  let last=0;
  return {ship,pose(age,t){
    ship.rotation.y=convoyPose(age,i,ship.position);
    const open=ease((age-140)/3)-ease((age-175)/4);
    for(const h of hinges)h.rotation.x=(h.position.z>0?1:-1)*open*1.39;
    if(seal)enable(seal,open===0);
    for(const w of ship.emergencyFans)w.mesh.rotation.y+=Math.sign(w.mesh.position.z)*(t-last)*5*(w.shaft?.rpm??1);
    last=t;
  }};
}

function escort(root,route,i){
  const scene=root.getScene(),ship=buildPursuitDestroyer(scene,route.escort,24+i);
  ship.parent=root;
  const k=fittings(scene,ship,'Atlantic pennant');
  const cloth=i?gold:red;
  k.cloth([-12.13,26.8,0],[-10,26.63,.43],2,cloth);
  k.cloth([-10,26.63,.43],[-8.35,26.9,.05],2,cream);
  k.cloth([-8.35,26.9,.05],[-5.7,26.43,-.44],2,cloth);
  k.finish();
  const a=new BABYLON.Vector3(),b=new BABYLON.Vector3();
  return {ship,pose(age){
    escortPosition(age,ship.position);
    escortPosition(age-.1,a);escortPosition(age+.1,b);
    ship.rotation.y=Math.atan2(b.z-a.z,a.x-b.x);
  }};
}

export function buildAtlanticWharf(world,life,stops,materials){
  const B=BABYLON,V=B.Vector3,line=world.airLine;
  const root=node(line.quays[0].root,'Dover · Atlantic mole');
  const service=life.atlantic=new AtlanticLine();
  wharf(root);
  const cranes=pierStops.map(z=>cargoCrane(root,z));
  const ships=service.groups.map((v,j)=>v.names.map((_,i)=>merchant(line.harbourShips[0],root,v,i,
    [[gold,teal],[red,'#30588b']][j][i])));
  const escorts=service.groups.map((route,i)=>escort(root,route,i));
  const packets=service.groups.map(()=>mailBoat(root,materials));
  const tug=line.harbourShips[1];
  tug.parent=root;
  const centre=node(root,'Convoy camera'),position=stops.convoy=new V();
  const pier=V.TransformCoordinates(new V(-54,0,-161),root.computeWorldMatrix(true));
  const local=new V(),forward=new V(),previous=new V();
  function pilot(p,out){
    const approach=ease((p-98)/18);
    const alongside=ease((p-116)/24);
    const away=ease((p-180)/22);
    const home=ease((p-202)/18);
    const trip=approach-alongside+away-home;
    out.set(-74-97*ease((trip-.36)/.64),1.63+trip*91,-48-trip*410);
  }
  let lastYaw=Math.PI/2;
  function update(t,camera){
    const v=service.active,p=v.age+t-life.now;
    for(const [j,g] of service.groups.entries()){
      const age=g.age+(g.waiting?0:t-life.now);
      const visible=age>6&&age<335;
      const lead=ships[j][0].ship;
      enable(packets[j].boat,visible);
      enable(escorts[j].ship,visible&&!g.lostEscort);
      if(visible){
        packets[j].update(age);
        escorts[j].pose(age);
        for(const m of ships[j])m.pose(age,t);
        for(const ship of [packets[j].boat,escorts[j].ship,...ships[j].map(m=>m.ship)]){
          if(ship.disabled||ship.position.y<16)continue;
          world.railAirspace?.route(ship,ship.liftDrive?21:53,23,ease((ship.position.y-16)/55),2);
        }
      }
      for(const [i,m] of ships[j].entries())enable(m.ship,visible&&!g.hulls[i].lost);
      if(g===v){
        const flagship=g.hulls[0].lost?ships[j][1].ship:lead;
        centre.position.copyFrom(flagship.position);centre.rotation.y=flagship.rotation.y;
        V.TransformCoordinatesToRef(centre.position,root.getWorldMatrix(),position);
      }
    }
    const pilotGroup=service.groups.find(g=>g.age>=98&&g.age<220);
    const age=pilotGroup?pilotGroup.age+(pilotGroup.waiting?0:t-life.now):0;
    pilot(age,local);pilot(age-.1,previous);pilot(age+.1,forward);
    tug.position.copyFrom(local);
    if(V.DistanceSquared(previous,forward)>1e-6)lastYaw=Math.atan2(forward.z-previous.z,previous.x-forward.x);
    tug.rotation.y=lastYaw;
    world.railAirspace?.route(tug,16,9,ease((local.y-16)/58));
    const near=!camera||V.DistanceSquared(camera,pier)<220**2;
    for(const crane of cranes)crane(v,p,t,near);
  }
  return {root,centre,tug,service,update,get packet(){return packets[service.groups.indexOf(service.active)].boat},
    get escort(){return escorts[service.groups.indexOf(service.active)].ship},
    escorts:escorts.map(e=>e.ship),
    vessels:[...ships.flat().map(m=>m.ship),...packets.map(m=>m.boat)]};
}
