import {ropeway} from './ropeway.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {kit,node,rail,iron,sand,sea,ink,red,gold,rust,sign} from '../park/eastKit.js';
import {buildGeneratedIsland} from '../islandGenerator.js?v=mission1';
import {shine} from '../under/town.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {mill} from './rouge.js';
import {tram,bee} from './vehicles.js';

const sides=[-1,1],wine='#962533',chalk='#f3dfaf',slate='#25394c',teal='#106163';
function houses(f,l,x,z,i){
  const h=12+i%4*3.1;
  f.box(x,h/2,z,10.8,h,12,[chalk,'#cf8561','#c3b491','#91a3a2'][i%4]);
  for(const y of [3.4,h-.2])f.box(x,y,z,11,.54,12.76,sand);
  f.box(x,h+1.24,z,10.88,2.4,11.44,slate);
  f.box(x,h+2.7,z,10.67,.67,8.35,ink);
  f.box(x+3,h+3.26,z,1.3,3.8,1.5,rust);
  for(const d of sides){
    for(let j=0;j<4;j++){
      const a=x-3.84+j*2.56;
      for(let y=1.63;y<h;y+=3){
        f.box(a,y,z+d*6,1.49,2.18,.16,slate);
        if((j+Math.floor(y)+i)%4)l.box(a,y,z+d*6.11,1.08,1.68,.09,'#ffdea2');
        f.box(a,y-1.11,z+d*6.16,1.71,.19,.39,cream);
      }
      f.box(a,h+1.26,z+d*5.74,1.25,1.51,.85,sand);
      f.box(a,h+1.3,z+d*6.22,.93,1.17,.11,ink);
      f.box(a,3.53,z+d*6.74,2.54,.21,1.92,j%2?chalk:wine);
    }
    f.box(x,h-3.21,z+6.53*d,10.66,.24,1.16,ink);
    rail(f,x,h-3.13,z+7*d,10.66);
  }
  if(i%3===0){
    f.pipe([x,h,z],[x,h+5,z],4.64,cream);
    f.oval(x,h+5,z,10,9,10,teal);
    f.pipe([x,h+7,z],[x,h+13,z],.163,gold);
    l.oval(x,h+13,z,.59,.78,.59,sand);
  }
}
const cream='#f7e5bf';
function towers(base,owned){
  const f=kit(base,'Каменные устои'),lights=kit(base,'Сигналы');
  for(const s of sides){
    const rock=node(base,'Утёс',s*111,-7,0);
    owned.push(buildGeneratedIsland(base.getScene(),{seed:'Blanche'+s,style:'industrial',radiusX:39,radiusZ:40,depth:58,topY:-1,parent:rock,fractured:true}));
    f.box(109*s,-5,0,72,10,51,iron);f.box(109*s,-1,0,72.23,1.68,52,sand);
    for(const z of [-18,18]){
      const x=83*s;
      f.box(x,27,z,9,55,7,teal);
      for(let j=0;j<4;j++){
        f.box(x,54+j*2,z,11-j*2,2,9-j*1.6,j%2?sand:wine);
        f.box(x-3+j*2,26,z,1.14,54,8.11,brass);
        lights.box(x-3+j*2,26,z, .54,52,8.29,cream);
      }
      f.oval(x,62,z,5,7,5,slate);
      f.pipe([x,63,z],[x,73,z],.28,gold);lights.oval(x,73,z,1,1,1,cream);
      for(const d of sides)f.bar([x+d*3,40,z],[x+d*9,0,z],.87,wine);
      for(let j=0;j<4;j++)f.pipe([x,53-j*3,z],[(129+j*4)*s,0,z],.18,slate);
      // The service arch beneath the street supports the central pivot.
      const pt=i=>[s*i*7,-7-i*i*.245,z];
      for(let i=0;i<12;i++){
        const a=pt(i),b=pt(i+1),c=[a[0],a[1]-5,a[2]],d=[b[0],b[1]-5,b[2]];
        f.bar(a,b,1.1,teal);f.bar(c,d,.89,wine);f.bar(a,d,.42,brass);f.bar(b,c,.42,ink);
      }
    }
    f.box(s*83,49,0,9,7,35,teal);
    for(let j=-6;j<=6;j++)f.box(83*s,49,j*2.4,9.21,4,1.76,night);
    for(let j=0;j<5;j++)houses(f,lights,(95+j*10.91)*s,-14,j+(s===1?2:0));
    for(let j=0;j<3;j++){
      const x=(102+j*14)*s;
      f.pipe([x,0,10],[x,12,10],5.97,iron);f.oval(x,12,10,12,5,12,sea);
      for(const y of [2,8,11])f.hoop(x,y,10,12.1,.35,sand,'y');
    }
    f.pipe([93*s,2,17],[136*s,2,17],.7,rust);
    for(const d of sides){
      const x=109*s;
      f.hoop(x,-6,32*d,21,1,slate,'y');
      f.bar([x,-3,d*23],[x,-6,d*32],.98,brass);
    }
  }
  f.pipe([0,-3,-19],[0,-3,19],3.7,slate);
  for(const d of sides){
    f.box(0,-5,18*d,8,6,3,teal);
    f.hoop(0,-3,19.5*d,6.43,.58,gold,'z');
    f.pipe([0,-3,19*d],[0,-3,20*d],2.41,wine);
  }
  const m=f.finish().material;
  installLiftPropellers(base,[-109,109].map(x=>({x,y:-6,offset:32,radius:9.78,anchorY:-2,anchorZ:22})),{blade:m,mount:m});
  return shine(lights.finish(),'Окна Бланш',1.3,1,.62,owned);
}
const brass='#eeb459',night='#201d2b';
function street(base,owned){
  const pivot=node(base,'Ось',0,-3,0),deck=node(pivot,'Улица на весах',0,3,0);
  const f=kit(deck,'Мостовая'),l=kit(deck,'Витрины');
  f.box(0,-.69,0,144,1.38,32,iron);
  for(const s of sides)f.box(s*72.56,-.11,4,1.27,.22,6,brass);
  for(let i=-5;i<6;i++)if(i<1||i>3)houses(f,l,11*i,-7.7,i+6);
  for(const s of sides){
    f.box(0,-4.94,15*s,144,.89,.73,wine);
    for(let i=0;i<24;i++){
      const x=i*6-72;
      f.bar([x,-1.2,15*s],[x+3,-5,15*s],.35,sand);f.bar([x+3,-5,15*s],[x+6,-1.2,15*s],.35,wine);
      f.box(x+3,-.4,16*s,5.91,.54,.24,teal);
      l.box(x+3,-.57,16.18*s,2,.19,.11,gold);
    }
    rail(f,0,0,s*15.65,144);
    f.box(0,.098,7+s,141,.13,.14,ink);
    for(let x=-66;x<=66;x+=12){
      const z=7+s*4.4;
      f.pipe([x,0,z],[x,5.76,z],.092,ink);
      f.pipe([x,5.64,z],[x,5.64,7],.081,iron);
      f.oval(x,5.86,z,.46,.54,.46,brass);l.oval(x,6.31,z,.47,.69,.47,cream);
    }
  }
  f.pipe([-68,5.54,7],[68,5.54,7],.048,rust);
  for(let i=-70;i<=70;i++)f.box(i,.045,7,.27,.078,2.76,rust);
  f.box(0,.121,7,142,.15,.23,brass);
  for(const x of [-62,62]){
    for(const z of [-18,18]){
      f.box(x,-.75,z,3.8,1.3,5.6,teal);
      f.pipe([x-1.6,0,z],[x+1.6,0,z],.66,brass);
      f.bar([x,-4.75,z*5/6],[x,-.4,z],.52,ink);
    }
    f.box(x,.13,12.5,13,.26,3.44,sand);
    for(const d of sides)f.pipe([x+d*5,.13,14],[x+d*5,3.3,14],.081,ink);
    f.box(x,3.31,12.5,12.74,.22,3.6,teal);
  }
  sign(deck,'BLANCHE',0,4.23,-1.38,7.88,1.11);
  f.finish();const lamps=shine(l.finish(),'Тротуар',1.21,.86,.54,owned);
  return {pivot,deck,lamps};
}
function pedestrians(deck,views){
  const crew=['alice','editor','keeper','plan','leonie','key','witness','deputy'].map((character,i)=>
    buildGroundCrew(deck,'Житель бульвара '+i,i%4,'traveller',{character}));
  const follow=node(deck,'По бульвару');
  views.blancheWalk=[follow,[0,.82,0],[2.65,1.43,2.26]];
  return (s,id,eye)=>{
    for(const [i,a] of crew.entries()){
      const p=s.people[i],r=a.root;
      r.position.set(p.x,0,2.22+(i%2)*1.41);
      if(p.walk)r.rotation.y=Math.sign(p.walk)*Math.PI/2;
      if(p.safe)r.rotation.y=.23*(i-3);
      if(i===4)follow.position.copyFrom(r.position);
      const near=id==='blancheWalk'||BABYLON.Vector3.DistanceSquared(eye,r.computeWorldMatrix(true).getTranslation())<56**2;
      r.setEnabled(near);
      if(near)poseGroundCrew(a,s.time,Math.min(1,Math.abs(p.walk)),false,{travel:p.metres,crouch:p.safe?.54:0,lean:s.damage?.16:0});
    }
  };
}
export function bridge(root,views,owned){
  const windows=towers(root,owned),{pivot,deck,lamps}=street(root,owned);
  const drive=tram(deck,views,owned),rescue=bee(root,views,owned);
  const stage=mill(deck,views,owned),crowd=pedestrians(deck,views);
  views.blanche=[root,[0,4,0],[70,55,242]];
  views.blancheSide=[root,[10,1,0],[14,16,181]];
  views.blancheAxle=[root,[0,-6,13],[25,-22,54]];
  let cable;
  const stays=[];
  for(const x of sides)for(const z of sides){
    const side=node(root,'Подвеска',83*x,53,18*z),f=kit(side,'Ванты');
    for(let j=-1;j<=1;j++)f.pipe([j*.49,0,0],[j*.49,1,0],.176,j?slate:brass);
    f.finish();stays.push({side,x,z});
  }
  return (s,id,eye,t)=>{
    pivot.rotation.z=s.angle;
    const c=Math.cos(s.angle),a=Math.sin(s.angle);
    for(const {side,x,z} of stays){
      const broken=x>0&&s.damage&&s.repair<4;
      const dx=62*x*c-3*a-83*x,dy=62*x*a+3*c-56;
      side.rotation.z=broken?Math.PI+.073*Math.sin(2*s.time):Math.atan2(-dx,dy);
      side.scaling.y=broken?37:Math.hypot(dx,dy);
    }
    const brightness=s.live&&s.life.grid.night&&!s.life.grid.byId.dover.masked?1:.075;
    for(const m of [lamps,windows])m.emissiveColor.set(brightness,.79*brightness,.41*brightness);
    cable??=ropeway(root,views,s.life.grid.byId.dover.location);
    cable(s,id,eye);drive(s,id);rescue(s,id);stage(s,id,t);crowd(s,id,eye);
  };
}
