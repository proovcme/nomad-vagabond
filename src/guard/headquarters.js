import {sectorTable} from './sectorTable.js';
import {sectorClock,inks} from './plot.js';
import {kit,node,sign,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {poseGroundCrew,buildGroundCrew} from '../props/groundCrew.js';

export const commandViews=['hq','hqCut','hqOutside','hqBoard'];
// The filter room receives confirmed reports only. A silent station leaves
// its last plot in place until the sector calls back or the raid ends.
function board(room,owned){
  const B=BABYLON,scene=room.getScene();
  const face=B.MeshBuilder.CreatePlane('Планшет группы',{width:7.8,height:3.9},scene);
  face.parent=room;face.rotation.y=Math.PI;face.position.set(0,2.52,-3.66);
  const m=shine(face,'Свет над картой',0,0,0,owned);
  const paper=m.emissiveTexture=new B.DynamicTexture('Фильтр',{width:1280,height:640},scene,false);
  owned.push(paper);
  const c=paper.getContext();c.setTransform(-1,0,0,1,1280,0);
  const cream='#ffe5ad',mint='#84dfc9',ochre='#ffc254',coral='#ff7753';
  const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
  const label=(x,y,t,size=24,color=cream)=>{
    c.font='bold '+size+'px sans-serif';c.fillStyle=color;c.fillText(t,x,y);
  };
  function path(a,color,w=2,fill=false){
    c.beginPath();for(const [x,y] of a)c.lineTo(x,y);
    if(fill){c.fillStyle=color;c.fill()}else{c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  }
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
  }
  let previous='';
  return s=>{
    const f=s.life.fair,alarm=s.active&&s.alert&&!s.result;
    const key=[s.life.now,s.life.districts?.alerts,s.sequence,s.active?Math.floor(s.age*2):-1,s.tracked,s.known,alarm,s.launch,s.rounds,s.ready,s.live,s.armed,s.result,f.closed,f.sheltered,f.blackout,s.life.logistics.airfield.fuel].join();
    if(key===previous)return;
    previous=key;
    if(s.wave){c.save();c.scale(1.25,1.25);sectorTable(c,s);c.restore();paper.update();return}
    box(0,0,1280,640,'#10252b');box(16,82,808,542,'#21404a');
    for(let i=0;i<16;i++)box(24+i*53,84,1,536,'#385860');
    for(let i=0;i<11;i++)box(16,85+i*53,807,1,'#385860');
    label(26,53,'Д У В Р    /    ШТАБ ГРУППЫ',34);
    const alarms=s.life.districts?.alerts;
    label(561,51,alarms?'ТРЕВОГИ    '+alarms+' / 6':'ДАНДЖЕНЕСС',24,alarms?coral:mint);
    const origin=[437,520];
    for(let i=1;i<=5;i++){
      c.beginPath();c.arc(...origin,86*i,Math.PI,2*Math.PI);
      c.strokeStyle='#668080';c.lineWidth=1.5;c.stroke();
      label(457,526-86*i,String(i*500),17,'#90aca8');
    }
    path([[17,447],[108,428],[187,457],[213,515],[308,498],[377,536],[458,524],[524,563],[663,564],[734,597],[822,583],[822,624],[17,624]],'#466554',1,true);
    path([[605,84],[678,165],[754,191],[822,170],[822,84]],'#466554',1,true);
    path([[158,489],[296,564],origin,[626,593]],cream,3);
    dot(158,489,8,mint);label(58,524,'ДУВР',23);label(575,154,'КАЛЕ',24);
    dot(...origin,10,ochre);label(327,600,'ДАНДЖЕНЕСС',23);
    sectorClock(c,111,182,79,s.life.now);
    const track=s.plots?.at(-1);
    if(s.active&&track){
      const x=437,y=520-Math.min(423,track.distance*.172);
      for(const [i,p] of s.plots.entries()){
        const a=x-55*(s.plots.length-1-i),b=520-Math.min(423,p.distance*.172);
        const color=inks[p.age%3];
        path([[a-11,b-9],[a+11,b-9],[a,b+13],[a-11,b-9]],color,2,true);
        label(a-16,b-17,'H'+s.sequence,16,color);
      }
      box(x+28,y-20,252,42,'#672e28');
      label(x+39,y+9,(s.known?s.flight.length+' × ':'?   ')+Math.round(track.distance)+' м',25);
      if(s.launch!==null)path([[158,489],[x-30,y+22],[x-54,y+23]],mint,4);
    }
    if(s.active&&s.ready)dot(423,528,7,mint);
    label(865,51,s.result?s.damage?'ПРОРЫВ':'ОТБОЙ':alarm?'ТРЕВОГА':s.active&&s.contact?'ДОНЕСЕНИЕ':'ДЕЖУРСТВО',32,alarm?coral:mint);
    const line=(i,t,v,color=mint)=>{
      const y=114+i*62;
      box(854,y-30,399,2,'#36545a');label(859,y+8,t,22);label(1056,y+8,v,22,color);
    };
    line(0,'CHAIN HOME',!s.live?'НЕТ ТОКА':!s.echo?'ПОИСК':s.tracked?'ПРИНЯТО':'ОТМЕТКА',s.echo&&!s.tracked?ochre:mint);
    if(s.night)line(1,'CH LOW',!s.live?'НЕТ ТОКА':!s.watch.motor?'СТОП':s.watch.shade?'ТЕНЬ':s.age-s.watch.lastScan<7?'ЗАСЕЧКА':'ОБЗОР');
    else line(1,'ВНОС',!s.visual?'ПОИСК':s.known?'ПРИНЯТО':'У ТРУБЫ',s.visual&&!s.known?ochre:mint);
    line(2,'ИСТРЕБИТЕЛИ',s.active&&s.launch!==null?'В ВОЗДУХЕ':s.life.logistics.airfield.fuel?'ГОТОВЫ':'НЕТ ТОПЛИВА');
    line(3,'БАТАРЕЯ',!s.armed?'НЕТ ПОДВОЗА':s.ready?s.rounds+' ЗАЛПОВ':s.car.at?'ДЕПО':'В ПУТИ');
    line(4,'МОСТ',s.repair?'РЕМОНТ':alarm?'СТОП':'ПРОПУСК');
    line(5,'МОЛ',f.blackout?'ЗАТЕМНЁН':f.live?'ОСВЕЩЁН':'НЕТ ТОКА');
    line(6,'В УКРЫТИИ',f.sheltered+' ИЗ '+f.people.length);
    box(851,541,401,77,alarm?'#79392c':'#25554f');
    label(871,591,s.result?'УШЛИ   '+s.repelled+' / '+s.flight.length:s.active&&track?'ЗАСЕЧКА  '+Math.round(track.distance)+' м':'КАНАЛ  •  411 кГц',29);
    paper.update();
  };
}

export function headquarters(base,views,owned){
  const h=node(base,'Штаб группы Дувр',0,9,47);
  const g=kit(h,'Галерея связи','quay'),roof=node(h,'Противоосколочная кровля'),r=kit(roof,'Свод');
  const brass=kit(h,'Дежурный свет'),map=board(h,owned);
  g.box(0,-.55,0,19,1.1,11,ink);
  for(const d of [-1,1]){
    for(const z of [-3.6,3.6]){
      g.box(d*3.1,-5,z,1.4,10,1.6,sand);
      g.bar([d*3,-7,z],[d*9,-1,z],.41,sea);
      g.bar([d*3,-7,z],[d*3,-9,z*4],.28,rust);
    }
    g.box(9*d,2.5,0,.33,5,9.3,sea);
    g.box(8*d,2.5,-4,2,5,1,sand);
    r.box(d*6,2.5,4.76,6,5,.35,sand);
    for(let j=0;j<4;j++)r.box(d*(3.74+j*1.49),2.7,4.97,1.23,1.43,.17,ink);
    g.box(d*6,-4.6,0,2.8,9.3,3.2,iron);
    g.box(d*4,-8.99,0,4.25,.25,3.11,iron);
    for(const y of [-7,-2,1.4]){
      g.box(6*d,y,1.61,1.69,2.59,.12,ink);
      g.box(6*d,y,1.71,.045,2.59,.12,gold);
    }
    r.pipe([d*7,5.4,0],[d*7,16,0],.125,iron);
    for(const z of [-4,4])r.bar([d*7,14,0],[d*8,5,z],.055,iron);
    for(let j=0;j<4;j++)r.bar([d*7,10+j*1.5,-1.79],[d*7,10+j*1.5,1.79],.112,rust);
    for(let j=0;j<5;j++){
      const x=d*(4.4+.62*j);
      g.box(x,2.5,-3.88,.53,4.41,.63,sea);
      for(let i=0;i<12;i++)g.oval(x,.79+i*.31,-3.52,.11,.11,.11,i%4?gold:red);
    }
  }
  g.box(0,2.48,-4.28,15,4.96,.6,ink);
  g.box(0,2.51,-3.94,8.06,4.17,.48,rust);
  r.box(0,5.32,0,19.65,.69,11.44,iron);r.box(0,5.72,0,20,.16,11.71,red);
  r.box(0,2.54,4.74,6,5,.3,sea);
  sign(roof,'ШТАБ   •   04',0,3.12,4.92,5.57,1.03);
  r.finish();
  for(let i=-2;i<=2;i++){
    const x=i*1.84;
    g.box(x,.45,1.64,1.8,.89,1.21,sea);
    g.box(x,.95,1.64,1.82,.13,1.35,rust);
    g.box(x-.4,1.029,1.59,.63,.03,.87,sand);
    g.box(x+.37,1.12,1.39,.53,.2,.44,ink);
    g.pipe([x+.37,1.22,1.45],[x+.37,1.27,1.45],.148,gold);
    g.bar([x+.14,1.35,1.29],[x+.61,1.35,1.29],.092,ink);
    for(const d of [.14,.61])g.oval(x+d,1.31,1.29,.17,.19,.21,iron);
    brass.box(x,4.75,-1.2,1.45,.07,.29,sand);
  }
  g.finish();
  const lamps=shine(brass.finish(),'Оповещение',2,1,.6,owned);
  const crew=[-3.68,1.84,3.68].map((x,i)=>{
    const a=buildGroundCrew(h,'Связист '+i,i,'dispatch',{character:['editor','alice','keeper'][i]});
    a.root.position.set(x,0,2.64);a.root.rotation.y=Math.PI;return a;
  });
  views.hq=[h,[0,1.66,-3.7],[-2.8,3.15,7.44]];
  views.hqBoard=[h,[0,2.12,-3.66],[0,2.39,4.92]];
  views.hqCut=[h,[0,1.53,0],[6,9,14]];
  views.hqOutside=[h,[0,1,0],[11,8,24]];
  return (s,t,id)=>{
    const inside=commandViews.includes(id)&&id!=='hqOutside';
    roof.setEnabled(!inside);lamps.emissiveColor.set(2,(s.alert&&s.active&&!s.result) ? .16 : 1.55,.47);
    if(inside)map(s);
    for(const [i,a] of crew.entries()){
      a.root.setEnabled(inside);
      if(inside)poseGroundCrew(a,t,0,false,{beat:(t+i*3)%7,duration:4,lookDown:.36});
    }
  };
}
