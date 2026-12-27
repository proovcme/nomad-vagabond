import {node,kit,rail,consoleDesk,ink,iron,sea,rust,red,gold,sand} from '../park/eastKit.js';
import {Waterworks} from './water.js';

const blue='#127891',aqua='#55d5e0',copper='#bd6f3a';
const tau=2*Math.PI;
function main(f,r,c,...points){
  for(let i=1;i<points.length;i++){
    f.pipe(points[i-1],points[i],r,c);
    f.oval(...points[i],r*2.15,r*2.15,r*2.15,c);
  }
}
// Deck coordinates in metres. +Z faces the service railing, -Z the boiler.
// Each shell comes off separately from the contents and the fixed pipework.
function works(root){
  const f=kit(root,'Водосборный двор'),shell=kit(root,'Клёпаные баки');
  f.rounded(0,-.34,0,22,.68,13,iron);
  f.box(0,-.94,0,20,.54,11,rust);
  for(const x of [-9,-3,3,9]){
    f.bar([x,-1,5],[x*.74,-3.61,-18],.27,sea);
    f.bar([x,-1,-5],[x*.74,-3.61,-18],.23,iron);
    f.bar([x*.74,-3.61,-18],[x*.74,-1,-18],.24,ink);
  }
  for(const s of [-1,1]){
    rail(f,5.48*s,0,6.17,10.8);
    f.bar([s*1.21,1,-6],[s*1.21,1,-16.6],.058,sand);
    for(let i=0;i<6;i++)f.box(1.21*s,.5,-6-i*2.08,.09,1,.09,red);
  }
  f.box(0,-.18,-11.24,2.61,.36,10.7,iron);
  for(let i=0;i<20;i++)f.box(0,.026,-6.42-i*.5,2.31,.042,.084,gold);
  // 24 m³ receiving cistern, 8 m³ gravity tank. Sight glass floats
  // stay outside the jackets, even when the station is viewed from afar.
  for(const [x,y,r,h] of [[-5,.38,1.96,2],[5,9.6,1.05,2.35]]){
    f.pipe([x,y-.24,0],[x,y,0],r+.18,ink);
    f.pipe([x,y+h+.1,0],[x,y+h+.23,0],r+.17,iron);
    f.pipe([x,y+h+.22,0],[x,y+h+.52,0],r*.49,rust);
    shell.pipe([x,y,0],[x,y+h+.1,0],r+.05,sea);
    for(let j=0;j<=4;j++){
      const v=y+j*h/4;
      f.hoop(x,v,0,2*r+.12,.078,j===4?gold:ink,'y');
      if(j%2)continue;
      for(let i=0;i<24;i++){
        const a=tau*i/24;
        f.oval(x+(r+.094)*Math.sin(a),v,(r+.094)*Math.cos(a),.068,.068,.068,sand);
      }
    }
    f.box(x,y+h/2,r+.15,.29,h,.13,ink);
    for(let i=0;i<=10;i++)f.box(x-.09,y+i*h/10,r+.224,i%5?.105:.21,.019,.02,sand);
    for(const s of [-1,1])f.pipe([x+s*.17,y,r+.2],[x+s*.17,y+h,r+.2],.032,copper);
  }
  for(let j=0;j<2;j++){
    const x=-5+(j?1.86:-1.86);
    // Opposed gutter falls feed a common leaf screen above the cistern.
    for(const s of [-1,1]){
      f.bar([x+s*1.86,5.7,-2.62],[x,4.91,-2.62],.093,ink);
      f.bar([x+s*1.86,5.7,2.62],[x,4.91,2.62],.093,ink);
      for(let i=0;i<8;i++){
        const z=-2.45+i*.7;
        f.bar([x+s*1.86,5.7,z],[x,4.91,z],.05,sand);
        f.cloth([x+s*1.86,5.7,z-.35],[x+s*1.86,5.7,z+.35],.09,sea);
      }
      for(let i=0;i<13;i++)f.box(x+s*(i+.5)*.142,4.93+i*.06,0,.148,.077,5.42,i%4?sea:iron);
      f.pipe([x,0,s*2.62],[x,4.96,s*2.62],.083,iron);
      f.bar([x,3.8,s*2.62],[x+1.6*s,5.51,s*2.62],.05,red);
    }
    main(f,.14,copper,[x,4.9,-2.72],[x,4.9,2.83],[x,3.84,2.83],[-5,3.84,2.83]);
  }
  f.box(-5,3.02,2.83,1.26,.14,.95,sea);
  for(let i=-5;i<=5;i++)f.box(-5+i*.1,3.12,2.83,.041,.08,.91,sand);
  main(f,.19,blue,[-5,3,2.83],[-5,1.55,2.83],[-5,1.55,1.61]);
  // Intake from the low-level roof collector, down the mooring riser.
  main(f,.125,copper,[-4,2.4,-1],[-4,3.2,-2.14],[-4,-1,-2.14],[-4,-2,-22],[-21,-3,-51],[-21,-50,-53]);
  f.pipe([-21,-52,-53],[-21,-49.4,-53],1.28,sea);
  for(const y of [-51.92,-50.68,-49.4])f.pipe([-21,y,-53],[-21,y+.11,-53],1.39,iron);
  f.box(-21,-52.25,-53,4,.48,4,iron);
  f.pipe([-21,-49,-53],[-21,-48.18,-53],.44,red);
  for(let i=0;i<10;i++)f.bar([-21,-4-i*4.5,-51-i*.18],[-22,-4-i*4.5,-51-i*.18],.07,sand);
  // Tower, access ladder and landing.
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=5+a*1.29,z=b*1.29;
    f.box(x,.24,z,.79,.48,.79,sand);
    f.pipe([x,.32,z],[x,9.49,z],.135,iron);
    for(let j=0;j<3;j++){
      const v=.39+j*3;
      f.bar([x,v,z],[10-x,v+3,z],.058,sea);
      f.bar([x,v,z],[x,v+3,-z],.058,sea);
      f.bar([x,v,z],[10-x,v,z],.09,ink);
    }
  }
  f.box(5,9.34,0,4,.28,4,iron);rail(f,5,9.48,-1.85,3.81);rail(f,5,9.48,1.85,3.81);
  for(const x of [6.45,7.04])f.pipe([x,0,1.56],[x,10.45,1.56],.048,red);
  for(let i=1;i<=29;i++)f.bar([6.45,i*.32,1.56],[7.04,i*.32,1.56],.036,sand);
  // Sand beds, motor, crank and delivery check valve.
  for(const z of [-2.02,-.58]){
    f.pipe([-1.94,.27,z],[-1.94,2.65,z],.57,sea);
    for(const h of [.35,1.03,1.69,2.56])f.hoop(-1.94,h,z,1.17,.094,iron,'y');
    main(f,.11,copper,[-4,.81,z*.54],[-1.94,.81,z*.54],[-1.94,2.8,z]);
    main(f,.12,blue,[-1.94,.38,z],[-.81,.38,z],[-.81,.38,.9]);
  }
  f.box(.28,.18,.59,3.92,.36,2.31,ink);
  f.pipe([0,1.05,-.33],[0,1.05,1.24],.53,sea);
  for(let i=0;i<10;i++)f.pipe([0,1.05,i*.12],[0,1.05,i*.12+.041],.59,iron);
  f.box(1.28,.78,1.22,1.56,.84,.83,rust);
  main(f,.15,blue,[1.57,1.12,1.22],[2.5,1.12,1.22],[2.5,12.57,1.22],[5,12.57,1.22],[5,12.57,0],[5,12.25,0]);
  for(let i=0;i<8;i++)f.pipe([2.5,1.45*i+1.65,1.22],[2.5,1.45*i+1.77,1.22],.216,gold);
  main(f,.19,blue,[5,9.6,0],[5,1.13,0],[5,1.13,3.11],[5,-1,3.11],[5,-1,-22],[5,2,-22]);
  main(f,.162,blue,[5,-1,-22],[5,-2,-29],[-22,-3,-51],[-22,-52,-53]);
  for(let j=0;j<6;j++)f.pipe([5,1.65+j*1.33,0],[5,1.78+j*1.33,0],.238,sand);
  const fly=kit(root,'Маховик');
  fly.hoop(0,0,0,1.4,.15,red,'z');
  fly.pipe([0,0,-.37],[0,0,.18],.19,gold);
  const valve=kit(root,'Задвижка');
  valve.hoop(0,0,0,.82,.086,red,'z');
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    fly.bar([0,0,0],[.68*Math.cos(a),.68*Math.sin(a),0],.049,sand);
    valve.bar([0,0,0],[.4*Math.cos(a),.4*Math.sin(a),0],.038,red);
  }
  const rotor=fly.finish(),gate=valve.finish();
  rotor.position.set(0,1.05,1.5);gate.position.set(5,1.13,3.38);
  const water=kit(root,'Поток из лотка'),spray=kit(root,'Прорыв');
  for(let i=-2;i<=2;i++)water.pipe([i*.066,0,0],[i*.075,.69,.02],.038,aqua);
  for(let i=-4;i<=4;i++){
    const x=5+i*.026,h=1.38+Math.abs(i)*.08;
    main(spray,.029,aqua,[5,1.1,2.25],[x,h,2.83],[x+i*.17,.14,4+i*.16]);
  }
  const inlet=water.finish();inlet.position.set(-5,3.12,2.83);
  function contents(x,y,r,h){
    const src=kit(root,'Запас воды');
    src.pipe([0,0,0],[0,h,0],r,blue);
    src.box(.054,h,r+.26,.12,.08,.088,gold);
    const m=src.finish();m.position.set(x,y,0);return m;
  }
  return {frame:f.finish(),skin:shell.finish(),upper:contents(5,9.6,1.05,2.35),
    lower:contents(-5,.38,1.96,2),rotor,gate,inlet,leak:spray.finish()};
}
export function waterStations(grid,rows,views){
  let master;
  for(const n of grid.nodes){
    n.water=new Waterworks(n.id);
    const row=rows[n.id],root=row.hydro=node(row.base,'Водокачка · '+n.name,-22,0,-53);
    root.rotation.y=Math.PI;
    if(!master)row.parts=master=works(root);
    else row.parts=Object.fromEntries(Object.entries(master).map(([k,m])=>[k,m.clone(m.name,root,true)]));
  }
  const post=node(rows.yard.hydro,'Пост машиниста',-1,0,3.95),panel=kit(post,'Манометры');
  const read=consoleDesk(panel,0,0,0,['ОТСТОЙНИК','БАШНЯ','НАПОР'],['× 10 %','× 10 %','× 0,15 бар']);
  panel.finish();
  return {post,pointTo(id){
    const root=rows[id].hydro;
    post.parent=root;
    views.waterworks=[root,[0,5,0],[12,11,26]];
    views.waterCut=[root,[0,5,0],[.36,8,19]];
    views.waterIntake=[root,[-5,2.82,.9],[-1.85,4.04,9.56]];
    views.waterDesk=[post,[0,1.17,0],[0,1.6,1.53]];
  },update(row,w,dt,t,id){
    const p=row.parts;
    const cut=id==='waterCut'||id==='waterIntake';
    p.skin.setEnabled(!cut);
    p.upper.scaling.y=Math.max(.001,w.level);p.lower.scaling.y=Math.max(.001,w.raw/w.capacity);
    p.inlet.setEnabled(w.rain>0);p.leak.setEnabled(w.leak>0);
    if(w.flow)p.rotor.rotation.z+=dt*6.3;
    p.gate.rotation.z=w.main?0:.56;
    p.leak.scaling.y=1+.07*Math.sin(t*21);
    p.inlet.scaling.x=.87+.13*Math.cos(t*25);
    if(id==='waterDesk')read(w.raw/w.capacity,w.level,w.bar/1.5);
  }};
}
