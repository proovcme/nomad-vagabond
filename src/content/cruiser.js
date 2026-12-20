import {worldLink} from './worldLink.js';
import {shipWalk} from './shipWalk.js';
import {HANGAR_FLEET_BAYS,hangarAirframes} from './hangarAirframes.js';
import {registration} from './fleetDrawing.js';
import {ballastButton} from './shipService.js';
import {galleryBar} from './galleryBar.js';
import {moonPlate} from './moon.js';
moonPlate(document.querySelector('.moon'));
import {islandZ} from './cruiserBridge.js';
import {installInspector} from '../debug/depthInspector.js';
import {atlasHull,hangar,liftX,cargoX,cargoZ,deck} from './cruiserHull.js';
import {demonstrations} from './cruiserActions.js';
import {buildSection} from './cruiserSection.js';
const $ = selector => document.querySelector(selector);
const canvas = $('#model'), sources = $('dialog');
const params=new URLSearchParams(location.search);
const fromAtlas=['book','atlas'].includes(params.get('from'));
function gallery(key,mode){
  const query=new URLSearchParams();
  if(mode==='cut'){query.set('cut','');if(document.body.classList.contains('review'))query.set('verify','')}
  else if(mode!=='whole')query.set('mode',mode);
  if(fromAtlas||params.has('atlas'))query.set('atlas','');
  location.replace('src/content/fleet.html?'+query+'#'+key);
}
const fleetButtons=galleryBar(key=>{
  if(key!=='cruiser')gallery(key,document.body.classList.contains('compare')?'drawing':'cut');
  else $('#home').click();
});
worldLink(()=>'cruiser');
for(const button of fleetButtons)button.setAttribute('aria-pressed',String(button.id==='ship-cruiser'));
function close() {
  if (sources.open) sources.close();
  else if(params.has('atlas'))location.replace('src/content/atlas.html?fleet');
  else if (params.get('from')==='book')history.back();
  else if (parent !== window) parent.postMessage('nomad:close-section',location.origin);
  else location.assign(fromAtlas?'src/content/atlas.html?card='+encodeURIComponent('Крейсер, палуба и ангар'):'./');
}
$('#exit').onclick = close;
$('#sources').onclick = () => sources.showModal();
$('#dismiss').onclick = () => sources.close();
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); close(); }
});


const views = [
  ['Общий вид', -12.5, 6, 0, 221, 55, 'Выберите отсек или запустите одну из сцен.'],
  ['Нос', -64, .6, -2, 34, 20, 'Внизу открыт погреб со снарядами и зарядами. Элеватор поднимает снаряд в боевое отделение башни, где досылатель подаёт его в казённик.'],
  ['Экипаж', -36, -2.4, 3, 28, 16, 'За трапом два яруса кубриков. Над ними столовая и камбуз с общей перегородкой.'],
  ['Мостик', -8.7, 16.65, islandZ, 31, 14.5, 'Продольный разрез «острова» смещён от оси корабля к борту. Справа внутри кожуха видны два дымохода.'],
  ['Ангар', 22, 5.85, 0, 122, 18, 'Шесть стоянок под полётной палубой. Выберите самолёт, чтобы рассмотреть его и открыть исторический прототип.'],
  ['Грузовой лифт', cargoX, 7, cargoZ, 26, 15, 'Бортовая платформа поднимает ящики с ангарной палубы.'],
  ['Авиалифт', liftX, 7, 0, 32, 19, 'Поднимите «Осу» на палубу или начните вылет прямо из ангара.'],
  ['Трюм', 66, -1.6, 3, 43, 16, 'За цистернами идут два яруса провизии. К корме днище поднимается.'],
  ['Запасы', 43, -2.4, 3, 37, 17, 'Слева пресная вода, в середине балласт, справа топливо. При сливе меняется только уровень балласта.'],
  ['Машины', 1, -4.7, 3, 61, 13, 'Два блока питают гребные и подъёмные двигатели. Выберите узел для осмотра. Пуск показан в ускоренном времени.'],
  ['Дымоходы', 0, 7.6, -4, 68, 42, 'Кожух снят. По двум каналам дымовые газы огибают ангар и выходят над палубой.'],
  ['Корма',48.5,-6.23,-3.86,50,12,'Гребной электродвигатель стоит под цистернами. От него вал идёт через опоры к винту перед рулём.'],
  ['Найти кота',7.4,hangar+.31,-.48,1.76,.94,''],
];
const parts=[
  views[9],
  ['Котёл Ярроу',-19.25,-4.76,3.8,16,8.35,'Вода поднимается по наклонным трубам к верхнему барабану. Светлые метки показывают путь пара к турбине.'],
  ['Турбогенератор',-5.75,-4.46,3.8,16,8.35,'Пар проходит турбины высокого и низкого давления слева направо. На том же валу справа вращается ротор генератора.'],
  ['Конденсатор',-7.5,-6.02,4,12.4,5.9,'Под турбиной пар отдаёт тепло трубкам и превращается в воду. Голубые метки идут через насос обратно в котёл.'],
];
const markers=[
  [-62,6,0,-12],[-35,-3,3,19],[-14,16,-11,-13],[11,7,0,-14],
  [cargoX+2,6,cargoZ,-23],[liftX,9,2,-10],[67,-1,3,19],[42,-4,3,18],[1,-4,3,19],[-1,22,-11,-13],[68,-7,-4,19]
];
const B = BABYLON, V = B.Vector3, halfPi = Math.PI/2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
async function openModel() {
  const engine = new B.Engine(canvas,true,{alpha:true,stencil:true});
  const scene = new B.Scene(engine);
  installInspector(()=>scene,new URLSearchParams(location.search).get('zfight')==='1');
  scene.metadata = {paintedIllustration:true,printShapes:true,graphicsQuality:'high'};
  scene.useRightHandedSystem = true;
  scene.clearColor = new B.Color4(0,0,0,0);
  const camera = new B.ArcRotateCamera('section',halfPi,1.42,380,new V(-14,11,0),scene);
  camera.mode = B.Camera.ORTHOGRAPHIC_CAMERA;
  camera.minZ = 1; camera.maxZ = 700;
  const sky = new B.HemisphericLight('skylight',new V(.15,1,.6),scene);
  sky.intensity = 1.27;
  sky.groundColor.set(.64,.62,.65);
  const sun = new B.DirectionalLight('sun',new V(.5,-.87,-.42),scene);
  sun.diffuse.set(1,.9,.72); sun.intensity=1.65;
  const ship = {group:new B.TransformNode('Brodyaga',scene)};

  const hull=atlasHull(scene,ship);
  views.push(['Радиорубка',-15.35,11.72,islandZ,8.3,3.35,'У стены стоят два шкафа аппаратуры. На столе радиста видны приёмник, наушники и телеграфный ключ.'],
    ['Дальномер',-12,20.78,islandZ,11,5,'Над ходовой рубкой находится открытая площадка наблюдателя.'],
    ['Рулевая машина',72,-5.43,0,14,9.3,ship.stern.helm.entry.note]);
  views.push(['Форпик',-92,-1.7,-.5,39,17,'В носу показаны цистерна, цепной ящик и насосы. Это игровая реконструкция внутри обводов S-511-4.'],
    ['Шкиперская',76.5,1.1,-.5,14,6,'На верхнем ярусе у кормы уложены швартовы. Под настилом находится рулевое отделение.']);
  const shell=new Set(hull.outer.getChildMeshes().map(m=>m.material));
  const islandPlane=new B.Plane(0,0,1,-islandZ);
  const liningPlane=new B.Plane(0,0,1,1.82-islandZ);
  const islandShell=new Set(hull.island.getChildMeshes().map(m=>m.material));
  let cabins=false;
  const plane=new B.Plane(0,0,1,0);
  const interior=buildSection(scene,ship.group);
  views[12][6]=interior.cat.name+' · '+interior.cat.note;
  const reading=ballastButton($('#drain'),interior.tank,()=>{
    focus(8);paused=false;setRate();
  });
  const planes=await Promise.all(HANGAR_FLEET_BAYS.map(async ({variant,x,z})=>{
    const spec=hangarAirframes[variant];
    const {meshes}=await B.SceneLoader.ImportMeshAsync('','./assets/aircraft/',spec.file,scene);
    const model=meshes[0];
    model.name=spec.prototype;
    model.parent=ship.group;
    model.position.set(x,hangar+.034,z);
    model.rotationQuaternion=B.Quaternion.RotationAxis(B.Axis.Y,-halfPi);
    return {variant,model,spec,x,z};
  }));
  const lifted=planes.find(p=>p.x===liftX).model;
  const parked=planes.filter(p=>p.model!==lifted).map(p=>p.model);
  let bayIndex=-1, painting=false;
  const normalMask=camera.layerMask, paintMask=0x10000000;
  function paintView(on){
    painting=on;
    camera.layerMask=on?paintMask:normalMask;
    for(const [i,p] of planes.entries()){
      for(const m of p.model.getChildMeshes()){
        if(on&&i===bayIndex)m.layerMask|=paintMask;
        else m.layerMask&=~paintMask;
      }
    }
    const button=$('#bayPaint');
    pressed(button,on);
    button.textContent=on?'Весь самолёт':'Роспись';
    if(bayIndex<0)return;
    const {spec,variant}=planes[bayIndex];
    const wing=variant==='diver';
    zoom=1;
    const stipa=variant==='attacker';
    azimuth=on?(wing?Math.PI:halfPi-(stipa?.46:.18)):halfPi-(wing?-.61:.62);
    elevation=on?(wing?.35:stipa?1.18:1.47):wing?1.13:1.35;
    $('#caption').textContent=on?'«'+spec.paint.name+'» · Бортовая живопись':spec.detail;
  }
  const cutMaterials=new Set([
    ...interior.root.getChildMeshes(),...hull.turret.getChildMeshes(),
    ...hull.island.getChildMeshes(),...parked.flatMap(p=>p.getChildMeshes()),
  ].map(m=>m.material).filter(Boolean));
  const action=demonstrations(scene,ship,hull,interior,lifted);
  let compare=false,overlay=false,checking=false,panX=0,panY=0;
  let deckView=false;
  const register=registration(index=>focus(0,index<0?'cut':index?'deck':'verify'));
  $('#verify').onclick=()=>focus(0,'verify');
  const removable=interior.root.getChildMeshes().filter(m=>!m.isDescendantOf(interior.plant)&&!m.isDescendantOf(interior.elevator)&&!m.isDescendantOf(interior.lift));
  const rotors=ship.group.getChildMeshes().filter(m=>['liftGearboxes','liftPropeller'].includes(m.name));
  let cut=true,selected=0,width=221,zoom=1,azimuth=halfPi,elevation=1.42;
  const pins=[],buttons=[];
  let part=0;
  const {cycle,tracers}=interior.engineering;
  const partButtons=[...document.querySelectorAll('[data-part]')];
  function pressed(button,value){button.setAttribute('aria-pressed',String(value))}
  function selectPart(i){
    part=i;zoom=1;
    partButtons.forEach((b,j)=>pressed(b,i===j));
    azimuth=halfPi-(i===2?.29:i?.13:.052);
    elevation=i===3?1.52:i?1.45:1.53;
    $('#caption').textContent=parts[i][6];
  }
  partButtons.forEach((b,i)=>b.onclick=()=>selectPart(i));
  $('#streams').onclick=()=>{tracers.setEnabled(!tracers.isEnabled(false));pressed($('#streams'),tracers.isEnabled(false))};
  let paused=false,slow=false;
  function setRate(){
    action.rate=paused?0:slow?.25:1;
    pressed($('#freeze'),paused);pressed($('#slow'),slow);
    $('#freeze').textContent=paused?'Продолжить':'Пауза';
  }
  $('#slow').onclick=()=>{slow=!slow;setRate()};
  $('#freeze').onclick=()=>{paused=!paused;setRate()};
  function focus(index,mode='cut'){
    deckView=mode==='deck';
    document.body.classList.toggle('flight-plan',deckView);
    selected=index;
    if(checking&&!deckView&&mode!=='verify'&&location.hash==='#verify')history.replaceState(null,'',location.pathname+location.search);
    panX=panY=0;
    checking=mode==='verify'||deckView;
    cut=mode==='cut'||(checking&&!deckView);compare=mode==='compare';
    document.body.classList.toggle('review',checking);
    register(checking?{file:'s511-04.jpg',extra:[['Полётная палуба']],source:'https://www.history.navy.mil/our-collections/photography/numerical-list-of-images/nhhc-series/s-file/S-511-4.html'}:null);
    if(deckView)$('#registration select').selectedIndex=1;
    for(const mesh of interior.root.getChildMeshes()){
      const texture=mesh.material?.diffuseTexture;
      if(texture instanceof B.DynamicTexture)texture.uScale=checking?-1:1;
    }
    const exposed=index===10,bridge=index===3||index===13;
    cabins=false;
    $('#wheelhouse').hidden=index!==3;
    $('#wheelhouse').textContent='Рубки крупно';
    const openIsland=cut&&!exposed;
    interior.bridge.root.setEnabled(openIsland);
    $('#plant-tools').hidden=![1,3,9,10,11].includes(index);
    bayIndex=-1;
    if(painting)paintView(false);
    $('#bayPaint').hidden=true;
    if(index===4&&!action.moving&&!action.away)interior.raised=false;
    $('#bayPrev').hidden=$('#bayNext').hidden=index!==4;
    $('#bayNext').textContent='Самолёты →';
    $('#baySource').hidden=true;
    $('#actions').classList.toggle('hangar',index===4);
    $('#aft').hidden=index!==11;
    $('#aft').textContent=cut?'Оба винта':'Валопровод';
    ship.stern.gear.setEnabled(!exposed);
    for(const m of ship.stern.gear.getChildMeshes())m.material.clipPlane=cut?plane:null;
    $('#delivery').hidden=index!==1;
    $('#streams').hidden=index===1||index===11;
    $('#readings').hidden=index===1;
    $('#plant-views').style.display=index===9?'flex':'none';
    hull.island.setEnabled(!exposed);
    hull.ends.setEnabled(cut&&!exposed);
    if(!bridge&&index!==9&&index!==11&&!exposed){paused=slow=false;setRate()}
    for(const material of shell)material.clipPlane=bridge?islandPlane:cut?plane:null;
    for(const material of cutMaterials)material.clipPlane=cut?plane:null;
    for(const material of islandShell){
      if(openIsland)material.clipPlane=islandPlane;
      material.backFaceCulling=!openIsland;
    }
    if(openIsland)for(const m of hull.glazing.getChildMeshes())m.material.clipPlane=liningPlane;
    hull.outer.setEnabled(!exposed);hull.turret.setEnabled(!exposed);
    for(const mesh of removable)mesh.setEnabled(cut&&!exposed);
    interior.plant.setEnabled(cut);
    interior.elevator.setEnabled(!exposed&&!bridge);interior.lift.setEnabled(!exposed&&!bridge);
    for(const model of parked)model.setEnabled(!exposed&&!bridge);
    for(const m of rotors){
      m.setEnabled(!compare&&!checking&&!exposed);
      m.material.clipPlane=cut?plane:null;
    }
    $('#sheet').hidden=!compare&&!checking;
    $('#returnCut').hidden=!compare;
    $('#overlay').hidden=!compare;
    document.body.classList.toggle('register',compare&&overlay);
    for(const b of document.querySelectorAll('.switch button:not(#aboard)'))b.setAttribute('aria-pressed',String(b.id===(compare?'drawing':'cut')));
    document.body.classList.toggle('compare',compare);
    document.body.classList.toggle('detail',!!index||compare);
    zoom=1;
    azimuth=compare?-halfPi:halfPi+(exposed?-.41:bridge?-.065:index?-.16:cut?0:-.51);
    camera.alpha-=Math.round((camera.alpha-azimuth)/(2*Math.PI))*Math.PI*2;
    elevation=compare?halfPi:bridge?1.52:index===6?1.29:index?1.44:cut?halfPi:1.24;
    $('#room').textContent=compare?'S-511-4  ·  19 декабря 1939':index?views[index][0]:cut?'Крейсер «Бродяга» · 199 м':'Общий вид';
    $('#caption').textContent=compare?(overlay?'Чертёж поверх модели. Контуры совмещены по краю полётной палубы и длине корпуса.':'Вверху архивный профиль, внизу модель в том же масштабе без подъёмных винтов.'):cut?views[index][6]:'Поверните крейсер, чтобы осмотреть надстройку, шесть подъёмных винтов и полётную палубу.';
    if(index===9)selectPart(0);
    if(index===13){azimuth=1.55;elevation=1.51}
    if(index===14){azimuth=2.57;elevation=1.14}
    if(index===15){azimuth=.94;elevation=.92}
    ship.stern.helm.station.setEnabled(true);
    if(ship.stern.helm.optics)ship.stern.helm.optics.post.setEnabled(!compare);
    if(index===11){
      azimuth=cut?halfPi-.08:.36;
      elevation=cut?1.57:1.88;
      $('#room').textContent='Корма';
      $('#caption').textContent=cut?views[11][6]:'Два гребных винта вращаются в разные стороны. Руль между ними смещён к корме.';
    }
    $('#lift').hidden=index!==5 && index!==6;
    $('#pins').hidden=!cut||!!index;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    buttons[index]?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function inspectBay(direction){
    // Include the aisle overview as the seventh stop.
    const count=planes.length+1;
    const next=(bayIndex+1+direction+count)%count-1;
    if(next===-1){focus(4);return}
    bayIndex=next;
    const {model,spec}=planes[next];
    for(const parkedModel of parked){
      for(const mesh of parkedModel.getChildMeshes()){
        if(mesh.material)mesh.material.clipPlane=model===parkedModel?null:plane;
      }
    }
    const empty=model===lifted&&(action.away||action.moving);
    $('#room').textContent=(next+1)+' / '+planes.length+' · '+spec.prototype;
    $('#bayNext').textContent=next===planes.length-1?'Весь ангар →':'Дальше →';
    $('#baySource').href=spec.source;
    $('#baySource').hidden=false;
    $('#bayPaint').hidden=empty;
    paintView(painting&&!empty);
    if(empty)$('#caption').textContent='«Оса» покинула стоянку.';
  }
  $('#bayPaint').onclick=()=>paintView(!painting);
  $('#bayPrev').onclick=()=>inspectBay(-1);
  $('#bayNext').onclick=()=>inspectBay(1);
  views.forEach(([name],i)=>{
    const button=document.createElement('button');
    button.textContent=i?name:'Весь корабль';
    button.onclick=()=>focus(i);
    $('#tour').append(button);buttons.push(button);
    if(!i||i>=12)return;
    const pin=button.cloneNode(true);
    pin.onclick=button.onclick;
    $('#pins').append(pin);pins.push(pin);
  });
  for(const b of document.querySelectorAll('.switch button:not(#aboard)'))b.onclick=()=>{
    if(b.id==='cut')focus(0);else if(b.id==='drawing')focus(0,'compare');else gallery('cruiser',b.id);
  };

  $('#returnCut').onclick=()=>focus(0);
  $('#overlay').onclick=()=>{
    overlay=!overlay;
    $('#overlay').textContent=overlay?'Разнести профили':'Наложить чертёж';
    $('#overlay').setAttribute('aria-pressed',String(overlay));
    focus(0,'compare');
  };
  $('#power').onclick=()=>{
    action.toggle();paused=false;setRate();
    $('#power').textContent=action.running?'Стоп машин':'Пуск машин';
    if(!action.moving&&cut&&![3,9,10,11].includes(selected))focus(9);
  };
  $('#wheelhouse').onclick=()=>{
    cabins=!cabins;
    zoom=1;azimuth=halfPi-.065;elevation=1.52;
    $('#wheelhouse').textContent=cabins?'Весь остров':'Рубки крупно';
    $('#caption').textContent=cabins?'Сверху вниз — ходовая, штурманская и радиорубка. Стрелки показывают давление пара, обороты и нагрузку.':views[3][6];
  };
  $('#aft').onclick=()=>focus(11,cut?'whole':'cut');
  $('#delivery').onclick=()=>{
    paused=false;setRate();action.present();
    azimuth=halfPi;elevation=halfPi;zoom=1;
  };
  $('#fire').onclick=()=>{focus(1);action.fire();action.present()};
  $('#flight').onclick=()=>{focus(6);action.fly()};
  $('#home').onclick=()=>focus(0);
  function liftLabel(){
    $('#lift').textContent=selected===6 ? (interior.raised?'В ангар':'На палубу') :
      (interior.up?'Опустить лифт':'Поднять лифт');
  }
  $('#lift').onclick=()=>{
    if(selected===6)interior.raised=!interior.raised;
    else interior.up=!interior.up;
    liftLabel();
  };
  function scale(ratio){
    if(compare)return;
    zoom=Math.max(.65,Math.min(selected?3:8,zoom*ratio));
    document.body.classList.toggle('detail',!!selected||zoom>1.18);
  }
  $('#plus').onclick=()=>scale(1.3);
  $('#minus').onclick=()=>scale(1/1.3);
  canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-Math.sign(e.deltaY)*.14))};
  const touches=new Map();
  function distance(){const [a,b]=touches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)};
  canvas.onlostpointercapture=e=>touches.delete(e.pointerId);
  canvas.onpointermove=e=>{
    const last=touches.get(e.pointerId);
    if(compare||!last)return;
    const span=touches.size===2?distance():0;
    touches.set(e.pointerId,e);
    if(span)scale(distance()/span);
    else if(checking){panX+=e.x-last.x;panY+=e.y-last.y}
    else {azimuth+=(e.x-last.x)*.006;elevation+=(e.y-last.y)*.005}
  };
  window.addEventListener('keydown',e=>{
    if(sources.open)return;
    if(compare&&e.key!=='Home')return;
    switch(e.key){
      case 'ArrowLeft':azimuth-=.12;break;
      case 'ArrowRight':azimuth+=.12;break;
      case 'ArrowUp':elevation-=.09;break;
      case 'ArrowDown':elevation+=.09;break;
      case '=':case '+':scale(1.25);break;
      case '-':scale(.8);break;
      case 'Home':focus(0);break;
      default:return;
    }
    e.preventDefault();
  });
  function openView(){
    const view=location.hash.slice(1);
    const bay=planes.findIndex(p=>view==='hangar-'+p.variant);
    if(bay!==-1){
      focus(4);inspectBay(bay+1);
      if(params.has('paint')&&!$('#bayPaint').hidden)paintView(true);
      return;
    }
    if(view==='verify')focus(0,'verify');
    else if(view==='drawing')focus(0,'compare');
    else if(view==='screws')focus(11,'whole');
    else if(['boiler','turbines','condenser'].includes(view)){
      focus(9);selectPart(['','boiler','turbines','condenser'].indexOf(view));
    }else if(view==='cabins'){
      focus(3);$('#wheelhouse').click();
    }else focus(({radio:13,optics:14,steering:15,bridge:3,machines:9,stern:11,bow:1,flues:10,crew:2,cat:12,hangar:4,lift:6,stores:8})[view]??0);
  }
  openView();
  window.addEventListener('hashchange',openView);
  const identity=B.Matrix.Identity();
  let viewport,first=true;
  function resize(){
    engine.setHardwareScalingLevel(1/Math.min(1.6,devicePixelRatio));
    engine.resize();
    viewport=new B.Viewport(0,0,innerWidth,innerHeight);
  }
  resize();
  window.addEventListener('resize',resize);
  await scene.whenReadyAsync();
  const walk=shipWalk(engine,()=>({key:'cruiser',room:cut?{
    2:'Кубрик',3:'Мостик',4:'Ангар',5:'Ангар',6:'Ангар',9:'Машины',
    12:{type:'cat',x:views[12][1],y:views[12][2],z:views[12][3]},13:'Радиорубка'
  }[selected]:null}));
  engine.runRenderLoop(()=>{
    const dt=Math.min(.09,engine.getDeltaTime()*.001);
    if(walk.frame(dt))return;
    const t=reduced||first?1:1-Math.exp(-10*dt);

    action.update(dt,reduced,compare);reading();
    interior.bridge.wheel.rotation.z=3.1*ship.stern.helm.angle;
    lifted.setEnabled(!action.away&&selected!==10&&selected!==3&&!compare);
    $('#flight').disabled=action.moving||!action.ready;
    $('#flight').textContent=action.moving?'В полёте':action.away?'Посадка':'Взлёт';
    $('#fire').disabled=!action.ready||action.moving||action.showing;
    $('#fire').textContent=action.ready?'Выстрел':action.message;
    $('#lift').disabled=selected===6&&(action.moving||action.away);
    liftLabel();
    let [,x,y,z,w,h]=selected===9?parts[part]:views[selected];
    if(selected===4&&bayIndex>=0){
      const bay=planes[bayIndex];
      x=bay.x;y=(bay.model===lifted?interior.elevator.position.y:hangar)+1.75;z=bay.z;
      w=Math.max(11.8,bay.spec.span*1.14);h=5.1;
      if(painting){
        const {center:[px,py,pz],size}=bay.spec.paint;
        x-=pz;y+=py-1.75;z+=px;
        w=size*1.75;h=size*1.28;
      }
    }
    if(selected===1){
      $('#delivery').disabled=action.showing;
      const title=action.showing?'Доставка · '+action.deliveryTitle:views[1][0];
      if($('#room').textContent!==title)$('#room').textContent=title;

    }
    if(selected===11&&!cut){x=69.6;y=-6.93;z=0;w=24;h=10.4}
    if(selected===3&&cabins){x=-13.66;y=14.1;w=16;h=8.24}
    if([3,9,10,11].includes(selected)){
      const title=(selected===9?parts[part][0]:selected===3?'Остров':views[selected][0])+' · '+cycle.stage;
      if($('#room').textContent!==title)$('#room').textContent=title;
      const percent=x=>Math.round(x*100)+'%';
      const text=selected===11?'Генератор '+percent(cycle.shaft)+' · Винты '+percent(ship.stern.speed):
        'Пар '+percent(cycle.steam)+' · Вал '+percent(cycle.shaft)+' · Нагрузка '+percent(cycle.load);
      if($('#readings').textContent!==text)$('#readings').textContent=text;
    }
    const following=selected===6&&action.follow;
    if(selected===6){
      const onDeck=action.away?'«Оса» в воздухе':action.moving?action.message:'Авиалифт';
      const text=action.away?'Нажмите «Посадка», чтобы вернуть самолёт на палубу.':action.moving?'Камера следует за самолётом. Выберите общий вид, чтобы увидеть весь корабль.':views[6][6];
      if($('#room').textContent!==onDeck)$('#room').textContent=onDeck;
      if($('#caption').textContent!==text)$('#caption').textContent=text;
    }
    if(selected===9||[1,2,7,8].includes(selected))z=-2;
    if(following){
      x=following.x;y=following.y+1;z=following.z;w=53;h=24;
    }
    const aspect=innerWidth/innerHeight;
    if(compare||checking){
      // Image coordinates in the 1560-unit crop. Lock both views to
      // the same two extremities and flight-deck datum, including on resize.
      const left=74.5,right=1499.6,datum=215.8;
      x=(86.8-112)/2;
      width=Math.max(221,aspect*(overlay||checking?97:164))/(checking?zoom:1);
      const unit=innerWidth/width;
      if(checking){
        x=-12.6+panX/unit;azimuth=elevation=halfPi;camera.alpha=azimuth;camera.beta=elevation;
        $('#caption').textContent='S-511-4 · 19 декабря 1939 · Совмещение по полётной палубе. Интерьеры и воздушные винты реконструированы для игры.';
      }
      y=checking?deck+(panY-.024*innerHeight)/unit:overlay?deck+.02*innerHeight/unit:8+.151*innerHeight/unit;
      const scale=unit*198.8/(right-left);
      const sheet=$('#sheet');
      if(deckView){
        elevation=camera.beta=.00001;camera.lowerBetaLimit=0;
        z=(-.104*innerHeight+panY)/unit;y=0;
        $('#caption').textContent='S-511-4 · Полётная палуба. Сопоставьте остров, лифт и контур кормы.';
      }
      sheet.style.width=1560*scale+'px';
      sheet.style.top=(panY+innerHeight*(checking?.436:overlay?.48:.316)-(deckView?533.5:datum)*scale)+'px';
      sheet.style.left=(panX+innerWidth/2-(left+right)*.5*scale)+'px';
    }else width+=(Math.max(w,h*aspect/.52)/zoom-width)*t;
    const target=new V(x,y,z);
    V.LerpToRef(camera.target,target,checking||compare?1:t,camera.target);
    elevation=Math.max(deckView?0:.12,Math.min(2.84,elevation));
    camera.alpha+=(azimuth-camera.alpha)*t;
    camera.beta+=(elevation-camera.beta)*t;
    camera.orthoLeft=-width/2;camera.orthoRight=width/2;
    camera.orthoTop=width*.46/aspect;camera.orthoBottom=-width*.54/aspect;

    scene.render();

    if(first){$('#status').hidden=true;first=false}
    if(!$('#pins').hidden){
      pins.forEach((pin,i)=>{
        const [x,y,z,offset]=markers[i];
        const p=V.Project(new V(x,y,z),identity,scene.getTransformMatrix(),viewport);
        const stem=Math.abs(offset)*innerWidth/width;
        pin.hidden=Math.sin(camera.alpha)<.92||camera.beta<1.17||camera.beta>1.75||zoom>1.17;
        pin.classList.toggle('below',offset>0);
        pin.style.left=p.x+'px';pin.style.top=p.y+Math.sign(offset)*(stem+14)+'px';
        pin.style.setProperty('--stem',stem+'px');
      });
    }
  });
  window.addEventListener('pagehide',()=>engine.dispose(),{once:true});
}
openModel().catch(error=>{
  console.error(error);
  $('#status').textContent='Модель не загрузилась. Вернитесь в меню и откройте разрез ещё раз.';
});
