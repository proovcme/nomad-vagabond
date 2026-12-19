import {buildGrainTender} from '../props/harbourShips.js';
import {finishes} from '../props/islandStations.js';
import {fittings,plaque} from '../props/shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {marks,home,origin,pulse,slot} from './run.js';

const red='#ca4227',paper='#ffe8b7',iron='#184257',gold='#e6a438',glass='#396e77';

function daymark(scene,root,n){
  const k=fittings(scene,root,'Знак '+n);
  k.oval(0,0,0,9,3.8,9,red);
  k.hoop(0,.35,0,8.94,.39,paper,'y');
  k.pipe([0,-1.62,0],[0,-5,0],.72,iron);
  k.oval(0,-5,0,3.5,2,3.5,iron);
  k.pipe([0,-6,0],[0,-245,0],.075,iron);
  for(const s of [-1,1])for(const q of [-1,1]){
    k.pipe([2*s,1,2*q],[.8*s,10,.8*q],.14,iron);
    k.bar([2*s,1,2*q],[-.8*s,10,.8*q],.08,paper);
    k.bar([2*s,1,2*q],[.8*s,10,-.8*q],.08,paper);
  }
  k.pipe([0,9.5,0],[0,9.94,0],2.65,red);
  k.pipe([0,9.94,0],[0,11.86,0],1.28,gold);
  k.oval(0,12,0,4,.79,4,iron);
  k.hoop(0,10.64,0,5,.085,paper,'y');
  for(let i=0;i<10;i++){
    const x=Math.cos(i*.628)*2.5,z=Math.sin(i*.628)*2.5;
    k.pipe([x,9.87,z],[x,10.64,z],.05,paper);
  }
  for(const s of [-1,1]){
    k.box(0,6,s*1.76,3.7,3.5,.18,red);
    for(let i=0;i<n;i++)k.box((i-(n-1)/2)*.79,6,s*1.88,.38,2.38,.12,paper);
  }
  k.finish();
}
export function launch(scene,root,rescue){
  const boat=buildGrainTender(scene,finishes(scene),{tow:true});
  boat.parent=root;boat.name=rescue?'Шмель':'Светляк';
  boat.liftDrive.power=rescue?.86:.47;
  const k=fittings(scene,boat,'Рубка · '+boat.name),paint=rescue?red:iron;
  k.rounded(1.48,1.97,0,2.3,1.37,1.83,paint);
  k.rounded(1.48,2.39,0,2.36,.63,1.89,glass);
  k.rounded(1.48,2.77,0,2.51,.16,2.07,paper);
  k.box(1.48,2.87,0,.42,.07,1.64,paint);
  k.box(1.48,2.87,0,1.68,.07,.39,paint);
  for(const s of [-1,1]){
    k.hoop(1.85,1.66,s*.99,.69,.15,red,'z');
    for(let i=0;i<3;i++)k.box(.92+i*.56,2.4,s*.951,.069,.71,.07,paper);
  }
  if(rescue)boat.winch=winch(scene,boat,k);
  else{
    k.box(-7.12,1.62,0,.71,.18,.67,iron);
    for(const s of [-1,1])k.pipe([-7.15,1.67,s*.21],[-7.15,2.1,s*.21],.068,gold);
    k.pipe([-7.15,1.94,-.29],[-7.15,1.94,.29],.07,paper);
  }
  k.box(2.62,2.43,0,.08,.54,1.25,iron);
  plaque(scene,boat,'Позывной',boat.name.toUpperCase(),[2.67,2.43,0],Math.PI/2,1.24,.49);
  if(rescue){
    k.oval(.03,4.55,0,.49,.43,.49,gold);
  }else{
    k.pipe([0,4.4,0],[0,7.36,0],.12,iron);
    k.pipe([0,6.53,0],[0,7.47,0],.57,gold);
    k.oval(0,7.54,0,1.6,.33,1.6,red);
    for(const s of [-1,1])k.pipe([0,6,0],[3,1.04,s*1.18],.029,iron);
  }
  k.finish();
  return boat;
}
function winch(scene,boat,k){
  const drum=new BABYLON.TransformNode('Барабан «Шмеля»',scene);
  drum.parent=boat;drum.position.set(5.98,1.76,0);
  const c=fittings(scene,drum,'Бандажи и навивка');
  k.box(6.34,1.041,0,1.91,.132,1.61,iron);
  for(const s of [-1,1]){
    k.bar([5.43,1.08,s*.624],[5.98,1.76,s*.624],.079,red);
    k.bar([6.46,1.08,s*.624],[5.98,1.76,s*.624],.079,red);
    k.pipe([5.98,1.76,s*.564],[5.98,1.76,s*.731],.143,iron);
    c.pipe([0,0,s*.419],[0,0,s*.476],.496,red);
    c.hoop(0,0,s*.487,.91,.044,paper,'z');
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      c.bar([0,0,s*.493],[.437*Math.cos(a),.437*Math.sin(a),s*.493],.029,gold);
    }
    k.pipe([7.21,1.07,s*.31],[7.21,2.23,s*.31],.064,iron);
    k.pipe([7.21,1.85,s*.31],[7.21,2.21,s*.31],.108,gold);
    k.bar([6.79,1.08,s*.43],[7.21,1.89,s*.31],.047,red);
    for(const x of [6.57,6.94]){
      k.pipe([x,1.09,s*.677],[x,1.36,s*.677],.087,iron);
      k.pipe([x,1.36,s*.677],[x,1.41,s*.677],.114,paper);
    }
  }
  k.pipe([7.21,1.86,-.33],[7.21,1.86,.33],.112,gold);
  k.pipe([7.21,2.23,-.33],[7.21,2.23,.33],.055,iron);
  k.pipe([5.98,2.086,0],[7.33,2.031,0],.05,'#b97d47');
  c.pipe([0,0,-.41],[0,0,.41],.278,iron);
  for(let i=-5;i<=5;i++)c.hoop(0,0,i*.072,.59,.071,'#b97d47','z');
  k.hoop(5.98,1.76,-.458,1.025,.046,iron,'z');
  k.bar([6.44,1.5,-.498],[6.68,1.91,-.498],.037,iron);
  k.oval(6.68,1.91,-.498,.107,.116,.107,gold);
  c.finish();return drum;
}
export function stretch(world,run,result){
  const B=BABYLON,V=B.Vector3,scene=world.scene,air=world.air;
  const root=new B.TransformNode('Западный проход',scene);
  const texture=new B.DynamicTexture('Френель',128,scene,false);
  const g=texture.getContext(),grad=g.createRadialGradient(64,64,0,64,64,64);
  for(const [x,a] of [[0,1],[.09,1],[.17,.54],[.38,.18],[1,0]])grad.addColorStop(x,'rgba(255,255,255,'+a+')');
  g.fillStyle=grad;g.fillRect(0,0,128,128);texture.hasAlpha=true;texture.update();
  const lights=[];
  function lamp(parent,x,y,code){
    const glow=B.MeshBuilder.CreatePlane('Линза',{size:1},scene);
    glow.parent=parent;glow.position.set(x,y,0);
    glow.billboardMode=B.Mesh.BILLBOARDMODE_ALL;
    const m=glow.material=new B.StandardMaterial('Сигнальный огонь',scene);
    m.disableLighting=true;m.fogEnabled=false;m.opacityTexture=texture;
    m.emissiveColor.set(2.7,1.68,.58);m.alphaMode=B.Engine.ALPHA_ADD;
    glow.isPickable=false;
    lights.push({glow,code});
  }
  function place(node,p,dy=0){
    const point=air.point(origin[0]+p.x,origin[1]+p.z,origin[2]+dy);
    node.position.copyFromFloats(point.x,point.y,point.z);
    node.rotation.y=Math.atan2(air.eastZ,-air.eastX)-(p.yaw||0);
  }
  let station,rotors=[];
  if(result!=='light'){
    station=world.airLine.harbourShips[0].clone('Вахта',root);
    station.setEnabled(true);place(station,home);
    rotors=station.getChildMeshes().filter(m=>m.name.endsWith('liftPropeller'));
    const k=fittings(scene,station,'Мачта плавучего маяка');
    for(const s of [-1,1])for(const q of [-1,1]){
      k.bar([-13+3*s,2,q*3],[-13+s,20,q],.22,red);
      k.bar([-13+3*s,2,q*3],[-13-s,20,q],.1,paper);
    }
    k.pipe([-13,19,0],[-13,19.5,0],3.7,iron);
    k.pipe([-13,19.5,0],[-13,22,0],2.11,gold);
    k.oval(-13,22,0,6.4,1.3,6.4,red);k.finish();
    lamp(station,-13,20.8,'');
  }
  const towers=marks.map((mark,i)=>{
    if(result&&(result==='dock'||i!==2))return;
    const node=new B.TransformNode('Буй '+(i+1),scene);node.parent=root;
    daymark(scene,node,i+1);place(node,mark);lamp(node,0,10.9,mark.code);return node;
  });
  const boat=launch(scene,root,false),keeper=buildGroundCrew(boat,'Мадлен',2,'mechanic');
  keeper.root.position.set(-2.31,1.39,.55);keeper.root.rotation.y=-Math.PI*.5;
  lamp(boat,0,7,'-.-');
  const tug=run&&launch(scene,root,true);
  if(tug)lamp(tug,.03,4.55,'reply');
  world.rescueCraft=[boat,tug,station].filter(Boolean);
  const end=result==='light'?marks[2]:home;
  const moored={x:end.x+3,z:end.z+(result==='light'?13:15),yaw:0};
  const path=Array.from({length:15},()=>new V());
  const a=new V(),b=new V(),hook=tug?[7.33,2.031,0]:station?[-6,3,-6]:[0,1,-2];
  let rope;
  function update(t,camera){
    for(const m of rotors)m.rotation.y=t*4*Math.sign(m.position.z);
    towers.forEach((node,i)=>{if(node)node.rotation.x=.037*Math.sin(t*.73+i)});
    if(tug){
      tug.winch.rotation.z=-(run.line||0)/.326;
      place(tug,run.tug,.21*Math.sin(t*1.64)+.22*run.wind.y);
      tug.rotation.x=.12*run.turn+.038*Math.sin(t*1.9)*run.wind.turbulence;
      tug.rotation.z=.026*Math.sin(t*1.37)-.012*run.wind.y;
    }
    place(boat,run?run.boat:moored,-.74+.46*Math.sin(t*1.19));
    boat.rotation.x=.061*Math.cos(t*1.37);
    boat.rotation.z=.033*Math.sin(t*1.5);
    const near=V.DistanceSquared(camera.position,boat.position)<125*125;
    if(keeper.root.isEnabled()!==near)keeper.root.setEnabled(near);
    if(near)poseGroundCrew(keeper,t,0,false,{lookDown:.1});
    for(const {glow,code} of lights){
      const d=V.Distance(camera.position,glow.parent.position);
      if(code==='reply'){
        glow.scaling.setAll(5.5);glow.material.alpha=t<run.litUntil?1:0;
        continue;
      }
      glow.scaling.setAll(Math.max(8,d*.093));
      glow.material.alpha=(!code||pulse(code,t)) ? .99 : .046;
    }
    if(run?.line||result){
      V.TransformCoordinatesFromFloatsToRef(-7.15,1.94,0,boat.computeWorldMatrix(true),a);
      const host=tug||station||towers[2];
      V.TransformCoordinatesFromFloatsToRef(...hook,host.computeWorldMatrix(true),b);
      const sag=run?Math.min(5,.67+.26*Math.max(0,run.line-13-V.Distance(a,b))):1.9;
      path.forEach((v,i)=>{const u=i/(path.length-1);V.LerpToRef(a,b,u,v);v.y-=4*u*(1-u)*sag});
      if(!rope){
        rope=B.MeshBuilder.CreateTube('Буксирный конец',{path,radius:.105,tessellation:6,updatable:true},scene);
        rope.parent=root;rope.material=new B.StandardMaterial('Пенька',scene);rope.material.diffuseColor.set(.78,.45,.15);
      }else B.MeshBuilder.CreateTube('Буксирный конец',{path,instance:rope},scene);
    }
  }
  return {root,update,boat,tug,station,towers,view:result==='dock'?[boat,[0,2.4,1],[-18,9,-25]]:[boat,[0,3,-4],[24,12,26]]};
}
export function fourthHistory(world){
  let result;
  try{result=localStorage.getItem(slot)}catch{return}
  if(!['dock','light'].includes(result))return;
  const model=stretch(world,null,result);
  model.update(world.simTime,world.scene.activeCamera);
  model.dock=result==='dock';
  return model;
}
