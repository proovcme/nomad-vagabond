import {kit,node,sign,engine,sand,sea,iron,ink,gold,rust,red} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {instruments} from './stock.js';

const black='#1e2224',birch='#e7b578',copper='#c56330',blue='#14425a';
function pneurail(root,k){
  const wheels=[];
  for(const s of [-1,1]){
    k.box(s*4.55,.61,0,3.54,.21,1.43,ink);
    for(const z of [-1,1]){
      k.box(s*4.55,.79,z*.91,3.31,.11,.21,rust);
      for(let j=0;j<4;j++)k.box(s*4.55,.77+j*.037,z*1.14,2.1-.24*j,.029,.08,iron);
    }
    for(let i=-1;i<=1;i++){
      const x=s*4.55+i*.99;
      const hub=node(root,'Pneurail',x,.413,0),wheel=kit(hub,'Покрышки и направляющие диски');
      wheel.pipe([0,0,-1.23],[0,0,1.23],.065,iron);
      for(const z of [-1,1]){
        wheel.pipe([0,0,z*.773],[0,0,z*.85],.452,iron);
        wheel.pipe([0,0,z*.87],[0,0,z*1.12],.41,black);
        wheel.hoop(0,0,z*1.114,.647,.154,black,'z');
        wheel.pipe([0,0,z*1.104],[0,0,z*1.174],.249,sand);
        wheel.hoop(0,0,z*1.18,.419,.038,rust,'z');
        wheel.pipe([0,0,z*1.17],[0,0,z*1.235],.122,red);
        for(let l=0;l<6;l++){
          const a=Math.PI*l/3;
          wheel.oval(.17*Math.cos(a),.17*Math.sin(a),z*1.179,.053,.053,.036,ink);
        }
      }
      wheel.finish();wheels.push(hub);
    }
  }
  k.pipe([-4.58,.53,0],[4.58,.53,0],.089,iron);
  for(const z of [-1,1])k.pipe([-2.36,.63,.88*z],[2.43,.63,.88*z],.196,red);
  return x=>{for(const w of wheels)w.rotation.z=-x/.413};
}
function magnets(root,k,skin){
  const lamps=kit(root,'Лампы цепи возбуждения');
  for(const s of [-1,1]){
    for(const z of [-1,1]){
      const x=4.23*s;
      k.bar([x-s,3.32,z*.91],[x,4.52,z*.56],.13,iron);
      k.bar([x+s,3.32,z*.91],[x,4.52,z*.56],.13,iron);
      k.box(x,4.53,z*.55,3.36,.19,.56,blue);
      for(let j=-1;j<=1;j++){
        const a=x+j*1.09;
        k.box(a,4.94,z*.55,.6,.77,.37,ink);
        for(let l=0;l<7;l++)k.rounded(a,4.681+l*.086,z*.55,.92,.076,.615,l%2?copper:'#f3a450');
        k.pipe([a,4.53,z*.74],[a,4.53,z*.96],.089,ink);
        lamps.pipe([a,4.53,z*.96],[a,4.53,z*1.003],.065,sand);
        for(const t of [-1,1]){
          k.pipe([a+t*.41,4.61,z*.786],[a+t*.41,5.25,z*.786],.019,iron);
          k.oval(a+t*.41,5.255,z*.79,.09,.08,.095,gold);
        }
        k.box(a,5.31,z*.55,.91,.12,.58,iron);
        k.pipe([a,4.46,z*.76],[a,3.59,z*.76],.041,gold);
      }
      // Spring catch goes round the outer edge, resting on the lower flange.
      for(const i of [-1,1]){
        const a=x+1.23*i;
        k.box(a,5.12,z*1.16,.145,1.23,.14,iron);
        k.pipe([a,5.723,z*1.22],[a,5.723,z*.69],.048,gold);
        k.pipe([a,5.723,z*.92],[a,5.723,z*.69],.159,black);
      }
      (z===1?skin:k).rounded(x,4.848,z*.966,3.54,.93,.107,sea);
      (z===1?skin:k).box(x,4.98,z*1.023,3.52,.066,.034,gold);
      k.bar([0,3.58,z*.54],[x,4.47,z*.5],.083,iron);
    }
    k.pipe([0,3.74,.35*s],[3.23*s,4.4,.35*s],.042,copper);
  }
  const winding=lamps.finish();
  winding.material=winding.material.clone('Индикация подвески');
  return (_,d)=>winding.material.emissiveColor.set(d.current*.007,d.current*.074,0);
}

export function trialCar(parent,mag){
  const name=mag?'KEMPER   •   34':'MICHELINE   •   12';
  const root=node(parent,name),cover=node(root,'Съёмная секция');
  const paint=mag?blue:'#b6291c',cream=mag?'#afd4cd':'#fff0c8';
  const k=kit(root,'Шпангоуты и фартук'),skin=kit(cover,'Эмаль'),salon=kit(root,'Почтовый салон','timber');
  const animate=mag?magnets(root,k,skin):pneurail(root,k);
  k.rounded(0,.964,0,14.04,.23,2.78,ink);
  k.rounded(0,1.085,0,13.87,.095,2.71,birch);
  if(mag){
    k.rounded(0,.73,0,13.86,.48,2.51,sea);
    k.rounded(0,.46,0,12.41,.2,1.84,blue);
  }
  const doors=[];
  for(const s of [-1,1]){
    const wall=s>0?skin:k;
    for(const [x,w] of [[-1.6,8.8],[5,1.96]]){
      wall.box(x,1.55,1.364*s,w,.93,.097,paint);
      for(const [y,h,tone] of [[1.24,.058,cream],[1.84,.054,gold],[2.035,.166,cream],[3.15,.22,cream]])
        wall.box(x,y,1.368*s,w,h,.115,tone);
    }
    for(const x of [-5.98,-4.88,-3.78,-2.68,-1.58,-.48,.62,1.72,2.8,4,5.99]){
      wall.box(x,2.58,s*1.366,.102,1.05,.11,cream);
      if(x!==2.8&&x!==5.99)wall.box(x+(x===4?.99:.55),2.92,s*1.368,x===4?1.98:1.074,.042,.076,iron);
    }
    const door=node(s>0?cover:root,'Тамбур',3.4,0,s*1.416),f=kit(door,'Дверь багажного отделения');
    f.box(0,1.626,0,1.18,1.05,.116,sea);
    for(const i of [-1,1])f.box(i*.536,2.59,0,.107,1.02,.107,cream);
    f.box(0,3.15,0,1.19,.224,.117,cream);f.box(-.34,1.89,.081*s,.22,.036,.087,gold);
    f.finish();doors.push(door);
    for(let j=0;j<10;j++){
      const end=(l,y)=>[s*(6+(mag?1.11:1.21)*Math.sin(l*Math.PI/10)),y,1.35*Math.cos(l*Math.PI/10)];
      for(let l=0;l<6;l++)k.bar(end(j,1.119+.151*l),end(j+1,1.119+.151*l),.087,paint);
      for(const y of [2.043,3.16])k.bar(end(j,y),end(j+1,y),.11,cream);
      if([0,3,7].includes(j))k.bar(end(j,2.07),end(j,3.19),.05,iron);
    }
    for(const z of [-1,1]){
      k.pipe([6.7*s,1.58,.811*z],[7.09*s,1.58,.811*z],.184,ink);
      k.pipe([7.09*s,1.58,.811*z],[7.135*s,1.58,.811*z],.147,'#fff3aa');
      k.bar([7.01*s,2.12,.64*z],[7.14*s,2.53,.39*z],.013,black);
    }
    for(let i=-3;i<=3;i++)k.box((mag?7.177:7.288)*s,1.57+i*.089,0,.044,.032,.8-.034*Math.abs(i),gold);
    skin.pipe([s*4.92,3.64,-.25],[s*5.47,3.64,-.25],.088,gold);
    for(let j=0;j<4;j++){
      const x=-1.85+1.1*j;
      salon.rounded(x,1.53,.89*s,.9,.16,.87,mag?rust:sea);
      salon.box(x-.38,1.941,.89*s,.118,.98,.92,mag?rust:sea);
      salon.box(x-.37,2.35,.89*s,.127,.144,.58,cream);
      k.box(x,1.32,s*.89,.48,.41,.58,iron);
      k.pipe([x-.38,1.88,s*.43],[x+.25,1.88,s*.43],.032,gold);
    }
    salon.box(-.19,3.02,s*1.056,4.58,.075,.53,rust);
    k.pipe([-2.51,3.03,s*.78],[2.09,3.03,s*.78],.029,gold);
  }
  skin.rounded(0,3.27,0,14.04,.23,2.84,cream);
  skin.rounded(0,3.44,0,13.61,.21,2.53,mag?blue:iron);
  for(let i=-3;i<=3;i++)skin.oval(i*1.29,3.58,0,.41,.18,.51,sand);
  for(const x of [-4,-2,0,2,4])k.oval(x,3.18,0,.39,.18,.42,'#fff1c1');
  const bay=node(root,'Силовое отделение',-3.71,1.17,0),motor=kit(bay,'Силовая установка');
  if(mag){
    for(let i=-2;i<=2;i++){
      const x=i*.42;
      motor.box(x,.65,0,.34,1.3,1.65,iron);
      for(let j=0;j<6;j++)motor.pipe([x,.32+.148*j,.88],[x,.32+.148*j,1.07],.063,j%2?copper:gold);
      motor.bar([x,1.23,.41],[x,2.19,.41],.041,copper);
    }
  }else{
    bay.scaling.setAll(.85);engine(motor,0,0,0,2.57);
    for(let j=-4;j<=4;j++)motor.box(j*.24,1.97,-1.51,.121,.94,.18,iron);
  }
  motor.finish();skin.finish();salon.finish();k.finish();
  sign(cover,name,-1.43,1.564,1.443,3.11,.439);
  const gauges=[1,-1].map(s=>instruments(root,6.21*s,1.15,0,s,
    ['ХОД',mag?'ЗАЗОР':'ШИНЫ',mag?'ТОК':'БАК'],['×10 км/ч',mag?'×3 мм':'бар',mag?'×10 А':'×5 л']));
  const B=BABYLON,light=new B.HemisphericLight('Осмотр · '+name,new B.Vector3(0,1,1),root.getScene());
  light.parent=root;light.groundColor=new B.Color3(.51,.42,.34);
  light.diffuse=new B.Color3(1,.86,.66);light.intensity=1.06;light.setEnabled(false);
  const post=node(root,'Заказная почта',2.52,1.17,-.91),bag=kit(post,'Мешки','timber');
  for(const j of [-1,1]){
    bag.oval(.17*j,.411,.28*j,.51,.881,.46,birch);
    bag.pipe([.17*j,.73,.28*j],[.17*j,.9,.28*j],.11,rust);
    bag.box(.17*j,.55,.28*j+.214,.25,.16,.036,cream);
  }
  bag.finish();
  const people=node(root,'Пассажиры'),riders=[];
  for(const [j,z] of [[0,1],[1,-1],[3,1]]){
    const rider=buildGroundCrew(people,'Пассажир',j,'traveller',{seated:true});
    rider.root.position.set(-1.85+j*1.1,.88,z*.89);rider.root.rotation.y=Math.PI/2;riders.push(rider);
  }
  light.includedOnlyMeshes=root.getChildMeshes();
  return {root,update(d,t,cut,near){
    if(light.isEnabled(false)!==cut)light.setEnabled(cut);
    cover.setEnabled(!cut);post.setEnabled(d.bags>0);people.setEnabled(near);
    if(!near)return;
    for(const a of riders)poseGroundCrew(a,t,0,false);
    for(const leaf of doors)leaf.position.x=3.4+.98*d.doors;
    animate(d.x,d);
    for(const read of gauges)read(d.speed*.036,d.mag?d.gap/30:d.pressure/10,d.mag?d.current/100:d.fuel/50,d.braking?'brake':d.mode);
  }};
}
