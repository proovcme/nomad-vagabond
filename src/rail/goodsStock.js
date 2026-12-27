import {node,kit,sand,gold,iron,ink,sea,red,rust,sign} from '../park/eastKit.js';
import {rolling} from './yard.js';
import {axleSet} from './stock.js';
import {semaphore,placeTrain} from './line.js';
import {smooth,spacing} from './dispatch.js';

import {roads,roadName,ladder,branchEnd,stop,fan,throat,loopEnd,home,arcs,bypass,curve,nose,car,yardPose} from './marshalling.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
export {arcs};
const brass='#e5c071';
const mix=(a,b,u)=>a+(b-a)*u;
function track(k,from,to,fn){
  const n=Math.ceil((to-from)/3),step=(to-from)/n;
  for(let j=0;j<n;j++){
    const x=from+step*j,y=fn(x),z=fn(x+step);
    const yaw=Math.atan2(z-y,step);
    for(const dir of [-1,1]){
      const dx=-dir*Math.sin(yaw),dz=dir*Math.cos(yaw);
      k.bar([x+dx,-.06,y+dz],[x+step+dx,-.06,z+dz],.072,iron);
    }
    for(const dx of [0,step/2])k.box(x+dx,-.22,fn(x+dx),.23,.17,3.39,rust);
  }
}
function platform(s,i){
  const root=s.root,k=kit(root,'Товарная III — V · '+s.name,'quay');
  const terminal=i===0||i===4,signals=[];
  const lever=(x,z,side,set,skew=0)=>{
    const shunt=node(root,'Стрелочный перевод',x,0,z),t=kit(shunt,'Остряки и противовес');
    for(const r of [-1,1])t.bar([0,.01,r],[side*6,.01,r],.05,brass);
    t.bar([0,.025,1],[0,.025,2.1],.045,iron);
    t.box(0,.35,2.1,.4,.6,.4,red);t.finish();
    signals.push(fleet=>shunt.rotation.y=skew+(set(fleet)?-side*.071:0));
  };
  // Draw the common lead and the tangent portion just once. The last
  // road forms the backbone, all earlier ones diverge from it.
  track(k,-throat,throat,x=>curve(x,0));
  track(k,-209,-fan,()=>roads[0]);
  k.box(-209,.49,roads[0],.57,.96,3.15,red);
  for(let j=1;j<roads.length;j++){
    const a=branchEnd(j)-24;
    if(j<3){
      track(k,a,j===2?fan:-a,x=>curve(x,j));
    }else{
      const end=stop(j)+5;
      track(k,j===roads.length-1?-fan:a,end,x=>ladder(x,j));
      k.box(end,.58,roads[j],.41,.84,3.18,red);
      k.bar([end-1.6,0,roads[j]],[end,.57,roads[j]],.14,ink);
      const board=node(root,'Номер тупика',end,1.49,roads[j]);
      board.rotation.y=-Math.PI/2;sign(board,roadName(j),0,0,0,1.22,.65);
    }
    if(j<roads.length-1)lever(a,ladder(a,j),1,f=>f.some(g=>g.index===i&&g.yard?.points>j),-.29);
  }
  for(const [j,z] of roads.slice(0,3).entries()){
    if(terminal)track(k,-loopEnd,loopEnd,x=>z+bypass(x));
    for(const side of [-1,1]){
      const signal=semaphore(root,side*27,0,z+2.55,side);
      if(terminal)lever(side*loopEnd,z,-side,f=>f.some(g=>g.lane===j&&g.index===i&&onLoop(g)));
      signals.push((fleet,h)=>signal(fleet.some(g=>g.index===i&&g.dir===side&&g.lane===j&&
        g.authority&&Math.abs(g.x-s.x)<25),h));
    }
  }
  for(const side of [-1,1]){
    lever(side*fan,roads[0],-side,f=>f.some(g=>g.index===i&&g.yard?g.yard.points>0:
      g.section?.id===i+(side<0?-1:0)&&(g.index===i?g.lane:g.arrival)>0));
    lever(side*throat,0,-side,f=>f.some(g=>g.section?.id===i+(side<0?-1:0)));
  }
  for(let x=-208;x<210;x+=8){
    const edge=x< -fan?13:x< -30?ladder(x,roads.length-1)+2:x<122?77:curve(x,2)+2;
    k.bar([x,-.74,1.8],[x,-.74,edge],.32,iron);
    k.bar([x,-8.47,1.89],[x,-.76,edge],.26,red);
    k.box(x+4,-.54,(edge+1.7)*.5,8,.39,Math.max(.5,edge-1.7),'#806142');
    if(x>=-30&&x<122){
      k.bar([x,-.78,76],[x,-9.1,40],.3,sea);
      k.bar([x,-.78,40],[x,-9.1,40],.3,sea);
    }
  }
  for(const z of [4,39.4])k.box(0,.045,z,48,.09,.13,iron);
  const title=['SCIERIE','MESSAGERIES','CHAIS','MINERAIS','TRANSIT'][i];
  const paint=[sea,red,'#654539',iron,'#436253'][i];
  k.box(52,.27,40.84,49,1.14,3.03,iron);
  k.box(11,.44,40.6,33,.52,1.48,sea);
  for(let j=0;j<20;j++)k.pipe([j*1.5-4,.76,40.03],[j*1.5-4,.76,41.23],.107,iron);
  for(const x of [29,38,47,56,65,74]){
    k.box(x,2.72,41.85,.19,4.14,.19,red);
    k.bar([x,3.38,41.85],[x,4.76,39.4],.13,rust);
    if(i===2){
      for(const d of [0,2,4])k.pipe([x+d,1.03,40.7],[x+d,2.9,40.7],.89,rust);
    }else if(i===3)k.oval(x,1.37,40.85,5.6,2.19,2.7,'#734533');
    else for(let h=0;h<3;h++)k.box(x,1.11+.54*h,40.64,i===0?7:2.9,.51,1.85,h%2?sand:rust);
  }
  k.box(51.5,4.93,40.87,48,.23,4.14,paint);
  k.box(51.5,4.73,38.88,48,.23,.15,brass);
  if(i===1||i===3)k.box(70,.18,44.77,3,.48,5.39,iron);
  const deck=k.finish();
  const plate=node(root,'Вывеска',48,4.07,38.76);plate.rotation.y=Math.PI;
  sign(plate,s.label+'   •   '+title,0,0,0,10.6,.88);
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
  const update=(fleet,h)=>{
    for(const show of signals)show(fleet,h);
    const g=fleet.find(t=>t.index===i&&t.task?.w&&!t.yard),job=g?.task;
    let x=-21,z=37,y=9;
    if(job){
      const u=1-job.left/job.duration;
      x=g.side*car(g.count,g.train.indexOf(job.w));
      z=mix(roads[g.lane],40.2,smooth(((job.key==='load'?1-u:u)-.2)/.6));
      y=3.45+5*Math.sin(Math.PI*u);
    }
    const approach=(v,t)=>v+Math.max(-46*h,Math.min(46*h,t-v));
    crane.position.x=approach(crane.position.x,x);
    trolley.position.z=approach(trolley.position.z,z);
    hook.position.y=-(cable.scaling.y=10-y);
  };
  return {update,deck};
}
export function wagon(parent,w){
  const root=node(parent,'NORD · '+w.id),k=kit(root,'Швеллеры, буксы и борта');
  const wheels=axleSet(root,[-2.08,2.08],.48);
  const flat=w.type==='платформа',box=w.type==='крытый',tank=w.type==='цистерна';
  const col=[rust,'#356356','#883d2c','#465d67'][w.home];
  k.box(0,.95,0,6.78,.31,2.67,ink);
  for(let i=0;i<24;i++)k.box(-3.22+i*.28,1.15,0,.272,.114,2.69,rust);
  for(const s of [-1,1]){
    for(let i=0;i<(tank?0:flat?1:4);i++)k.box(0,1.32+i*.207,s*1.323,6.73,.19,.085,col);
    if(!tank&&!flat)k.box(0,2.12,s*1.33,6.81,.08,.102,iron);
    if(!tank)for(let j=-3;j<=3;j++){
      k.box(j*1.087,1.52,s*1.392,.085,1.19,.066,ink);
      k.box(j*1.087,1.91,s*1.437,.117,.127,.052,brass);
    }
    if(!tank)k.box(s*3.32,1.65,0,.119,.92,2.71,col);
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
  if(box){
    for(const side of [-1,1]){
      for(let j=0;j<25;j++)k.box(-3.24+j*.27,2.82,side*1.33,.262,1.4,.09,'#744531');
      k.box(3.3*side,2.81,0,.13,1.46,2.73,rust);
      k.box(0,2.34,side*1.39,2.12,2.19,.1,'#57332a');
      for(const d of [-1,1])k.bar([d,1.26,side*1.47],[-d,3.31,side*1.47],.05,iron);
      k.box(0,3.48,side*1.44,4.3,.12,.1,iron);
    }
    k.rounded(0,3.61,0,6.94,.26,3.05,ink);
  }else if(tank){
    k.pipe([-3.16,2.48,0],[3.16,2.48,0],1.22,'#ddc69b');
    for(const x of [-2.7,-1.62,1.62,2.7])k.hoop(x,2.48,0,2.46,.096,iron);
    k.pipe([0,3.5,0],[0,3.93,0],.36,red);
    k.box(0,3.73,.95,2.45,.11,.73,iron);
    for(const x of [-.38,.38])k.bar([x,.92,1.35],[x,3.91,1.35],.036,ink);
    for(let j=0;j<10;j++)k.bar([-.38,1.12+j*.29,1.35],[.38,1.12+j*.29,1.35],.03,iron);
  }else if(flat){
    for(const s of [-1,1])for(const x of [-2.9,-1.4,1.4,2.9])k.box(x,2.08,s*1.31,.11,1.95,.11,iron);
  }else if(w.type==='рудный'){
    for(const s of [-1,1])for(const x of [-2.16,0,2.16])k.bar([x-1,1.14,s*1.45],[x+1,2.11,s*1.45],.057,sand);
  }
  for(const s of [-1,1]){
    k.pipe([s*3.19,1.1,.5],[s*3.51,.59,.56],.061,ink);
    k.pipe([s*3.51,.59,.56],[s*3.78,.53,.45],.061,ink);
    k.box(s*3.42,1.09,.5,.13,.06,.22,red);
    k.hoop(s*3.46,1.59,-.57,.41,.035,iron);
    for(const d of [-1,1])k.bar([s*3.46,1.45,-.57-.14*d],[s*3.46,1.73,-.57+.14*d],.02,iron);
    k.pipe([s*3.18,1.59,-.57],[s*3.51,1.59,-.57],.06,brass);
    for(const x of [-2.08,2.08])for(const d of [-1,1]){
      k.box(x+d*.53,.46,s,.106,.26,.14,ink);
      k.bar([x+d*.57,.45,s],[x+d*.76,.82,s],.036,iron);
    }
  }
  k.finish();
  for(const s of [-1,1]){
    const label=node(root,'Табличка',0,tank?2.54:flat?1.17:1.75,1.49*s);label.rotation.y=s<0?Math.PI:0;
    sign(label,'NORD  '+w.id,0,0,0,1.92,.47);
  }
  const joint=node(root,'Сцепка',3.8,.89,0),f=kit(joint,'Стяжка');
  f.pipe([-.52,0,0],[.51,0,0],.067,iron);f.hoop(0,0,0,.29,.04,gold,'z');f.finish();
  const chocks=node(root,'Стояночные башмаки'),shoe=kit(chocks,'Колодки');
  for(const d of [-1,1]){
    shoe.box(2.08+d*.44,.027,1,.48,.06,.19,gold);
    shoe.box(2.08+d*.47,.11,1,.14,.19,.15,red);
    shoe.bar([2.08+d*.32,.058,1],[2.08+d*.47,.19,1],.047,gold);
  }
  shoe.finish();
  const tail=node(root,'Хвостовые сигналы'),lamp=kit(tail,'Корпус и красное стекло');
  for(const d of [-1,1]){
    lamp.box(0,1.35,d*1.14,.24,.46,.29,ink);
    lamp.box(0,1.61,d*1.14,.28,.05,.33,iron);
    lamp.pipe([0,1.37,d*1.14],[.16,1.37,d*1.14],.114,'#fe3020');
  }
  lamp.finish();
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
  return {root,update(x,linked,parked=false,end=0){
    chocks.setEnabled(parked);
    tail.setEnabled(!!end);
    if(end){tail.position.x=end*3.54;tail.rotation.y=end<0?Math.PI:0}
    joint.setEnabled(linked);wheels(x);
    if(tank||box)return;
    if(w.qty&&!cargo.has(w.kind))cargo.set(w.kind,[make(w.kind,0),make(w.kind,1)]);
    for(const [kind,bundles] of cargo)bundles.forEach((v,i)=>v.setEnabled(kind===w.kind&&w.qty>i));
  }};
}
// Cars stay fixed while the engine clears each switch, reverses twice
// and couples to the opposite buffer. Reverse the list only on completion.
const onLoop=g=>!!g.turn?.loop;
const engineOffset=g=>g.side*(g.turn?.x??nose(g.count));
function align(r,s,x,z,y=0,yaw=0){
  const c=Math.cos(s.yaw),v=Math.sin(s.yaw);
  r.position.set(s.px+c*x+v*z,s.py+y,s.pz-v*x+c*z);
  r.rotation.set(0,s.yaw-yaw,0);
}
function place(r,path,g,offset,loop=false){
  for(const s of [g.here,g.target]){
    if(Math.abs(g.x-s.x)>throat+27)continue;
    const lane=s===g.here?g.lane:g.arrival;
    const dx=arcs[lane](g.x-s.x,offset);
    if(Math.abs(dx)>throat)return placeTrain(r,path,s.x+dx,5);
    const z=x=>curve(x,lane)+(loop?bypass(x):0);
    return align(r,s,dx,z(dx),0,Math.atan2(z(dx+2)-z(dx-2),4));
  }
  placeTrain(r,path,g.x+offset,5);
}
function alignCut(r,s,p){
  align(r,s,p.x,p.z,0,Math.atan2(ladder(p.x+2,p.i)-ladder(p.x-2,p.i),4));
}
function yardStaff(parent){
  const man=buildGroundCrew(parent,'Составитель',2,'marshal',{flags:false});
  const flag=node(man.arms[1].hand,'Сигнальный флажок'),k=kit(flag,'Древко и полотнище');
  k.pipe([0,.09,0],[0,-.7,0],.017,rust);k.box(.21,-.51,0,.4,.32,.021,red);k.finish();
  const lamp=kit(man.arms[0].hand,'Ручной фонарь');
  lamp.box(0,-.16,0,.16,.29,.15,ink);lamp.oval(0,-.16,.07,.131,.15,.08,gold);lamp.finish();
  return man;
}
export function goodsStock(root,path,fleet){
  const stations=fleet[0].stops.map(platform);
  const pilots=stations.map(()=>rolling(root,true,'yard'));
  const engines=fleet.map(()=>rolling(root,true,'goods'));
  const units=new Map(fleet[0].wagons.map(w=>[w,wagon(root,w)]));
  const pivot=node(root,'Товарный поезд'),joint=node(root,'Сцепщик'),pilot=node(root,'Вытяжка');
  const B=BABYLON,light=new B.HemisphericLight('Свет товарного двора',new B.Vector3(0,1,-1),root.getScene());
  light.diffuse=new B.Color3(1,.86,.65);light.groundColor=new B.Color3(.38,.41,.42);light.intensity=.93;
  light.includedOnlyMeshes=[...engines,...pilots,...units.values()].flatMap(u=>u.root.getChildMeshes()).concat(stations.map(s=>s.deck));
  light.parent=root;light.setEnabled(false);
  const hitch=node(joint,'Подвес винтовой стяжки',0,.86,0),screw=node(hitch,'Винт');
  const f=kit(hitch,'Две скобы'),thread=kit(screw,'Шпиндель и рукоять');
  for(const d of [-1,1]){
    f.hoop(.27*d,0,0,.26,.052,iron,'z');
    f.pipe([.13*d,0,0],[.39*d,0,0],.047,iron);
  }
  f.finish();
  thread.pipe([-.25,0,0],[.25,0,0],.054,rust);
  thread.pipe([0,.26,0],[0,-.26,0],.025,gold);thread.oval(0,-.26,0,.086,.086,.086,red);thread.finish();
  const hose=node(joint,'Соединительная головка',0,.56,.47),handle=node(hose,'Кран');
  const pipe=kit(hose,'Воздушный рукав'),valve=kit(handle,'Рукоять крана');
  pipe.pipe([-.13,0,0],[.13,0,0],.094,iron);pipe.hoop(0,0,0,.21,.036,brass);pipe.finish();
  valve.box(0,.13,0,.19,.04,.055,red);valve.finish();
  let crew;
  return {pivot,joint,pilot,engines,
    meshes:g=>engines[g.slot].root.getChildMeshes().concat(...g.train.map(w=>units.get(w).root.getChildMeshes())),
    update(id,h,selected){
    const visible=['goods','goodscab','goodscut','goodsdeck','goodspilot'].includes(id);
    if(light.isEnabled(false)!==visible)light.setEnabled(visible);
    light.intensity=selected.noPower?0:1.16;
    for(const [i,s] of fleet[0].stops.entries()){
      const shunter=pilots[i],active=fleet.find(t=>t.index===i&&t.yard);
      const plan=active?.yard,p=plan?yardPose(plan,plan.loco):{x:home,z:roads[0],i:0,speed:0};
      shunter.place(p.x,0);alignCut(shunter.root,s,p);
      shunter.link.position.x=spacing/2;shunter.link.setEnabled(!!plan&&plan.steps[plan.index].group.length>1);
      shunter.read(Math.abs(p.speed)/5,0,0,p.speed?'power':'brake');
      if(selected.index===i){
        alignCut(pilot,s,p);
        pilot.rotation.y+=plan?.steps[plan.index].distance<0?Math.PI:0;
      }
      stations[i].update(fleet,h);
    }
    for(const g of fleet){
      const engine=engines[g.slot],job=g.task,plan=g.yard;
      const x=engineOffset(g),turn=job?.key==='turn';
      const position=plan&&yardPose(plan,g);
      engine.place(g.x-g.carriage+(position?.x??x),0);
      if(position)alignCut(engine.root,g.here,position);
      else place(engine.root,path,g,x,onLoop(g));
      engine.cover.setEnabled(g!==selected||id!=='goodscut');engine.link.position.x=spacing/2;
      engine.link.setEnabled(g.side<0&&g.count>0&&!plan&&!turn);
      engine.read(g.turn?g.turn.v/5:g.speed/19,g.cylinder/3.5,g.pipe/5,g.turn?.mode||g.mode);
      if(g===selected){
        if(plan){
          const p=yardPose(plan,plan.loco);
          alignCut(pivot,g.here,p);
          const cut=yardPose(plan,job.w);alignCut(joint,g.here,cut);
        }else{
          place(pivot,path,g,turn?x*.86:g.side*spacing/2);
          const j=g.train.indexOf(g.chosen||job?.w);
          place(joint,path,g,g.turn?g.turn.joint:j<0?g.side*(nose(g.count)-spacing*(Math.max(1,g.count)-.5)):g.side*(car(g.count,j)+spacing/2));
        }
      }
      let slack=0;
      for(const [j,w] of g.train.entries()){
        if(plan)continue;
        const unit=units.get(w);
        slack+=w.slack;
        const offset=g.side*(car(g.count,j)-slack);
        place(unit.root,path,g,offset);
        unit.update(g.x-g.carriage+offset,g.side>0?j>0||!turn:j<g.count-1,!!g.turn?.secured,!turn&&j===g.count-1?-g.side:0);
      }
    }
    for(const [w,unit] of units){
      const g=fleet.find(t=>t.yard?.steps[t.yard.index].start.has(w));
      if(g){
        const p=yardPose(g.yard,w);
        alignCut(unit.root,g.here,p);
        const step=g.yard.steps[g.yard.index];
        const secured=!step.group.includes(w)&&!step.group.includes(g)&&p.i>=3;
        unit.update(g.x-g.carriage+p.x,false,secured);
      }else if(w.station!=null){
        const s=fleet[0].stops[w.station],i=w.stand+3;
        align(unit.root,s,stop(i),roads[i]);unit.update(s.x+stop(i),false,true);
      }
    }
    const t=selected.turn;
    hitch.setEnabled(!!t?.hook);hose.setEnabled(!!t?.hoses);
    if(t){screw.rotation.x=t.tight?.36:1.55;handle.rotation.y=t.cocks?0:Math.PI/2}
    if(visible&&selected.at){
      crew??=yardStaff(root);crew.root.setEnabled(true);
      const s=selected.here;
      align(crew.root,s,-6,roads[selected.lane]+2.09,-.26,Math.PI*.82);
      poseGroundCrew(crew,selected.line.now,0,!!selected.task,{signalSide:selected.side});
    }else crew?.root.setEnabled(false);
  }};
}
