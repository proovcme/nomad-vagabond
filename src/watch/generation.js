import {kit,node,rail,consoleDesk,engine,ink,sand,sea,iron,rust,gold,red} from '../park/eastKit.js';

const sides=[-1,1],tau=Math.PI*2;
const copper='#c86c37',green='#276555',cream='#e6d5aa';
function alternator(base,x,z,diesel){
  const frame=node(base,diesel?'Резерв Булони':'Генератор ветростанции',x,0,z);
  const fixed=kit(frame,'Станина и обмотки');
  const cover=node(frame,'Кожух'),c=kit(cover,'Щиты');
  const shaft=node(frame,'Вал',0,1.42,0),r=kit(shaft,'Якорь');
  fixed.box(-1.73,.19,0,8.52,.38,2.77,ink);
  for(const a of [-1.46,1.46]){
    fixed.box(a,.74,0,.33,.79,1.87,iron);
    fixed.pipe([a-.13,1.42,0],[a+.13,1.42,0],.46,sea);
    for(const s of sides)fixed.pipe([a,.33,s*.88],[a,.61,s*.88],.104,gold);
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24,y=Math.cos(a),z=Math.sin(a);
    const f=z>.01?c:fixed;
    f.pipe([-.98,1.42+y,z],[.98,1.42+y,z],.143,i%3?green:sea);
    for(const x of sides){
      f.bar([x*.88,1.42+.83*y,.83*z],[x*1.08,1.42+.75*y,.75*z],.099,copper);
      r.bar([x*.76,0,0],[x*.76,.69*y,.69*z],.038,iron);
    }
    r.pipe([-.79,.603*y,.603*z],[.79,.603*y,.603*z],.075,i%2?gold:copper);
  }
  for(const x of [-.91,-.76,.76,.91])c.hoop(x,1.42,0,2.28,.081,iron);
  c.box(0,1.65,1.17,.77,.49,.07,gold);
  for(let i=-2;i<3;i++)c.box(i*.117,1.65,1.22,.084,.23,.03,ink);
  r.pipe([-4,0,0],[2.12,0,0],.17,iron);
  for(const x of [1.73,1.89,2.05])r.pipe([x-.056,0,0],[x+.056,0,0],.293,copper);
  r.hoop(-2,0,0,1.86,.19,rust);
  for(let i=0;i<8;i++){
    const a=i*tau/8;r.bar([-2,0,0],[-2,.89*Math.cos(a),.89*Math.sin(a)],.064,gold);
  }
  if(diesel){
    engine(fixed,-4.28,.7,0,3.98);
    fixed.pipe([-5.91,2.14,0],[-5.91,8.7,0],.21,ink);
    for(const y of [6.9,8.2])fixed.pipe([-5.91,y,0],[-5.91,y+.19,0],.25,rust);
  }else{
    fixed.pipe([-4,1.42,0],[-4,7.01,0],.31,iron);
    fixed.box(-4,1.31,0,1.64,1.66,1.73,sea);
    for(let i=0;i<8;i++)fixed.box(-4.68+i*.19,1.31,.89,.053,1.32,.08,ink);
    for(const y of [2.41,4.52,6.32])fixed.pipe([-4,y,0],[-4,y+.17,0],.42,gold);
  }
  fixed.finish();r.finish();c.finish();
  return {frame,cover,shaft};
}

export function powerhouse(base,n){
  const hall=node(base,'Ветроэлектрическая станция',0,0,-31),f=kit(hall,'Корпус','quay');
  const lid=node(hall,'Съёмный фасад'),skin=kit(lid,'Световой фонарь');
  const diesel=n.id==='boulogne';
  f.box(0,-.55,0,30,1.06,17,iron);
  f.box(0,-1.34,0,27,.56,15,red);
  f.box(0,-.24,15,4,.45,14,sand);
  for(const d of sides){
    for(const x of [0,14]){
      const x0=x?x*d:0;
      if(x||d===1)f.bar([x0,-1.36,6],[x0,-2.36,25],.34,ink);
    }
    f.bar([d*1.84,.93,8],[d*1.84,.93,22],.066,iron);
    for(let i=0;i<7;i++)f.bar([d*1.84,0,9+i*2],[d*1.84,1,9+i*2],.058,rust);
    f.box(d*10,3.25,0,.32,6.5,12,cream);
    for(let i=0;i<6;i++)f.box(d*9.79,3.28,-5+i*2,.21,6.5,.32,iron);
    f.box(d*9.83,.56,0,.14,1.09,12,green);
    for(let i=0;i<3;i++){
      const y=2.91+i*.3;
      f.pipe([d*9.39,y,-5.54],[d*9.39,y,4.6],.084,copper);
      f.pipe([d*9.39,y,4.6],[d*9.39,.33,4.6-i*.22],.083,iron);
    }
    skin.box(d*5.61,1.14,6,8.62,2.27,.23,cream);
    skin.box(d*5.61,3.54,6,8.58,2.42,.19,ink);
    rail(f,8*d,0,7.91,12);
    for(const z of [-5,0,5]){
      f.bar([d*11,0,z],[d*11,-3,z],.22,ink);
      f.bar([d*11,-3,z],[d*4,-1,z],.12,rust);
    }
  }
  f.box(0,3.23,-6,20,6.47,.31,cream);
  for(let j=0;j<20;j++){
    const x=-9.5+j;
    f.box(x,3.54,-5.8,.89,2.43,.17,sea);
    if(Math.abs(x)>1)skin.box(x,3.55,6.17,.089,2.64,.18,sand);
    if(j%2===0)f.box(x,5.9,-4.8,1.26,.2,.39,gold);
  }
  skin.box(0,5.62,6,20,1.79,.32,rust);
  skin.box(0,6.51,0,21,.36,13,sea);
  skin.box(0,6.83,0,21.52,.31,13.43,sand);
  for(let i=0;i<3;i++){
    const y=2.6+i*.24;
    f.pipe([4.3,1.42+i*.18,-3.11],[4.3,y,-4.1],.071,copper);
    f.pipe([4.3,y,-4.1],[9.41,y,-4.1],.074,copper);
    for(const x of [4.52,6.5,8.52])f.pipe([x,y,-4.1],[x,y,-4.42],.105,cream);
  }
  for(const x of [-7,7]){
    f.box(x,.97,-4.8,2.1,1.94,1.39,sea);
    for(let j=0;j<12;j++)f.box(x-.93+j*.167,1,-4,.067,1.65,.21,iron);
    for(const k of [-.61,0,.61])f.pipe([x+k,2,-4.62],[x+k,2.46,-4.62],.122,sand);
  }
  f.box(0,.01,2.54,12,.022,.111,gold);
  for(let i=0;i<19;i++)f.box(-5.4+i*.6,.021,2.7,.32,.022,.19,ink,.47);
  f.finish();skin.finish();
  const rack=node(hall,'Щит машиниста',5.04,0,3.33),panel=kit(rack,'Рубильники');
  const gauges=consoleDesk(panel,0,0,0,['ВЕТЕР','ВЭС','СЕТЬ']);panel.finish();
  const main=alternator(hall,2,diesel?-2:0,false);
  const reserve=diesel?alternator(hall,2,1.93,true):null;
  const tower=node(hall,'Башня',-2,0,diesel?-2:0),p=kit(tower,'Шарнир');
  for(const d of sides)for(const z of sides){
    p.bar([d*2.9,6.8,z*2.9],[d*.63,26,z*.63],.16,ink);
    for(let j=0;j<8;j++){
      const lo=2.9-2.27*j/8,hi=lo-2.27/8,y=6.8+2.4*j;
      const a=[d*lo,y,z*lo];
      p.bar(a,[-d*hi,y+2.4,z*hi],.065,iron);
      p.bar(a,[d*hi,y+2.4,-z*hi],.065,iron);
    }
  }
  p.pipe([0,5.9,0],[0,26,0],.28,red);
  p.pipe([0,25.39,0],[0,25.96,0],1.45,gold);
  p.finish();
  const yaw=node(tower,'Поворотная головка',0,27,0),h=kit(yaw,'Обтекатель');
  h.pipe([-3,0,0],[2,0,0],1.08,green);
  h.oval(2,0,0,3.6,2.18,2.19,sea);
  for(const x of [-2.4,-2,1.71])h.pipe([x,0,0],[x+.13,0,0],1.12,gold);
  h.bar([1,0,0],[6,.62,0],.095,ink);h.box(6.32,.64,0,1.67,1.14,.11,rust);h.finish();
  const hub=node(yaw,'Ветроколесо',-3.52,0,0),wheel=kit(hub,'Три лопасти');
  wheel.pipe([-.51,0,0],[.64,0,0],.83,rust);
  for(let i=0;i<3;i++){
    const a=i*tau/3,at=(r,u=0)=>[0,r*Math.cos(a)-u*Math.sin(a),r*Math.sin(a)+u*Math.cos(a)];
    wheel.pipe(at(.52),at(2.12),.19,iron);
    for(let j=0;j<22;j++){
      const b=2+j*.49,w=.47-j*.013;
      wheel.bar(at(b),at(b+.5),w,j>18?red:cream);
    }
    wheel.bar(at(12.45),at(12.45,-1.71),.092,iron);
    wheel.bar(at(11.62,-1.67),at(12.88,-1.67),.17,sea);
  }
  wheel.finish();
  return {hall,main,reserve,rack,update(dt,grid,mode){
    const cut=mode==='generatorCut',inside=mode==='generatorDesk';
    lid.setEnabled(!cut&&!inside);
    main.cover.setEnabled(!cut);reserve?.cover.setEnabled(!cut);
    const spin=n.rotorPower?Math.min(3.14,n.wind*.48):0;
    hub.rotation.x+=dt*spin;
    yaw.rotation.y+=Math.atan2(Math.sin(n.heading-yaw.rotation.y),Math.cos(n.heading-yaw.rotation.y))*Math.min(1,dt*.7);
    main.shaft.rotation.x+=dt*spin*5;
    if(reserve&&grid.generate)reserve.shaft.rotation.x+=dt*13;
    rack.setEnabled(inside||cut);
    if(inside||cut)gauges(n.wind/30,n.rotorPower/(n.rated+24),n.received/Math.max(1,n.demand));
  }};
}
