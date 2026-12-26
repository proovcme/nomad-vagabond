import {worldLink,boardButton} from './worldLink.js';
import {craft} from '../park/serviceFleet.js';
import {paintTanker,supplyShip} from '../repairYard/models.js';
import {RepairYard,supplyRecord} from '../repairYard/state.js';
import {serviceCraft} from '../props/serviceCraft.js';
import {serviceSection} from './serviceSection.js';
import {shipWalk} from './shipWalk.js';
import {buildScout} from '../props/scoutCruiser.js';
import {deckReview} from './deckReview.js';
import {blueprint,drawings,registration,sheetURL,layer} from './fleetDrawing.js';
import {ballastButton} from './shipService.js';
import {galleryBar} from './galleryBar.js';
import {fleetScenes} from './fleetScenes.js';
import {sectionFor} from './fleetSections.js';
import {shipStage} from './shipStage.js';
import {moonPlate} from './moon.js';
import {createCruiserMaterials} from '../props/flightDeckCruiser.js';
import {buildCarrierGroup} from '../props/carrierGroup.js';
import {buildHeavyBattleship} from '../props/heavyBattleship.js';
import {buildHarbourShips,buildGrainTender} from '../props/harbourShips.js';
import {finishes} from '../props/islandStations.js';

const $=s=>document.querySelector(s);
const canvas=$('#model');
moonPlate($('.moon'));
const {scene,engine,camera,cruiser,draw}=shipStage(canvas);
scene.metadata.fleetExhibit=true;
createCruiserMaterials(scene);
const group=buildCarrierGroup(scene);
const [carrier,swift,escort,other]=group.ships;
other.setEnabled(false);
const [coaster,tug]=buildHarbourShips(scene);
const tender=buildGrainTender(scene,finishes(scene));
const battleship=buildHeavyBattleship(scene);
const service={},records={...craft,supply:supplyRecord};
const models=[
  ['carrier','Чайка','Авианосец «Чайка»',carrier,214.6,-2.59,13,'Воздушный аэродром конвоя по американскому эскизу S-584-183. Лифт разделяет высокий ангар крупных самолётов и низкий носовой ангар.'],
  ['colossus','Колосс','Линкор «Колосс»',battleship,250,-15.3,12,'Флагман тяжёлой эскадры. В основе британский проект N3 1921 года. Башенный мостик стоит перед средней башней, за ней расположены машины и котельные.'],
  ['cruiser','Бродяга','Крейсер, палуба и ангар',cruiser,199,-12.6,10,'Дом и мастерская пилота. Крейсер возит самолёты между островами и ремонтирует их в ангаре. За основу взят американский эскиз S-511-4 1939 года. Подъёмные винты придуманы для архипелага.'],
  ['destroyer','Эсминец','Эсминец преследования',escort,118,-3,9,'Быстроходный дозорный сопровождает «Чайку» и уходит вперёд на перехват. Силуэт основан на британском типе Tribal. Подводные обводы и отсеки реконструированы для игры.'],
  ['torpedo_boat','Стриж','Миноносец «Стриж»',swift,71,-.5,7.8,'Ближнее охранение караванов. «Стриж» проходит там, где большому кораблю тесно. Узкий корпус и силуэт с одной трубой подсмотрены у итальянских миноносцев типа Spica.'],
  ['coaster','Сухогруз','Каботажный сухогруз',coaster,66,0,10.8,'Возит муку и оборудование между Мельничной пристанью и заводским портом. Прототип — паровая лесовозная шхуна Wapama. Рубка у кормовой мачты оставляет длинную палубу для груза. Две стрелы позволяют разгружаться без берегового крана.'],
  ['tug','Буксир','Портовый буксир',tug,31.9,0,4.29,'Разворачивает сухогрузы у заводской стенки. Прототип — Eppleton Hall 1914 года. Два бортовых колеса вращаются с разной скоростью на повороте. За короткой рубкой оставлена открытая корма, чтобы трос свободно ходил по буксирной дуге.'],
  ['grain_tender','Катер','Рейдовый катер',tender,15.26,-.27,1.54,'Доставляет людей и мелкие грузы с Мельничной пристани на рейд. За основу взят 50-футовый паровой баркас с низкой кормовой рубкой по чертежу Нормана Оу.'],
  ['scout','Шквал','Крейсер «Шквал»',buildScout(scene),200,0,10,'Разведчик дальнего дозора по эскизу Wichita, вариант B. Самолёт возвращают на корму краном. Длина модели оценена по ватерлинии на эскизе от 2 ноября 1939 года.']
];
for(const [id,v] of Object.entries(craft)){
  const model=service[id]=serviceCraft(scene,id);
  if(id==='tanker')paintTanker(model.root);
  models.push([id,v.title,v.name,model.root,v.length,0,v.centre,v.caption]);
}
const supply=supplyShip(scene),supplyDemo=new RepairYard();
supplyDemo.voyage.kits=1;supplyDemo.voyage.drums=2;
let openSupply=false;
const run={
  id:'supply',order:'hold',
  get status(){return this.order==='wind'?'«Репер» · подъёмные винты на рабочем ходу':'«Репер» · груз закреплён · малый ход'},
  advance(dt){
    supplyDemo.time+=dt;
    supplyDemo.voyage.mode=this.order==='wind'?'sailing':'berth';
    supply.update(supplyDemo,openSupply,true,dt);
  }
};
service.supply={root:supply.root,interior:new BABYLON.TransformNode('Осмотр «Репера»',scene),run,
  cut(open){openSupply=open;this.render()},
  render(){supply.update(supplyDemo,openSupply,true,0)}
};
models.push(['supply',supplyRecord.title,supplyRecord.name,supply.root,supplyRecord.length,0,supplyRecord.centre,supplyRecord.caption]);
let deckTime=0;
let mode='whole',selected=0,zoom=1,span=1,height=1;
const params=new URLSearchParams(location.search);
const sections=new Map(),buttons=galleryBar(key=>{location.hash=key});
worldLink(()=>models[selected][0]);
if(params.has('airships')){
  $('h1').textContent='Дирижабли';
  for(const b of buttons)b.hidden=b.id!=='ship-airship';
  const akron=document.createElement('button');akron.textContent='USS Akron ↗';
  akron.onclick=()=>{location.href='src/content/aircraft.html?airships=1&mode=cut#akron'};
  $('nav').prepend(akron);
}
let section=null,frame=null,reading=null,selectedRoom=null;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stories={
  crew:'Двухъярусные койки собраны вдоль переборок. Между секциями остаются проходы к трапам.',
  tank:'Слева вода для балласта, справа запас топлива. При сливе насос вращается, уровень воды падает. Топливо остаётся в своей цистерне.',
  elevator:'Самолёт поднимается из ангара. В верхнем положении край площадки становится вровень с полётной палубой.',
  bank:'Резервная батарея питает освещение. Световые деления на панели показывают цикл зарядки.',
  dynamo:'Передача соединяет двигатель и динамо-машину. Цветные спицы помогают сравнить скорость шкивов.',
  winch:'Малый шкив приводит барабан лебёдки. Красная метка на тросе показывает, когда барабан меняет направление.',
  shaft:'Проследите за валом от машины до винта. Остановите привод и дождитесь выбега. В разрезе показана одна линия вала.',
  hangar:'Посмотрите, как биплан перемещается под фермами полётной палубы.',
  boiler:'Остановите и снова запустите установку. Сначала оживут вентиляторы, затем появится пламя.',
  motor:'Замедлите ход и проследите за поршнем. Шатун передаёт движение на кривошип.',
  turbine:'Жёлтым показан путь пара, голубым — возврат воды. После остановки ротор ещё вращается по инерции.',
  stores:'Ящики стоят ярусами на настиле над двойным дном. Поперечные связи удерживают груз.',
  hold:'Под палубой идёт грузовая тележка. Проследите за крюком и подвешенной к нему кладью.'
};
const show=fleetScenes(scene,camera,models,group.wing,$('#salvo'),still,()=>{
  if(section){
    $('#tour button').click();
    if(!section.state.speed)$('#speed').click();
    frame=null;zoom=1;camera.target.setAll(0);camera.radius=530;
  }
});
function tour(){
  const {entries,plants,state,tank}=section;
  const strip=$('#tour');
  strip.replaceChildren();
  const [,short,,,length,cx,cy]=models[selected],s=models[selected][3].scaling.x;
  function go(button,room){
    selectedRoom=room;
    if(checking)endCheck();
    show.reset();
    for(const {pod,side} of models[selected][3].paddles||[])pod.setEnabled(side<0||room?.type==='wheel');
    if(models[selected][0]==='tug'){
      for(const m of section.root.getChildMeshes())if(m.name==='tug steam')m.setEnabled(room?.type!=='wheel');
    }
    for(const {stand} of models[selected][3].antiAircraftMounts||[])stand.setEnabled(!room||stand.position.z<=0);
    for(const child of strip.children)if(!child.dataset.cmd)child.setAttribute('aria-pressed',String(child===button));
    const x=room?(room.type==='hangar'?13:room.x)*s-cx:0,y=room?room.y*s-cy:0;
    const padY=room?.type==='water'&&models[selected][0]==='colossus'?1.76:1.52;
    const target=room?Math.min(240,height/(room.h*s*padY),span/(Math.min(room.w,room.h*3.94)*s*1.24)):1;
    camera.radius=530;
    camera.alpha=room?1.46:Math.PI/2;camera.beta=room?1.475:Math.PI/2;
    if(room?.type.startsWith('watch')){camera.alpha=1.55;camera.beta=1.52}
    if(models[selected][0]==='surcouf'&&room?.type==='watch1'){camera.alpha=.97;camera.beta=1.13}
    if(room?.type==='steering'){camera.alpha=.95;camera.beta=.92}
    if(room?.type==='optics'){camera.alpha=2.51;camera.beta=1.19}
    frame={x,y,z:(room?.z||0)*s,zoom:target};
    button.scrollIntoView({block:'nearest',inline:'nearest'});
    const type=room?.type==='motor'&&plants.length?'turbine':room?.type;
    $('#room').textContent=room?short+' · '+button.textContent:models[selected][2]+' · '+length+' м';
    $('#caption').textContent=room?room.note||stories[type]:'Выберите отсек для осмотра. Внутреннее устройство воссоздано для игры.';
  }
  for(const room of [null,...entries]){
    const button=document.createElement('button');
    const siblings=entries.filter(q=>q.type===room?.type);
    button.textContent=room?room.name+(siblings.length>1?' '+(siblings.indexOf(room)+1):''):'Весь корабль';
    button.onclick=()=>go(button,room);
    if(room?.type==='tank')reading=ballastButton($('#drain'),tank,()=>{
      button.click();
      if(state.speed===0)$('#speed').click();
    });
    strip.append(button);
    if(!room)go(button,room);
  }
  const vessel=service[models[selected][0]];
  if(vessel){
    strip.append(boardButton(vessel.run.id));
    for(const [cmd,label] of Object.entries(records[vessel.run.id].actions)){
      const b=document.createElement('button');b.textContent=label;b.dataset.cmd=cmd;
      b.onclick=()=>{vessel.run.order=cmd;state.power=true;if(!state.speed)state.speed=1;sync()};
      strip.append(b);
    }
    reading=()=>{
      const msg=vessel.run.status;
      if($('#room').textContent!==msg)$('#room').textContent=msg;
    };
  }
  function sync(){
    $('#speed').textContent=state.speed===1?'Ход ×1':state.speed?'Ход ×¼':'Пауза';
    $('#start').textContent=state.power?'Остановить':'Запустить';
    if(vessel){
      $('#start').textContent=state.power?'Замереть':'Продолжить';
      for(const b of strip.querySelectorAll('[data-cmd]'))b.setAttribute('aria-pressed',String(b.dataset.cmd===vessel.run.order));
    }
    $('#flow').hidden=!plants.length;
    $('#flow').setAttribute('aria-pressed',String(state.flows));
  }
  $('#start').onclick=()=>{state.power=!state.power;if(!state.speed)state.speed=1;sync()};
  $('#flow').onclick=()=>{state.flows=!state.flows;sync()};
  $('#speed').onclick=()=>{state.speed=state.speed===1?.25:state.speed?0:1;sync()};
  sync();
}
const diagram=document.createElement('canvas');
diagram.id='station-plan';diagram.hidden=true;canvas.after(diagram);
const topView=i=>!!i&&!layer(drawings[models[selected][0]],i).side;
function resetLayer(){
  diagram.hidden=true;
  document.body.classList.remove('port-sheet','station-view');
}
let sheet=null,overlay=false,checking=false,part=0,panX=0,panY=0,drag=null;
const register=registration(index=>{
  if(index<0){
    if(checking)endCheck();
    else {overlay=false;labels()}
    return;
  }
  if(section&&topView(part)!==topView(index)){
    if(topView(index)){section.restore();section.root.setEnabled(false)}
    else {section.root.setEnabled(true);section.reveal()}
  }
  part=index;panX=panY=0;
  labels(false);
});
function airframe(visible){
  const model=models[selected][3];
  for(const m of model.getChildMeshes())if(/^(lift(Gearboxes|Propeller|Support)|tenderLiftPropeller)/.test(m.name))m.setEnabled(visible);
}
function verificationURL(enabled){
  const url=new URL(location.href);
  if(enabled)url.searchParams.set('verify','');else url.searchParams.delete('verify');
  history.replaceState(null,'',url);
}
function endCheck(){
  resetLayer();
  if(topView(part)){section.root.setEnabled(true);section.reveal()}
  for(const m of section.root.getChildMeshes()){
    const texture=m.material?.diffuseTexture;
    if(texture instanceof BABYLON.DynamicTexture)texture.uScale=1;
  }
  verificationURL(false);airframe(true);
  checking=false;sheet=null;part=0;zoom=1;
  register(null);$('#blueprint').hidden=true;
  document.body.classList.remove('review');
  camera.lowerBetaLimit=.06;camera.attachControl(canvas,false);
  camera.inputs.removeByType('ArcRotateCameraMouseWheelInput');
  $('#tour button').click();
}
function labels(reset=true){
  const key=models[selected][0],data=drawings[key];
  const together=overlay||checking;
  if(reset){part=0;register(together?data:null)}
  resetLayer();
  const info=layer(data,part);
  document.body.classList.toggle('port-sheet',!!info.port);
  if(info.level!=null){
    deckReview(diagram,key,models[selected][3],info.level);
    document.body.classList.add('station-view');diagram.hidden=false;
  }
  if(section)for(const m of section.root.getChildMeshes()){
    const texture=m.material?.diffuseTexture;
    if(texture instanceof BABYLON.DynamicTexture)texture.uScale=info.port?1:-1;
  }
  $('#overlay').hidden=checking;
  $('#overlay').textContent=overlay?'Разнести профили':'Наложить чертёж';
  $('#overlay').setAttribute('aria-pressed',String(overlay));
  $('#room').textContent=models[selected][1]+' · '+data.caption;
  const caution={
    colossus:'Поздняя реконструкция. Расположение кают условное.',
    carrier:'Эскиз проекта. Оснащение помещений восстановлено по аналогам.',
    scout:'Эскиз проекта. Длина корпуса оценена по ватерлинии.',
    destroyer:'Силуэт над водой. Днище и помещения на листе не показаны.',
    torpedo_boat:'Справочный силуэт. Внутренние помещения на листе не показаны.',
    coaster:'Обмеры Wapama. Положение рабочего люка изменено под портовый кран.',
    tug:'Обмеры HAER. На профиле нос направлен влево.',
    grain_tender:'Авторская разметка обводов. Интерьер восстановлен частично.'
  };
  const how=info.level!=null?'Полосы показывают длину отсеков модели. Ширина помещений условная. ':
    topView(part)?'Вид сверху. Совмещение по длине и оси корпуса. ':'Совмещение по длине и высотной отметке. ';
  $('#caption').textContent=how+caution[key];
  $('#prototype').href=sheetURL(data);
}
$('#overlay').onclick=()=>{overlay=!overlay;labels()};
$('#verify').onclick=()=>{
  if(checking){endCheck();return}
  $('#tour button').click();frame=null;zoom=1;camera.target.setAll(0);
  panX=panY=0;checking=true;verificationURL(true);airframe(false);
  const [key,,,,length]=models[selected];
  sheet=blueprint($('#blueprint'),key,length);
  camera.detachControl();$('#blueprint').hidden=false;
  document.body.classList.add('review');
  labels();
};
function cruiserCut(drawing=false,verify=false){
  location.replace('src/content/cruiser.html?from=fleet'+(params.has('atlas')?'&atlas':'')+(drawing?'#drawing':verify?'#verify':''));
}
function view(next){
  const keyName=models[selected][0],vessel=service[keyName];
  if(vessel&&next==='drawing')next='cut';
  $('#drawing').hidden=$('#aboard').hidden=!!vessel;
  $('#record').textContent=vessel?'Источник ↗':'В атласе ↗';
  reading=null;
  if(['cut','drawing'].includes(next)&&selected===2){cruiserCut(next==='drawing');return}
  if(checking)endCheck();
  airframe(true);panX=panY=0;mode=next;zoom=1;register(null);
  const url=new URL(location.href);
  url.searchParams.delete('verify');url.searchParams.delete('cut');url.searchParams.delete('mode');
  if(mode==='cut')url.searchParams.set('cut','');
  else if(mode!=='whole')url.searchParams.set('mode',mode);
  history.replaceState(null,'',url);
  show.reset();
  if(section)for(const {stand} of section.root.parent.antiAircraftMounts||[])stand.setEnabled(true);
  section?.root.setEnabled(false);
  section?.restore();
  section=null;
  scene.clipPlane=null;
  document.body.classList.toggle('section',mode==='cut');
  frame=null;
  for(const id of ['#tour','#start','#speed','#flow','#drain'])$(id).hidden=mode!=='cut';
  show.select(selected,mode);
  const pair=mode==='pair',perspective=mode==='whole',drawing=mode==='drawing';
  document.body.classList.toggle('compare',drawing);
  document.body.classList.remove('register');
  resetLayer();sheet=null;overlay=false;part=0;
  $('#blueprint').hidden=$('#overlay').hidden=!drawing;
  $('#prototype').hidden=!drawing;
  $('#verify').hidden=!!vessel||mode!=='cut';
  if(vessel)$('#drain').hidden=true;
  if(drawing)camera.detachControl();else camera.attachControl(canvas,false);
  camera.inputs.removeByType('ArcRotateCameraMouseWheelInput');
  document.body.classList.toggle('paired',pair);
  for(const node of document.querySelectorAll('.switch button:not(#aboard)'))node.setAttribute('aria-pressed',String(node.id===mode));
  const [,label,title,,length,,,note]=models[selected];
  const ref=selected===2?0:2;
  for(const [i,[,,,model,,cx,cy]] of models.entries()){
    model.setEnabled(i===selected||pair&&i===ref);
    model.position.set(-cx,-cy+(pair?(i===selected?36:-36):0),0);
    buttons[i].setAttribute('aria-pressed',String(i===selected));
    if(i===selected)buttons[i].scrollIntoView({block:'nearest',inline:'nearest'});
  }
  camera.radius=530;camera.target.setAll(0);
  camera.alpha=perspective?1.14:Math.PI/2;camera.beta=perspective?1.27:Math.PI/2;
  if(perspective&&selected===1){camera.alpha=2.24;camera.beta=1.405}
  camera.lowerBetaLimit=.06;camera.upperBetaLimit=3.08;
  span=(pair?Math.max(length,models[ref][4]):length)*1.14;
  height=pair?139:Math.max(length*.32,([70,70,55,40,30,44,23,10,65,31,21,36,16][selected]??0));
  $('#room').textContent=(selected===2?'Крейсер «Бродяга»':title)+' · '+length+' м';
  $('#caption').textContent=pair?'Сверху — '+label+' · '+length+' м. Снизу — '+models[ref][1]+' · '+models[ref][4]+' м. Масштаб одинаковый.':note;
  if(mode==='cut'){
    if(!sections.has(selected))sections.set(selected,vessel?serviceSection(vessel,records[keyName]):sectionFor(models[selected][0],models[selected][3]));
    section=sections.get(selected);section.root.setEnabled(true);
    if(still)section.state.speed=0;
    section.reveal();
    tour();
    camera.beta=camera.alpha=Math.PI/2;
  }
  if(drawing){
    airframe(false);
    const [key]=models[selected];
    sheet=blueprint($('#blueprint'),key,length);
    labels();
  }
  $('#record').href=vessel?records[keyName].url:'src/content/atlas.html?card='+encodeURIComponent(title);
}
function select(){
  const index=models.findIndex(([id])=>id===location.hash.slice(1));
  const verify=checking||new URLSearchParams(location.search).has('verify');
  if(checking)endCheck();
  airframe(true);
  selected=index===-1?2:index;
  if(verify&&selected===2){cruiserCut(false,true);return}
  view(mode);
  if(verify&&section&&selected!==2&&!service[models[selected][0]])$('#verify').click();
}
window.addEventListener('hashchange',select);
if(params.has('cut'))mode='cut';
else if(['pair','side','drawing'].includes(params.get('mode')))mode=params.get('mode');
select();
for(const node of document.querySelectorAll('.switch button:not(#aboard)'))node.onclick=()=>view(node.id);
const scale=f=>{frame=null;zoom=Math.min(240,Math.max(.7,zoom*f))};
$('#plus').onclick=()=>scale(1.25);
$('#minus').onclick=()=>scale(.8);
$('#home').onclick=()=>view('whole');
function close(){
  if(params.has('atlas'))location.href='src/content/atlas.html?card='+encodeURIComponent(models[selected][2]);
  else if(parent!==window)parent.postMessage('nomad:close-section',location.origin);
  else location.href='./';
}
$('#exit').onclick=close;
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(checking)endCheck();else close()}
  if(e.key==='Home')view('whole');
  if(e.key==='+'||e.key==='=')scale(1.25);
  if(e.key==='-')scale(.8);
});
camera.pinchToPanMaxDistance=0;camera.useNaturalPinchZoom=true;
canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-Math.sign(e.deltaY)*.14))},{passive:false});

canvas.addEventListener('pointerdown',e=>{
  frame=null;
  if(!sheet)return;
  drag={x:e.clientX-panX,y:e.clientY-panY};
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(!drag||!sheet)return;
  panX=e.clientX-drag.x;panY=e.clientY-drag.y;
});
canvas.addEventListener('lostpointercapture',()=>{drag=null});
const walk=shipWalk(engine,()=>({
  key:models[selected][0],
  room:section?selectedRoom:null
}));
engine.runRenderLoop(()=>{
  const dt=Math.min(.09,engine.getDeltaTime()*.001);
  if(walk.frame(dt))return;
  if(frame){
    const t=still?1:1-Math.exp(-dt*9);
    const p=camera.target;
    p.x+=(frame.x-p.x)*t;p.y+=(frame.y-p.y)*t;p.z+=(frame.z-p.z)*t;
    zoom+=(frame.zoom-zoom)*t;
    if(Math.abs(zoom-frame.zoom)+Math.abs(p.x-frame.x)+Math.abs(p.y-frame.y)+Math.abs(p.z-frame.z)<.001)frame=null;
  }

  const model=service[models[selected][0]];
  if(model&&!section&&!still){model.run.advance(dt);model.render()}
  if(selected===0&&sheet)carrier.updateCrane(0);
  else if(!section&&selected===0&&!still)carrier.updateCrane(deckTime+=dt);
  if(section&&!sheet){section.update(dt);reading?.()}
  else if(!still)for(const model of models)if(model[3].isEnabled())model[3].shafts?.update(dt,1);
  if(sheet){
    const aspect=innerWidth/innerHeight;
    const [key,,,model,length,cx,cy]=models[selected],data=drawings[key];
    const together=checking||overlay;
    const info=layer(data,part),top=topView(part);
    const h=top?length*(key==='tug'?.89:.54):height*(together?1.98:3.64);
    const width=Math.max(span,h*aspect)/zoom;
    const unit=innerWidth/width;
    camera.radius=530;camera.alpha=Math.PI/2;
    camera.lowerBetaLimit=0;camera.beta=top?.00001:Math.PI/2;
    const center=innerHeight*(together?.434:.582);
    const delta=(center+panY-innerHeight*.5)/unit;
    camera.target.set((info.port?-panX:panX)/unit,top?0:delta,top?-delta:0);
    if(!diagram.hidden){
      diagram.style.width=unit*length+'px';
      diagram.style.left=innerWidth/2+panX+'px';
      diagram.style.top=center+panY+'px';
    }
    const datum=cy-data.datum[1]*model.scaling.y;
    sheet(unit,innerWidth/2+panX,panY+(together?center:innerHeight*.287)+(top?0:datum*unit),part);
    draw(width,width/aspect,0);
    if(!$('#status').hidden&&scene.getActiveMeshes().length)$('#status').hidden=true;
    return;
  }
  const pinch=Math.min(5,Math.max(.7,530/camera.radius));
  camera.radius=530/pinch;
  const factor=show.update(dt*(section?.state.speed??1));
  draw(span*factor/zoom/pinch,height*factor/.53/zoom/pinch,still?0:dt);
  if(!$('#status').hidden&&scene.getActiveMeshes().length)$('#status').hidden=true;
});
window.addEventListener('pagehide',()=>engine.dispose(),{once:true});
