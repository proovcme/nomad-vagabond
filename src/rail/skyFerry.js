import {gauge} from '../park/eastFinish.js';
import {kit,node,sign,rail,engine,consoleDesk,ink,iron,red,sand,sea,rust,gold} from '../park/eastKit.js';
import {semaphore} from './line.js';
import {ports,deckHalf,apron} from './crossing.js';
import {clamp} from './dispatch.js';

export const ferryViews=['skyrail','skyhelm','skycut','skylock'];
// One emissive batch per lamp colour. The inspection light is restricted
// to this deck, its landing stages and the consist currently on board.
function lanterns(batch,name,tone){
  const mesh=batch.finish();
  mesh.material=mesh.material.clone(name);
  mesh.material.emissiveColor.set(...tone);
  mesh.setEnabled(false);
  return mesh;
}
function berth(root,r,i){
  const hinge=node(root,'Береговой шарнир',...r.p);
  const bridge=kit(hinge,'Переходный ферменный мост');
  for(const s of [-1,1]){
    for(const y of [-.47,-4.52])bridge.box(apron/2,y,s*1.95,apron,.31,.25,sea);
    bridge.bar([0,-.073,s],[apron,-.073,s],.073,iron);
    for(let n=0;n<12;n++)bridge.bar([4*n,n%2?-4.5:-.47,s*1.95],[4*n+4,n%2?-.47:-4.5,s*1.95],.151,red);
  }
  for(let n=0;n<apron;n++)bridge.box(n+.5,-.21,0,.24,.17,3.54,rust);
  bridge.finish();
  const pier=node(hinge,ports[i]+' · приёмный кессон',apron,0,0);
  pier.rotation.y=Math.PI;
  const k=kit(pier,'Камера противовесов и створ');
  k.box(8,-5.7,0,15,2.4,15,sea);
  k.rounded(10,-9,0,11,5.6,12,iron);
  for(const s of [-1,1]){
    k.box(7.5,-.51,s*4.8,15,.8,5.64,iron);
    k.box(1,-.1,s*5,.32,.18,5,gold);
    for(let n=0;n<6;n++)k.box(1,.01,s*(2.95+n*.81),.35,.055,.34,ink);
    for(const j of [2,13]){
      k.box(j,1.1,s*5,.69,13.7,.74,sea);
      k.bar([j,-5.6,s*5],[j,-.48,s*2],.24,rust);
      k.bar([j,-5.6,s*5],[j,-.48,s*7],.24,rust);
    }
    for(let j=0;j<4;j++)k.bar([2+j*2.75,j%2?7.2:.17,s*5],[4.75+j*2.75,j%2?.17:7.2,s*5],.15,red);
    k.box(7.5,7.36,s*5,12,.37,.45,iron);
    k.pipe([.49,-3,s*4],[4,-3,s*4],.64,ink);
    for(let n=0;n<5;n++)k.box(.49,-1.7-n*.68,s*5,.45,.37,4,sand);
    k.box(5,-7.2,6*s,5,.3,.31,gold);
  }
  k.box(2,7.38,0,1.25,1.14,11,sea);
  k.box(2,8.14,0,1.68,.37,12,ink);
  k.finish();
  const plate=node(pier,'Створ',1.33,7.43,0);plate.rotation.y=-Math.PI/2;
  sign(plate,i?'BOULOGNE  /  D':'D  /  DIEPPE',0,0,0,7.22,.91);
  const strip=kit(pier,'Огни створа');
  for(const z of [-5,5]){
    strip.box(1.63,6.21,z,.25,1.35,.27,sand);
    strip.box(.85,.21,z,.23,.33,1.1,sand);
    for(const x of [3,7,11])strip.oval(x,.18,Math.sign(z)*2.34,.32,.28,.32,gold);
  }
  const guides=lanterns(strip,'Приёмный створ',[2.7,1.85,.89]);
  const signal=semaphore(pier,27,0,2.4,-1);
  const pins=node(pier,'Штыри стыка'),p=kit(pins,'Сталь');
  for(const s of [-1,1])p.pipe([0,-3,s*4],[2.5,-3,s*4],.36,gold);
  p.finish();
  return {hinge,update(f,h,lit){
    guides.setEnabled(lit);
    hinge.position.set(...r.p);hinge.rotation.set(0,r.yaw+(i?Math.PI:0),r.dir*r.pitch);
    const dock=f.port===i&&f.locked;
    pins.position.x=dock?-1.4:0;
    signal(dock&&f.phase==='board'&&!f.dark,h);
  }};
}
function turbine(parent,x,z){
  const shaft=node(parent,'Подъёмный винт',x,-.4,z),f=kit(shaft,'Четыре лопасти');
  f.pipe([0,-.8,0],[0,.75,0],.92,ink);f.oval(0,.68,0,1.61,.71,1.61,gold);
  for(const s of [-1,1]){
    f.oval(s*3.86,0,0,6.43,.34,1.35,'#b07540');
    f.oval(0,.08,s*3.86,1.35,.34,6.43,'#e1ba76');
    f.box(s*6.66,.08,0,.25,.19,.56,sand);
    f.box(0,.16,s*6.66,.56,.19,.25,red);
  }
  f.finish();return shaft;
}
export function flyingBac(parent,path,geometry,f){
  const berths=geometry.ramps.map((r,i)=>berth(parent,r,i));
  const deck=node(parent,'NORD · Pont volant 4'),cover=node(deck,'Борт и настил');
  const k=kit(deck,'Киль и привод'),skin=kit(cover,'Обшивка и галереи','quay');
  const rotors=[],wheels=[];
  k.box(0,-.49,0,64,.55,4.2,iron);
  for(let j=-31.5;j<32;j++)k.box(j,-.195,0,.23,.17,3.55,rust);
  for(const s of [-1,1]){
    const hull=s===1?skin:k;
    k.bar([-deckHalf,-.073,s],[deckHalf,-.073,s],.073,iron);
    k.box(0,-.99,2*s,63,.51,.34,ink);
    hull.box(0,-.44,4.56*s,62,.44,5.03,sea);
    hull.box(0,-.156,2.37*s,62,.094,.21,gold);
    rail(hull,0,-.22,s*6.75,60);
    hull.rounded(0,-3.04,4.57*s,61,4.81,4.99,'#1c5162');
    hull.box(0,-2.16,s*7.04,59,.28,.18,sand);
    hull.box(0,-4.43,s*6.67,59,.24,.14,red);
    for(let n=-7;n<=7;n++){
      const x=n*3.96;
      hull.box(x,-2.46,7.04*s,.16,3.32,.16,iron);
      hull.pipe([x+1,-1.29,s*6.76],[x+1,-1.29,s*7.13],.23,ink);
      hull.hoop(x+1,-1.29,s*7.13,.53,.056,gold,'z');
      k.bar([x,-.6,s*2],[x+1.93,-5,s*2],.135,red);
      k.bar([x+1.93,-5,s*2],[x+3.86,-.6,s*2],.135,iron);
    }
    for(const a of [-1,1]){
      const x=a*18,z=s*15.3;
      hull.hoop(x,-.3,z,14.74,.51,sea,'y');
      hull.hoop(x,-1.12,z,14.74,.22,gold,'y');
      for(let j=0;j<12;j++){
        const t=Math.PI*j/6,u=Math.cos(t)*7.37,v=Math.sin(t)*7.37;
        hull.bar([x+u,-.28,z+v],[x+u,-1.15,z+v],.092,iron);
        if(j%3===0)hull.bar([x,-1.45,z],[x+u,-1.18,z+v],.18,ink);
      }
      for(const d of [-1,1]){
        hull.bar([x+7*d,-.8,6*s],[x,-1.73,z],.41,sea);
        hull.bar([x+7*d,-4.54,6*s],[x,-1.73,z],.27,red);
        hull.bar([x+7*d,-.75,6*s],[x+6*d,-1.1,z-4*s],.19,iron);
      }
      hull.pipe([x,-3,z],[x,-.8,z],1,iron);
      rotors.push(turbine(s===1?cover:deck,x,z));
      k.pipe([x,-3.08,s*3.05],[x+12*a,-3.08,s*3.05],.29,iron);
      k.box(30*a,-3,s*4,2.57,1.6,1.6,ink);
      engine(k,x,-4.71,s*4.56,6);
      k.pipe([x-6,-2.61,s*5.38],[x+6,-2.61,s*5.38],.097,gold);
      for(const d of [-1,1])k.pipe([x+d*2,-2.6,s*5.38],[x+d*2,-3.36,s*5.38],.082,iron);
      const wheel=node(deck,'Маховик',x+3.16,-3.97,s*4.56),rim=kit(wheel,'Спицы');
      rim.hoop(0,0,0,1.58,.13,red);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        rim.bar([0,0,0],[0,.77*Math.cos(a),.77*Math.sin(a)],.054,iron);
      }
      rim.finish();wheels.push(wheel);
      for(const b of [26,28])k.pipe([a*b,-.24,s*4.61],[a*b,.7,s*4.61],.41,ink);
    }
    k.box(0,-5.02,4.6*s,59,.3,4.45,ink);
    for(const x of [-9,-3,3,9])k.pipe([x-1.91,-3.38,s*4.66],[x+1.91,-3.38,s*4.66],1.02,red);
  }
  const cabin=node(deck,'Пост балластировки',0,4.52,-5);
  for(const s of [-1,1]){
    k.box(3*s,2.4,-5,.34,5.51,.4,sea);
    k.bar([3*s,.05,-3],[3*s,4.56,-5],.165,iron);
    k.pipe([6*s,-.23,-5],[6*s,4.2,-5],.611,red);
    k.pipe([6*s,4.2,-5],[6*s,4.83,-5],.63,ink);
    for(let j=0;j<16;j++)k.box(s*3.86,.27*j,-4.97,.91,.08,.23,iron);
    for(const x of [3.4,4.32])k.box(s*x,2.13,-4.97,.08,4.79,.1,iron);
  }
  k.box(0,4.4,-5,7,.24,4.25,iron);k.finish();skin.finish();
  const b=kit(cabin,'Стойки рубки и машинный телеграф');
  for(const d of [-1,1]){
    b.box(d*2.55,.47,0,.13,.94,3.53,sea);
    b.box(0,.39,d*1.72,5.11,.78,.17,sea);
    for(const j of [-2,-1,1,2])b.box(j*1.26,1.52,d*1.72,.079,1.68,.091,iron);
  }
  b.box(0,2.37,0,5.61,.21,3.86,sand);
  b.box(0,2.54,0,4.97,.14,3.31,sea);
  b.pipe([2,2.51,0],[2,5.28,0],.062,ink);
  b.oval(2,5.33,0,.29,.26,.29,gold);
  const desk=node(cabin,'Стрелочные приборы',0,0,1.12);desk.rotation.y=Math.PI;
  const g=kit(desk,'Пульт'),read=consoleDesk(g,0,0,0,['СНОС','ЛИФТ','ХОД']);const meters=f.plant.screws.map((_,i)=>{
    const x=(i<2?-1:1)*(1.08+.31*(i%2));
    g.box(x,.94,0,.32,.54,.23,ink);
    g.pipe([x,1.08,.12],[x,1.08,.165],.142,gold);
    return gauge(desk,'М'+(i+1),'×100 кН',.13,x,1.08,.174,Math.PI);
  });
  g.finish();b.finish();
  sign(cabin,'N O R D    •    BAC   04',0,.41,1.82,4.22,.54);
  const nav=[];
  const standards=kit(deck,'Стойки рабочих фонарей'),lamps=kit(deck,'Рабочие фонари');
  for(const s of [-1,1]){
    for(const x of [-29,-22,-15,-8,8,15,22,29]){
      standards.pipe([x,-.18,5.93*s],[x,1.83,5.93*s],.064,iron);
      standards.box(x,1.81,5.93*s,.53,.14,.53,ink);
      lamps.pipe([x,1.38,5.93*s],[x,1.75,5.93*s],.17,sand);
      lamps.box(x,-.073,2.38*s,1.14,.093,.13,gold);
    }
    for(const x of [-18,18]){
      const marker=kit(s===1?cover:deck,'Бортовой огонь');
      marker.box(x,-.31,22.73*s,1.41,.4,.32,sand);
      marker.box(x,-.44,7.88*s,.84,.22,.33,sand);
      marker.oval(x,.66,15.3*s,.33,.28,.33,sand);
      nav.push(lanterns(marker,'Габарит винта',s===1?[.08,2.4,1.06]:[3,.12,.028]));
    }
    for(const x of [-31,31])lamps.box(x,.076,3*s,.65,.26,.29,sand);
    lamps.box(0,6.73,s*1.66-5,3.8,.087,.11,sand);
  }
  lamps.oval(2,9.88,-5,.34,.39,.34,sand);
  standards.finish();
  const work=lanterns(lamps,'Лампы накаливания',[3.8,2.01,.57]);
  const B=BABYLON,light=new B.HemisphericLight('Осмотр дизелей',new B.Vector3(0,1,1),deck.getScene());
  light.parent=deck;light.groundColor=new B.Color3(.38,.47,.51);
  const local=deck.getChildMeshes().concat(...berths.map(b=>b.hinge.getChildMeshes()));
  light.includedOnlyMeshes=local;
  light.diffuse=new B.Color3(1,.83,.62);
  let aboard=null;
  light.intensity=1.09;light.setEnabled(false);
  const blocks=node(deck,'Рельсовые захваты'),c=kit(blocks,'Стопоры');
  for(const s of [-1,1])for(const x of [-23,23]){
    c.box(x,.18,s,.72,.48,.44,gold);c.box(x,.42,s,.36,.25,.39,red);
  }
  c.finish();
  return {deck,cabin,update(id,dt,lit,meshes,supply){
    geometry.update();
    const p=geometry.frame;
    deck.position.set(...p.p);deck.rotation.set(p.list,p.yaw,p.pitch);
    for(const [j,v] of rotors.entries())v.rotation.y+=dt*(j===0||j===3?1:-1)*f.plant.screws[j].rpm*Math.PI/30;
    if(id==='skycut')for(const [i,w] of wheels.entries())w.rotation.x+=dt*f.plant.screws[i].rpm*.28;
    const inspect=id==='skycut';
    work.setEnabled(lit&&supply>0);
    for(const marker of nav)marker.setEnabled(lit);
    const target=lit?f.carried:null;
    if(aboard!==target){
      aboard=target;light.includedOnlyMeshes=target?local.concat(meshes(target)):local;
    }
    light.intensity=inspect?1.19:.3+1.25*supply;
    if(light.isEnabled(false)!==(inspect||lit))light.setEnabled(inspect||lit);
    cover.setEnabled(id!=='skycut');
    blocks.position.y=f.secured?0:-.92;
    for(const berth of berths)berth.update(f,dt,lit);
    if(id==='skyhelm')meters.forEach((meter,i)=>meter?.(f.plant.screws[i].kn/1000));
    if(id==='skyhelm')read(clamp(.5+f.side*.34),clamp(.5+f.height*.34),Math.abs(f.speed)/30);
  }};
}
export function ferryPanel(f,b,v){
  let keys=b('watch',f.manual?'Сдать вахту':'Принять вахту');
  const p=f.phase;
  if(f.manual&&f.carried){
    if(p==='secure')keys+=b('shoes','Закрепить поезд');
    if(p==='cast')keys+=b('cast','Отдать замки');
    if(p==='ready')keys+=b('power','Ход');
    if(p==='fly')keys+=b('hover',f.paused?'Продолжить':'Зависнуть');
    if(p==='trim')keys+=b('left','← 5 см')+b('right','→ 5 см')+b('up','↑ 5 см')+b('down','↓ 5 см')+b('centre','Центровка')+b('dock','Замки');
    if(p==='clear')keys+=b('release','Освободить поезд');
  }
  if(f.manual&&f.locked&&['idle','board','secure','cast'].includes(p))
    keys+=f.motors.map((on,i)=>b('motor'+i,'М'+(i+1)+(on?' · вкл':' · выкл'))).join('');
  const plant=f.plant,i=plant.selected,r=plant.screws[i];
  if(f.manual){
    keys+=b('screw','Винт '+(i+1)+' ›')+b('ease','−5%')+b('raise','+5%');
    if(f.locked&&f.port&&plant.fuel<=400)keys+=b('bunker','Принять 200 л');
  }
  const target=f.train||f.block.owner;
  const label=target?'№ '+target.number+(f.mass?' · '+Math.round(f.mass)+' т':''):'Жезл D свободен';
  const gauge=f.manual?'М'+(i+1)+' · '+Math.round(r.limit*100)+'% · '+Math.round(r.rpm)+' об/мин · '+Math.round(r.kn)+' кН · '+(60*r.flow).toFixed(1)+' л/мин':'Σ '+Math.round(plant.total)+' кН · '+(60*plant.flow).toFixed(1)+' л/мин';
  return ['Летучий паром № 4 · '+label+' · '+plant.fuel.toFixed(1)+' л',f.status,
    gauge+' · ветер '+f.cross.toFixed(1)+' м/с · дрейф '+Math.hypot(...f.drift).toFixed(1)+' м · пролёт '+Math.round(f.span)+' м · рейсов '+f.trips,
    keys+v('skyrail','Снаружи')+v('skyhelm','Рубка')+v('skylock','Стык')+v('skycut','Разрез')+
    (target?b('driver','В поезд'):'')+v('signalbox','Диспетчер')+v('railnet','Все поезда')];
}
