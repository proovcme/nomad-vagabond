import {node,kit,sand,gold,iron,ink,sea,red,rust,sign} from '../park/eastKit.js';
import {rolling} from './yard.js';
import {axleSet} from './stock.js';
import {semaphore,placeTrain} from './line.js';
import {smooth,spacing} from './dispatch.js';

const roads=[10.6,20.8,31],park=37.6,brass='#e5c071';
const stand=i=>(i-2)*spacing;
const nose=n=>n?(n+1)*spacing/2:0;
const car=(n,i)=>nose(n)-(i+1)*spacing;
const mix=(a,b,u)=>a+(b-a)*u;
const curve=(x,z)=>z*smooth((84-Math.abs(x))/45);
const bypass=x=>-4.9*smooth((32-Math.abs(x))/14);

// Map longitudinal offsets by rail length, so buffers stay together even
// on the outside road of the fan. The block clock uses main-line metres.
export const arcs=roads.map(z=>{
  const d=[0];
  for(let i=1;i<=84;i++)d.push(d[i-1]+Math.hypot(1,curve(i,z)-curve(i-1,z)));
  return (x,offset)=>{
    const a=Math.abs(x),i=Math.floor(a);
    const l=a>=84?d[84]+a-84:mix(d[i],d[i+1],a-i);
    const target=Math.sign(x)*l+offset,t=Math.abs(target);
    if(t>=d[84])return Math.sign(target)*(84+t-d[84]);
    // Rail distance along the curve can exceed the last X sample.
    // Always interpolate in a real pair, including the final metre.
    let j=Math.min(d.length-2,Math.floor(t));
    while(d[j]>t)j--;
    return Math.sign(target)*(j+(t-d[j])/(d[j+1]-d[j]));
  };
});
function track(k,end,zAt){
  for(let x=-end;x<end;x+=2){
    const y=zAt(x),z=zAt(x+2);
    for(const dir of [-1,1])k.bar([x,-.06,y+dir],[x+2,-.06,z+dir],.072,iron);
    const ties=1+Math.round(Math.hypot(2,y-z)*.5);
    for(let i=0;i<ties;i++){
      const v=x+2*i/ties;
      k.box(v,-.22,zAt(v),.23,.17,3.39,rust);
    }
  }
}
function platform(s,i){
  const root=s.root,k=kit(root,'Товарная III — V · '+s.name,'quay');
  const terminal=i===0||i===4,signals=[];
  for(const [j,z] of roads.entries()){
    track(k,84,x=>curve(x,z));
    if(terminal)track(k,32,x=>z+bypass(x));
    for(const side of [-1,1]){
      const signal=semaphore(root,side*27,0,z+2.55,side);
      const blade=node(root,'Стрелка',side*62,0,curve(62,z)),f=kit(blade,'Тяга и перо');
      for(const r of [-1,1])f.bar([0,.01,r],[-side*5,.01,r+curve(57,z)-curve(62,z)],.05,brass);
      f.finish();
      let shunt;
      if(terminal){
        shunt=node(root,'Обгонный перевод',side*32,0,z);
        const t=kit(shunt,'Остряки');
        for(const r of [-1,1])t.bar([0,.01,r],[-side*5,.01,r],.05,brass);
        t.bar([0,.025,1],[0,.025,2.4],.045,iron);t.box(0,.35,2.4,.4,.6,.4,red);t.finish();
      }
      signals.push((fleet,h)=>{
        const g=fleet[j],set=g.section?.id===i+(side<0?-1:0);
        blade.rotation.y=set?0:-side*.15;
        if(shunt)shunt.rotation.y=g.index===i&&onLoop(g)?-side*.25:0;
        signal(set&&g.index===i&&g.dir===side&&g.authority&&Math.abs(g.x-s.x)<25,h);
      });
    }
  }
  for(let x=-80;x<=80;x+=4){
    const z=curve(x,31)+2;
    k.bar([x,-.67,1.8],[x,-.67,z],.23,iron);
    k.bar([x,-6.47,1.89],[x,-.67,z],.2,red);
    for(const y of roads)k.bar([x,-.49,curve(x,y)],[x+4,-.49,curve(x+4,y)],.21,sea);
  }
  track(k,22,()=>park);
  k.box(0,-.96,24,79,1.26,40,'#886446');
  k.box(0,.27,40.84,49,1.14,3.03,iron);
  for(const side of [-1,1])k.box(22*side,.47,park,.27,.87,3.03,red);
  for(const x of [-23,-14,-5,4,13,22]){
    k.bar([x,-1,42],[x,-8.17,1.83],.31,sea);
    k.bar([x,-1,2.1],[x,-1,42],.22,sea);
    k.box(x,2.72,41.85,.19,4.14,.19,red);
    k.bar([x,3.38,41.85],[x,4.76,39.4],.13,rust);
  }
  for(const z of [4,39.4])k.box(0,.045,z,48,.09,.13,iron);
  k.box(-.5,4.93,40.87,48,.23,4.14,sea);
  k.box(-.5,4.73,38.88,48,.23,.15,brass);
  for(let x=-22;x<22;x+=4){
    k.box(x,1.27,40.72,2.34,.84,1.26,rust);
    for(const dx of [-.84,.84])k.box(x+dx,1.28,40.72,.095,.85,1.29,gold);
  }
  if(i===1||i===3)k.box(-1,.18,44.77,3,.48,5.39,iron);
  const deck=k.finish();
  const plate=node(root,'Вывеска',-4,4.07,38.76);plate.rotation.y=Math.PI;
  sign(plate,'NORD   •   '+s.label,0,0,0,7.6,.88);
  const crane=node(root,'Мостовой кран',-21,0,0);
  const c=kit(crane,'Подъём, кошка и противовес');
  for(const z of [4,39.4]){
    for(const d of [-1,1]){
      c.bar([d*1.4,.02,z],[0,10.25,z],.14,red);
      c.box(d*1.44,.15,z,.55,.49,.5,ink);
      c.bar([d*.76,5.12,z],[0,5.12,z],.083,iron);
    }
    c.box(0,.49,z,3.27,.37,.31,red);
  }
  for(const a of [-.62,.62]){
    for(const y of [10.25,11.67])c.box(a,y,22,.21,.23,38,sea);
    for(let j=0;j<20;j++)c.bar([a,10.25+j%2*1.42,3+j*1.9],[a,11.67-j%2*1.42,4.9+j*1.9],.084,brass);
  }
  c.finish();
  const trolley=node(crane,'Кошка',0,10,37),hoist=kit(trolley,'Лебёдка');
  hoist.box(0,.086,0,1.46,.32,1.16,ink);
  hoist.pipe([-.54,-.22,0],[.54,-.22,0],.238,red);hoist.finish();
  const cable=node(trolley,'Тросы'),strand=kit(cable,'Сталь');
  for(const a of [-.35,.35])strand.box(a,-.5,0,.03,1,.03,ink);
  strand.finish();
  const hook=node(trolley,'Траверса'),head=kit(hook,'Крюк');
  head.box(0,0,0,4.94,.21,.23,gold);head.hoop(0,-.22,0,.33,.06,iron,'z');head.finish();
  const slings=node(hook,'Стропы'),ropes=kit(slings,'Захваты');
  for(const x of [-2.4,2.4])for(const z of [-1.52,1.52])ropes.bar([x,0,0],[x,-3.18,z],.047,ink);
  ropes.finish();
  const update=(fleet,h)=>{
    for(const show of signals)show(fleet,h);
    const g=fleet.find(t=>t.index===i&&t.task?.w),job=g?.task;
    let x=-21,z=37,y=9,carry=false;
    if(job){
      const u=1-job.left/job.duration;
      const p=handling(g);
      carry=!!job.after&&u>=.12&&u<=.88;
      x=p.x;z=p.z;y=p.y+4;
      if(!job.after){
        z=mix(roads[g.slot],40.2,smooth(((job.key==='load'?1-u:u)-.2)/.6));
        y=3.45+5*Math.sin(Math.PI*u);
      }
    }
    const approach=(v,t)=>v+Math.max(-46*h,Math.min(46*h,t-v));
    crane.position.x=carry?x:approach(crane.position.x,x);
    trolley.position.z=carry?z:approach(trolley.position.z,z);
    hook.position.y=-(cable.scaling.y=10-y);slings.setEnabled(carry);
  };
  return {update,deck};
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
// Cars stay fixed while the engine clears each switch, reverses twice
// and couples to the opposite buffer. Reverse the list only on completion.
function onLoop(g){
  if(g.task?.key!=='turn')return false;
  const u=1-g.task.left/g.task.duration;
  return u>=.22&&u<.78;
}
function engineOffset(g){
  const x=nose(g.count);
  if(g.task?.key!=='turn')return g.side*x;
  const u=1-g.task.left/g.task.duration;
  return g.side*(u<.25?mix(x,37,smooth(u/.19)):u<.81?
    mix(37,-37,smooth((u-.25)/.5)):mix(-37,-x,smooth((u-.81)/.19)));
}
function handling(g){
  const {w,left,duration,after,stand:dest}=g.task,u=1-left/duration;
  const from=g.train.indexOf(w),to=after?.indexOf(w),z=roads[g.slot];
  const x=from<0?stand(w.stand):g.side*car(g.count,from);
  if(!after)return {x,z,y:0};
  const move=smooth((u-.34)/.32);
  return {x:mix(x,to<0?stand(dest):g.side*car(after.length,to),move),
    z:mix(from<0?park:z,to<0?park:z,move),y:5.2*smooth((Math.min(u,1-u)-.12)/.22)};
}
function align(r,s,x,z,y=0,yaw=0){
  const c=Math.cos(s.yaw),v=Math.sin(s.yaw);
  r.position.set(s.px+c*x+v*z,s.py+y,s.pz-v*x+c*z);
  r.rotation.set(0,s.yaw-yaw,0);
}
function place(r,path,g,offset,loop=false){
  for(const s of [g.here,g.target]){
    if(Math.abs(g.x-s.x)>110)continue;
    const dx=arcs[g.slot](g.x-s.x,offset);
    if(Math.abs(dx)>84)return placeTrain(r,path,s.x+dx,5);
    const z=x=>curve(x,roads[g.slot])+(loop?bypass(x):0);
    return align(r,s,dx,z(dx),0,Math.atan2(z(dx+2)-z(dx-2),4));
  }
  placeTrain(r,path,g.x+offset,5);
}
export function goodsStock(root,path,fleet){
  const stations=fleet[0].stops.map(platform);
  const engines=fleet.map(g=>rolling(root,true,'goods'));
  const units=fleet[0].wagons.map(w=>[w,wagon(root,w)]);
  const pivot=node(root,'Товарный поезд'),joint=node(root,'Составитель');
  const B=BABYLON,light=new B.HemisphericLight('Свет товарного двора',new B.Vector3(0,1,-1),root.getScene());
  light.diffuse=new B.Color3(1,.86,.65);light.groundColor=new B.Color3(.38,.41,.42);light.intensity=.93;
  light.includedOnlyMeshes=[...engines,...units.map(pair=>pair[1])].flatMap(u=>u.root.getChildMeshes()).concat(stations.map(s=>s.deck));
  light.parent=root;light.setEnabled(false);
  return {pivot,joint,engines,yardAim:g=>(park-roads[g.slot])*.42,update(id,h,selected){
    const visible=['goods','goodscab','goodscut','goodsdeck'].includes(id);
    if(light.isEnabled(false)!==visible)light.setEnabled(visible);
    light.intensity=selected.noPower?0:1.16;
    for(const g of fleet){
      const engine=engines[g.slot],job=g.task,after=job?.after;
      const u=after?smooth((1-job.left/job.duration-.34)/.32):0;
      const x=after?g.side*mix(nose(g.count),nose(after.length),u):engineOffset(g);
      engine.place(g.x+x,0);place(engine.root,path,g,x,onLoop(g));
      engine.cover.setEnabled(g!==selected||id!=='goodscut');engine.link.position.x=spacing/2;
      engine.link.setEnabled(g.side<0&&g.count>0&&!after&&job?.key!=='turn');
      engine.read(g.speed/19,g.stopping/180,g.mass/130,g.mode);
      if(g===selected){
        place(pivot,path,g,job?.key==='turn'?0:g.side*spacing/2);
        const j=g.train.indexOf(g.chosen||job?.w);
        place(joint,path,g,j<0?g.side*(nose(g.count)-spacing*(Math.max(1,g.count)-.5)):g.side*(car(g.count,j)+spacing/2));
      }
      for(const [j,w] of g.train.entries()){
        if(after&&job.w===w)continue;
        const unit=units.find(pair=>pair[0]===w)[1];
        const a=car(g.count,j),b=after?car(after.length,after.indexOf(w)):a;
        const offset=g.side*mix(a,b,u);
        place(unit.root,path,g,offset);
        unit.update(g.x+offset,!after&&(g.side>0?j>0||job?.key!=='turn':j<g.count-1));
      }
    }
    for(const [w,unit] of units){
      const g=fleet.find(t=>t.task?.after&&t.task.w===w);
      if(g){
        const {x,z,y}=handling(g);
        align(unit.root,g.here,x,z,y);unit.update(g.x+x,false);
      }else if(w.station!=null){
        const s=fleet[0].stops[w.station];
        align(unit.root,s,stand(w.stand),park);unit.update(s.x,false);
      }
    }
    for(const {update} of stations)update(fleet,h);
  }};
}
