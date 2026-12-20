import {gauge} from './eastFinish.js';
import {hull,loft,kit,node,sign,consoleDesk,engine,rail,station,ink,iron,red,sand,gold,sea,glass,rust} from './eastKit.js';
import {ease,clamp} from './eastLine.js';

// Nose to +X. The rack, propellers, hook and passenger shell have
// independent pivots so the same aircraft can be inspected underway.
function aircraft(root,boat){
  const n=node(root,boat?'Wal':'Reliant'),f=kit(n,'Планер'),cap=kit(n,'Обшивка кабины');
  const L=boat?17:8,w=boat?22:12;
  // The aft taper, cambered gull wing and radial cowl are lofted
  // through stations. Preserve the cut side of the cabin for inspection.
  hull(f,[[-L*.636,.43,.018,.02],[-L*.59,.42,.18,.11],[-L*.37,.34,.44,.37],
    [-L*.24,.31,.64,.59],[-1.52,.38,.98,.79],[-1.49,.38,.01,.01]],boat?sand:red);
  hull(f,[[-L*.616,.21,.03,.04],[-L*.38,-.04,.27,.39],[-1.5,-.21,.43,.78],
    [1,-.2,.46,.8],[boat?4.8:1.9,-.08,.32,.61],[boat?6.6:2.17,.12,.02,.014]],boat?ink:red);
  if(boat)hull(f,[[.75,.14,.53,.73],[3,.19,.54,.79],[5,.32,.43,.6],[6.58,.44,.12,.022]],sand);
  else{
    hull(f,[[.92,.1,.61,.68],[1.41,.1,.76,.76],[2.12,.1,.78,.78],[2.34,.1,.68,.68],[2.36,.1,.04,.04]],red);
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9;
      f.pipe([2.35,.1,0],[2.36,.1+.61*Math.cos(a),.61*Math.sin(a)],.108,ink);
    }
    f.hoop(2.31,.1,0,1.36,.065,gold);
    f.hoop(1.32,.1,0,1.51,.028,sand);
  }
  for(const x of [-1.17,-.55]){
    f.box(x,.13,0,.53,.12,.91,rust);f.box(x-.28,.48,0,.1,.71,.9,rust);
    f.box(x-.28,.86,0,.12,.12,.93,sand);
  }
  f.box(-.25,1.5,0,2.52,.11,1.53,ink);
  for(const x of [-.87,-.03,.62])f.box(x,1.442,0,.039,.037,1.46,rust);
  f.box(.65,.56,0,.091,.53,1.43,rust);
  f.bar([.42,.09,0],[.41,.54,0],.035,ink);
  for(let i=-2;i<=2;i++)f.pipe([.54,.46,i*.18],[.6,.46,i*.18],.029,gold);
  const gauges=['ВЫСОТА','СКОРОСТЬ','ОБОРОТЫ'].map((l,i)=>gauge(n,l,'× 10',.134,.59,.68,(i-1)*.41,Math.PI/2));
  for(const s of [-1,1]){
    f.bar([1.13,.53,s*.69],[.66,1.46,s*.66],.05,ink);
    f.bar([.66,1.46,s*.66],[-1.46,1.33,s*.66],.038,gold);
    f.bar([-.62,.39,s*.72],[-.65,1.44,s*.68],.026,ink);
    f.bar([-1.52,.33,s*.76],[.91,.33,s*.76],.049,sand);
    if(!boat){
      f.pipe([.74,-1.12,1.23*s],[.74,-1.12,1.26*s],.19,gold);
      f.hoop(.74,-1.12,1.235*s,.56,.052,sand,'z');
    }
  }

  f.oval(-L*.572,1.09,0,1.68,2.31,.22,red,-.34);
  f.oval(-L*.558,1.03,0,1.58,2.11,.24,sand,-.34);
  f.rounded(-L*.52,.6,0,1.4,.15,1.21,sand);
  f.oval(-L*.54,.76,0,1.51,.16,w*.33,sand);
  function foil(t,u){
    const chord=w*(.19-.045*t*t-.112*Math.max(0,t-.86)*6.8);
    return [.17*t-chord*.06+chord*.5*Math.cos(u),1.68+.46*t*t+.06*Math.sin(u)**2+chord*.066*Math.sin(u)*(1+.4*Math.cos(u)),w*.5*t];
  }
  const span=[-1,-.985,-.955,-.905,-.86,-.65,-.44,-.21,0,.21,.44,.65,.86,.905,.955,.985,1];
  loft(f,span.map(t=>Array.from({length:28},(_,i)=>foil(t,i*Math.PI/14))),boat?sand:gold);
  for(let i=1;i<span.length;i++)for(const u of [2.26,4.02]){
    f.bar(foil(span[i-1],u),foil(span[i],u),.015,ink);
  }
  for(const s of [-1,1]){
    for(const t of [.72,.76,.8]){
      for(let j=0;j<12;j++)f.bar(foil(t*s,j*Math.PI/6),foil(t*s,(j+1)*Math.PI/6),.028,red);
    }
    f.bar([0,-.31,s*.62],[-.65,1.66,s*w*.28],.059,ink);
    f.bar([.79,-.31,s*.62],[.68,1.66,s*w*.28],.059,ink);
    f.box(-1.51,.7,.72*s,.14,1.7,.12,ink);
    f.box(.79,.7,.72*s,.14,1.7,.12,ink);
    (s>0?cap:f).box(-.34,.12,.76*s,2.68,.64,.14,boat?sea:red);
    if(!boat){
      f.bar([.44,-.31,.45*s],[.74,-1.13,1.1*s],.065,iron);
      f.pipe([.74,-1.12,1.01*s],[.74,-1.12,1.23*s],.38,ink);
    }else f.box(-1.11,-.31,2.24*s,4.22,.42,3.1,sea);
  }
  f.box(.89,.39,0,.36,1.02,1.48,ink);
  for(const z of [-.42,0,.42])f.pipe([.64,.65,z],[.76,.65,z],.143,sand);
  f.hoop(.41,.54,0,.51,.04,rust);
  const props=[];
  for(const s of boat?[-1,1]:[1]){
    const y=boat?2.54:.11,x=boat?s*2.59:2.5;
    if(boat)f.pipe([0,y,0],[x,y,0],.55,iron);
    const rotor=node(n,'Винт',x+s*.08,y,0),p=kit(rotor,'Лопасти');
    p.oval(0,0,0,.094,boat?3.2:2.7,.21,rust);p.pipe([-.15,0,0],[.15,0,0],.18,red);p.finish();props.push(rotor);
  }
  f.finish();return {n,shell:cap.finish(),spin(a){for(const p of props)p.rotation.x=a;
    gauges[0]?.((n.position.y+2)/62);gauges[1]?.(boat?.61:.75);gauges[2]?.(.68+.024*Math.sin(a/14))}};
}

export function mailStation(root,rows){
  const terminal=node(root,'Аэровокзал',-40,0,35),f=kit(terminal,'Сортировочный зал'),cap=kit(terminal,'Фасад почты');
  for(const s of [-1,1]){
    f.rounded(s*19,3.3,0,18,6.6,12,sand);
    f.rounded(s*19,4,0,18.16,1.54,12.19,glass);
    f.rounded(s*19,6.54,0,18.55,.29,12.36,red);
  }
  f.box(0,5,-5.7,22,10,.4,sea);
  cap.box(0,10,0,24,.45,13,sand);
  cap.box(0,6.51,5.46,22,.31,3.7,red);
  for(let x=-10;x<=10;x+=2){
    cap.box(x,5,5.83,.26,10,.31,sand);
    cap.box(x,8.31,5.71,2,2.62,.12,glass);
    if(x%4===0){
      f.box(x,.61,0,3.66,1.21,1.6,rust);
      f.box(x,1.22,0,3.82,.1,1.81,sand);
      for(let j=0;j<4;j++)f.box(x-.93+j*.64,1.51,0,.57,.45,.81,j%2?gold:iron);
      f.box(x,4,0,.98,.18,9,sand);
    }
  }
  for(let j=-1;j<=1;j++){
    f.box(j*4,.08,4,2.1,.12,3,sea);
    for(const s of [-1,1])f.pipe([j*4+s,0,2],[j*4+s,1.21,2],.062,gold);
  }
  for(let j=-5;j<=5;j++){
    f.box(j*1.72,2,-5.22,1.6,3,.44,rust);
    for(let k=0;k<4;k++){
      f.box(j*1.72,.99+k*.69,-4.97,1.41,.57,.13,ink);
      f.box(j*1.72,.99+k*.69,-4.88,1.18,.18,.11,k%2?sand:gold);
    }
  }
  for(const s of [-1,1]){
    for(let i=-6;i<=6;i++)f.box(s*19+i,4,6.12,.069,1.58,.08,iron);
    for(let j=0;j<3;j++)f.rounded(s*19,1+j*.31,0,18.16,.11,12.15,sea);
  }
  sign(terminal,'POSTE    •    DÉPARTS',0,7.95,6.01,17,1.73);
  sign(terminal,'A É R O P O S T A L E',0,5,-5.45,16,2);
  f.finish();
  const stand=node(root,'Почтовые рога',-40,0,50),rig=kit(stand,'Стойки');
  for(const s of [-1,1]){
    rig.pipe([0,0,3.48*s],[0,3.48,3.48*s],.113,red);
    rig.bar([0,1,3.48*s],[0,3.1,5.3*s],.058,iron);
    rig.box(0,3,3.48*s,.26,.33,.26,gold);
  }
  rig.finish();
  const pouch=node(stand,'Отправление'),b=kit(pouch,'Лётный мешок');
  b.box(0,2.96,0,.064,.064,7,sand);b.oval(0,2.21,0,.78,1.44,.78,rust);b.box(0,2.25,0,.76,.35,.76,sand);b.finish();
  const plane=aircraft(root,false),hook=node(plane.n,'Крюк',-1,-.38,0),h=kit(hook,'Захват');
  h.pipe([0,0,0],[-.49,-2.77,0],.053,ink);h.bar([-.49,-2.77,0],[.13,-2.75,0],.064,gold);h.finish();
  const bag=node(hook,'Подхват'),m=kit(bag,'Почта');m.oval(-.33,-3.38,0,.78,1.44,.78,rust);m.finish();
  const seat=[plane.n,[7,-.48,0],[-.34,1.16,0]];
  rows.pickup=station(plane.n,plane.shell,[[0,0,0],[9,4,13]],[[0,.3,0],[1,.51,5.1]],seat,
    {ground:[stand,[0,3,0],[12,7,18]]});
  rows.terminal=station(terminal,cap.finish(),[[0,4,0],[22,14,53]],[[0,3,0],[4,9,25]],[terminal,[0,2.75,15],[.94,1.64,-2.62]]);
  return s=>{
    plane.n.position.set(...s.circuit);plane.n.rotation.y=-s.phase;
    plane.spin(s.post*37);pouch.setEnabled(s.bag);
    hook.rotation.z=s.picked?-ease((s.post-6)/2)*1.24:s.stopped.has('pickup')?-1.24:0;
    bag.setEnabled(s.picked&&s.post<13);
  };
}
export function mirrors(root,rows){
  const n=node(root,'Denge',49,0,43),f=kit(n,'Бетонный отражатель','quay'),cap=kit(n,'Аппаратная');
  // Segments follow a shallow parabola in plan. Curved panels in section.
  for(let i=-15;i<=15;i++){
    const x=i*1.96,z=x*x/150;
    for(let j=-3;j<=3;j++){
      const y=j*1.35;
      f.box(x,5.42+y,z+y*y/21,2.16,1.42,.66,j%2?'#d8cbb1':'#c3b9a2',-Math.atan(x/75));
    }
    if(i%2===0){
      f.bar([x,.1,z-5],[x,10,z+.3],.38,iron);
      f.box(x,.31,z-2,.98,.62,8,ink);
    }
  }
  f.box(0,.26,7,30,.41,.62,ink);
  f.box(0,.59,7,30,.14,.8,red);
  const mast=node(n,'Микрофон'),mic=kit(mast,'Каретка');
  mic.box(0,2.8,7,.21,4.33,.27,red);
  mic.pipe([0,4.9,6.41],[0,4.9,7.6],.44,ink);mic.hoop(0,4.9,6.41,.89,.11,gold,'z');mic.finish();
  f.box(-21,.13,12,10,.25,7,iron);
  for(const x of [-25.9,-16.1])f.box(x,1.88,12,.2,3.7,6.81,sand);
  f.box(-21,1.92,8.6,10,3.84,.23,sea);
  cap.box(-21,3.86,12,10.5,.34,7.42,red);
  cap.box(-21,1,15.36,10,2,.22,sand);
  cap.box(-21,2.81,15.36,10,1.67,.22,glass);
  const read=consoleDesk(f,-21,.26,11,['СИГНАЛ','ПЕЛЕНГ','ТОК']);
  for(let j=-3;j<=3;j++)f.box(-21+j,2.21,8.76,.88,2.31,.23,iron);
  for(let i=-3;i<=3;i++){
    for(let j=0;j<4;j++){
      f.box(-21+i,1.53+j*.48,8.94,.76,.35,.13,ink);
      for(const x of [-.25,.25])f.pipe([-21+i+x,1.53+j*.48,9],[-21+i+x,1.53+j*.48,9.08],.067,(j+i)%3?gold:red);
    }
    f.pipe([-21+i,3.2,8.9],[-21+i,3.62,8.9],.049,rust);
  }
  for(const s of [-1,1]){
    f.hoop(-21+1.6*s,1.42,11.31,.91,.088,ink,'z');
    f.pipe([-21+1.6*s,1.42,10.72],[-21+1.6*s,1.42,11.32],.26,red);
  }
  sign(n,'D E N G E    /    200 FT',-21,3.51,9,3.48,.37);
  f.finish();
  rows.denge=station(n,cap.finish(),[[0,4,1],[29,14,60]],[[-21,1.4,11],[-18,4,19]],[n,[-21,1.21,10],[-21,1.79,12.33]]);
  return s=>{read(s.signal,(s.bearing+90)/180,s.listen?.81:0);mast.position.x=s.bearing*.15};
}

export function seaBase(root,rows){
  const n=node(root,'Westfalen',62,5,152),f=kit(n,'Котельная'),side=kit(n,'Правый борт');
  // The deck, rubbing strake, antifouling and side plates share stations.
  // Split all four along the centreline so the open hull has no loose bow.
  for(const s of [-1,1]){
    const wall=s>0?side:f;
    const beam=x=>9*Math.max(.003,1-Math.max(0,(Math.abs(x)-34)/20)**(x<0?3.4:2.1));
    const bow=x=>1.23*ease((x-40)/14)+.46*ease((-x-43)/11);
    const at=(x,y,k)=>[x,y+bow(x),s*beam(x)*k];
    const band=(a,b,c,d,colour)=>{
      const positions=[...a,...b,...c,...d],indices=[0,1,2,2,3,0,0,2,1,2,0,3];
      // Compartments can also be viewed from the open side.
      const normals=[];
      BABYLON.VertexData.ComputeNormals(positions,indices.slice(s>0?0:6,s>0?6:12),normals);
      wall.shape({positions,normals,indices},0,0,0,colour);
    };
    for(let i=-54;i<54;i+=2){
      const j=i+2;
      for(const [lo,hi,width,next,tone] of [
        [-6.4,-5.24,.04,.68,red],[-5.24,-4.58,.68,.91,red],[-4.58,-4,.91,1,red],
        [-4,-3.77,1,1,sand],[-3.77,.16,1,1,ink],[.16,.45,1,1,sand]
      ])band(at(i,lo,width),at(j,lo,width),at(j,hi,next),at(i,hi,next),tone);
      band(at(i,.16,0),at(j,.16,0),at(j,.16,1),at(i,.16,1),rust);
      wall.bar(at(i,-2.62,1.005),at(j,-2.62,1.005),.054,sand);
      if(Math.abs(i)>40){
        wall.bar(at(i,1.24,.98),at(j,1.24,.98),.054,sand);
        wall.bar(at(i,.26,.98),at(i,1.24,.98),.06,iron);
      }
      if(!(i%4)&&Math.abs(i)<44){
        const z=beam(i)*s;
        wall.pipe([i,-1.31,z],[i,-1.31,z+s*.14],.34,glass);
        wall.hoop(i,-1.31,z+s*.14,.73,.081,gold,'z');
      }
    }
    f.box(15,.64,s*1.6,48,.71,.46,iron);
    f.box(15,1.04,s*1.6,48,.17,.57,gold);
    f.pipe([-31,4,4*s],[-31,12,4*s],1.61,red);
    f.pipe([-31,11,4*s],[-31,13,4*s],1.66,ink);
  }
  for(let i=0;i<9;i++){
    const x=38+i;
    f.pipe([x,.58+bowRise(i),-1],[x,.58+bowRise(i),1],.21,iron);
  }
  function bowRise(i){return 1.23*ease((i-2)/14)}
  for(let i=-4;i<5;i++){
    const x=i*9;
    engine(f,x,-4.3,2,7);
    f.pipe([x-3,-1.36,-4],[x+3,-1.36,-4],1.21,iron);
    f.hoop(x+2,-1.36,-4,2.52,.24,red);
  }
  f.pipe([-42,-2.2,0],[42,-2.2,0],.26,gold);
  f.box(-35,2.2,0,14,4.4,14,sand);
  f.box(-37,5.1,0,8,2,14,glass);f.box(-37,6.11,0,9,.31,15,sand);
  f.pipe([-39,5,0],[-39,20,0],.21,ink);
  for(const s of [-1,1])f.bar([-39,19.5,0],[-42,6,s*6],.058,iron);
  const instruments=consoleDesk(f,-34,6.31,0,['ПАР','СТАРТ','ТРОС']);
  for(let i=0;i<7;i++){
    const x=-43+i*13;
    for(const z of [-5,5]){
      f.bar([x,-4.4,z],[x,-.4,z],.18,iron);
      f.bar([x,-.43,z],[x,-.43,0],.16,iron);
    }
    f.box(x,-.51,0,4,.09,.38,sand);
  }
  for(let i=-5;i<=5;i++){
    f.box(-37,5.13,i*1.17,.28,2,.16,sand);
    f.box(-32.8,5.13,i*1.17,.25,2,.14,sand);
  }
  for(const x of [-39,-36,-33,-30]){
    for(const z of [-7.17,7.17]){
      f.pipe([x,2,z],[x,2,z*1.01],.48,ink);
      f.hoop(x,2,z*1.012,.98,.085,gold,'z');
    }
  }
  for(const s of [-1,1]){
    f.bar([-39,18,0],[-13,1.2,6*s],.033,ink);
    f.bar([-39,16,0],[-48,1,4*s],.034,ink);
    f.bar([-39,14,0],[-39,14,6*s],.08,ink);
  }
  for(let x=-42;x<42;x+=4)f.box(x,-.56,0,.15,.23,15.92,iron);
  const nameplate=node(n,'Паспорт борта');
  sign(nameplate,'W E S T F A L E N',-18,-1.43,9.23,13,1.9);
  for(const s of [-1,1]){
    rail(f,14,.2,8*s,54);
    for(let i=0;i<4;i++){
      const x=-9+i*13;
      f.pipe([x,.11,s*7.37],[x,.94,s*7.37],.37,ink);
      f.pipe([x,.9,s*7.37],[x,1.02,s*7.37],.48,iron);
      f.hoop(x,.72,s*8,.86,.143,red,'z');
    }
    for(let i=0;i<6;i++)f.box(-3+i*8,.28,s*4.58,4.46,.079,.17,sand);
  }
  for(let i=0;i<=26;i++)f.box(-9+i*1.83,.39,0,.19,.4,3.42,ink);
  f.pipe([-19,0,0],[-19,15,0],.71,ink);
  f.finish();
  const crane=node(n,'Деррик',-19,15,0),b=kit(crane,'Стрела');
  for(const s of [-1,1]){
    b.bar([s*1,-3,0],[0,2,14],.21,red);b.bar([0,2,14],[s*.5,5,0],.086,ink);
  }
  b.box(0,0,-1.8,3,4,4,iron);b.finish();
  const ties=kit(crane,'Раскосы');
  for(let j=0;j<9;j++){
    const u=j/9,v=(j+1)/9;
    ties.bar([1-u,-3+5*u,14*u],[-1+v,-3+5*v,14*v],.071,ink);
    ties.bar([-1+u,-3+5*u,14*u],[1-v,-3+5*v,14*v],.071,ink);
  }
  ties.finish();
  const hook=node(crane,'Таль',0,2,14),h=kit(hook,'Канат');h.box(0,-.5,0,.109,1,.109,ink);h.finish();
  const rack=node(n,'Катапульта',-5,1.31,0),t=kit(rack,'Каретка');t.box(0,0,0,6,.42,4,red);t.finish();
  const plane=aircraft(n,true);
  side.finish().parent=nameplate;
  rows.westfalen=station(n,nameplate,[[0,5,0],[46,38,103]],[[-5,-1,0],[0,6,74]],[n,[-5,2,6],[-34,7.99,2.14]],
    {pilot:[plane.n,[10,-.85,0],[-.34,1.16,0]],hold:[n,[22,-2,-1.58],[-24,-2.41,-1.58]]});
  return s=>{
    instruments(.71,s.wal/40,s.wal<10?.86:.22);
    const v=s.wal,turn=Math.PI/2*(ease((v-4)/4)-ease((v-14)/6));
    crane.rotation.y=turn;
    const drop=ease((v-8)/2),lift=ease(v/4);
    const y=-.86+6*lift-3.01*drop;
    hook.scaling.y=17-y-3.08-10*ease((v-10)/2)+10*ease((v-36)/4);
    rack.position.x=-5+44*(clamp((v-13)/2)**2-ease((v-17)/8));
    let x=-19+14*Math.sin(turn),z=14*Math.cos(turn),a=0;
    if(v<=13)plane.n.position.set(x,y,z);
    else if(v<=15)plane.n.position.set(rack.position.x,y,0);
    else{
      // Two wide turns, straight home leg and a decelerating approach.
      const u=(v-15)/25;
      a=2*Math.PI*u;
      x=39+126*Math.sin(a)-58*ease(u);
      z=122*(1-Math.cos(a))+14*ease(u);
      plane.n.position.set(x,2.13+49*(Math.sin(Math.PI*u)**2)-2.99*ease(u),z);
      a=Math.atan2(-122*Math.sin(a)-14*6*u*(1-u)/(2*Math.PI),126*Math.cos(a)-58*6*u*(1-u)/(2*Math.PI));
    }
    plane.n.rotation.y=a;
    plane.spin(v*32);
  };
}
