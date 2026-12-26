import {kit,node,sign,consoleDesk,engine,hull,rail,iron,sand,sea,ink,red,gold,rust} from '../park/eastKit.js';
import {axleSet,instruments} from '../rail/stock.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {shine} from '../under/town.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {ease} from './street.js';

const sides=[-1,1],wine='#962533',chalk='#f3dfaf',teal='#09656a',night='#162836';
export function tram(deck,views,owned){
  const root=node(deck,'Реечный трамвай',0,.17,7),shell=node(root,'Крыша и стенка');
  const g=kit(root,'Тележка и салон'),f=kit(shell,'Кузов'),light=kit(root,'Фары');
  const wheels=axleSet(root,[-3.97,-2.62,2.62,3.97],.42);
  g.rounded(0,.92,0,11.46,.29,2.84,ink);g.rounded(0,1.12,0,11.72,.13,2.92,rust);
  g.box(0,.55,0,4,.65,1.76,teal);
  f.rounded(0,3.82,0,11.98,.28,3.16,night);
  f.rounded(0,4.04,0,8.31,.29,1.83,sea);
  for(const s of sides){
    const wall=s>0?f:g;
    wall.box(0,1.68,1.39*s,7.88,1.04,.13,wine);
    wall.box(0,2.24,1.4*s,7.9,.13,.16,gold);
    wall.box(0,3.52,1.39*s,8,.28,.16,sand);
    for(let i=-4;i<=4;i++)wall.box(i*.97,2.78,s*1.39,.084,1.38,.13,sand);
    for(let j=-2;j<=2;j++){
      g.box(j*1.36,1.64,.85*s,1.18,.18,.77,sea);
      g.box(j*1.36,1.97,1.23*s,1.18,.81,.12,teal);
      g.box(j*1.36,1.4,.84*s,.11,.44,.49,ink);
    }
    for(const d of sides){
      g.pipe([s*4,1.14,d*1.4],[s*4,3.79,d*1.4],.069,gold);
      g.box(s*4.49,.77,d*1.36,.91,.11,.59,iron);
      for(const x of [0,1]){
        f.bar([x*2-1,4.16,d*.55],[x*3-1.5,4.8,d*.55],.045,red);
        f.bar([x*3-1.5,4.8,d*.55],[0,5.32,d*.55],.044,red);
      }
    }
    for(let j=0;j<10;j++){
      const pt=(i,y)=>[s*(4.97+.77*Math.sin(i*Math.PI/10)),y,1.37*Math.cos(i*Math.PI/10)];
      for(let y=1.27;y<2.22;y+=.17)g.bar(pt(j,y),pt(j+1,y),.091,wine);
      if(!(j%2))g.bar(pt(j,2.18),pt(j,3.76),.05,chalk);
      g.bar(pt(j,3.52),pt(j+1,3.52),.14,chalk);
    }
    light.pipe([s*5.76,1.68,0],[s*5.92,1.68,0],.219,sand);
    g.hoop(s*5.93,1.68,0,.47,.06,gold);
  }
  f.pipe([0,5.32,-1],[0,5.32,1],.066,ink);
  sign(shell,'7   •   BLANCHE',0,1.67,1.477,3,.6);
  g.finish();f.finish();const lamps=shine(light.finish(),'Трамвай',2,1.5,.57,owned);
  const passengers=[-1,1].map((d,i)=>{
    const a=buildGroundCrew(root,'Пассажир '+i,i,'traveller',{character:i?'keeper':'editor',seated:true});
    a.root.position.set(d*1.36,.96,-.85);
    return a;
  });
  const read=instruments(root,4.83,1.16,0);
  views.blancheTram=[root,[0,1.57,0],[9,4.21,11]];
  views.blancheCab=[root,[8,.57,0],[3.62,2.86,0]];
  views.blancheCut=[root,[0,1.68,0],[2.12,5.41,10.2]];
  return (s,id)=>{
    for(const a of passengers){
      const near=id==='blancheTram'||id==='blancheCut'||id==='blancheCab';
      a.root.setEnabled(near);
      if(near)poseGroundCrew(a,s.time,0,false,{roll:-s.angle*.72});
    }
    root.position.x=s.tram;shell.setEnabled(id!=='blancheCut');
    wheels(s.tram);lamps.emissiveColor.setAll(s.live?2:.05);
    read(Math.abs(s.velocity)/9,Math.abs(s.motor)/5,(s.tram+56)/112,s.coasting?'neutral':Math.abs(s.velocity)<.15?'brake':'power');
  };
}

export function bee(base,views,owned){
  const root=node(base,'Буксир «Шмель»'),skin=node(root,'Съёмный борт'),crate=node(root,'Муфта из Дувра',-6,.18,0);
  const g=kit(root,'Шпангоуты и лебёдка'),f=kit(skin,'Обшивка'),l=kit(root,'Топовые огни');
  hull(f,[[-16,-.4,.2,.1],[-13,-.97,1,2.9],[-8,-1.67,1.63,4.1],[7,-1.8,1.78,4.35],[13,-1,1.26,3],[16,.3,.28,.18]],wine);
  f.rounded(0,-.17,0,29,.51,8.38,night);
  f.rounded(1,.12,0,26,.17,8.41,gold);
  g.rounded(0,.19,0,25,.12,7.64,rust);
  g.rounded(4,1.44,0,11,2.43,6.32,chalk);
  g.rounded(5,2.66,0,10.48,.21,6.71,ink);
  f.rounded(5,5.43,0,8.17,.23,5.96,teal);
  for(const s of sides){
    for(let i=-1;i<6;i++)g.pipe([i*1.2,1.62,3*s],[i*1.2,1.62,3.31*s],.32,ink);
    for(let i=-2;i<=2;i++){
      g.pipe([5+i*1.46,2.7,s*2.33],[5+i*1.46,5.41,s*2.33],.069,gold);
      if(s===1)g.pipe([8.11,2.7,i],[8.11,5.41,i],.073,brass);
    }
    rail(g,0,.24,s*3.86,21);
    g.pipe([s*1.64,1,-1.5],[s*1.64,7,-1.5],.67,wine);
    g.pipe([s*1.64,6,-1.5],[s*1.64,7,-1.5],.71,night);
    for(const x of [-9,9]){
      g.hoop(x,.22,s*11,12.92,.52,teal,'y');
      g.hoop(x,.44,s*11,12.97,.14,gold,'y');
      l.oval(x,.32,s*17.53,.39,.39,.39,sand);
    }
    g.bar([-11,.26,s*2.91],[-8,6,s*1.21],.14,ink);
    g.bar([-4,.26,s*2.91],[-8,6,s*1.21],.14,iron);
  }
  g.pipe([-8,6,-1.38],[-8,6,1.38],.32,gold);
  g.pipe([4,5,0],[4,10,0],.14,iron);l.oval(4,10,0,.62,.56,.62,sand);
  for(const z of [-1.22,1.22])engine(g,1,-2.63,z,5.8);
  const cargo=kit(crate,'Ящик');
  cargo.box(0,1,0,3.21,1.92,2.67,rust);
  for(const x of [-1,1])cargo.box(x,1,0,.17,2,2.8,sand);
  cargo.finish();
  const cab=node(root,'Пост буксира',6.82,2.77,0);cab.rotation.y=-Math.PI/2;
  const panel=kit(cab,'Приборы'),read=consoleDesk(panel,0,0,0,['ТРОС','ТЯГА','КРЕН']);panel.finish();
  g.finish();const m=f.finish().material;shine(l.finish(),'Мачта',3,2,.75,owned);
  installLiftPropellers(root,[-9,9].map(x=>({x,y:.22,offset:11,radius:6.11,anchorY:-1,anchorZ:3})),{blade:m,mount:m},{cowled:true});
  const hook=node(base,'Грузовая стрела'),sling=kit(hook,'Ходовой конец');
  sling.pipe([0,0,0],[0,1,0],.061,gold);sling.finish();
  const wire=node(base,'Спасательный конец'),w=kit(wire,'Сталь');
  w.pipe([0,0,0],[0,1,0],.14,ink);w.finish();
  views.bee=[root,[0,1,0],[24,12,30]];
  views.beeCab=[cab,[0,.28,-4],[0,1.65,1.28]];
  views.beeCut=[root,[0,-.37,0],[7,10,21]];
  return (s,id)=>{
    const B=BABYLON,u=ease(s.tug),v=Math.sin(Math.PI*u);
    const a=base.position,b=s.life.grid.byId.dover.location;
    const goal=62*Math.cos(s.angle)-3*Math.sin(s.angle);
    root.position.set((b.x-a.x+22)*(1-u)+goal*u,(b.y-a.y+19)*(1-u)+u*37+v*93+.46*Math.sin(s.time), (b.z-a.z+31)*(1-u)+u*28+v*87);
    root.rotation.z=.06*v+.015*Math.sin(s.time*1.4);
    root.rotation.y=(1-u)*.74;
    crate.setEnabled(s.bolt&&s.repair<5.4);skin.setEnabled(id!=='beeCut');
    hook.setEnabled(crate.isEnabled()&&s.clutch&&s.repair<5.4);
    if(hook.isEnabled()){
      const down=ease((s.repair-1.6)/3.3),out=ease(s.repair/1.6);
      crate.position.set(-6+6*out,.23+3.1*out-39.2*down,-10*out);
      hook.position.copyFrom(root.position).addInPlaceFromFloats(-8,6,0);
      const dir=B.Vector3.TransformCoordinates(new B.Vector3(0,2,0),crate.computeWorldMatrix(true)).subtract(hook.position);
      hook.scaling.y=dir.length();
      hook.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,dir.normalize(),hook.rotationQuaternion||B.Quaternion.Identity());
    }else crate.position.set(-6,.18,0);
    wire.setEnabled(s.locked&&s.tension>.4);
    if(wire.isEnabled()){
      wire.position.set(goal,62*Math.sin(s.angle)+3*Math.cos(s.angle)-3,15.84);
      const dir=root.position.subtract(wire.position);dir.y-=3;
      wire.scaling.y=dir.length();
      wire.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,dir.normalize(),wire.rotationQuaternion||B.Quaternion.Identity());
    }
    read(s.tension/64,s.pull/45,.5+s.angle);
    root.liftDrive.power=.86+.19*v+s.tension/170;
  };
}
const brass='#eeb459';
