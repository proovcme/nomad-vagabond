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
  const path=[[6.1,1.54,-1],[5,.32,-1.7],[4,.08,-2],[2,.09,-2],[1.2,1,-1.8],[.45,1.95,-1.6]];
  path.slice(1).forEach((p,i)=>k.pipe(path[i],p,.082,ink));
  k.pipe(path.at(-2),path.at(-1),.093,gold);k.finish();
  const eye=node(deck,'Стоянка Совы');
  views.apron=[eye,[2.1,1.85,-1],[8.4,4.35,15.2]];
  return (id,t)=>{
    const c=s.service,a=s.wave?.combat?.a;
    const job=c.queue[0]?.job,z=c.stand,x=c.offset;
    const trip=job==='inspect'?1-c.left/c.trip:job==='clear'?c.left/c.trip:c.busy?1:0;
    const u=smooth(clamp(trip));
    const side=x>3?-1:1;
    const lane=x+side*7.3;
    const steer=smooth(clamp(u*5));
    truck.root.position.set(20+(lane-20)*steer,.02,103+(z-1-103)*clamp((u-.1)/.9));
    truck.root.rotation.y=-Math.PI*.5-(z<104?1:-1)*Math.PI*.5*steer;
    setWheelTravel(truck,u*(20-lane+Math.abs(104-z)));
    const refuel=c.pumping&&c.issued;
    hose.setEnabled(refuel);
    if(refuel){hose.position.set(x,0,z);hose.scaling.x=side}
    const atPlane=c.busy&&u>.93;
    const here=id==='apron'||id==='nightCab'||BABYLON.Vector3.DistanceSquared(deck.getScene().activeCamera.position,deck.getAbsolutePosition())<180**2;
    attendant.root.setEnabled(here&&(!a||atPlane||a.landed));
    if(attendant.root.isEnabled()){
      const travel=c.busy?clamp((u-.93)/.07):0;
      attendant.root.position.set(x+side*(5.6-4.1*travel),.038,z-1.6);
      attendant.root.rotation.y=-side*Math.PI/2;
      poseGroundCrew(attendant,t,travel>0&&travel<1?1:0,atPlane,{travel:travel*4.1,lean:atPlane?.23:0,lookDown:atPlane?.3:0});
    }
    eye.position.set(x,0,z);
    sock(s.field,t);
  };
}
