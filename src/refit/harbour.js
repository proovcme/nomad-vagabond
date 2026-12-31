import {spare} from './spares.js';
import {forge,wear} from './patina.js';
import {deck} from '../content/cruiserHull.js';
import {plaque} from '../props/shipInteriors.js';
import {landfall} from './landfall.js';
import {gate,racks,cargo,berths} from './passage.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
const ink='#1c3741',blue='#265361',brass='#de9c41',red='#a64129',wood='#955636',white='#efdbac',green='#4f7360';
const tau=Math.PI*2;
function rock(scene,parent,index){
 const B=BABYLON,positions=[],colors=[],indices=[],normals=[],N=112;
 // Broken strata with an undercut lip. A level terrace joins the timber pier.
 const layers=[[.01,-83],[.24,-64],[.55,-45],[.63,-29],[.86,-24],[.91,-8],[1,-4],[.995,-1.15],[.94,-.42],[.79,-.26],[.01,-.22]];
 const paints=['#162737','#253643','#475658','#604839','#4f4943','#625c4f','#917255','#737043','#879151','#627342','#8f874d'];
 layers.forEach(([r,h],j)=>{
  const rgb=B.Color3.FromHexString(paints[j]).toLinearSpace();
  for(let i=0;i<N;i++){
   const a=tau*i/N,rough=.05*Math.sin(13*a+index)+.039*Math.cos(21*a)+.06*Math.sin(5*a+index);
   const v=r*(1+rough*(j===10?0:1));
   const y=h+(j<7?Math.sin(a*7+j)*2.1:0);
   positions.push(10+Math.cos(a)*v*124,y,108+Math.sin(a)*v*67);
   const q=.91+Math.sin(a*37+index)*.13+.11*Math.cos(a*18+j*.31);
   colors.push(rgb.r*q,rgb.g*q,rgb.b*q,1);
   if(j){
    const u=j*N+i,b=j*N+(i+1)%N;
    indices.push(u-N,b-N,u,b-N,b,u);
   }
  }
 });
 B.VertexData.ComputeNormals(positions,indices,normals);
 const m=new B.Mesh('Нижняя гряда · пласты',scene);m.parent=parent;
 Object.assign(new B.VertexData(),{positions,indices,normals,colors}).applyToMesh(m);
 m.material=new B.StandardMaterial('Пласт',scene);m.isPickable=false;
 wear(m);
}
// Soft contact at ground level, shared by every quay without a shadow-map pass.
function shade(scene,port){
 const B=BABYLON,positions=[],colors=[],indices=[];
 const shadow=(x,z,w,d)=>{
  const n=positions.length/3;
  positions.push(x,.011,z);colors.push(.03,.017,.011,.68);
  for(let i=0;i<24;i++){
   const a=tau*i/24;
   positions.push(x+w*Math.cos(a),.011,z+d*Math.sin(a));
   colors.push(.03,.017,.011,0);
   indices.push(n,n+i+1,n+1+(i+1)%24);
  }
 };
 for(const [x,z] of racks)shadow(x,z,3.3,1.56);
 shadow(-9,73,7.86,7.46);shadow(29,73,6.45,6.24);shadow(10,82,4.27,3.97);
 for(const s of [-1,1]){
  for(const z of [56,69,80]){
   shadow(gate+s*8,z,.85,.85);
   if(z!==80)shadow(gate+s*9.63,z,1.53,1.22);
  }
  for(const z of [43.8,53,76])shadow(gate+s*23.3,z,2.4,.93);
 }
 const mesh=new B.Mesh('Тени на досках',scene);
 Object.assign(new B.VertexData(),{positions,indices,colors}).applyToMesh(mesh);
 const m=mesh.material=new B.StandardMaterial('Тень',scene);
 m.disableLighting=true;m.emissiveColor.set(.03,.017,.011);m.backFaceCulling=false;
 mesh.hasVertexAlpha=true;mesh.isPickable=false;mesh.parent=port;
}
function landing(scene,port,i){
 shade(scene,port);
 const f=forge(scene,port,'Кессоны, пакгауз и площадка'),{box,bar,pipe,hoop,oval}=f;
 let seed=381+i; const random=()=>((seed=seed*16807%2147483647)/2147483647);

 // Continuous planks extending all the way to the three supply counters.
 for(let j=0;j<90;j++){
  const z=26.23+j*.642,w=z<43.5?7.9:51.8;
  let start=gate-w/2;
  while(start<gate+w/2-.01){
   const end=Math.min(start+4+random()*5,gate+w/2);
   box((start+end)/2,-.151,z,end-start-.016,.3,.626,['#996d49','#9b7450','#966c4b','#a17853'][Math.floor(random()*4)]);
   if(w>9)for(const dz of [-.19,.19])box(start+.16,.002,z+dz,.052,.009,.052,ink);
   start=end;
  }
  if(j%2===0)for(const s of [-1,1])pipe([gate+s*(w/2-.38),-.02,z],[gate+s*(w/2-.38),.009,z],.05,ink);
 }
 for(const s of [-1,1]){
  const x=gate+3.81*s;
  for(let j=0;j<6;j++){
   const z=26.45+j*3.23;
   pipe([x,-7,z],[x,1.08,z],.107,blue);
   pipe([x,.88,z],[x,1.14,z],.128,brass);
   bar([x,-6,z],[x,-.45,z+3.26],.145,ink);
  }
  for(const y of [.53,1.03])pipe([x,y,26.35],[x,y,42.6],.042,brass);
  if(s>0)for(const u of [-12,32]){
   pipe([u,-1.07,26.45],[u,-1.07,58],.18,ink);
   bar([u,-1.07,26.45],[gate,-1.07,28],.26,blue);
   pipe([u,-1.31,26.45],[u,1,26.45],.36,ink);
   pipe([u,.84,26.45],[u,1.15,26.45],.48,brass);
   for(let j=0;j<4;j++)hoop(u,.14+j*.13,26.45,.875,.11,wood,'y');
  }
  for(let j=0;j<7;j++){
   const z=45.4+j*5.96,u=gate+s*25.55;
   pipe([u,-3,z],[u,1.08,z],.1,blue);
   if(j<6)pipe([u,1.05,z],[u,1.05,z+6],.041,white);
  }
  const lamp=gate+s*3;
  pipe([lamp,0,29],[lamp,4.61,29],.092,ink);
  for(let j=0;j<4;j++)pipe([lamp,1+j*.82,29],[lamp,1.38+j*.82,29],.099,white);
  oval(lamp,4.71,29,.46,.54,.46,s<0?red:green);
  for(const z of [43.8,53,76]){
   const u=gate+s*23.3;
   for(let j=-1;j<=1;j++){
    const a=u+j*.93;
    pipe([a,0,z],[a,1.24,z],.425,wood);
    for(const y of [.1,.32,.94,1.17])hoop(a,y,z,.853,.055,ink,'y');
    pipe([a,1.2,z],[a,1.27,z],.395,'#c38d51');
   }
  }
 }
 // Dockside range lights and an open lattice gantry are visible on approach.
 const u=gate+7;
 for(const s of [-1,1]){
  pipe([u+2*s,0,47],[u+.5*s,25,47],.18,red);
  for(let j=0;j<8;j++)bar([u+s*(2-.188*j),j*3,47],[u-s*(1.812-.188*j),3+j*3,47],.068,white);
 }
 pipe([u,24,47],[u,29,47],.14,ink);
 for(let j=0;j<4;j++)box(u,26+j*.53,47,3-j*.17,.53,.12,j%2?white:red);
 for(let j=0;j<55;j++){
  const sign=j%2?1:-1,x=gate+sign*(31+random()*54),z=69+random()*74,h=3+random()*6;
  pipe([x,-1,z],[x,.63*h,z],.22,wood);
  for(let k=0;k<4;k++)f.cone(x,.45*h+k*h*.135,z,h*(.29-.043*k),.61*h,[green,'#315850','#416858','#66815a'][k],0);
  oval(x,-.3,z,3+random()*6,1+random()*2,5,'#54643b');
 }
 // Fallen scree, low scrub and a broken edge below the grass line.
 for(let j=0;j<68;j++){
  const a=j*tau/68,r=.9+.07*random(),x=10+Math.cos(a)*r*124,z=108+Math.sin(a)*r*67;
  if(z<88&&Math.abs(x-gate)<31)continue;
  const h=3+random()*9;
  oval(x,-h*.46,z,h*1.6,h,h*1.22,['#78664e','#605949','#545649'][j%3],(random()-.5)*.51);
  oval(x,.18,z,h*1.04,h*.28,h*.83,green);
 }
 // Quayside lamps and reels frame a clear path to the stores.
 for(const s of [-1,1]){
  const x=gate+s*8;
  for(const z of [56,69,80]){
   pipe([x,0,z],[x,4.2,z],.085,ink);
   pipe([x,.01,z],[x,.76,z],.195,blue);
   for(const y of [.12,.72,3.8,4.08])hoop(x,y,z,.382,.054,brass,'y');
   pipe([x,4.11,z],[x,4.7,z],.258,white);
   f.cone(x,4.88,z,.54,.42,ink,.11);
   oval(x,5.1,z,.16,.23,.16,brass);
   for(const y of [4.1,4.69])hoop(x,y,z,.55,.062,brass,'y');
   for(const dx of [-.24,.24])pipe([x+dx,4.1,z],[x+dx,4.68,z],.034,ink);
   if(z===80)continue;
   const a=x+s*1.63;
   for(const h of [-.7,.7]){
    pipe([a+h-.07,1,z],[a+h+.07,1,z],1,wood);
    hoop(a+h,1,z,1.98,.092,ink,'x');
    pipe([a+h-.15,1,z],[a+h+.15,1,z],.24,brass);
   }
   for(let j=0;j<12;j++)hoop(a-.55+j*.1,1,z,1.46,.122,'#594938','x');
  }
  for(let j=0;j<13;j++){
   const h=4.04-.62*Math.sin(Math.PI*(j+.5)/13);
   bar([x,4.04-.62*Math.sin(Math.PI*j/13),56+j],[x,4.04-.62*Math.sin(Math.PI*(j+1)/13),57+j],.021,ink);
   if(j%2===0)oval(x,h-.087,56.5+j,.123,.19,.123,white);
  }
 }
 // Copper-roofed signal office.
 const a=-9;
 pipe([a,-.4,73],[a,5,73],5.42,white);
 for(const y of [.32,3.8,4.75])hoop(a,y,73,10.89,.216,blue,'y');
 for(let j=0;j<18;j++){
  const t=tau*j/18,x=a+5.36*Math.sin(t),z=73-5.36*Math.cos(t);
  box(x,2.52,z,1.23,2.12,.16,blue,-t);
  pipe([x,1.45,z],[x,3.62,z],.045,brass);
  oval(x,3.5,z,1.13,.77,.48,blue);
 }
 oval(a,4.97,73,11.67,6.12,11.67,'#b77344');
 for(let j=0;j<11;j++)hoop(a,5+j*.252,73,11.69*Math.sqrt(1-(j*.252/3.06)**2),.069,'#8e552f','y');
 pipe([a,7.77,73],[a,10.41,73],.078,brass);
 oval(a,10.41,73,.44,.44,.44,brass);
 // Riveted accumulator, bands and a return line.
 pipe([29,.12,73],[29,7.82,73],4.6,blue);
 oval(29,7.81,73,9.21,3.64,9.21,blue);
 for(let j=0;j<9;j++)hoop(29,.38+j*.91,73,9.26,.105,j%4?ink:white,'y');
 for(const x of [27,27.61])pipe([x,.06,68.52],[x,8.35,68.52],.049,brass);
 for(let j=0;j<23;j++)pipe([27,.35+j*.34,68.52],[27.61,.35+j*.34,68.52],.034,white);
 // Tapered travelling derrick and running tackle.
 pipe([10,-.27,82],[10,2.2,82],2.42,ink);
 pipe([10,2,82],[10,14,82],.68,brass);
 for(const s of [-1,1]){
  bar([10+s,3,82],[10+s*.33,13,70],.17,blue);
  pipe([10,14,82],[10+s*.33,13,70],.071,ink);
  for(let j=0;j<9;j++)bar([10+s*(1-j*.07),3+j*1.1,82-j*1.33],[10-s*(.93-j*.07),4.1+j*1.1,80.67-j*1.33],.069,brass);
 }
 for(const x of [9.78,10.22])pipe([x,12.9,70],[x,4.2,70],.038,ink);
 hoop(10,4,70,1.14,.24,brass,'z');pipe([10,4.53,70],[10,5.4,70],.29,brass);
 for(let j=0;j<3;j++){
  const [x,z,title]=racks[j];
  f.case(x,.52,z,2.92,1,1.45,blue);
  f.case(x,1.06,z,3.05,.17,1.56,wood);
  for(const s of [-1,1]){
   pipe([x+s*1.29,.1,z+.61],[x+s*1.29,2.48,z+.61],.057,brass);
   for(const y of [.3,.7])box(x+s*.69,y,z-.739,.58,.058,.048,brass);
  }
  plaque(scene,port,title,title.toUpperCase(),[x,2.25,z+.57],Math.PI,2.57,.51,ink);
 }
 f.finish();
}
function crate(scene,port,j,part){
 const [x,z]=racks[j],f=forge(scene,port,'Опись · '+j);
 f.case(x,1.46,z,1.42,.59,.86,wood);
 for(const s of [-1,1]){
  f.case(x+s*.54,1.47,z,.08,.616,.89,brass);
  for(const y of [1.31,1.58])f.pipe([x+s*.54,y,z-.45],[x+s*.54,y,z-.47],.029,ink);
 }
 f.case(x,1.78,z,1.46,.092,.89,'#b88048');
 f.hoop(x,1.44,z-.45,.26,.039,part?brass:ink,'z');
 return f.finish();
}
export function ports(scene,origin){
 const B=BABYLON,hub=new B.TransformNode('Архипелаг · рейд',scene);
 hub.position.copyFrom(origin);
 let model;
 const piers=berths.slice(1).map((b,j)=>{
  const port=new B.TransformNode(cargo[b.id][0],scene);port.parent=hub;
  port.position.set(b.x,b.y+deck,b.z);
  if(j===0){
   landing(scene,port,j);model=port.getChildMeshes();
  }else{
   // Use one set of buffers for the standard port fittings.
   for(const mesh of model)mesh.clone(mesh.name,port,true);
  }
  rock(scene,port,j);
  const crates=racks.map((_,k)=>crate(scene,port,k,cargo[b.id][3]===k));
  const station=landfall(scene,port,b.id);
  const goods=spare(scene,port,b.id,...racks[cargo[b.id][3]]);
  return {port,crates,station,goods};
 });
 const stage=new B.TransformNode('Сходни · два поручня',scene);stage.parent=hub;
 const k=forge(scene,stage,'Дубовый настил');
 for(let j=0;j<42;j++)k.box(0,-.078,j*.492,2.65,.145,.482,j%2?'#9d7241':'#c49561');
 for(const s of [-1,1]){
  k.bar([s*1.25,-.11,0],[s*1.25,-.11,20.33],.098,blue);
  for(let j=0;j<=10;j++)k.pipe([s*1.25,0,j*2.03],[s*1.25,1.08,j*2.03],.035,ink);
  for(const h of [.59,1.08])k.pipe([s*1.25,h,0],[s*1.25,h,20.33],.038,brass);
 }
 k.finish();
 const cable=forge(scene,hub,'Манильские швартовы');
 cable.pipe([0,0,0],[0,1,0],.083,wood);
 const lines=[cable.finish()];lines.push(lines[0].clone('Кормовой швартов',hub));
 const crew=buildGroundCrew(hub,'Смотритель',5,'porter',{flags:false});
 const dir=new B.Vector3();
 return {update(p,w,t){
  for(let j=0;j<piers.length;j++){
   const {port,station,crates,goods}=piers[j],active=j===p.index-1;
   port.setEnabled(Math.abs(port.position.x-p.x)<980);
   if(!port.isEnabled())continue;
   station(active?w:null,t);
   goods.setEnabled(active&&p.phase==='search'&&!!(p.opened&(1<<p.order[3])));
   for(let i=0;i<3;i++)crates[i].setEnabled(!active||!(p.opened&(1<<i)));
  }
  const h=p.to.y+deck;
  crew.root.setEnabled(p.moored);
  if(p.moored){
   crew.root.position.set(p.to.x+gate+2.32,h,p.to.z+36);
   crew.root.rotation.y=Math.PI;poseGroundCrew(crew,t,0,false);
  }
  const aboard=p.phase==='search'||p.phase==='return';
  stage.setEnabled(aboard||p.phase==='lines'&&p.rope>.65);
  stage.position.set(p.to.x+gate,h+.074,p.to.z+5.93);
  stage.scaling.z=aboard?1:Math.max(.001,(p.rope-.65)/.35);
  for(let i=0;i<2;i++){
   const line=lines[i],u=i?32:-12,off=i?42:-21;
   line.setEnabled(p.rope>0&&!(w.id==='friday'&&w.stage>0));if(!line.isEnabled())continue;
   const a=p.to.x+u,b=p.to.z+26.45;
   dir.set(p.x+off*Math.cos(p.yaw)-12*Math.sin(p.yaw)-a,p.y-p.to.y-.45,p.z+off*Math.sin(p.yaw)+12*Math.cos(p.yaw)-b);
   line.scaling.y=dir.length()*Math.min(1,p.rope*7);line.position.set(a,h+.6,b);
   line.rotationQuaternion??=B.Quaternion.Identity();
   B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,dir.normalize(),line.rotationQuaternion);
  }
 },dispose(){hub.dispose(false,true)}};
}
