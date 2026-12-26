import {kit,node,loft,sign,engine,rail,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {buildTowTractor,buildFuelTruck,setWheelTravel} from '../props/groundVehicles.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {ease} from './dispatch.js';

export function apron(root){
  const B=BABYLON,V=B.Vector3,scene=root.getScene(),shell=node(root,'Ремонтный ангар');
  const base=kit(root,'Продолжение перрона','quay'),f=kit(shell,'Ворота и фонари');
  base.box(31,-.42,0,38,.84,27,'#a89170');
  for(const z of [-12,12]){
    base.box(31,-1,z,38,.55,.57,ink);
    for(let i=12;i<44;i+=6)base.bar([i,-1,z],[i+6,-4.41,z],.21,iron);
    base.box(31,-4.43,z,38,.38,.48,rust);
    base.box(30,.01,z,34,.02,.21,sand);
    rail(base,32,0,z,36);
  }
  for(const z of [-9,9]){
    f.box(41,2.7,z,16,5.4,.31,sea);
    f.box(41,3.54,z,16.14,1.98,.37,'#28556a');
    for(let i=33;i<=49;i+=2)f.box(i,2.81,z,.16,5.62,.49,sand);
    f.bar([33,5.49,z],[33,7.23,0],.18,ink);
  }
  f.box(49,2.61,0,.4,5.21,18,iron);
  for(let i=-9;i<=9;i++){
    const y=7.21-Math.abs(i)*.19;
    f.box(40.91,y,i,16.8,.29,1.08,sea);
    f.box(32.78,(y+5.23)/2,i,.31,y-5.22,1.04,rust);
  }
  for(let i=13;i<=39;i+=3)base.box(i,.011,0,1.68,.016,.115,gold);
  for(let i=0;i<5;i++)base.box(29,.51,7.56+i*.69,1.37,1,.62,i%2?rust:sea);
  // Crew billet, stove, paired bunks, toolbox and dispatch window.
  base.box(24,1.63,11.31,13,3.26,.24,rust);
  base.box(24,3.33,9.52,13.7,.21,4.14,sea);
  for(const x of [18,22,26,30])base.box(x,1.62,7.62,.17,3.24,.17,iron);
  for(const x of [19.9,23.91]){
    base.box(x,1.91,11.14,3,1.76,.12,'#386674');
    base.box(x,1.91,11.04,.09,1.79,.084,sand);
    base.box(x,.39,10.15,2.4,.71,1.17,ink);
    base.box(x,.81,10.15,2.37,.17,1.13,sand);
    base.box(x+.72,.96,10.15,.59,.14,.88,'#e1e4cb');
  }
  base.pipe([26.79,0,10.31],[26.79,1.38,10.31],.43,ink);
  base.pipe([26.79,1.2,10.31],[26.79,4.64,10.31],.1,iron);
  base.finish();f.finish();
  const plate=node(shell,'Номер ангара',32.51,6.11,0);plate.rotation.y=-Math.PI/2;
  sign(plate,'DOVER    /    12',0,0,0,5,.81);
  const tractor=buildTowTractor(root,'Тягач № 7'),truck=buildFuelTruck(root,'Заправщик');
  tractor.root.rotation.y=-Math.PI/2;
  const drawbar=kit(tractor.root,'Водило');drawbar.bar([0,.44,-1],[0,.32,-5.24],.058,gold);drawbar.finish();
  truck.root.position.set(26,0,-6.5);truck.root.rotation.y=Math.PI/2;
  const hose=node(root,'Шланг от цистерны'),fuel=kit(hose,'Заправка');
  fuel.pipe([25,1.5,-5.47],[25,.24,-3],.056,ink);
  fuel.pipe([25,.24,-3],[26,2.3,-1.3],.056,ink);fuel.finish();
  const smoke=Array.from({length:5},(_,i)=>{
    const b=B.MeshBuilder.CreateSphere('Выхлоп',{segments:5,diameter:1},scene);
    b.parent=root;b.isPickable=false;
    const m=b.material=new B.StandardMaterial('Прогрев '+i,scene);
    m.diffuseColor.set(.64,.66,.63);m.disableDepthWrite=true;return b;
  });
  const lamp=node(root,'Полоса закрыта'),cross=kit(lamp,'Знак закрытия');
  for(const s of [-1,1])cross.bar([-4,.14,s*4],[4,.14,-s*4],.42,red);
  cross.finish();
  const crewRoot=node(root,'Дежурная смена');
  const driver=buildGroundCrew(tractor.root,'Гастон',1,'driver');driver.root.position.set(0,.29,-.67);
  const mechanic=buildGroundCrew(crewRoot,'Механик · Этьен',1,'mechanic',{features:{hat:'goggles',nose:5,stache:true}});
  const partner=buildGroundCrew(crewRoot,'Механик · Клер',3,'mechanic',{features:{hat:'wrap',woman:true,freckles:true,age:false,glasses:false}});
  const runner=buildGroundCrew(crewRoot,'Почтальон · Джим',2,'porter');
  const late=buildGroundCrew(crewRoot,'Пассажирка · Мари',1,'traveller');
  const packet=kit(runner.arms[1].hand,'Дальняя почта');
  packet.box(0,-.21,0,.26,.38,.49,rust);packet.box(0,-.21,0,.28,.41,.067,sand);const mailbag=packet.finish();
  const grip=new V(),near=scene.metadata.graphicsQuality==='low'?42:77;
  let previous=-1;
  return {shell,mechanic,update(w,shown){
    const t=w.clock,u=ease(w.u),p=w.phase;
    const x=p==='tow'?37-u*13:p==='park'?24+u*13:p==='ready'?37:24;
    const leave=p==='service'?ease(w.u*2):p==='land'?1-ease(w.u):['ready','tow','park'].includes(p)?0:1;
    tractor.root.position.set(x-3,0,-9*leave);
    setWheelTravel(tractor,37-x+9*leave);
    hose.setEnabled(p==='fuel');lamp.setEnabled(w.block>0);
    for(let i=0;i<smoke.length;i++){
      const b=smoke[i],on=p==='start';b.setEnabled(on);
      if(!on)continue;
      const a=(w.t*.67+i*.2)%1;
      b.position.set(25+a*3,1.55+a*1.49,-.51-a*1.16);
      b.scaling.setAll(.18+.86*a);b.material.alpha=.41*(1-a);
    }
    const close=shown||V.DistanceSquared(scene.activeCamera.position,root.position)<near*near;
    if(crewRoot.isEnabled(false)!==close){crewRoot.setEnabled(close);driver.root.setEnabled(close)}
    if(!close||previous===t)return;
    previous=t;poseGroundCrew(driver,t);
    const route=(person,start,end,q,working,angle,contacts={})=>{
      const dx=end[0]-start[0],dz=end[1]-start[1];
      person.root.position.set(start[0]+dx*q,0,start[1]+dz*q);
      person.root.rotation.y=q>0&&q<1?Math.atan2(dx,dz)+(p==='start'||p==='hold'||p==='roll'?Math.PI:0):angle;
      poseGroundCrew(person,t,q>0&&q<1?1:0,working,{travel:q*Math.hypot(dx,dz),...contacts});
    };
    const q=p==='tow'?u:p==='service'||p==='fuel'?1:p==='start'?1-u:0;
    for(const [i,person] of [mechanic,partner].entries()){
      const z=i?1:-1,reach=p==='service';
      V.TransformCoordinatesFromFloatsToRef(25.15,1.69+.057*Math.sin(t*5),z*.61,root.getWorldMatrix(),grip);
      route(person,[19+i*2,8.48],[25.08,z*1.04],q,reach,q===1?i?Math.PI:0:i?-Math.PI/2:Math.PI/2,
        reach?{right:grip,lookDown:-.12}:q===0?{lean:.03*Math.sin(t*2)}:{});
    }
    const mail=p==='service'?u:p==='fuel'?1:p==='start'?1-u:0;
    route(runner,[29,7.21],[28.32,1.27],mail,false,Math.PI);
    mailbag.isVisible=p==='service';
    const rush=p==='start'?u:p==='roll'?1-u:p==='hold'?1:0;
    route(late,[23,8.47],[19,4.74],rush,false,Math.PI/2,{lean:rush*.15});
    return x;
  }};
}

export function lowerStation(root){
  const r=kit(root,'Нижняя станция','quay');
  r.box(0,-1.06,0,98,2.1,27,'#927761');
  for(let j=0;j<6;j++){
    const x=-40+j*16;
    r.oval(x,-11,0,24,19+(j%3)*1.25,28,'#655342');
    for(const s of [-1,1])r.box(x,.024,s*5,10,.038,.24,sand);
    r.box(x,1.81,10,9,3.62,5.2,j%2?rust:iron);
    r.box(x,3.81,10,9.5,.4,5.7,ink);
    for(let i=0;i<5;i++)r.box(x-3+i*1.5,2.12,7.34,.83,1.27,.14,'#ffc460');
  }
  for(const z of [-10,10]){
    r.pipe([46,0,z],[46,12,z],.52,red);
    for(let i=1;i<6;i++)r.pipe([46,i*2,z],[46,i*2+1,z],.54,sand);
    r.oval(46,12,z,1.51,1.48,1.51,gold);
  }
  r.finish();
  sign(root,'RELAIS    •    135',24,2.32,12.71,7,.92);
  const wreck=node(root,'Пассажирский борт 17',-15,0,-10);
  const shell=kit(wreck,'Обломки фюзеляжа');
  const rings=[[-5,.14,.21],[-4.31,.87,.61],[-3.61,1.08,.88],[-2.8,1.11,1.12],[1.68,1.1,1.15],[3.3,.82,.81],[5,.49,.35],[6.71,.19,.16]];
  const skin=rings.map(([x,w,h])=>Array.from({length:24},(_,j)=>{
    const a=j*Math.PI/12;return [x,1.16+Math.max(0,x-1)*.063+h*Math.cos(a),w*Math.sin(a)];
  }));
  loft(shell,skin,sand);
  for(const s of [-1,1]){
    shell.bar([-3.08,.78,s*1.04],[1.82,.78,s*1.07],.071,red);
    for(let i=0;i<6;i++){
      const x=-2.51+i*.72;
      shell.box(x,1.41,s*1.079,.55,.57,.082,iron);
      shell.box(x,1.4,s*1.132,.47,.491,.039,ink);
      shell.bar([x-.17,1.54,s*1.16],[x+.11,1.59,s*1.16],.018,'#82b2ac');
    }
    shell.bar([-4.31,1.51,s*.63],[-3.36,1.83,s*.87],.211,ink);
    shell.box(-.41,.92,s*2.35,2.38,.26,2.98,sea);
    for(let i=0;i<4;i++){
      const x=-1.52+i*.72;
      shell.bar([x,.92,s*3.79],[x+.18,.86+i*.056,s*(4.44+.28*Math.sin(i*9))],.049,iron);
    }
    for(let i=0;i<12;i++){
      shell.bar([-1.65,.91,s*(1.12+.223*i)],[-1.64,.92+.089*Math.sin(i),s*(1.42+.223*i)],.104,'#bde7ea');
      shell.box(-.4,1.057,s*(1.12+.223*i),1.99,.013,.012,ink);
    }
    shell.pipe([-2.17,1.06,2.27*s],[.45,1.06,2.27*s],.55,iron);
    shell.pipe([-2.26,1.06,2.27*s],[-2.1,1.06,2.27*s],.567,rust);
    shell.pipe([-2.42,1.06,2.27*s],[-2.17,1.06,2.27*s],.16,gold);
    for(let i=0;i<3;i++){
      const a=i*2.094+.1*s;
      shell.bar([-2.32,1.06,2.27*s],[-2.32,1.06+.83*Math.cos(a),2.27*s+.83*Math.sin(a)],.064,ink);
    }
    shell.box(5.8,1.61,s*.96,1.36,.18,2.01,sea);
  }
  shell.bar([5.19,1.6,0],[6.12,3,0],.39,sea);shell.box(6.31,2.18,0,.63,1.82,.34,red);
  shell.pipe([-5.17,1.14,0],[-4.94,1.14,0],.19,iron);shell.finish();
  sign(wreck,'17',2.52,1.41,1.031,1.04,.58);
  const tug=node(root,'Спасательный буксир'),tow=kit(tug,'Лебёдка и пост');
  tow.rounded(0,-.8,0,12.7,1.6,4,sea);tow.rounded(-2,.64,0,5.18,1.34,2.42,sand);
  tow.rounded(-2,1.68,0,5.35,.76,2.46,ink);tow.rounded(-2,2.05,0,5.5,.15,2.6,red);
  engine(tow,2.1,0,0,3.8);rail(tow,0,0,1.89,8);rail(tow,0,0,-1.89,8);
  for(const s of [-1,1]){
    tow.hoop(0,-.7,3.72*s,2.76,.12,gold,'y');
    tow.bar([0,-1,1.48*s],[0,-.7,3.72*s],.18,iron);
    tow.box(0,-.7,3.72*s,2.67,.081,.18,red);
  }
  tow.bar([5.7,.19,0],[12,-.83,0],.066,gold);tow.bar([12,-.83,0],[17,0,0],.066,gold);
  tow.finish();return {tug,wreck};
}
