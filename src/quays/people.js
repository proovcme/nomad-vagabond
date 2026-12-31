import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {forge} from '../refit/patina.js';
import {front,bar} from './plan.js';
import {shift,round} from './shops.js';

const jobs=[['traveller','leonie'],['fuel','keeper'],['porter','key'],['mechanic','plan'],['traveller','editor']];
const rosters=[[0,1,2,3,4],[4,3,2,1,0],[4,2,1,3,0],[0,3,1,2,4]];
const unit=t=>Math.max(0,Math.min(1,t));
export function neighbours(scene){
 const node=new BABYLON.TransformNode('Жители торговой пристани',scene),cast=[];
 function prepare(){
  if(cast.length===jobs.length)return;
  const [duty,character]=jobs[cast.length];
  const person=buildGroundCrew(node,'Пристань · '+character,cast.length%4,duty,{character});
  cast.push(person);
  if(cast.length===3||cast.length===2){
   const f=forge(scene,person.root,'Доставка в трактир');
   f.case(0,1.02,.37,.52,.33,.41,'#a66d46');
   f.box(0,1.02,.37,.039,.34,.422,'#e1c291');
   f.box(0,1.02,.37,.526,.338,.035,'#e1c291');
   person.box=f.finish();
  }
 }
 const V=BABYLON.Vector3;
 const grip={left:new V(),right:new V()};
 let last=-1;
 function step(t,area,stock,speaking,beat){
  prepare();
  if(t-last<.05&&t>=last&&cast.length===jobs.length)return;
  last=t;
  function pose(i,x,z,angle,walk,working=false,show=true,seated=false){
   // Rotate the roster between towns without retaining a separate rig per port.
   const pair=rosters[area.serial%rosters.length];
   const person=cast[pair[i]];
   if(!person)return;
   if(person.root.isEnabled(false)!==show)person.root.setEnabled(show);
   if(!show)return;
   person.seated=seated;person.root.position.set(x,seated?-.323:.04,z);person.root.rotation.y=angle;
   const carry=i===2&&!!stock.delivery;
   if(person.box)person.box.setEnabled(carry);
   if(carry){
    const m=person.root.computeWorldMatrix(true);
    V.TransformCoordinatesFromFloatsToRef(-.27,1,.33,m,grip.left);
    V.TransformCoordinatesFromFloatsToRef(.27,1,.33,m,grip.right);
   }
   const contact=carry?grip:{};
   poseGroundCrew(person,t+i,walk?1:0,working,{...contact,travel:walk?t*1.52:0,
    onErrand:walk||carry,attention:speaking===i?1:0,beat:speaking===i?beat:-1,duration:6});
  }
  for(const [i,role] of ['shop','pub'].entries()){
   const duty=shift(role,t),s=i?1:-1;
   pose(i,s*(front+bar+.86),s*4.44*duty.distance,duty.serving?-s*Math.PI/2:duty.coming===!!i?Math.PI:0,!duty.serving,true,duty.distance<1);
  }
  const route=round(t,area),elapsed=route.elapsed;
  const back=elapsed>15;
  const u=unit(back?(25-elapsed)/10:elapsed/12);
  pose(2,(u-.5)*17.38,-.644,back?-Math.PI/2:Math.PI/2,u>0&&u<1,true,route.on);
  // From the shore entrance to the counter and back. Workers start earlier,
  // newspaper readers stay after the last industrial shift.
  for(let i=3;i<5;i++){
   const k=i===3?-1:1,clock=(t+240)%720;
   const age=(clock+area.serial*2+i*19)%54;
   // Cross the threshold, turn toward the stool, take a seat, then retrace.
   if(i===4&&age>12&&age<36){
    const sitting=age>15&&age<33;
    const u=unit(Math.min(age-12,36-age)/3);
    pose(i,8.68-u*1.72,.64+u*1.95,sitting?0:age<15?-.72:2.42,!sitting,false,clock>=210&&clock<696,sitting);
    continue;
   }
   const away=age>35;
   const d=Math.min(age,48-age)*1.25;
   const street=d<7;
   const x=k*(street?.82:.82+Math.min(7.86,d-7));
   const z=street?7.64-d:.64;
   const angle=street?away?0:Math.PI:(away?-k:k)*Math.PI/2;
   pose(i,x,z,angle,street||d<14.86,false,clock>=(i===3?162:210)&&clock<(i===3?570:696)&&age<48);
  }
 }
 return {node,step};
}
