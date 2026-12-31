import {node,post,signal,emissive,red,green,gold,steel,cream,light,black} from './steel.js';
import {forge} from '../refit/patina.js';
import {joint,passage} from './control.js';
import {plaque} from '../props/shipInteriors.js';
function land(f,x,y,z,r,depth,k){
 const B=BABYLON,positions=[],indices=[],normals=[],colors=[];
 const rings=[[.04,-1],[.39,-.71],[.63,-.54],[.87,-.16],[1,-.03],[.99,0],[0,.001]];
 for(const [j,[radius,h]] of rings.entries())for(let i=0;i<46;i++){
  const a=i*Math.PI/23,u=(1+.09*Math.sin(k+a*7)+.043*Math.sin(19*a))*radius;
  const n=positions.length/3,m=n-i+(i+1)%46;
  positions.push(x+r*u*Math.cos(a),y+depth*h*(1+.1*Math.sin(13*a+k)),z+r*u*.88*Math.sin(a));
  const q=(j>4?.86:j===4?.57:.22)*(.8+.18*Math.sin(a*8+k));
  colors.push(.8*q,q,q,1);
  if(j)indices.push(n-46,n,m,m,m-46,n-46);
 }
 B.VertexData.ComputeNormals(positions,indices,normals);
 f.shape({positions,indices,normals,tint:colors},0,0,0,'#c7cace');
}
function ridge(f,x,y,z,r,h,i){
 const positions=[],indices=[],normals=[],tint=[];
 // Crumpled ridgelines with a broken snowline on the windward faces.
 for(let j=0;j<=11;j++){
  const t=j/11;
  for(let k=0;k<36;k++){
   const a=k*Math.PI/18,p=Math.sin(5*a+i)+.59*Math.cos(11*a+i*43);
   const v=r*(1-t)*(.86+.19*p+.094*Math.sin(j*3+k*16));
   const H=h*(t+Math.sin(t*Math.PI)*(.09*Math.cos(a*4+i)+.06*Math.sin(j*14+k*7)));
   const n=positions.length/3,m=n-k+(k+1)%36;
   positions.push(x+v*Math.cos(a)+r*(.11*Math.sin(t*7)+t*.51*Math.cos(i)),y+H,z+v*.63*Math.sin(a));
   const snow=H/h>.63+.14*Math.sin(k*7+i)+.12*Math.cos(3*a);
   const c=snow?.89:.14+.05*p+.058*Math.sin(k*73);
   tint.push(c*.81,c*.94,c*1.1,1);
   if(j)indices.push(n-36,n,m,m,m-36,n-36);
  }
 }
 BABYLON.VertexData.ComputeNormals(positions,indices,normals);
 f.shape({positions,normals,indices,tint},0,0,0,'#e1e6e9');
}
function station(scene,parent,s){
 const n=node(scene,parent,'Свод перрона',s*61,0,37);
 const f=forge(scene,n,'Вокзал на изломе');
 f.box(0,-2.14,1,111,4.24,27,steel);
 for(let j=-4;j<=4;j++){
  const x=j*11;
  for(const side of [-1,1]){
   const z=side*9;
   f.bar([x,-1,z],[x,8,z],.18,green);
   f.bar([x,6,z],[x,9,z*.68],.15,green);
   f.bar([x,8,z],[x,13,0],.18,gold);
   f.bar([x,8,z],[x,8,0],.12,steel);
   f.bar([x,8,z*.5],[x,10.5,z*.5],.097,green);
   for(let i=0;i<4;i++)f.bar([x,8+i*1.25,z*(1-i/4)],[x,8+(i+1)*1.25,z*(1-(i+1)/4)],.185,green);
   f.oval(x,7.44,z*.7,.75,.73,.75,light);
  }
 }
 for(const d of [-1,1]){
  for(let i=0;i<=6;i++){
   if(i%3===2&&s>0)continue;
   f.box(0,8.15+i*.83,d*(9-i*1.5),89,.24,1.53,i%2?'#364952':'#698894');
  }
  f.box(0,7.97,d*9,91,.58,.49,green);
 }
 for(let i=0;i<4;i++){
  const w=19-i*3;
  f.box(s*12,4+i*8,15,w,8,12,cream);
  f.box(s*12,6+i*8,15,w+.16,2.4,12.18,steel);
  for(let a=-2;a<=2;a++)f.box(s*12+a*1.78,6+i*8,8.84,.93,2.06,.22,light);
 }
 f.pipe([s*12,25,8],[s*12,25,9],4.7,green);
 f.pipe([s*12,25,7.89],[s*12,25,8],4,cream);
 for(let j=0;j<12;j++)f.box(s*12+3.46*Math.sin(j*.524),25+3.46*Math.cos(j*.524),7.83,.26,.36,.15,steel);
 f.bar([s*12,25,7.69],[s*12+1.62,26,7.69],.14,steel);
 f.bar([s*12,25,7.58],[s*12-1.42,22.26,7.58],.11,red);
 f.finish();
 plaque(scene,n,'Станция',s>0?'P A M P A':'L A   Q U I N T A',[-s*31,7.55,-9.41],Math.PI,18,2.14,green);
}
function wagon(scene,parent,i){
 const n=node(scene,parent,'Вагон '+i),f=forge(scene,n,'Клёпаная рама');
 f.box(0,1,0,14,.62,3.25,steel);
 for(const s of [-1,1]){
  for(const j of [-5.62,-4.18,4.18,5.62]){
   f.pipe([j,.68,s*.69],[j,.68,s*1.19],.52,black);
   f.pipe([j,.68,s*1.19],[j,.68,s*1.23],.28,gold);
  }
  f.box(6.78*s,1.39,0,.29,.26,3.41,red);
 }
 if(!i){
  f.pipe([-6,2.83,0],[6,2.83,0],1.53,'#afc2bd');
  for(const s of [-1,1]){
   f.oval(s*6,2.83,0,2.12,3,3,'#a5bdbc');
   for(let j=1;j<=3;j++)f.hoop(j*s*1.77,2.83,0,3.09,.13,steel);
  }
 }else{
  f.rounded(0,2.99,0,13.47,3.43,3.15,i===1?red:green);
  f.rounded(0,4.78,0,13.64,.52,3.34,steel);
  for(const s of [-1,1]){
   f.box(0,2.25,s*1.584,13.21,.087,.089,cream);
   for(let j=-4;j<=4;j++){
    f.box(j*1.34,3.54,s*1.58,1.14,1.35,.17,black);
    f.box(j*1.34,3.54,s*1.69,.99,1.18,.06,j%4?light:steel);
    f.box(j*1.34,3.9,s*1.75,1.06,.069,.081,steel);
   }
  }
  if(i===1)for(let j=-4;j<=4;j+=2)f.pipe([j,4.8,0],[j,7.17,0],.09,black);
  if(i===1)f.pipe([-4,7.21,0],[4,7.21,0],.083,black);
 }
 f.finish();return n;
}
export function mountains(scene,base){
 const f=forge(scene,base,'Кордильеры');
 for(let i=0;i<16;i++){
  const x=(i-8)*183,z=580+161*Math.sin(i*42),h=168+191*Math.cos(i*13.9)**2;
  land(f,x,-42,z,163,348,i);ridge(f,x,-44,z,185,h,i);
 }
 for(let j=0;j<8;j++){
  const x=(j%2?-1:1)*(392+j*32),z=78+67*j;
  land(f,x,-12,z,97,163,j);ridge(f,x,-12,z,82,94+31*j,j);
 }
 // Broken viaduct beyond the two remaining spans.
 for(let j=0;j<22;j++){
  if(j%7===2)continue;
  const x=88-j*15,z=75+j*18,h=13+j*3;
  for(const s of [-1,1]){
   f.bar([x+s*8,-90,z],[x+s*3,h,z],.84,steel);
   for(let i=0;i<6;i++)f.bar([x+s*4,h-16*i,z],[x-s*4,h-16*i-16,z],.31,red);
  }
  f.bar([x,h,z],[x-15,h+3,z+18],2.08,black);
 }
 f.finish();
 const right=node(scene,base,'Восточный массив');
 for(const s of [-1,1]){
  const parent=s>0?right:base;
  station(scene,parent,s);
  const g=forge(scene,parent,'Каменный откос');
  land(g,s*97,-4,76,82,190,s);
  if(s>0)land(g,165,-5,61,46,99,3);
  g.box(112*s,-2,34,152,3,11,steel);
  for(let i=0;i<180;i++)g.box(s*(5+i),.04,37,.23,.17,3.42,'#71493b');
  for(const d of [-1,1])g.box(s*95,.195,37+d,180,.21,.156,cream);
  g.finish();
 }
 const bridge=node(scene,base,'Компенсатор',0,0,37),k=forge(scene,bridge,'Стыковой пролёт');
 k.box(0,-.44,0,10,.88,4.1,red);
 for(const s of [-1,1]){
  k.box(0,.192,s,10,.21,.156,cream);
  k.box(0,-.99,s*1.95,10,.27,.25,steel);
  for(let j=0;j<5;j++)k.bar([-5+2*j,-.97,s*1.96],[-3+2*j,0,s*1.96],.12,gold);
 }
 k.finish();
 const dial=post(scene,base,-13,'OESTE');post(scene,base,178,'ESTE');
 const cabin=forge(scene,base,'Будка № 5');
 cabin.box(178,3,41,12,6,6,red);cabin.box(178,6,41,13,.44,7,steel);
 for(let j=-2;j<=2;j++){
  cabin.box(178+j*2.15,3.8,37.88,1.98,2.4,.16,black);
  cabin.box(178+j*2.15,3.8,37.75,1.81,2.2,.12,light);
 }
 cabin.box(178,2,37.57,2.3,4,.32,green);
 for(let j=0;j<12;j++)cabin.oval(183-j*.34,.37,37,.34,.55,.34,steel);
 cabin.finish();
 plaque(scene,base,'Будка','PAMPA   /   N° 5',[178,5.51,37.41],Math.PI,6,.86,green);
 const set=signal(scene,base,-5,0,25),cars=[0,1,2].map(i=>wagon(scene,base,i));
 const dots=forge(scene,base,'Огни аварийного створа');
 for(let i=0;i<60;i++)for(const s of [-1,1]){
  dots.oval(-13+s*13,3+i*1.47,49+i*9,1.49,1.31,1.32,i%3?light:'#ff6042');
 }
 const path=emissive(dots.finish(),1.9);
 return (m,t)=>{
  const j=joint(m,t),offset=j.gap-10;
  right.position.set(offset,j.height,0);
  bridge.position.x=offset/2;bridge.position.y=j.height/2;
  bridge.scaling.x=Math.hypot(j.gap,j.height)/10;bridge.rotation.z=Math.atan2(j.height,j.gap);
  dial(j.error/8,m.trim/1.5-1,(j.gap-10)/3);
  set(m.run!=null||m.cars===3);path.setEnabled(m.cars===3);
  for(const [i,n] of cars.entries()){
   const u=i<m.cars?1:i===m.cars?passage(m,t):0;
   const x=-19-i*15.3+u*(2-u)*116;
   n.position.set(x+(u===1?offset:0),j.height*Math.max(0,Math.min(1,x/10+.5)),37);
  }
 };
}
