import {stand} from './stand.js';
import {kit,node,rail,consoleDesk,sign,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {buildGeneratedIsland} from '../islandGenerator.js?v=mission1';
import {shine} from '../under/town.js';
import {discharger} from './arcs.js';
import {railplane} from './railplane.js';
import {radio} from './radio.js';

const copper='#c76833',white='#ffefcf',sides=[-1,1];
const radial=(radius,y,i,n=16)=>[radius*Math.sin(i*Math.PI*2/n),y,radius*Math.cos(i*Math.PI*2/n)];
function tower(base,owned){
  const g=kit(base,'Деревянные фермы','timber'),c=kit(base,'Коллектор и разрядники');
  const radii=[12,10,8,6.6,5.6,4.9,4.5,4.4,5.7,9];
  for(let i=0;i<12;i++){
    const p=(j,d=0)=>radial(radii[j],j*5,i+d,12);
    for(let j=0;j<9;j++){
      g.bar(p(j),p(j+1),.23,rust);
      g.bar(p(j),p(j,1),.17,sand);
      g.bar(p(j),p(j+1,1),.1,copper);
      g.bar(p(j,1),p(j+1),.1,rust);
      c.pipe(p(j),p(j+1),.069,gold);
    }
    g.box(...p(0),1.6,2,1.6,iron);
    c.pipe(p(9),radial(10.4,47,i,12),.19,gold);
    c.pipe([0,44,0],p(9),.145,iron);
  }
  c.pipe([0,0,0],[0,47,0],1.28,ink);
  for(let i=0;i<46;i++)c.hoop(0,5+.75*i,0,4,.34,i%5?copper:gold,'y');
  for(const y of [10,25,40]){
    c.pipe([0,y-.2,0],[0,y,0],y===10?8:5.7,sea);
    c.hoop(0,y+.87,0,y===10?16:11.4,.11,gold,'y');
    for(let i=0;i<16;i++)c.pipe(radial(y===10?8:5.7,y,i),radial(y===10?8:5.7,y+.9,i),.06,iron);
  }
  c.pipe([0,45,0],[0,47,0],10.3,sea);
  const dome=(i,j)=>radial(10.4*Math.cos(j*Math.PI/24),47+10*Math.sin(j*Math.PI/24),i,32);
  for(let j=0;j<12;j++){
    c.hoop(0,dome(0,j)[1],0,2*dome(0,j)[2],j?.17:.61,gold,'y');
    for(let i=0;i<32;i++)c.pipe(dome(i,j),dome(i,j+1),.148,copper);
  }
  c.oval(0,56.94,0,3.8,.72,3.8,gold);
  for(const s of sides){
    const x=s*33;
    c.oval(s*10.4,47,0,1.5,1.5,1.5,white);
    c.pipe([x,0,0],[x,18,0],.8,sea);
    for(let j=0;j<20;j++)c.hoop(x,4+j*.48,0,2.52,.38,j%4?copper:white,'y');
    for(let j=0;j<3;j++)c.hoop(x,14+j,0,6-j*.66,.93,gold,'y');
    c.oval(x,17.4,0,2.9,1.95,2.9,white);
    for(let j=0;j<4;j++)c.bar([x+3*s,0,2*j-3],[x,5,0],.21,iron);
    c.pipe([x,1,0],[x,1,-7],.32,copper);
    c.pipe([x,1,-7],[0,1,-7],.32,copper);
  }
  g.finish();c.finish();
  const lights=kit(base,'Корона');
  lights.hoop(0,46.54,0,20.78,.42,white,'y');
  for(let i=0;i<32;i++)lights.oval(...dome(i,0),.57,.79,.57,white);
  const glow=shine(lights.finish(),'Эфир',1,1,1,owned);
  const arc=discharger(base,owned);
  return s=>{
    const f=s.air?1:s.running?.44:.04;
    glow.emissiveColor.set(f*.8,f*1.65,f*4);
    arc(s.age,s.air?2:s.running?1:0);
  };
}
function turbine(base,views){
  const hall=node(base,'Лаборатория',-20,0,6),skin=node(hall,'Фасад лаборатории');
  const g=kit(hall,'Машинный зал'),outer=kit(skin,'Кирпич и остекление');
  g.box(0,0,0,17,.4,10,iron);
  g.box(0,3,-4.8,17,6,.45,'#954238');
  for(const s of sides){
    g.box(8.35*s,3,0,.32,6,9.3,rust);
    for(let i=0;i<4;i++){
      const x=-6+4*i;
      const wall=s>0?outer:g;
      wall.box(x,3,4.8*s,4,6,.32,'#954238');
      wall.box(x,3.3,s*4.98,3.42,3.72,.13,sand);
      wall.box(x,3.3,s*5.06,3.14,3.44,.09,ink);
      for(let j=-1;j<=1;j++)wall.box(x+j*.8,3.3,s*5.12,.08,3.42,.09,sea);
      wall.box(x,3.3,s*5.12,3.17,.08,.09,sea);
      wall.box(x+2,3,s*5,.27,6.2,.49,copper);
    }
    outer.bar([0,7.53,0],[0,6,5.6*s],.18,ink);
    for(let i=-16;i<=16;i++)outer.bar([i*.53,7.53,0],[i*.53,6,5.6*s],.267,sea);
  }
  for(const x of [-7,-5]){
    g.pipe([x,.32,-3],[x,12,-3],.65,rust);
    for(let i=0;i<4;i++)g.hoop(x,9+i*.8,-3,1.34,.16,sand,'y');
    g.pipe([x,.31,0],[x,4.4,0],.91,sea);g.oval(x,4.38,0,1.83,1.1,1.83,sea);
    for(const y of [.5,2.8,4.3])g.hoop(x,y,0,1.85,.13,gold,'y');
    g.pipe([x,4.42,0],[x,5.28,0],.19,copper);
  }
  g.pipe([-7,5.25,0],[-.5,5.25,0],.18,copper);
  g.pipe([-.5,5.25,0],[-.5,2.3,1.04],.18,copper);
  g.pipe([-2.47,2,0],[-2.47,2,1.85],.28,sea);
  g.pipe([-2.47,2,1.85],[-2.47,.3,1.85],.28,sea);
  g.box(1,.48,0,10,.54,3.16,ink);
  for(const x of [-2,1,3,5.3]){
    g.box(x,1,0,.58,1.47,1.8,sea);
    g.pipe([x-.17,2,0],[x+.17,2,0],x<2?1.32:1.04,sea);
    g.hoop(x,2,0,x<2?2.54:2.06,.14,gold);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,r=x<2?1.16:.91;
      g.oval(x+.18,2+r*Math.cos(a),r*Math.sin(a),.12,.12,.12,sand);
    }
  }
  g.pipe([3,2,0],[5.3,2,0],.92,ink);
  for(let i=0;i<11;i++)g.hoop(3.2+i*.18,2,0,1.87,.13,copper);
  const shaft=node(hall,'Дисковая турбина',0,2),d=kit(shaft,'Ротор');
  d.pipe([-2.78,0,0],[6,0,0],.215,gold);
  for(let i=0;i<14;i++){
    const x=-1.73+i*.19;
    d.pipe([x,0,0],[x+.09,0,0],1.09,i%2?iron:'#a8bec1');
    d.box(x+.05,.98,0,.104,.21,.091,gold);
  }
  d.hoop(2,0,0,1.53,.2,red);
  for(let i=0;i<6;i++)d.bar([2,0,0],[2,.75*Math.cos(i*Math.PI/3),.75*Math.sin(i*Math.PI/3)],.052,gold);
  d.finish();outer.finish();
  const needles=consoleDesk(g,1,.2,2.69,['ВАЛ','ЗАРЯД','НАГРЕВ']);
  g.finish();
  sign(skin,'N. TESLA    •    LABORATORY',0,5.58,5.28,10,.87);
  views.teslaTurbine=[hall,[0,2.05,.14],[4.42,4.25,10.5]];
  views.teslaDesk=[hall,[1,1.14,2.68],[1,1.94,4.38]];
  return (s,id)=>{
    skin.setEnabled(id!=='teslaTurbine'&&id!=='teslaDesk');
    shaft.rotation.x=s.shaft;needles(s.rpm,s.charge/480,s.heat/100);
  };
}
export function station(base,views,owned){
  owned.push(buildGeneratedIsland(base.getScene(),{seed:'Wardenclyffe',style:'industrial',radiusX:44,radiusZ:31,depth:65,topY:-4,parent:base,fractured:true}));
  const g=kit(base,'Площадка');
  g.rounded(0,-1.92,0,81,3.8,37,iron);g.rounded(0,-3.3,0,82,.6,36,red);
  for(const s of sides){
    rail(g,0,0,s*18,44);
    for(let i=0;i<9;i++){
      const x=5*i-20;
      g.box(x,-.95,s*18.5,3.3,.54,.27,gold);
      g.bar([x,-1.7,s*18],[x,-6,s*14],.38,ink);
    }
  }
  g.finish();sign(base,'WARDENCLYFFE    •    57 M',0,-2.14,18.64,21,1.48);
  views.tesla=[base,[0,16,0],[48,36,134]];
  views.teslaCoil=[base,[0,34,0],[14,46,87]];
  const tilt=stand(base,views),flash=tower(base,owned),machine=turbine(base,views),ferry=railplane(base,views),skiff=radio(base,views,owned);
  return (s,id)=>{tilt(s,id);flash(s);machine(s,id);ferry(s,id);skiff(s,id)};
}
