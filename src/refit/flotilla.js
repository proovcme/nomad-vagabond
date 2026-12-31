import {arcade,block,crane,standard} from '../seas/street.js';
import {forge,releaseFittings} from './patina.js';
import {fittings,plaque} from '../props/shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {gate} from './passage.js';
import {wreckPort,fleet,lodgings,bilge,station} from './wrecks.js';

const iron='#1b303a',rust='#933f29',gold='#ecaa43',wood='#986340',cream='#eed5a6',jade='#2b6166';
const anchorage=wreckPort();
function group(scene,parent,name){
 const root=new BABYLON.TransformNode(name,scene);
 root.parent=parent;
 if(!parent)root.position.set(anchorage.x,anchorage.oy,anchorage.z);
 return root;
}
// Loft the keel, bilge and deck at common stations, using the same sheer
// in both detail levels. One indexed batch for all the ship plating.
export function hulk(f,a,near){
 const {x,z,l,b,h,skin}=a,N=near?36:14;
 const bands=[[0,1],[.06,1],[.095,1.012],[.38,.99],[.65,.91],[.85,.68],[.96,.41],[1,0]];
 function strip(y,u,Y,U,color){
  const positions=[],indices=[],normals=[];
  for(let i=0;i<=N;i++){
   const t=2*i/N-1,k=b*bilge(t);
   positions.push(l*t,-y*h,k*u,l*t,-Y*h,k*U);
   const v=i*2;
   if(i)indices.push(v-2,v,v-1,v-1,v,v+1);
  }
  BABYLON.VertexData.ComputeNormals(positions,indices,normals);
  f.shape({positions,indices,normals},x,0,z,color);
 }
 strip(0,-1,0,1,wood);
 for(let j=1;j<bands.length;j++){
  const [y,u]=bands[j-1],[Y,U]=bands[j],c=j===2?gold:j<5?skin:j===5?rust:'#63392f';
  strip(y,u,Y,U,c);strip(Y,-U,y,-u,c);
 }
 for(const s of [-1,1]){
  f.box(x+s*l,-h*.5,z,.1,h,.041*b,iron);
  if(!near)continue;
  for(let i=-9;i<=9;i++){
   const v=z+s*(b*bilge(i/12)+.02);
   f.oval(x+i*l/12,-2.36,v,.88,.86,.27,iron);
   f.oval(x+i*l/12,-2.36,v+s*.07,.62,.62,.21,(i+4)%3?cream:jade);
  }
 }
}
function silhouette(scene,root,near){
 const f=near?forge(scene,root,'Клёпка и такелаж'):fittings(scene,root,'Рейд · дальний план');
 for(const a of fleet){
  hulk(f,a,near);
  const {x,z,l,stack}=a;
  for(let i=0;i<stack;i++){
   const u=x+i*19,H=i?19:stack===2?22:14;
   f.bore([u,0,z],[u,H,z],1.48,rust,1.24);
   f.pipe([u,H-4,z],[u,H-2,z],1.53,cream);
   f.bore([u,H-2,z],[u,H+.2,z],1.59,iron,1.24);
   if(near)for(let y=1;y<H-4;y+=2)f.hoop(u,y,z,3,.093,iron,'y');
  }
  for(const s of [-1,1]){
   const u=x+s*l*.78,H=s>0?24:31;
   f.pipe([u,0,z],[u,H,z],.23,wood);
   for(let j=1;j<=3;j++){
    const y=H-j*4,d=(4+j*1.6)*(stack?.48:1);
    f.pipe([u,y,z-d],[u,y,z+d],.108,iron);
    if(!stack){
     for(let k=0;k<8;k++){
      const point=t=>[u+.28*Math.sin(t*Math.PI),y-.13,z-d+2*d*t];
      f.cloth(point(k/8),point((k+1)/8),.6+((k+3*j)%7)*.34,cream);
     }
    }
   }
   for(const t of [-1,1])f.pipe([u,H-.2,z],[x+s*l*.53,0,z+t*a.b*.85],.053,iron);
   f.pipe([u,H-3,z],[x+s*l*.988,0,z],.065,iron);
   if(s<0)f.pipe([u,H,z],[x+l*.78,24,z],.048,iron);
   f.cloth([u,H,z],[u+3,H-.34,z+.65],1.51,s<0?rust:gold);
  }
 }
 // Salvage ring. Two heeled freighters and a little tug lashed athwartships.
 for(const [x,z,l,b,h,rot] of [[-84,103,43,8,11,.45],[48,155,48,8,12,-.31],[78,63,24,6,6,-.19]]){
  const node=group(scene,root,'Брошенный пароход');
  node.position.set(x,-5,z);node.rotation.x=rot;node.rotation.z=rot*.4;
  const k=fittings(scene,node,'Покинутые надстройки');
  hulk(k,{x:0,z:0,l,b,h,skin:rot>0?'#42332f':iron},false);
  k.rounded(-6,2,0,23,4,b*1.37,cream);
  k.rounded(-9,5,0,12,2,b,wood);
  k.pipe([-5,4,0],[-4,17,0],1.7,rust);
  for(const s of [-1,1]){
   k.pipe([l*.74*s,0,0],[l*.68*s,19,0],.21,iron);
   k.pipe([l*.68*s,19,0],[l*.95*s,0,0],.082,iron);
  }
  k.finish();
  f.pipe([x,-4,z],[x*.45,-3,z<80?66:z>134?128:96],.36,wood);
 }
 let serial=0;
 for(const {x,z,w,d,levels,side,dir} of lodgings){
  const n=Math.max(1,Math.floor(w/9)),span=w/n;
  for(let i=0;i<n;i++){
   const h=Math.max(1,levels+(i+serial)%3-1+(i===0?1:0));
   block(f,x+side*((i+.5)*span-w/2),0,z,span-.075,d,h,serial++,near);
  }
 }
 crane(f,-20,96,0,15,1);crane(f,38,96,0,12,-1);
 // Salvaged gas cells, suspension cables and bracing between the keels.
 for(const s of [-1,1]){
  const u=s*55;
  f.oval(u,39,99,66,14,14,s<0?'#b4a07c':'#71898a');
  for(const j of [-2,-1,0,1,2]){
   if(near)f.hoop(u+j*11,39,99,14*Math.sqrt(1-(j/3)**2),.23,wood);
   for(const t of [-1,1])f.pipe([u+j*11,38,99+6*t],[u*.55+j*4,0,97+30*t],.094,iron);
  }
  f.bar([gate+s*23,-6,66],[gate+s*23,-6,128],.55,iron);
  for(const v of [66,96])f.pipe([gate+s*21,-1,v],[gate+s*25,-11,v+32],.27,wood);
 }
 f.finish();
}
function street(scene,root){
 const f=forge(scene,root,'Переходы, бельё и лавки');
 const lamps=fittings(scene,root,'Окна машинного отделения');
 for(const {x,z,w,d,levels,side,dir} of lodgings){
  const u=x-side*(w/2+.03);
  const sign=z<81?(side>0?'CAFÉ   DES   QUAIS':'BUREAU   DE   POSTE'):z<110?(side>0?'ATELIER  •  318':'TRANSIT'):side>0?'BAINS':'EAU  DOUCE';
  if(dir===-1){
   f.box(u-side*.44,3.8,z,.223,.88,4.78,iron);
   plaque(scene,root,'Shop '+sign,sign,[u-side*.57,3.8,z],-side*Math.PI/2,4.54,.75,side>0?rust:jade);
   standard(f,u-side*2.67,0,z-2.2,-side);
  }
  f.pipe([u,0,z],[u,3*levels+.7,z],.085,wood);
  const marine=z>81,stores=z<81&&side===-1;
  if(marine||stores){
   const X=u-side*1.04;
   f.box(u-side*.85,.11,z,1.77,.2,4.32,iron);
   if(z>110){
    // Laundry cistern with a siphon, riveted bands and hose reel.
    f.pipe([X,.2,z],[X,2.19,z],.76,jade);
    for(const y of [.22,.42,1.9,2.2])f.hoop(X,y,z,1.53,.083,gold,'y');
    f.pipe([X,2.12,z],[X,3.8,z],.134,iron);
    f.pipe([X,3.8,z],[u,3.8,z],.134,iron);
    for(let i=0;i<6;i++)f.hoop(X+i*.074,.82,z+1.38,1.07,.086,wood);
   }else if(marine&&side>0){
    // Salvaged screw mounted on a bench in front of the repair shop.
    f.case(X,.5,z,1.26,.9,3.8,jade);
    f.bore([X,1.79,z],[X-side*.61,1.79,z],.34,gold,.129);
    for(let i=0;i<3;i++){
     const a=i*2*Math.PI/3+.23;
     f.oval(X,1.79+.64*Math.cos(a),z+.64*Math.sin(a),.28,.69,.66,gold);
    }
    for(const t of [-1,1])f.pipe([X,.91,z+t*.7],[X,1.74,z],.09,iron);
   }else{
    for(let i=0;i<3;i++){
     const Z=z-1.37+i*1.37;
     f.case(X,.79,Z,1.21,1.17,1.27,wood);
     for(const t of [-1,1])f.box(X,.79,Z+t*.41,1.25,1.21,.08,iron);
     if(i!==1){
      f.pipe([X,1.4,Z],[X,2.4,Z],.56,rust);
      for(const y of [1.48,2.32])f.hoop(X,y,Z,1.13,.062,iron,'y');
     }
    }
   }
   continue;
  }
  for(let i=0;i<10;i++){
   const h=3.36-i*.102;
   f.box(u-side*(i+.5)*.19,h-.05,z,.22,.078,4.52,i%2?rust:cream);
  }
  for(const t of [-1,1])f.pipe([u-side*1.86,0,z+t*1.96],[u-side*1.86,2.4,z+t*1.96],.052,iron);
  f.case(u-side*.85,.52,z,1.37,1.04,3.8,wood);
  for(let i=0;i<8;i++){
   f.oval(u-side*1.13,1.19,z-1.42+i*.42,.29,.29,.32,i%3?gold:rust);
   f.box(u-side*1.56,.54,z-1.56+i*.44,.054,.89,.394,i%2?wood:'#b5885a');
  }
 }
 for(const {x,z,b,l} of fleet){
  for(const s of [-1,1]){
   const v=z+s*(b-.48);
   for(const t of [-1,1]){
    const X=gate+2*t,X2=x+t*l*.34;
    if((X2-X)*t<=0)continue;
    for(const y of [.53,1.06])f.pipe([X,y,v],[X2,y,v],.04,iron);
    for(let i=0;i<8;i++)f.pipe([X+(X2-X)*i/8,0,v],[X+(X2-X)*i/8,1.06,v],.05,jade);
   }
  }
  // Individual timber runs, caulked seams and two brass guide strips.
  const planks=['#825237','#915934','#8f623e','#9a6844','#81503a'];
  for(let j=0;j<2*b/.32-1;j++){
   const v=z-b+.33+j*.32;
   const L=Math.min(13,l*(1-(Math.abs(v-z)/b)**(1/.69))**(1/3.6)-Math.abs(gate-x)-1);
   if(L<2)continue;
   f.box(gate,.008,v,L*2,.021,.312,planks[(j*31+j%3)%5]);
  }
  for(const s of [-1,1])f.box(gate+s*1.38,.023,z,.057,.017,2*b-.35,gold);
  if(z!==96)continue;
  for(let i=0;i<17;i++){
   const point=j=>[gate-6+j*.75,6.8-2.23*Math.sin(j/16*Math.PI),z+2.55];
   if(i<16)f.pipe(point(i),point(i+1),.027,iron);
   if(i>0&&i<16){
    const [u,y,v]=point(i);
    f.cloth([u,y,v],[u+.59,y-.12,v+.13],i%4?.69:1.26,[cream,jade,rust,gold][i%4]);
   }
  }
  for(const t of [-1,1])f.pipe([gate+t*6,0,z+2.55],[gate+t*6,7.12,z+2.55],.089,wood);
 }
 for(const x of [gate-3,gate+3]){
  for(let j=0;j<4;j++){
   const z=62+j*2.77;
   f.box(x,.044,z,.069,.043,2.77,cream);
   f.box(x,.044,z,.33,.041,.08,cream);
  }
 }
 for(const [a,b] of [[74,86],[106,120]]){
  const N=(b-a)*2;
  for(let i=0;i<N;i++)f.box(gate,-.09,a+.25+i*.5,4,.22,.486,i%2?'#b4845a':wood);
  for(const s of [-1,1]){
   const u=gate+s*1.86;
   f.bar([u,-.28,a],[u,-.28,b],.16,iron);
   for(let i=0;i<=N;i+=4)f.pipe([u,-.38,a+i*.5],[u,1.07,a+i*.5],.063,jade);
   for(const y of [.51,1.06])f.pipe([u,y,a],[u,y,b],.045,gold);
  }
 }
 arcade(scene,root,f,gate,73,'LA   CITÉ   DES   ÉPAVES');
 const {stamp:A,signal:S}=station;
 // Street ends at the transverse bulkhead of the old stern.
 for(let i=-3;i<=3;i++)lamps.oval(gate+i*1.04,5.84,72.23,.11,.13,.11,cream);
 f.case(gate,1.8,131.65,11.9,3.61,.71,jade);
 f.rounded(gate,3.62,131.5,12.41,.2,1.48,iron);
 for(let i=-4;i<=4;i++){
  const u=gate+i*1.21;
  f.hoop(u,2.28,131.25,.84,.098,gold,'z');
  lamps.pipe([u,2.28,131.22],[u,2.28,131.31],.39,cream);
  for(let j=0;j<7;j++)f.oval(u-.55,.29+j*.49,131.28,.075,.075,.048,iron);
 }
 for(const s of [-1,1]){
  f.pipe([gate+4*s,.23,131.05],[gate+4*s,4.39,131.05],.094,rust);
  if(s<0)for(const h of [.3,1.2,3.33])f.pipe([gate-5.8,h,131.19],[gate+5.8,h,131.19],.06,wood);
 }

 f.bar([A.x,-.4,A.z],[A.x,3.8,A.z],.34,rust);
 for(const t of [-1,1])for(let i=0;i<13;i++)f.oval(A.x+t*.25,.2+i*.28,A.z-.347,.098,.098,.08,iron);
 f.case(S.x,1,S.z,1.15,2,.61,jade);
 f.bore([S.x,1.38,S.z-.3],[S.x,1.38,S.z-.51],.31,gold,.19);
 f.bar([S.x,1.14,S.z-.46],[S.x+.33,.78,S.z-.66],.062,iron);
 f.oval(S.x+.33,.78,S.z-.66,.23,.23,.23,rust);
 for(const t of [-1,1]){
  f.pipe([gate+t*3.1,0,131],[gate+t*.57,15,131],.172,iron);
  for(let i=2;i<6;i++)f.bar([gate+t*(3.1-i*.42),i*2.5,131],[gate-t*(2.68-i*.42),i*2.5+2.5,131],.075,rust);
 }
 f.box(gate,15,131,4,.32,4,jade);
 f.oval(gate,18,131,4.04,1.43,4.04,rust);
 f.pipe([gate,15,131],[gate,17.92,131],1.39,iron);
 f.box(gate,4.21,131,7,.99,.21,jade);
 f.finish();
 for(const [text,u,y,v,w,h] of [['БРОДЯГА   •   318',gate,4.21,130.877,6.93,.89],['⚓  318',A.x,1.51,A.z-.42,.62,.27],['МАЯК',S.x,1.86,S.z-.32,.91,.26]])
  plaque(scene,root,'Регистр '+text,text,[u,y,v],Math.PI,w,h,iron);
 const windows=lamps.finish();
 windows.material.emissiveColor.set(.25,.135,.034);
 const lamp=fittings(scene,root,'Огонь маяка');
 lamp.pipe([gate,15.38,131],[gate,17.24,131],1.45,cream);
 lamp.oval(S.x,1.42,S.z-.46,.46,.46,.29,cream);
 for(const s of [-1,1])for(let i=0;i<8;i++)lamp.oval(gate+s*1.88,1.13,106+i*2,.24,.25,.24,gold);
 const beacon=lamp.finish();
 beacon.material.emissiveColor.set(1,.65,.25);
 return {beacon,windows};
}
// The far silhouette and the street are mutually exclusive. Keep only a
// small reusable pair of rigged figures, sharing the normal crew wardrobe.
function residents(scene){
 const node=group(scene,null,'Смена со «Сцепки»');
 const post=buildGroundCrew(node,'Старший почтальон',1,'traveller');
 post.root.position.set(gate-3.1,0,66.4);post.root.rotation.y=2.4;
 const fitter=buildGroundCrew(node,'Клепальщик',2,'mechanic');
 const publicans=['porter','fuel','dispatch','traveller'].map((role,i)=>{
  const person=buildGroundCrew(node,'Сосед '+i,i,role);
  person.root.position.set(gate+(i%2?1:-1)*3.24,0,[60,69,101,125][i]);
  person.root.rotation.y=i%2?1.26:-1.26;
  return person;
 });
 return {node,step(t){
  for(const [i,v] of publicans.entries())poseGroundCrew(v,t+i,0,i===2);
  poseGroundCrew(post,t,0,false);
  const a=t*.22;
  fitter.root.position.set(gate-3.45-2.7*(1+Math.cos(a)),.01,96);
  fitter.root.rotation.y=Math.atan2(Math.sin(a),.22*Math.cos(a));
  poseGroundCrew(fitter,t,Math.abs(Math.sin(a)),false,{travel:2.7*(1-Math.cos(a))});
 }};
}
export function updateFlotilla(world,eye){
 if(!eye||!world.channel)return;
 const d=Math.hypot(eye.x-anchorage.x,eye.z-anchorage.oz,eye.y-anchorage.oy);
 const old=world.wreckCell;
 if(!old&&d>1450)return;
 const near=d<(old?.near?460:360);
 if(old&&(d>1720||old.near!==near)){
  releaseFittings(old.node);world.wreckCell=null;
  world.wreckCrew?.node.setEnabled(false);
 }
 if(!world.wreckCell){
  if(d>1450)return;
  const node=group(world.scene,null,'Сцепка');
  silhouette(world.scene,node,near);
  world.wreckCell={node,near,street:near?street(world.scene,node):null};
 }
 if(!near)return;
 const {beacon,windows}=world.wreckCell.street;
 const lit=world.wreckSignal==='light';
 if(beacon.isEnabled()!==lit)beacon.setEnabled(lit);
 const glow=world.wreckSignal==='dark'?.75:.22;
 if(windows.material.emissiveColor.r!==glow)windows.material.emissiveColor.set(glow,glow*.52,glow*.14);
 if(d<156){
  const crew=world.wreckCrew??=residents(world.scene);
  if(!crew.node.isEnabled())crew.node.setEnabled(true);
  crew.step(world.simTime);
 }else if(world.wreckCrew?.node.isEnabled())world.wreckCrew.node.setEnabled(false);
}
