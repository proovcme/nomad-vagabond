import {fittings,plaque} from '../props/shipInteriors.js';
import {buildGroundCrew,poseGroundCrew,addGroundContact} from '../props/groundCrew.js';
import {buildGeneratedIsland} from '../islandGenerator.js?v=mission1';
import {travel} from './lift.js';
import {stops} from './train.js';
import {places,has,restore,slot,scraps} from './case.js';

const ink='#152f3b',blue='#215069',teal='#227775',red='#b73323',cream='#ffe4af',gold='#ec9d33',
  steel='#55737a',wood='#955530',oak='#c58a51',lime='#9ba449',glass='#24404e';
const colours={green:teal,navy:blue,red};
function part(root,name,x=0,y=0,z=0){
  const n=new BABYLON.TransformNode(name,root.getScene());n.parent=root;n.position.set(x,y,z);return n;
}
function kit(root,name){return fittings(root.getScene(),root,name)}
function sign(root,text,x,y,z,w,h,color){
  plaque(root.getScene(),root,text,text,[x,y,z],Math.PI,w,h,color);
}
function plant(k,x,y,z,size){
  k.pipe([x,y,z],[x,y+.5*size,z],.28*size,red);
  k.pipe([x,y+.49*size,z],[x,y+1.9*size,z],.052*size,wood);
  for(let i=0;i<9;i++){
    const a=2.4*i;
    k.oval(x+Math.sin(a)*.32*size,y+(.97+i*.134)*size,z+Math.cos(a)*.32*size,.68*size,.41*size,.62*size,i%2?lime:teal,-Math.sin(a)*.61);
  }
}

// The aerial is on a sponson, clear of the two elevators and the landing strip.
export function rig(root){
  const arm=part(root,'Calais · direction finder',12,10.22,-12.7),k=kit(arm,'Copper gantry');
  k.box(0,-.27,0,9,.48,5,blue);
  for(const s of [-1,1]){
    k.bar([s*4,-.48,-2.36],[s*4,-5.7,2],.24,red);
    for(const z of [-1,1])k.bar([s*1.3,0,z],[s*.23,6,z*.24],.13,cream);
    for(let i=0;i<5;i++)k.bar([s*(1.3-i*.2),i*1.15,.84-i*.13],[s*(1.1-i*.2),(i+1)*1.15,-.71+i*.13],.074,gold);
  }
  k.pipe([0,.4,0],[0,6.8,0],.21,blue);
  k.finish();
  const loop=part(arm,'Twin aerial',0,8.77,0),b=kit(loop,'Induction coils');
  for(const z of [-.39,.39])b.hoop(0,0,z,4.7,.18,gold,'z');
  for(const s of [-1,1])b.bar([-1.65,-s*1.65,0],[1.65,s*1.65,0],.08,ink);
  b.pipe([0,2.1,0],[0,3.8,0],.078,red);b.oval(0,3.92,0,.32,.32,.32,cream);b.finish();
  const winch=part(arm,'Mail lifting winch',2.92,0,0),c=kit(winch,'Hoist and cradle');
  for(const x of [-.8,.8]){
    c.box(x,.65,0,.23,1.3,1.65,red);
    c.pipe([x-.095,1.34,0],[x+.095,1.34,0],1,red);
  }
  for(let i=0;i<13;i++)c.hoop(-.66+i*.11,1.34,0,1.45,.108,ink);
  c.bar([0,1.4,-.7],[0,2,-3.6],.12,gold);c.bar([0,2,-3.6],[0,-3.2,-3.6],.05,ink);
  c.hoop(0,-3.51,-3.6,.68,.14,gold,'z');c.finish();
  const pear=part(arm,'Leonie’s pear tree',-3,0,0),p=kit(pear,'Dwarf pear');plant(p,0,0,0,1.28);p.finish();
  return {arm,loop,winch,pear,sync(s){
    arm.setEnabled(has(s,'array'));winch.setEnabled(s.ending!=='bridge');pear.setEnabled(has(s,'lit'));
  }};
}
export function savedRig(root){
  if(!root)return;
  let s;try{s=restore(localStorage.getItem(slot))}catch{return}
  if(!has(s,'array'))return;
  const r=rig(root);r.sync(s);return r;
}

// Left to right, then the back of each room. A different set of props, actors
// and working instruments occupies the same accessible deck clearances.
export const objects={
 ship:[['alice','Алиса Леру','traveller'],['voice','Судовой приёмник','radio'],['motor','Верстак','gear'],['dispatch','Письма домой','letters'],['map','Лётная карта','map']],
 hotel:[['key','Люсьен','porter'],['ticket','Билет из пальто','letters'],['menu','Счёт из буфета','food'],['locker','Синий чемодан','case'],['album','Книга постояльцев','book']],
 rail:[['witness','Фернан','marshal'],['time','Поверка часов','clock'],['manifest','Список пассажиров','book'],['route','Пульт стрелок','levers'],['diagram','Схема пути','map']],
 press:[['editor','Мадлен','dispatch'],['print','Наборная касса','type'],['photo','Фотопластинка','photo'],['press','Свежая газета','letters'],['atlas','Дорожный справочник','book']],
 dover:[['plan','Реми','mechanic'],['recipe','Табличка завода','book'],['drum','Испытательный стенд','gear'],['parcel','Личные вещи','case'],['bench','Заказы мастерской','type']],
 spur:[['bag','Почтовый мешок','bag'],['receiver','Приёмник поста','radio'],['roller','Ящик инструмента','gear'],['east','Рамка пеленгатора','loop'],['gap','Оборванный путь','map']],
 light:[['keeper','Смотритель','fuel'],['west','Рамка пеленгатора','loop'],['bulb','Ламповый шкаф','lamp'],['fix','Штурманский стол','map'],['logbook','Вахтенный журнал','book']],
 coach:[['wax','Фонограф','wax'],['safe','Жезловый сейф','safe'],['child','Конверт за жезлом','letters'],['debt','Книжка пайков','book'],['bed','Спальная полка','case']],
 calais:[['deputy','Дежурный','marshal'],['mother','Книга дежурств','book'],['power','Щит освещения','levers'],['final','Пульт диспетчера','radio'],['gardenMap','Расписание','map']],
 garden:[['leonie','Леони','traveller'],['seeds','Ящик семян','case'],['lit','Тепличная лампа','lamp'],['trust','Закрытая линия','radio'],['grove','Гербарий Жанны','book']],
};
const chars=['traveller','mechanic','marshal','porter','dispatch','fuel'];
function object(root,[id,name,kind],x,z,index){
  const prop=part(root,name,x,0,z);
  if(chars.includes(kind)){
    const actor=buildGroundCrew(prop,name,index%4,kind,{character:id,flags:false});
    actor.root.rotation.y=Math.PI+Math.sign(x)*.39;
    return {prop,actor};
  }
  const k=kit(prop,name);
  addGroundContact(prop,name+' · base',2.45,1.56);
  const metal=['gear','levers','loop','radio','safe','type'].includes(kind);
  const crate=kind==='bag'||kind==='case';
  const finish=metal?steel:crate?wood:'#65412d';
  if(metal||crate)k.box(0,.45,0,1.52,.88,.76,finish);
  else {
    k.box(0,.76,0,1.46,.21,.76,finish);
    for(const a of [-1,1])for(const d of [-1,1])k.box(.67*a,.34,.31*d,.091,.68,.091,finish);
    k.box(0,.23,0,1.39,.06,.55,finish);
    for(let i=0;i<5;i++)k.box(-.25+i*.045,.28+i*.064,0,.79,.06,.46,i%2?teal:oak,.04*i);
  }
  k.box(0,.91,0,1.67,.09,.91,oak);
  if(metal||crate)for(let i=0;i<3;i++){
    k.box(0,.2+i*.26,-.39,1.33,.22,.038,metal?blue:wood);
    k.box(0,.2+i*.26,-.42,.24,.036,.048,gold);
  }
  let spin;
  switch(kind){
    case 'safe':
      k.box(0,1.46,0,1.17,1.01,.71,ink);
      k.box(0,1.46,-.37,1.03,.878,.044,steel);
      k.pipe([.13,1.47,-.39],[.13,1.47,-.47],.24,ink);
      k.hoop(.13,1.47,-.46,.44,.03,gold,'z');
      for(const j of [-1,1])k.box(-.5,1.46+j*.3,-.39,.1,.18,.1,gold);
      break;
    case 'type':
      for(let j=0;j<5;j++)for(let i=0;i<10;i++){
        k.box(-.65+.14*i,1.04+j*.044,-.29+j*.14,.12,.15+j*.061,.12,(i+j*2)%4?ink:gold);
      }
      k.pipe([-.68,1.52,.36],[.68,1.52,.36],.12,steel);
      k.box(0,1.71,.32,1,.39,.03,cream);
      for(let i=0;i<5;i++)k.box(0,1.64+.052*i,.29,.86,.021,.022,ink);
      break;
    case 'radio':{
      k.box(0,1.3,0,1.24,.68,.56,kind==='radio'?red:ink);
      k.box(0,1.39,-.29,1.12,.34,.03,gold);
      for(let j=0;j<20;j++)k.box(-.5+j*.052,1.38,-.31,.02,j%4?.18:.29,.02,ink);
      for(let j=-1;j<2;j++)k.pipe([j*.37,1.085,-.29],[j*.37,1.085,-.376],.085,cream);
      if(kind==='radio')k.pipe([.43,1.62,0],[.64,2.54,0],.012,ink);
      break;
    }
    case 'loop':case 'clock':case 'gear':{
      const moving=part(prop,'Dial',0,1.52,0),f=kit(moving,'Brass dial');
      f.hoop(0,0,0,1,.072,gold,'z');
      if(kind==='clock'){
        k.pipe([0,1.52,.05],[0,1.52,.16],.51,cream);
        f.bar([0,0,-.03],[0,.38,-.03],.019,ink);
        f.bar([0,0,-.03],[.22,.11,-.03],.028,red);
      }else{
        for(let i=0;i<8;i++)f.bar([0,0,0],[.5*Math.sin(i*Math.PI/4),.5*Math.cos(i*Math.PI/4),0],.032,steel);
        if(kind==='loop')f.hoop(0,0,.15,.86,.036,red,'z');
      }
      k.box(0,1.23,.13,.16,.56,.18,steel);f.finish();spin=moving;break;
    }
    case 'levers':
      for(let i=-2;i<=2;i++){
        const x=i*.28,y=i%2?.13:-.13;
        k.pipe([x,.97,-y],[x,1.47,y],.028,ink);k.oval(x,1.49,y,.16,.16,.16,i%2?gold:red);
      }break;
    case 'case':case 'bag':
      k.rounded(0,1.18,0,1.26,.45,.64,kind==='bag'?oak:blue);
      for(const x of [-.38,.38])k.box(x,1.18,0,.072,.46,.66,gold);
      k.hoop(0,1.41,0,.22,.041,ink,'z');break;
    case 'lamp':case 'wax':
      k.box(0,1.04,0,.76,.17,.54,ink);
      k.pipe([0,1.1,0],[.12,1.61,0],.04,gold);
      if(kind==='wax'){
        for(let i=0;i<8;i++)k.pipe([.12,1.58,-.045*i],[.12,1.58,-.045*(i+1)],.06+.0048*i*i,gold);
        k.pipe([.12,1.58,-.37],[.12,1.58,-.39],.253,wood);
      }else k.oval(.12,1.64,0,.48,.68,.48,cream);
      break;
    case 'photo':case 'map':{
      k.box(0,1.41,.08,1.42,.94,.06,ink);
      k.box(0,1.41,.04,1.32,.84,.03,kind==='photo'?steel:cream);
      if(kind==='photo')k.oval(0,1.44,.01,.58,.58,.046,cream);
      else for(let i=0;i<8;i++){
        const a=i/7*1.1-.55,y=1.43+.19*Math.sin(i*1.48);
        k.oval(a,y,0,.07,.07,.034,i%2?teal:red);
        if(i>0)k.bar([a-1.1/7,1.43+.19*Math.sin((i-1)*1.48),0],[a,y,0],.012,ink);
        k.box(a,y-.082,.01,.101,.017,.024,ink);
      }
      break;
    }
    case 'food':
      for(let i=-1;i<=1;i++)k.pipe([i*.41,.96,0],[i*.41,1.16,0],.134,cream);
      k.pipe([-.04,1.16,0],[-.26,1.5,0],.016,steel);break;
    default:
      for(let i=0;i<7;i++)k.box(-.25+i*.045,.99+i*.028,0,.91,.032,.57,i%2?cream:oak,.11*i);
      k.box(.29,1.18,0,.58,.09,.51,red,.2);
      k.pipe([-.52,.98,0],[-.49,1.46,0],.032,ink);
  }
  k.finish();
  return {prop,spin,kind};
}
function station(scene,id,site){
  const root=site.root,k=kit(root,'Poste · '+id),color=colours[places[id][3]];
  const coach=id==='coach',outside=id==='spur'||id==='ship',winter=id==='garden';
  const w=coach?2.12:5.7,back=5.1;
  k.box(0,-.23,-.3,w*2+.6,.41,11.7,color);
  for(let j=-11;j<=11;j++)k.box(j*w/11.5,-.034,-.3,w/11.5-.012,.067,11.54,coach?wood:oak);
  for(const s of [-1,1]){
    k.box(s*(w-.12),.009,-.15,.12,.02,11.23,gold);
    k.box(s*w,.49,-.23,.16,.98,11.49,color);
    if(!outside){
      k.box(s*w,2.99,0,.18,.61,10.2,color);
      for(let i=-5;i<=5;i++){
        k.box(s*w,1.92,i,.088,1.96,.07,cream);
        k.box(s*w,1.88,i,.112,.072,.98,cream);
      }
    }
    for(let i=0;i<4;i++){
      const z=4.98-3.21*i;
      k.box(s*(w-.08),1.65,z,.156,3.3,.156,color);
      if(!outside||id==='ship'&&z>1)k.bar([s*w,2.42,z],[s*(w-.86),3.24,z],.066,gold);
      if(winter)plant(k,s*(w-.61),0,z-.69,.68);
    }
    if(!outside||id==='ship')k.box(s*(w-1.11)*.5,1.64,-5,w-1.16,3.28,.13,color);
    if(!coach)for(let i=0;i<3;i++)k.box(s*3.35,.03,-3.15+.18*i,.56,.02,.08,cream);
  }
  k.box(0,1.59,back,2*w,3.18,.18,cream);
  k.box(0,.54,back-.11,2*w,1.08,.12,color);
  for(let i=0;i<3;i++)k.box(0,2.53+i*.124,4.994,2*w,.05,.058,color);
  sign(root,site.sign,0,2.62,4.91,Math.min(w*1.58,5.5),.69,color);
  if(!outside||id==='ship'){
    const depth=outside?4:10.46;
    if(!winter)k.box(0,3.35,5.2-depth/2,2*w+.42,.21,depth,cream);
    for(let i=0;i<4;i++){
      const z=4.77-i*(depth-.76)/3;
      k.box(0,3.18,z,2*w,.16,.17,color);
      k.pipe([0,3.12,z],[0,2.86,z],.034,ink);
      k.oval(0,2.81,z,.5,.21,.5,gold);
    }
  }
  if(['hotel','calais','ship'].includes(id)){
    k.box(0,.007,.13,2.04,.012,9.96,color);
    for(const x of [-.91,.91])k.box(x,.014,.13,.058,.01,9.89,cream);
    for(const s of [-1,1]){
      plant(k,s*5.09,0,3.94,.76);
      if(!outside&&!winter)for(let i=0;i<5;i++){
        k.box(s*5.46,1.61,i*1.8-3.6,.13,2.24,.17,color);
        k.box(s*5.43,2.69,i*1.8-3.6,.21,.19,1.74,red);
      }
    }
  }
  if(coach)for(const x of [-1.59,1.59])for(const z of [-3.6,3.6])k.pipe([x-.25,-.6,z],[x+.25,-.6,z],.57,ink);
  // Each room has a distinct silhouette, joinery and working surface.
  if(id==='dover'||id==='ship'){
    for(let j=0;j<3;j++){
      k.pipe([-5.34,2.1+j*.29,4.71],[-2.65,2.1+j*.29,4.71],.071,j===1?red:steel);
      k.pipe([-2.65+j*.24,1,4.71],[-2.65+j*.24,2.1+j*.29,4.71],.077,steel);
      k.hoop(-2.65+j*.24,1.7-j*.19,4.52,.35,.038,red,'z');
    }
    for(let j=0;j<4;j++)k.hoop(4.05,1.84,4.78-.065*j,1.17,.086,oak,'z');
    for(let j=0;j<12;j++)k.box(2.42+.2*j,2.78,4.79,.084,.33,.15,j%3?ink:gold);
  }
  if(id==='rail'||id==='calais'){
    for(const x of [-4,4]){
      k.box(x,2.12,4.77,2.75,1.76,.11,ink);
      for(let j=0;j<6;j++){
        k.box(x,1.55+j*.22,4.691,2.61,.011,.02,cream);
        for(let l=0;l<4;l++)k.box(x-.93+l*.63,1.63+j*.22,4.674,.23+.14*Math.sin(j*l),.062,.02,l===3?gold:cream);
      }
    }
    for(let i=0;i<3;i++)k.rounded(4.59,.23+i*.45,-3.18,1.52,.44,.77,i===1?red:wood);
  }
  if(coach){
    for(const s of [-1,1]){
      k.box(s*1.84,2.51,0,.69,.095,9.81,wood);
      for(let j=0;j<9;j++){
        k.box(s*1.62,2.75,-4+j,.048,.53,.061,gold);
        if(j%3)k.rounded(s*1.87,2.75,-4.5+j,.63,.36,.53,j%2?red:blue);
      }
    }
    for(let i=0;i<14;i++)k.box(-1.3,1.12+.071*i,4.96,i%4?.13:.3,.015,.05,wood);
  }
  if(winter||id==='light'){
    for(const s of [-1,1]){
      if(winter){
        k.bar([w*s,3.2,5],[0,5.63,5],.1,teal);
        for(let j=0;j<6;j++){
          k.bar([w*s,3.2,5-j*2],[0,5.63,5-j*2],.062,teal);
          k.pipe([s*4.29,3.65,5-j*2],[s*4.29,2.31,5-j*2],.022,ink);
          plant(k,s*4.29,2.31,5-j*2,.46);
        }
        plant(k,s*4.28,.05,4.11,1.31);
      }else{
        k.hoop(s*3.7,2.15,4.7,1.23,.135,red,'z');
        for(const y of [1.57,2.73])k.box(s*3.7,y,4.7,.26,.28,.29,cream);
      }
    }
  }
  if(id==='press'){
    for(let j=0;j<4;j++){
      k.box(0,1.05+j*.41,4.76,3,.37,.09,wood);
      for(let i=0;i<10;i++)k.box(-1.35+.3*i,1.08+j*.41,4.69,.2,.13,.06,(i+j)%3?cream:gold);
    }
  }
  if(id==='hotel'||id==='press'){
    for(let row=0;row<5;row++)for(let j=0;j<4;j++){
      const x=-5.15+j*.53;
      k.box(x,1.48+row*.35,4.93,.48,.3,.14,wood);
      k.box(x,1.48+row*.35,4.84,.086,.061,.05,gold);
    }
    for(let row=0;row<4;row++)for(let i=0;i<11;i++)k.box(3.2+i*.19,1.26+row*.39,4.84,.17,.31,.26,[red,blue,teal,wood][(row+i)%4]);
  }
  k.finish();
  const locations=coach?[[-1.42,-2.31],[1.42,-1],[-1.42,1.17],[1.42,2.41],[0,4.39]]:
    [[-2.23,-.28],[2.25,-.23],[-3.14,3.92],[0,3.92],[3.14,3.92]];
  const items=objects[id].map((row,i)=>{
    const [x,z]=locations[i],o=object(root,row,x,z,i);
    if(coach&&i<4)o.prop.rotation.y=x<0?-Math.PI/2:Math.PI/2;
    else if(i<2&&!o.actor)o.prop.rotation.y=(i?1:-1)*.52;
    const dx=coach?0:i<2?x*.62:x,dz=coach&&i<4?z:z-1.64;
    return {...o,id:row[0],label:row[1],x,z,dx,dz,y:o.actor?1.54:1.21};
  });
  if(scraps[id]){
    const [key,x]=scraps[id],z=-4.854;
    const prop=part(root,'Red wax',x,0,z),f=kit(prop,'Photograph in a frame');
    f.box(0,1.52,0,1.29,1.01,.108,wood);
    f.box(0,1.52,.055,1.19,.9,.026,gold);
    f.box(0,1.52,.075,1.07,.79,.023,cream);
    f.box(0,1.53,.1,.76,.53,.04,blue,.05);
    f.oval(.17,1.6,.126,.28,.28,.035,cream);
    f.bar([-.32,1.33,.142],[.29,1.66,.142],.025,oak);
    f.oval(-.33,1.25,.148,.247,.247,.055,red);
    f.hoop(-.33,1.25,.18,.159,.015,gold,'z');f.finish();
    items.push({id:key,label:'Красный сургуч',hidden:true,prop,x,z,dx:x,dz:-3.24,y:1.55});
  }
  site.items=items;
}

function express(root){
  const train=part(root,'Последний поезд',0,0,9),k=kit(train,'Autorail');
  for(const x of [-14,0,14]){
    k.box(x,.65,0,13.8,.34,2.77,ink);
    k.box(x,1.31,0,13.37,.96,2.82,red);
    k.box(x,2.4,0,13.29,1.27,2.79,cream);
    k.rounded(x,3.16,0,13.87,.31,3.03,blue);
    for(const s of [-1,1]){
      for(let j=-4;j<=4;j++)k.box(x+1.15*j,2.44,1.405*s,.94,.84,.042,glass);
      for(const d of [-1,1])k.box(x+5.88*d,1.87,s*1.41,.84,2.1,.08,teal);
      for(const d of [-5,-3.6,3.6,5])k.pipe([x+d,.41,1.22*s],[x+d,.41,1.46*s],.43,ink);
      k.box(x,1.44,s*1.42,13.32,.066,.032,gold);
    }
    for(const d of [-1,1])k.box(x+6.65*d,2.4,0,.1,.79,2.56,glass);
  }
  k.finish();return train;
}
function viaduct(root){
  const bridge=part(root,'Middle span'),train=express(root);
  for(const [a,b,node] of [[-25,121,root],[121,225,bridge],[225,373,root]]){
    const k=kit(node,'Calais · viaduct'),width=b-a,c=(a+b)/2;
    k.box(c,-.61,9,width,.86,4.78,steel);
    for(const s of [-1,1]){
      k.box(c,-.11,9+s*1.23,width,.22,.14,ink);
      k.box(c,-5.7,9+s*2,width,.45,.45,red);
      const n=Math.ceil(width/7),step=width/n;
      for(let j=0;j<n;j++){
        k.bar([a+j*step,j%2?-1:-5.7,9+s*2],[a+(j+1)*step,j%2?-5.7:-1,9+s*2],.2,red);
      }
    }
    for(let i=a+1;i<b;i+=1.25)k.box(i,-.21,9,.31,.16,3.24,wood);
    for(let i=a+5;i<b;i+=29){
      k.box(i,2.84,11,.16,6.1,.16,ink);k.box(i,5.83,9, .18,.26,4.36,ink);
      k.oval(i,5.42,8,.51,.51,.51,gold);
      k.box(i,-8,9,3,7,3,steel);
    }
    k.finish();
  }
  const signals=stops.map((stop,i)=>{
    const pole=part(i===1?bridge:root,'Семафор',stop+21,0,7);
    const k=kit(pole,'Mast');
    k.pipe([0,-.7,0],[0,6,0],.18,cream);
    k.box(0,5.5,0,.92,1.9,.63,ink);k.finish();
    const arm=part(pole,'Arm',0,5.41,-.4),flag=kit(arm,'Flag');
    flag.box(1,0,0,2.1,.42,.15,red);flag.box(1.63,0,0,.17,.44,.17,cream);
    flag.oval(0,0,0,.61,.61,.47,gold);flag.finish();
    return arm;
  });
  return {bridge,train,signals};
}
function vessel(root){
  const k=kit(root,'Poste aérienne');
  k.oval(0,0,0,3.45,2.23,9.78,red);k.oval(0,.37,0,3.31,1.74,9.7,cream);
  k.rounded(0,1.38,.36,2.51,1.51,2.34,teal);
  k.box(0,1.83,.41,2.04,.78,2.37,glass);k.rounded(0,2.28,.36,2.6,.19,2.38,cream);
  k.box(0,.82,-3.42,.21,2.49,1.45,red);k.box(0,.93,-3.6,3.55,.14,1.23,red);
  const props=[];
  for(const s of [-1,1]){
    k.box(s*2.7,.3,.28,4.84,.22,1.44,teal);
    k.bar([s*.72,-.53,.3],[s*4,.25,.3],.069,ink);
    k.oval(s*4.76,.49,.27,1.19,1.21,2.45,gold);
    k.hoop(s*4.76,1.28,.24,4.28,.1,red,'y');
    const rotor=part(root,'Lift fan',s*4.76,1.28,.24),r=kit(rotor,'Fan');
    for(let j=0;j<3;j++)r.box(0,0,0,3.88,.052,.25,ink,j*Math.PI/3);
    r.oval(0,.09,0,.54,.36,.54,cream);r.finish();props.push(rotor);
  }
  k.finish();return props;
}

// The skiff lands at deck level. The public stair leads down to the
// lower street, which passes under the platform to the workers' houses.
function street(k,line,terminus){
  const row=line?10.51:2;
  k.box(0,-5.77,row,39,1.64,3,steel);
  k.box(0,-4.94,row,39,.06,2.38,oak);
  k.box(0,-.21,-6.18,13.7,.35,1.91,blue);
  k.box(0,-5.85,-6.19,29,1.78,3.8,steel);
  for(const s of [-1,1]){
    k.box(s*13.47,-5.85,(row-6.2)/2,2.33,1.76,row+6.2,steel);
    k.bar([s*6.37,-.34,-6.18],[s*13,-5.12,-6.18],.29,blue);
    for(let i=0;i<26;i++){
      const x=s*(6.85+.22*i),y=-.19*(i+1);
      k.box(x,y,-6.18,.26,.18,1.68,cream);
      if(i%5===0)for(const z of [-6.94,-5.42])k.box(x,y+.51,z,.07,.95,.07,red);
    }
    for(const z of [-6.94,-5.42])k.bar([s*6.85,.79,z],[s*12.35,-3.96,z],.085,cream);
    for(let j=0;j<3;j++){
      const x=s*(9+4*j);
      k.box(x,-3.81,row+1.38,1.12,2.29,.34,blue);
      k.box(x,-3.23,row+1.17,.73,.62,.13,gold);
      k.box(x,-2.36,row+1,2.84,.17,1.53,j%2?teal:red);
      k.box(x+1.13,-3.66,row+1.42,.65,.95,.26,glass);
      k.box(x+.89,j+.81,row+7.86,.52,1.51,.59,wood);
    }
    if(line){
      k.box(9.4*s,-.22,5.91,7.36,.4,1.68,blue);
      k.box(6.39*s,-.19,-.21,1.31,.32,10.73,blue);
      k.box(6.96*s,.53,0,.07,1.12,10.34,teal);
      for(const x of [7.6,12.4])k.box(x*s,-2.73,5.91,.37,4.76,.46,steel);
    }
  }
  if(!terminus)return;
  // The station square, hot food stalls and municipal clock tower.
  k.box(0,-5.92,-15,38,1.97,16,steel);
  for(let i=0;i<10;i++)k.box(0,-4.92,-8.4-i*1.52,36,.05,1.48,i%2?oak:cream);
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=15*s,z=-11-i*4;
    k.box(x,-4.44,z,2.15,.98,3.4,wood);
    for(const j of [-1,1])k.box(x+s*.87,-3.44,z+j*1.48,.08,3,.08,blue);
    for(let j=-3;j<=3;j++)k.box(x,-1.89,z+j*.52,3.6,.18,.52,j%2?cream:i%2?red:teal);
    k.box(x,-3.67,z,1.25,.56,1.43,i%2?red:lime);
    plant(k,x-2.73*s,-4.9,z-1.1,1.22);
  }
  k.box(25,.3,-9,7,13,7,cream);
  k.box(25,6.94,-9,7.68,.54,7.68,red);
  k.cone(25,10,-9,8.4,6,teal,0);
  for(const s of [-1,1]){
    k.box(25+s*2.7,.25,-12.52,.41,12.6,.28,red);
    k.box(25+s*1.22,-1.57,-12.6,1.32,2.06,.27,glass);
  }
  k.pipe([25,4,-12.5],[25,4,-12.8],1.74,ink);
  k.pipe([25,4,-12.8],[25,4,-12.9],1.48,cream);
  k.bar([25,4,-13],[24.55,4.77,-13],.13,ink);
  k.bar([25,4,-13],[26.12,3.77,-13],.098,red);
  k.box(20,-5.88,-9,5,1.91,3,steel);
}

export function scenery(world,s,saved,history=false){
  const B=BABYLON,V=B.Vector3,scene=world.scene,t=world.channel.traffic;
  const root=new B.TransformNode('La ligne de Calais',scene),sites={};
  function site(id,p,sign,yaw=0){
    const node=part(root,id,...p);node.rotation.y=yaw;
    const dock=V.TransformCoordinates(new V(0,.42,-10),node.computeWorldMatrix(true));
    sites[id]={root:node,dock,sign};
    return node;
  }
  const pos=(n,x,y,z)=>V.TransformCoordinates(new V(x,y,z),n.computeWorldMatrix(true)).asArray();
  const ship=site('ship',pos(t.fleet.root,35,10.27,-21.6),'B R O D Y A G A');
  const antenna=saved||rig(t.fleet.root);
  const hotel=site('hotel',pos(world.channel.yard.root,-10,26.96,43),'HÔTEL  ATLAS');
  const railway=world.channel.railways.find(r=>r.line.name==='picardyRail');
  const rail=site('rail',pos(railway.line,204,1.62+204*railway.grade,-8.7),'DIEPPE   •   03',railway.line.rotation.y);
  const press=site('press',pos(world.channel.tower.group,0,0,0),'LE  COURRIER');
  press.position.copyFrom(t.stops.tower).addInPlaceFromFloats(-16,1,1);
  sites.press.dock.copyFrom(press.position).addInPlaceFromFloats(0,.42,-10);
  const dover=site('dover',pos(world.airLine.quays[0].root, -34,9.9,-153),'DOVER   •   CABLE',world.airLine.quays[0].root.rotation.y);
  const spur=site('spur',[854,139,355],'P. K.   47');
  const calais=site('calais',[1200,139,355],'C A L A I S');
  const light=site('light',[1150,123,-210],'FEU   NORD');
  const garden=site('garden',[1410,109,405],'JARDIN   LEROUX');
  const coach=site('coach',[1026,42,440],'P O S T E S   •   6');
  const {train,bridge,signals}=viaduct(spur);
  for(const n of history?[spur,calais,garden,light,coach]:[ship,hotel,rail,press,dover,spur,light,calais,garden,coach]){
    const k=kit(n,'Girders'),w=n===coach?2:5.54;
    k.box(0,-.17,-6.37,2,.29,2.4,steel);
    for(const x of [-.9,.9]){
      k.pipe([x,0,-7.2],[x,1,-7.2],.055,red);
      k.pipe([x,1,-7.2],[x,1,-5.48],.035,cream);
    }
    for(const x of [-w,w]){
      k.bar([x,-.4,-5.76],[x,-6,4.4],.15,steel);
      k.box(x,-3.18,4.43,.28,6,.28,red);
    }
    if(n===spur){
      k.box(-3.17,3.8,2.7,5.6,.24,5.34,teal);
      for(const x of [-5.64,-.77])for(const z of [.32,5.06])k.box(x,1.9,z,.15,3.8,.15,red);
      for(let j=0;j<4;j++)k.box(4.44,.32+.61*j,3,1.72,.59,1.65,j%2?oak:wood);
      k.box(0,-.25,6.14,10,.5,1.45,blue);
    }
    if(n===ship){
      k.box(0,-.22,7.75,10,.39,4.3,blue);
      for(const x of [-4.7,4.7]){
        k.bar([x,-.4,-5.7],[x,-8.1,10.6],.3,blue);
        k.bar([x,-.4,4],[x,-7.95,10.4],.24,red);
      }
    }
    if(n===rail||n===press||n===dover)k.box(0,-.26,6.28,8,.4,1.13,steel);
    if(n===press){k.box(10.49,-.71,0,10.96,1.35,5,blue);k.box(11,-1.7,0,3,2,3,steel)}
    if(n===dover){
      for(const x of [-4,4])for(const z of [-4,4])k.box(x,-4.92,z,.51,9.94,.51,steel);
      for(let j=0;j<21;j++)k.box(-5.83,-.48*j,4.65-.43*j,1.41,.45,.47,blue);
    }
    if(n===hotel||n===dover){
      k.box(0,-.82,0,2*w,1.46,10.5,cream);
      for(let j=0;j<10;j++)k.box(w+.33, -j*.19,2.2-j*.27,.86,.19,.32,ink);
    }
    if(n===spur||n===light||n===calais||n===garden||n===coach){
      const size=n===coach?11:n===calais?46:27;
      const rock=part(n,'Floating shelf',0,-7.1,3);
      buildGeneratedIsland(scene,{parent:rock,seed:'Calais '+n.name,style:n===garden?'forest':'industrial',
        radiusX:size,radiusZ:size*.81,topY:1.6,depth:size*1.26,fractured:true});
      k.box(0,-3.5,1,w*2.1,6.34,11.86,steel);
      if(n!==coach){
        const line=n===calais||n===spur;
        street(k,line,n===calais);
        for(const x of [-1,1])for(let i=0;i<3;i++){
          const a=x*(9+4*i),z=line?16.5:8;
          k.box(a,-3,z,3.7,6+i*2,9,i%2?red:cream);
          k.box(a,i+.1,z,3.94,.27,9.21,teal);
          for(let j=-1;j<2;j++)k.box(a+j,-1+i,z-4.58,.67,1,.2,glass);
          if(n===garden)plant(k,a,i+.33,8,1.44);
        }
      }
    }
    if(n===light){
      for(let i=0;i<6;i++)k.pipe([9,-6+i*4,4],[9,-2+i*4,4],3.7-i*.34,i%2?red:cream);
      k.pipe([9,18,4],[9,20.78,4],2.08,gold);k.cone(9,22.26,4,3.14,3,ink,0);
    }
    k.finish();
  }
  const power=part(calais,'Station floodlights'),lights=kit(power,'Lit glazing');
  for(const x of [-1,1])for(let i=0;i<3;i++)for(let j=-1;j<2;j++)
    lights.box(x*(9+4*i)+j,-1+i,11.89,.68,1.02,.08,gold);
  lights.finish();
  const print=part(ship,'Jeanne Leroux',1.45,1.81,4.87);
  const frame=kit(print,'Family portrait');
  frame.box(0,0,0,.68,.91,.05,wood);
  frame.box(0,0,-.04,.59,.79,.022,cream);
  frame.oval(0,.134,-.067,.31,.38,.034,ink);
  frame.oval(-.035,.112,-.083,.247,.283,.034,oak);
  frame.oval(0,-.187,-.089,.45,.32,.034,teal);frame.finish();
  const skiff=part(root,'Мотокатер «Синица»'),fans=vessel(skiff);
  // A narrow platform at the broken siding only accepts the cage.
  const base=sites.coach.dock;
  base.z+=1.35;base.y=coach.position.y+travel+4;
  const hoist=part(root,'Лёгкая клеть',base.x,base.y-4,base.z);
  const cage=part(hoist,'Пол клети'),lines=part(hoist,'Тросы'),platform=kit(cage,'Runner'),wire=kit(lines,'Wire');
  platform.box(0,-.08,0,2.4,.16,2.24,red);
  for(const x of [-1,1]){
    for(const z of [-1,1]){
      platform.pipe([x,0,z],[x,2.5,z],.085,gold);
      platform.bar([x,2.5,z],[0,2.87,0],.07,ink);
    }
    platform.bar([x,1,-1],[x,1,1],.083,red);
    platform.bar([x,2.5,-1],[x,2.5,1],.093,cream);
    wire.pipe([x*.46,0,0],[x*.46,-1,0],.072,ink);
  }
  platform.bar([-1,1,-1],[1,1,-1],.078,red);
  platform.box(0,2.85,0,1.3,.15,.4,ink);platform.finish();wire.finish();
  lines.position.y=3;
  let rider;
  function cable(depth){
    hoist.setEnabled(depth!==null);
    if(depth===null)return;
    if(!rider)rider=buildGroundCrew(cage,'Капитан',0,'marshal',{flags:false});
    rider.root.setEnabled(depth<travel);
    lines.scaling.y=depth+.19;cage.position.y=-depth;
  }
  cable(null);
  const shuttle=part(root,'Почта Кале'),screws=vessel(shuttle);
  const newMail=part(shuttle,'Пассажирская кабина',0,-3.03,0),mail=kit(newMail,'Postal coach');
  for(const z of [-3,3])for(const x of [-2,2])mail.bar([x,1.45,z],[0,3,z*.72],.08,steel);
  mail.box(0,0,0,4.4,2.9,10,red);mail.box(0,1.56,0,4.5,.3,10.4,cream);
  for(let i=-2;i<=2;i++)mail.box(0,.45,i*1.74,4.48,1,1.13,blue);
  for(const x of [-2.25,2.25]){
    mail.box(x,-.15,0,.09,.11,10,cream);
    mail.box(x,-.21,4.23,.12,2.43,1.26,teal);
    mail.box(x,-1.47,4.23,.45,.16,1.48,ink);
  }
  mail.finish();
  const berths=part(root,'Причалы переправы'),quay=kit(berths,'Landing stages');
  for(const x of [854,1200]){
    quay.box(x-10,138.71,342,3.8,.58,26,blue);
    quay.box(x-7,138.71,354,5.6,.58,2,teal);
    for(const z of [331,352])quay.bar([x-10,138.47,z],[x-3,131.54,354],.53,steel);
    for(let i=0;i<8;i++){
      quay.box(x-11.65,139.59,331+i*3,.1,1.18,.1,cream);
      if(i>2)quay.box(x-8.34,139.59,331+i*3,.1,1.18,.1,cream);
    }
    quay.box(x-11.65,140.18,342,.1,.1,22.3,red);
    quay.box(x-8.34,140.18,346.53,.1,.1,13.4,red);
    quay.box(x-9.73,139.37,349,1.12,.74,2.1,wood);
  }
  quay.finish();
  let active,opened=null;
  function prepare(id){
    const site=sites[id];
    if(!site.details){
      site.details=part(site.root,'Interior');
      station(scene,id,{get root(){return site.details},sign:site.sign,set items(value){site.items=value}});
    }
    if(site!==active)for(const item of site.items)item.prop.setEnabled(false);
  }
  function enter(id){
    if(active)for(const item of active.items)item.prop.setEnabled(false);
    prepare(id);const site=active=sites[id];
    for(const item of site.items)item.prop.setEnabled(true);
    cable(id==='coach'?travel:null);
    skiff.position.copyFrom(site.dock);skiff.rotation.set(0,site.root.rotation.y+Math.PI,0);
  }
  function update(time,captionTime,flight,run,acting){
    antenna.sync(s);antenna.loop.rotation.y=time*.44;
    if(!history)for(const item of active.items){
      if(item.actor&&acting&&!flight){
        const {player,clock,dt,speaker}=acting,a=item.actor;
        const x=player.x-item.x,z=player.z-item.z,d=Math.hypot(x,z);
        const dir=Math.atan2(x,z);
        const error=Math.atan2(Math.sin(dir-a.root.rotation.y),Math.cos(dir-a.root.rotation.y));
        const attends=Math.max(0,Math.min(1,(5.5-d)/2.4));
        a.root.rotation.y+=error*attends*(1-Math.exp(-dt*3.2));
        const pitch=Math.atan2(1.53*a.root.scaling.y-player.y,Math.max(d,.5));
        poseGroundCrew(a,clock,0,false,{
          attention:attends,look:Math.max(-.65,Math.min(.65,error))*attends,
          lookDown:pitch*attends+.12*(1-attends),beat:speaker===item.id?clock-acting.start:-1,
          duration:acting.duration,listening:acting.listening
        });
      }
      if(item.spin){
        if(item.kind==='loop')item.spin.rotation.y=.7*Math.sin(time*.95);
        else item.spin.rotation.z=time*(item.kind==='gear'?.42:-.026);
      }
    }
    for(const fan of fans)fan.rotation.y=time*(flight?23:2);
    for(const fan of screws)fan.rotation.y=time*22;
    power.setEnabled(has(s,'power'));print.setEnabled(has(s,'exposure'));
    const u=s.ending&&captionTime<1?captionTime:1;
    bridge.setEnabled(s.ending==='bridge');
    bridge.position.y=-60*(1-Math.min(1,u*2));
    const lineOpen=s.ending==='bridge';
    if(run||!lineOpen)opened=null;
    else if(opened===null)opened=time;
    const phase=opened===null?0:(time-opened)*.038;
    train.position.x=run?run.x:lineOpen?173+173*Math.cos(phase):32;
    for(let i=0;i<signals.length;i++){
      const clear=run?run.stop>i||run.stop===i&&run.wait:lineOpen;
      signals[i].rotation.z=clear?1.12:0;
    }
    const ferry=s.ending==='ferry';
    shuttle.setEnabled(ferry);berths.setEnabled(ferry);
    if(ferry){
      // Five seconds alongside at either end. The cabin doors meet the
      // platform before the next departure, clear of the skiff's berth.
      const leg=time%80,progress=Math.min(1,(leg%40)/35);
      const u=(1-Math.cos(progress*Math.PI))*.5,arc=Math.sin(u*Math.PI);
      shuttle.position.set(848.4+346*(leg<40?u:1-u),143.5+42*arc,330-22*arc);
      shuttle.rotation.y=(leg<40?1:-1)*Math.PI*.5*arc;
    }
  }
  return {root,sites,prepare,enter,update,skiff,cable,antenna,train,bridge,shuttle,signals};
}

// Only build the eastern shelves once the player has decided the line's fate.
// The observer uses the very same models and clock as the playable route.
export function railHistory(world){
  let s;
  try{s=restore(localStorage.getItem(slot))}catch{return}
  if(!s.ending)return;
  const model=scenery(world,s,world.calaisRig,true);
  model.enter('calais');model.skiff.setEnabled(false);
  model.prepare('spur');model.prepare('garden');
  model.update(world.simTime,1,false);
  const views={
    bridge:[model.train,[4,1,0],[-34,21,-45]],
    ferry:[model.shuttle,[0,-1,0],[-18,9,-23]],
    secret:[model.sites.garden.root,[0,0,0],[-31,18,-42]]
  };
  return {train:s.ending==='bridge'?model.train:null,signals:model.signals,view:views[s.ending],label:{
    bridge:'Кале · первый пассажирский поезд',
    ferry:'Кале · почтовая переправа',
    secret:'Сады Леру · семейная почта'
  }[s.ending],update:model.update,root:model.root};
}
