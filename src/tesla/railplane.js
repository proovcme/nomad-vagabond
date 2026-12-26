import {kit,node,rail,sign,hull,iron,ink,sand,sea,red,gold} from '../park/eastKit.js';
import {installThrustPropellers} from '../props/liftPropellers.js';

export function railplane(base,views){
  const line=node(base,'Линия Бенни',5,0,-15),len=Math.hypot(133,147);
  line.rotation.y=Math.atan2(147,133);
  const t=kit(line,'Эстакада');
  for(const x of [0,len]){
    t.box(x,-.35,0,23,.68,11,iron);
    t.box(x,-.88,0,22,.38,10,red);
    for(const a of [-9,9]){
      for(const z of [-3,3])t.bar([x+a,0,z],[x+a,6.1,z],.17,sea);
      t.box(x+a,6,0,.4,.4,6.5,sea);
    }
    rail(t,x,0,-5,21);
    t.box(x,.02,3,20,.035,.16,gold);
  }
  t.box(len,-.45,7,9,.53,6,iron);
  for(const h of [5.1,7.2])t.box(len/2,h,0,len+22,.19,.59,ink);
  for(let i=0;i<60;i++){
    const x=-10+i*(len+20)/60;
    t.bar([x,5.1,0],[x,7.2,0],.08,iron);
    t.bar([x,5.1,0],[x+(len+20)/60,7.2,0],.09,i%6?sea:red);
  }
  t.finish();
  const car=node(line,'Воздушный экспресс',len,2.54),shell=node(car,'Обшивка');
  const g=kit(car,'Тележки и салон'),k=kit(shell,'Алюминий');
  hull(k,[[-7,0,.04,.04],[-6,0,1.19,1.03],[-4,0,1.62,1.39],[4,0,1.62,1.39],[6,0,1.19,1.03],[7,0,.04,.04]],'#e5d9bb');
  for(const s of [-1,1]){
    k.box(0,-.34,1.36*s,9.3,.28,.14,red);
    for(let i=-5;i<=5;i++){
      const x=i*.82,z=s*(1.34-Math.max(0,Math.abs(x)-3.9)*.26);
      k.box(x,.32,z,.73,.77,.15,sea);
      k.box(x,.32,z+s*.05,.62,.65,.1,ink);
    }
    g.box(3.9*s,1.97,0,1.82,.8,.42,iron);
    for(const x of [s*3.9-.5,s*3.9+.5])g.pipe([x,2.62,-.54],[x,2.62,.54],.31,ink);
    g.pipe([s*6,0,0],[s*7.42,0,0],.18,sea);
    g.oval(s*7.55,0,0,.72,.56,.56,red);
    g.box(0,-.38,s*.92,9.9,.13,.09,gold);
    for(let j=2;j<=4;j++){
      g.box(j*s,-.62,0,.75,.5,1.9,sea);
      g.box((j-.38)*s,-.04,0,.14,.95,1.9,sea);
    }
  }
  g.rounded(0,-1.07,0,11,.4,2.1,ink);
  g.rounded(0,1.09,0,10,.23,1.35,sand);
  const drum=node(car,'Топливо'),d=kit(drum,'Одна бочка');
  d.pipe([0,-.85,0],[0,.51,0],.53,red);
  for(const y of [-.79,-.56,.23,.47])d.hoop(0,y,0,1.04,.082,gold,'y');
  d.finish();
  const mat=g.finish().material;k.finish();
  const drive=installThrustPropellers(car,[-7.25,7.25].map(x=>({x,y:0,z:0,radius:1.89})),mat,0);
  sign(shell,'BENNIE   •   03',0,-.59,1.42,3.8,.4);
  views.bennie=[car,[0,0,0],[-13,4,19]];
  views.bennieCut=[car,[0,0,0],[4,3.9,15]];
  views.bennieSeat=[car,[2.62,.39,3],[2.5,.51,.19]];
  return (s,id)=>{
    car.position.x=s.travel*len;
    drive.power=s.moving?(s.cargo?-1:1):0;
    shell.setEnabled(!['bennieCut','bennieSeat'].includes(id));drum.setEnabled(s.cargo);
  };
}
