import {installInspector} from '../debug/depthInspector.js';
import {atlasHull,hangar,liftX,cargoX,deck} from './cruiserHull.js';
import {demonstrations} from './cruiserActions.js';
import {buildSection} from './cruiserSection.js';
const $ = selector => document.querySelector(selector);
const canvas = $('#model'), sources = $('dialog');
const fromAtlas=new URLSearchParams(location.search).get('from')==='atlas';
if(fromAtlas)$('#exit').textContent='К атласу  ×';
function close() {
  if (sources.open) sources.close();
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
  ['Нос', -65, 0, 2, 45, 22, 'При выстреле ромб показывает условную подачу от погреба к башне. Внутренние механизмы закрыты.'],
  ['Экипаж', -36, -2.4, 3, 28, 16, 'За трапом два яруса кубриков. Над ними столовая и камбуз с общей перегородкой.'],
  ['Мостик', -7, 17.7, -10, 40, 23, 'Ходовая рубка и общий кожух двух труб стоят у края полётной палубы.'],
  ['Ангар', 4, 6, 2, 50, 16, 'Пять «Ос» стоят под полётной палубой. Шестую машину обслуживает носовой подъёмник.'],
  ['Грузовой лифт', cargoX, 7, 6, 26, 15, 'Бортовая платформа поднимает ящики с ангарной палубы.'],
  ['Авиалифт', liftX, 7, 0, 32, 19, 'Поднимите «Осу» на палубу или начните вылет прямо из ангара.'],
  ['Трюм', 66, -1.6, 3, 43, 16, 'За цистернами идут два яруса провизии. К корме днище поднимается.'],
  ['Запасы', 43, -2.4, 3, 37, 17, 'Синие цистерны хранят пресную воду, охристые — топливо. Над ними лазарет и кладовая.'],
  ['Машины', 1, -3.4, 2, 61, 18, 'Две котельные чередуются с двумя машинными залами. При пуске раскручиваются генераторы и подъёмные винты.'],
  ['Дымоходы', 0, 7.6, -4, 68, 42, 'Обшивка и ангар сняты. Дымоходы огибают ангар с дальнего борта и входят в общий кожух.'],
];
const markers=[
  [-62,6,0,-12],[-35,-3,3,19],[-14,16,-11,-13],[11,7,0,-14],
  [cargoX+2,6,6,-23],[liftX,9,2,-10],[67,-1,3,19],[42,-4,3,18],[1,-4,3,19],[-1,22,-11,-13]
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
  const shell=new Set(hull.outer.getChildMeshes().map(m=>m.material));
  const plane=new B.Plane(0,0,1,-4.32);
  const interior=buildSection(scene,ship.group);
  const aircraft=await B.SceneLoader.LoadAssetContainerAsync('./assets/aircraft/','osa.glb',scene);
  const parked=[];
  let lifted;
  for(const x of [-12,3,17,40,59,liftX]){
    const model=aircraft.instantiateModelsToScene().rootNodes[0];
    model.parent=ship.group;
    if(x===liftX)lifted=model;else parked.push(model);
    model.position.set(x,hangar+.034,0);
    model.rotationQuaternion=B.Quaternion.RotationAxis(B.Axis.Y,-halfPi);
  }
  const action=demonstrations(scene,ship,hull,interior,lifted);
  let compare=false,overlay=false;
  const removable=interior.root.getChildMeshes().filter(m=>!m.isDescendantOf(interior.plant)&&!m.isDescendantOf(interior.elevator)&&!m.isDescendantOf(interior.lift));
  const rotors=ship.group.getChildMeshes().filter(m=>['liftGearboxes','liftPropeller'].includes(m.name));
  let cut=true,selected=0,width=221,zoom=1,azimuth=halfPi,elevation=1.42;
  const pins=[],buttons=[];
  function focus(index,mode='cut'){
    selected=index;
    cut=mode==='cut';compare=mode==='compare';
    const exposed=index===10;
    for(const material of shell)material.clipPlane=cut?plane:null;
    hull.outer.setEnabled(!exposed);hull.turret.setEnabled(!exposed);
    for(const mesh of removable)mesh.setEnabled(cut&&!exposed);
    interior.plant.setEnabled(cut);
    interior.elevator.setEnabled(!exposed);interior.lift.setEnabled(!exposed);
    for(const model of parked)model.setEnabled(!exposed);
    for(const m of rotors)m.setEnabled(!compare&&!exposed);
    $('#sheet').hidden=!compare;
    $('#overlay').hidden=!compare;
    document.body.classList.toggle('register',compare&&overlay);
    for(const b of document.querySelectorAll('.switch button'))b.setAttribute('aria-pressed',String(b.id===mode));
    document.body.classList.toggle('compare',compare);
    document.body.classList.toggle('detail',!!index||compare);
    zoom=1;
    azimuth=compare?-halfPi:halfPi+(exposed?-.41:index?-.16:cut?-.058:-.51);
    camera.alpha-=Math.round((camera.alpha-azimuth)/(2*Math.PI))*Math.PI*2;
    elevation=compare?halfPi:index===3?1.31:index===6?1.29:index?1.44:cut?1.43:1.24;
    $('#room').textContent=compare?'S-511-4  ·  19 декабря 1939':index?views[index][0]:cut?'Продольный разрез':'Общий вид';
    $('#caption').textContent=compare?(overlay?'Чертёж поверх модели. Контуры совмещены по краю полётной палубы и длине корпуса.':'Вверху архивный профиль, внизу модель в том же масштабе без подъёмных винтов.'):cut?views[index][6]:'Поверните крейсер, чтобы осмотреть надстройку, шесть подъёмных винтов и полётную палубу.';
    $('#lift').hidden=index!==5 && index!==6;
    $('#pins').hidden=!cut||!!index;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  }
  views.forEach(([name],i)=>{
    const button=document.createElement('button');
    button.textContent=name;
    button.onclick=()=>focus(i);
    $('nav').append(button);buttons.push(button);
    if(!i)return;
    const pin=button.cloneNode(true);
    pin.onclick=button.onclick;
    $('#pins').append(pin);pins.push(pin);
  });
  for(const b of document.querySelectorAll('.switch button'))b.onclick=()=>focus(0,b.id);
  $('#overlay').onclick=()=>{
    overlay=!overlay;
    $('#overlay').textContent=overlay?'Разнести профили':'Наложить чертёж';
    $('#overlay').setAttribute('aria-pressed',String(overlay));
    focus(0,'compare');
  };
  $('#power').onclick=()=>{
    action.toggle();
    $('#power').textContent=action.running?'Стоп машин':'Пуск машин';
    if(!action.moving&&![0,9,10].includes(selected))focus(9);
  };
  $('#fire').onclick=()=>{focus(1);action.fire()};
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
  focus(0);
  const identity=B.Matrix.Identity();
  let viewport,first=true;
  // A poster annotation in screen space, independent of the model geometry.
  const cue=$('#cue'),arc=$('#arc'),token=$('#token'),trace=$('#trace');
  const start=$('#origin'),finish=$('#finish');
  function paintCue(progress){
    cue.hidden=progress===null||selected!==1||!cut;
    if(cue.hidden)return;
    const project=v=>V.Project(v,identity,scene.getTransformMatrix(),viewport);
    const a=project(new V(-70.1,-5.15,5.9)),b=project(new V(-62,5.68,0));
    const bend=Math.min(innerWidth*.11,Math.hypot(a.x-b.x,a.y-b.y)*.45);
    const c={x:a.x-bend,y:b.y};
    arc.setAttribute('d',`M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}`);
    const place=(node,x,y)=>node.setAttribute('transform',`translate(${x} ${y})`);
    place(start,a.x,a.y);place(finish,b.x,b.y);
    const t=reduced?.5:Math.min(1,Math.max(0,(progress-.06)/.88));
    // Reveal the stroke up to the moving marker along the same curve.
    const point=arc.getPointAtLength(t*arc.getTotalLength());
    place(token,point.x,point.y);
    trace.setAttribute('stroke-dashoffset',1-t);
    cue.style.opacity=reduced?1:Math.min(1,progress*22,(1-progress)*22);
  }
  function resize(){
    engine.setHardwareScalingLevel(1/Math.min(1.6,devicePixelRatio));
    engine.resize();
    viewport=new B.Viewport(0,0,innerWidth,innerHeight);
  }
  resize();
  window.addEventListener('resize',resize);
  await scene.whenReadyAsync();
  engine.runRenderLoop(()=>{
    const dt=Math.min(.09,engine.getDeltaTime()*.001);
    const t=reduced||first?1:1-Math.exp(-10*dt);

    action.update(dt,reduced,compare);
    lifted.setEnabled(!action.away&&selected!==10&&!compare);
    $('#flight').disabled=action.moving||!action.ready;
    $('#flight').textContent=action.moving?'В полёте':action.away?'Посадка':'Взлёт';
    $('#fire').disabled=!action.ready||action.moving;
    $('#fire').textContent=action.ready?'Выстрел':action.message;
    $('#lift').disabled=selected===6&&(action.moving||action.away);
    liftLabel();
    let [,x,y,z,w,h]=views[selected];
    const following=selected===6&&action.follow;
    if(selected===6){
      const onDeck=action.away?'«Оса» в воздухе':action.moving?action.message:'Авиалифт';
      const text=action.away?'Нажмите «Посадка», чтобы вернуть самолёт на палубу.':action.moving?'Камера следует за самолётом. Выберите общий вид, чтобы увидеть весь корабль.':views[6][6];
      if($('#room').textContent!==onDeck)$('#room').textContent=onDeck;
      if($('#caption').textContent!==text)$('#caption').textContent=text;
    }
    if(following){
      x=following.x;y=following.y+1;z=following.z;w=53;h=24;
    }
    const aspect=innerWidth/innerHeight;
    if(compare){
      // Image coordinates in the 1560-unit crop. Lock both views to
      // the same two extremities and flight-deck datum, including on resize.
      const left=74.5,right=1499.6,datum=215.8;
      x=(86.8-112)/2;
      width=Math.max(221,aspect*(overlay?89:164));
      const unit=innerWidth/width;
      y=overlay?deck+.02*innerHeight/unit:8+.151*innerHeight/unit;
      const scale=unit*198.8/(right-left);
      const sheet=$('#sheet');
      sheet.style.width=1560*scale+'px';
      sheet.style.top=(innerHeight*(overlay?.48:.316)-datum*scale)+'px';
      sheet.style.left=(innerWidth/2-(left+right)*.5*scale)+'px';
    }else width+=(Math.max(w,h*aspect/.52)/zoom-width)*t;
    const target=new V(x,y,z);
    V.LerpToRef(camera.target,target,t,camera.target);
    elevation=Math.max(.12,Math.min(2.84,elevation));
    camera.alpha+=(azimuth-camera.alpha)*t;
    camera.beta+=(elevation-camera.beta)*t;
    camera.orthoLeft=-width/2;camera.orthoRight=width/2;
    camera.orthoTop=width*.46/aspect;camera.orthoBottom=-width*.54/aspect;

    scene.render();
    paintCue(action.cue);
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
