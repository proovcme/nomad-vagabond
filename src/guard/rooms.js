import {kit,node,sign,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {instruments} from '../props/engraved.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {shine} from '../under/town.js';
import {plotInstrument} from './plotting.js';
import {coastline} from './coast.js';

export const nightViews={chlDesk:'Chain Home Low',earDesk:'Слушатель Денжа',filterRoom:'Фильтр · Дувр',vectorDesk:'Радионаведение',chl:'Антенна CHL',mirrors:'Зеркала Денжа',shadowRock:'Остров Страж',filterCut:'Фильтр в разрезе',nightCab:'Сова · И-16'};
const desks=['chlDesk','earDesk','filterRoom','vectorDesk'];
function handset(g,x,z){
  g.box(x,.97,z,.34,.19,.28,ink);
  g.pipe([x,1.05,z],[x,1.075,z],.106,gold);
  for(let i=0;i<10;i++)g.oval(x+Math.sin(.628*i)*.076,1.078,z+Math.cos(.628*i)*.076,.021,.012,.021,ink);
  g.bar([x-.17,1.17,z-.12],[x+.17,1.17,z-.12],.052,ink);
  for(const d of [-1,1])g.pipe([x+d*.16,1.11,z-.12],[x+d*.16,1.19,z-.12],.069,ink);
}
function cabin(base,x,y,z,name,staff){
  const n=node(base,name,x,y,z),shell=node(n,'Кровля'),g=kit(n,name),r=kit(shell,'Перекрытие');
  g.box(0,-.17,0,9,.34,6,iron);
  if(staff){
    for(let i=0;i<18;i++)g.box(0,.026,-2.82+i*.33,8.94,.04,.325,i%3?'#765239':'#825c40');
    for(let i=0;i<4;i++)g.box(0,.056,1+i*.36,4.92,.025,.345,'#425252');
    for(const d of [-1,1]){
      g.box(d*2.39,.075,1.53,.042,.016,1.41,gold);
      g.box(d*3.59,.48,1.51,.83,.97,.76,rust);
      for(let j=0;j<4;j++)g.box(d*3.59,j*.21+.21,1.91,.25,.056,.055,gold);
    }
  }
  g.box(0,1.68,-2.89,9,3.38,.22,sea);
  r.box(0,3.53,0,9.5,.4,6.31,ink);
  for(const d of [-1,1]){
    r.box(4.41*d,1.72,0,.2,3.44,6,iron);
    r.box(2.69*d,1.72,2.9,3.6,3.44,.2,sea);
    for(let i=0;i<3;i++){
      r.box(4.54*d,1.8,i*1.77-1.77,.1,1.39,1.45,ink);
      r.box(4.62*d,1.8,i*1.77-1.77,.07,1.39,.06,sand);
    }
    g.box(4*d,1.7,-2.57,.79,3.4,.51,ink);
    for(let i=0;i<11;i++)g.box(4*d,.26+.29*i,-2.29,.61,.16,.07,i%4?iron:gold);
    for(const a of [-1,1])g.box(d*3.13,-y*.5-.4,a*2,.59,Math.max(.5,y),.64,sea);
  }
  g.box(0,3.18,-.21,6,.12,.19,sand);
  for(let j=0;j<14;j++){
    const u=j*.51-3.32;
    g.box(u,1.71,-2.7,.49,2.58,.12,ink);
    for(let i=0;i<8;i++)g.oval(u,1.14+i*.206,-2.57,.069,.069,.069,i%3?gold:red);
  }
  g.box(0,.81,-.78,8,.12,1.49,rust);
  for(const x of [-3.6,-.18,.18,3.6])g.box(x,.4,-.78,.11,.82,1.29,iron);
  for(const x of [-2.7,2.7]){
    handset(g,x,-.53);g.box(x+.52,.89,-.59,.48,.037,.58,sand);
    for(let i=0;i<4;i++)g.box(x+.52,.914,-.69+.07*i,.37,.01,.012,ink);
    g.pipe([x,1,-1.23],[x,1.86,-1.23],.024,gold);
    g.bar([x,1.86,-1.23],[x,1.97,-.66],.05,rust);
    g.pipe([x-.26,1.94,-.66],[x+.26,1.94,-.66],.136,sea);
    g.box(x,1.82,-.66,.47,.035,.15,sand);
  }
  r.finish();g.finish();sign(shell,name,0,2.76,3.03,3.28,.51);
  const crew=staff?[-2.65,2.65].map((x,i)=>{
    const a=buildGroundCrew(n,'Планшетистка '+i,i,'dispatch',{character:i?'editor':'alice'});
    a.root.position.set(x,0,.19);a.root.rotation.y=Math.PI;return a;
  }):[];
  return {n,shell,crew};
}
function machine(room,x,id,views,owned){
  const base=node(room.n,id,x,0,-1.18),g=kit(base,'Связь');
  g.box(0,1.53,-.25,2.03,1.32,.48,ink);
  g.box(0,1.62,0,1.8,.96,.08,rust);
  g.box(0,.995,.12,1.98,.25,.29,sea);
  for(const d of [-1,1]){
    for(let i=0;i<4;i++)g.pipe([d*.95,1.28+i*.23,0],[d*.95,1.28+i*.23,.11],.051,i===3?red:gold);
    g.bar([d*.92,1.17,-.29],[d*.92,2.29,-.29],.03,sand);
  }
  g.finish();
  views[id]=[base,[0,1.48,0],[0,1.51,1.64]];
  const keys=[],pick=instruments(base),paint=pick.plate('Латунные клавиши',0,1.006,.277,1.94,.207,keys);
  owned.push(pick);
  return {base,tap:pick.tap,set(actions){
    keys.splice(0,keys.length,...actions.map(a=>a[0]));
    paint(actions.map(a=>a[1]));
  }};
}
function actions(id,s){
  const w=s.watch;
  const start=['nightRaid','НОЧНОЙ РЕЙД'],filter=['filterRoom','ФИЛЬТР'],chl=['chlDesk','CHL'],ear=['earDesk','СЛУХ'],vector=['vectorDesk','РАДИО'];
  const first=s.active?filter:start;
  if(id==='chlDesk')return [first,['scan',w.motor?'СТОП':'ПУСК'],ear,['chl','АНТЕННА'],s.active?vector:filter];
  if(id==='earDesk')return [first,['hornLeft','− 2°'],['hornRight','+ 2°'],['focusEar',w.follow?'ВРУЧНУЮ':'АВТО'],['mirrors','ЗЕРКАЛА']];
  if(id==='filterRoom')return [s.active?['mergePlot',w.joined?'СВЕДЕНО':'СВЕСТИ']:start,chl,ear,vector,['hqBoard','ШТАБ']];
  if(w.pilot&&!w.guide&&!s.result)return [['port10','− 10°'],['star10','+ 10°'],['guide','АВТО'],['radioLink',w.channel?'РАДИО ВЫКЛ':'РАДИО ВКЛ'],['nightCab','К ПИЛОТУ']];
  return [s.active?w.guide?['holdCourse','ВРУЧНУЮ']:['guide','НАВЕСТИ']:start,['radioLink',w.channel?'РАДИО ВЫКЛ':'РАДИО ВКЛ'],filter,w.pilot?['nightCab','К ПИЛОТУ']:chl];
}
export function nightRooms(world,root,pier,views,owned,s){
  const B=BABYLON,scene=root.getScene(),coast=coastline(world,root,views,s.watch,owned);
  const low=cabin(root,-280,0,74,'C H L',false),ear=cabin(root,-185,0,95,'Д Е Н Ж',false);
  const hall=cabin(pier,14,9,47,'Ф И Л Ь Т Р',true);
  owned.push({dispose:()=>hall.n.dispose()});
  const consoles={};
  const canopy=node(views.nightCab[0],'Рамка фонаря',1.72,.775,0);
  canopy.rotation.y=Math.PI/2;
  const frame=kit(canopy,'Приборная доска');
  frame.box(0,-.076,0,.92,.21,.08,ink);
  for(const d of [-1,1]){
    frame.bar([d*.45,0,0],[d*.33,.52,-.1],.022,iron);
    frame.bar([d*.33,.52,-.1],[0,.66,-.12],.024,iron);
    frame.bar([d*.45,0,0],[d*.49,0,1.07],.029,rust);
    frame.hoop(d*.314,-.105,.056,.133,.009,gold,'z');
    frame.bar([d*.314,-.105,.056],[d*.34,-.065,.056],.007,sand);
  }
  frame.finish();
  const pilot=instruments(canopy),placard=pilot.plate('Колодка переговорного устройства',0,-.018,.047,.78,.083,['vectorDesk']);
  owned.push(pilot);
  for(const [i,id] of desks.entries())consoles[id]=machine([low,ear,hall,hall][i],[0,0,-1.05,1.05][i],id,views,owned);
  views.filterCut=[hall.n,[0,1.18,-.57],[3.62,4.59,6.38]];
  const face=B.MeshBuilder.CreatePlane('Операторская шкала',{width:1.72,height:.86},scene);
  face.parent=low.n;face.rotation.y=Math.PI;face.position.set(0,1.62,.043);
  const m=shine(face,'Подсветка',0,0,0,owned);
  const tex=m.emissiveTexture=new B.DynamicTexture('Береговая сеть',{width:1024,height:512},scene,false);
  owned.push(tex);
  tex.level=1.48;
  const g=tex.getContext();g.setTransform(-1,0,0,1,1024,0);
  const extra=face.clone('Второй пост');
  extra.parent=consoles.vectorDesk.base;
  const lamp=shine(extra,'Свет наводчика',0,0,0,owned);
  const aux=lamp.emissiveTexture=new B.DynamicTexture('Вторая шкала',{width:512,height:256},scene,false);
  owned.push(aux);
  const paper=aux.getContext();paper.setTransform(-.5,0,0,.5,512,0);
  let last='';
  return {coast,tap:(e,id)=>id==='nightCab'?pilot.tap(e):consoles[id]?.tap(e),
    update(id,t){
      coast.pose();
      const cut=id==='filterCut';
      hall.shell.setEnabled(!cut);
      for(const [i,a] of hall.crew.entries()){
        a.root.setEnabled(cut||id==='filterRoom'||id==='vectorDesk');
        if(a.root.isEnabled())poseGroundCrew(a,t,0,false,{beat:(t+i*3)%6,duration:4,lookDown:.4});
      }
      canopy.setEnabled(id==='nightCab');
      if(id==='nightCab')placard([(!s.watch.pilot?'ДЕЖУРСТВО':!s.watch.link?'РАДИО ОТКЛЮЧЕНО':s.watch.radio||'ПРИЁМ')+'    /    К ПУЛЬТУ']);
      const q=consoles[cut?'filterRoom':id];
      extra.setEnabled(cut);
      face.setEnabled(!!q);
      if(!q&&!cut)return;
      const key=[id,Math.floor(t*8),s.active,s.watch.joined,s.watch.motor,s.watch.horn.toFixed(0),s.watch.channel,s.watch.guide].join();
      if(last===key)return;
      last=key;
      if(cut){
        consoles.vectorDesk.set(actions('vectorDesk',s));
        plotInstrument(paper,s,'vectorDesk');aux.update();
        id='filterRoom';
      }
      face.parent=q.base;q.set(actions(id,s));plotInstrument(g,s,id);tex.update();
    }};
}
