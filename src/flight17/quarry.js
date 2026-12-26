import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {kit,node,sign,loft,rail,consoleDesk,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {SandLine,span} from './sandLine.js';

// Origin at the slew ring on the quarry floor. Metres, +X towards the works,
// +Z towards the haul road. Separate pivots for all changes of reference frame.
const trackZ=8.25, railY=1.38, ochre='#d78b37',black='#17242b',chalk='#ead3a3';
function wheel(f,x,y,z,r){
  f.hoop(x,y,z,1.88*r,.17*r,black,'z');
  f.hoop(x,y,z,1.7*r,.075*r,gold,'z');
  for(let i=0;i<5;i++){
    const a=i*Math.PI/5,u=r*.88*Math.sin(a),v=r*.88*Math.cos(a);
    f.bar([x-u,y-v,z],[x+u,y+v,z],.05*r,iron);
  }
  f.pipe([x,y,z-.11],[x,y,z+.11],r*.25,rust);
}
function pit(root){
  const f=kit(root,'Кварцевый уступ и вскрыша','quay');
  f.oval(2,-4.42,0,26.64,8.81,22.94,'#986d52');
  f.oval(1,-.38,0,22,.75,20,'#c79869');
  // Faceted eroded beds around the working face, with a notch for the track.
  for(let i=0;i<17;i++){
    const a=2*Math.PI*i/17,x=2+10*Math.cos(a),z=9*Math.sin(a);
    const top=x>8&&z<6?3+Math.cos(i*13.9):z<0?1.8:0;
    const rings=[[-12.6,.02],[-6.3,3.75],[-1.48,4.12],[-.35,3.96],[top+.08,2.04],[top+.24,.01]];
    const contour=(y,r,j)=>Array.from({length:10},(_,k)=>{
      const b=-k*Math.PI/5+i,rad=r*(1+.11*Math.cos(21*k+i+j));
      return [x+rad*Math.cos(b),y+(r>1?.21*Math.sin(k+i):0),z+rad*Math.sin(b)];
    });
    loft(f,rings.map(([y,r],j)=>contour(y,r,j)),i%2?'#966347':'#ab795a');
    if(top>1){
      for(let j=0;j<3;j++){
        const h=top-.85+j*.41,r=2.93-j*.24;
        loft(f,[contour(h,r,j),contour(h+.32,r-.04,j),contour(h+.52,.01,j)],j%2?'#ceab82':chalk);
      }
    }
  }
  for(let i=0;i<9;i++){
    const z=i*.96-5.8,h=.96+.57*Math.sin(7*i);
    loft(f,[[0,3.44],[h,2.09],[h+.51,.01]].map(([y,r])=>Array.from({length:8},(_,k)=>
      [10.5+r*Math.cos(.785*k+i),y+.24*Math.cos(k+i),z-r*.79*Math.sin(.785*k+i)])),i%3?chalk:'#c29966');
  }
  for(let i=0;i<48;i++){
    const a=i*41,r=4+(i%13)*.26;
    f.oval(Math.sin(a)*r,.025,Math.cos(a)*r,.24+i%4*.11,.17,.22,i%3?'#87553c':chalk);
  }
  f.finish();
  const way=node(root,'Дорога Сент-Клер',0,railY,trackZ);
  const t=kit(way,'Мост 600 мм и обратный канат'),ties=kit(way,'Шпалы','timber');
  for(let i=0;i<90;i++)ties.box(i*.6-2,-.18,0,.19,.16,1.42,rust);
  for(const s of [-1,1]){
    t.box(24.6,-.05,s*.3,54,.1,.066,iron);
    t.box(24.6,-.098,s*.3,54,.04,.12,ink);
    t.box(24.6,-.43,s*.53,54,.36,.15,sea);
    t.box(24.6,-.29,s*.53,54,.07,.29,iron);
    for(let i=0;i<9;i++){
      const x=-2+6*i;
      t.bar([x,-.55,s*.53],[x+6,-2.74,s*.75],.088,iron);
      t.bar([x,-2.74,s*.75],[x+6,-.55,s*.53],.088,sea);
      t.box(x,-1.64,.63*s,.19,2.28,.21,ink);
      t.box(x+3,-2.74,.75*s,6,.22,.21,rust);
    }
    t.pipe([-2,.11,s*.091],[51,.11,s*.091],.019,black);
  }
  for(const x of [-1.57,50.51]){
    wheel(t,x,-.1,0,.21);
    for(const z of [-.35,.35])t.bar([x-.31,0,z],[x+.09,.38,z],.077,red);
  }
  ties.box(24.5,-.09,-1.23,54,.15,.96,rust);rail(t,24.5,-.03,-1.64,54);
  for(let j=0;j<10;j++)ties.box(-.55,-1.35+j*.145,-4.52+j*.321,1.1,.14,.33,rust);
  t.finish();ties.finish();
  {
    const post=kit(way,'Номер забоя');
    for(const x of [-3.34,-2.14])post.box(x,-.17,.71,.092,2.43,.094,ink);
    post.finish();sign(way,'SABLES   •   03',-2.74,.84,.78,1.79,.44);
  }
  const bin=kit(way,'Бункер, привод и питатель');
  bin.box(49.5,-.73,.46,4.31,.53,5,ink);
  for(const s of [-1,1]){
    bin.box(span+s*1.07,-.12,1.23,.12,1.12,1.62,sea);
    bin.box(span,.37,1.23+.72*s,2.15,.12,.1,gold);
    bin.box(span,-.08,1.23+.72*s,2.15,.81,.1,iron);
    bin.bar([49+s*.43,-.29,1.73],[49+s*.43,1.21,9.24],.087,iron);
    bin.bar([49+s*.43,1.21,9.24],[57+s*.43,1.34,9.24],.074,iron);
    for(let i=1;i<=5;i++)bin.pipe([49+s*.41,-1.38,2+i*1.45],[49+s*.41,-.24+i*.29,2+i*1.45],.057,sea);
  }
  for(let i=0;i<19;i++)bin.pipe([48.56,-.27+i*.081,1.84+i*.405],[49.44,-.27+i*.081,1.84+i*.405],.104,i%2?rust:ink);
  bin.box(53,1.21,9.24,8,.18,.87,ink);
  bin.pipe([51.4,-.23,-.71],[51.4,-.23,.58],.46,sea);
  for(let i=0;i<9;i++)bin.hoop(51.4,-.23,-.47+i*.109,.94,.045,ink,'z');
  bin.finish();
  const post=node(way,'Пост управления',49.12,-.07,-1.16);post.rotation.y=Math.PI/2;
  const control=kit(post,'Контроллер лебёдки');
  const readWinch=consoleDesk(control,0,0,0,['ПАР','ХОД','ПУТЬ']);control.finish();
  const drive=node(way,'Канатный барабан',51.4,-.23,.76),drum=kit(drive,'Шкив лебёдки');
  wheel(drum,0,0,0,.72);drum.finish();
  const hopper=node(way,'Запас на варку',span,-.43,1.27),stock=kit(hopper,'Белый песок');
  stock.oval(0,.37,0,1.99,.89,1.36,chalk);stock.finish();
  const load=node(way,'Подача к печи'),feed=kit(load,'Порция шихты');
  feed.oval(0,0,0,.73,.46,.74,chalk);feed.finish();
  return {way,drive,hopper,load,readWinch};
}
function tipper(way){
  const car=node(way,'Decauville · № 8'),c=kit(car,'Рама и люлька');
  const axles=[];
  for(const s of [-1,1]){
    const axle=node(car,'Колёсная пара',.54*s,.198,0),a=kit(axle,'Реборды и буксы');
    a.pipe([0,0,-.469],[0,0,.469],.049,black);
    for(const z of [-1,1]){
      a.pipe([0,0,z*.242],[0,0,z*.36],.198,ink);
      a.pipe([0,0,z*.237],[0,0,z*.267],.222,black);
      a.bar([0,-.161,z*.369],[0,.161,z*.369],.018,gold);
      c.box(.54*s,.26,z*.411,.172,.158,.083,iron);
      c.pipe([.54*s,.237,z*.45],[.54*s,.237,z*.49],.059,gold);
      c.bar([.82*s,.351,z*.38],[.82*s,.811,0],.042,ink);
    }
    a.finish();axles.push(axle);
    c.box(0,.356,.41*s,1.88,.124,.091,red);
    c.box(.901*s,.37,0,.113,.156,.93,ink);
    c.pipe([s*.766,.8,0],[s*.916,.8,0],.079,gold);
    c.hoop(s*1.05,.297,0,.211,.041,ink,'y');
  }
  c.finish();
  const skip=node(car,'Боковая разгрузка',0,.8,0),body=node(skip,'Съёмный борт'),f=kit(body,'Стальной кузов'),inside=kit(skip,'Сечение кузова');
  for(const s of [-1,1]){
    const k=s===1?f:inside;
    k.box(0,.465,s*.632,1.63,.068,.071,gold);
    for(const x of [-.73,0,.73])k.bar([x,-.314,s*.11],[x,.44,s*.646],.038,ink);
    k.bar([0,-.314,s*.08],[0,.44,s*.602],.027,sea);
    for(let i=0;i<10;i++)k.box(0,-.279+i*.077,s*(.092+i*.055),1.52,.085,.075,sea);
    for(let i=0;i<10;i++)inside.box(.766*s,-.279+i*.077,0,.035,.086,.205+i*.114,sea);
  }
  inside.box(0,-.312,0,1.55,.069,.19,ink);
  f.finish();inside.finish();sign(car,'N° 8',0,.337,.48,.53,.127);
  const ore=node(skip,'Груз',0,-.27,0),heap=kit(ore,'Песок в кузове');
  for(let i=0;i<8;i++)heap.box(0,.07+i*.085,0,1.45,.09,.16+i*.106,chalk);
  heap.oval(0,.691,0,1.46,.38,.94,chalk);heap.finish();
  return {car,skip,ore,body,axles};
}
function shovel(root){
  const base=kit(root,'Гусеничные тележки и погон');
  base.box(0,.84,0,4,.72,2.77,iron);
  for(const s of [-1,1]){
    base.box(0,.69,s*1.57,4.52,.62,.56,black);
    for(let i=-1;i<=1;i+=2){
      wheel(base,i*2,.71,s*1.88,.632);
      for(let j=1;j<=6;j++){
        const a=j*Math.PI/7;
        base.bar([i*(2+.702*Math.sin(a-.21)),.713+.702*Math.cos(a-.21),1.58*s],
          [i*(2+.702*Math.sin(a+.21)),.713+.702*Math.cos(a+.21),1.58*s],.075,iron);
        base.pipe([i*(2+.685*Math.sin(a)),.713+.685*Math.cos(a),1.17*s],[i*(2+.685*Math.sin(a)),.713+.685*Math.cos(a),1.99*s],.115,ink);
      }
    }
    for(let i=0;i<6;i++)wheel(base,-1.34+.535*i,.415,s*1.865,.258);
    for(let i=-7;i<=7;i++)for(const y of [.084,1.353]){
      base.box(i*.282,y,1.57*s,.264,.14,.839,ink);
      base.box(i*.282,y+.082,1.57*s,.071,.036,.82,iron);
    }
  }
  base.pipe([0,1.21,0],[0,1.66,0],1.759,ink);
  base.hoop(0,1.46,0,3.54,.088,gold,'y');
  for(let i=0;i<42;i++)base.box(1.77*Math.sin(i*.1496),1.57,1.77*Math.cos(i*.1496),.136,.14,.116,iron,i*.1496);
  base.finish();
  const house=node(root,'Bucyrus · поворотная платформа'),shell=node(house,'Крыша и съёмный борт');
  const deck=kit(house,'Рама и стрела'),skin=kit(shell,'Клёпаный кожух'),boiler=kit(house,'Топка и паровые магистрали');
  deck.rounded(-.91,1.83,0,7.88,.4,4.37,ink);
  deck.box(-.91,2,0,6.6,.137,4.11,red);
  deck.box(-3.89,2.92,0,.167,1.89,3.94,sea);
  skin.rounded(-.99,4.93,0,7.47,.187,4.56,sea);
  skin.box(-.91,4.82,0,6.47,.13,4.36,sand);
  for(const s of [-1,1]){
    const wall=s===1?skin:deck;
    wall.box(-1.72,3.44,s*1.976,4.29,2.79,.084,sea);
    wall.box(1.2,2.52,s*1.976,1.71,1,.084,sea);
    wall.box(-.91,4.643,s*1.978,6.18,.34,.14,sea);
    wall.box(-.93,2.97,s*2.037,6.11,.106,.047,sand);
    for(let i=0;i<9;i++){
      const x=-3.82+i*.739;
      wall.box(x,3.42,s*2.038,.063,2.84,.069,iron);
      if(i<5){
        wall.box(x+.377,3.82,s*2.032,.62,1.03,.049,sand);
        wall.box(x+.377,3.82,s*2.071,.55,.941,.044,'#234859');
        wall.box(x+.377,3.97,s*2.103,.54,.028,.022,gold);
        for(let j=0;j<4;j++)wall.box(x+.377,2.31+j*.155,s*2.042,.54,.046,.048,ink);
      }
      for(let j=0;j<5;j++)wall.oval(x,2.19+.601*j,s*2.078,.054,.054,.041,gold);
    }
    deck.box(2.02,2.56,s*1.51,.113,1.12,1,sea);
    deck.box(2.05,3.47,s*2.03,.097,2.78,.107,ink);
    for(const z of [.58,.91])deck.bar([2,2.17,z*s],[8,8.66,z*s],.112,ochre);
    for(let i=0;i<10;i++){
      const x=2+i*.6,y=2.17+i*.649;
      deck.bar([x,y,s*.81],[x+.6,y+.649,s*.81],.142,ochre);
      deck.bar([x,y,s*.85],[x+.6,y+.649,s*.58],.048,ink);
      deck.box(x,y,s*.921,.19,.19,.091,iron);
    }
    deck.bar([-.47,2.14,s*.81],[.22,5.75,s*.81],.098,ink);
    deck.bar([.22,5.75,s*.81],[2,2.14,s*.81],.086,iron);
    deck.pipe([.22,5.75,s*.81],[7.98,8.89,s*.81],.049,black);
    deck.pipe([-3.47,2.26,s*.81],[.22,5.75,s*.81],.041,ink);
    wheel(deck,8,8.66,s*.74,.475);wheel(deck,4.34,4.7,s*.907,.39);
    boiler.pipe([-3.12,3.07,s*.69],[-.44,3.07,s*.69],.094,gold);
    boiler.pipe([-.44,3.07,s*.69],[-.44,2.36,s*.69],.081,rust);
    boiler.pipe([-.47,2.51,s*.85],[.62,2.51,s*.85],.254,sea);
    boiler.pipe([.61,2.51,s*.85],[1.26,2.51,s*.85],.083,gold);
  }
  for(const [x,y] of [[4.34,4.7],[8,8.66],[.22,5.75]])deck.pipe([x,y,-1.1],[x,y,1.1],.115,ink);
  boiler.pipe([-3.38,3,0],[-.82,3,0],.851,black);
  for(let i=0;i<6;i++)boiler.hoop(-3.29+i*.47,3,0,1.705,.067,i===5?gold:iron);
  boiler.box(-3.29,2.59,0,1.08,1.05,1.67,iron);
  boiler.box(-3.31,2.64,.857,.69,.474,.067,'#ff912a');
  for(let j=0;j<8;j++)boiler.box(-3.61+j*.086,2.66,.917,.036,.515,.053,ink);
  boiler.pipe([-2.81,3.64,0],[-2.81,6.61,0],.29,black);
  boiler.pipe([-1.62,3.56,0],[-1.62,4.45,0],.34,rust);
  boiler.oval(-1.62,4.45,0,.69,.38,.69,gold);
  for(const y of [4.99,5.12,6.24,6.53])boiler.hoop(-2.81,y,0,.63,.064,y<6?red:iron,'y');
  for(let i=0;i<5;i++)deck.box(-3.37,.35+i*.352,2.242,.81,.062,.36,iron);
  for(const x of [-3.76,-2.97])deck.pipe([x,.32,2.32],[x,2.96,2.32],.042,gold);
  const winch=node(house,'Подъёмный барабан',.69,3.35,0),spool=kit(winch,'Кривошип и навивка');
  spool.pipe([0,0,-1.22],[0,0,1.22],.363,ink);
  for(let i=-7;i<=7;i++)spool.hoop(0,0,i*.083,.747,.062,rust,'z');
  for(const s of [-1,1])wheel(spool,0,0,s*1.17,.554);
  spool.finish();
  const desk=node(house,'Место машиниста',1.98,2.11,1.41);desk.rotation.y=-Math.PI/2;
  const f=kit(desk,'Регуляторы и рычаги'),read=consoleDesk(f,0,0,0,['ПАР','ГРУЗ','ХОД']);
  f.box(0,.53,.98,.62,.16,.51,rust);f.box(0,.77,1.24,.62,.52,.11,rust);
  f.pipe([0,0,.98],[0,.49,.98],.078,iron);f.finish();
  sign(shell,'ST CLAIR    /    50 B',-1.98,3.083,2.137,2.68,.37);
  deck.finish();boiler.finish();skin.finish();
  const stick=node(house,'Рукоять',4.34,4.7,0),beam=kit(stick,'Зубчатая рейка');
  beam.box(0,0,0,7.04,.331,.392,rust);
  for(let i=-16;i<=16;i++)beam.box(.204*i,.19,0,.114,.069,.389,ink);
  for(const s of [-1,1])beam.box(0,0,s*.191,7.061,.12,.038,gold);
  beam.finish();
  const bucket=node(house,'Ковш'),d=kit(bucket,'Зубья и дужка');
  for(const s of [-1,1]){
    d.box(0,0,s*.645,1.44,1.49,.082,iron);
    d.box(0,.582,s*.699,1.52,.169,.061,ochre);
    d.pipe([0,.44,s*.694],[0,1.24,s*.27],.058,ink);
    d.pipe([-.58,-.631,s*.693],[.51,.467,s*.693],.063,black);
    d.box(.686*s,0,0,.084,1.47,1.33,ink);
  }
  for(let i=-2;i<=2;i++)d.bar([.64,.48,i*.269],[.92,.893,i*.269],.077,sand);
  d.pipe([0,1.24,-.31],[0,1.24,.31],.093,iron);d.finish();
  const trap=node(bucket,'Днище',-.69,-.74,0),lid=kit(trap,'Петля и засов');
  lid.box(.69,0,0,1.42,.082,1.41,iron);lid.box(1.28,-.056,0,.18,.07,1.41,gold);lid.finish();
  const charge=node(bucket,'Набор',0,-.655,0),ore=kit(charge,'Порода');
  ore.box(0,.684,0,1.29,1.37,1.21,chalk);ore.oval(0,1.32,0,1.35,.49,1.26,chalk);ore.finish();
  const lines=[];
  for(const s of [-1,1]){
    deckLine([.68,3.64,s*.49],[8,9.02,s*.67]);
    const line=node(house,'Ветвь подъёма',8,8.66,s*.44),l=kit(line,'Канат');
    l.pipe([0,0,0],[0,1,0],.034,black);l.finish();lines.push(line);
  }
  function deckLine(a,b){const k=kit(house,'Запасовка');k.pipe(a,b,.039,black);k.finish()}
  return {house,shell,animate(p,run){
    house.rotation.y=p.yaw;
    const dx=p.x-4.34,dy=p.y-4.7,len=Math.hypot(dx,dy);
    stick.rotation.z=Math.atan2(dy,dx);
    stick.position.set(p.x-3.52*dx/len,p.y-3.52*dy/len,0);
    bucket.position.set(p.x,p.y,0);trap.rotation.z=-1.38*p.door;
    charge.scaling.y=Math.max(.001,p.bucket);charge.setEnabled(p.bucket>0);
    for(const l of lines){
      l.rotation.z=Math.atan2(8-p.x,p.y+1.24-8.66);
      l.scaling.y=Math.hypot(p.x-8,p.y+1.24-8.66);
    }
    winch.rotation.z=lines[0].scaling.y/.365;
    read(run.pressure,p.bucket,run.speed/7);
  }};
}
export function quarry(works,glass,views){
  const root=node(works,'Сент-Клер · белые пески',-64,0,-17.5),run=new SandLine(glass);
  const {way,drive,hopper,load,readWinch}=pit(root),{car,skip,ore,body,axles}=tipper(way);
  const {house,shell,animate}=shovel(root);
  const driver=buildGroundCrew(house,'Люсьен · машинист',2,'driver');
  driver.root.position.set(.92,1.91,1.48);driver.root.rotation.y=Math.PI/2;
  const lever=kit(house,'Рычаги напора');
  for(const z of [1.19,1.73]){
    lever.pipe([1.37,2.1,z],[1.27,2.91,z],.024,iron);
    lever.oval(1.27,2.91,z,.098,.123,.093,red);
  }
  lever.finish();
  let elapsed=0;
  const exhaust=node(house,'Выхлоп пара',-2.81,6.65,0);
  const vapour=Array.from({length:5},(_,i)=>{
    const shape=kit(exhaust,'Пар '+i);shape.oval(0,0,0,.81,.97,.94,'#adb8ac');
    const m=shape.finish();
    m.material=m.material.clone('Конденсат '+i);m.material.disableDepthWrite=true;
    return m;
  });
  const stream=node(way,'Ссыпка из ковша',0,1.31,0),pour=node(way,'Ссыпка в бункер',span,.15,1);
  for(const [parent,h] of [[stream,1.1],[pour,.88]]){
    const mix=kit(parent,'Струи песка');
    for(let i=0;i<18;i++){
      const x=Math.sin(41*i)*.48,z=Math.cos(37*i)*.15;
      mix.bar([x*.68,0,z],[x,h,z*.57],.082,i%3?chalk:'#c29562');
    }
    mix.finish();
  }
  Object.assign(views,{
    quarry:[root,[2,2.12,2.4],[-8,10,26]],
    shovel:[house,[2.23,2.52,0],[.4,6.1,19.5]],
    shovelcut:[house,[-.62,2.39,0],[-.44,4.52,8.9]],
    shovelcab:[house,[7.81,.94,1.65],[.37,3.95,1.59]],
    decauville:[car,[0,.43,0],[2.43,2.28,3.46]],
    skipcut:[car,[0,.39,0],[.92,1.61,2.95]],
    sandwinch:[way,[46,-.56,.36],[50.36,1.74,-1.21]],
    sandbin:[way,[48.6,-.62,.61],[44,5.1,5.16]]
  });
  const scene=root.getScene(),V=BABYLON.Vector3;
  const centre=V.TransformCoordinates(new V(23,0,4),root.computeWorldMatrix(true));
  let last='';
  return {run,update(dt,id){
    for(let i=0,n=Math.ceil(dt*25);i<n;i++)run.advance(dt/n);
    elapsed+=dt;
    const near=V.DistanceSquared(centre,scene.activeCamera.position)<135**2||sandViews.includes(id);
    const seated=near&&id!=='shovelcab'&&V.DistanceSquared(root.getAbsolutePosition(),scene.activeCamera.position)<38**2;
    if(driver.root.isEnabled(false)!==seated)driver.root.setEnabled(seated);
    if(!near){exhaust.setEnabled(false);last='';return}
    if(!dt&&last===id)return;
    if(seated)poseGroundCrew(driver,elapsed,0,!run.ready);
    exhaust.setEnabled(!run.ready&&!run.brake);
    if(exhaust.isEnabled(false))for(let i=0;i<vapour.length;i++){
      const a=(elapsed*.39+i*.2)%1,m=vapour[i];
      m.position.set(-2.31*a*a,3.8*a,.62*a);
      m.scaling.setAll(.37+a*1.41);m.material.alpha=.41*(1-a);
    }
    last=id;
    shell.setEnabled(id!=='shovelcut');body.setEnabled(id!=='skipcut');
    const p=run.pose();
    animate(p,run);
    readWinch(run.pressure,run.speed/7,run.distance/span);
    car.position.x=run.distance;
    for(const a of axles)a.rotation.z=-run.distance/.198;
    drive.rotation.z=-run.distance/.46;
    skip.rotation.x=p.tip*1.95;
    ore.setEnabled(p.car>0);ore.scaling.y=Math.max(.001,p.car);
    stream.setEnabled(p.falling);pour.setEnabled(p.emptying);
    hopper.scaling.y=Math.max(.01,glass.sand/4);hopper.setEnabled(glass.sand>0);
    load.setEnabled(run.feed>0);
    const u=1-run.feed/3;
    load.position.set(span+Math.max(0,2*u-1)*8,Math.min(1.46,3*u),1.85+Math.min(1,2*u)*7.39);
  }};
}
export const sandViews=['quarry','shovel','shovelcut','shovelcab','decauville','skipcut','sandwinch','sandbin'];
