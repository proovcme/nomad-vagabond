import {builders,planes as aircraft} from '../park/aviation.js';
import {drawings,sheetPath} from './aircraftRecords.js';
import {worldLink,boardButton} from './worldLink.js';
import {moonPlate} from './moon.js';

const $=q=>document.querySelector(q),B=BABYLON;
const canvas=$('#model'),trace=$('#trace'),stage=$('main'),slider=$('input');
const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true},true);
const scene=new B.Scene(engine);
scene.clearColor=new B.Color4(0,0,0,0);
const camera=new B.ArcRotateCamera('Air museum',-Math.PI/2,Math.PI/2,105,B.Vector3.Zero(),scene);
camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
camera.minZ=.08;camera.maxZ=950;camera.radius=425;
const sky=new B.HemisphericLight('Skylight',new B.Vector3(0,1,-.28),scene);
sky.intensity=.93;sky.groundColor=new B.Color3(.52,.61,.7);
const sun=new B.DirectionalLight('Print',new B.Vector3(.36,-.79,.44),scene);
sun.intensity=.32;
moonPlate($('.moon'));
worldLink(()=>current.id);
const modes=[...document.querySelectorAll('[data-mode]')];
const initial=new URL(location.href);
let mode=initial.searchParams.get('mode'),verify=initial.searchParams.has('verify');
if(!modes.some(b=>b.dataset.mode===mode))mode=verify?'profile':'volume';
if(verify&&['volume','compare'].includes(mode))mode='profile';
const comparison=new Map();
let current,model,page,sheet,focus=0,zoom=1,panX=0,panY=0,unit=1,elapsed=0,playing=true,speed=1;
function pressed(button,on){button.setAttribute('aria-pressed',String(on))}
function registration(){
  const ctx=trace.getContext('2d'),w=trace.width,h=trace.height;
  ctx.clearRect(0,0,w,h);
  canvas.style.opacity=verify?1-slider.value/100:1;
  trace.style.opacity=slider.value/100;
  if(!verify||!page.naturalWidth)return;
  const [u,v,scale,turn,[l,t,width,height]]=current[mode==='top'?'top':'profile'];
  const factor=Math.max(page.naturalWidth,page.naturalHeight)/sheet.size;
  const ratio=w/stage.clientWidth;
  ctx.save();
  const top=mode==='top';
  const tx=top?(current.diameter?-camera.target.x:camera.target.z):-camera.target.x;
  const ty=top?(current.diameter?camera.target.z:-camera.target.x):camera.target.y;
  ctx.translate(w/2+unit*ratio*tx,h/2+unit*ratio*ty);
  if(top&&!current.diameter)ctx.rotate(Math.PI/2);
  if(top&&current.diameter)ctx.rotate(.008);
  if(!top&&current.mirrorProfile)ctx.scale(-1,1);
  if(!top&&current.id==='dox')ctx.scale(1,-1);
  ctx.rotate(turn*Math.PI/2);
  ctx.scale(unit*ratio/scale,unit*ratio/scale);
  ctx.translate(-u,-v);
  ctx.drawImage(page,l*factor,t*factor,width*factor,height*factor,l,t,width,height);
  ctx.restore();
}
function frame(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const {length:L,height:H,span:S}=current;
  if(mode==='compare'){
    const mobile=w<680;
    const gap=mobile?10:4;
    const baseline=[0];
    for(let i=1;i<aircraft.length;i++)baseline[i]=baseline[i-1]+aircraft[i-1].height+gap;
    const height=baseline.at(-1)+aircraft.at(-1).height;
    const length=Math.max(...aircraft.map(a=>a.length));
    const labelWidth=mobile?0:Math.min(w*.29,262);
    unit=zoom*Math.min((w-labelWidth-58)/(length*1.04),h/(height+gap*2));
    camera.target.set(length/2-(mobile?0:labelWidth-36)*.5/unit-panX,height/2+panY,0);
    for(const [i,tag] of [...$('#ruler').children].entries()){
      const plane=aircraft[i]===current?model:comparison.get(aircraft[i].id);
      plane.root.position.y=baseline[i];
      tag.style.left=w/2+-camera.target.x*unit-(mobile?0:11)+'px';
      tag.style.top=h/2+(camera.target.y-baseline[i]-(mobile?aircraft[i].height+.4:aircraft[i].height/2))*unit+'px';
    }
  }else{
    frameSingle(w,h,L,H,S);
  }
  camera.orthoRight=w/(2*unit);camera.orthoLeft=-camera.orthoRight;
  camera.orthoTop=h/(2*unit);camera.orthoBottom=-camera.orthoTop;
  registration();
}
function frameSingle(w,h,L,H,S){
  const room=focus?current.rooms[focus-1]:null;
  const top=mode==='top'&&!current.diameter,orbit=mode==='volume';
  const group=orbit&&model.action?.formation;
  const spread=group?model.action.spread:0;
  const width=group?42+spread*10:room?room[3]:orbit?Math.hypot(L,S)*(current.diameter?1:.89):top?S:L;
  const height=group?19+spread*10:room?width*.43:orbit?H+(current.id==='ca60'?.4*S:current.diameter?.22*L:.27*S):top?L:H;
  unit=zoom*Math.min(w*.86/width,h*(verify?.75:.88)/height);
  const x=group?9:room?room[1]:L/2, y=room?room[2]:H/2;
  const shift=verify?19/unit:0;
  if(top)camera.target.set(x-panY+shift,y,panX);
  else if(mode==='top')camera.target.set(x-panX,y,panY-shift);
  else camera.target.set(x-panX,y+panY-shift,room?.[5]||0);
}
function reset(){
  zoom=1;panX=panY=0;
  camera.alpha=mode==='volume'?(model.action?.formation?-2.69:current.diameter?-2.01:-2.17):mode==='top'&&!current.diameter?0:-Math.PI/2;
  camera.beta=mode==='volume'?(model.action?.formation?1.32:current.diameter?(model.action.open?1.88:1.31):1.22):mode==='top'?.00001:Math.PI/2;
  if(focus&&current.rooms[focus-1][5]){camera.alpha=-1.98;camera.beta=1.02}
  frame();
}
function refresh(){
  comparison.forEach(plane=>plane.dispose());
  comparison.clear();
  const compare=mode==='compare';
  if(mode!=='volume')model.action?.reset?.();
  model.root.position.y=0;
  $('#ruler').replaceChildren();$('#ruler').hidden=!compare;
  if(compare)aircraft.forEach(a=>{
    const plane=a===current?model:builders[a.id](scene);
    if(plane!==model)comparison.set(a.id,plane);
    const label=document.createElement('span');
    label.textContent=a.name+' · '+a.length.toLocaleString('ru')+' м';
    $('#ruler').append(label);
  });
  $('#verify').hidden=compare||!!current.link;
  $('#trapeze').hidden=!model.action||verify||compare||mode==='top';
  if(model.action)$('#trapeze').textContent=model.action.open?model.action.reverse:model.action.label;
  const ref=mode!=='top'&&current.sideSheet?current.sideSheet:current;
  if(!current.link&&ref!==sheet){
    sheet=ref;
    $('#scan-link').href='assets/encyclopedia/'+(sheet.file||sheetPath(current));
    $('#scan-link').textContent=sheet.doc+' · Лист ↗';
    page=new Image();
    page.onload=registration;page.src=$('#scan-link').href;
  }
  model.cut(mode==='cut');
  model.walkway?.setEnabled(mode==='cut'&&current.rooms[focus-1]?.[5]!==undefined);
  document.body.dataset.view=mode;
  for(const button of modes)pressed(button,button.dataset.mode===mode);
  for(const b of $('nav').children)pressed(b,b.dataset.id===current.id);
  $('#tour').hidden=mode!=='cut';
  [...$('#tour').children].forEach((b,i)=>pressed(b,i===focus));
  const room=current.rooms[focus-1];
  $('h2').textContent=current.name+(room?' · '+room[0]:'');
  const metres=n=>n.toLocaleString('ru')+' м';
  $('#meta').textContent=current.place+'   /   Длина '+metres(current.length)+(current.diameter?'   /   Диаметр '+metres(current.diameter):'   /   Размах '+metres(current.span));
  $('p').textContent=verify?current.note:room?room[4]:current.text;
  if(compare){
    $('p').textContent='Все модели показаны в одном масштабе. Выберите машину внизу и откройте её разрез или чертёж.';
  }
  $('#hint').textContent=(mode==='volume'?'Тяните для вращения':'Тяните для сдвига')+' · Колесо или щипок для масштаба';
  $('#reference').hidden=!verify;
  pressed($('#verify'),verify);
  const overlay=current.silhouette?'силуэт':'чертёж';
  $('#verify').textContent=(verify?'Снять ':'Наложить ')+overlay;
  $('#reference label').firstChild.textContent=current.silhouette?'Силуэт ':'Чертёж ';
  slider.setAttribute('aria-label',current.silhouette?'Доля силуэта':'Доля чертежа');
  const url=new URL(location.href);url.hash=current.id;
  url.searchParams.set('mode',mode);
  if(verify)url.searchParams.set('verify','1');else url.searchParams.delete('verify');
  history.replaceState(null,'',url);
  reset();
}
function select(a){
  if(a.link)verify=false;
  model?.dispose();model=builders[a.id](scene);current=a;focus=0;
  $('#status').hidden=!model.ready;
  if(model.ready){
    $('#status').textContent='Собираем '+a.name+'…';
    model.ready.then(()=>{if(current===a)$('#status').hidden=true}).catch(()=>{
      if(current===a){$('#status').hidden=false;$('#status').textContent='Не удалось загрузить '+a.name}
    });
  }
  const record=drawings.find(d=>d.aircraftId===a.id);
  $('#record').href=a.link||'src/content/atlas.html?card='+encodeURIComponent(record.title);
  $('#record').textContent=a.link?'Прототип ↗':'В атласе ↗';
  $('#tour').replaceChildren();
  [a.diameter?'Весь дирижабль':'Весь самолёт',...a.rooms.map(r=>r[0])].forEach((label,i)=>{
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{focus=i;if(i)verify=false;refresh()};
    $('#tour').append(b);
  });
  $('#tour').append(boardButton(a.id));
  refresh();
  $('nav [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
for(const a of aircraft){
  const button=document.createElement('button');
  if(initial.searchParams.has('airships')&&a.id!=='akron')continue;
  button.textContent=a.name;button.dataset.id=a.id;button.title=a.place;
  button.onclick=()=>select(a);$('nav').append(button);
}
const mailship=document.createElement('button');
mailship.textContent='Почтальон ↗';
if(initial.searchParams.has('airships')){
  $('h1').textContent='Дирижабли';mailship.textContent='Дирижабль «Почтальон» ↗';
  document.querySelector('[data-mode=compare]').hidden=true;
}
mailship.onclick=()=>{location.href='src/content/fleet.html?cut&airships=1#airship'};
$('nav').append(mailship);
for(const button of modes)button.onclick=()=>{
  mode=button.dataset.mode;focus=0;if(mode==='volume'||mode==='compare')verify=false;
  refresh();
};
$('#verify').onclick=()=>{
  verify=!verify;
  if(verify&&['volume','compare'].includes(mode))mode='profile';
  focus=0;refresh();
};
$('#trapeze').onclick=()=>{
  const action=model.action;
  action.open=!action.open;
  if(!playing)$('#start').click();
  if(action.formation){
    if(mode!=='volume'){mode='volume';focus=0;refresh()}
  }else if(mode==='volume'&&action.open&&camera.beta<Math.PI/2)camera.beta=1.88;
  if(mode==='cut'&&focus!==2){focus=2;refresh()}
  $('#trapeze').textContent=action.open?action.reverse:action.label;
};
slider.oninput=registration;
$('#start').onclick=()=>{playing=!playing;$('#start').textContent=playing?'Остановить':'Запустить'};
$('#speed').onclick=()=>{speed=speed===1?.15:1;$('#speed').textContent='Скорость ×'+speed.toLocaleString('ru')};
function scale(f){zoom=Math.max(.4,Math.min(10,zoom*f));frame()}
$('#plus').onclick=()=>scale(1.25);
$('#minus').onclick=()=>scale(.8);
$('#home').onclick=()=>{focus=0;refresh()};
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0017))};
const fingers=new Map();
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)};
canvas.onlostpointercapture=e=>fingers.delete(e.pointerId);
canvas.onpointermove=e=>{
  const last=fingers.get(e.pointerId);
  if(!last)return;
  fingers.set(e.pointerId,e);
  if(fingers.size>1){
    const other=[...fingers.values()].find(x=>x!==e);
    const dist=x=>Math.hypot(x.clientX-other.clientX,x.clientY-other.clientY);
    scale(dist(e)/Math.max(1,dist(last)));return;
  }
  const dx=e.clientX-last.clientX,dy=e.clientY-last.clientY;
  if(mode==='volume'&&!e.shiftKey){
    camera.alpha-=dx*.009;camera.beta=Math.max(.06,Math.min(Math.PI-.06,camera.beta-dy*.009));
  }else{panX+=dx/unit;panY+=dy/unit;frame()}
};
function close(){
  if(initial.searchParams.has('atlas'))location.assign($('#record').href);
  else if(window!==parent)parent.postMessage('nomad:close-section',location.origin);
  else location.assign(document.baseURI);
}
$('#exit').onclick=close;
window.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function load(){select(aircraft.find(a=>a.id===location.hash.slice(1))||aircraft[0])}
window.addEventListener('hashchange',load);
load();
new ResizeObserver(()=>{
  engine.resize();trace.width=canvas.width;trace.height=canvas.height;frame();
}).observe(stage);
engine.runRenderLoop(()=>{
  if(playing)elapsed+=Math.min(.08,engine.getDeltaTime()/1000)*speed;
  const previous=model.action?.spread;
  model.tick(elapsed);
  if(model.action?.spread!==previous)frame();
  comparison.forEach(plane=>plane.tick(elapsed));scene.render();
});
