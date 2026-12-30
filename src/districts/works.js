import {ruins} from './ruins.js';
import {buildings} from '../sim/airRaid.js';
import {node,kit,rail,sign,iron,sand,sea,red,ink,gold,rust} from '../park/eastKit.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {barrage} from './barrage.js';
import {shine} from '../under/town.js';
import {printTime} from '../rail/block.js';
import {works} from './network.js';
const sides=[-1,1];

function districtTable(room,net,owned){
  const B=BABYLON,scene=room.getScene();
  const mesh=B.MeshBuilder.CreatePlane('Общая обстановка',{width:9.6,height:4.8},scene);
  mesh.parent=room;mesh.rotation.y=Math.PI;mesh.position.set(0,2.95,-3.69);
  const m=shine(mesh,'Сигнальная доска',0,0,0,owned);
  const tex=m.emissiveTexture=new B.DynamicTexture('Коммутатор',{width:1152,height:576},scene,false);
  owned.push(tex);
  const c=tex.getContext();c.setTransform(-1,0,0,1,1152,0);
  const mint='#87dbc4',amber='#ffca65',cream='#ffe8b5',scarlet='#ff8055';
  const text=(x,y,t,size=22,col=cream)=>{
    c.fillStyle=col;c.font='bold '+size+'px Arial';c.fillText(t,x,y);
  };
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  let last='';
  return (r,industry)=>{
    const key=[r.i,industry,Math.floor(net.now*3),net.wave,net.alerts,r.online,r.lamp,r.auto,r.power,r.feed,r.oil].join();
    if(key===last)return;last=key;
    rect(0,0,1152,576,'#10252b');
    text(32,47,industry?'ПРОМЫШЛЕННОСТЬ    /    СНАБЖЕНИЕ':'ВОЗДУШНАЯ ОБОРОНА    /    СВЯЗЬ',29);
    text(855,47,industry?'РЕЙСОВ    '+net.trips.length:'ТРЕВОГА    '+net.alerts+' / 6',27,net.alerts?scarlet:mint);
    const cols=[32,309,614,806,989];
    (industry?['РАЙОН','ПАРТИЯ','СТАНОК','НА СКЛАДЕ','ПРИНЯТО']:['РАЙОН','ОБСТАНОВКА','СВЯЗЬ','ЗАЛПЫ','ТРОС']).forEach((v,i)=>text(cols[i],98,v,19,amber));
    for(const [i,s] of net.rows.entries()){
      const y=114+i*64,a=s.raid;
      const here=s===r,alarm=s.incoming.length>0||(here?s.alert:s.relayed);
      const office=net.life.grid.office,report=office?.feeds[i];
      const quiet=office?.lines.has(s.n.id);
      rect(18,y,1116,59,alarm?'#602d2a':here?'#276055':'#1c373d');
      if(here)rect(17,y,6,59,amber);
      const tracks=s.incoming.map(g=>g.id+(g.pending?.to.row===s?' ↙':g.pending?' →':'')).join(' ');
      const status=!here&&!s.wired?'НЕТ СВЯЗИ':!s.live?'НЕТ ТОКА':a?.result?(s.damage?'ПРОРЫВ':'ОТБОЙ'):
        tracks||(alarm?'H'+a.number+' · целей '+(a.count-a.turned):'ДЕЖУРСТВО');
      const items=industry?[s.n.name,works[i][1],here?s.state:report?.state||'—',here?s.stock+' шт.':report?report.stock+' шт.':'—',
        here?'МЕСТНЫЙ':quiet?'ОБРЫВ':report?printTime(report.time):'—']:
        [s.n.name,status,!s.wired?'НЕТ':a?.relay?'КП 0'+(a.relay.i+1):'ЕСТЬ',here||s.wired?s.ammo+' / 6':'—',here||s.wired?Math.round(s.cable)+' м':'—'];
      items.forEach((v,j)=>text(cols[j],y+38,v,22,j===0||!s.live?cream:alarm?amber:mint));
    }
    text(31,548,industry?'ЭКСПРЕСС   /   '+net.train.station.n.name+'    •    '+net.train.load+' кВт':'КП 0'+(r.i+1)+'    /    '+r.last,24,amber);
    tex.update();
  };
}

function shop(deck,i){
  const room=node(deck,'Цех',buildings[0].x,0,buildings[0].z),roof=node(room,'Ограждение'),k=kit(room,'Станина'),c=kit(roof,'Световой фонарь');
  const paint=[sea,rust,iron,sea,red,ink][i];
  k.box(0,2.62,-3.44,11.72,5.24,.24,iron);
  for(const s of sides){
    for(let j=0;j<6;j++){
      k.box(s*5.61,1.3,-2.61+j*1.1,.22,2.58,1.1,paint);
      k.box(s*5.61,3.8,-2.61+j*1.1,.22,2.24,.97,ink);
    }
    c.box(s*3,2.61,3.39,5.93,5.22,.19,paint);
    for(let j=0;j<4;j++)c.box(s*(.87+1.41*j),3.49,3.51,1.22,1.55,.14,ink);
  }
  c.box(0,5.41,0,12.6,.32,7.61,ink);
  for(let j=0;j<4;j++)c.box(0,5.61,-2+j*1.3,9,.23,.88,sea);
  c.finish();
  k.box(0,.61,-.55,9.34,1.22,2.08,paint);
  for(const a of [-4,4]){
    k.box(a,2.02,-.59,.66,3.36,2.29,iron);
    k.hoop(a,2.32,.61,.92,.11,gold,'z');
    k.pipe([a,2.32,.54],[a,2.32,.66],.31,ink);
  }
  k.box(0,3.73,-.63,9.06,.5,2.19,sea);
  for(let j=0;j<6;j++){
    k.pipe([-3.6+j*1.41,1.31,-.63],[-3.6+j*1.41,3.51,-.63],.08,gold);
    k.box(-2.51+j*.94,1.32,-.43,.78,.22,.93,[sand,rust,gold][j%3]);
  }
  const rotor=node(room,'Маховик',-2.52,2.67,.88),wheel=kit(rotor,'Спицы');
  wheel.hoop(0,0,0,2.28,.21,red,'z');
  for(let j=0;j<9;j++)wheel.bar([0,0,0],[1.14*Math.sin(j*.698),1.14*Math.cos(j*.698),0],.09,iron);
  wheel.pipe([0,0,-1.27],[0,0,.24],.24,gold);wheel.finish();
  const ram=node(room,'Ползун'),p=kit(ram,'Штамп');
  if(i===5||i===1){
    for(let a=0;a<3;a++){
      k.pipe([a*1.4,1.25,0],[a*1.4,2.28,0],.54,i===5?rust:ink);
      p.pipe([a*1.4,2.42,0],[a*1.4,3.54,0],.23,gold);
    }
  }else{
    p.box(.84,1.81,-.52,4.92,.52,1.86,iron);
    for(const x of [-.61,2.32])p.pipe([x,2,-.54],[x,3.42,-.54],.31,sand);
  }
  p.finish();
  for(let j=0;j<7;j++){
    k.box(2.16+j*.38,1.47,1.14,.36,1.1,.52,ink);
    k.oval(2.15+j*.38,1.69,1.42,.16,.16,.12,j%3?gold:red);
  }
  k.finish();
  const boxes=[];
  for(let j=0;j<7;j++){
    const x=21+1.6*(j%4),z=-1+1.44*Math.floor(j/4);
    const crate=node(deck,'Укладка',x,0,z),m=kit(crate,'Ящик');
    m.box(0,.55,0,1.48,1.1,1.2,rust);
    for(const s of sides)m.box(s*.48,.55,0,.12,1.15,1.24,gold);
    m.finish();boxes.push(crate);
  }
  return {room,update(s,inside){
    roof.setEnabled(!inside);rotor.rotation.z=s.rotation;
    ram.position.y=.35-.35*Math.cos(s.rotation*.55);
    boxes.forEach((b,j)=>b.setEnabled(j<s.stock));
  }};
}
export function emplacement(base,r,owned){
  const g=kit(base,'Дозорная станция'),net=r.net;
  g.rounded(0,-.72,0,64,1.44,31,iron);g.rounded(0,-2.07,0,59,1.31,29,sea);
  g.rounded(0,-3.32,0,53,1.23,26,ink);
  g.box(-45,-.33,0,26,.64,3.7,iron);
  for(const d of sides){
    rail(g,-45,0,d*1.73,25);
    for(let i=0;i<6;i++)g.bar([-57+i*4,-.54,d*1.62],[-55+i*4,-3.45,d*1.62],.21,rust);
    for(let j=0;j<20;j++)g.box(31.3*d,-.49,-13+j*1.36,.34,.49,1.03,j%4?ink:sand);
  }
  const mat=g.finish().material;
  installLiftPropellers(base,[-21,0,21].map(x=>({x,y:-3.86,offset:18,radius:5.15,anchorY:-2,anchorZ:11})),{blade:mat,mount:mat},{cowled:true});
  const room=node(base,'Зал дежурного',buildings[1].x,0,buildings[1].z),roof=node(room,'Оболочка'),s=kit(roof,'Фасад'),k=kit(room,'Планшетная');
  k.box(0,3,-4.01,13,6,.47,ink);
  for(const side of sides){
    k.box(6.31*side,3,0,.37,6,8,sea);
    for(let j=0;j<6;j++)k.box(5.41*side,.55,-2.88+j*1.06,1.13,1.08,.96,iron);
    s.box(side*4,2.92,4,4.62,5.84,.32,sand);
    for(let j=0;j<4;j++)s.box(side*(2.41+j*1.05),3.85,4.18,.88,2.6,.15,ink);
    s.pipe([side*5,6.51,-1],[side*5,14,-1],.088,iron);
    for(let j=0;j<5;j++)s.bar([side*5,10+j*.91,-1],[side*5,10+j*.91,-2.45],.09,rust);
  }
  s.box(0,6.15,0,14,.62,9,sea);
  s.box(0,5.82,0,14.4,.15,9.4,red);
  sign(roof,'КП   •   0'+(r.i+1),0,4.57,4.14,3.28,.91);
  for(let i=-2;i<=2;i++){
    k.box(i*1.91,.54,1.73,1.72,1.08,1.03,rust);
    k.box(i*1.91,1.19,1.64,.63,.24,.53,ink);
    k.bar([i*1.91-.33,1.39,1.56],[i*1.91+.33,1.39,1.56],.091,gold);
  }
  s.finish();k.finish();
  const board=districtTable(room,net,owned),plant=shop(base,r.i),aa=barrage(base,owned);
  let crew;
  const wrecks={};
  return {room,aa,plant,update(id,near){
    const open=['sectors','orders','sectorCut'].includes(id),cut=['millCut','millCab'].includes(id);
    for(const part of buildings){
      const job=r.rebuild[part.key],parent=part.key==='works'?plant.room:room;
      if(job)wrecks[part.key]??=ruins(base,part,owned);
      wrecks[part.key]?.(job);
      parent.setEnabled(!job||job.age<.95);
      parent.scaling.y=job?Math.max(.05,1-job.age**2):1;
    }
    roof.setEnabled(!open);if(open&&!r.rebuild.command)board(r,id==='orders');
    aa.update(r,net.now,near);plant.update(r,cut);
    if((near||open||cut)&&!crew){
      crew=[[-10.8,-3.21],[-3.16,-3.21],[11.68,-3.82]].map(([x,z],i)=>{
        const a=buildGroundCrew(base,'Смена '+i,i,'dispatch',{character:['alice','keeper','plan'][i]});
        a.root.position.set(x,0,z);a.root.rotation.y=Math.PI;return a;
      });
    }
    if(crew)crew.forEach((a,i)=>{
      const job=i===2?r.rebuild.works:r.rebuild.command;
      a.root.setEnabled((near||open||cut)&&(!job||!!job.left));
      a.root.position.z=job?1.9:[-3.21,-3.21,-3.82][i];
      if(near||open||cut)poseGroundCrew(a,net.now,0,i===2,{beat:(net.now+i)%7,duration:4});
    });
  }};
}
