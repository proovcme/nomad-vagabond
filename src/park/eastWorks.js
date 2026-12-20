import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {gauge} from './eastFinish.js';
import {kit,node,sign,consoleDesk,engine,rail,girder,station,ink,iron,red,sand,gold,sea,glass,rust} from './eastKit.js';
import {ease} from './eastLine.js';

function deck(root){
  const f=kit(root,'Восточный мол · проезд и нижняя пристань','quay');
  const deck='#827b6b';
  // x=-130 meets the existing Port-Aval apron. Leave the lift shaft open.
  f.box(0,-1,28,202,2,64,deck);
  f.box(-115,-.64,4,30,1.28,8,iron);
  for(const z of [0,8])rail(f,-115,0,z,30);
  for(const s of [-1,1]){
    f.box(68*s,-1,-35,66,2,62,deck);
    f.box(s*95,-5,0,6,9,114,ink);
    for(const z of [-55,45]){
      f.pipe([s*91,-18,z],[s*91,0,z],5.3,red);
      f.pipe([s*91,-13,z],[s*91,-10,z],5.5,sand);
      girder(f,s*91,-30,z,12,2);
    }
    if(s===1)for(let x=-90;x<=90;x+=12){
      f.bar([x,-1,56],[x+6,-10,52],.44,ink);
      f.bar([x+6,-10,52],[x+12,-1,56],.44,ink);
      f.box(x,.04,24,5,.06,.22,sand);
    }
    f.box(s*33,-19,-44,3,38,7,ink);
    f.box(s*33,-19,-44,3.2,2,7.2,red);
  }
  f.box(0,-1,-16,70,2,24,deck);
  // Rumble strips, tram grooves and unloading bays.
  f.box(0,.01,21.6,200,.032,8.36,'#514f45');
  for(const z of [18,25])f.box(0,.046,z,200,.028,.14,sand);
  for(const z of [19.42,20.8])f.box(0,.056,z,200,.036,.13,ink);
  // A second curb and a painted checkerboard border define the landing lane.
  for(let j=0;j<2;j++){
    f.box(-40,.02,46+8*j,86,.065,.18,sand);
    for(let i=-6;i<=6;i++)f.box(-40+6.6*i,.077,46+8*j,3.3,.075,.29,red);
  }
  for(const x of [-77,-10,8,90]){
    for(let i=0;i<4;i++)f.box(x+i*.61,.044,43,.35,.08,4.7,gold,-.43);
  }
  for(let i=0;i<9;i++){
    const x=34+i*7;
    f.box(x,.044,30,.19,.04,9,gold);
    f.box(x+3.46,.04,34,7,.04,.16,gold);
  }
  for(const x of [-85,-19,16,75,92])for(let i=0;i<10;i++)f.box(x,.08,18.3+i*.69,3.8,.031,.41,sand);
  for(const [x,z,w,d] of [[0,0,124,32],[-40,35,55,14],[-88,-12,24,26],[49,47,63,12]]){
    f.box(x-1.6,.02,z+1.12,w,.03,d,'#514f46');
    f.box(x,.032,z,w-1,.026,d-.54,'#2b3636');
  }
  for(let i=0;i<10;i++){
    const x=37+i*6;
    if(i===6)continue;
    for(let j=0;j<=i%3;j++){
      f.box(x,1.31+2.55*j,30,4.7,2.52,2.84,[rust,sea,red][(i+j)%3]);
      for(const s of [-1,1]){
        f.box(x+1.92*s,1.31+2.55*j,30,.12,2.59,2.96,ink);
        f.box(x,1.31+2.55*j,30+s*1.43,1.23,.57,.04,sand);
      }
    }
  }
  for(let i=-5;i<=5;i++){
    const x=i*15.25;
    f.pipe([x,.11,17],[x,6.2,17],.083,ink);
    f.pipe([x,6.2,17],[x,6.89,19],.06,ink);
    f.pipe([x,6.83,19],[x,6.72,19],.46,sea);
    f.oval(x,6.62,19,.52,.33,.52,gold);
  }
  for(const x of [-91,-6,90]){
    for(const z of [54,57])f.box(x,.31,z,11,.59,.56,red);
    for(let i=-2;i<=2;i++)f.box(x+i*2,1.22,55.5,.4,2.4,.4,sand);
    rail(f,x,1.48,55.5,10);
  }
  for(let i=-10;i<=10;i++)f.box(i*9.39,-1.03,60.09,9.37,1.38,.32,i%2?ink:sand);
  f.box(0,-1.84,60.21,200,.31,.38,red);
  f.box(0,-37,-48,75,2,34,iron);
  f.box(0,-36,-61,62,.22,6,red);
  for(let x=-26;x<=26;x+=4)f.box(x,-34,-61,3,4,4,x%8?rust:sea);
  f.box(0,-10,52,189,.65,.8,red);
  f.finish();
}
function road(d){
  // Stadium with constant tangential speed on the straights and semicircles.
  const L=88,r=11,p=Math.PI*r;
  const half=L+p,back=d>=half,s=back?-1:1;
  d%=half;
  const a=Math.max(0,d-L)/r;
  return [s*(Math.min(d,L)-44+r*Math.sin(a)),s*r*Math.cos(a),a+(back?Math.PI:0)];
}
function works(root,rows){
  const n=node(root,'Lingotto'),f=kit(n,'Сборка'),wall=kit(n,'Фасад и испытательный трек');
  const cap=node(n,'Покрытие'),front=kit(cap,'Световые пролёты','glass'),back=kit(n,'Матовое стекло','glass');
  for(let i=0;i<4;i++){
    const y=i*4;
    for(const s of [-1,1]){
      const facade=s>0?wall:f;
      facade.box(0,y+.87,s*14.98,98,.19,.56,iron);
      facade.box(0,y+3.71,s*15,98,.24,.71,sand);
      facade.box(0,y+3.51,s*14.95,98,.14,.42,ink);
      facade.box(0,y+1.01,s*14.04,98,.29,.45,sea);
      for(let j=-6;j<=6;j++){
        const x=j*7.5;
        (s>0?front:back).box(x,y+2.2,s*13.72,6.84,2.43,.12,'#8eacac');
        facade.box(x,y+2.3,s*13.56,6.84,.12,.1,iron);
        for(let k=-2;k<=2;k++)facade.box(x+k*1.12,y+2.33,s*13.5,.067,2.5,.11,ink);
        if(i===0&&j%3===0){
          facade.box(x,y+1.71,s*15.18,5.1,3.41,.2,sea);
          for(let k=0;k<8;k++)facade.box(x,y+.22+k*.41,s*15.32,5,.06,.11,ink);
          facade.box(x,y+3.59,s*15.72,5.73,.19,2.44,red);
        }
      }
    }
    f.box(0,y,-.1,98,.32,29,iron);
    for(let j=-6;j<=6;j++){
      const x=j*7.5;
      for(const s of [-1,1]){
        const shell=s>0?wall:f;
        shell.box(x,y+2,s*14.5,7.48,4,.21,sand);
        (s>0?front:back).box(x,y+2.32,s*14.68,6.84,2.4,.15,(i+j)%5?'#7594a0':'#edb75d');
        for(let a=-2;a<=2;a++)shell.box(x+a*1.14,y+2.32,s*14.8,.074,2.4,.09,iron);
        shell.box(x,y+2.35,s*14.8,6.84,.086,.073,iron);
        shell.box(x-3.68,y+2,s*14.8,.41,4,.54,sand);
      }
      f.box(x,y+2,1.2,.43,4,.47,ink);
      f.box(x,y+.77,7.5,6.9,.52,3.5,sea);
      f.rounded(x,y+1.44,7.5,4.35,.86,1.89,i%2?red:gold);
      if(i>1)f.box(x-.28,y+2.17,7.5,2,.8,1.69,glass);
      for(const a of [-1,1])f.pipe([x+a*1.4,y+1.19,6.5],[x+a*1.4,y+1.19,8.5],.42,ink);
      f.box(x,y+3.68,7.5,4.9,.12,.43,gold);
    }
  }
  for(const s of [-1,1]){
    f.pipe([s*54,0,0],[s*54,16,0],3.7,red);
    for(let i=0;i<96;i++){
      const a=i*Math.PI/12;
      f.box(s*54+7*Math.sin(a),.16+i/6,7*Math.cos(a),2.02,.3,5.7,iron,a);
      f.box(s*54+9.7*Math.sin(a),.6+i/6,9.7*Math.cos(a),2.6,.6,.21,sand,a);
    }
  }
  wall.rounded(0,15.92,0,134,.77,33,ink);
  wall.rounded(0,16.35,0,120,.16,32,iron);
  wall.rounded(0,16.46,0,100,.21,12,sand);
  for(let x=-38;x<=38;x+=8)wall.box(x,17,0,6,1,7,glass);
  for(let i=0;i<84;i++){
    const [x,z,a]=road(i*(176+22*Math.PI)/84);
    wall.box(x,16.45,z,1.53,.03,.18,sand,a);
    wall.box(x+4.4*Math.sin(a),16.83,z+4.4*Math.cos(a),3.24,.83,.44,i%2?red:sand,a);
  }
  for(let i=-3;i<=3;i++){
    const x=i*10;
    wall.pipe([x,16.3,-4.41],[x,19,-4.41],.62,ink);
    wall.pipe([x,18.82,-4.41],[x,19.36,-4.41],.92,red);
    wall.pipe([x,16.42,-4.41],[x,16.9,-4.41],.81,sand);
    for(let j=0;j<6;j++)wall.box(x-1.8+j*.67,17.55,0,.056,.16,7.1,iron);
  }
  for(const x of [-44,-41,-38,-35]){
    wall.box(x,16.51,11,.23,.06,8.47,sand);
  }
  wall.box(-32,18,5.4,4,3.2,2.1,sand);
  wall.box(-32,18.61,5.4,4.21,1.19,2.27,glass);
  wall.box(-32,19.64,5.4,4.6,.18,2.71,red);
  wall.pipe([-30,19.71,5.4],[-30,23.3,5.4],.063,ink);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)wall.box(-30+.25+i*.49,22.94-j*.45,5.4,.491,.46,.075,(i+j)%2?sand:ink);
  for(let i=-6;i<=6;i++){
    const x=i*7.5;
    for(let j=0;j<5;j++)f.box(x-2.8+1.41*j,4.183,10.64,.78,.024,.105,sand);
    f.box(x,4.185,9.35,7.46,.024,.14,gold);
    f.box(x,4.185,11.38,7.46,.024,.14,gold);
    f.bar([x,6.12,12],[x,7.31,10.8],.088,ink);
    f.pipe([x,6.91,10.68],[x,7.18,10.68],.32,sea);
    f.oval(x,6.93,10.68,.56,.24,.56,'#fff6b8');
    f.box(x,5.94,1.49,5,3.72,.18,sea);
    f.box(x,4.64,12,.76,.76,.76,rust);
    f.pipe([x,4.2,12],[x,7.93,12],.11,red);
    f.box(x,7.31,7.34,.14,.16,10.18,iron);
    f.pipe([x,6.62,6],[x,7.31,6],.085,gold);
    for(let j=-1;j<=1;j++){
      f.box(x+j*1.21,5.43,1.67,.84,1.54,.18,ink);
      f.box(x+j*1.21,5.93,1.77,.52,.29,.05,sand);
    }
  }
  f.finish();
  wall.finish().parent=cap;front.finish();back.finish();
  sign(cap,'P O R T   A V A L    •    04',0,13,15.28,24,2.7);
  const car=node(cap,'Испытатель'),c=kit(car,'Coupé');
  c.rounded(0,.39,0,4.68,.38,1.69,red);
  c.rounded(1.43,.68,0,1.85,.47,1.57,red);
  c.rounded(-1.51,.71,0,1.69,.55,1.57,red);
  for(const z of [-.78,.78]){
    c.box(-.38,.73,z,2.24,.44,.11,red);
    c.box(-.38,.93,z,2.28,.051,.14,sand);
    c.box(-.38,.75,z,2.11,.035,.16,ink);
    c.bar([.79,.94,z],[.44,1.58,z],.05,ink);
  }
  c.rounded(-.44,1.62,0,2.41,.12,1.6,red);
  c.box(-1.36,1.23,0,.24,.68,1.48,red);
  for(const s of [-1,1]){
    c.bar([.79,.94,.71*s],[.44,1.51,.71*s],.046,sand);
    c.pipe([2,.75,.53*s],[2.21,.75,.53*s],.17,gold);
    for(const a of [-1,1]){
      c.pipe([a*1.44,.45,.69*s],[a*1.44,.45,.97*s],.45,ink);
      c.pipe([a*1.44,.45,.97*s],[a*1.44,.45,1.01*s],.26,sand);
    }
  }
  c.hoop(.22,.96,0,.46,.032,rust);
  for(let j=0;j<3;j++)c.bar([.22,.96,0],[.22,.96+.23*Math.cos(2.094*j),.23*Math.sin(2.094*j)],.012,iron);
  c.box(.45,.807,0,.12,.42,1.55,rust);
  for(let j=0;j<7;j++)c.pipe([.372,.703,-.51+j*.17],[.4,.703,-.51+j*.17],.026,j===4?red:gold);
  for(const z of [-.47,.47]){
    c.hoop(.376,.88,z,.175,.017,gold);
    c.pipe([.374,.88,z],[.402,.88,z],.081,ink);
    c.bar([.361,.88,z],[.361,.92,z+.044],.006,sand);
  }
  for(let j=-3;j<=3;j++)c.box(2.33,.68,j*.059,.07,.45,.024,ink);
  const speed=gauge(car,'КМ/Ч','× 10',.126,.378,.878,0,Math.PI/2);
  c.finish();
  rows.lingotto=station(n,cap,[[0,8,0],[45,69,123]],[[0,8,6],[1,15,94]],[car,[7,-.02,0],[-.53,1.26,0]],
    {shop:[n,[34,5.6,7],[-34,5.76,11]]});
  return s=>{
    const [x,z,a]=road(s.test/26*(176+22*Math.PI));
    speed?.(s.test&&!s.stopped.has('lingotto')?.34:0);
    car.position.set(x,16.44,z);car.rotation.y=a;
  };
}
function lift(root,rows){
  const n=node(root,'Niederfinow',0,0,-46),f=kit(n,'Клеть и направляющие'),cap=kit(n,'Ближняя ферма');
  const pan=node(n,'Лоток'),load=kit(pan,'Баржа'),weight=node(n,'Противовесы'),w=kit(weight,'Чугун');
  const ropes=node(n,'Подвеска',0,12,0),r=kit(ropes,'Тросы'),returning=node(n,'Обратная ветвь',0,12,0),back=kit(returning,'Тяга');
  for(const x of [-24,-10,10,24])for(const side of [-1,1]){
    const z=side*9,g=side<0?cap:f;
    girder(g,x,-36,z,50,1.32);
    g.pipe([x-.54,12,z],[x+.54,12,z],1.53,ink);
    g.hoop(x+.58,12,z,2.64,.24,gold);
    r.box(x,-.5,z-side*1.4,.12,1,.12,gold);
    back.box(x,-.5,z+side*1.4,.12,1,.12,gold);
    w.box(x,0,z+side*1.4,2.82,5,1.4,red);
    for(let j=-2;j<=2;j++)w.box(x,j,z+side*1.4,2.9,.12,1.52,ink);
  }
  for(const s of [-1,1]){
    const g=s<0?cap:f;
    g.box(0,14,s*9,55,1.16,4,iron);
    g.box(0,15,s*9,54,1.23,2.4,sand);
    load.box(0,-.8,7.48*s,54,1.7,.45,red);
    rail(load,0,0,7.43*s,53);
  }
  load.box(0,-2.14,0,54,.68,15.8,ink);
  load.rounded(0,-.93,0,48,1.7,11,sea);
  load.rounded(0,0,0,47,.23,11,sand);
  load.box(-17,1.42,0,6,2.8,6,red);
  load.box(-17,2,0,6.2,1.1,6.14,glass);
  load.box(-17,3,0,7,.28,7,sand);
  const gaugeLift=consoleDesk(load,8,.12,2,['КЛЕТЬ','ГРУЗ','ХОД']);
  f.finish();load.finish();w.finish();r.finish();back.finish();
  rows.nieder=station(n,cap.finish(),[[0,-9,0],[43,15,-74]],[[0,-10,0],[10,-5,-65]],[pan,[0,1.3,0],[8,1.76,3.1]]);
  const bridge=node(n,'Cableway'),b=kit(bridge,'Пилоны');
  for(const z of [-18,27]){
    girder(b,0,-.4,z,30,1.42);
    b.box(0,30,z,4,1,4,red);
  }
  for(const x of [-.9,.9])b.pipe([x,29,-18],[x,29,27],.11,ink);
  b.finish();
  const trolley=node(bridge,'Тележка',0,29,0),t=kit(trolley,'Лебёдка'),lid=kit(trolley,'Кабина');
  t.box(0,-.34,0,5,.53,4,red);engine(t,-.6,0,-.9,3);
  t.box(0,-3.36,0,4,.26,3.4,iron);const gaugeCrane=consoleDesk(t,0,-3.2,-.68,['ПУТЬ','ТРОС','ГРУЗ']);
  for(const x of [-1.88,1.88])for(const z of [-1.46,1.46])t.box(x,-1.93,z,.17,3,.17,ink);
  lid.box(0,-2.54,1.5,4,1.6,.2,sea);lid.box(0,1.95,0,5,.26,4,sand);
  t.finish();
  const suspension=node(trolley,'Захват',0,-3.3,0),v=kit(suspension,'Стропы');
  for(const x of [-1,1])v.box(x,-.5,0,.09,1,.09,ink);
  v.finish();
  const crate=node(n,'Комплект'),a=kit(crate,'Шасси');
  a.box(0,1,0,6,2,3,rust);for(let i=-2;i<=2;i++)a.box(i,1,0,.16,2.16,3.14,gold);a.finish();
  rows.cable=station(trolley,lid.finish(),[[0,-9,0],[30,11,28]],[[0,-1,0],[6,2,5]],[trolley,[0,-3,-9],[0,-1.42,.97]]);
  return s=>{
    const y=s.height-36;
    pan.position.y=y;weight.position.y=-30-y;
    ropes.scaling.y=12-y;returning.scaling.y=42+y-2.5;
    const h=12*(ease(s.crane/2)-ease((s.crane-7)/2)+ease((s.crane-9)/2)-ease((s.crane-16)/2));
    trolley.position.z=25*(ease((s.crane-2)/5)-ease((s.crane-11)/5));
    gaugeLift(s.height/36,s.cargo?.73:0,s.stopped.has('nieder')?0:.53);
    gaugeCrane(trolley.position.z/25,h/12,s.hook?.75:0);
    suspension.scaling.y=23.6-h;
    crate.setEnabled(s.cargo||s.hook);
    crate.position.set(0,.12+(s.hook?h:y),s.hook?trolley.position.z:0);
  };
}
export function eastWorks(root,rows){
  deck(root);
  const people=[['mechanic',-34,4.21,9.7,28],['porter',-49,.09,36.73,15],['dispatch',-58,.07,17.28,62]].map(([job,x,y,z,length],i)=>{
    const crew=buildGroundCrew(root,'Восточный мол · '+job,i,job);
    crew.root.position.set(x,y,z);
    return {crew,x,length};
  });
  return [works(root,rows),lift(root,rows),s=>{
    const B=BABYLON,eye=root.getScene().activeCamera?.position;
    for(const {crew,x,length} of people){
      const p=crew.root,t=s.time%(2*length+8),back=t>=length+4,d=Math.min(length,t%(length+4));
      p.position.x=x+(back?length-d:d);
      const near=!!eye&&B.Vector3.DistanceSquared(eye,p.computeWorldMatrix(true).getTranslation())<55*55;
      if(p.isEnabled()!==near)p.setEnabled(near);
      if(!near)continue;
      p.rotation.y=back?-Math.PI/2:Math.PI/2;
      poseGroundCrew(crew,s.time,Number(d<length),d===length,{travel:d});
    }
  }];
}
