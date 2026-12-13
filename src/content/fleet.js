import {blueprint} from './fleetDrawing.js';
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
const models=[
  ['carrier','Чайка','Авианосец «Чайка»',carrier,259,-3.1,13,'Плавучий аэродром конвоя. «Чайка» поднимает разведчиков и принимает самолёты с дальних маршрутов. За основу взяли ангар и боковую надстройку британского Ark Royal.'],
  ['colossus','Колосс','Линкор «Колосс»',battleship,237,-14.5,12,'Флагман тяжёлой эскадры прикрывает караваны у проливов. Силуэт навеян британскими линкорами Nelson и Rodney. Вся носовая группа вынесена перед мостиком, высокая рубка сдвинута к корме.'],
  ['cruiser','Бродяга','Крейсер, палуба и ангар',cruiser,199,-12.6,10,'Дом и мастерская пилота. Крейсер возит самолёты между островами и ремонтирует их в ангаре. За основу взят американский эскиз S-511-4 1939 года. Подъёмные винты придуманы для архипелага.'],
  ['destroyer','Эсминец','Эсминец преследования',escort,118,-3,6,'Быстроходный дозорный сопровождает «Чайку» и уходит вперёд на перехват. Обводы корпуса взяты с теоретического чертежа британских эсминцев типа Tribal.'],
  ['torpedo_boat','Стриж','Миноносец «Стриж»',swift,71,-.5,4,'Ближнее охранение караванов. «Стриж» проходит там, где большому кораблю тесно. Узкий корпус и силуэт с одной трубой подсмотрены у итальянских миноносцев типа Spica.'],
  ['coaster','Сухогруз','Каботажный сухогруз',coaster,50,0,3,'Возит муку и оборудование между Мельничной пристанью и заводским портом. Ориентиром послужил британский каботажник St Clement верфи Hall Russell. Две стрелы позволяют разгружаться без берегового крана.'],
  ['tug','Буксир','Портовый буксир',tug,22,0,2,'Разворачивает сухогрузы у заводской стенки. Образец — британский буксир Challenge 1931 года. За короткой рубкой оставлена открытая корма, чтобы трос свободно ходил по буксирной дуге.'],
  ['grain_tender','Катер','Рейдовый катер',tender,15,0,1.3,'Доставляет людей и мелкие грузы с Мельничной пристани на рейд. Пропорции выбраны по музейной модели парового катера из Гринвича. Корму отвели под грузовую площадку.']
];
let mode='whole',selected=0,zoom=1,span=1,height=1;
const params=new URLSearchParams(location.search);
const sections=new Map(),buttons=galleryBar(key=>{location.hash=key});
let section=null,frame=null,reading=null;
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
  shop:'Ярусы мастерской разделены настилами. У переборок стоят верстаки с ящиками для инструмента.',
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
    show.reset();
    for(const child of strip.children)child.setAttribute('aria-pressed',String(child===button));
    const x=room?(room.type==='hangar'?-10.8:room.x)*s-cx:0,y=room?room.y*s-cy:0;
    const target=room?Math.min(240,height/(room.h*s*1.52),span/(Math.min(room.w,room.h*3.94)*s*1.24)):1;
    camera.radius=530;
    camera.alpha=room?1.46:Math.PI/2;camera.beta=room?1.475:Math.PI/2;
    frame={x,y,zoom:target};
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
  function sync(){
    $('#speed').textContent=state.speed===1?'Ход ×1':state.speed?'Ход ×¼':'Пауза';
    $('#start').textContent=state.power?'Остановить':'Запустить';
    $('#flow').hidden=!plants.length;
    $('#flow').setAttribute('aria-pressed',String(state.flows));
  }
  $('#start').onclick=()=>{state.power=!state.power;if(!state.speed)state.speed=1;sync()};
  $('#flow').onclick=()=>{state.flows=!state.flows;sync()};
  $('#speed').onclick=()=>{state.speed=state.speed===1?.25:state.speed?0:1;sync()};
  sync();
}
let sheet=null,overlay=false,historical=false;
function labels(){
  const data=models[selected];
  $('#overlay').textContent=overlay?'Разнести профили':'Наложить чертёж';
  $('#overlay').setAttribute('aria-pressed',String(overlay));
  $('#prototype').textContent=historical?'Схема модели':'Прототип';
  $('#caption').textContent=historical?(data[0]==='destroyer'?'Исторический профиль Tribal':'Справочный силуэт HMS Nelson')+' · Масштаб подогнан по длине корпуса.':
    'Рабочая схема игровой модели. Поперечные линии показывают сечения корпуса. Цена деления '+(data[4]/10).toLocaleString('ru')+' м.';
  document.body.classList.toggle('register',overlay);
}
$('#overlay').onclick=()=>{overlay=!overlay;labels()};
$('#prototype').onclick=()=>{historical=!historical;labels()};
function cruiserCut(drawing=false){
  location.replace('src/content/cruiser.html?from=fleet'+(params.has('atlas')?'&atlas':'')+(drawing?'#drawing':''));
}
function view(next){
  if(['cut','drawing'].includes(next)&&selected===2){cruiserCut(next==='drawing');return}
  mode=next;zoom=1;
  const url=new URL(location.href);
  url.searchParams.delete('cut');url.searchParams.delete('mode');
  if(mode==='cut')url.searchParams.set('cut','');
  else if(mode!=='whole')url.searchParams.set('mode',mode);
  history.replaceState(null,'',url);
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
  sheet=null;overlay=historical=false;
  $('#blueprint').hidden=$('#overlay').hidden=!drawing;
  $('#prototype').hidden=!drawing||![1,3].includes(selected);
  if(drawing)camera.detachControl();else camera.attachControl(canvas,false);
  camera.inputs.removeByType('ArcRotateCameraMouseWheelInput');
  document.body.classList.toggle('paired',pair);
  for(const node of document.querySelectorAll('.switch button'))node.setAttribute('aria-pressed',String(node.id===mode));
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
  height=pair?139:Math.max(length*.32,[70,70,55,36,23,23,16,9][selected]);
  $('#room').textContent=(selected===2?'Крейсер «Бродяга»':title)+' · '+length+' м';
  $('#caption').textContent=pair?'Сверху — '+label+' · '+length+' м. Снизу — '+models[ref][1]+' · '+models[ref][4]+' м. Масштаб одинаковый.':note;
  if(mode==='cut'){
    if(!sections.has(selected))sections.set(selected,sectionFor(models[selected][0],models[selected][3]));
    section=sections.get(selected);section.root.setEnabled(true);
    if(still)section.state.speed=0;
    section.reveal();
    tour();
    camera.beta=camera.alpha=Math.PI/2;
  }
  if(drawing){
    const [key,,,model]=models[selected];
    sheet=blueprint($('#blueprint'),model,length,[1,3].includes(selected)?key:null);
    labels();
  }
  $('#record').href='src/content/atlas.html?card='+encodeURIComponent(title);
}
function select(){
  const index=models.findIndex(([id])=>id===location.hash.slice(1));
  selected=index===-1?2:index;
  view(mode);
}
window.addEventListener('hashchange',select);
if(params.has('cut'))mode='cut';
else if(['pair','side','drawing'].includes(params.get('mode')))mode=params.get('mode');
select();
for(const node of document.querySelectorAll('.switch button'))node.onclick=()=>view(node.id);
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
  if(e.key==='Escape')close();
  if(e.key==='Home')view('whole');
  if(e.key==='+'||e.key==='=')scale(1.25);
  if(e.key==='-')scale(.8);
});
camera.pinchToPanMaxDistance=0;camera.useNaturalPinchZoom=true;
canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-Math.sign(e.deltaY)*.14))},{passive:false});

canvas.addEventListener('pointerdown',()=>{frame=null});
engine.runRenderLoop(()=>{
  const dt=Math.min(.09,engine.getDeltaTime()*.001);
  if(frame){
    const t=still?1:1-Math.exp(-dt*9);
    const p=camera.target;
    p.x+=(frame.x-p.x)*t;p.y+=(frame.y-p.y)*t;
    zoom+=(frame.zoom-zoom)*t;
    if(Math.abs(zoom-frame.zoom)+Math.abs(p.x-frame.x)+Math.abs(p.y-frame.y)<.001)frame=null;
  }

  if(section){section.update(dt);reading?.()}
  else if(!still)for(const model of models)if(model[3].isEnabled())model[3].shafts?.update(dt,1);
  if(sheet){
    const aspect=innerWidth/innerHeight;
    const h=height*(overlay?1.86:3.26);
    const width=Math.max(span,h*aspect)/zoom;
    const unit=innerWidth/width;
    camera.radius=530;camera.alpha=camera.beta=Math.PI/2;
    camera.target.set(0,(overlay?-.043:.084)*innerHeight/unit,0);
    sheet(unit,(overlay?.457:.292)*innerHeight,historical);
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
