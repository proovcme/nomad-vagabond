import {kit,node,sign,loft,rail,engine,consoleDesk,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';
import {batch} from './architecture.js';
const tau=2*Math.PI,steel='#9faeaa',wood='#cb8646',dark='#482f24';
const circle=(n,fn)=>{for(let i=0;i<n;i++)fn(Math.cos(i*tau/n),Math.sin(i*tau/n),i*tau/n)};
// Same six sections as the cruiser's lift propellers. Continue the brass shoe
// around the nose and close both ends. The laminations follow the twist.
export function blade(f,x,y,z,angle=0,R=16){
  const sections=[[.08,.055,0,.46],[.22,.092,.01,.36],[.46,.125,.04,.25],[.72,.115,.085,.19],[.9,.079,.114,.14],[.93,.07,.12,.13],[.99,.031,.13,.1],[1,.002,.13,.1]];
  function point([r,c,s,p],a){
    const u=r*R,v=(s+Math.cos(a)*c)*R;
    return [x+Math.cos(angle)*u-Math.sin(angle)*v,y+(p*Math.cos(a)+.22*Math.sin(a))*c*R,z+Math.sin(angle)*u+Math.cos(angle)*v];
  }
  const rings=sections.map(row=>Array.from({length:24},(_,j)=>point(row,j*tau/24)));
  for(let i=0;i<rings.length-1;i++)loft(f,rings.slice(i,i+2).reverse(),i>=4?gold:i===0?rust:wood);
  for(const a of [.22,.52,.78,1.08,1.42,1.83,2.14,2.49,2.81,3.14,4.7]){
    for(let i=1;i<4;i++)f.pipe(point(sections[i],a),point(sections[i+1],a),a===.22?.052:.018,a===.22?gold:dark);
  }
  const axis=d=>[x+Math.cos(angle)*d,y,z+Math.sin(angle)*d];
  f.pipe(axis(.062*R),axis(.165*R),.059*R,iron);
  for(const a of [.09,.135,.16])f.pipe(axis(a*R),axis((a+.009)*R),.065*R,a===.135?red:gold);
}
function gear(f,x,y,z,r,n,tone){
  f.hoop(x,y,z,2*r-.16,.29,tone,'y');
  f.pipe([x,y-.27,z],[x,y+.27,z],r*.25,iron);
  circle(6,(a,b)=>f.bar([x,y,z],[x+a*r,y,z+b*r],.11,tone));
  circle(n,(a,b,t)=>f.box(x+r*a,y,z+r*b,.25,.36,r*2.7/n,tone,-t));
}
function hub(f,x,y,z,r){
  f.pipe([x,y-.67,z],[x,y+.61,z],r*.68,sea);
  for(const s of [-1,1]){
    f.pipe([x,y+.53*s,z],[x,y+.65*s,z],r,iron);
    f.hoop(x,y+.64*s,z,1.86*r,.064,gold,'y');
  }
  circle(16,(a,b)=>f.pipe([x+a*r*.83,y-.73,z+b*r*.83],[x+a*r*.83,y+.73,z+b*r*.83],.092,steel));
  f.pipe([x,y+.64,z],[x,y+.82,z],r*.69,gold);
  f.pipe([x,y+.82,z],[x,y+.84,z],r*.55,ink);
}
export function stand(root,shell,actions){
  const f=kit(root,'Кольцевая эстакада Ø40'),c=kit(shell,'Кожух редуктора и броневой пост');
  for(const r of [18.9,20]){
    for(const h of [.72,4.35])f.hoop(67,h,0,2*r,.46,sea,'y');
    f.hoop(67,4.62,0,2*r,.14,gold,'y');
  }
  circle(48,(a,b,t)=>{
    const x=67+20*a,z=20*b;
    if(a<-.95)return;
    f.box(x,2.36,z,.54,4.72,.29,iron,-t);
    f.bar([x,.72,z],[67+20*Math.cos(t+tau/48),4.35,20*Math.sin(t+tau/48)],.13,ink);
    f.box(x,4.73,z,.68,.24,.68,red);
    f.bar([x,4.35,z],[67+18.9*a,4.35,18.9*b],.23,iron);
  });
  circle(8,(_cos,_sin,t)=>{
    t+=Math.PI/8;const a=Math.cos(t),b=Math.sin(t);
    f.bar([67+18.9*a,4.31,18.9*b],[67+4*a,.4,4*b],.35,iron);
    const casing=a+b>.15?c:f;
    casing.box(67+3.3*a,2.72,3.3*b,1.33,5.46,1.3,ink,-t);
    casing.bar([67+6*a,.22,6*b],[67+3.3*a,4.8,3.3*b],.24,sea);
  });
  for(const s of [-1,1]){
    engine(f,67,0,6*s,7);
    f.pipe([67,1,6*s],[67,1,0],.35,rust);
    for(const x of [65,69])f.pipe([x,1.1,6*s],[x,1.1,0],.13,gold);
  }
  f.pipe([67,0,0],[67,7,0],.75,steel);
  for(const y of [.35,4.9,5.45])f.pipe([67,y,0],[67,y+.36,0],3.16,iron);
  c.pipe([67,.64,0],[67,4.85,0],3.14,sea);
  for(let y=1;y<5;y+=.68)c.hoop(67,y,0,6.35,.17,iron,'y');
  f.hoop(67,5.95,0,4,.51,gold,'y');
  const wheel=node(root,'Зубчатая передача',67,0,0),gears=kit(wheel,'Коронные колёса');
  for(const y of [1.32,2.54,3.93])gear(gears,0,y,0,y===2.54?1.35:2.52,40,gold);
  gears.finish();
  const pinion=node(root,'Ведущая шестерня',69.41,0,1.98),teeth=kit(pinion,'Быстроходный вал');
  teeth.pipe([0,.44,0],[0,4.87,0],.17,steel);
  for(const y of [1.32,3.93])gear(teeth,0,y,0,.61,10,red);
  teeth.finish();
  for(const y of [.93,2.1,3.18,4.53])for(let i=0;i<7;i++){
    const a=2.6+i*.39;
    f.pipe([67+2.95*Math.cos(a),y,2.95*Math.sin(a)],[67+2.95*Math.cos(a),y+.21,2.95*Math.sin(a)],.13,steel);
  }
  const rotor=node(root,'Винт на испытании',67,7.36,0),p=kit(rotor,'Наборные лопасти','timber');
  for(let j=0;j<4;j++)blade(p,0,0,0,j*Math.PI/2);
  hub(p,0,0,0,1.86);p.oval(0,.66,0,2.48,1.66,2.48,red);
  p.finish().material.backFaceCulling=false;
  f.box(41,0,0,10,.08,9.76,ink);
  for(const s of [-1,1]){
    f.box(41,2.32,4.88*s,10,4.64,.26,sea);
    for(const y of [.22,1.24,4.41])f.box(41,y,4.88*s,10.12,.18,.48,iron);
    for(let x=36;x<46;x+=1.25)f.box(x,2.38,4.88*s,.17,4.76,.46,ink);
    engine(f,41,.03,3.78*s);
  }
  f.box(45.9,.56,0,.28,1.12,10,sea);
  for(const y of [1.13,3.99])f.box(45.9,y,0,.48,.16,10,ink);
  for(let i=-3;i<=2;i++)f.box(45.9,2.48,i*1.95+.975,.18,2.9,.12,iron);
  c.box(41,4.74,0,10.34,.38,10.4,ink);
  f.finish();c.finish();
  const beacon=node(root,'Сигналы ограждения'),lights=batch(beacon,'Предупреждение','fire');
  circle(12,(a,b)=>lights.oval(67+20*a,5,20*b,.39,.61,.39,red));
  lights.finish();
  const stream=node(root,'Ленты потока',67,0,0),cloth=kit(stream,'Ветровые ленты');
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    cloth.cloth([Math.cos(a)*18.8,5,Math.sin(a)*18.8],[Math.cos(a+.2)*18.8,5,Math.sin(a+.2)*18.8],.31,i%2?red:sand);
  }
  cloth.finish();
  actions.push(s=>{
    pinion.rotation.y=s.turn*4;wheel.rotation.y=-s.turn;rotor.rotation.y=-s.turn+.42;
    rotor.scaling.setAll(s.size/32);
    beacon.setEnabled(s.phase>=4&&s.phase<=6&&s.time%1<.52);
    stream.rotation.y=-s.turn*.15;
    stream.position.y=s.rpm*.013;

  });
}
function bench(f,x,z){
  f.box(x,1,z,3.7,.15,1.26,rust);
  for(const a of [-1.57,1.57])for(const b of [-.47,.47])f.box(x+a,.52,z+b,.11,1,.11,iron);
  f.box(x,1.87,z-.57,3.7,1.62,.11,sea);
  for(let i=0;i<9;i++){
    const u=x-1.42+i*.36;
    f.hoop(u,2.38,z-.48,.16,.036,steel,'z');
    f.box(u,2.04,z-.48,.073,.6,.05,steel);
    f.box(u,1.74,z-.48,.115,.21,.08,i%2?red:ink);
  }
  f.box(x+.54,1.11,z,.82,.018,.54,sand,.27);
  f.pipe([x-.61,1.09,z],[x-.61,1.31,z],.085,sand);
  f.hoop(x-.514,1.2,z,.135,.024,sand,'z');
}
export function machines(root,shell,actions){
  const f=kit(root,'Оснастка'),c=kit(shell,'Кожухи станков'),w=kit(root,'Шпон и брус','timber');
  for(let j=0;j<4;j++){
    const z=-14+j*3;
    for(let k=0;k<8;k++){
      const y=.38+k*.54;
      for(let d=-1;d<=1;d++)w.box(-63,y,z+d*.68,9.72,.38,.63,(k+d)%2?wood:'#e2a35e');
      for(const x of [-67,-63,-59])f.box(x,y+.26,z,.17,.14,2.42,dark);
    }
    for(const x of [-68,-58])f.box(x,2.68,z,.26,5.36,.3,iron);
  }
  c.box(-63,5.1,-10,11,.35,13,sea);
  c.box(-63,2.5,-3.6,11,5,.3,sea);
  for(let j=0;j<14;j++)c.box(-63,1.1+j*.21,-3.37,9.12,.09,.16,iron);
  sign(shell,'СУШИЛЬНЯ   03',-63,4.43,-3.4,5.6,.81);
  for(const z of [-14,-12,-8,-6])f.box(-48,.8,z,15,1.28,.3,ink);
  for(let i=0;i<12;i++){
    const x=-55+i*1.27;
    f.pipe([x,1.34,-13],[x,1.34,-6.8],.24,steel);
    for(const z of [-13,-7])f.box(x,1,z,.58,1.9,.4,sea);
    f.box(x,1.8,-7.12,.61,.23,.55,gold);
  }
  blade(w,-56.45,2.28,-10.84);
  const head=node(root,'Копировальный фрезер',-51,0,-10),b=kit(head,'Траверса');
  for(const z of [-4,4]){
    b.box(0,2.3,z,.7,4.3,.52,sea);
    for(let j=0;j<8;j++)b.box(0,1.1+j*.38,z+.29,.57,.062,.1,gold);
  }
  b.box(0,4.4,0,.84,.69,8.52,iron);
  b.pipe([0,2.61,0],[0,5.71,0],.36,sea);
  b.pipe([0,2.4,0],[0,3.46,0],.18,steel);
  for(let i=0;i<8;i++)b.hoop(0,4.67+i*.11,0,.81,.065,ink,'y');
  b.finish();
  sign(root,'КОПИР   •   16 м',-48,1,-5.93,4.2,.72);
  for(let j=0;j<4;j++)for(let k=0;k<5;k++)w.box(-64,.37+j*.54,4+k*.77,10.18,.49,.73,j%2?wood:rust);
  bench(f,-45,5.8);
  engine(f,-45,.14,7.9);
  // Cupola, bustle pipe, lined transfer ladle and horizontal feed.
  const hot=batch(root,'Горн','fire');
  for(const x of [-30,-25]){
    f.pipe([x,.13,-13],[x,7.9,-13],2.08,ink);
    for(let j=0;j<8;j++)f.hoop(x,.61+j*.97,-13,4.26,.24,j%2?rust:iron,'y');
    for(let j=-2;j<=2;j++)f.pipe([x+j*.57,.38,-10.86],[x+j*.57,6.94,-10.86],.12,iron);
    f.box(x,2.49,-10.59,2.63,2.69,.32,red);
    hot.box(x,2.4,-10.36,2.11,1.99,.28,gold);
    f.pipe([x,7.2,-13],[x,7.2,-20],1.29,rust);
    for(let j=0;j<7;j++)f.box(x,1.59+j*.27,-10.16,2.15,.095,.11,ink);
    f.pipe([x,.18,-7],[x,1.96,-7],1.49,iron);
    hot.pipe([x,1.96,-7],[x,2,-7],1.34,red);
    f.hoop(x,2.05,-7,2.99,.17,ink,'y');
    f.hoop(x,2.51,-7,3.43,.14,iron,'z');
    f.box(x,1.53,-9.41,1.1,.29,2.48,iron);
    hot.box(x,1.71,-9.41,.63,.1,2.41,gold);
  }
  hot.finish();
  const lathe=node(root,'Планшайба',-13,1.23,-11),turn=kit(lathe,'Карусель');
  gear(turn,0,0,0,4.93,58,iron);
  turn.pipe([0,.27,0],[0,.54,0],5.02,sea);
  circle(12,(a,b,t)=>turn.box(a*3.91,.73,b*3.91,2,.41,.3,gold,-t));
  hub(turn,0,1.49,0,3.2);turn.finish();
  f.pipe([-13,.12,-11],[-13,.9,-11],5.31,ink);
  for(const x of [-19,-7]){
    f.box(x,3.13,-11,1.09,6.12,2,sea);
    for(const d of [-.33,.33])f.pipe([x+d,1,-9.91],[x+d,5.94,-9.91],.127,steel);
    f.hoop(x,2.37,-9.72,1.03,.12,red,'z');
  }
  f.box(-13,5.52,-11,13,1.14,2.18,sea);
  f.box(-13,5.63,-9.87,12.7,.3,.2,steel);
  f.box(-11,4.99,-9.81,1.52,2.32,.82,red);
  f.pipe([-11,2.97,-9.81],[-11,4.59,-9.81],.21,steel);
  sign(root,'КАРУСЕЛЬ  № 2',-15,5.49,-9.69,4.57,.82);
  for(const x of [-29,-25,-10,-6,28,32])hub(f,x,.97,6,1.53);
  // Walking beam scale reads the actual residual moment. The rider runs
  // on the top rail while the dial deflects around zero.
  const beam=node(root,'Весы',18,4.35,-12),arm=kit(beam,'Коромысло','timber');
  for(const x of [10,26])for(const z of [-14.45,-9.45])f.bar([x,.13,z],[18,4.39,z],.26,sea);
  f.pipe([18,4.35,-15],[18,4.35,-9],.48,steel);
  for(const z of [-2.4,2.4]){
    arm.box(0,0,z,19.7,.48,.37,gold);
    for(let j=0;j<=32;j++)arm.box(-8+j*.5,0,z+.19,.058,j%4?.16:.38,.036,ink);
  }
  for(const x of [-8,-5,0,5,8])arm.box(x,.24,0,.42,.3,5.5,iron);
  blade(arm,-8.7,1.27,-1);arm.finish().material.backFaceCulling=false;
  const weight=node(beam,'Груз',0,.35,2.42),load=kit(weight,'Передвижная гиря');
  load.box(0,0,0,1,1.46,1.2,red);load.box(0,0,.63,.074,1.4,.05,sand);load.finish();
  f.hoop(18,3.7,-8.3,3.38,.29,gold,'z');
  f.pipe([18,3.7,-8.52],[18,3.7,-8.3],1.68,sand);
  for(let i=-6;i<=6;i++){
    const a=i*.19;
    f.bar([18+1.23*Math.sin(a),3.7+1.23*Math.cos(a),-8.25],[18+1.54*Math.sin(a),3.7+1.54*Math.cos(a),-8.25],.045,i===0?red:ink);
  }
  const dial=node(root,'Указатель',18,3.7,-8.19),needle=kit(dial,'Стрелка весов');
  needle.box(0,.6,0,.082,1.54,.064,red);needle.finish();
  bench(f,6,5.2);
  sign(root,'ОТК    •    ВЕСЫ',18,1.73,-8,3.86,.71);
  for(const x of [-52,-20,4,22]){
    const ctrl=node(root,'Пост мастера',x,.04,-3.42),console=kit(ctrl,'Щиток');
    const read=consoleDesk(console,0,0,0,['СЕТЬ','ТОК','ВАЛ']);console.finish();
    actions.push(s=>read(s.running?.78:0,s.running?.35+.14*Math.sin(s.time):0,s.rpm/90));
  }
  f.finish();c.finish();w.finish().material.backFaceCulling=false;
  actions.push(s=>{
    head.position.x=-48+5.73*Math.sin(s.drive*.54);lathe.rotation.y=s.drive*.62;
    beam.rotation.z=-s.error*.034;weight.position.x=s.trim*2;dial.rotation.z=-s.error*.19;
  });
}
