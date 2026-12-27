import {kit,node,rail,sign,girder,engine,hull,consoleDesk,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {clamp,smooth} from './dispatch.js';

export const fortNames=['Бастион «Порфир»','Дьеп · «Вахта»','Дандженесс · «Иголка»','Редут «Шмель»','Аэростат «Аргус»','Форт «Кессон»'];
export const fortPlaces=['Барфлёр','Дьеп','Дандженесс','Западный дозор · Ла-Аг','Восточный дозор · Булонь','Западная долина'];
const labels=['PORPHYRE','LA VEILLE','NEEDLE','BOURDON','ARGUS','CAISSON'];

function mount(root,x,y,z,n){
  const ring=node(root,'Броневой купол',x,y,z),k=kit(ring,'Орудийная площадка');
  k.pipe([0,0,0],[0,.51,0],3.05,ink);k.hoop(0,.52,0,5.83,.19,gold,'y');
  k.oval(0,.86,0,5.43,2.44,5.37,sea);
  k.pipe([0,.66,0],[0,1.14,0],2.73,iron);
  for(const s of [-1,1]){
    k.pipe([1.66,1.31,s*.56],[7.219,1.778,s*.56],.19,ink);
    k.pipe([1.64,1.31,s*.56],[4.12,1.515,s*.56],.292,iron);
    k.bore([7.21,1.777,s*.56],[7.72,1.819,s*.56],.251,ink);
  }
  for(let j=0;j<20;j++){
    const a=j*Math.PI/10;
    k.box(Math.cos(a)*2.86,.58,Math.sin(a)*2.86,.1,.09,.11,sand);
  }
  k.oval(-.74,2.06,0,1.3,.27,1.3,ink);
  for(const z of [-1,1])k.pipe([-.75,2,.48*z],[-.75,2.34,.48*z],.045,gold);
  k.finish();ring.rotation.y=n;
}
function envelope(k,z){
  const curve=[[-34,.1],[-32,2.6],[-26,4.87],[-18,5.81],[-5,6.12],[13,5.68],[24,4.29],[31,2.19],[37,.21]];
  hull(k,curve.map(([x,r])=>[x,14,r,r]),'#c9bf9f');
  for(const [x,r] of curve.slice(1,-1))k.hoop(x,14,0,r*2,.115,iron);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const at=([x,r])=>[x,14+r*Math.cos(a),r*Math.sin(a)];
    for(let j=1;j<curve.length;j++)k.bar(at(curve[j-1]),at(curve[j]),.041,iron);
  }
  for(const d of [-1,1]){
    k.box(27,14+d*4.11,0,8.23,4.88,.18,red);
    k.box(27,14,4.19*d,8,.16,4.87,sea);
    for(const x of [-14,0,14])k.pipe([x,8.6,0],[x+d*4,0,-.35*z],.085,ink);
  }
  k.finish();
}
function commandPost(root,i){
  const panel=node(root,'Пост связи'),cover=node(root,'Броня и перекрытие');
  const f=kit(panel,'Связь, дизель и кубрик'),k=kit(cover,'Крыша и наружная стена');
  const paint=i===2?sand:i===0?'#ab7753':sea;
  f.box(0,.09,0,16.3,.19,7.16,ink);
  for(const s of [-1,1]){
    const wall=s>0?k:f;
    if(s<0)wall.box(0,.73,-3.43,16.4,1.29,.21,paint);
    else{
      wall.box(-3.1,.73,3.43,10.2,1.29,.21,paint);
      wall.box(5.6,.73,3.43,5.2,1.29,.21,paint);
      wall.box(2.5,2.64,3.43,1,.28,.21,iron);
      wall.box(3,1.39,3.94,.09,2.22,1,sea);
      wall.hoop(2.93,1.84,3.93,.48,.054,gold);
    }
    wall.box(0,3.04,s*3.43,16.4,.51,.23,iron);
    for(let x=-8;x<=8;x++)wall.box(x,2.06,3.43*s,.086,1.48,.142,sand);
    f.box(8.13*s,1.73,0,.24,3.17,6.97,paint);
    for(let j=0;j<4;j++)f.box(8.27*s,1.41,.7*j-1.11,.07,.87,.41,ink);
    f.box(3.41*s,1.71,-1.45,.12,3,3.77,iron);
    f.box(3.41*s,1.71,2.98,.12,3,.78,iron);
    f.box(3.41*s,2.92,1.52,.11,.73,2.32,iron);
  }
  k.box(0,3.41,0,17,.47,7.84,ink);k.box(0,3.73,0,16.51,.245,7.28,paint);
  for(let x=-7;x<=7;x+=2)k.box(x,3.96,0,.124,.21,7.09,iron);
  engine(f,-5.66,.19,-.45,3.54);
  for(let j=0;j<3;j++){
    f.pipe([-7.31,.53+j*.36,2.33],[-4.2,.53+j*.36,2.33],.09,j===1?red:gold);
    f.hoop(-5.11,.53+j*.36,2.48,.29,.037,red,'z');
  }
  for(const z of [-2.32,.56]){
    for(const y of [.64,1.69]){
      f.box(6.26,y,z,2.73,.14,1.04,rust);f.rounded(6.26,y+.16,z,2.7,.21,1.02,'#d7c299');
      f.box(7.21,y+.34,z,.57,.17,.94,sand);
      for(const x of [4.93,7.57])f.box(x,y+.34,z,.069,1.19,.079,iron);
    }
  }
  f.box(1.46,1.24,-3,1.4,2.08,.54,rust);
  for(let j=0;j<8;j++){
    f.box(1.45,.46+j*.217,-2.692,1.23,.183,.081,ink);
    for(let l=0;l<5;l++)f.oval(.94+.26*l,.46+j*.217,-2.621,.061,.071,.061,j%3?gold:red);
  }
  // The wireless rack, bunk ladders and the crew's folding chart table.
  for(const x of [-2.96,2.97]){
    f.pipe([x,.32,-1.03],[x,3.16,-1.03],.083,iron);
    f.hoop(x,1.42,-.91,.37,.036,red,'z');
    f.oval(x*.74,3,-.67,.56,.27,.54,sand);
  }
  f.box(-1.77,.94,-1.96,2.15,.087,1.26,rust);
  for(const s of [-1,1]){
    f.box(-1.77+s*.88,.56,-1.96,.14,.81,1.02,iron);
    f.box(-1.77+s*.35,.997,-1.85,.56,.03,.69,sand);
    f.pipe([-1.77+s*.71,1.01,-2.36],[-1.77+s*.71,1.21,-2.36],.068,sea);
  }
  for(const x of [6.8,7.23])f.pipe([x,.25,1.24],[x,2.34,1.24],.032,iron);
  for(let j=0;j<7;j++)f.bar([6.8,.41+j*.3,1.24],[7.23,.41+j*.3,1.24],.03,gold);
  for(let j=0;j<5;j++){
    f.box(-7.54+j*.67,.42,1.58,.57,.45,.65,rust);
    f.box(-7.54+j*.67,.46,1.58,.21,.49,.66,iron);
  }
  const desk=node(panel,'Пульт',0,.19,2.2),consoleKit=kit(desk,'Телеграф');
  desk.rotation.y=Math.PI;
  const read=consoleDesk(consoleKit,0,0,0,['ТОК','СВЕТ','СВЯЗЬ']);
  consoleKit.finish();f.finish();k.finish();sign(cover,labels[i],0,.87,3.57,5.6,.87);
  return {cover,read};
}
function searchlight(root){
  const post=node(root,'Прожектор',6.33,4.04,.37),g=kit(post,'Качающаяся люлька');
  g.pipe([0,-.29,0],[0,1.38,0],.18,ink);
  g.pipe([0,1.53,-.68],[0,1.53,.61],.68,sea);
  g.hoop(0,1.53,.63,1.36,.091,gold,'z');
  g.pipe([0,1.53,-.76],[0,1.53,-.67],.496,iron);
  for(const s of [-1,1]){
    g.bar([0,.31,0],[.74*s,.86,0],.085,sea);
    g.pipe([.74*s,.86,0],[.74*s,1.53,0],.081,sea);
    g.pipe([.43*s,1.53,0],[.88*s,1.53,0],.147,gold);
  }
  for(let j=0;j<4;j++)g.hoop(0,1.53,-.61+j*.28,1.36,.049,ink,'z');
  g.finish();
  const B=BABYLON,scene=root.getScene(),lamp=node(post,'Свет',0,1.53,.68);
  const lens=kit(lamp,'Зеркало');lens.pipe([0,0,0],[0,0,.061],.619,sand);
  const eye=lens.finish();eye.material=eye.material.clone('Лампа');eye.material.emissiveColor.set(2,1.71,.86);
  const beam=B.MeshBuilder.CreateCylinder('Конус прожектора',{height:64,diameterTop:7.8,diameterBottom:1.04,tessellation:18},scene);
  beam.parent=lamp;beam.rotation.x=Math.PI/2;beam.position.z=32;beam.isPickable=false;
  const m=beam.material=new B.StandardMaterial('Рассеяние в дымке',scene);m.disableLighting=true;
  m.emissiveColor.set(1,.86,.54);m.alpha=.102;m.disableDepthWrite=true;m.backFaceCulling=false;
  return {post,lamp};
}
function basework(root,i){
  const f=kit(root,'Траверсы и казематы','quay');
  if(i===0){
    f.box(0,-2.69,0,35,5.39,22,'#ac825e');
    for(const s of [-1,1]){
      f.pipe([s*15,-8,0],[s*15,.19,0],7.71,'#815b48');
      f.pipe([s*15,-.54,0],[s*15,.33,0],7.86,sand);
      for(let j=0;j<6;j++){
        f.box(-13+j*5.25,-2.72,s*11.014,2.71,3.79,.187,ink);
        f.oval(-13+j*5.25,-1.41,s*11.014,2.69,1.86,.19,ink);
        f.box(-13+j*5.25,-2.41,s*11.122,.16,3.93,.16,iron);
      }
      mount(root,s*15,.36,0,s===1?0:Math.PI);
      f.box(0,-.08,s*9.76,35,.48,1.5,sea);
      for(let j=0;j<16;j++)if(s<0||j!==7&&j!==8)f.box(j*2.15-16,.46,s*9.86,1.21,.99,1.46,iron);
    }
  }else if(i===1){
    f.box(0,-3.16,0,26,6.31,15,iron);
    for(let j=0;j<3;j++){
      f.box(0,-4.76+j*1.94,7.51,25,.86,.12,ink);
      for(let l=-6;l<=6;l++)f.box(l*1.9,-4.76+j*1.94,7.64,.148,.87,.12,sand);
    }
    for(const s of [-1,1])girder(f,s*10.4,0,-2.6,17,1.19);
    for(let j=0;j<4;j++)f.bar([-10,9+j*1.79,-2.61],[10,9+j*1.79,-2.61],.049,ink);
    f.box(0,14.4,-2.66,22,.58,2.79,sea);
    f.box(0,16,-2.66,8.77,2.54,3.31,sand);f.box(0,16.36,-2.66,8.94,1.01,3.51,ink);
    f.box(0,17.43,-2.66,10,.29,4.25,red);
  }else if(i===2){
    f.pipe([0,-34,0],[0,-.5,0],6.1,'#9b8e73');
    for(let j=0;j<6;j++)f.pipe([0,-31+j*5,0],[0,-28.5+j*5,0],6.14,red);
    f.pipe([0,-2,0],[0,0,0],10.7,ink);
    f.pipe([0,3.79,0],[0,12,0],2.92,sand);
    f.pipe([0,10,0],[0,13.2,0],3.61,sea);
    for(let j=0;j<15;j++){
      const a=j*Math.PI*2/15;
      f.box(3.55*Math.cos(a),11.73,3.55*Math.sin(a),.85,1.37,.19,gold,Math.PI/2-a);
    }
    f.oval(0,13.09,0,7.31,3.29,7.31,red);
  }else if(i===5){
    // Four offset shaft houses, linked at the fighting deck.
    for(const x of [-11,11])for(const z of [-8,8]){
      f.pipe([x,-26,z],[x,.38,z],4.41,'#968c78');
      f.pipe([x,-2,z],[x,.47,z],4.74,iron);
      for(let j=0;j<6;j++)f.hoop(x,-3-j*3.67,z,8.94,.18,sea,'y');
      mount(root,x,.54,z,(x<0?Math.PI:0)-(x<0?-1:1)*Math.sign(z)*.86);
    }
    f.box(0,-1.31,0,24,2.61,18,sea);
    f.box(0,-6.06,0,15,7.1,14.61,'#80705e');
    for(let j=0;j<3;j++){
      f.box(0,-3.6-j*2.39,7.41,13.66,.94,.33,ink);
      for(let l=-6;l<=6;l++)f.box(l,-3.6-j*2.39,7.62,.079,.97,.075,sand);
    }
    for(const x of [-5,5])girder(f,x,3.73,-1.69,5.63,.93);
    f.box(0,9.42,-1.69,12.41,.63,4.4,sea);
    mount(root,0,9.81,-1.69,-1.5);
  }else if(i===3){
    f.pipe([0,-5,0],[0,-.11,0],13.41,iron);
    f.pipe([0,-1.03,0],[0,0,0],14,sea);
    f.oval(0,-4.77,0,26,8.36,26,ink);
    for(let j=0;j<32;j++){
      const a=j*Math.PI/16;
      f.box(Math.sin(a)*13.41,-2.84,Math.cos(a)*13.41,1.21,1.04,.27,j%4?gold:red,a);
    }
    for(const x of [-10.31,10.31])mount(root,x,0,0,x<0?Math.PI:0);
  }else{
    f.rounded(0,-1.88,0,38,3.76,10.31,sea);
    for(const z of [-1,1]){
      const bag=node(root,'Газовый баллон',0,0,8.8*z);
      envelope(kit(bag,'Каркас и оболочка','canvas'),z*8.8);
      for(let j=0;j<21;j++)f.box(-14+j*1.4,-1.85,5.13*z,.84,.89,.147,gold);
    }
    mount(root,13,0,0,0);
  }
  // Walkways, rigging, ventilation and a roof access from the deck.
  const length=[22,18,13,16,30,18][i];
  const edge=[8.94,7.35,6.83,6.57,5,8.77][i];
  rail(f,0,0,-edge,length);
  for(const s of [-1,1]){
    rail(f,s*(length+4)/4,0,edge,length/2-2);
    f.box(s*5.91,4.09,-2.1,1.7,.48,1.48,sea);
    for(let j=0;j<7;j++)f.box(s*5.91-.63+j*.21,4.37,-2.11,.12,.064,1.22,ink);
    f.pipe([s*6.79,4,-3],[s*6.79,6.24,-3],.215,rust);
    f.pipe([s*6.79,6.11,-3],[s*6.79,6.33,-3],.29,iron);
    f.pipe([-6.81+s*.33,0,3.78],[-6.81+s*.33,4.63,3.78],.037,iron);
    for(let j=0;j<3;j++){
      const x=s*(4.44+j*1.03);
      f.box(x,.31,edge-.66,.92,.62,.86,rust);
      f.box(x,.32,edge-.66,.31,.65,.88,iron);
    }
  }
  for(let j=0;j<14;j++)f.bar([-7.14,.28+j*.31,3.78],[-6.48,.28+j*.31,3.78],.023,sand);
  if(i!==1){
    const high=i===2?9.5:12.81;
    f.pipe([-4,3.71,-2.76],[-4,high,-2.76],.104,iron);
    for(const s of [-1,1]){
      f.bar([-4,high-.3,-2.76],[-4+s*3.81,4,2.63],.021,ink);
      f.bar([-4,high-1,-2.76],[-4,high-1,-2.76+1.81*s],.043,sand);
    }
    f.oval(-4,high,-2.76,.32,.49,.32,red);
  }
  if(i<2)for(const x of [-10,10])f.pipe([x,-42,0],[x,-5,0],2.3,iron);
  if(i===3||i===4){
    const material=f.finish().material;
    installLiftPropellers(root,[-9,9].map(x=>({x,y:-4.8,offset:i===3?19:12,radius:i===3?6.75:4.71,anchorY:-2,anchorZ:i===3?11:4.41})),{mount:material,blade:material},{cowled:true});
  }else f.finish();
}
export function buildFort(parent,i,station){
  const flying=i===3||i===4,home=node(parent,fortPlaces[i],0,0,-52),root=node(home,fortNames[i]);
  const dock=kit(home,'Причальный мост и кнехты');
  const shore=flying?18:[11,7.5,10,0,0,9][i],end=i===5?26:47;
  dock.box(0,-.38,(shore+end)/2,4.11,.69,end-shore,iron);
  for(const s of [-1,1]){
    dock.bar([s*1.93,.88,shore],[s*1.93,.88,end],.05,sand);
    for(let z=shore;z<end;z+=2)dock.box(s*1.93,.4,z,.073,.95,.073,iron);
    dock.box(2.44*s,.17,shore,.8,1.89,.83,rust);
    dock.bar([s*1.55,-.56,shore],[s*1.55,-9.41,end-3],.21,sea);
  }
  // The cantilever is tied into the lower station girders. The two
  // airborne works keep their own lift when the gangway folds clear.
  for(const s of [-1,1]){
    const x=s*1.72;
    dock.bar([x,-.73,shore],[x,-.73,end],.15,iron);
    if(!flying){
      dock.bar([s*4,-6,shore-5],[x,-2,end],.27,sea);
      for(let j=0;j<7;j++){
        const a=shore+(end-shore)*j/7,b=shore+(end-shore)*(j+1)/7;
        dock.bar([x,-.57,a],[x,-5.3+j*.47,b],.087,iron);
        dock.bar([x,-5.3+j*.47,b],[x,-.57,b],.087,iron);
      }
    }
  }
  dock.finish();
  const ramp=node(home,'Переходной трап',0,0,18);
  if(flying){const b=kit(ramp,'Трап');b.box(0,.08,-6.5,2.42,.19,13.44,rust);b.finish()}
  basework(root,i);
  const {cover,read}=commandPost(root,i),{post,lamp}=searchlight(root);
  const r={root,post,station,flying,i,turn:0,light:true,sweep:true,moored:false,age:flying?32:0};
  const crew=buildGroundCrew(root,'Связист '+labels[i],i%4,'porter');
  crew.root.position.set(1.47,.19,-2.36);crew.root.rotation.y=Math.PI;
  r.update=(dt,t,id,active,eye)=>{
    if(flying){
      r.age=clamp(r.age+(r.moored?-dt:dt),0,146);
      const u=smooth(r.age/146),a=u*2*Math.PI;
      root.position.set(171*Math.sin(a),68*Math.sin(a/2),-181*(1-Math.cos(a)));
      root.rotation.y=a;
      root.rotation.z=.057*Math.sin(a);root.rotation.x=.048*Math.sin(2*a);
      ramp.rotation.x=1.42*smooth(Math.min(r.age,146-r.age)/4);
      if(r.age===146)r.age=0;
    }
    cover.setEnabled(!(active&&id==='fortcut'));
    const dist=BABYLON.Vector3.DistanceSquared(root.getAbsolutePosition(),eye);
    const near=active||dist<92**2;
    if(crew.root.isEnabled(false)!==near)crew.root.setEnabled(near);
    if(near)poseGroundCrew(crew,t,0,true);
    if(!active&&dist>254**2)return;
    if(r.sweep)r.turn=1.27*Math.sin(t*.19+i);
    const power=r.reserve!==0&&!r.dark;
    post.rotation.y=r.turn;lamp.setEnabled(r.light&&power);
    read((r.reserve??4)/4,r.light&&power?.86:0,station.closed?.09:.91);
  };
  return r;
}
