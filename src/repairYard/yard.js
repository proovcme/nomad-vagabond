import {landingWays} from '../props/landingWays.js';
import {gangway as g} from './walkway.js';
import {yardInspection} from './inspection.js';
import {RepairYard,condition,ease} from './state.js';
import {gantry,paintTanker,pier,pumpHouse,supplyShip} from './models.js';
import {kit,node,rail,engine,sign,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';

export const yardKeys={repair:'Ремонтный мол',pumpHouse:'Насосная',supply:'Снабженец'};
const steel='#77939b',ivory='#cfc3a0';
const links=()=>Object.entries(yardKeys).map(([id,text])=>'<button data-view="'+id+'">'+text+'</button>').join('');
const action=(id,label)=>'<button data-renewal="'+id+'">'+label+'</button>';
const partText=asset=>asset.parts.map(p=>{
  const label=p.hp===null?'монтаж впереди':p.hp===0?'замена узла':p.hp<70?condition(p):'';
  return p.label+(p.hp>0?' '+Math.ceil(p.hp)+' %':'')+(label?' ('+label+')':'');
}).join(' · ');
const enabled=(root,on)=>{if(root.isEnabled(false)!==on)root.setEnabled(on)};
export function repairYard(world,tanker,buildingShip){
  const B=BABYLON,V=B.Vector3,scene=world.scene,{yard,traffic}=world.channel;
  const state=traffic.life.renewal=new RepairYard(buildingShip);
  const base=node(yard.root,'Ремонтный мол',-111,0,-13);
  const road=kit(base,'Связь с главным доком');
  road.box(30,-.31,-3,20, .58,7.88,iron);
  for(const z of [-6.87,.88])rail(road,29.3,0,z,19.1);
  road.finish();
  pier(base);
  const house=pumpHouse(base),crane=gantry(base),ship=supplyShip(scene);
  traffic.renewalBoat={quay:base,boat:ship.root,wake:ship.wake};
  const source=node(world.airLine.quays[1].root,'Причал снабжения',-110,0,110);
  const shoreLines=[landingWays(base,0,19.5,0,g.centre-19.5,5.18,10,5.2,-.59),
    landingWays(source,0,5,0,11.75,5.18,10,5.2,-.59)];
  const dock=kit(source,'Причал и площадка перегрузки','quay');
  dock.box(8,-.52,-6,38,1.04,22,'#97816c');
  for(const x of [-9,12,25])dock.bar([x,-.4,4],[x,-8,-14],.37,iron);
  rail(dock,7,0,-16,35);dock.finish();
  for(const [parent,x,z] of [[base,11,11],[source,2,-4]]){
    const deckKit=kit(parent,'Подтоварники и складские места');
    for(let i=0;i<5;i++){
      const u=x+i*2.7;
      deckKit.box(u,.19,z,2.38,.35,1.84,ink);
      for(let j=0;j<4;j++)deckKit.box(u-1+j*.68,.4,z,.15,.086,1.78,rust);
    }
    deckKit.finish();
  }
  const store={};
  for(const [kind,count,dx] of [['steel',6,-1],['parts',4,1.25],['fuel',4,0]]){
    store[kind]=Array.from({length:count},(_,i)=>{
      const x=8+i%3*3.1+dx,z=3+Math.floor(i/3)*1.8+(kind==='fuel'?3.57:kind==='parts'?-2.41:0);
      const pallet=node(base,'Запас '+kind,x,0,z),p=kit(pallet,'Штабель');
      p.box(0,.15,0,2.4,.28,1.72,rust);
      if(kind==='fuel'){
        for(const a of [-.61,.61]){
          p.pipe([a,.29,0],[a,1.56,0],.49,red);
          for(const y of [.36,.81,1.35,1.53])p.hoop(a,y,0,1.02,.075,iron,'y');
          p.pipe([a+.19,1.53,0],[a+.19,1.65,0],.091,gold);
        }
      }else for(let j=0;j<4;j++){
        p.box(0,.33+j*.28,0,2.12,.24,1.59,kind==='steel'? steel:'#ba9257');
        for(const a of [-.74,.74])p.box(a,.34+j*.28,0,.12,.258,1.66,iron);
      }
      p.finish();return pallet;
    });
  }
  const tug=new B.TransformNode('Буксир ремонтного мола',scene);
  const tow=kit(tug,'Лебёдка буксира');
  tow.rounded(0,-.8,0,12.7,1.6,4.0,sea);
  tow.rounded(-2.087,.64,0,5.18,1.34,2.42,ivory);
  tow.rounded(-2.08,1.68,0,5.35,.76,2.46,ink);
  tow.rounded(-2.11,2.05,0,5.5,.15,2.6,sea);
  engine(tow,2.1,0,0,3.8);tow.pipe([3.34,.9,.5],[3.4,3.28,.5],.26,red);
  rail(tow,0,0,1.89,8);rail(tow,0,0,-1.89,8);tow.finish();
  sign(tug,'Б-12',.018,.43,1.97,1.55,.39);
  const cord=B.MeshBuilder.CreateLines('Буксирный конец «Репера»',{points:[new V(),new V(0,0,1),new V(0,0,2)],updatable:true},scene);
  cord.color.set(.68,.46,.24);cord.isPickable=false;
  const tugHose=kit(tug,'Опоры и подъёмные винты');
  for(const s of [-1,1]){
    tugHose.hoop(0,-.7,3.72*s,2.76,.12,gold,'y');
    tugHose.box(0,-.7,3.72*s,.18,.083,2.67,sea);
    tugHose.box(0,-.7,3.72*s,2.67,.081,.18,red);
    tugHose.bar([0,-1,1.48*s],[0,-.7,3.72*s],.18,steel);
  }
  tugHose.finish();
  const tankerDetail=tanker&&paintTanker(tanker.root);
  const gangway=node(base,'Сходня к «Реперу»',g.x,0,g.start),boarding=kit(gangway,'Лестница-трап');
  const span=g.end-g.start;
  for(let i=0;i<18;i++)boarding.box(0,g.deck*(i+.5)/18-.051,span*(i+.5)/18,g.width,.102,span/18-.012,'#a8804a');
  for(const x of [-.79,.79]){
    boarding.bar([x,.92,.16],[x,.92+g.deck,span],.049,sand);
    boarding.bar([x,-.12,.15],[x,-.12+g.deck,span],.105,iron);
    for(let i=0;i<4;i++)boarding.bar([x,-.1-i*.15,.22+2.53*i],[x,.9-i*.15,.22+2.53*i],.046,steel);
  }
  boarding.finish();
  const plumbing=kit(base,'Подача топлива к молу');
  plumbing.pipe([-11,.19,1.93],[-11,.19,17.04],.226,red);
  plumbing.pipe([-11,.18,17.02],[0,.18,17.02],.22,red);
  for(const z of [3.19,7,10.81,14.61])plumbing.pipe([-11,.19,z],[-11,.19,z+.16],.339,steel);
  plumbing.box(.04,.51,17.04,1.08,1.01,1.05,ink);
  plumbing.pipe([.04,.46,17.04],[.04,1.6,17.04],.24,sea);
  plumbing.hoop(.04,1.63,17.04,1.01,.126,gold,'y');
  plumbing.pipe([.04,.93,17.02],[.04,.93,18.96],.163,rust);
  plumbing.finish();
  const hose=node(base,'Линия слива «Репера»'),manifold=kit(hose,'Гибкий рукав');
  for(const [a,b] of [[[0,.93,18.96],[0,1.29,20.44]],[[0,1.29,20.44],[0,.38,23.3]],[[0,.38,23.3],[0,-.17,25.94]],[[0,-.17,25.94],[0,.48,28.22]]])
    manifold.pipe(a,b,.12,ink);
  manifold.pipe([0,.31,27.7],[0,.48,28.22],.18,steel);
  manifold.finish();
  const shadows=[base,ship.root,tankerDetail?.root].flatMap(root=>root?.getChildMeshes().filter(mesh=>
    mesh.receiveShadows&&mesh.getTotalVertices()>500&&mesh.getBoundingInfo().boundingSphere.radius>2)||[]);
  for(const mesh of shadows)world.shadowGenerator?.addShadowCaster(mesh,false);

  const local=(r,x,y,z)=>V.TransformCoordinates(new V(x,y,z),r.computeWorldMatrix(true));
  const matrix=base.computeWorldMatrix(true);
  const forward=V.TransformNormal(new V(1,0,0),matrix);
  const mooringYaw=Math.atan2(-forward.z,forward.x);
  const A=local(base,0,-.55,g.centre),Bend=local(source,0,-.55,16.75);
  const dockPoint=local(base,-11,6,-7),originPoint=local(source,0,3,11);
  const position=new V(),findPosition=(u,rise,out)=>{
    V.LerpToRef(A,Bend,ease((u-.18)/.64),out);
    out.y+=(255-out.y)*rise;
    return out;
  };
  state.berths=[A,Bend];
  const pathYaw=Math.atan2(Bend.z-A.z,A.x-Bend.x);
  const windShip={},windDock={},windOrigin={};
  const exposure=w=>Math.max(w.rain,ease((w.speed-13)/15));
  traffic.life.renewalWeather=(t,u)=>{
    const at=findPosition(u,ease(Math.min(u,1-u)/.19),position);
    const time=t+traffic.life.origin;
    const wind=world.air;
    return {dock:exposure(wind.sample(dockPoint,time,windDock)),ship:exposure(wind.sample(at,time,windShip)),origin:exposure(wind.sample(originPoint,time,windOrigin))};
  };
  const views={
    repair:[base,[0,3,4],[-60,43,59]],
    pumpHouse:[house.root,[0,3,-.9],[25,15,28]],
    supply:[ship.root,[-.6,0,0],[-36,19,44]],
  };
  const map={repair:'house',pumpHouse:'house',supply:'ship'};
  const ends=V.Distance(A,Bend),towA=new V(),towB=new V(),towMid=new V();
  let selected='',cut=false,first='',exitWalk;
  const walk=yardInspection(world,base,state,traffic.life,()=>exitWalk());
  function select(key){
    selected=Object.hasOwn(views,key)?key:'';
    cut=false;first='';walk.leave();
  }
  function command(key){
    if(key==='walk'){
      if(walk.active)walk.leave();
      else {cut=false;first='';walk.enter(selected)}
    }
    else if(key==='cut'){walk.leave();cut=!cut;first=''}
    else if(key==='first'||key==='engine'){walk.leave();first=first===key?'':key;cut=false}
    else state.command(key);
  }
  function frame(dt,camera){
    const v=state.voyage;
    shoreLines[0](state.shipAtYard);
    shoreLines[1](!state.disabled&&v.mode==='berth'&&v.from===1);
    enabled(gangway,state.shipAtYard&&state.ship.parts[1].hp>0&&state.ship.parts[3].hp>0);
    enabled(hose,state.shipAtYard&&state.pumpReady&&v.drums>0);
    tankerDetail?.update(traffic.life.bunker.pump);
    const time=world.simTime-traffic.life.origin;
    const blend=Math.max(0,Math.min(1,time-state.time));
    const u=state.previousPosition+(state.position-state.previousPosition)*blend,rise=ease(Math.min(u,1-u)/.19);
    if(!state.disabled){
      findPosition(u,rise,ship.root.position);
      // Keep the hull aligned with each loading edge while rising or docking.
      const oriented=v.mode==='tow'?ship.root.rotation.y:pathYaw+(v.from?Math.PI:0);
      const start=v.from?Math.PI:mooringYaw,finish=v.from?mooringYaw:Math.PI;
      const yaw=u<=.18&&v.from===0||u>=.82&&v.from===1?start:
        u>=.82&&v.from===0||u<=.18&&v.from===1?finish:oriented;
      const atSea= v.mode!=='berth';
      const transition=ease(Math.min(u,1-u)/.2);
      const short=Math.atan2(Math.sin(oriented-yaw),Math.cos(oriented-yaw));
      ship.root.rotation.y=yaw+short*transition;
      ship.root.rotation.z=atSea?Math.sin(time*.8)*.026*(1+(100-(state.ship.parts[1].hp??0))/55):0;
      ship.root.rotation.x=atSea?Math.sin(time*.63)*.018*(1+(100-(state.ship.parts[2].hp??0))/42):0;
    }
    const showTow=!state.disabled&&(v.mode==='tow'||v.mode==='stranded');
    enabled(tug,showTow);enabled(cord,showTow&&v.mode==='tow');
    if(showTow){
      towA.copyFrom(ship.root.position);
      if(v.mode==='stranded'){
        const progress=ease((state.time-(v.rescue-10))/10);
        V.LerpToRef(A,towA,progress,tug.position);
        tug.position.x+=11+12*progress;tug.position.y+=2;
      }else{
        const pull=Math.min(.025,32/Math.max(1,ends));
        findPosition(Math.max(.008,u-pull),rise,tug.position);
        if(V.DistanceSquared(tug.position,towA)<198)tug.position.x+=16;
      }
      tug.rotation.y=Math.atan2(towA.z-tug.position.z,towA.x-tug.position.x)+Math.PI;
      if(v.mode==='tow'){
        const dir=tug.position.subtract(towA);dir.y=0;dir.normalize();
        towB.copyFrom(tug.position).subtractInPlace(dir.scale(4));
        towA.addInPlace(dir.scale(15));towA.y+=.64;towB.y+=.76;
        V.LerpToRef(towA,towB,.5,towMid);towMid.y-=.91;
        B.MeshBuilder.CreateLines('Буксирный конец «Репера»',{points:[towA,towMid,towB],instance:cord},scene);
      }
    }
    const houseNear=!!selected&&selected!=='supply'||V.DistanceSquared(camera.position,dockPoint)<110**2;
    const shipNear=selected==='supply'||V.DistanceSquared(camera.position,ship.root.position)<105**2;
    house.update(state,selected==='pumpHouse'&&cut,houseNear,time);
    ship.update(state,selected==='supply'&&cut,shipNear,dt,time);
    if(houseNear)crane(state);
    for(const [kind,pallets] of Object.entries(store))for(const [i,p] of pallets.entries())
      enabled(p,state.store[kind]>(i*2));
  }
  function track(camera,focus,az,el,zoom){
    if(walk.active)return walk.track(camera,focus,el);
    const [root,target,eye]=views[selected],matrix=root.computeWorldMatrix(true);
    function point(values){return V.TransformCoordinates(V.FromArray(values),matrix)}
    if(first){
      const onShip=selected==='supply';
      const engine=first==='engine';
      const eyeAt=engine?[18.72,-1.04,-.26]:onShip?[-14.28,2.11,-.93]:[-1.28,1.79,7.04];
      const heading=(onShip?Math.PI:-Math.PI/2)+az;
      const aimAt=[eyeAt[0]+Math.cos(heading)*5,eyeAt[1]+Math.sin(-el)*4,eyeAt[2]+Math.sin(heading)*5];
      camera.position.copyFrom(point(eyeAt));focus.copyFrom(point(aimAt));
      camera.fov=1.09;camera.setTarget(focus);world.updateShadowFocus?.(focus);return;
    }
    const [x,y,z]=eye.map((value,i)=>value-target[i]);
    const d=Math.hypot(x,y,z),a=Math.atan2(z,x)+az,b=Math.max(-.55,Math.min(1.48,Math.asin(y/d)+el));
    const r=d*zoom*Math.max(1,1.26/scene.getEngine().getAspectRatio(camera));
    camera.fov=.86;
    camera.position.copyFrom(point([target[0]+r*Math.cos(b)*Math.cos(a),target[1]+r*Math.sin(b),target[2]+r*Math.cos(b)*Math.sin(a)]));
    focus.copyFrom(point(target));camera.setTarget(focus);world.updateShadowFocus?.(focus);
  }
  function repairLabel(){
    return state[map[selected]].repair?'Снять очередь ремонта':'Заказать ремонт';
  }
  function controls(){
    const id=map[selected];
    const act=state[id];
    return links()+action('walk',walk.active?'Выйти из обхода':'Пешком')+(selected==='repair'?'':action('cut',cut?'Закрыть разрез':'Разрез')+
      action('first',first==='first'?'Наружу':selected==='supply'?'С мостика':'Изнутри'))+
      (selected==='supply'?action('engine',first==='engine'?'Наружу':'Машинное'):'')+
      action('work-'+id,act.work?'Пауза работ':'Начать работы')+
      action('repair-'+id,repairLabel())+
      action('hold',state.voyage.hold?'Разрешить отход':'Задержать рейс')+
      '<button data-view="tanker">Танкер «Мазут»</button>'+
      '<button data-view="reliant">Авиаремкомплект</button>'+
      (selected==='supply'&&!buildingShip?'<a class="aboard" href="?observe=1&amp;view=supply&amp;build=1" target="_blank" rel="noopener">Постройка ↗</a>':'');
  }
  return {views,select,command,controls,repairLabel,track,frame,
    mount(el,signal,exit){exitWalk=exit;walk.mount(el,signal)},
    stepWalk:walk.move,walkKey:walk.key,leaveWalk:walk.leave,get walking(){return walk.active},
    get indoors(){return walk.indoors||Boolean(selected&&first)},
    status:key=>state.status(map[key])+(key==='supply'&&state.shipAtYard?' · '+state.routeStatus:'')+
      (key==='supply'?' · лес на борту '+state.voyage.wood:'')+' · прокат '+state.store.steel+' · узлы '+state.store.parts+' · топливо '+state.store.fuel,
    parts:key=>partText(state[map[key]]),
    sectors:[[base,102,1900],[source,50,1750],[ship.root,51,1700],[tug,18,900]],
    dispose(){
      for(const mesh of shadows)world.shadowGenerator?.removeShadowCaster(mesh,false);
      base.dispose();source.dispose();ship.root.dispose();tug.dispose();cord.dispose();
      tankerDetail?.root.dispose();delete traffic.renewalBoat;delete traffic.life.renewalWeather;delete traffic.life.renewal;
    }
  };
}
