import {node,kit,sand,gold,iron,ink,sea,red,rust,sign} from '../park/eastKit.js';
import {rolling} from './yard.js';
import {axleSet} from './stock.js';
import {semaphore,placeTrain} from './line.js';
import {smooth,spacing} from './dispatch.js';

const engineX=12, road=10.6, transfer=6.6;
const bay=i=>engineX-(i+1)*spacing;
const curve=x=>road*smooth((73-Math.abs(x))/40);
const brass='#e5c071';
function platform(s,i){
  const root=s.root,k=kit(root,'Товарная III · '+s.name,'quay');
  const end=73;
  for(let x=-end;x<end;x+=2){
    const y=curve(x),z=curve(x+2);
    for(const dir of [-1,1]){
      k.bar([x,-.06,y+dir],[x+2,-.06,z+dir],.072,iron);
      if(y>3)k.bar([x,-.51,y+dir*1.63],[x+2,-.51,z+dir*1.63],.15,sea);
    }
    if(y>.3){
      k.box(x,-.22,y,.23,.17,3.39,rust);
      k.box(x+1,-.22,curve(x+1),.23,.17,3.39,rust);
    }
    if(x%4===1&&y>3){
      k.bar([x,-.64,1.8],[x,-.64,y+2],.2,iron);
      k.bar([x,-4.47,1.89],[x,-.64,y+1.6],.174,red);
    }
  }
  k.box(0,-.8,road+6,53,1.04,18,'#886446');
  k.box(0,.27,20.44,49,1.14,3.03,iron);
  for(const x of [-23,-14,-5,4,13,22]){
    k.bar([x,-1,22],[x,-5.17,1.83],.31,sea);
    k.bar([x,-1,2.1],[x,-1,22],.22,sea);
    k.box(x,2.72,21.45,.19,4.14,.19,red);
    k.bar([x,3.38,21.45],[x,4.76,19],.13,rust);
  }
  k.box(-.5,4.93,20.47,48,.23,4.14,sea);
  k.box(-.5,4.73,18.48,48,.23,.15,brass);
  for(let x=-22;x<22;x+=4){
    k.box(x,1.27,20.32,2.34,.84,1.26,rust);
    for(const dx of [-.84,.84])k.box(x+dx,1.28,20.32,.095,.85,1.29,gold);
  }
  for(const side of [-1,1]){
    for(const z of [road+transfer-1,road+transfer+1])k.bar([0,-.06,z],[24*side,-.06,z],.072,iron);
    k.box(24*side,.47,road+transfer,.27,.87,3.03,red);
    k.box(24.5*side,.1,15,2.1,.65,6,iron);
  }
  // One transverse cradle per home siding. The loaded wagons remain on III.
  const x=bay(i);
  if(i<4)for(const d of [-1,1])k.bar([x+d*2.7,-.12,9.1],[x+d*2.7,-.12,18.74],.104,ink);
  if(i===1||i===3)k.box(-1,.18,24.37,3,.48,5.39,iron);
  k.finish();
  const plate=node(root,'Вывеска',-4,4.07,18.36);plate.rotation.y=Math.PI;
  sign(plate,'III   •   '+s.label,0,0,0,6.6,.88);
  const carriage=node(root,'Передаточная тележка',x,0,road+transfer);
  if(i<4){
    const bed=kit(carriage,'Рама трансбордера');
    bed.box(0,-.17,0,7.23,.14,3.33,ink);
    for(const z of [-1,1]){
      bed.box(0,-.038,z,7.31,.1,.127,gold);
      for(let j=-3;j<=3;j++)bed.box(j,-.11,z*1.64,.52,.15,.12,sand);
    }
    bed.finish();
  }
  const ends=[-1,1].map(side=>{
    const signal=semaphore(root,side*26,0,road+2.42,side);
    const blade=node(root,'Стрелка III',side*70,0,curve(70)),f=kit(blade,'Тяга и перо');
    for(const z of [-1,1])f.bar([0,.021,z],[-side*5,.021,z+.91],.042,brass);
    f.bar([0,.025,1],[0,.025,2.51],.037,iron);f.finish();
    return (g,h)=>{
      const set=g.section?.id===i+(side<0?-1:0);
      blade.rotation.y=set?0:-side*.18;
      signal(set&&g.index===i&&g.dir===side&&g.authority&&Math.abs(g.x-s.x)<25,h);
    };
  });
  const crane=node(root,'Мостовой кран',0,0,road);
  const c=kit(crane,'Подъём, кошка и противовес');
  for(const z of [-2.4,8.08]){
    for(const d of [-1,1]){
      c.bar([d*1.4,.02,z],[0,6.25,z],.14,red);
      c.box(d*1.44,.15,z,.55,.49,.5,ink);
      c.box(0,6.27,z,.31,.89,.41,red);
      c.bar([d*.76,3.12,z],[0,3.12,z],.083,iron);
    }
    c.box(0,.49,z,3.27,.37,.31,red);
  }
  for(const a of [-1,1]){
    c.box(a*.34,6.55,3,.12,.43,11.67,sea);
    c.box(a*.34,6.81,3,.24,.1,11.81,brass);
  }
  c.finish();
  const trolley=node(crane,'Кошка',0,6.14,0),hoist=kit(trolley,'Лебёдка');
  hoist.box(0,.086,0,1.46,.32,1.16,ink);
  hoist.pipe([-.54,-.22,0],[.54,-.22,0],.238,red);hoist.finish();
  const cable=node(trolley,'Тросы'),strand=kit(cable,'Сталь');
  for(const a of [-.35,.35])strand.box(a,-.5,0,.03,1,.03,ink);
  strand.finish();
  const hook=node(trolley,'Траверса'),head=kit(hook,'Крюк');
  head.box(0,0,0,2.34,.21,.23,gold);head.hoop(0,-.22,0,.33,.06,iron,'z');head.finish();
  return (g,h,offset)=>{
    for(const show of ends)show(g,h);
    const job=g.at&&g.index===i?g.task:null;
    carriage.position.z=road+(offset??transfer);
    const lifting=job?.key==='load'||job?.key==='empty';
    const u=lifting?1-job.left/job.duration:0;
    const destination=lifting?bay(job.w.home):-20;
    crane.position.x+=Math.max(-18*h,Math.min(18*h,destination-crane.position.x));
    trolley.position.z=lifting?8.23*smooth(job.key==='load'?1-u:u):5.5;
    hook.position.y=-(cable.scaling.y=lifting?1.45+1.67*Math.cos(u*Math.PI)**4:1.04);
  };
}
function wagon(parent,w){
  const root=node(parent,'NORD · '+w.id),k=kit(root,'Швеллеры, буксы и борта');
  const wheels=axleSet(root,[-2.08,2.08],.48);
  const col=[rust,'#356356','#883d2c','#465d67'][w.home];
  k.box(0,.95,0,6.78,.31,2.67,ink);
  for(let i=0;i<24;i++)k.box(-3.22+i*.28,1.15,0,.272,.114,2.69,rust);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)k.box(0,1.32+i*.207,s*1.323,6.73,.19,.085,col);
    k.box(0,2.12,s*1.33,6.81,.08,.102,iron);
    for(let j=-3;j<=3;j++){
      k.box(j*1.087,1.52,s*1.392,.085,1.19,.066,ink);
      k.box(j*1.087,1.91,s*1.437,.117,.127,.052,brass);
    }
    k.box(s*3.32,1.65,0,.119,.92,2.71,col);
    k.box(s*3.32,.92,0,.172,.31,2.8,red);
    for(const z of [-.91,.91]){
      k.pipe([s*3.3,.94,z],[s*3.71,.94,z],.103,iron);
      k.pipe([s*3.71,.94,z],[s*3.78,.94,z],.207,ink);
    }
    for(const x of [-2.08,2.08]){
      k.box(x,.57,s*1.29,.43,.32,.21,iron);
      for(let j=0;j<3;j++)k.box(x,.74+.058*j,s*1.32,1.44-.18*j,.05,.083,ink);
    }
  }
  k.finish();sign(root,'NORD  '+w.id,0,1.64,1.46,1.98,.49);
  const joint=node(root,'Сцепка',3.8,.89,0),f=kit(joint,'Стяжка');
  f.pipe([-.52,0,0],[.51,0,0],.067,iron);f.hoop(0,0,0,.29,.04,gold,'z');f.finish();
  const cargo=new Map();
  function make(kind,i){
    const lot=node(root,kind,0,1.2,i?-.607:.607),a=kit(lot,'Партия · '+kind);
    if(kind==='wood'){
      for(let j=0;j<10;j++)a.box(0,.08+.155*j,0,6.2,.147,1.15,j%2?'#eabb81':'#b77d42');
      for(const x of [-2.51,-.89,.89,2.51])a.box(x,.78,0,.093,1.56,1.17,ink);
    }else if(kind==='wine'){
      for(let j=-2;j<=2;j++){
        const x=j*1.17;
        a.pipe([x,0,0],[x,1.43,0],.511,rust);
        for(const y of [.14,.71,1.29])a.pipe([x,y,0],[x,y+.061,0],.531,ink);
      }
    }else if(kind==='ore'){
      a.box(0,.44,0,6.36,.88,1.15,'#62392b');
      for(let j=0;j<16;j++)a.oval(-2.87+j*.381,.91+.11*Math.sin(j),.13*Math.cos(j),.81,.79,.87,j%2?'#874933':'#53423a');
    }else for(let j=-2;j<=2;j++){
      a.box(j*1.236,.71,0,1.19,1.41,1.11,kind==='food'?'#dca865':sea);
      for(const dx of [-.42,.42])a.box(j*1.236+dx,.71,0,.074,1.43,1.127,brass);
    }
    a.finish();return lot;
  }
  return {root,update(x,linked){
    joint.setEnabled(linked);wheels(x);
    if(w.qty&&!cargo.has(w.kind))cargo.set(w.kind,[make(w.kind,0),make(w.kind,1)]);
    for(const [kind,bundles] of cargo)bundles.forEach((v,i)=>v.setEnabled(kind===w.kind&&w.qty>i));
  }};
}
export function goodsStock(root,path,g){
  const engine=rolling(root,true,'goods'),units=g.wagons.map(w=>wagon(root,w));
  const stations=g.stops.map(platform),pivot=node(root,'Товарный поезд'),joint=node(root,'Составитель');
  const offsets=[0,0,0,0];
  const B=BABYLON,light=new B.HemisphericLight('Свет товарного двора',new B.Vector3(0,1,-1),root.getScene());
  light.diffuse=new B.Color3(1,.86,.65);light.groundColor=new B.Color3(.38,.41,.42);light.intensity=.93;
  light.includedOnlyMeshes=[engine,...units].flatMap(u=>u.root.getChildMeshes());
  light.parent=root;light.setEnabled(false);
  function place(r,x,shift=0){
    for(const s of [g.here,g.target]){
      const dx=x-s.x;
      if(Math.abs(dx)>76)continue;
      const z=curve(dx)+shift,c=Math.cos(s.yaw),v=Math.sin(s.yaw);
      r.position.set(s.px+c*dx+v*z,s.py,s.pz-v*dx+c*z);
      r.rotation.set(0,s.yaw-Math.atan2(curve(dx+2)-curve(dx-2),4),0);
      return;
    }
    placeTrain(r,path,x,5);
  }
  return {pivot,joint,engine:engine.root,update(id,h){
    const visible=['goods','goodscab','goodscut','goodsdeck'].includes(id);
    if(light.isEnabled(false)!==visible)light.setEnabled(visible);
    const job=g.task;
    place(pivot,g.x+engineX-g.count*spacing/2);
    engine.place(g.x,0);place(engine.root,g.x+engineX);
    engine.cover.setEnabled(id!=='goodscut');engine.link.setEnabled(false);
    engine.read(g.speed/19,g.stopping/180,g.mass/130,g.mode);
    for(const [i,unit] of units.entries()){
      const w=g.wagons[i],s=g.stops[i],moving=job?.w===w&&['join','drop'].includes(job.key);
      const u=moving?smooth(job.left/job.duration):0;
      const shift=moving?(job.key==='join'?u:1-u):i<g.count?0:1;
      offsets[i]=shift*transfer;
      if(i<g.count||moving)place(unit.root,g.x+bay(i),offsets[i]);
      else{
        const x=bay(i),z=road+transfer;
        unit.root.position.set(s.px+x*Math.cos(s.yaw)+z*Math.sin(s.yaw),s.py,s.pz-x*Math.sin(s.yaw)+z*Math.cos(s.yaw));
        unit.root.rotation.set(0,s.yaw,0);
      }
      unit.update(i<g.count?g.x:s.x,i<g.count&&!moving);
    }
    const idx=g.at&&g.index<4?g.index:Math.max(0,g.count-1);
    place(joint,g.x+bay(idx)+spacing/2);
    stations.forEach((update,i)=>update(g,h,offsets[i]));
  }};
}
