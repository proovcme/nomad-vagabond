import {hangarAirframes,propDirection} from '../content/hangarAirframes.js';
import {airframeKit} from './airframeKit.js';

const naval='https://sccd.royalnavy.mod.uk/-/media/rnweb/locations-and-operations/navy-historical-branch/pdfs/war-at-sea/vol1-the-war-at-sea--sw-roskill.pdf';
// Measured GLB extents. X aft from the nose, Y up. Internals are illustrative
// and use the game scale, including the reduced UB-14.
const hangar=[
  ['bugatti','fighter',3.86,7.74,2.63,[
    ['Кабина',2.45,1.77,3.8,'Два вала обходят кресло пилота и передают тягу на винты в носу.'],
    ['Моторы',4.79,1.64,4.52,'Два блока за спиной пилота. Встречное вращение винтов видно на малой скорости.']]],
  ['avion','diver',2.61,6.02,2.8,[
    ['Кабина',1.31,1.55,3.9,'Два места рядом, за экипажем мотор и короткий вал.'],
    ['Толкающий винт',3.03,1.56,3.46,'У задней кромки крыла винт вращается между хвостовыми балками.']]],
  ['queen','torpedo',3.61,7.3,3.46,[
    ['Радио',4.22,1.66,3.15,'Вместо второго кресла за пилотом показаны приёмник и приводы управления.'],
    ['Кабина',2.89,1.86,3.6,'Открытая кабина и приборы для полёта с пилотом.']]],
  ['burnelli','cargo',4.46,8.96,3.35,[
    ['Салон',4.09,1.9,6.82,'Низкий проход и два ряда сидений в широком центральном корпусе. Модель уменьшена под габариты ангара.'],
    ['Пилоты',1.81,2.1,3.79,'Между двумя моторами перед первым рядом пассажирских мест находится кабина.']]],
  ['comet','bomber',4.42,8.89,3.02,[
    ['Экипаж',5.13,1.82,3.78,'Под общим фонарём пилоты сидят друг за другом.'],
    ['Баки',2.42,1.7,4.12,'Длинную носовую часть занимают баки. Маршевые моторы вынесены на крыло.']]]
];
export const lineRecords=hangar.map(([id,variant,nose,length,height,rooms])=>{
  const a=hangarAirframes[variant];
  return {id,variant,nose,length,height,rooms,name:a.prototype,place:'Ангар · '+a.year,link:a.source,
    span:a.span,file:a.file,text:a.detail+' В разрезе показана игровая реконструкция.'};
});
for(const [id,name,span,file,detail] of [
  ['swordfish','Рыба-меч',14,'fleet_biplane.glb','Почтовый биплан и метеоразведчик «Чайки» по мотивам Fairey Swordfish. В открытых кабинах три места.'],
  ['skua','Поморник',12.3,'fleet_diver.glb','Палубный моноплан по мотивам Blackburn Skua. Пилот и наблюдатель под длинным общим фонарём.']
])lineRecords.push({id,name,span,file,link:naval,place:'Палубная авиация · 1930-е',length:8.83,nose:4,height:4.19,text:detail,
  rooms:[['Экипаж',4.26,2.29,5.25,detail],['Двигатель',1.42,2,4.37,'Звездообразный двигатель, за ним топливный бак и передняя переборка.']]});

function equipment(k,a){
  const {inside:p,box,rod,panel,chair,pilot,oval}=k;
  const seat=(x,f,z=0,u=.8)=>{
    chair(x,f,z,u,'wood');pilot(x,f,z,u);
    panel(x-.52*u,f+.78*u,z+.15,.52*u);
    box(p,'navy',x-.09,f,z,.85*u,.068,.59*u);
    for(const s of [-1,1]){
      rod(p,'ink',[x,f+.64*u,z+s*.14],[x-.34*u,f+.55*u,z+s*.14],.067);
      rod(p,'navy',[x-.34*u,f+.55*u,z+s*.14],[x-.42*u,f+.08*u,z+s*.14],.058);
    }
  };
  const block=(x,y,n,w,z=0)=>{
    box(p,'navy',x,y-.128,z,w,.16,.29);
    for(let i=0;i<n;i++){
      const u=x-w/2+w*(i+.5)/n;
      box(p,'sea',u,y+.028,z,w/n*.87,.25,.32);
      rod(p,'gold',[u,y+.13,z],[u,y+.2,z],.028);
      rod(p,'silver',[u,y+.084,z-.04],[u,y+.084,z-.21],.036);
    }
    rod(p,'red',[x-w/2,y+.21,z],[x+w/2,y+.21,z],.044);
  };
  const tank=(x,y,w)=>{
    box(p,'rust',x,y,0,w,.59,.56);
    for(const s of [-1,1])box(p,'silver',x+s*w*.32,y,0,.063,.62,.594);
    rod(p,'gold',[x,y+.29,0],[x,y+.39,0],.073);
  };
  const truss=(x,end,y,h)=>{
    for(let i=0;i<5;i++){
      const u=x+(end-x)*i/5,v=x+(end-x)*(i+1)/5,r=h*(1-i*.15),t=r-.15*h;
      for(const s of [-1,1])rod(p,'gold',[u,y+s*r,0],[v,y+s*t,0],.026);
      rod(p,'silver',[u,y-r,0],[v,y+t,0],.023);
    }
  };
  switch(a.id){
    case 'bugatti':
      seat(2.4,1.24,0,.86);
      for(const s of [-1,1]){
        block(4.65+.568*s,1.63,8,1.05,.076*s);
        rod(p,s<0?'gold':'silver',[.23,1.52,0],[1.68,1.37,s*.26],.039);
        rod(p,s<0?'gold':'silver',[1.68,1.37,s*.26],[4.63+.568*s,1.43,s*.21],.042);
      }
      truss(5.77,7.55,1.83,.285);break;
    case 'avion':
      for(const z of [-.47,.47])seat(1.34,1.13,z,.74);
      block(2.48,1.48,5,1.05);rod(p,'gold',[2.91,1.5,0],[3.57,1.5,0],.084);break;
    case 'queen':
      seat(3.01,1.28);
      block(.83,1.73,4,.83);tank(1.94,1.63,.98);
      box(p,'navy',4.16,1.72,0,1.2,.72,.42);
      panel(4.12,1.76,-.22,.84);
      for(const y of [1.64,1.84])rod(p,'silver',[4.69,y,0],[6.92,1.66,0],.018);
      truss(4.8,6.98,1.66,.35);break;
    case 'burnelli':
      seat(1.74,1.66,.21,.9);
      for(let i=0;i<4;i++)for(const z of [.35,1.09])chair(2.72+i*.697,1.42,z,.74,i%2?'navy':'sea');
      box(p,'wood',3.41,1.39,.7,4.88,.08,1.63);
      for(let i=0;i<6;i++)box(p,'silver',1.9+i*.65,2.01,.036,.034,1.12,.042);
      break;
    case 'comet':
      seat(4.64,1.31);seat(5.65,1.31);
      tank(1.83,1.69,1.37);tank(3.24,1.69,1.28);
      truss(6.11,8.66,1.67,.421);break;
    default:
      for(const z of a.id==='skua'?[-.94,.5]:[-.82,.16,1.2])seat(a.nose+z,1.64+z*.043,0,1.01);
      tank(1.91,1.99,1.19);
      oval(p,'navy',2,0,[[.12,.21],[1.09,.29]]);
      for(let i=0;i<9;i++){
        const point=r=>[.73,2+r*Math.sin(2*i*Math.PI/9),r*Math.cos(2*i*Math.PI/9)];
        rod(p,'silver',point(.21),point(.67),.133);rod(p,'rust',point(.55),point(.66),.143);
      }
      truss(5.58,8.54,2.12,.41);
  }
}

// The same GLBs as the hangar and flight deck. A separate material instance
// per imported file keeps clipping local to this aircraft in a busy scene.
export function flightLine(scene,a){
  const B=BABYLON,V=B.Vector3,k=airframeKit(scene,a.name);
  equipment(k,a);
  const model=k.finish(),pivot=k.joint('Aircraft axes',a.nose,0,0);
  pivot.rotation.y=Math.PI/2;
  const plane=new B.Plane(0,0,-1,0),materials=new Set(),shafts=[];
  let opened=false,disposed=false;
  function cut(on){
    opened=on;model.cut(on);
    for(const m of materials)m.clipPlane=on?plane:null;
  }
  let loading;
  const load=()=>loading??=B.SceneLoader.ImportMeshAsync('','./assets/aircraft/',a.file,scene).then(result=>{
    if(disposed||scene.isDisposed||model.root.isDisposed()){
      for(const n of result.meshes)if(!n.parent)n.dispose(false,true);
      return;
    }
    for(const m of result.meshes){
      if(!m.parent)m.parent=pivot;
      m.isPickable=false;
      if(m.material){m.material.backFaceCulling=false;m.material.twoSidedLighting=true;materials.add(m.material)}
      if(m.name.startsWith('propeller_'))shafts.push({mesh:m,direction:propDirection(a.variant,m),rest:m.rotationQuaternion?.clone()||B.Quaternion.Identity(),delta:B.Quaternion.Identity()});
    }
    cut(opened);
  });
  if(!scene.metadata?.observerMode)load();
  return {...model,get ready(){return load()},cut,tick(t){
    if(!loading)load().catch(error=>console.warn('Aircraft unavailable',a.file,error.message));
    if(opened){
      const matrix=model.root.computeWorldMatrix(true);
      V.TransformNormalToRef(B.Axis.Z,matrix,plane.normal);
      plane.normal.normalize().scaleInPlace(-1);
      plane.d=-V.Dot(plane.normal,model.root.getAbsolutePosition())-.018;
    }
    for(const {mesh,direction,rest,delta} of shafts){
      B.Quaternion.RotationAxisToRef(B.Axis.Z,t*direction*9,delta);
      mesh.rotationQuaternion??=B.Quaternion.Identity();
      rest.multiplyToRef(delta,mesh.rotationQuaternion);
    }
  },dispose(){disposed=true;model.root.dispose(false,true)}};
}
