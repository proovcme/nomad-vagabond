import {kit,node,sign,consoleDesk,engine,girder,station,ink,iron,red,sand,gold,sea,rust,glass} from './eastKit.js';

export function eastPower(root,rows){
  const n=node(root,'Газовая станция',-88,0,-12);
  const f=kit(n,'Резервная станция'),wall=kit(n,'Стальная обшивка');
  for(let i=0;i<24;i++){
    const a=2*Math.PI*i/24,x=Math.sin(a),z=Math.cos(a),g=z>-.01?wall:f;
    g.box(x*11,16,z*11,2.93,32,.24,sea,a);
    g.box(x*11.18,16,z*11.18,.34,32,.49,iron,a);
    for(let j=0;j<4;j++){
      const b=a+Math.PI/12;
      g.bar([x*11.39,8*j,z*11.39],[Math.sin(b)*11.39,8*j+8,Math.cos(b)*11.39],.085,iron);
      g.box(x*11.44,j*8+4,z*11.44,3.05,.13,.17,iron,a);
    }
    for(let j=0;j<=4;j++)g.box(x*11.36,8*j,z*11.36,3.04,.38,.51,j===4?red:sand,a);
    g.bar([x*11,32,z*11],[0,34,0],.14,ink);
  }
  wall.pipe([0,32,0],[0,32.4,0],11.66,iron);
  f.pipe([0,.1,0],[0,.8,0],10.88,ink);
  f.pipe([-8,1,7],[-8,1,19],.54,red);
  f.pipe([-8,1,19],[15,1,19],.54,red);
  const level=consoleDesk(f,0,.81,4,['ОБЪЁМ','ГАЗ','ТОК']);
  for(const x of [-3,3]){
    f.pipe([x,.81,1],[x,3.51,1],.32,sea);
    f.pipe([x,3.51,1],[x,3.51,-8],.31,ink);
    f.hoop(x,2,1.54,1.32,.095,red,'z');
    for(let i=0;i<4;i++)f.box(x,1.1+i*.7,1,.75,.13,.73,gold);
  }
  engine(f,0,.81,-1,6);
  f.finish();
  const gas=node(n,'Газовый поршень'),p=kit(gas,'Диск');
  p.pipe([0,0,0],[0,.5,0],10.81,gold);
  for(const x of [-6,-3,0,3,6])p.box(x,.65,0,.32,.5,16,ink);
  p.finish();
  rows.gas=station(n,wall.finish(),[[0,16,0],[49,36,65]],[[0,15,0],[8,22,65]],[n,[0,.63,0],[0,2.42,5.41]]);
  const tower=node(root,'Ветростанция',78,0,-51),t=kit(tower,'Фермы'),cap=kit(tower,'Гондола');
  girder(t,0,0,0,30,2.4);
  t.box(0,.43,0,10,.83,10,iron);
  for(const s of [-1,1]){
    t.box(s*2.35,1,2.41,1.1,1.9,1.11,red);
    t.box(s*.52,15,2.7,.11,30,.12,red);
    t.bar([s*2.4,22,0],[s*14,.36,9],.061,ink);
    t.box(s*14,.63,9,1.41,1.26,1.45,sand);
    t.pipe([s*1.6,.89,-3],[s*1.6,.89,7],.19,red);
  }
  for(let i=1;i<72;i++)t.bar([-.52,.4*i,2.7],[.52,.4*i,2.7],.049,sand);
  for(let i=0;i<4;i++){
    const x=-15+3*i;
    t.box(x,1.34,4,2.2,2.71,4,sea);
    for(let k=0;k<6;k++)t.box(x,.57+k*.32,6.09,2.02,.16,.28,iron);
    t.pipe([x,2.71,4],[x,3.52,4],.22,gold);
  }
  t.pipe([-15,3.52,4],[0,3.52,4],.14,ink);
  t.box(0,30,0,9,.5,7,iron);
  t.box(0,30.65,-3.3,9,1,1,sand);
  engine(t,0,30.26,0,5);
  t.pipe([-6,32,0],[0,32,0],.51,ink);
  const rpm=consoleDesk(t,1,30.28,1.46,['ВЕТЕР','ВАЛ','ЗАРЯД']);
  cap.rounded(.3,32,0,8.94,3.89,4.32,sea);
  const hub=node(tower,'Ротор',-6,32,0),r=kit(hub,'Лопасти');
  for(let i=0;i<3;i++){
    const a=2*Math.PI*i/3,y=Math.cos(a),z=Math.sin(a);
    r.bar([0,0,0],[0,11*y,11*z],.49,sand);
    r.bar([0,11*y,11*z],[0,13*y,13*z],.5,red);
  }
  r.pipe([-1,0,0],[1,0,0],1.22,red);t.finish();r.finish();
  rows.turbine=station(tower,cap.finish(),[[0,22,0],[-75,39,39]],[[0,31.7,0],[5,36,13]],[tower,[-.62,30.73,.1],[1,31.9,2.82]]);
  const mast=node(root,'Зондовая площадка',-75,0,-49);
  const anchor=kit(mast,'Лебёдка');
  anchor.pipe([0,.1,0],[0,.9,0],6,iron);engine(anchor,2,1,0);anchor.finish();
  const thread=node(mast,'Канат'),l=kit(thread,'Привязь');
  l.box(0,.5,0,.085,1,.085,ink);l.finish();
  const pod=node(mast,'Explorer II'),g=kit(pod,'Гондола','canvas'),shell=kit(pod,'Кожух');
  g.oval(0,24,0,32,37,32,sand);
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    const point=h=>[Math.cos(a)*16.05*Math.sin(h),24+18.54*Math.cos(h),Math.sin(a)*16.05*Math.sin(h)];
    for(let i=0;i<20;i++)g.bar(point(i*Math.PI/20),point((i+1)*Math.PI/20),.044,rust);
  }
  g.hoop(0,24,0,32.14,.42,red,'y');g.hoop(0,23,0,32.08,.14,red,'y');
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
    g.bar([x,2,z],[x*11,11,z*11],.06,ink);
    g.bar([x*11,11,z*11],[x*14,15,z*14],.09,red);
    const face=z>0?shell:g;
    if(i===6){
      face.box(0,.63,-1.72,.94,1.26,.13,sand);
      face.box(0,2.05,-1.72,.94,.33,.13,sand);
      face.hoop(0,1.57,-1.57,.82,.087,ink,'z');
    }else{
      face.box(x*1.72,1.1,z*1.72,.94,2.21,.13,sand,a);
      face.box(x*1.79,1.57,z*1.79,.62,.56,.05,glass,a);
    }
    face.box(x*1.83,.56,z*1.83,.96,.29,.12,red,a);
  }
  g.pipe([0,-.17,0],[0,0,0],1.83,iron);
  g.pipe([0,2.22,0],[0,2.43,0],1.83,red);
  const altitude=consoleDesk(g,0,0,-.41,['ВЫСОТА','ТРОС','ПОДЪЁМ']);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    if(j!==6)g.box(Math.sin(a)*1.58,1.11,Math.cos(a)*1.58,.087,2.23,.1,iron,a);
    for(const y of [.29,1.96])g.box(Math.sin(a)*1.54,y,Math.cos(a)*1.54,.87,.059,.11,sea,a);
  }
  for(const x of [-1.25,1.25]){
    g.pipe([x,.08,0],[x,1.41,0],.21,sea);
    g.pipe([x,1.41,0],[x,1.58,0],.1,gold);
    g.pipe([x,1.58,0],[x,1.84,-.74],.04,rust);
    g.hoop(x,1.42,.25,.32,.045,red,'z');
  }
  shell.hoop(0,1.44,1.81,.88,.12,ink,'z');
  g.finish();
  rows.aerostat=station(pod,shell.finish(),[[0,20,0],[26,15,79]],[[0,1.1,0],[2,1.9,4.4]],[pod,[0,.86,-.89],[0,1.61,.91]]);
  return s=>{
    level(s.gas/6,s.stopped.has('gas')?0:.73,s.battery/3);
    altitude(s.alt/160,s.alt/160,s.ascending?.75:.25);rpm(s.wind/30,s.rpm/36,s.battery/3);
    gas.position.y=4+4.4*s.gas;
    hub.rotation.x=s.angle;
    pod.position.y=thread.scaling.y=6+s.alt;
  };
}
