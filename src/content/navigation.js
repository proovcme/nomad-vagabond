import {fittings} from '../props/shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';

const iron='#102838',caseBlue='#2a5162',glass='#51a6aa',gold='#e8a43c',cream='#ffe8b6',red='#c13e23',wood='#994c29';
function node(root,name,x,y,z,u=1){
  const n=new BABYLON.TransformNode(name,root.getScene());
  n.parent=root;n.position.set(x,y,z);n.scaling.setAll(u);return n;
}
export function instruments(root,x,y,z,u,compact=false){
  const base=node(root,'Navigation instruments',x,y,z,u),scene=root.getScene();
  const k=fittings(scene,base,'Engine telegraph and voice pipes');
  const needle=node(base,'Telegraph handle',0,1.16,0);
  const a=fittings(scene,needle,'Brass handle');
  k.pipe([0,.03,0],[0,1.15,0],.094,gold);
  for(const [h,r] of [[.06,.22],[.17,.145],[.84,.12]])k.pipe([0,h-.05,0],[0,h+.04,0],r,iron);
  k.pipe([0,1.16,-.18],[0,1.16,.11],.349,gold);
  k.pipe([0,1.16,.11],[0,1.16,.13],.297,cream);
  k.hoop(0,1.16,.138,.606,.03,iron,'z');
  for(let i=-5;i<=5;i++){
    const t=i*.345,s=Math.sin(t),c=Math.cos(t);
    k.bar([s*.19,1.16+c*.19,.16],[s*.28,1.16+c*.28,.16],.023,i<0?red:caseBlue);
  }
  a.pipe([0,0,.2],[0,.49,.2],.023,iron);
  a.pipe([0,.43,.2],[0,.59,.2],.046,red);
  a.oval(0,0,.208,.129,.129,.11,gold);a.finish();
  if(!compact){
    for(let i=0;i<2;i++){
      const X=.54+i*.19,h=1.38-i*.27;
      k.pipe([X,0,-.28],[X,h,-.28],.036,gold);
      k.pipe([X,h,-.28],[X,h,-.12],.069,gold);
      k.hoop(X,h,-.094,.173,.041,cream,'z');
      k.pipe([X,h,-.12],[X,h,-.09],.063,iron);
    }
  }
  k.finish();
  return t=>needle.rotation.z=.87*Math.tanh(Math.sin(t*.59)*4);
}

// Radio furniture is independent of the ship's working game systems.
export function wireless(root,x,y,z,u=1,compact=false){
  const base=node(root,'Wireless station',x,y,z,u),scene=root.getScene();
  const k=fittings(scene,base,'Wireless receivers, headphones and key');
  const {box,hoop,pipe,oval}=k;
  const dial=(x,y,r,d)=>{
    pipe([x,y,d-.06],[x,y,d],r,gold);
    pipe([x,y,d],[x,y,d+.02],r*.86,cream);
    for(let i=-3;i<=3;i++){
      const a=i*.59;
      pipe([x+r*.69*Math.sin(a),y+r*.69*Math.cos(a),d+.02],[x+r*.69*Math.sin(a),y+r*.69*Math.cos(a),d+.04],.012,iron);
    }
    pipe([x,y,d+.04],[x-r*.39,y+r*.48,d+.04],.013,red);
  };
  if(!compact)for(let j=0;j<2;j++){
    const X=-2.71+j*1.14;
    box(X,.93,-.9,1.11,1.86,.75,caseBlue);
    for(let i=0;i<3;i++){
      const Y=.36+i*.545;
      box(X,Y,-.502,.98,.496,.09,iron);
      if(i===2)for(const d of [-.22,.22])dial(X+d,Y,.167,-.43);
      else{
        for(let l=0;l<5;l++)box(X-.184,Y-.133+l*.06,-.446,.45,.026,.027,glass);
        dial(X+.265,Y,.131,-.4);
      }
    }
    for(const d of [-.52,.52])pipe([X+d,0,-.445],[X+d,1.88,-.445],.022,gold);
    pipe([X,1.83,-.96],[X,2.01,-.96],.052,iron);
  }
  box(.08,.72,-.74,2.07,.113,1.12,wood);
  for(const p of [-.85,.99])box(p,.35,-.73,.125,.7,1.02,caseBlue);
  box(0,1.18,-.984,1.6,.785,.54,iron);
  for(const p of [-.68,.68]){
    box(p,1.2,-.679,.041,.72,.07,gold);
    for(let i=0;i<3;i++)pipe([p*.71,.89+i*.1,-.72],[p*.71,.89+i*.1,-.62],.038,cream);
  }
  dial(-.25,1.28,.201,-.665);
  box(.289,1.32,-.676,.42,.18,.091,cream);
  for(let i=0;i<9;i++)box(.123+i*.042,1.36,-.62,.011,i%4?.04:.089,.019,iron);
  const cursor=node(base,'Tuning index',.29,1.32,-.6);
  const c=fittings(scene,cursor,'Receiver pointer');
  c.box(0,0,0,.021,.156,.016,red);c.finish();
  for(let i=0;i<3;i++)pipe([-.24+i*.24,.935,-.71],[-.24+i*.24,.935,-.57],.075,gold);
  box(.37,.797,-.435,.48,.03,.35,cream);
  box(-.43,.801,-.367,.44,.037,.24,iron);
  const key=node(base,'Morse key',-.576,.86,-.375),lever=fittings(scene,key,'Key lever');
  lever.box(.137,0,0,.291,.033,.053,gold);lever.oval(.28,.047,0,.115,.063,.118,iron);lever.finish();
  hoop(.97,1.21,-.57,.412,.035,iron,'z');
  for(const d of [-1,1])oval(.97+d*.179,1.077,-.57,.121,.211,.14,gold);
  const lamp=node(base,'Signal lamp',.534,1.126,-.61);
  const bulb=fittings(scene,lamp,'Amber pilot lamp');
  bulb.oval(0,0,0,.084,.084,.052,'#ffb626');bulb.finish();
  k.finish();
  return t=>{
    const tap=Math.sin(11*t)>.1&&Math.sin(t*2.7)>-.5;
    key.rotation.z=tap?-.13:.062;lamp.setEnabled(tap);
    cursor.position.x=.29+.158*Math.sin(t*.87);
  };
}

const platforms={
  scout:[-17.5,18.55,0,.92],
  cruiser:[-12,19.37,-10.64,1],carrier:[-32.83,28.67,11.72,.87],
  colossus:[-18.2,31.89,0,1.47],escort:[-21,15.14,0,.83],swift:[-12.86,9.69,0,.64]
};
export function lookout(root,id){
  if(!platforms[id])return null;
  const [x,y,z,u]=platforms[id],scene=root.getScene();
  const post=node(root,'Observation platform',x,y,z,u);
  const rim=fittings(scene,post,'Lookout gallery');
  rim.pipe([0,-.31,0],[0,.13,0],1.69,caseBlue);
  rim.hoop(0,.12,0,3.35,.083,gold,'y');
  for(let j=0;j<18;j++){
    const a=2*Math.PI*j/18,p=1.62*Math.cos(a),q=1.62*Math.sin(a);
    rim.pipe([p,.13,q],[p,.88,q],.027,cream);
  }
  rim.hoop(0,.89,0,3.24,.043,iron,'y');
  rim.pipe([0,.14,0],[0,1.16,0],.5,iron);rim.finish();
  const cap=node(post,'Observation head',0,1.1,0),k=fittings(scene,cap,'Panoramic optics');
  k.pipe([0,0,0],[0,.77,0],.81,caseBlue);
  k.hoop(0,.76,0,1.6,.07,gold,'y');
  k.pipe([0,.41,-3.42],[0,.41,3.42],.219,caseBlue);
  for(const s of [-1,1]){
    for(const q of [.94,1.19,2.81,3.1])k.hoop(0,.41,q*s,.46,.075,gold,'z');
    k.box(0,.42,s*3.35,.7,.76,.61,iron);
    k.pipe([-.31,.42,s*3.35],[-.53,.42,s*3.35],.27,gold);
    k.pipe([-.55,.42,s*3.35],[-.54,.42,s*3.35],.216,glass);
  }
  k.finish();
  const sailor=buildGroundCrew(cap,'Observer',2,'dispatch');
  sailor.root.position.set(1.088,-.966,0);sailor.root.rotation.y=-Math.PI/2;
  sailor.root.scaling.setAll(Math.min(1.08,1/u));
  return {post,entry:{name:'Дальномер',type:'optics',x,y:y+u,z,w:10*u,h:4.7*u,
    note:'Наблюдательная площадка над мостиком. Смените ракурс, чтобы увидеть разворот оптического поста.'},
    update(t){cap.rotation.y=.96*Math.sin(t*.39+.86);poseGroundCrew(sailor,t,0,false)}};
}
