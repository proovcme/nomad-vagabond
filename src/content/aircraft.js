import {aircraft,drawings,sheetPath} from './aircraftRecords.js';
import {flyingBoat,junkers,stipa} from '../props/historicAircraft.js';
import {moonPlate} from './moon.js';

const $=q=>document.querySelector(q),B=BABYLON;
const canvas=$('#model'),trace=$('#trace'),stage=$('main'),slider=$('input');
const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true},true);
const scene=new B.Scene(engine);
scene.clearColor=new B.Color4(0,0,0,0);
const camera=new B.ArcRotateCamera('Air museum',-Math.PI/2,Math.PI/2,105,B.Vector3.Zero(),scene);
camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
camera.minZ=.08;camera.maxZ=230;
const sky=new B.HemisphericLight('Skylight',new B.Vector3(0,1,-.28),scene);
sky.intensity=.93;sky.groundColor=new B.Color3(.52,.61,.7);
const sun=new B.DirectionalLight('Print',new B.Vector3(.36,-.79,.44),scene);
sun.intensity=.32;
moonPlate($('.moon'));
const builders={dox:flyingBoat,g38:junkers,stipa};
const modes=[...document.querySelectorAll('[data-mode]')];
const initial=new URL(location.href);
let mode=initial.searchParams.get('mode'),verify=initial.searchParams.has('verify');
if(!modes.some(b=>b.dataset.mode===mode))mode=verify?'profile':'volume';
if(verify&&['volume','compare'].includes(mode))mode='profile';
const comparison=new Map();
let current,model,page,focus=0,zoom=1,panX=0,panY=0,unit=1,elapsed=0,playing=true,speed=1;
function pressed(button,on){button.setAttribute('aria-pressed',String(on))}
function registration(){
  const ctx=trace.getContext('2d'),w=trace.width,h=trace.height;
  ctx.clearRect(0,0,w,h);
  canvas.style.opacity=verify?1-slider.value/100:1;
  trace.style.opacity=slider.value/100;
  if(!verify||!page.naturalWidth)return;
  const [u,v,scale,turn,[l,t,width,height]]=current[mode==='top'?'top':'profile'];
  const factor=Math.max(page.naturalWidth,page.naturalHeight)/current.size;
  const ratio=w/stage.clientWidth;
  ctx.save();
  const top=mode==='top';
  ctx.translate(w/2+unit*ratio*(top?camera.target.z:-camera.target.x),
    h/2+unit*ratio*(top?-camera.target.x:camera.target.y));
  if(top)ctx.rotate(Math.PI/2);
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
    const baseline=mobile?[14.4,3.54,-4.4]:[10.9,3.54,-1.2];
    unit=zoom*Math.min(w/(mobile?46:57),h/(mobile?38:24));
    camera.target.set((mobile?20:15)-panX,9.7+panY,0);
    for(const [i,tag] of [...$('#ruler').children].entries()){
      const plane=aircraft[i]===current?model:comparison.get(aircraft[i].id);
      plane.root.position.y=baseline[i];
      tag.style.left=w/2+((mobile?0:-.9)-camera.target.x)*unit+'px';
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
  const top=mode==='top',orbit=mode==='volume';
  const width=room?room[3]:orbit?Math.hypot(L,S)*.89:top?S:L;
  const height=room?width*.43:orbit?H+.27*S:top?L:H;
  unit=zoom*Math.min(w*.86/width,h*(verify?.75:.88)/height);
  const x=room?room[1]:L/2, y=room?room[2]:H/2;
  const shift=verify?19/unit:0;
  if(top)camera.target.set(x-panY+shift,y,panX);
  else camera.target.set(x-panX,y+panY-shift,room?.[5]||0);
}
function reset(){
  zoom=1;panX=panY=0;
  camera.alpha=mode==='volume'?-2.17:mode==='top'?0:-Math.PI/2;
  camera.beta=mode==='volume'?1.22:mode==='top'?.00001:Math.PI/2;
  if(focus&&current.rooms[focus-1][5]){camera.alpha=-1.98;camera.beta=1.02}
  frame();
}
function refresh(){
  comparison.forEach(plane=>plane.dispose());
  comparison.clear();
  const compare=mode==='compare';
  model.root.position.y=0;
  $('#ruler').replaceChildren();$('#ruler').hidden=!compare;
  if(compare)aircraft.forEach(a=>{
    const plane=a===current?model:builders[a.id](scene);
    if(plane!==model)comparison.set(a.id,plane);
    const label=document.createElement('span');
    label.textContent=a.name+' · '+a.length.toLocaleString('ru')+' м';
    $('#ruler').append(label);
  });
  $('#verify').hidden=compare;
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
  $('#meta').textContent=current.place+'   /   Длина '+metres(current.length)+'   /   Размах '+metres(current.span);
  $('p').textContent=verify?current.note:room?room[4]:current.text;
  if(compare){
    $('p').textContent='Самолёты показаны в одном масштабе. Выберите машину внизу и откройте её разрез или чертёж.';
  }
  $('#hint').textContent=(mode==='volume'?'Тяните для вращения':'Тяните для сдвига')+' · Колесо или щипок для масштаба';
  $('#reference').hidden=!verify;
  pressed($('#verify'),verify);
  $('#verify').textContent=verify?'Снять чертёж':'Наложить чертёж';
  const url=new URL(location.href);url.hash=current.id;
  url.searchParams.set('mode',mode);
  if(verify)url.searchParams.set('verify','1');else url.searchParams.delete('verify');
  history.replaceState(null,'',url);
  reset();
}
function select(a){
  model?.dispose();model=builders[a.id](scene);current=a;focus=0;
  const record=drawings.find(d=>d.aircraftId===a.id);
  $('#record').href='src/content/atlas.html?card='+encodeURIComponent(record.title);
  $('#scan-link').href='assets/encyclopedia/'+sheetPath(a);
  $('#scan-link').textContent=a.doc+' · Лист ↗';
  page=new Image();
  page.onload=registration;page.src=$('#scan-link').href;
  $('#tour').replaceChildren();
  ['Весь самолёт',...a.rooms.map(r=>r[0])].forEach((label,i)=>{
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{focus=i;if(i)verify=false;refresh()};
    $('#tour').append(b);
  });
  refresh();
}
for(const a of aircraft){
  const button=document.createElement('button');
  button.textContent=a.name;button.dataset.id=a.id;
  button.onclick=()=>select(a);$('nav').append(button);
}
for(const button of modes)button.onclick=()=>{
  mode=button.dataset.mode;focus=0;if(mode==='volume'||mode==='compare')verify=false;
  refresh();
};
$('#verify').onclick=()=>{
  verify=!verify;
  if(verify&&['volume','compare'].includes(mode))mode='profile';
  focus=0;refresh();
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
$('#status').hidden=true;
engine.runRenderLoop(()=>{
  if(playing)elapsed+=Math.min(.08,engine.getDeltaTime()/1000)*speed;
  model.tick(elapsed);comparison.forEach(plane=>plane.tick(elapsed));scene.render();
});
