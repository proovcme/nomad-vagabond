import {airframeKit,sides} from './airframeKit.js';

// Engineering impressions, with access on the port side. The two
// experimental machines are depicted in fictional Channel service.
export const oddities=[
  {id:'ca60',name:'Caproni Ca.60',place:'Италия · 1921',length:25,span:30,height:9.15,
    link:'https://mostre.museocaproni.it/sala/pilota/semprini-federico/',
    text:'Три триплана на одной лодке. Настоящий Transaereo потерпел аварию на испытаниях. Здесь его довели до пассажирской линии. Длина округлена по данным музея Капрони, салон и посты реконструированы.',
    rooms:[['Пилоты',2.45,3.54,6.6,'Открытые места над носом. Экипаж передаёт команды мотористам по световому табло.'],
      ['Салон',12,2.1,10,'Два ряда с проходом. Место у окна непрерывно переходит от одного крыла к следующему.'],
      ['Моторист',4.2,6.53,7.3,'В средней гондоле два мотора. Один винт тянет, другой толкает. Боковые двигатели стоят по одному.']]},
  {id:'nemeth',name:'«Зонтик»',place:'По мотивам Nemeth Parasol · США, 1934',length:6.42,span:4.58,height:2.99,
    link:'https://www.criticalpast.com/video/65675055211_parasol-plane_plane-takes-off_plane-lands_pilot-and-a-man-watch_first-trial-flight',
    text:'Диск на подкосах вместо длинного крыла. Силуэт взят из кинохроники испытаний в Гленвью. В проливе «Зонтик» проверяет посадочные площадки на крышах. Размеры и кабина условны.',
    rooms:[['Подкосы',2.63,2.18,4.35,'Пирамида над кабиной несёт круглое крыло. Переключитесь на вид сверху, чтобы увидеть его план.'],['Двигатель',1.02,1.31,2.52,'За винтом звезда цилиндров. Набегающий воздух идёт прямо между рёбрами.']]},
  {id:'flea',name:'Mignet HM.14',place:'Франция · 1930-е',length:3.91,span:6.1,height:1.9,
    link:'https://www.shuttleworth.org/discover/collection/aircraft/mignet-hm14-pou-du-ciel-flying-flea',
    text:'«Небесная блоха» Анри Минье. Два коротких крыла друг за другом. У местного почтальона мотор под рукой, а вся почта умещается за спинкой. По габаритам музейной машины, механизмы показаны условно.',
    rooms:[['Переднее крыло',1.13,1.45,2.27,'Тяга перед ручкой идёт вверх к поворотному крылу. Угол установки меняется в полёте.'],['Почта',2.05,.81,2.36,'Сумка за единственным креслом. Из кабины виден открытый двигатель.']]}
];

function transaereo(k){
  const {fixed,inside,skin,box,loft,rod,wing,oval,screw,chair,pilot,panel}=k;
  const hull=[[0,.08,1.8,2.31],[.82,1.08,.96,2.92],[2.5,1.45,.49,3.21],[7,1.6,.02,3.24],[16,1.56,.16,3.24],[21.5,1.34,.83,3.14],[24.9,.18,2,2.65]];
  box(inside,'wood',11.95,1.02,0,20.7,.095,2.55);
  for(let i=0;i<17;i++){
    const x=2.78+1.1*i;
    box(inside,'navy',x,2.09,0,.05,2,.07);
    for(const s of sides)for(const z of [.48,.99])chair(x,1.078,s*z,.78,i%4?'sea':'rust');
  }
  for(const s of sides){
    const p=s<0?skin:fixed;
    loft(p,(i,j)=>j<3?'rust':j===3?'navy':j===5?'gold':'linen',hull.map(([x,w,b,h])=>
      [[x,b,0],[x,b+.11,s*w*.62],[x,b+.31,s*w*.91],[x,1.64+b*.43,s*w],[x,1.89+b*.34,s*w],[x,h-.37,s*w],[x,h-.04,s*w*.81],[x,h,0]]),false);
    for(let i=0;i<18;i++){
      const x=2.91+i*1.04,z=Math.min(1.59,1.45+.032*(x-2.5),1.565-.041*(x-16))+.025;
      box(p,'navy',x,2.39,s*z,.91,.75,.084);
      box(p,'sky',x-.025,2.53,s*(z+.05),.78,.27,.024);
      rod(p,'wood',[x-.4,1.08,s*1.21],[x-.4,3.1,s*1.29],.04);
    }
    pilot(2.46,3.04,s*.44,.97,fixed);
    oval(p,'rust',.56,s*5.52,[[8.28,.044],[9.2,.37],[11.3,.46],[14,.32],[16.4,.043]]);
    for(const x of [9.42,13.43])for(const dz of [-1,1])rod(p,'ink',[x,.78,s*5.52],[x+.43,3.14,s*5.52+dz*.83],.063);
    for(const x of [4.1,12.5,20.9]){
      const mid=x===12.5,y=mid?3.05:3.76;
      for(let j=0;j<3;j++){
        const h=y+2.55*j;
        wing(p,mid?'linen':'gold',s,[[0,x-1.42,x+1.42,h,.186],[13.88,x-1.42,x+1.42,h,.161],[14.68,x-1.13,x+1.23,h,.119],[15,x-.6,x+.87,h,.051]],'rust');
        if(j===2)continue;
        for(const z of [1.71,4.91,8.1,11.31,14.18]){
          for(const d of [-.87,.87])rod(p,'wood',[x+d,h,s*z],[x+d,h+2.55,s*z],.052);
          if(z>2)for(const n of [0,1])rod(p,'ink',[x-.77,h+n*2.55,s*(z-3.13)],[x-.77,h+(1-n)*2.55,s*z],.016);
        }
      }
      for(const d of sides)rod(p,'navy',[x+d,2.52,s*1.12],[x+d*.88,y,s*1.71],.071);
      if(mid)continue;
      const dir=x<10?-1:1;
      oval(p,'navy',6.3,s*4.91,[[-1.55,.18],[-.81,.44],[.81,.44],[1.55,.18]].map(([u,r])=>[x+u,r]));
      screw(x+dir*1.74,6.3,s*4.91,1.67,2,-dir,p);
      for(const h of [5.74,6.62])rod(p,'rust',[x,h,s*4.91],[12.5,h-.72,s*4.91],.062);
      for(let i=0;i<5;i++)rod(p,'wood',[x-dir*i*1.68,5.74-i*.144,s*4.91],[x-dir*(i+1)*1.68,6.62-(i+1)*.144,s*4.91],.042);
      wing(p,'rust',1,[[3.81,x+.76,x+1.65,s*12.7,.058],[6.17,x+.83,x+1.65,s*12.7,.04]],'gold',true);
    }
  }
  for(const x of [4.1,20.9]){
    box(fixed,'navy',x,6.14,0,4.28,.62,.97);
    pilot(x,6.34,0,.89,fixed);panel(x-.38,7,.13,.58,fixed);
    for(const d of sides){
      const u=x+d*1.42;
      box(fixed,'rust',u,6.29,0,1.19,.84,1.04);
      for(let i=0;i<6;i++)box(fixed,'silver',u-.5+.19*i,6.76,0,.121,.22,.69);
      screw(x+d*2.33,6.3,0,1.91,4,-d);
    }
  }
  box(fixed,'wood',1.96,3.32,0,.2,.48,1.81);
  return k.finish();
}

function courier(k,disc){
  const {fixed,skin,inside,loft,rod,wing,oval,screw,box,chair,pilot,panel}=k;
  const x=disc?2.79:1.57,y=disc?1.31:.87,L=disc?6.42:3.91,r=disc?.46:.32;
  screw(.13,y,0,disc?1.07:.65,2);
  for(const s of sides){
    const p=s<0?skin:fixed;
    loft(p,(i,j)=>j===1?'navy':j===3?'red':disc?'gold':'linen',[[.46,.78],[x-.5,1],[x+.31,.93],[L-.39,.24],[L,.06]].map(([u,h])=>
      [[u,y-.81*h*r,0],[u,y-.59*h*r,s*r*h],[u,y+.18*h*r,s*r*h],[u,y+.31*h*r,s*r*h],[u,y+.6*h*r,0]]),false);
    const foot=[x*.59,r*.68,s*r*1.86];
    for(const u of [x*.38,x*.88])rod(p,'navy',[u,y-.11,s*r*.56],foot,.039);
    rod(p,'ink',foot,[foot[0],foot[1],foot[2]+s*.121],foot[1],18);
    rod(p,'linen',foot,[foot[0],foot[1],foot[2]+s*.14],.114,14);
    if(disc){
      const a=Array.from({length:22},(_,i)=>i*Math.PI/42);
      wing(p,'gold',s,a.map(t=>[2.29*Math.sin(t),2.7-2.286*Math.cos(t),2.7+2.286*Math.cos(t),2.83,.16*Math.cos(t)+.003]),'red');
      for(const u of [1.67,3.52])for(const v of [1.36,3.49])rod(p,'navy',[u,y+.12,s*.37],[v,2.81,s*1.19],.034);
      wing(p,'linen',s,[[0,L-1.38,L,y,.098],[1.32,L-.82,L-.05,y,.061],[1.54,L-.49,L-.17,y,.033]]);
    }else{
      const a=k.joint('Шарнир',1,1.69,0,p);
      wing(a,'linen',s,[[0,-.52,.68,0,.07],[2.63,-.52,.68,.13,.059],[3.05,-.27,.42,.18,.03]]);
      k.moving.push(t=>a.rotation.z=-.048+.061*Math.sin(t*1.6));
      wing(p,'red',s,[[0,2.1,3.28,y,.08],[2.3,2.13,3.31,y+.16,.059],[2.64,2.44,3.1,y+.27,.04]],'linen');
      for(const v of [.55,1.36])rod(p,'ink',[v,.92,s*.19],[1,1.68,s*.29],.026);
      rod(p,'navy',[1,.74,s*.19],[1.1,1.73,s*2.21],.016);
    }
  }
  wing(fixed,'red',1,[[y-.21,L-1,L,0,.071],[y+.66,L-.73,L-.04,0,.06],[y+.95,L-.41,L-.22,0,.03]],'linen',true);
  oval(fixed,'navy',y,0,[[.16,.135],[.5,.19],[.71,.11]]);
  for(let j=0;j<(disc?7:2);j++){
    const a=disc?j*Math.PI*2/7:1.1*(j?1:-1);
    const v=l=>[.37,y+l*Math.cos(a),l*Math.sin(a)];
    rod(fixed,'ink',v(.09),v(r),r*.204);
    for(let i=0;i<4;i++)rod(fixed,'silver',v((.53+i*.13)*r),v((.58+i*.13)*r),r*.249);
  }
  const floor=y-.56*r;
  box(inside,'wood',x,floor,0,x,.07,r*1.37);
  box(inside,'rust',x+.6,floor+.19,0,.38,.38,.41);
  chair(x,floor,0,.77);pilot(x,floor,0,.81,fixed);panel(x-.48,floor+.54,0,.54);
  rod(inside,'ink',[x-.22,floor,0],[x-.36,y+.44,0],.024);
  if(!disc)rod(inside,'silver',[x-.36,y+.44,0],[1.49,1.68,0],.019);
  return k.finish();
}
export function oddAircraft(scene,id){
  const k=airframeKit(scene,id,false);
  return id==='ca60'?transaereo(k):courier(k,id==='nemeth');
}
