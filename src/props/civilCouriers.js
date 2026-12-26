import {airframeKit,sides} from './airframeKit.js';

export const couriers=[
  {id:'reliant',name:'Stinson Reliant',length:8.02,height:2.73,span:12.76,place:'Булонь · почта на лету',
    link:'https://postalmuseum.si.edu/exhibition/airmail-in-america-the-airplanes/stinson-reliant-and-the-mail-pick-up-service',
    text:'Радиальный мотор, высокое крыло и трос с крюком. Подхват без посадки испытан почтовой службой США в 1939 году. Доставка запчастей на ремонтный мол придумана для архипелага.',
    rooms:[
      ['Пилот',2.45,1.77,3.8,'Капот скрывает звездообразный двигатель. За силовой перегородкой находятся два места.'],
      ['Лебёдка',4.26,1.46,4.3,'Лебёдка выбирает трос после подхвата мешка. Испытательный образец можно развернуть в галерее.'],
    ]},
  {id:'rapide',name:'DH.89 Dragon Rapide',length:10.52,height:3.12,span:14.63,place:'Порт-Авал · пассажирская линия',
    link:'https://www.dehavillandmuseum.co.uk/aircraft/de-havilland-dh89a-dragon-rapide/',
    text:'Лёгкий деревянный пассажирский биплан 1934 года. Модель передаёт два раздельных рядных мотора, узкие мотогондолы и восьмиместный салон.',
    rooms:[
      ['Пилот',1.8,1.76,4.2,'Единственное кресло пилота стоит в остеклённом носу. Левый и правый моторы имеют раздельную тягу.'],
      ['Салон',4.35,1.57,6.45,'Четыре пары сидений, центральный проход и задняя дверь. Компоновка фурнитуры реконструирована.'],
    ]},
];
const tau=2*Math.PI;
function hull(k,rows,paint){
  // Separate cover halves give the cabin an uninterrupted cutaway.
  for(const s of sides)k.loft(s>0?k.fixed:k.skin,(i,j)=>j>11?paint:j>8?'gold':'linen',
    rows.map(([x,y,h,w])=>Array.from({length:17},(_,i)=>{
      const a=i*Math.PI/16;
      return [x,y+h*Math.cos(a),s*w*Math.sin(a)];
    })),false);
}
function glazing(k,places,z,y,h){
  for(const s of sides){
    const p=s>0?k.fixed:k.skin;
    for(const [x,w,lip] of places){
      const zz=(lip??z)*s;
      k.box(p,'ink',x,y,zz,w+.069,h+.07,.04);
      k.quad(p,'glass',[x-w/2,y-h/2,zz+.027*s],[x+w/2,y-h/2,zz+.027*s],
        [x+w/2,y+h/2,zz+.027*s],[x-w/2,y+h/2,zz+.027*s]);
      k.rod(p,'silver',[x-w*.44,y+h*.38,zz+s*.03],[x+w*.31,y+h*.38,zz+s*.03],.012);
    }
  }
}
function cockpit(k,x,y){
  k.chair(x+.21,y,0,.81,'navy');
  k.pilot(x+.15,y,0,.81);
  k.panel(x-.55,y+.6,-.18,.78);
  k.rod(k.inside,'ink',[x-.22,y+.07,0],[x-.4,y+.52,0],.029);
}
export function reliant(scene){
  const k=airframeKit(scene,'Stinson Reliant'),{fixed:f,inside:p}=k;
  hull(k,[[0,1.42,.35,.36],[.66,1.44,.55,.49],[1.35,1.53,.61,.54],[2.12,1.53,.69,.65],
    [3.52,1.53,.68,.65],[4.83,1.43,.57,.53],[6.36,1.32,.32,.28],[8.02,1.42,.08,.07]],'sea');
  glazing(k,[[1.83,.42,.49],[2.38,.49,.62],[3.07,.62,.65],[3.79,.52,.61]],.65,1.72,.38);
  for(const s of sides){
    k.wing(f,'linen',s,[[0,2.1,4.21,2.28,.19],[2.08,1.65,4.3,2.33,.24],[4,2.25,4.22,2.24,.15],[6.13,3.02,4.12,2.19,.07],[6.38,3.3,3.88,2.18,.02]],'sea');
    k.wing(f,'sea',s,[[0,6.51,7.86,1.42,.115],[1.44,6.8,7.94,1.45,.085],[1.68,7.09,7.81,1.45,.022]],'linen');
    for(const x of [2.4,3.35])k.rod(f,'navy',[x,1.05,s*.56],[2.03+(x-2.4)*1.58,2.18,s*3.47],.044);
    k.rod(f,'sea',[2.3,1.16,.52*s],[2.21,.38,1.05*s],.071);
    k.rod(f,'wood',[2.05,.35,.96*s],[2.05,.35,1.14*s],.331,18);
    k.oval(f,'sea',.38,1.05*s,[[1.55,.09,.08],[1.83,.37,.22],[2.27,.36,.19],[2.6,.04,.05]]);
    k.rod(f,'gold',[6.96,1.39,.12*s],[7.54,.21,.08*s],.033);
  }
  k.rod(f,'ink',[7.55,.19,-.063],[7.55,.19,.063],.174,12);
  k.wing(f,'sea',1,[[1.46,6.48,7.98,0,.17],[2.21,6.95,8.0,0,.1],[2.73,7.51,7.9,0,.031]],'linen',true);
  k.oval(f,'navy',1.44,0,[[-.08,.245,.21],[.04,.531,.535],[.72,.542,.546],[.96,.5,.5]]);
  for(let i=0;i<9;i++){
    const a=i*tau/9,u=Math.cos(a),v=Math.sin(a);
    k.rod(f,'silver',[-.08,1.44+.18*u,.18*v],[-.04,1.44+.445*u,.445*v],.071);
    k.rod(f,'ink',[.13,1.44+.49*u,.49*v],[.69,1.44+.51*u,.51*v],.026);
  }
  k.screw(-.27,1.44,0,1.08,2);
  k.box(p,'wood',3.65,1.15,0,3.68,.084,1.06);
  cockpit(k,2.48,1.19);
  k.chair(2.93,1.19,.46,.74,'sea');
  for(const x of [3.81,4.43])k.box(p,'navy',x,1.37,0,.54,.35,.98);
  const winch=k.joint('Барабан почтовой лебёдки',4.02,1.34,.12);
  k.rod(winch,'rust',[0,0,-.34],[0,0,.34],.25,18);
  for(let i=0;i<8;i++)k.rod(winch,'gold',[0,0,-.3+i*.082],[0,0,-.268+i*.082],.265,18);
  k.rod(f,'ink',[3.92,.98,0],[3.87,.76,0],.061);
  const sling=k.joint('Захват с тросом',3.87,.76,0);
  k.rod(sling,'silver',[0,0,0],[1.1,-.97,0],.024);
  k.rod(sling,'ink',[1.1,-.97,0],[1.34,-.99,0],.039);
  k.rod(sling,'red',[1.34,-.99,0],[1.32,-.82,0],.042);
  const load=k.joint('Ящик на захвате');
  k.box(load,'red',0,-.17,0,.62,.48,.41);
  k.box(load,'linen',0,-.14,0,.64,.12,.43);
  k.rod(load,'gold',[0,.01,0],[0,.12,0],.033);
  load.setEnabled(false);
  const model=k.finish();let extent=0;
  const action={open:false,label:'Выпустить крюк',reverse:'Убрать крюк',reset(){this.open=false;extent=0;sling.setEnabled(false)}};
  let demoTime=0;
  return {...model,action,tick(t){
    const delta=Math.min(.09,Math.max(0,t-demoTime));demoTime=t;
    extent+=(Number(action.open)-extent)*(1-Math.exp(-delta*4.5));
    model.tick(t);setSling(extent,.04*Math.sin(t*7));winch.rotation.z=t*(action.open?6:.2);
  },flight(t,extension,wind,payload){
    model.tick(t);
    setSling(extension,wind);
    winch.rotation.z=t*4*extension;
    if(load.isEnabled(false)!==payload)load.setEnabled(payload);
    if(payload)load.position.set(3.87+1.32*(.75+extension*1.6),.76-.99*extension*11.1,Math.sin(wind)*extension*10.4);
  }};
  function setSling(q,bend){
    sling.setEnabled(q>.015);
    sling.scaling.set(.75+q*1.6,Math.max(.02,q*11.1),1);
    sling.rotation.x=bend;
  }
}
export function rapide(scene){
  const k=airframeKit(scene,'DH.89 Dragon Rapide'),{fixed:f,inside:p}=k;
  hull(k,[[0,1.49,.072,.077],[.52,1.55,.31,.29],[1.23,1.61,.59,.51],[2.65,1.56,.71,.64],[5.87,1.49,.68,.65],
    [7.6,1.53,.45,.39],[9.6,1.69,.2,.16],[10.52,1.77,.06,.05]],'navy');
  glazing(k,[[.83,.41,.337],[1.38,.52,.53],[2.06,.53,.56],...[2.97,3.73,4.49,5.25,6.01].map(x=>[x,.56,.655])],.655,1.79,.375);
  for(const s of sides){
    k.wing(f,'linen',s,[[0,2.43,4.51,2.77,.17],[3,2.28,4.26,2.86,.148],[5.59,2.65,4.14,2.93,.11],[7.09,3.28,4.13,2.99,.052],[7.315,3.63,4.05,3,.019]],'navy');
    k.wing(f,'linen',s,[[0,2.52,4.56,1.09,.21],[2.35,2.23,4.35,1.08,.223],[5.09,2.73,4.2,1.21,.112],[6.89,3.55,4.07,1.26,.034]],'navy');
    k.wing(f,'navy',s,[[0,8.39,10.38,1.69,.12],[2.02,8.96,10.28,1.74,.07],[2.24,9.21,10.04,1.76,.04]],'linen');
    for(const [z,x] of [[2.3,2.29],[4.92,2.78]]){
      for(const dx of [0,.9])k.rod(f,'navy',[x+dx,1.15,s*z],[x+dx-.26,2.84,s*(z+.23)],.039);
      k.rod(f,'silver',[x+.89,1.19,s*z],[x-.22,2.86,s*(z+.23)],.013);
    }
    k.rod(f,'navy',[2.56,2.62,s*.48],[2.66,1.26,s*2.3],.041);
    k.rod(f,'silver',[3.52,1.22,s*.51],[2.56,2.72,s*2.55],.014);
    k.oval(f,'navy',1.21,s*2.33,[[1.05,.14,.12],[1.28,.38,.258],[2.45,.43,.296],[3.71,.31,.22],[4.59,.055,.05]]);
    k.oval(f,'navy',.52,s*2.33,[[1.79,.11,.08],[2.08,.50,.23],[2.75,.48,.22],[3.26,.081,.075]]);
    k.rod(f,'ink',[2.32,.336,s*2.33-.19],[2.32,.336,s*2.33+.19],.335,20);
    k.screw(.97,1.39,s*2.33,1.13,2,s);
    for(let i=0;i<6;i++)k.rod(f,'silver',[1.48+i*.16,1.22,s*2.58],[1.56+i*.16,1.18,s*2.65],.033);
  }
  k.wing(f,'navy',1,[[1.69,8.25,10.49,0,.145],[2.62,8.82,10.31,0,.09],[3.12,9.63,10.22,0,.03]],'linen',true);
  k.rod(f,'ink',[9.88,1.33,-.1],[9.88,1.33,.1],.14,12);
  k.box(p,'wood',4.05,1.15,0,5.23,.081,1.15);
  cockpit(k,1.84,1.17);
  for(let i=0;i<4;i++)for(const s of sides)k.chair(3.05+i*.761,1.19,s*.37,.7,i%2?'wood':'sea');
  const door=k.joint('Шарнир пассажирской двери',6.44,1.56,-.612,k.skin);
  k.box(door,'navy',-.44,-.055,0,.88,1.02,.087);
  k.box(door,'gold',-.44,-.055,-.05,.842,.977,.021);
  k.box(door,'sea',-.44,-.055,-.063,.803,.946,.021);
  k.rod(door,'linen',[-.78,.036,-.1],[-.64,.036,-.1],.022);
  const model=k.finish();let q=0,last=0;
  const action={open:false,label:'Открыть дверь',reverse:'Закрыть дверь',reset(){this.open=false;q=0;door.rotation.y=0}};
  return {...model,action,tick(t){
    q+=(Number(action.open)-q)*(1-Math.exp(-Math.max(0,Math.min(.1,t-last))*6));last=t;
    door.rotation.y=-q*1.63;model.tick(t);
  },flight(left,right){
    door.rotation.y=0;
    for(const [i,p] of model.props.entries())p.rotation.x=(i===0?left:right)*p.sign;
  }};
}
