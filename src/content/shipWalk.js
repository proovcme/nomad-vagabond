import {channelRadio} from '../channelRadio.js';
import {ships} from './galleryBar.js';
import {deck,hangar} from './cruiserHull.js';
import {walkUse} from './walkUse.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const help='WASD — идти    ·    Тяните для обзора    ·    Shift — быстрее    ·    C — присесть    ·    F — действие';
function startZone(zones,room){
  if(!room)return 0;
  if(typeof room==='string')return zones.findIndex(zone=>zone.title===room);
  if(room.type==='bridge')return zones.findIndex(zone=>zone.bridge);
  if(room.type==='elevator')return zones.findIndex(zone=>zone.title==='Ангар');
  // The cutaway can have several rooms with the same caption on different decks.
  return zones.findIndex(zone=>!zone.outside&&room.x>=zone.left&&room.x<=zone.right&&
    (room.y>=zone.bottom&&room.y<=zone.top||Math.abs(room.y-room.h/2-zone.bottom)<.3));
}
export function shipWalk(engine,current){
  const B=BABYLON,canvas=engine.getRenderingCanvas();
  const ui=document.createElement('div');
  ui.id='walkUI';
  ui.innerHTML='<div class="walkTitle"><small></small><b></b></div>'+
    '<button id="leaveWalk">В галерею ×</button>'+
    '<div class="walkFoot"><div class="walkHint"></div><div class="walkStops" aria-label="Перейти на другой ярус"></div></div>'+
    '<div class="walkPad"><i></i></div><div class="walkLoad">Поднимаемся на борт…</div>';
  document.body.append(ui);
  const interaction=walkUse(ui);
  const el=q=>ui.querySelector(q);
  const stops=el('.walkStops'),hint=el('.walkHint'),pad=el('.walkPad'),loading=el('.walkLoad');
  const keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let session=null,look=null,stick=null,ax=0,az=0;
  let zone,index,x,z,y,pitch,yaw,bob=0,crouch=0,onStairs=false;
  function reset(){
    keys.clear();look=stick=null;ax=az=0;pad.firstChild.style.transform='';
  }
  function exit(){
    if(!session)return;
    const old=session;session=null;
    old.radio.dispose();reset();interaction.reset();old.scene.dispose();
    document.body.classList.remove('aboard');
    document.querySelector('#aboard').focus({preventScroll:true});
  }
  function enter(i,fromStairs=false){
    const ship=session.ship;
    if(!ship?.zones[i])return;
    zone=ship.enter(i);index=i;
    interaction.mount(ship.controls.items);
    if(!fromStairs){
      reset();onStairs=false;bob=crouch=0;
      ({x,z}=zone.floor.spawn);y=zone.height(x);
      yaw=Math.atan2(z-zone.tz,x-zone.tx);
      pitch=zone.outside?-.069:zone.bridge?-.17:zone.full?-.05:-.205;
      if(zone.title==='Трюм')pitch=.035;
      if(innerWidth<innerHeight&&ship.controls.items.length){
        const handle=ship.controls.items[0].node.getAbsolutePosition();
        if(B.Vector3.Distance(handle,new B.Vector3(x,y+zone.eye,z))<4.1){
          yaw=Math.atan2(z-handle.z,x-handle.x);
        }
      }
    }
    for(const [j,button] of [...stops.children].entries()){
      button.setAttribute('aria-pressed',String(j===i));
      if(j===i)button.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    canvas.focus({preventScroll:true});
  }
  async function start(requested){
    if(session)return;
    const {key,room}=current();
    const scene=new B.Scene(engine);
    scene.useRightHandedSystem=true;
    const camera=new B.FreeCamera('Пешком',B.Vector3.Zero(),scene);
    camera.minZ=.036;camera.maxZ=1350;camera.fov=1.09;
    const visit=session={scene,key,camera,radio:channelRadio(ui)};
    document.body.classList.add('aboard');
    el('small').textContent=ships.find(([id])=>id===key)[1];
    loading.hidden=false;loading.textContent='Поднимаемся на борт…';
    el('b').textContent='Прогулка';stops.replaceChildren();hint.textContent='';
    try{
      const {makeWalkShip}=await import('./walkShip.js');
      if(session!==visit)return;
      const ship=await makeWalkShip(scene,key,camera);
      if(session!==visit)return;
      visit.ship=ship;
      ship.zones.forEach((zone,i)=>{
        const btn=document.createElement('button');
        btn.textContent=zone.title;btn.title=String(i+1)+' · '+zone.title;
        btn.onclick=()=>enter(i);stops.append(btn);
      });
      const initial=ship.zones[requested]?requested:startZone(ship.zones,room);
      const target=ship.zones[initial];
      if(target&&!target.bridge&&typeof room==='object'&&room&&!ship.zones[requested]){
        // Start beside the selected exhibit even in a long shared passage.
        target.tx=room.x;
        target.x=clamp(room.x+Math.min(3,room.w*.26||0),target.left+.45,target.right-.45);
        if(room.type==='cat'){
          target.x=room.x;
          target.tz=room.z??.25;
          target.z=Math.min(target.hi-.36,target.tz+1.6);
        }
      }
      enter(Math.max(0,initial));
      if(target&&room?.type==='cat'&&!ship.zones[requested]){
        pitch=Math.atan2(room.y-y-zone.eye,Math.hypot(x-target.tx,z-target.tz));
      }
      loading.hidden=true;
    }catch(error){
      if(session!==visit)return;
      console.error(error);
      visit.ship=null;loading.textContent='Не удалось открыть корабль. Вернитесь в галерею и попробуйте ещё раз.';
    }
  }
  const board=document.querySelector('#aboard');  board.onclick=()=>start();board.disabled=false;
  const query=new URLSearchParams(location.search);
  let autoStart=query.has('walk');
  el('#leaveWalk').onclick=exit;
  window.addEventListener('blur',reset);
  window.addEventListener('hashchange',exit,{capture:true});
  window.addEventListener('pagehide',exit);
  window.addEventListener('keydown',e=>{
    if(!session||e.ctrlKey||e.metaKey||e.altKey)return;
    e.stopImmediatePropagation();
    if(e.code==='KeyR'||(e.code==='Escape'&&session.radio.open)){
      e.preventDefault();if(!e.repeat)session.radio.toggle();return;
    }
    if(e.target.matches('input[type=range],summary'))return;
    if(e.code==='Tab'||(e.target instanceof HTMLButtonElement&&['Enter','Space'].includes(e.code)))return;
    e.preventDefault();
    if(e.code==='Escape'){exit();return}
    if(!session.ship)return;
    if(!e.repeat){
      if(/^Digit[1-9]$/.test(e.code))enter(+e.code.slice(-1)-1);
      if(e.code==='Home')enter(index);
      if(e.code==='KeyE')enter((index+1)%session.ship.zones.length);
      if(e.code==='KeyF')interaction.use();
    }
    keys.add(e.code);
  },true);
  window.addEventListener('keyup',e=>keys.delete(e.code),true);
  for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel']){
    canvas.addEventListener(name,e=>{
      if(!session)return;
      e.stopImmediatePropagation();
      if(name==='wheel'){e.preventDefault();return}
      if(!session.ship)return;
      if(name==='pointerdown'&&!look){
        canvas.focus();canvas.setPointerCapture(e.pointerId);
        look=e;
      }else if(look?.pointerId===e.pointerId){
        if(name==='pointermove'){
          const speed=e.pointerType==='touch' ? .006:.004;
          yaw+=(e.clientX-look.clientX)*speed;
          pitch=clamp(pitch-(e.clientY-look.clientY)*speed,-1.34,1.34);
          look=e;
        }else look=null;
      }
    },{capture:true,passive:false});
  }
  pad.onpointerdown=e=>{
    if(!session?.ship||stick!==null)return;
    stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e);
  };
  pad.onpointermove=e=>{
    if(e.pointerId!==stick)return;
    const box=pad.getBoundingClientRect(),r=box.width*.32;
    const dx=e.clientX-box.x-box.width*.5,dz=e.clientY-box.y-box.height*.5;
    const norm=Math.max(r,Math.hypot(dx,dz));
    ax=dx/norm;az=-dz/norm;
    pad.firstChild.style.transform='translate('+ax*r+'px,'+-az*r+'px)';
  };
  pad.onlostpointercapture=()=>{stick=null;ax=az=0;pad.firstChild.style.transform=''};
  function step(a,b){
    if(session.key==='cruiser'&&index<2){
      const inLane=Math.abs(b-7.3)<.84;
      const end=index===0?6:-5;
      if(!onStairs&&inLane&&Math.abs(a-end)<.44&&Math.abs(x-end)<.51)onStairs=true;
      if(onStairs){
        if(!inLane)return;
        if(a>6.54||a< -5.54){
          const next=a>6?0:1;
          if(next!==index)enter(next,true);
          onStairs=false;
        }else{
          x=a;z=b;y=hangar+clamp((x+5)/11,0,1)*(deck-hangar);
          return;
        }
      }
      if(a> -5.2&&a<6.2&&Math.abs(b-7.3)<1.32)return;
    }
    if(!zone.floor.canStand(a,b))return;
    const h=zone.height(a);
    if(Math.abs(h-y)>.28)return;
    x=a;z=b;y=h;
  }
  const key=code=>Number(keys.has(code));
  function frame(dt){
    if(autoStart&&!board.hidden&&document.querySelector('#status').hidden){
      autoStart=false;
      start(Number(query.get('walk'))-1);
    }
    if(!session)return false;
    const {ship,camera,scene}=session;
    if(!ship)return true;
    yaw+=(key('ArrowRight')-key('ArrowLeft'))*dt*1.72;
    pitch=clamp(pitch+(key('ArrowUp')-key('ArrowDown'))*dt*1.23,-1.34,1.34);
    const f=key('KeyW')-key('KeyS')+az,r=key('KeyD')-key('KeyA')+ax;
    const speed=(key('ShiftLeft')||key('ShiftRight')?5.15:2.55)*(zone.small ? .54:1)*(key('KeyC') ? .52:1);
    const d=dt*speed/Math.max(1,Math.hypot(f,r)),n=Math.ceil(d/.035);
    const cs=Math.cos(yaw),sn=Math.sin(yaw);
    const oldX=x,oldZ=z;
    if(f||r)for(let j=0;j<n;j++){
      step(x+(-cs*f+sn*r)*d/n,z);
      step(x,z+(-sn*f-cs*r)*d/n);
    }
    const distance=Math.hypot(oldX-x,oldZ-z);
    bob+=distance*4.45;
    crouch+=(key('KeyC')*.39-crouch)*(1-Math.exp(-dt*13));
    const dy=reduced?0:Math.min(.025,distance*.37)*Math.sin(bob);
    camera.position.set(x,y+zone.eye*(1-crouch)+dy,z);
    camera.setTarget(new B.Vector3(x-cs,camera.position.y+Math.tan(pitch),z-sn));
    const name=onStairs?'Трап':ship.location(x);
    if(el('b').textContent!==name)el('b').textContent=name;
    const near=session.key==='cruiser'&&index<2&&Math.hypot(x-(index? -5:6),z-7.3)<6;
    const title=near||onStairs?'Трап    ·    Ангар ⇄ Полётная палуба':zone.eye<1.12?'Тесный отсек    ·    Идём пригнувшись':help;
    if(hint.textContent!==title)hint.textContent=title;
    ship.update(dt);scene.render();
    interaction.draw(scene,camera);
    return true;
  }
  return {frame,exit};
}
