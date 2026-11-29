import {easeCrew} from './crewMotion.js';
import {poseGroundCrew} from './groundCrew.js';

// Coordinates on the east ramp. West mirrors both axes. Each beat positions
// boots and the same case, from hatch to cart or cart to hatch.
const unload=[
  {at:0,feet:[6.15,29.25],case:[4.72,1.45,29.43],yaw:-1.57},
  {at:1.5,feet:[5.20,29.43],case:[4.72,1.45,29.43],yaw:-1.57},
  {at:2.1,feet:[5.45,29.43],case:[4.94,1.45,29.43],yaw:-1.57},
  {at:3.2,feet:[5.67,29.43],case:[5.34,1.08,29.57],yaw:-.70},
  {at:3.9,feet:[6.20,29.43],case:[6.50,.97,29.57],yaw:1.57},
  {at:7.2,feet:[9.42,29.32],case:[9.80,.97,29.09],yaw:1.57},
  {at:8.1,feet:[9.49,29.31],case:[9.98,.805,29.01],yaw:1.98,bend:.89},
  {at:8.55,feet:[9.49,29.31],case:[9.98,.805,29.01],yaw:1.98,bend:.89},
  {at:10.1,feet:[8.50,28.0],case:[9.98,.805,29.01],yaw:-2.2},
  {at:15.9,feet:[6.15,29.25],case:[9.98,.805,29.01],yaw:-1.57},
];
const load=[
  {at:0,feet:[9.17,27.45],case:[9.98,.805,28.05],yaw:.88},
  {at:4.8,feet:[9.49,27.83],case:[9.98,.805,28.05],yaw:1.13,bend:.81},
  {at:5.3,feet:[9.49,27.83],case:[9.98,.805,28.05],yaw:1.13,bend:.81},
  {at:6.0,feet:[9.37,27.60],case:[9.18,1.01,27.68],yaw:-1.22},
  {at:9.1,feet:[6.08,29.94],case:[5.77,.99,30.00],yaw:-1.22},
  {at:9.9,feet:[5.57,29.94],case:[5.13,1.30,29.82],yaw:-1.85},
  {at:10.7,feet:[5.44,29.83],case:[4.96,1.45,29.80],yaw:-1.57},
  {at:11.1,feet:[5.19,29.83],case:[4.72,1.45,29.80],yaw:-1.57},
  {at:12.0,feet:[6.26,28.48],case:[4.72,1.45,29.80],yaw:2.21},
  {at:15.9,feet:[9.17,27.45],case:[4.72,1.45,29.80],yaw:.88},
];

export function baggageTransfer(dwell,outbound){
  const beats=outbound?load:unload;
  const time=Math.max(0,Math.min(beats.at(-1).at,dwell));
  const end=Math.max(1,beats.findIndex(p=>p.at>=time));
  const a=beats[end-1],b=beats[end],u=easeCrew((time-a.at)/(b.at-a.at));
  const mix=(a,b)=>a+(b-a)*u;
  const travel=beats.slice(1,end).reduce((sum,p,i)=>sum+Math.hypot(p.feet[0]-beats[i].feet[0],p.feet[1]-beats[i].feet[1]),0);
  const leg=Math.hypot(b.feet[0]-a.feet[0],b.feet[1]-a.feet[1]);
  const difference=Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));
  const holding=outbound?time>=5.3&&time<11.1:time>=1.5&&time<8.55;
  return {feet:a.feet.map((v,i)=>mix(v,b.feet[i])),case:a.case.map((v,i)=>mix(v,b.case[i])),
    yaw:a.yaw+difference*u,bend:mix(a.bend||0,b.bend||0),holding,
    onCart:outbound?time<5.3:time>=8.55,stowed:outbound?time>=11.1:time<1.5,
    travel:travel+leg*u,walking:Math.min(1,Math.sqrt(u*(1-u))*leg*2.8)};
}

export function buildBaggage(root,name,materials,ink){
  const B=BABYLON,scene=root.getScene();
  const item=new B.TransformNode(name,scene);item.parent=root;
  const box=(label,material,x,y,z,width,height,depth)=>{
    const mesh=B.MeshBuilder.CreateBox(name+label,{width,height,depth},scene);
    mesh.parent=item;mesh.position.set(x,y,z);mesh.material=materials.get(material);
    mesh.isPickable=false;mesh.receiveShadows=true;mesh.metadata={visualOnly:true};
  };
  box('Case',ink,0,0,0,.42,.26,.30);
  for(const x of [-.130,.130]){
    box('Strap','blue',x,.136,0,.041,.013,.308);
    box('Tab','blue',x,0,.156,.041,.26,.012);
    box('Buckle','ochre',x,.058,.166,.067,.050,.015);
  }
  const handle=B.MeshBuilder.CreateTube(name+'Handle',{path:[[0,.128,-.079],[0,.184,-.045],[0,.184,.045],[0,.128,.079]].map(v=>B.Vector3.FromArray(v)),radius:.016,tessellation:7},scene);
  handle.parent=item;handle.material=materials.get('blue');handle.isPickable=false;handle.metadata={visualOnly:true};
  return item;
}

export function updateBaggageTeam(service,dwell,time){
  const B=BABYLON,{root,workers,cases,cart,sign}=service;
  const matrix=root.computeWorldMatrix(true);
  for(const [i,item] of cases.entries()){
    const person=workers[i+1],p=baggageTransfer(dwell,i===1);
    const [x,z]=p.feet;
    const dir=sign>0?0:Math.PI;
    const [cargoX,cargoY,cargoZ]=p.case;
    if(p.onCart)item.position.set(cart.position.x-sign*.34,cargoY,cart.position.z+sign*(i===0?.46:-.50));
    else item.position.set(sign*cargoX,cargoY,sign*cargoZ);
    item.rotation.y=dir;
    item.setEnabled(!p.stowed);
    person.root.position.set(sign*x,0,sign*z);
    person.root.rotation.y=p.yaw+dir;
    const targets={travel:p.travel,crouch:p.bend,lean:p.holding?.24+.13*p.bend:.03,lookDown:p.holding?.27+.20*p.bend:0};
    if(p.holding){
      const side=p.yaw<0?-1:1;
      targets.right=B.Vector3.TransformCoordinates(item.position.add(new B.Vector3(0,.185,-side*sign*.058)),matrix);
      targets.left=B.Vector3.TransformCoordinates(item.position.add(new B.Vector3(0,.102,side*sign*.158)),matrix);
    }
    poseGroundCrew(person,time,p.walking,p.holding,targets);
  }
}
