import {fittings,plaque} from './shipInteriors.js';

const iron='#1f4051',red='#a4432f',yellow='#e6a438',ivory='#ffecbf',rust='#7b4133';
export function dieppePit(train,press){
  const B=BABYLON,scene=train.line.getScene(),root=new B.TransformNode('Puits de Dieppe',scene);
  // Centre over the rear wagon, clear of the passenger platform opposite.
  root.parent=train.line;
  const x=train.from-19.1;
  root.position.set(x,x*train.grade,0);
  const f=fittings(scene,root,'Puits de Dieppe');
  f.box(0,.17,9,10,.82,13.4,iron);
  f.box(9,.31,4,8,.52,3.38,iron);
  f.box(9,1.08,5.63,8,.13,.11,yellow);
  for(let j=0;j<=4;j++)f.box(5+j*2,.81,5.63,.085,.56,.11,ivory);
  f.box(0,-6,12,6,12.4,6,rust);
  f.box(0,.61,10.38,3.8,.14,3.43,'#172431');
  // Walk from the ticket office behind the buffer stop, away from the rails.
  const rampY=1.38+7.6*train.grade;
  f.box(-7.3,rampY-.19,.2,1.71,.38,10.1,iron);
  f.box(.16,rampY-.19,-4.06,13.33,.38,1.61,iron);
  for(let i=0;i<5;i++){
    const h=.58+(rampY-.58)*(i+1)/5;
    f.box(-5.14-i*.31,h*.5,4.4,.31,h,1.64,ivory);
  }
  for(const z of [-4.3,.24,4.51])f.box(-7.3,rampY/2-3,z,.43,rampY+5.4,.43,iron);
  for(let j=0;j<7;j++)f.box(-8.09,rampY+.53,-4.41+j*1.58,.09,1.11,.09,iron);
  f.box(-8.09,rampY+1.1,.29,.12,.12,9.72,yellow);
  for(const s of [-1,1]){
    f.bar([s*3,.5,14.61],[s*1.6,15,12],.21,iron);
    f.bar([s*3,.5,7.3],[s*1.6,15,12],.21,iron);
    for(let i=0;i<5;i++){
      const left=k=>[s*(3-.28*k),.5+2.9*k,7.3+.94*k];
      const right=k=>[s*(3-.28*k),.5+2.9*k,14.61-.522*k];
      f.bar(left(i),right(i+1),.115,red);
      f.bar(left(i),right(i),.12,iron);
    }
    for(const z of [3.23,7.33])f.box(s*3.13,3.9,z,.32,7.8,.32,iron);
    f.box(s*3.07,6.14,5.28,.25,2.88,4.73,red);
    f.box(0,6.14,5.28+s*2.35,6.3,2.88,.18,red);
    f.box(0,7.59,5.28+s*2.35,6.7,.26,.38,yellow);
    f.bar([s*2.71,7.5,2.97],[s*2.71,5.64,-.42],.18,red);
    f.bar([s*.79,15,12],[s*.79,15,9.89],.135,iron);
    f.box(s*1.37,7.7,9.89,.12,14.61,.12,yellow);
    f.bar([s*4,.5,4],[s*2,-5.4,11],.19,iron);
  }
  f.box(0,15,12,4.2,.35,2.81,yellow);
  f.box(0,15.95,12,3.34,1.71,2.6,red);
  f.box(0,16.9,12,4.11,.25,3.04,ivory);
  f.box(0,16,10.64,2.92,.88,.14,iron);
  for(let j=0;j<7;j++)f.box(0,5.54+j*.312,-.26+j*.53,5.23,.25,.57,iron);
  f.finish();
  if(!(scene.getEngine() instanceof B.NullEngine))plaque(scene,root,'Mine No. 3','DIEPPE   3',[3.23,6.22,5.22],Math.PI/2,4.15,1.12);
  const lift=new B.TransformNode('Dieppe skip',scene);lift.parent=root;
  const cage=fittings(scene,lift,'Ore lift');
  cage.box(0,0,9.89,2.42,1.72,1.79,red);
  for(const s of [-1,1])cage.box(s,0,9.89,.16,2,1.88,yellow);
  cage.oval(0,.72,9.89,2.14,1.37,1.7,rust);
  cage.finish();
  const ropes=fittings(scene,root,'Hoist cables');
  for(const s of [-1,1])ropes.box(s*.79,-.5,9.89,.061,1,.061,iron);
  const cable=ropes.finish();cable.position.y=15;
  const ore=fittings(scene,root,'Pit hopper stock'),goods=fittings(scene,train.vehicle,'Ore consignment');
  for(let i=0;i<7;i++){
    ore.oval((i-3)*.756,0,5.31,1.36,1.38+(i%3)*.32,4.26,rust);
    goods.oval(-19.1+(i-3)*.86,0,0,1.4,.85+(i%3)*.18,2.4,rust);
  }
  const pile=ore.finish(),load=goods.finish();
  return {root,update(t){
    const u=press.pit===6?0:(press.hoist+t%1)/54;
    lift.position.y=1.6+10.4*Math.sin(u*Math.PI)**2;
    cable.scaling.y=15-lift.position.y;
    pile.position.y=5.1+press.pit*.41;
    load.position.y=3.12+press.wagon*.094;
    if(load.isEnabled()!==!!press.wagon)load.setEnabled(!!press.wagon);
  }};
}
