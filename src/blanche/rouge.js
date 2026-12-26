import {kit,node,sign,iron,ink,sand,red,gold,rust} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {shine} from '../under/town.js';
import {ease} from './street.js';

const pi=Math.PI,claret='#741a34',silk='#db2345',night='#211326',rose='#ffb991',cream='#ffedcd';
const sides=[-1,1];

// The hem is held at the sides. A kick opens the front fan and the lower
// ruffles lag behind it. One dynamic mesh per costume, including the trim.
function skirt(root,colour,material){
  const B=BABYLON,mesh=new B.Mesh('Воланы',root.getScene());
  const n=72,bands=[0,.14,.29,.45,.61,.69,.78,.84,.9,.95,1];
  const positions=new Float32Array(n*bands.length*3),normals=new Float32Array(positions.length);
  const indices=[],colors=[];
  for(const [j] of bands.entries()){
    const tint=B.Color3.FromHexString([night,gold,colour,colour,colour,night,cream,colour,cream,rose,cream][j]).toLinearSpace();
    for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n,k=i%3?.99:.67;
      colors.push(tint.r*k,tint.g*k,tint.b*k,1);
      if(j)indices.push(a-n,a,b,b,b-n,a-n);
    }
  }
  Object.assign(new B.VertexData(),{positions,normals,indices,colors}).applyToMesh(mesh,true);
  mesh.material=material;mesh.parent=root;mesh.isPickable=false;
  mesh.setBoundingInfo(new B.BoundingInfo(new B.Vector3(-1,0,-1),new B.Vector3(1,1.9,1)));
  return (beat,hip,kick,lift)=>{
    let k=0;
    for(const u of bands)for(let i=0;i<n;i++){
      const a=i*2*pi/n,x=Math.sin(a),z=Math.cos(a);
      const fold=.038*Math.sin(18*a+u*1.6)+.015*Math.sin(u*48);
      const wave=Math.sin(beat*pi*2-u*1.4+3*a);
      const high=.75*lift*x*x+kick*Math.max(0,z)**3;
      const r=.155+u*(.21+.215*lift+fold+.023*wave+.15*kick*Math.max(0,z));
      positions[k++]=x*r;
      positions[k++]=hip+.16+u*(-.80+high+.045*wave)+.019*Math.cos(a*18)*u;
      positions[k++]=z*r*.91;
    }
    B.VertexData.ComputeNormals(positions,indices,normals);
    mesh.updateVerticesData('position',positions,false,false);
    mesh.updateVerticesData('normal',normals,false,false);
  };
}
function troupe(stage,owned){
  const cloth=new BABYLON.StandardMaterial('Атлас и тесьма',stage.getScene());
  cloth.backFaceCulling=false;cloth.twoSidedLighting=true;cloth.emissiveColor.set(.22,.19,.18);owned.push(cloth);
  const cast=['Люсьенна','Симона','Роз','Жинетт','Клер','Мадлен'].map((name,i)=>{
    const colour=i%2?silk:'#9e1744';
    const a=buildGroundCrew(stage,name,i%4,'traveller',{character:['alice','leonie','editor'][i%3],
      features:{coat:colour,scarf:cream,glasses:false,smile:8,hat:'beret',hair:['#552332','#ae6533','#352135','#dbac65','#221a28','#733f2e'][i]}});
    const p=kit(a.neck,'Плюмаж');
    for(let j=-1;j<2;j++){
      p.oval(.076*j,.376-Math.abs(j)*.04,-.05,.072,.296,.057,j?colour:cream,-j*.42);
      p.pipe([0,.202,-.04],[j*.071,.41,-.04],.007,gold);
    }
    p.oval(0,.248,.085,.064,.067,.041,gold);p.finish();
    return {a,ruffle:skirt(a.root,colour,cloth)};
  });
  return t=>{
    const beat=t*2.4,part=Math.floor(beat/16);
    for(const [i,{a,ruffle}] of cast.entries()){
      const local=Math.max(0,beat-(part===1?i*.21:0));
      const phase=local%2,side=(Math.floor(local/2)%2?1:-1)*(part===2&&i%2?-1:1);
      const pulse=Math.sin(pi*phase/2)**2;
      const kick=ease((pulse-.12)/.77)*(part===0?.73:1);
      const finale=ease((beat-60)/1.9),step=Math.sin(local*pi)**2;
      const lift=.56+kick*.41+.03*Math.sin(local*pi);
      const hop=.074*step*(1-finale),hipY=.868-.037*(1-step)*(1-finale);
      const pivot=part===2?.35*Math.sin(beat*pi/4):0;
      a.root.position.set((i-2.5)*1.32+.14*Math.sin(beat*pi/4)+.065*side*kick,.02+hop,.31*Math.cos((i-2.5)*.8)+.33*Math.sin(beat*pi/8));
      a.root.rotation.y=pivot+.105*side*kick;
      a.torso.position.y=hipY-.03;a.torso.rotation.set(-.16*kick,.05*side,-.13*side*kick);
      a.neck.rotation.set(.08*kick,-pivot*.6,.08*side*kick);
      for(const {hip,knee,foot,side:d} of a.legs){
        hip.rotationQuaternion=knee.rotationQuaternion=foot.rotationQuaternion=null;
        const active=d===side;
        const bend=active?.92*Math.sin(phase*pi)**2*(1-finale):.13*(1-step);
        const swing=active?kick*(1.9+part*.13)*(1-finale)+.62*bend:0;
        hip.position.y=hipY;
        hip.rotation.set(-swing-.5*bend,0,d*(.052+.14*finale));
        knee.rotation.set(bend,0,0);
        foot.rotation.set(swing*.23-bend*.41,0,0);
      }
      for(const {arm,elbow,side:d} of a.arms){
        arm.rotationQuaternion=elbow.rotationQuaternion=null;
        arm.rotation.set(-.18,0,d*(.61+.56*lift+finale*1.36));
        elbow.rotation.set(-.32,0,-d*.13);
      }
      ruffle(local,hipY,kick*(1-finale),lift);
      a.updateCloth();
    }
  };
}
function theatre(root,views,owned){
  const stage=node(root,'Рампа',0,.86,-1),g=kit(stage,'Сцена','timber'),l=kit(stage,'Гирлянды');
  g.box(0,-.43,0,14,.86,6.6,rust);g.box(0,-.055,0,14,.11,6.8,'#a9643b');
  g.box(0,3,-4.05,16,8,.35,night);
  for(let j=-19;j<=19;j++){
    const x=j*.39,y=4.61+.47*Math.cos(x*1.27);
    g.pipe([x,y,-3.15],[x,7.88,-3.15],.31,j%2?silk:claret);
    l.oval(x,y-.07,-2.87,.104,.104,.11,cream);
    if(Math.abs(x)>4.4)g.pipe([x,-.12,-2.9],[x,5.75,-2.9],.36,j%2?claret:silk);
    l.oval(x,.03,3.2,.122,.138,.133,cream);
    g.bar([0,.07,-3.71],[x,6.6,-3.71],.019,brass);
  }
  for(const r of [2.77,3.11,3.35])l.hoop(0,1.21,-3.66,r*2,.056,rose,'z');
  sign(stage,'MOULIN  ROUGE',0,3.41,-3.23,4.62,.76);
  for(const d of sides)for(let i=0;i<3;i++){
    const x=d*(2.5+i*1.4),z=5.5+i%2*.88;
    g.pipe([x,-.86,z],[x,-.06,z],.085,gold);
    g.pipe([x,-.12,z],[x,0,z],.61,cream);
    g.pipe([x,0,z],[x,.38,z],.038,brass);l.oval(x,.39,z,.18,.27,.18,rose);
    g.box(x,-.45,z+.82,.68,.18,.59,claret);
    g.box(x,.02,z+1,.65,.82,.16,claret);
  }
  g.finish();shine(l.finish(),'Рампа',3.3,1.8,.89,owned);
  const audience=['plan','editor','keeper','leonie'].map((character,i)=>{
    const a=buildGroundCrew(stage,'Партер '+i,i,'traveller',{character,seated:true});
    const j=1+i%2;
    a.root.position.set((i<2?-1:1)*(2.5+j*1.4),-1.13,6.32+j%2*.88);
    a.root.rotation.y=Math.PI+(i<2?-.58:.58);
    return a;
  });
  const dance=troupe(stage,owned);
  const lamp=new BABYLON.PointLight('Софит',new BABYLON.Vector3(0,4.4,3.1),root.getScene());
  lamp.parent=stage;lamp.range=12;lamp.diffuse.set(1,.79,.69);lamp.includedOnlyMeshes=stage.getChildMeshes();
  views.rouge=[stage,[0,.79,-.6],[0,1.59,7.44]];
  views.wings=[stage,[-1.2,.92,0],[4.58,1.41,2.52]];
  views.rougeCut=[stage,[0,1.5,1],[5,7,12]];
  return (s,t,visible)=>{
    stage.setEnabled(visible);
    if(visible){
      for(const a of audience)poseGroundCrew(a,t,0,false,{rest:true,lookDown:-.13});
      lamp.intensity=s.showOn?19+3*Math.cos(t*2.4*2*pi):.24;dance(t)}
  };
}
const brass='#e3a23b';
export function mill(deck,views,owned){
  const root=node(deck,'Мулен Руж',28,0,-7),shell=node(root,'Фасад');
  const g=kit(root,'Кирпич'),f=kit(shell,'Афиша'),l=kit(shell,'Огни бульвара');
  for(const d of sides){
    g.box(d*10,5,0,.4,10,14,claret);
    g.box(7.7*d,7.4,0,4.5,14.8,12,claret);
    g.oval(7.7*d,14.7,0,4.91,5,4.91,night);
    f.box(d*7.7,7,6.65,4.1,14,1.2,silk);
    for(let j=0;j<4;j++)l.box(d*7.7-1.42+j*.96,8,7.3,.24,10,.21,cream);
    for(let i=0;i<3;i++)g.pipe([d*(2.4+i*3),0,8.5],[d*(2.4+i*3),4.45,8.5],.16,gold);
  }
  g.box(0,5,-6.84,20,10,.35,night);
  f.box(0,10.48,0,20,.75,14.32,night);
  f.box(0,5,6.8,12,10,.66,claret);
  f.box(0,4.45,7.76,19,.62,3.1,red);
  sign(shell,'MOULIN  ROUGE',0,6.55,7.22,10.49,2.63);
  for(let i=-6;i<=6;i++){
    f.box(i*1.32,2.24,7.2,1.23,4,0.2,night);
    l.box(i*1.32,3.56,7.35,1.12,.87,.15,rose);
    l.oval(i*1.32,4.52,9.34,.32,.32,.27,cream);
  }
  for(let i=0;i<10;i++){
    const r=4.75-.19*i;
    f.pipe([0,10+i,1],[0,11+i,1],r,i%2?silk:'#a51f33');
    f.hoop(0,10+i,1,r*2,.16,brass,'y');
  }
  f.oval(0,20,1,6.44,6.08,6.44,claret);
  f.pipe([0,17,1],[0,17,7.8],.76,gold);
  const sails=node(shell,'Крылья',0,17,7.87),k=kit(sails,'Решётчатые лопасти'),bulbs=kit(sails,'Лампочки');
  for(let i=0;i<4;i++){
    const a=pi*.5*i,at=(r,w,z=0)=>[r*Math.cos(a)-w*Math.sin(a),r*Math.sin(a)+w*Math.cos(a),z];
    k.bar(at(0,0),at(10.72,0),.21,red);
    for(let j=0;j<4;j++)k.bar(at(2,j*.67),at(10.7,j*.67),.076,silk);
    for(let j=0;j<=11;j++){
      k.bar(at(2+j*.79,0),at(2+j*.79,2),.069,red);
      bulbs.oval(...at(2+j*.79,1.95,.11),.26,.26,.26,cream);
    }
  }
  k.oval(0,0,.03,1.8,1.8,1.2,brass);k.finish();g.finish();f.finish();
  const lights=[l,bulbs].map(x=>shine(x.finish(),'Огни мельницы',3,1.3,.48,owned));
  views.blancheMill=[root,[0,12,0],[-12,16,51]];
  const show=theatre(root,views,owned);
  return (s,id,t)=>{
    const inside=['rouge','wings','rougeCut'].includes(id);
    shell.setEnabled(!inside);show(s,t,inside);
    sails.rotation.z=s.rotor+.72;
    for(const m of lights)m.emissiveColor.setAll(s.showOn?2.6:.035);
  };
}
