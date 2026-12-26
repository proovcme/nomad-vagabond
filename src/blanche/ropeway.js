import {kit,node,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {ease} from './street.js';

// The eastern landing is fixed to the rock, clear of the pivoting street.
// Both counter-running cars share one haul rope. The lower stop is bolted
// to the west edge of Dover's substation.
export function ropeway(base,views,dover){
  const B=BABYLON,f=kit(base,'Фуникулёр Дувра');
  const start=[151,6,-3],end=dover.subtract(base.position).addInPlaceFromFloats(-26,6,8).asArray();
  const dx=end[0]-start[0],dz=end[2]-start[2],yaw=Math.atan2(dx,dz);
  const x=Math.cos(yaw),z=-Math.sin(yaw);
  const at=(u,d)=>[start[0]+u*dx+d*x,start[1]+u*(end[1]-start[1])-48*u*(1-u),start[2]+u*dz+d*z];
  // Offset platforms leave the running gear clear as the cabins descend.
  for(const [a,b,c] of [start,end]){
    const dir=a===start[0]?-1:1;
    f.box(a+6*dir,b-6.46,c,6,.83,11,sea);
    for(const d of [-1,1]){
      f.box(a+6*dir,b-3,c+d*4,.5,6.8,.5,ink);
      f.bar([a+dir*6,b-3,c+d*4],[a,b+.5,c+d*4],.18,iron);
    }
    f.box(a,b+.68,c,13.2,.7,8.2,red);
    f.hoop(a,b+.19,c,6,.35,gold,'y');
  }
  f.box(145,-.31,-3,6,.6,3,iron);
  f.box(end[0]+7,end[1]-6.25,end[2]-4,3,.44,6,iron);
  for(const d of [-3,3,5]){
    for(let i=0;i<32;i++)f.pipe(at(i/32,d),at((i+1)/32,d),d===5?.04:.084,d===5?rust:ink);
  }
  const cars=[-1,1].map((s,i)=>{
    const joint=node(base,'Подвес');joint.rotation.y=yaw;
    const car=node(joint,'Кабина',0,-5.96,0),g=kit(car,'Фуникулёр');
    g.box(0,.1,0,3.38,.2,4.35,ink);g.box(0,2.77,0,3.46,.26,4.47,sea);
    g.pipe([0,2.76,0],[0,5.92,0],.14,ink);
    g.box(0,5.97,0,.33,.31,1.21,iron);
    for(const d of [-1,1]){
      g.box(0,.67,d*2.08,3.38,.96,.17,i?sea:red);
      g.box(d*1.6,.67,0,.16,.96,4,i?sea:red);
      g.box(d*1.21,.57,0,.58,.21,3.68,rust);
      for(let j=-2;j<=2;j++)g.box(1.59*d,1.87,j,.088,1.63,.092,sand);
      g.box(0,1.18,d*2.08,3.44,.14,.2,sand);
      g.box(d*1.59,1.18,0,.19,.14,4.3,sand);
    }
    g.finish();
    const rider=buildGroundCrew(car,'Зритель '+i,i,'traveller',{character:i?'keeper':'leonie'});
    rider.root.position.set(-.98,.2,-.26);rider.root.rotation.y=Math.PI/2;
    return {joint,car,rider,s};
  });
  f.finish();
  views.blCable=[cars[0].car,[0,.8,0],[11,5,11]];
  views.blSeat=[cars[0].car,[3,.12,7],[.39,1.84,.62]];
  return (s,id,eye)=>{
    const u=ease((s.cable%26-3)/23);
    for(const [i,{joint,car,rider,s:side}] of cars.entries()){
      joint.position.set(...at(i===Math.floor(s.cable/26)?u:1-u,side*3));
      joint.rotation.z=s.sway;
      const show=B.Vector3.DistanceSquared(eye,car.computeWorldMatrix(true).getTranslation())<49**2;
      rider.root.setEnabled(show);
      if(show)poseGroundCrew(rider,s.time+i,0,false,{roll:-s.sway});
    }
  };
}
