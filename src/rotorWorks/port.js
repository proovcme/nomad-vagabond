import {wheelhouse,receivingCrane} from './packet.js';
import {kit,node,sign,rail,engine,girder,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {batch,slope} from './architecture.js';
import {houses,benches} from './layout.js';
import {orders} from './line.js';
import {blade} from './machines.js';

export function street(root,shell){
  const b=batch(root,'Улица мастеров','brick'),f=kit(root,'Столовая и доки'),g=kit(root,'Фрамуги','glass'),c=kit(shell,'Кровли домов');
  const high=batch(shell,'Жилые этажи','brick'),windows=kit(shell,'Окна общежитий','glass');
  for(const [x,w,h,name] of houses){
    high.box(x,(h+3.45)/2,-40,w,h-3.45,10,'#c68661');
    c.box(x,3.47,-40,w+.3,.23,10.48,sand);
    c.box(x,1.75,-45,w,3.5,.4,rust);
    for(const d of [-1,1]){
      b.box(x+d*(w/2-.17),1.75,-40,.34,3.5,10,'#c68661');
      b.box(x+d*(w/4+.56),1.75,-35,w/2-1.12,3.5,.42,'#c68661');
      f.box(x+d*1.12,1.5,-35,.12,3,.6,sea);
      f.box(x+d*(w/2-.34),1.37,-40,.13,.14,10,sand);
    }
    for(let i=0;i<h/3-.5;i++){
      const y=2.1+i*3;
      if(i)c.box(x,y-1.42,-40,w+.34,.23,10.48,sand);
      for(let j=1.6;j<w;j+=3)for(const d of [-1,1]){
        const a=x+j-w/2;
        if(!i&&Math.abs(a-x)<2.06)continue;
        const sash=i||d<0?c:f,glass=i||d<0?windows:g;
        glass.box(a,y,-40+d*5.13,1.56,2,.26,'#96bbc5');
        sash.box(a,y,-40+d*5.28,.084,2,.1,sand);
        sash.box(a,y+.23,-40+d*5.28,1.56,.084,.1,sand);
        sash.box(a,y-1,-40+d*5.29,1.84,.12,.48,sand);
      }
    }
    f.box(x,3.3,-34.4,4,.28,1.8,ink);
    f.box(x,3.02,-33.5,4,.5,.13,sea);
    sign(root,name,x,3.02,-33.4,3.87,.45);
    for(const d of [-1,1])slope(c,[x,h,-40+d*5.5],[x,h+2.6,-40],w+.7,.33,iron);
    for(let a=2;a<w;a+=7)high.box(x-w/2+a,h+1.6,-41,.72,3.5,.87,rust);
  }
  high.finish();windows.finish();
  for(const [x,z,,,name] of benches){
    if(name==='ОБЩЕЖИТИЕ'||name==='АМБУЛАТОРИЯ'){
      const bunks=name==='ОБЩЕЖИТИЕ';
      for(const h of bunks?[.44,1.93]:[.63]){
        f.box(x,h,z,1.18,.12,2,iron);
        f.box(x,h+.16,z,1.13,.23,1.95,sand);
        f.oval(x,h+.31,z-.68,.88,.29,.47,'#fef5da');
        f.box(x,h+.32,z+.33,1.15,.095,1.32,bunks?sea:'#f2eee0');
        f.box(x,h+.38,z+.64,1.17,.04,.16,bunks?gold:red);
      }
      for(const a of [-.61,.61])for(const d of [-.97,.97])f.box(x+a,bunks?1.22:.58,z+d,.065,bunks?2.44:1.16,.065,iron);
      f.box(x,.22,z+.45,.86,.37,.73,rust);
    }else if(name==='ПОЧТА'){
      f.box(x,1.17,z,1.48,2.34,.66,rust);
      for(let i=0;i<4;i++)for(let j=0;j<6;j++){
        f.box(x-.53+i*.35,.31+j*.35,z+.34,.31,.3,.046,sea);
        f.box(x-.53+i*.35,.31+j*.35,z+.38,.21,.076,.044,sand);
      }
    }else{
      f.box(x,.79,z-.22,1.56,.13,.71,rust);
      f.box(x,.44,z+.46,1.47,.12,.39,rust);
      for(const a of [-.66,.66]){
        f.box(x+a,.38,z-.22,.085,.76,.35,ink);
        f.box(x+a,.23,z+.46,.12,.46,.21,ink);
      }
      f.box(x,.88,z-.22,.48,.034,.32,sand,.18);
    }
  }
  c.box(24,1.81,-44.71,7.36,2.24,.23,sea);
  sign(shell,'V = S / t',24,1.89,-44.54,3.33,.81);
  sign(shell,'ЗАКАЗНЫЕ',2,1.86,-44.74,2.54,.48);
  for(const [w,h] of [[.28,1.2],[1.2,.28]])c.box(-31,1.94,-44.74,w,h,.14,red);
  for(const x of [-23,-3])b.box(x,2,-40,.35,4,12,'#dc9e72');
  for(const x of [-19,-7]){
    b.box(x,2,-34,8,4,.35,'#dc9e72');
    g.box(x,2.13,-34,6.45,1.9,.45,'#a8cdd3');
    for(let j=-3;j<=3;j++)f.box(x+j,2.13,-34,.1,2,.61,sand);
  }
  c.box(-13,2,-46,20,4,.34,sea);
  c.box(-13,4.2,-40,21,.43,13,ink);
  sign(shell,'СТОЛОВАЯ   •   2 СМЕНА',-13,3.7,-33.61,6.8,.72);
  for(const [x,z] of [[-18,-40],[-8,-40]]){
    f.box(x,.83,z,4.84,.14,1.2,rust);
    for(const d of [-1,1]){
      f.box(x,.45,z+d*1.1,4.74,.11,.44,rust);
      for(const s of [-1,1]){
        f.box(x+d*2,.4,z+s*.42,.13,.8,.13,ink);
        f.box(x+d*2,.22,z+s*1.1,.18,.44,.28,sea);
      }
      for(let i=-1;i<=1;i++){
        const a=x+i*1.42;
        f.pipe([a,.91,z+d*.33],[a,.96,z+d*.33],.19,sand);
        f.pipe([a+.37,.91,z+d*.27],[a+.37,1.09,z+d*.27],.086,sea);
        f.oval(a,.96,z+d*.33,.21,.11,.18,gold);
      }
    }
  }
  sign(shell,'СУП   •   ПО ВЕСУ',-13,2.31,-45.76,3.1,.58);
  for(const [x,w] of [[-66,12],[-33,10],[-11,11]]){
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
      const z=34+i*2.7;
      f.box(x,.76+j*1.55,z,w-.6,1.49,2.37,j%2?rust:'#bc824a');
      for(const k of [-.38,-.16,.16,.38])f.box(x+w*k,.77+j*1.55,z,.15,1.55,2.46,ink);
    }
  }
  b.finish();f.finish();g.finish();c.finish();
}
function cargo(root,name){
  const f=kit(root,name,'timber');
  for(let i=0;i<4;i++)blade(f,-8.6,.69+i*1.51,-1,0,16);
  for(const x of [-5,0,5]){
    for(let i=0;i<=4;i++)f.box(x,i*1.51,0,.24,.13,4.7,rust);
    for(const d of [-1,1])f.box(x,3.03,d*2.36,.18,6.29,.21,iron);
  }
  f.finish().material.backFaceCulling=false;
}
const ease=t=>t*t*(3-2*t);
export function wharf(root,shell,ship,actions){
  const f=kit(root,'Портальный кран'),c=kit(shell,'Рубка лихтера');
  for(const x of [-56,-30]){
    girder(f,x,0,39,14,1.19);
    f.box(x,14,43,3,1,22,iron);
    f.bar([x,6,39],[x,14,48],.3,sea);
    f.box(x,12,35,3.35,3.66,4,sea);
    f.box(x,12.41,35,3.5,1.38,4.11,ink);
    rail(f,x,10,37.4,3.9);
  }
  for(const z of [34,48]){
    f.box(-43,14,z,28,.41,.49,ink);
    f.box(-43,16,z,28,.45,.5,gold);
    for(let i=0;i<14;i++)f.bar([-57+i*2,14+(i%2)*2,z],[-55+i*2,16-(i%2)*2,z],.18,sea);
  }
  sign(root,'ПОРТ-АВАЛ   •   КОМПЛЕКТЫ',-43,15,48.36,17,1.65);
  const hoist=node(root,'Тележка',-43,0,19.7),rope=kit(hoist,'Стропы');
  for(const x of [-56,-30]){
    f.box(x,14,28,1.22,1.16,22,iron);
    f.bar([x,8,39],[x,14,19],.34,sea);
    f.bar([x,14,19],[x,18,39],.12,ink);
    f.bar([x,14,48],[x,18,39],.12,ink);
    f.box(x,16,39,.33,4,.34,gold);
  }
  const car=node(root,'Передаточная платформа',18,0,19.7),t=kit(car,'Тележка для лопастей');
  t.box(0,.82,0,17,.52,8.29,sea);
  for(const d of [-1,1]){
    t.box(0,.92,4.16*d,17,.21,.08,gold);
    for(const a of [-7,-5,5,7]){
      t.pipe([a,.51,2.1*d],[a,.51,4.13*d],.46,ink);
      t.hoop(a,.51,4.13*d,.76,.116,red,'z');
    }
  }
  t.finish();
  const berth=node(root,'Приёмка верфи',-43,-42,511);
  berth.metadata={independentVisibility:true};
  const pier=kit(berth,'Выгрузка');
  pier.box(0,-.48,.25,65,.98,14.4,iron);
  for(const z of [-2,2])pier.box(0,.082,z,65,.14,.21,rust);
  for(const x of [-28,-22,22,28])pier.bar([x,-.73,-6],[x,-8,8],.52,ink);
  for(const x of [-11,11])pier.bar([x,-.73,-6],[x,-8,8],.52,ink);
  for(const z of [-7,7])pier.box(0,-.06,z,28,.16,.29,gold);
  pier.finish();receivingCrane(berth,actions);
  for(const x of [-77,38])for(const z of [16.7,22.7])f.box(x,.57,z,.6,1.14,2.44,red);
  rope.box(0,14.58,0,28,.48,.45,red);
  for(const x of [-5,5])for(const d of [-1,1]){
    rope.pipe([x,6.3,d*2.34],[x,14.6,d*.14],.059,ink);
    rope.hoop(x,6.24,d*2.34,.44,.11,gold,'z');
  }
  rope.finish();
  const barge=kit(ship,'Лихтер «Шпиндель»');
  barge.rounded(0,-2.14,0,33,3.59,10,sea);
  barge.rounded(0,-3.66,0,31,1.24,9,red);
  barge.rounded(0,-.17,0,33.43,.34,10.36,iron);
  for(const s of [-1,1]){
    for(let j=-12;j<=12;j+=3)barge.hoop(j,-1.7,s*5.13,1.66,.25,ink,'z');
    engine(barge,11,0,s*1.56);
    barge.pipe([12,1,2*s],[12,4,2*s],.41,red);
    barge.pipe([12,3.66,2*s],[12,4.15,2*s],.43,ink);
    rail(barge,0,0,s*4.68,25);
    for(const x of [-11,11]){
      barge.bar([x,-1,4*s],[x,-1,8*s],.38,iron);
      barge.hoop(x,-.61,8*s,5.91,.35,gold,'y');
    }
  }
  wheelhouse(ship,shell,actions);
  c.box(11,2,0,4.55,.27,5.9,iron);
  for(const s of [-1,1])c.box(11,1,2.85*s,4.5,2,.14,sea);
  barge.finish();c.finish();f.finish();
  const blades=node(root,'Комплект'),spares=node(berth,'Запас верфи');
  blades.metadata={independentVisibility:true};
  cargo(blades,'Ложемент');cargo(spares,'Принято доком');
  const returns=node(root,'Обратный груз'),freight=kit(returns,'Пиломатериалы и лом');
  returns.metadata={independentVisibility:true};
  for(const x of [-5,5])for(const d of [-1,1]){
    freight.box(x,3.04,d*2.34,.14,6.08,.14,iron);
    freight.box(x,6.06,0,.2,.17,4.84,iron);
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)freight.box(-2,.31+i*.6,-1.47+j,10,.56,.91,i%2?rust:'#c2864d');
  for(const x of [-6,-2,2])freight.box(x,1.18,0,.17,2.46,4.13,ink);
  for(const y of [.4,1.2,2])freight.hoop(5,y,0,3.01,.76,iron,'y');
  freight.finish();
  const fans=[];
  for(const s of [-1,1])for(const x of [-11,11]){
    const fan=node(ship,'Подъёмный винт',x,-.59,8*s),p=kit(fan,'Лопатки');
    p.oval(0,0,0,5.46,.21,.48,'#df9c50');
    p.box(0,0,0,.48,.26,5.44,rust);p.finish();fans.push(fan);
  }
  actions.push(s=>{
    const t=s.crossing;
    const u=s.phase===7?ease(Math.max(0,(s.progress-.5)*2)):s.phase===8?1-ease(t):0;
    const rail=s.phase===7?ease(Math.min(1,s.progress*2)):s.phase===8?1-ease(t):0;
    car.position.x=18-61*rail;
    const run=s.distance,z=53+439*run;
    ship.position.set(-43,-.25-41.75*run+4*Math.sin(run*Math.PI),z);
    hoist.position.z=19.7+33.3*u;
    blades.position.set(s.phase===8?-43:car.position.x,s.phase===8?ship.position.y+s.lift:1.13+5.25*Math.sin(u*Math.PI)-1.38*u,s.phase===8?z+19*s.unload:hoist.position.z);
    const lift=s.phase===7?blades.position.y:4.7*(1-u);
    hoist.scaling.y=1-lift/8.28;hoist.position.y=14.58*(1-hoist.scaling.y);
    blades.setEnabled((s.phase===7&&s.passed)||(s.phase===8&&t<.5));
    returns.setEnabled(t>=.32&&(!s.supply||!!s.supply.raw||s.supply.quay.wood>0&&s.supply.quay.hubs>0));
    if(t<.5)returns.position.set(-43-20*(1-s.exchange),-42,511);
    else returns.position.set(-43-20*(1-s.exchange),ship.position.y+s.lift,z+19*s.unload);
    if(t>=.46&&t<.5)blades.position.x+=20*s.exchange;
    spares.position.x=t>=.5?20*s.exchange:20;

    spares.setEnabled(s.sent>0&&(s.phase!==8||t<.32||t>=.5));
    blades.scaling.x=s.size/32;
    spares.scaling.x=s.sent?(orders[Math.floor((s.sent-1)/2)%3]/32):1;
    for(const fan of fans)fan.rotation.y=s.time*9;
  });
}

export function shift(root,actions){
  for(const [i,[job,x,z,length]] of [
    ['mechanic',-56,-3.15,7],['fuel',-31,-2.44,6],['mechanic',9,-2.32,12],
    ['porter',-52,28,12],['dispatch',-20,-31,17],['porter',-16,-37,6]
  ].entries()){
    const crew=buildGroundCrew(root,'Смена '+i,i,job);
    actions.push(s=>{
      const t=(s.time+i*3)%(2*length+10),back=t>=length+5,d=Math.min(length,t%(length+5));
      const p=crew.root;
      p.position.set(x+(back?length-d:d),0,z);
      const near=BABYLON.Vector3.DistanceSquared(root.getScene().activeCamera.position,p.computeWorldMatrix(true).getTranslation())<60**2;
      if(p.isEnabled()!==near)p.setEnabled(near);
      if(!near)return;
      p.rotation.y=d===length?Math.PI:back?-Math.PI/2:Math.PI/2;
      poseGroundCrew(crew,s.time,Number(d<length),d===length,{travel:d});
    });
  }
}
