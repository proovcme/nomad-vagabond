import {kit,node,sign,iron,ink,gold,sand,sea,rust,red} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {shine} from './town.js';

const velvet='#781e35',dark='#22172b',brass='#d99337',ivory='#ffdd98';
const pi=Math.PI;
function fountains(root,owned){
  const B=BABYLON,scene=root.getScene(),mesh=new B.Mesh('Балет струй',scene);
  const n=28,count=27,buffer=new Float32Array(n*count*3),indices=[],colors=[];
  for(let i=0;i<n;i++)for(let j=0;j<count;j++){
    indices.push(i*count+j);colors.push(...(i%2?[.07,.75,1,1]:[1,.39,.17,1]));
  }
  Object.assign(new B.VertexData(),{positions:buffer,indices,colors}).applyToMesh(mesh,true);
  const mat=shine(mesh,'Свет в воде',2,2,2,owned);
  mat.pointsCloud=true;mat.pointSize=3;mesh.parent=root;mesh.isPickable=false;
  mesh.setBoundingInfo(new B.BoundingInfo(new B.Vector3(-10,0,-6),new B.Vector3(10,9,5)));
  return (t,p)=>{
    mesh.setEnabled(p>.08);if(p<.08)return;
    let k=0;
    for(let i=0;i<n;i++){
      const side=i%2?1:-1,z=(Math.floor(i/2)-6.5)*.51;
      for(let j=0;j<count;j++){
        const age=(j/count*2.35+t)%2.35,start=t-age;
        const v=p*(7.8+2.9*Math.sin(3.35*start+z*.91));
        const y=.8+age*(v-4.905*age);
        buffer[k++]=side*(7.2-age*(1.15+.61*Math.cos(start*1.67)));
        buffer[k++]=Math.max(.26,y);buffer[k++]=z;
      }
    }
    mesh.updateVerticesData('position',buffer,false,false);
  };
}
function table(g,x,z,phone){
  g.pipe([x,0,z],[x,.78,z],.085,brass);
  g.pipe([x,.74,z],[x,.81,z],.72,ivory);
  g.hoop(x,.76,z,1.44,.038,gold,'y');
  for(const s of [-1,1]){
    g.pipe([x+s*.22,.815,z+.3],[x+s*.22,.92,z+.3],.016,sand);
    g.oval(x+s*.22,.958,z+.3,.1,.132,.102,velvet);
  }
  g.pipe([x+.36,.81,z],[x+.36,1.18,z],.024,brass);
  g.oval(x+.36,1.22,z,.23,.27,.23,gold);
  if(!phone)return;
  g.box(x-.28,.864,z,.34,.105,.24,dark);
  g.hoop(x-.28,.924,z,.17,.025,gold,'y');
  g.pipe([x-.28,.9,z-.08],[x-.28,1.24,z-.08],.043,brass);
  g.pipe([x-.48,1.21,z-.08],[x-.08,1.21,z-.08],.031,dark);
  for(const s of [-1,1])g.oval(x-.28+s*.173,1.19,z-.08,.09,.13,.11,dark);
}
function cast(root,stage){
  const person=(name,id,x,z,yaw,features,parent=root,seated=true)=>{
    const a=buildGroundCrew(parent,name,1,'dispatch',{character:id,features,seated});
    a.root.position.set(x,seated?-.36:0,z);a.root.rotation.y=yaw;return a;
  };
  const host=person('Пётр Петрович Гарин','witness',-3.72,7.44,.26,{hat:'flat',stache:true,beard:true,age:false,hair:'#211523',coat:'#262237',scarf:'#b82c32',glasses:false});
  const guests=[person('Жаклин','editor',3.65,7.45,-.14,{coat:'#562843',glasses:true}),
    person('Жюль','keeper',5.51,5.17,-1.7,{coat:'#533b3a'}),person('Леони','leonie',-5.51,5.17,1.7,{hair:'#edb865',hat:'beret'})];
  const dancers=[person('Жан','key',0,0,0,{coat:'#1a2331',scarf:sand},stage,false),
    person('Марго','alice',0,0,0,{coat:'#aa203d',scarf:ivory,hat:'beret'},stage,false)];
  const fan=kit(dancers[1].torso,'Перья');
  for(let i=-6;i<=6;i++){
    const a=i*.19;
    fan.bar([0,.36,-.18],[Math.sin(a)*.72,.39+Math.cos(a)*1.13,-.27],.012,brass);
    fan.oval(Math.sin(a)*.71,.42+Math.cos(a)*1.07,-.29,.138,.55,.09,i%2?velvet:red,-a);
  }
  fan.finish();
  return (s,t,id)=>{
    const beat=s.dance*128/60*2*pi;
    poseGroundCrew(host,t,0,false,{attention:1,beat:s.phone===2?4-s.tube:-1,duration:4,look:id==='garin'?.11:.43});
    guests.forEach((g,i)=>poseGroundCrew(g,t+i,0,false,{rest:true,look:.38*Math.cos(i+t*.53)}));
    dancers.forEach((a,i)=>{
      const u=beat*.058+i*pi,r=.54+.09*Math.sin(beat*.5);
      a.root.position.set(Math.sin(u)*r+.92*Math.sin(beat*.125),0,Math.cos(u)*r+.7*Math.cos(beat*.125));
      a.root.rotation.y=u+pi-.24;
      poseGroundCrew(a,s.dance,.71,false,{travel:s.dance*.79,roll:.06*Math.sin(beat*.5)});
      for(const {arm,elbow,side} of a.arms){
        arm.rotation.x=-1.05+.14*Math.sin(beat*.5);arm.rotation.z=side*(side>0?.68:1.04);
        elbow.rotation.x=-.74;
      }
      a.updateCloth?.();
    });
  };
}
export function cabaret(core,views,owned){
  const root=node(core,'Кабаре «Минус первый»',0,.02,16),shell=node(root,'Купол');
  const g=kit(root,'Красный бархат','timber'),f=kit(shell,'Антракт'),l=kit(root,'Рампа');
  g.pipe([0,0,0],[0,.09,0],14,velvet);
  f.pipe([0,9,0],[0,9.42,0],14.26,dark);
  for(let i=0;i<32;i++){
    const a=i*pi/16,x=Math.sin(a),z=Math.cos(a);
    const panel=z>.35?f:g;
    panel.box(13.45*x,4.55,13.45*z,2.77,9,.43,i%2?velvet:dark,a);
    g.pipe([x*12.98,0,z*12.98],[x*12.98,9,z*12.98],.137,brass);
    for(const y of [2.83,6.11,8.52])l.box(13.13*x,y,13.13*z,2.54,.085,.12,ivory,a);
    for(let j=0;j<3;j++)f.bar([x*13,9.45,z*13],[x*(8-j*2),10.46+j*.94,z*(8-j*2)],.15,gold);
  }
  for(const s of [-1,1]){
    for(let j=0;j<10;j++){
      const x=s*(4.97+.54*j);
      g.pipe([x,.1,-6],[x,8.72,-6],.42,j%2?velvet:'#a82940');
      l.box(x,3.98,-5.56,.075,6.56,.063,gold);
    }
    for(const [x,z] of [[3.46,8.25],[4.63,5.24],[7.24,7.71],[9,3.68],[9.67,-1]]){
      table(g,s*x,z,z>8);
      g.box(s*x,.44,z-.87,.68,.17,.62,dark);
      g.box(s*x,.84,z-1.11,.7,.87,.19,velvet);
      for(const q of [-1,1])g.box(s*x+q*.27,.26,z-.87,.071,.51,.51,brass);
    }
    g.pipe([s*3.86,.8,8.41],[s*3.86,6.3,8.41],.075,brass);
    g.pipe([s*3.86,6.3,8.41],[0,6.3,8.41],.074,brass);
    g.oval(s*3.86,1.37,8.41,.21,.4,.21,ink);
    g.pipe([s*7.23,.1,-3.9],[s*7.23,.1,3.9],.48,ink);
  }
  g.pipe([0,6.3,8.41],[0,6.3,-4.32],.074,brass);
  g.pipe([0,6.3,-4.32],[0,3,-4.32],.074,brass);
  const capsule=node(root,'Пневмопочта'),c=kit(capsule,'Патрон');
  c.oval(0,0,0,.29,.29,.29,sand);shine(c.finish(),'Медный пенал',4,1.5,.4,owned);
  const turn=node(root,'Поворотный круг',0,.51,0),d=kit(turn,'Паркет','timber');
  d.pipe([0,-.43,0],[0,0,0],4.84,ink);
  for(let j=0;j<40;j++){
    const a=j*pi/20,x=Math.sin(a),z=Math.cos(a);
    d.box(4.44*x,-.02,4.44*z,.66,.05,.57,j%2?gold:velvet,a);
    d.box(2.31*x,.011,2.31*z,.114,.021,3.45,brass,a);
    l.oval(x*4.86,.38,z*4.86,.116,.116,.116,sand);
    g.bar([0,4.3,-6.85],[x*5,4.3+z*4.24,-6.85],.113,j%2?gold:rust);
  }
  d.hoop(0,.01,0,8.13,.061,gold,'y');d.finish();
  g.pipe([0,4.41,-6.81],[0,4.41,-6.52],3.16,dark);
  for(const r of [2.6,3.07,3.34])l.hoop(0,4.41,-6.46,r*2,.056,ivory,'z');
  for(let i=0;i<60;i++){
    const a=i*pi/30,pt=r=>[r*Math.sin(a),4.41+r*Math.cos(a),-6.37];
    l.bar(pt(2.56),pt(i%5?2.45:2.08),i%5?.016:.061,sand);
  }
  const pointer=node(root,'Поправка хода',0,4.41,-6.33),hand=kit(pointer,'Минутная стрелка');
  hand.bar([0,-.3,0],[0,2.31,0],.065,sand);hand.oval(0,0,0,.42,.42,.22,red);hand.finish();
  const projector=node(root,'Аппарат Гарина',-4.56,2.28,3.48),h=kit(projector,'Двойная оправа');
  g.pipe([-4.56,.12,3.48],[-4.56,2.34,3.48],.132,gold);
  h.pipe([0,0,-.93],[0,0,.69],.267,iron);
  for(let i=0;i<13;i++)h.hoop(0,0,i*.101-.74,.63,.055,brass,'z');
  h.pipe([0,0,-1.02],[0,0,-.81],.361,gold);h.finish();
  const beam=node(projector,'Луч'),r=kit(beam,'Линза');
  r.pipe([0,0,-1],[0,0,0],.029,sand);shine(r.finish(),'Свет гиперболоида',7,1.7,.34,owned);
  g.finish();f.finish();
  const lamps=shine(l.finish(),'Лампы накаливания',3,1.13,.34,owned);
  const dance=cast(root,turn),spray=fountains(root,owned);
  views.cabaret=[root,[0,2.24,0],[.54,3.38,11.67]];
  views.balcony=[root,[0,1.7,0],[1.24,7.8,11.6]];
  views.garin=[root,[-3.72,.87,7.49],[-3.49,1.44,8.57]];
  views.stage=[root,[0,1.78,-1.25],[2.42,1.73,5.03]];
  views.optics=[root,[0,4,-6],[-5.66,2.91,5.97]];
  const B=BABYLON;
  const light=new B.PointLight('Рампа',new B.Vector3(0,5,3),root.getScene());
  light.parent=root;light.diffuse.set(1,.79,.51);light.range=19;
  light.includedOnlyMeshes=root.getChildMeshes();
  return {root,update(s,t,id){
    light.intensity=10+23*s.pressure;
    shell.setEnabled(id!=='balcony');
    dance(s,t,id);spray(s.dance,s.pressure);
    turn.rotation.y=s.dance*.115;
    lamps.emissiveColor.set(.39+2.41*s.pressure,.16+1.24*s.pressure,.05+.34*s.pressure);
    pointer.rotation.z=-s.delta*pi/30;
    capsule.setEnabled(s.tube>0);
    const u=(4-s.tube)*6.32;
    capsule.position.set(-3.86+Math.max(0,Math.min(3.86,u-5)),Math.min(6.3,1.3+u,28-u),8.41-Math.min(12.73,Math.max(0,u-8.86)));
    const a=s.delta*pi/30,x=4.56+2.12*Math.sin(a),y=2.13+2.12*Math.cos(a);
    projector.rotation.y=-Math.atan2(x,9.76);projector.rotation.x=Math.atan2(y,Math.hypot(x,9.76));
    beam.scaling.z=Math.hypot(x,y,9.76);beam.setEnabled((s.on||s.lit)&&s.power);
  }};
}
