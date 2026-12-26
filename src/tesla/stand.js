import {kit,node,sign,hull,consoleDesk,iron,ink,sand,sea,red,gold} from '../park/eastKit.js';

export function stand(base,views){
  const plinth=node(base,'Весы',20,0,-3);
  const pivot=node(plinth,'Поворот биплана',0,7.3),shell=node(pivot,'Правая консоль');
  const g=kit(plinth,'Силовая рама'),f=kit(pivot,'Геликоптероплан'),right=kit(shell,'Расчалки');
  g.rounded(0,.27,0,14,.51,12,sea);
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      g.bar([d*3,.5,s*5.45],[0,7.3,s*5.45],.22,iron);
      g.bar([d*3,.5,s*4.75],[0,7.3,s*5.45],.096,gold);
    }
    g.box(0,3.8,s*5.45,3.28,.14,.24,iron);
    g.pipe([0,7.3,s*4.28],[0,7.3,s*5.82],.28,gold);
    g.hoop(0,7.3,s*5.57,1.31,.24,red,'z');
    const side=s===1?right:f;
    for(const d of [-1,1]){
      const y=d*2.35;
      side.box(-.3,y,s*2.29,3.32,.16,4.59,sand);
      side.pipe([1.37,y,0],[1.37,y,s*4.64],.131,red);
      side.box(-.28,y,s*4.48,3.36,.18,.33,red);
      side.box(-2.2,y,s*2.3,.42,.09,4.58,sea);
      for(let j=1;j<=6;j++)side.box(-.36,y,s*j*.67,3.13,.185,.054,'#be8854');
      const x=d*1.14;
      for(const z of [.89,4.29])side.pipe([x,-2.36,s*z],[x,2.36,s*z],.077,sea);
      side.pipe([x,-2.35,s*.89],[x,2.35,s*4.29],.023,ink);
      side.pipe([x,2.35,s*.89],[x,-2.35,s*4.29],.023,ink);
      side.pipe([0,0,s*4.32],[x,y,s*4.29],.099,iron);
      side.pipe([-3.9,d*1.78,s*.87],[-1.2,y,s*.87],.079,iron);
      side.hoop(-3.93,d*1.78,s*.88,.53,.13,ink,'z');
    }
    side.pipe([-.62,0,s*.97],[-.62,0,s*.48],.094,gold);
  }
  hull(f,[[.47,0,.4,.4],[.88,0,.77,.77],[1.72,0,.69,.69],[2.25,0,.22,.22]],sea);
  for(let i=0;i<6;i++)f.hoop(.91+i*.15,0,0,1.48-i*.025,.083,gold);
  f.pipe([1,0,0],[2.86,0,0],.17,iron);
  const shaft=node(pivot,'Винт',2.76),k=kit(shaft,'Орех');
  k.oval(.12,0,0,.83,.68,.68,red);
  for(const s of [-1,1]){
    k.oval(0,s*1.79,0,.15,3.52,.47,'#9b502d');
    k.oval(0,s*3.35,0,.16,.29,.26,gold);
  }
  const chair=node(pivot,'Кресло на цапфах',-.62),c=kit(chair,'Кресло');
  c.box(0,-.37,0,.76,.14,.88,red);c.box(-.37,.1,0,.15,1.07,.88,red);
  for(const s of [-1,1]){
    c.box(0,0,s*.46,.87,.13,.09,gold);
    c.pipe([.4,-.36,s*.4],[.78,-.79,s*.4],.044,iron);
    c.box(.78,-.78,s*.4,.26,.09,.13,ink);
  }
  const meter=consoleDesk(g,2,.52,4.68,['ВАЛ','ВВЕРХ','ВПЕРЁД']);
  g.finish();k.finish();c.finish();right.finish();f.finish();
  sign(plinth,'US 1 655 114   •   1928',0,.41,6.12,6,.68);
  views.tilt=[plinth,[0,6,0],[13,10,19]];
  views.tiltCut=[plinth,[0,7.23,0],[2,9.3,12]];
  views.tiltSeat=[chair,[1,.32,0],[.11,.48,0]];
  return (s,id)=>{
    const a=s.stand;
    pivot.rotation.z=a.angle*Math.PI/180;chair.rotation.z=a.seat*Math.PI/180;
    shaft.rotation.x=a.shaft;shell.setEnabled(id!=='tiltCut');
    meter(a.rpm,a.vertical/600,a.horizontal/600);
  };
}
