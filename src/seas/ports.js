import {transits,landmark,arcadeFront} from './atlantic.js';
import {freightCar,track,yardLength} from './tram.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {forge,releaseFittings} from '../refit/patina.js';
import {deck} from '../content/cruiserHull.js';
import {gate} from '../refit/passage.js';
import {block,crane,standard,arcade} from './street.js';
import {plaque} from '../props/shipInteriors.js';
import {installLiftPropellers} from '../props/liftPropellers.js';

const iron='#203547',jade='#225d5e',coal='#19272d',brick='#8a392c',ochre='#d49037',cream='#f2d8ab';
const manifest={...transits,
 tyne:['TYNE  •  COLLIERY  N° 4','Угольная биржа','coal'],
 dogger:['DOGGER  •  1936','Рыбный причал','fish'],
 esbjerg:['ESBJERG   •   FISKEHAL','Ледники','fish'],
 helgoland:['HELGOLAND  •  WEST','Маячная служба','coal']
};
function headgear(f,x,z,y,h){
 for(const s of [-1,1]){
  const t=z+s*3;
  f.bar([x-6,y,t],[x-2,y+h,t],.55,iron);
  f.bar([x+13,y,t],[x+2,y+h,t],.55,iron);
  for(let i=0;i<6;i++)for(const q of [-1,1]){
   const u=n=>[x+1+q*(6-n*.68),y+n*h/6,t];
   f.bar(u(i),[x+1-q*(6-(i+1)*.68),y+(i+1)*h/6,t],.18,brick);
  }
  f.hoop(x,y+h,t,8,.56,iron,'z');
  f.hoop(x,y+h,t,7,.21,ochre,'z');
  for(let k=0;k<8;k++)f.bar([x,y+h,t],[x+3.9*Math.sin(k*.785),y+h+3.9*Math.cos(k*.785),t],.12,iron);
  f.pipe([x+3,y+h+2.6,t],[x+26,y+6,t],.077,coal);
 }
 f.box(x,y+h-5,z,12,1.3,9,ochre);
 f.box(x,y+3,z,14,7,10,brick);
 f.box(x,y+6.6,z,14.4,.51,10.4,iron);
}
function tower(f,x,z,y){
 for(let i=0;i<7;i++){
  const h=y+4*i;
  f.pipe([x,h,z],[x,h+4,z],4.7-i*.31,i%2?brick:cream);
 }
 f.pipe([x,y+28,z],[x,y+29,z],4.46,iron);
 f.pipe([x,y+29,z],[x,y+33,z],2.65,'#ffb947');
 for(let i=0;i<10;i++){
  const u=x+2.78*Math.cos(i*.628),v=z+2.78*Math.sin(i*.628);
  f.pipe([u,y+28,z+(v-z)],[u,y+33,v],.14,iron);
 }
 f.oval(x,y+33.6,z,7.36,3.54,7.36,brick);
 f.pipe([x,y+34,z],[x,y+40,z],.14,ochre);
 f.cloth([x,y+40,z],[x+4.4,y+39.4,z+.44],1.53,cream);
}
function construction(scene,a,near){
 const node=new BABYLON.TransformNode(a.name+' · причальная улица',scene);
 node.position.set(a.x,a.y+deck,a.z);
 const f=forge(scene,node,a.name+' · застройка');
 const {end,id}=a,ground=(x,z)=>a.surface(x,z)-a.oy;
 const boxes=[];
 const floor=(x,z,w,d)=>{
  if(a.surface(x,z)==null)return null;
  const h=ground(x,z)+a.oy-a.y-deck;
  f.box(x,h-2,z,w+.96,4,d+.96,iron);
  f.box(x,h-.13,z,w+1,.32,d+1,cream);
  boxes.push({x,z,w:w+1,d:d+1});
  return h;
 };
 let trolley,hands;
 const [name,label,kind]=manifest[id];
 const home=id==='tyne'||id==='esbjerg';
 const count=home?7:4;
 for(const side of [-1,1])for(let i=0;i<count;i++){
  const x=gate+side*(i%2?14:13),z=end+14+i*12;
  if(Math.abs(x-a.box.x)<9&&Math.abs(z-a.box.z)<12)continue;
  const y=floor(x,z,10.45,10.91);
  if(y==null)continue;
  block(f,x,y,z,10.45,10.91,home?2+(i+(side>0?1:0))%3:1+i%2,i+(side>0?3:0),near,id);
  if(near&&transits[id])arcadeFront(f,id,x,y,z,side,i,boxes);
  else if(near)standard(f,x-side*5.91,y,z-4.61,-side);
 }
 for(let i=-3;i<=3;i++){
  const x=gate+i*22,z=end+(home?94:60)+Math.abs(i)*1.38;
  const y=floor(x,z,20,16);
  if(y==null)continue;
  if(!i&&transits[id])landmark(f,id,x,y,z,near);
  else if(id==='tyne'&&Math.abs(i)===1)headgear(f,x,z,y,i>0?41:33);
  else if(!i&&id==='tyne'){
   // Pithead clock, with a glazed lift shaft and a winding-house cornice.
   for(let j=0;j<4;j++)f.box(x,y+3.09+6*j,z,17-2*j,6.21,14-j,brick);
   for(let j=-3;j<=3;j++)f.box(x+j*1.14,y+10,z-7.02,.64,19,.49,j%2?iron:ochre);
   f.box(x,y+24,z,12,.84,13,iron);
   f.pipe([x,y+21,z-5],[x,y+21,z-5.8],2.42,cream);
   f.hoop(x,y+21,z-5.86,4.87,.27,iron,'z');
   hands=[1.29,1.76].map((r,i)=>{
    const hub=new BABYLON.TransformNode('Часы шахты',scene);
    hub.parent=node;hub.position.set(x,y+21,z-6-i*.12);
    const hand=forge(scene,hub,'Стрелка');hand.box(0,r/2,0,i?.099:.2,r,.086,iron);hand.finish();
    return hub;
   });
   for(let k=0;k<12;k++)f.box(x+1.98*Math.sin(k*Math.PI/6),y+21+1.98*Math.cos(k*Math.PI/6),z-5.9,.18,.28,.14,iron);
  }else if(!i&&id==='esbjerg'){
   for(let j=0;j<4;j++){
    f.rounded(x,y+2+j*4,z,22-j*2,4,12-j,cream);
    f.rounded(x,y+2.42+j*4,z,22.17-j*2,1.79,12.12-j,jade);
   }
   f.pipe([x,y+16,z],[x,y+30,z],.081,iron);
   f.cloth([x,y+30,z],[x+5,y+29.43,z-.72],2.23,brick);
  }else if(!i)tower(f,x,z,y);
  else block(f,x,y,z,20,16,id==='esbjerg'?4:2,i+4,near,id);
 }
 for(const s of [-1,1]){
  const x=gate+s*39,z=end+41;
  const h=floor(x,z,19,21);
  if(h==null)continue;
  crane(f,x,z,h,home?24:15,-s);
  if(id==='tyne'||id==='esbjerg')for(let j=0;j<2;j++){
   const u=x+s*(23+10*j),v=z+8;
   if(a.surface(u,v)==null)continue;
   const H=h+29+j*8;
   f.pipe([u,h-8,v],[u,H,v],2.12,brick);
   for(let i=0;i<3;i++)f.pipe([u,H-2-i*4,v],[u,H-i*4,v],2.2,i===0?iron:cream);
  }
  if(near&&kind==='fish')for(let i=0;i<5;i++){
   const u=x+s*(i-2)*3.2;
   f.box(u,h+.6,z-8,3,1.2,2,oak);
   for(let j=0;j<5;j++)f.oval(u,h+1.24,z-8.73+j*.37,2,.22,.35,'#93b7b2');
  }
 }
 if(near){
  const length=yardLength(id);
  if(kind)trolley=freightCar(scene,node,a,length);
  const start=end+.1;
  f.box(gate,-.056,start+length/2,15,.17,length,'#595854');
  for(const s of [-1,1]){
   const u=gate+s*5;
   f.box(u,.055,start+length/2,4.87,.11,length,'#928371');
   f.box(gate+s*2.7,.117,start+length/2,.27,.12,length,cream);
   f.box(track+s*.81,.05,start+length/2,.13,.06,length,iron);
   for(let j=0;j<length;j+=1.2)f.box(track+s*.59,.034,start+j,1.18,.021,.19,oak);
   for(let j=0;j<length;j+=2.6)f.box(u,.109,start+j,4.65,.017,.05,'#514845');
   for(let j=0;j<length-9;j+=15){
    const v=start+j+9;
    f.pipe([u,.12,v],[u,7.65,v],.11,iron);
    f.bar([u,6.51,v],[gate+s*3,7.55,v],.069,iron);
    f.pipe([u,7.54,v],[gate,7.54,v],.056,iron);
    f.oval(gate+s*2.16,7.24,v,.64,.56,.64,'#f5d490');
    f.oval(gate+s*2.16,7.52,v,1.08,.24,1.08,iron);
    if(j+15<length-9){
     f.pipe([u,7.52,v],[u,7.52,v+15],.048,coal);
     f.pipe([track+s*.72,7.52,v],[track+s*.72,7.52,v+15],.042,coal);
    }
   }
  }
  const n=new BABYLON.TransformNode(label,scene);
  n.parent=node;n.position.set(0,(a.surface(gate,end+6)??a.y+deck)-a.y-deck,end+6);
  const k=forge(scene,n,label);
  arcade(scene,n,k,gate,0,name);k.finish();
  const board=forge(scene,n,'Рама портового знака');
  board.box(gate,7.91,.145,7.63,1.32,.24,ochre);
  board.finish();
  plaque(scene,n,label,label.toUpperCase(),[gate,7.93,0],Math.PI,7.28,1.14,iron);
 }
 f.finish();
 const stock=[];
 if(near){
  if(kind)for(let i=0;i<12;i++){
   const x=gate-5-(i%3)*1.34,z=end+9+Math.floor(i/3)*1.6;
   const y=a.surface(x,z);
   if(y==null)continue;
   const k=forge(scene,node,label+' · партия');
   const h=y-a.y-deck;
   k.box(x,h+.48,z,1.22,1.13,1.28,oak);
   for(const s of [-1,1])k.box(x+s*.38,h+.52,z,.087,1.22,1.33,iron);
   k.box(x,h+1.14,z,1.16,.19,1.18,kind==='fish'?cream:coal);
   stock.push(k.finish());
  }
 }
 return {node,near,show(s,time){
  trolley?.(s.transfer[id],time);
  if(hands){
   hands[0].rotation.z=(time+240)*Math.PI/180;
   hands[1].rotation.z=time*Math.PI/15;
  }
  const amount=kind?s[id][kind]:0;
  for(let i=0;i<stock.length;i++)if(stock[i].isEnabled()!==(i<amount))stock[i].setEnabled(i<amount);
 },blocked:(u,v)=>trolley?.blocks(u,v)||boxes.some(b=>Math.abs(u-b.x)<b.w/2+.24&&Math.abs(v-b.z)<b.d/2+.24)||
 !!kind&&u<gate-4.21&&u>gate-8.39&&v>end+8&&v<end+15};
}
const oak='#94552f';
export function northernTraffic(world){
 const {scene,northPorts:ports}=world,active=new Map();
 const motors=[];
 let workers;
 let nextPose=0,lastPort;
 function duties(a,t,state){
  if(t<nextPose&&a===lastPort&&sceneRoot.isEnabled())return;
  lastPort=a;nextPose=t+.05;
  if(!workers)workers=['porter','mechanic','traveller','dispatch','fuel'].map((role,i)=>buildGroundCrew(sceneRoot,'Северная смена '+i,i%4,role));
  if(!sceneRoot.isEnabled())sceneRoot.setEnabled(true);
  sceneRoot.position.set(a.x,a.y+deck+.12,a.z+a.end);
  const dock=state.transfer[a.id],hour=((t+240)%720)/30;
  const job=yardLength(a.id)-6;
  for(const [i,person] of workers.entries()){
   const side=i%2?1:-1;
   // Early fish auction, pit shifts, the evening lamplighter. The signalman
   // comes back on duty for late arrivals, even after the port has closed.
   const start=[a.id==='dogger'?3:6,7,9,6,17][i];
   const present=(hour-start+24)%24<[10,10,9,14,12][i]||i===3&&!!dock;
   if(person.root.isEnabled(false)!==present)person.root.setEnabled(present);
   if(!present)continue;
   const home=14+i*6,post=[job,job-7,17,26,9][i];
   const span=Math.abs(home-post),journey=span/1.32;
   const cycle=journey*2+46,age=(t+17*i)%cycle;
   const elapsed=Math.max(0,Math.min(journey,age-5,cycle-5-age));
   const going=age<journey+6;
   const working=elapsed===journey;
   const z=home+Math.sign(post-home)*elapsed*1.32;
   const x=gate+side*(3.25+.28*(i%3));
   const walking=elapsed>0&&!working;
   person.root.position.set(x,0,z);
   person.root.rotation.y=walking?(going===(post>home)?0:Math.PI):side*(working?-1.56:1.56);
   poseGroundCrew(person,t+i,+walking,working,{travel:elapsed*1.32,lookDown:working?.21:0});
  }
 }
 const sceneRoot=new BABYLON.TransformNode('Северная смена',scene);
 for(const a of ports){
  const group=new BABYLON.TransformNode('Подъёмные винты · '+a.name,scene);
  group.position.set(a.ox,a.oy-17,a.oz);
  const m=new BABYLON.PBRMaterial('Подвеска · '+a.name,scene);
  m.albedoColor.set(.19,.13,.09);
  installLiftPropellers(group,[-1,1].map(s=>({x:s*a.radius*.39,offset:a.depth+14,radius:20,y:-5,anchorY:0,anchorZ:a.depth*.52})),{blade:m,mount:m});
  motors.push(group);
 }
 return {update(eye,state){
  let street;
  for(const a of ports){
   const d=Math.hypot(eye.x-a.ox,eye.z-a.oz);
   let old=active.get(a);
   const near=d<(old?.near?575:485);
   if(old&&(d>2100||old.near!==near)){
    releaseFittings(old.node);active.delete(a);old=null;a.blocked=()=>false;
   }
   if(!old&&d<1860){
    old=construction(scene,a,near);
    active.set(a,old);a.blocked=old.blocked;
   }
   old?.show(state,world.simTime);
   if(d<305)street=a;
  }
  if(street)duties(street,world.simTime,state);
  else if(sceneRoot.isEnabled())sceneRoot.setEnabled(false);
 },dispose(){sceneRoot.dispose();for(const v of active.values())releaseFittings(v.node);for(const n of motors)releaseFittings(n)}};
}
