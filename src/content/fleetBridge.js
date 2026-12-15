import {serviceRoom} from './serviceRooms.js';
import {wireless,instruments} from './navigation.js';
import {fittings} from '../props/shipInteriors.js';
import {watch} from './shipService.js';

// Edges of the deckhouses in ship coordinates. The carrier bridge is on
// starboard, so its rooms and its exterior have a separate cutting plane.
export const houses={
  scout:[[-28.72,37.72,5.1,7.61],[-23.2,-4.98,7.61,9.62],[-23.2,-4.98,9.62,11.65],
    [-23.11,-5.11,11.65,13.88],[-22.02,-6.2,13.88,16.11],[-20.93,-7.29,16.11,18.34]],
  carrier:[[-41.5,11.5,18.55,20.78],[-38,-20,20.78,23.38],[-37.9,-21.5,23.38,25.9],[-36.45,-24.35,25.9,28.46]],
  colossus:[[-29.04,-11.07,8.22,10.34],[-28.72,-11.4,10.34,12.41],[-26.43,-11.25,12.41,14.92],
    [-26.16,-11.53,14.92,17.42],[-23.8,-11.3,17.42,19.61],[-23.6,-11.5,19.61,21.8],
    [-24.67,-10.43,21.8,25.04],[-25.18,-9.92,25.04,28.12],[-24.53,-10.57,28.12,31.66]],
  destroyer:[[-35,-13,5.8,8.65],[-25.8,-13.7,8.65,12.12],[-25.5,-14.5,12.12,14.93]],
  torpedo_boat:[[-15.46,-8.4,4.4,6.88],[-15.32,-8.74,6.88,9.43]],
  coaster:[[5.09,30.74,3.66,5.15],[6.91,10.07,5.43,8.06]],
  tug:[[-5.43,.75,1.32,3.36],[-4.19,-2.27,3.49,5.16]],
  grain_tender:[[3.06,5.43,.28,1.54]]
};
const ink='#10283a',blue='#294b58',teal='#407781',light='#9ec8bc',cream='#ffe6b1',
  brass='#f1ab40',oak='#9f512c',red='#c44526',paper='#fff3d4';

export function openBridge(root,key,k,crew,entries){
  const z=key==='carrier'?11.72:0,levels=houses[key],{box,bar,pipe,hoop,oval}=k;
  for(const [index,[a,b,y,top]] of levels.entries()){
    const helm=index===levels.length-1,chart=index===levels.length-2&&levels.length>=3;
    const radio=key!=='tug'&&(index===levels.length-3||(levels.length===2&&!helm&&top-y>2));
    const w=b-a,h=top-y,x=(a+b)/2,u=Math.min(1,h/2.13),back=z-1.42*u;
    const cabin=(dx,dy,dz,l,t,d,c)=>box(a+dx*u,y+dy*u,z+dz*u,l*u,t*u,d*u,c);
    const l=w/u,H=h/u;
    if(helm)entries.unshift({name:'Мостик',type:'bridge',x,y:y+h*.58,z,w:w+.4,h:h*1.22,
      note:'Перед штурвалом стоит нактоуз с компасом. Латунный телеграф передаёт команды в машинное отделение. Штурвал связан с кормовым рулём.'});
    box(x,y+h/2,back,w,h,.09*u,blue);
    box(x,y+.06*u,z-.71*u,w,.12*u,1.47*u,oak);
    // Wapama already has a solid roof in the retained half of the hull.
    if(key!=='coaster')box(x,top-.065*u,z-.71*u,w,.13*u,1.46*u,ink);
    box(x,y+.054*u,z+.047*u,w,.105*u,.064*u,brass);
    box(x,top-.045*u,z+.041*u,w,.09*u,.05*u,cream);
    for(const side of [a,b])box(side,(top+y)/2,z-.66*u,.13*u,h,1.46*u,cream);
    const count=Math.ceil(l/1.38);
    for(let i=0;i<count;i++){
      const X=l*(i+.5)/count;
      if(helm||chart){
        cabin(X,H-.62,-1.34,l/count-.074,.79,.07,ink);
        cabin(X,H-.61,-1.29,l/count-.18,.64,.04,teal);
        cabin(X,H-.392,-1.255,l/count-.19,.18,.036,light);
      }else{
        cabin(X,H/2,-1.32,.074,H-.3,.1,teal);
        if(i%3===0)hoop(a+X*u,top-.59*u,back+.12*u,.44*u,.066*u,brass,'z');
      }
      if(i%3===0){
        cabin(X,H-.17,-.66,.47,.12,.19,brass);
        cabin(X,H-.25,-.66,.36,.069,.15,paper);
      }
    }
    if(helm){
      // Compass binnacle, helm, wall clock and a folded chart under the lamp.
      const hx=Math.min(l*.32,2.12);
      cabin(.49,.6,-.83,.56,.96,.53,oak);
      cabin(.49,1.11,-.83,.65,.1,.61,brass);
      for(const s of [-1,1])oval(a+(.49+s*.32)*u,y+1.16*u,z-.71*u,.16*u,.16*u,.17*u,s===1?teal:red);
      oval(a+.49*u,y+1.18*u,z-.83*u,.47*u,.31*u,.44*u,cream);
      for(const s of [-1,1])bar([a+(hx+s*.31)*u,y+.14*u,z-.65*u],[a+hx*u,y+.98*u,z-.49*u],.1*u,brass);
      const wheel=new BABYLON.TransformNode('Helm '+key,root.getScene());
      wheel.parent=root;wheel.position.set(a+hx*u,y+1.01*u,z-.34*u);
      const rim=fittings(root.getScene(),wheel,'Spoked wheel');
      rim.hoop(0,0,0,.84*u,.072*u,oak,'z');
      rim.hoop(0,0,0,.73*u,.026*u,brass,'z');
      rim.oval(0,0,0,.21*u,.21*u,.26*u,brass);
      for(let j=0;j<8;j++){
        const s=Math.sin(j*Math.PI/4)*u,c=Math.cos(j*Math.PI/4)*u;
        rim.pipe([0,0,0],[.57*c,.57*s,0],.026*u,brass);
        rim.pipe([.46*c,.46*s,0],[.58*c,.58*s,0],.045*u,oak);
      }
      rim.finish();
      crew.push(()=>wheel.rotation.z=root.parent.shafts.helm.angle*3.1);
      crew.push(instruments(root,a+(hx+.99)*u,y+.12*u,z-.49*u,u,l<7));
      if(l>8){
        crew.push(instruments(root,b-1.11*u,y+.12*u,z-.47*u,u,true));
        // A timber lining with a brass rail and chart tubes under the windows.
        cabin(l/2,.67,-1.23,l-.2,1.08,.12,oak);
        for(let i=1;i<l;i+=.43)cabin(i,.67,-1.15,.023,1.07,.04,ink);
        cabin(l/2,1.19,-1.12,l-.2,.063,.17,brass);
        const mid=l*.59;
        cabin(mid,.54,-.84,1.77,.84,.59,ink);
        cabin(mid,1.01,-.8,1.85,.13,.69,brass);
        for(let i=-1;i<2;i++){
          const px=a+(mid+i*.52)*u,py=y+1.28*u;
          pipe([px,py,z-.97*u],[px,py,z-.68*u],.208*u,ink);
          pipe([px,py,z-.68*u],[px,py,z-.64*u],.161*u,cream);
          bar([px,py,z-.612*u],[px+.073*u,py+.093*u,z-.611*u],.025*u,red);
        }
      }
      const cx=a+(l-.62)*u,cy=top-.65*u;
      oval(cx,cy,z-1.15*u,.69*u,.69*u,.13*u,paper);
      hoop(cx,cy,z-1.06*u,.68*u,.065*u,brass,'z');
      for(const [dx,dy] of [[-.19,.09],[.04,.26]])pipe([cx,cy,z-u],[cx+dx*u,cy+dy*u,z-u],.026*u,ink);
      if(h>2.25&&w>7)crew.push(watch(root,a+hx+2.01,b-2.04,y+.12,z-.135,'dispatch',2));
      if(l<8){
        const X=b-1.02*u;
        crew.push(wireless(root,X,y+.12*u,z,u*.76,true));
        entries.push({name:'Радиопост',type:'radio',x:X,y:y+.81*u,z,w:3.26*u,h:1.75*u,
          note:'У кормовой переборки рубки помещён компактный радиопост с приёмником, ключом и наушниками.'});
      }
      continue;
    }
    if(!helm&&h>2){
      // Open companionway with side strings and a handrail.
      for(let j=0;j<10;j++)cabin(l-2.8+.24*j,.18+j*(H-.3)/10,-.72,.31,.095,.95,cream);
      for(const dz of [-1.17,-.27]){
        bar([b-2.94*u,y+.13*u,z+dz*u],[b-.43*u,top-.21*u,z+dz*u],.098*u,oak);
        pipe([b-2.94*u,y+.69*u,z+dz*u],[b-.87*u,top-.1*u,z+dz*u],.037*u,brass);
      }
      if(chart)crew.push(watch(root,a+1.5,b-3.4,y+.12,z-.1,'mechanic',4));
    }
    if(radio){
      const X=a+Math.min(5,l*.47)*u;
      crew.push(wireless(root,X,y+.12*u,z,u));
      entries.push({name:'Радиорубка',type:'radio',x:X-.76*u,y:y+1.16*u,z,w:6.42*u,h:2.68*u,
        note:'Слева стоят шкафы аппаратуры. Справа на приёмнике движется указатель шкалы. Рядом с ключом вспыхивает сигнальная лампа.'});
      cabin((X-a)/u+1.47,H/2,-.68,.105,H-.22,1.41,cream);
    }
    if(chart){
      const X=a+2.8*u;
      entries.push({name:'Штурманская',type:'chart',x:X,y:y+1.19*u,z,w:6*u,h:2.73*u,
        note:'Карта закреплена на наклонной доске. Под ней плоские ящики, сбоку пенал со свёрнутыми картами.'});
      cabin(2.7,.58,-.8,3.54,.9,.82,oak);
      for(let j=0;j<4;j++){
        cabin(2.7,.25+.205*j,-.37,3.32,.171,.06,blue);
        for(const s of [-1,1])cabin(2.7+s,.25+.205*j,-.31,.27,.046,.069,brass);
      }
      for(let j=0;j<11;j++)cabin(2.7,1.05+j*.052,-.31-j*.082,3.47,.077,.102,paper);
      for(let j=0;j<5;j++)cabin(1.59+j*.46,1.11+j*.098,-.28-j*.164,.31,.05,.038,teal);
      for(let j=0;j<3;j++)pipe([a+(4.77+j*.19)*u,y+.11*u,z-.68*u],[a+(4.77+j*.19)*u,y+(1.45+j*.19)*u,z-.68*u],.086*u,cream);
    }
    if(key==='colossus'&&index<levels.length-3){
      if(!index)serviceRoom(root,k,[a+.19,b-3.18,y+.1,top-.12,'vent'],crew);
      else if(index===2||index===4){
        // Telephone exchange and repeating instruments alongside the companionway.
        const count=index===2?6:3;
        for(let i=0;i<count;i++){
          const X=1.23+i*1.27;
          cabin(X,H*.49,-.91,1.21,H-.38,.79,index===2?teal:oak);
          for(let j=0;j<3;j++){
            cabin(X,.46+j*.34,-.49,1.04,.26,.08,ink);
            for(let d=-2;d<=2;d++)cabin(X+d*.195,.46+j*.34,-.42,.087,.086,.062,(j+d+i)%3?cream:red);
          }
          oval(a+X*u,top-.61*u,z-.43*u,.52*u,.52*u,.12*u,paper);
          bar([a+X*u,top-.61*u,z-.33*u],[a+(X-.11)*u,top-.47*u,z-.33*u],.024*u,ink);
          pipe([a+X*u,top-.26*u,z-.79*u],[a+X*u,top-.05*u,z-.79*u],.07*u,brass);
        }
        crew.push(instruments(root,a+(count*1.27+1.39)*u,y+.14*u,z-.36*u,u,true));
        crew.push(watch(root,a+.75,b-3.6,y+.13,z-.13,'dispatch',index));
      }else{
        cabin(1.43,H/2,-.68,1.98,H-.34,1.32,ink);
        for(let j=0;j<4;j++)pipe([a+(.86+j*.39)*u,y+.11*u,z-.23*u],[a+(.86+j*.39)*u,top-.06*u,z-.23*u],.108*u,j===0?red:brass);
        for(let X=3.62;X<l-4;X+=2.21){
          cabin(X,H*.49,-1.15,1.51,H-.39,.18,oak);
          cabin(X,H*.49,-1.03,1.28,H-.57,.085,teal);
          hoop(a+X*u,top-.69*u,z-.92*u,.46*u,.066*u,cream,'z');
          cabin(X-.36,.93,-.9,.27,.078,.073,brass);
        }
        crew.push(watch(root,a+2.6,b-3.48,y+.13,z-.13,'mechanic',index));
      }
      if(!index)entries.push({name:'Нижние ярусы',type:'lowerBridge',x,y:14.94,z,w:22,h:16,
        note:'В нижних ярусах видны трапы, центральный коммутатор и посты связи. Их обстановка воссоздана для игры.'});
      continue;
    }
    // Stowage, damage-control lockers, piping and vertical service trunks.
    const start=radio?8.23:chart?6.3:1.22;
    for(let i=start;i<l-3.63;i+=4.53){
      const which=(Math.floor((i-start)/4.53)+index)%3;
      if(which===0){
        cabin(i,H/2,-.83,1.22,H-.16,1.01,ink);
        for(let j=0;j<3;j++)pipe([a+(i-.36+j*.36)*u,y+.12*u,z-.26*u],[a+(i-.36+j*.36)*u,top-.12*u,z-.26*u],.107*u,j?teal:brass);
        hoop(a+i*u,y+.85*u,z-.106*u,.65*u,.069*u,red,'z');
      }else if(which===1){
        cabin(i,.89,-.96,1.67,1.55,.72,teal);
        for(let j=0;j<3;j++){
          cabin(i-.53+j*.53,.89,-.59,.48,1.45,.058,ink);
          for(let d=0;d<4;d++)cabin(i-.53+j*.53,1.2+d*.081,-.55,.34,.026,.041,cream);
        }
      }else{
        cabin(i,1.04,-1.28,1.26,1.91,.132,ink);
        cabin(i,1.04,-1.16,1.05,1.81,.16,teal);
        hoop(a+i*u,y+1.51*u,z-1.02*u,.46*u,.066*u,cream,'z');
        cabin(i-.26,.91,-1,.21,.073,.082,brass);
      }
    }
  }
}
