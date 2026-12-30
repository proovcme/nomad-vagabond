import {kit,node,loft,sand,iron,red,ink,gold} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {buildFuelTruck,setWheelTravel} from '../props/groundVehicles.js';
import {windAxes} from './strip.js';
import {smooth,clamp} from '../rail/dispatch.js';

function windsock(deck){
  const pole=kit(deck,'Мачта ветроуказателя');
  pole.pipe([14.16,-2,-6],[14.16,6.52,-6],.13,iron);
  pole.bar([13,-2,-6],[14.16,.85,-6],.16,iron);
  pole.oval(14.16,6.61,-6,.28,.28,.28,gold);pole.finish();
  const swivel=node(deck,'Флюгер',14.16,6.25,-6),cloth=node(swivel,'Полотнище');
  const g=kit(cloth,'Красное и белое полотнище');
  const ring=i=>Array.from({length:16},(_,j)=>{
    const u=j*Math.PI/8,r=.49-.052*i;
    return [r*Math.cos(u),r*Math.sin(u),.54+.61*i];
  });
  for(let i=0;i<5;i++)loft(g,[ring(i),ring(i+1)],i%2?sand:red);
  g.hoop(0,0,.54,.99,.043,iron,'z');
  for(const p of ring(0).filter((_,j)=>j%4===0))g.bar([0,0,0],p,.022,ink);
  g.finish();
  return (f,t)=>{
    const w=windAxes(f),speed=Math.hypot(w.head,w.cross);
    swivel.rotation.y=Math.atan2(w.cross,-w.head);
    cloth.rotation.x=1.36*Math.exp(-speed*.29)+.046*Math.sin(t*5);
  };
}

// A hooded inspection lamp is carried out with the tools. Limit the light
// to the working party and the deck, with no shadow map or scene-wide pass.
function workLamp(deck,views,truck,attendant,hose){
  const B=BABYLON,base=node(deck,'Переноска'),g=kit(base,'Штатив со шторкой');
  for(const x of [-.35,.35])g.bar([x,.02,.22],[0,.91,0],.044,iron);
  g.bar([0,.02,-.34],[0,.91,0],.044,iron);
  g.pipe([0,.35,0],[0,2.52,0],.048,gold);
  g.pipe([0,2.53,0],[-.16,2.36,-.14],.45,ink);
  g.pipe([-.16,2.36,-.14],[-.18,2.34,-.16],.39,sand);
  g.box(-.14,2.61,-.12,.62,.053,.56,iron);
  g.finish();
  const lamp=new B.SpotLight('Под крылом',new B.Vector3(-.2,2.31,-.18),new B.Vector3(-1,-.82,-.87).normalize(),1.95,1.3,deck.getScene());
  lamp.parent=base;lamp.range=6;lamp.intensity=210;lamp.renderPriority=20;
  lamp.diffuse.set(1,.73,.38);lamp.specular.set(.55,.36,.19);
  lamp.includedOnlyMeshes=[...deck.getChildMeshes(true),...views.nightCab[0].getChildMeshes(),...truck.root.getChildMeshes(),
    ...attendant.root.getChildMeshes(),...hose.getChildMeshes(),...base.getChildMeshes()];
  return base;
}

export function apron(deck,s,views){
  const sock=windsock(deck);
  const bay=kit(deck,'Топливный пост');
  bay.box(21,-.53,101,14,1,13,iron);

  for(const z of [95,101,106])bay.bar([14,-5,z],[27,-.8,z],.41,ink);
  for(const z of [96,98,100]){
    bay.pipe([24,0,z],[24,1.42,z],1.12,red);
    for(const y of [.23,.96,1.33])bay.hoop(24,y,z,1.15,.077,ink,'y');
  }
  bay.finish();
  const truck=buildFuelTruck(deck,'Бензозаправщик Булони','#8c4532');
  const attendant=buildGroundCrew(deck,'Дежурный механик',1,'mechanic');
  const hose=node(deck,'Бензиновый рукав'),k=kit(hose,'Оплётка');
  const path=[[6.1,1.54,-1],[5,.32,.5],[4,.08,1.9],[2,.09,2.1],[1.2,1,1.8],[.45,1.95,1.6]];
  path.slice(1).forEach((p,i)=>k.pipe(path[i],p,.082,ink));
  k.pipe(path.at(-2),path.at(-1),.093,gold);k.finish();
  let lamp;
  const eye=node(deck,'Стоянка Совы');
  views.apron=[eye,[2.5,1.48,.5],[6.75,3.55,13.3]];
  return (id,t)=>{
    const c=s.service,a=s.wave?.combat?.a;
    const job=c.queue[0]?.job,z=c.stand,x=c.offset;
    const trip=job==='inspect'?1-c.left/c.trip:job==='clear'?c.left/c.trip:c.busy?1:0;
    const u=smooth(clamp(trip));
    // Approach the engine from the front quarter, also after a reciprocal landing.
    const side=x>3?-1:1,nose=Math.abs(c.turn)>90?-1:1;
    const lane=x+side*7.3;
    const steer=smooth(clamp(u*5));
    truck.root.position.set(20+(lane-20)*steer,.02,103+(z-nose-103)*clamp((u-.1)/.9));
    truck.root.rotation.y=-Math.PI*.5-(z<104?1:-1)*Math.PI*.5*steer;
    setWheelTravel(truck,u*(20-lane+Math.abs(103+nose-z)));
    const refuel=c.pumping&&c.issued;
    hose.setEnabled(refuel);
    if(refuel){hose.position.set(x,0,z);hose.scaling.set(side,1,nose)}
    const atPlane=c.busy&&u>.93;
    const here=id==='apron'||id==='nightCab'||BABYLON.Vector3.DistanceSquared(deck.getScene().activeCamera.position,deck.getAbsolutePosition())<180**2;
    const working=atPlane&&here&&(s.life.grid.night||s.life.grid.nightTest);
    if(working&&!lamp)lamp=workLamp(deck,views,truck,attendant,hose);
    if(lamp){
      if(lamp.isEnabled(false)!==working)lamp.setEnabled(working);
      if(working){
        lamp.position.set(x+side*4.05,.02,z+nose*3.6);
        lamp.rotation.y=Math.atan2(side*2.8,nose*1.5)-Math.atan2(1,.87);
      }
    }
    attendant.root.setEnabled(here&&(!a||atPlane||a.landed));
    if(attendant.root.isEnabled()){
      const travel=c.busy?clamp((u-.93)/.07):0;
      attendant.root.position.set(x+side*(5.6-4.35*travel),.038,z+nose*2.1);
      attendant.root.rotation.y=Math.atan2(-side,-.66*nose);
      poseGroundCrew(attendant,t,travel>0&&travel<1?1:0,atPlane,{travel:travel*4.35,lean:atPlane?.23:0,lookDown:atPlane?.3:0});
    }
    eye.position.set(x,0,z);
    views.apron[1][0]=side*2.5;
    views.apron[1][2]=nose*.5;
    views.apron[2][0]=side*6.75;
    views.apron[2][2]=nose*13.3;
    sock(s.field,t);
  };
}
