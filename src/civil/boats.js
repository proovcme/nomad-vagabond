import {launch} from '../rescue/scenery.js';
import {kit,node,red,gold,sand,iron,ink} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {smooth} from '../rail/dispatch.js';

// Open lifeboats with cork gunwales, a small lifting rotor at either end,
// a pennant for the winch operator and a portable lamp.
function lifeboat(root,i){
  const n=node(root,'Спасательная шлюпка '+(i+1)),k=kit(n,'Банки и привальный брус');
  k.rounded(0,0,0,6,.86,2.4,red);
  k.rounded(0,.35,0,6.1,.24,2.52,sand);
  k.rounded(0,.48,0,5.6,.18,2.1,ink);
  for(let j=-1;j<2;j++)k.box(1.34*j,.65,0,.49,.18,1.9,iron);
  const props=[];
  for(const s of [-1,1]){
    k.hoop(0,.42,s*1.25,1.04,.18,red,'z');
    k.bar([s*2.22,0,0],[s*3.93,.36,0],.36,iron);
    k.hoop(s*3.95,.36,0,2.36,.18,iron,'y');
    const fan=node(n,'Спасательный винт',s*3.95,.36,0),b=kit(fan,'Лопасти');
    b.box(0,0,0,2.08,.12,.19,sand);b.box(0,0,0,.19,.12,2.08,sand);b.finish();props.push(fan);
  }
  k.pipe([-2,.46,0],[-2,3.98,0],.08,iron);k.oval(-2,4,0,.33,.41,.33,gold);
  k.box(-2.51,3.32,0,1.04,.68,.066,red);k.box(-2.38,3.32,0,.15,.68,.078,sand);
  k.finish();
  const crew=['mechanic','porter','fuel'].map((role,j)=>{
    const man=buildGroundCrew(n,'Сигнальщик',j,role);
    man.root.position.set(j*1.38-1.26,.7,j%2?.46:-.42);
    man.root.rotation.y=i*1.6+j;
    return man;
  });
  return {n,move(t){
    for(const fan of props)fan.rotation.y=t*27;
    for(const p of crew)poseGroundCrew(p,t,0,true,{crouch:.4});
  }};
}

export function seaRescue(base,a){
  const n=a.navy,station=node(base,'Сбор команды');
  const wire=node(station,'Гак'),cable=kit(wire,'Трос');
  cable.pipe([0,0,0],[0,-1,0],.095,ink);cable.finish();
  const boats=[];
  let tug;
  return (t,near)=>{
    station.setEnabled(!!n.rafts||n.tug>=0&&(!n.evacuating||n.pending));
    if(!station.isEnabled())return;
    if(n.firstDrop===undefined)n.firstDrop=n.drop;
    const rise=Math.max(0,n.drop-n.firstDrop),away=a.box.halfZ+18;
    station.position.set(0,a.deck+4+rise,away);
    a.rescueHeight=station.position.y;
    if(!tug&&n.tug>=0)tug=launch(base.getScene(),station,true);
    const count=Math.ceil(n.rafts/n.crew*4);
    for(let i=0;i<Math.max(boats.length,count);i++){
      const b=boats[i]??=lifeboat(station,i);
      b.n.setEnabled(i<count);
      if(i>=count)continue;
      const u=smooth((n.drift-i*2.5)/2);
      b.n.position.set((i-1)*12,-3+Math.sin(t*1.8+i)*.37-4*u,4*i-15*(1-u));
      if(near)b.move(t);
    }
    wire.setEnabled(!!count&&n.tug===0);
    if(tug){
      const x=(count-2)*12,z=(count-1)*4;
      tug.position.set(x+4+n.tug*6,7+n.tug*1.8,z+3.46);
      tug.rotation.y=.08;
      tug.winch.rotation.z=t*4;
      wire.position.set(x,8.2,z);wire.scaling.y=15+Math.sin(t*3)*.52;
      if(!count&&!n.pending)tug.position.x+=Math.max(0,n.drift-18)*2;
    }
  };
}
