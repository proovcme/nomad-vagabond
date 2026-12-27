import {node,kit,sign,consoleDesk,rail,girder,iron,rust,gold,sea,ink,sand,red} from '../park/eastKit.js';
import {semaphore} from './line.js';
import {travel} from '../sim/trim.js';
import {trimInstruments} from './equipment.js';
import {makeSolid} from '../collisions.js';

export const trimViews=['balance','trimDesk','trimCut','trimScope'];
const cm=x=>Math.round(x*100)+' см';
const fixed=x=>x.toFixed(1);
const paper=['Северная дорога','Уровень','Пикардия'];
// An expansion bay replaces a complete span. Keep the two lines of
// stringers and check rails staggered so the inner ones can slide past.
export function stabilityPost(parent,chain,ore){
  const trim=chain.trim,spans=ore.spansData,mid=Math.floor(spans.length/2);
  const bay=spans[mid],length=bay.end-bay.start,grade=ore.grade;
  const anchor=node(ore.line,'Пикардия · устой',bay.start,1.02+bay.start*grade,0);
  const root=node(anchor,'Уравнительный пролёт');
  root.rotation.z=Math.atan(grade);
  const shoe=node(root,'Выдвижная секция',length,0,0);
  const ironwork=[],moving=[];
  for(const [i,s] of spans.entries()){
    if(s===bay){for(const m of s.pieces)m.setEnabled(false);continue}
    for(const m of s.pieces)ironwork.push([m,i>mid]);
  }
  const cover=node(root,'Съёмная обшивка'),casework=kit(cover,'Щиты и смотровые люки');
  const deck=kit(root,'Неподвижные направляющие'),nose=kit(shoe,'Скользящие остряки');
  const reach=length*.5+travel*.61;
  for(const side of [-1,1]){
    for(const [f,d,z] of [[deck,1,2.77],[nose,-1,2.33]]){
      for(const y of [-.61,-4.28])f.box(d*reach/2,y,side*z,reach,.32,.34,sea);
      for(let j=0;j<10;j++){
        const a=d*j*reach/10,b=d*(j+1)*reach/10;
        f.bar([a,-.62,side*z],[b,-4.28,side*z],.126,rust);
        f.bar([a,-4.28,side*z],[b,-.62,side*z],.126,iron);
        for(const y of [-.61,-4.28])f.oval(a,y,side*(z+.185),.13,.14,.08,gold);
      }
      // Half heads meet along the gauge face, with full width at the heel.
      f.box(d*reach/2,-.091,side*(1+d*.041),reach,.182,.081,'#b2b5ae');
      f.box(d*reach/2,-.39,side*(1.12+d*.44),reach,.38,.76,iron);
      for(let x=.4;x<reach;x+=1.36)f.box(d*x,-.23,side*(1+d*.24),.32,.095,.46,rust);
    }
    for(const x of [1,reach-2]){
      deck.box(x,-4.76,side*2.52,2.9,.27,1.34,ink);
      for(const k of [-1,0,1])deck.pipe([x+k*.83,-4.55,side*2],[x+k*.83,-4.55,side*3.1],.174,gold);
    }
    deck.pipe([0,-2.16,side*.88],[reach,-2.16,side*.88],.41,sea);
    for(let i=0;i<5;i++)deck.pipe([reach-2+i*.4,-2.16,side*.88],[reach-1.82+i*.4,-2.16,side*.88],.48,gold);
    nose.pipe([-reach,-2.16,side*.88],[0,-2.16,side*.88],.24,'#dee2cd');
    const n=Math.ceil(reach/4.7),w=reach/n;
    for(let i=0;i<n;i++)casework.box((i+.5)*w,-2.45,side*3.01,w-.08,3.1,.09,i%2?sea:iron);
  }
  for(const f of [deck,nose])makeSolid(f.finish());
  casework.finish();

  const cabin=trim.cabin=node(root,'Пост нивелировки · Пикардия',6,1.45,8);
  const frame=kit(cabin,'Стальные стойки, трап и галерея');
  const hull=kit(cabin,'Дубовая рубка','timber');
  const desk=kit(cabin,'Пульт К-4');
  frame.box(0,-.24,-1.2,9,.42,8.5,sea);
  for(const x of [-3.6,3.6]){
    girder(frame,x,-10,-1,10,.51);
    frame.bar([x,-9,-1],[x,-1.83,-5.24],.19,iron);
    frame.bar([x,-6,-5.28],[x,-.55,2],.22,red);
    for(let j=0;j<7;j++)frame.box(x,-.1-j*.23,-3.28-j*.33,.97,.18,.36,rust);
  }
  for(const z of [-3.01,2.42]){
    rail(frame,0,0,z,8.5);
    for(const x of [-2.9,-1.48,0,1.48,2.9])frame.box(x,1.65,z*.78,.105,3.3,.12,ink);
    hull.box(0,.47,z*.78,6,.94,.18,rust);
    frame.box(0,2.92,z*.78,6,.47,.23,sea);
  }
  hull.box(0,.012,0,6.11,.042,4.32,'#996741');
  for(const x of [-2.92,2.92]){
    hull.box(x,.46,-.22,.16,.92,4.16,iron);
    for(let j=0;j<4;j++)frame.box(x,1.85,-1.34+j*.79,.135,2.57,.14,ink);
  }
  frame.box(0,3.26,-.21,6.85,.29,5.51,sea);
  frame.box(0,3.42,-.19,6.73,.058,5.44,rust);
  frame.box(0,3.04,-.23,4.86,.1,.16,sand);
  for(const x of [-2.45,2.45]){
    frame.pipe([x,3.2,0],[x,4.9,0],.07,iron);
    frame.oval(x,4.92,0,.33,.41,.33,red);
  }
  const read=consoleDesk(desk,0,.04,-1.61,['ГРУЗ','ШТОК','ТОК'],['× 30 т','±48 см','× 3 кВт']);
  for(const dir of [-1,1]){
    desk.box(1.71*dir,.58,-1.28,1.27,1.09,.98,sea);
    desk.box(1.71*dir,1.16,-1.27,1.32,.095,1.05,rust);
    for(let j=0;j<3;j++){
      const pivot=node(cabin,'Рычаг регулятора',dir*(1.32+j*.37),1.2,-1.24);
      const k=kit(pivot,'Эбонит');
      k.pipe([0,0,0],[0,.4,0],.027,iron);
      k.oval(0,.42,0,.124,.14,.124,j===2?red:gold);k.finish();moving.push(pivot);
    }
  }
  desk.box(0,.81,-1.04,2.04,.087,.66,rust);
  desk.box(-.41,.86,-.96,.68,.011,.44,sand);
  for(let i=0;i<6;i++)desk.box(-.43,.868,-1.12+i*.048,.51,.002,.006,iron);
  desk.pipe([.7,.87,-.87],[.7,1.04,-.87],.072,ink);
  desk.pipe([.7,1,-.87],[.76,1.43,-.87],.01,gold);
  // Survey sight with an independent scale and a target beyond the rollers.
  const sight=kit(cabin,'Кипрегель');
  for(const z of [-.53,.53])sight.bar([1.98,0,z+.62],[2.12,1.37,.64],.045,gold);
  sight.bar([2.62,0,.65],[2.12,1.37,.64],.045,gold);
  sight.pipe([2.12,1.26,.64],[2.12,1.6,.64],.094,ink);
  sight.pipe([1.82,1.6,.64],[2.6,1.6,.64],.126,gold);
  sight.pipe([1.74,1.6,.64],[1.92,1.6,.64],.082,ink);
  sight.finish();
  const staff=node(shoe,'Нивелирная рейка',0,3.05,8.64);
  const marks=kit(staff,'Деления рейки');
  marks.box(0,-2,-4.23,.23,.22,9.12,iron);
  marks.box(0,0,0,.18,4,.63,sand);
  for(let i=-19;i<=19;i+=2)marks.box(-.101,i*.1,0,.026,.097,.56,i<0?ink:red);
  marks.box(-.13,0,0,.075,.08,2.52,red);marks.finish();
  // The return strand takes up travel through a pair of falling weights.
  const weights=node(root,'Натяжная тележка',reach-7,-3.12,0);
  const cast=kit(weights,'Чугунные грузы');
  for(const s of [-1,1]){
    for(let j=0;j<5;j++)cast.box(0,j*.22,s*1.72,1.26,.205,.76,iron);
    cast.box(0,1.13,s*1.72,1.35,.17,.81,gold);

  }
  cast.finish();
  const rope=kit(root,'Швартовные тросы');
  const winches=[],falls=[];
  for(const s of [-1,1]){
    const x=reach-7,z=s*1.72;
    const fall=node(root,'Ветвь полиспаста',x,-1.34,z),chain=kit(fall,'Канат');
    chain.pipe([0,0,0],[0,-1,0],.038,ink);chain.finish();falls.push(fall);
    rope.pipe([x-.38,-1.34,z-.19],[x-.38,-1.34,z+.19],.38,gold);
    rope.bar([x-.38,-.96,z],[length-1,-.96,z],.05,ink);
    for(const a of [-.77,.77])rope.bar([x+a,-.46,z],[x+a,-6.45,z],.14,sea);
  }
  for(const z of [4,10]){
    const drum=node(root,'Кабестан',6,-1.4,z),f=kit(drum,'Цепной барабан');
    f.pipe([0,0,-1.26],[0,0,1.26],.71,ink);
    for(let j=-5;j<=5;j++)f.hoop(0,0,j*.16,1.52,.109,gold,'z');
    for(const s of [-1,1]){
      f.pipe([0,0,s*.94],[0,0,s*1.08],1.03,sea);
      f.bar([0,0,s*1.1],[.89,0,s*1.1],.115,sand);
      rope.bar([6,-1.13,z+s*1.24],[6,1.36,z+s*1.24],.18,iron);
    }
    f.finish();winches.push(drum);
    rope.bar([6,-.62,z],[-bay.start+18,-1,z],.081,ink);
    rope.bar([6,-2.13,z],[length-3,-3.25,2.9],.081,iron);
  }
  rope.finish();makeSolid(frame.finish());hull.finish();desk.finish();
  sign(cabin,'NORD   •   04',0,2.93,2.06,4.5,.51);
  sign(cabin,'DIEPPE   —   BOULOGNE',0,2.92,-2.49,5.54,.48);
  const panel=trimInstruments(cabin,moving);
  const lens=node(cabin,'Нити нивелира',4.24,1.6,.64),wires=kit(lens,'Окуляр');
  wires.hoop(0,0,0,.276,.021,ink,'x');
  wires.bar([0,-.139,0],[0,.139,0],.00081,ink);
  wires.bar([0,0,-.14],[0,0,.14],.00083,ink);
  wires.finish();
  const signal=semaphore(root,-1,0,3.6);
  return {tap:panel.tap,sectors:[[root,130,2200]],cameras(camera){
    camera('balance',root,[10,0,4],[25,10,26]);
    camera('trimCut',root,[reach-1,-1.46,0],[reach+6,3.9,11.4]);
    camera('trimDesk',cabin,[0,1.41,-1.48],[0,1.91,1.39]);
    camera('trimScope',cabin,[length-6,1.6,.64],[3.04,1.6,.64]);
  },update(id,dt){
    lens.setEnabled(id==='trimScope');
    if(id==='trimDesk')panel.update?.(trim,dt);
    const p=trim.post,scale=ore.line.scaling.x,delta=(scale-1)*ore.length;
    anchor.position.x=bay.start/scale;anchor.scaling.x=1/scale;
    shoe.position.x=length+delta;
    weights.position.y=-4.5+Math.max(-1.6,Math.min(1.6,delta/12));
    for(const m of falls)m.scaling.y=-weights.position.y-2.47;
    staff.position.y=3.05+trim.posts[4].level-trim.posts[3].level;
    for(const [m,east] of ironwork){
      m.scaling.x=1/scale;m.position.x=east?delta/scale:0;
    }
    ore.vehicle.scaling.x=1/scale;
    cover.setEnabled(id!=='trimCut');
    signal(!chain.life.press.pathFault,.05);
    for(const drum of winches)drum.rotation.z=trim.pull*9-delta*.48;
    const toggles=[p.auto,p.pump,!p.hold,p.drives[0].running,p.drives[1].running,trim.auto];
    moving.forEach((v,i)=>v.rotation.x=toggles[i]?-.43:.58);
    read(p.tons/300,.5+p.ram/.96,trim.draw/30);
  },panel(id,b,v){
    const p=trim.post,k=chain.life.press;
    const note=p.reason||(p.i===3||p.i===4?k.pathFault:'')||'Путь открыт';
    const name='Устойчивость · '+p.name;
    const nav=v('balance','Пролёт')+v('trimDesk','За пульт')+v('trimScope','Нивелир')+v('trimCut','Разрез');
    const load=fixed(p.tons)+' т · осадка '+cm(-p.z)+' · домкрат '+cm(p.ram)+' · путь '+cm(p.level);
    const bridge='Ход '+fixed(trim.stroke)+' / ±'+travel+' м · снос '+fixed(trim.shear)+' м · натяжение '+Math.round(trim.pull*100)+'%';
    if(id==='trimDesk')return [name+' · '+note,load,
      p.drives.map((d,i)=>'В'+(i+1)+' '+Math.round(d.rpm)+' об/мин').join(' · ')+' · '+Math.round(p.force)+' кН · '+Math.round(p.flow*3600)+' л/ч · депо '+Math.floor(chain.depot.store.diesel)+' л · сеть '+trim.draw+' кВт',
      b('previous','‹ Пост')+b('next','Пост ›')+b('isolate',p.hold?'Открыть':'Закрыть путь')+
      b('pump',p.pump?'Стоп насос':'Пуск насоса')+b('minus','−5 см')+b('plus','+5 см')+b('trim',p.auto?'На ручное':'Автоуровень')+
      p.drives.map((d,i)=>b(i?'second':'first','В'+(i+1)+(d.running?' · стоп':' · пуск'))).join('')+nav];
    const controls=b('pay','Травить')+b('wind','Выбирать')+b('winch',trim.auto?'Ручная лебёдка':'Автонатяжение');
    return [paper[id==='trimScope'?1:2]+' · '+(k.pathFault||'Дьеп — Булонь'),bridge,
      id==='trimScope'?'Превышение Булони '+cm(trim.posts[4].level-trim.posts[3].level):'Нагрузка Дьепа '+fixed(trim.posts[3].tons)+' т · '+(k.pathLimit<Infinity?'Ограничение '+Math.round(k.pathLimit*3.6)+' км/ч':'Ход по графику'),
      controls+nav+v('rail','Рудный поезд')+v('oiltrain','Цистерны')+v('honnef','Хоннеф')+v('signalbox','Диспетчер')];
  },dispose(){
    panel.dispose?.();
    for(const m of bay.pieces)m.setEnabled(true);
    for(const [m] of ironwork){m.scaling.x=1;m.position.x=0}
    ore.vehicle.scaling.x=1;anchor.dispose();
  }};
}
