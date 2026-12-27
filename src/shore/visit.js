import {byId} from './addresses.js';
import {room} from './room.js';
import {clamp} from './hoist.js';
import {journey,checkpoint,postmark} from '../campaign.js';

const button=(id,label)=>'<button data-op="'+id+'">'+label+'</button>';
const powered=new Set();
export function visitBuilding(engine,audio,destination,story,leave,life){
  const address=typeof destination==='string'?byId[destination]:destination;
  const [id,title,,kind,,name,line]=address;
  const {scene,camera,hoist,motor,screen,obstacles,update}=room(engine,address,life);
  const B=BABYLON;
  const overview=new B.ArcRotateCamera('План этажа',-Math.PI*.56,.49,18,new B.Vector3(0,1.23,0),scene);
  overview.minZ=.08;overview.fov=.85;
  let section=false;
  const host=document.createElement('section');
  host.id='inside';
  host.innerHTML='<header><b>'+title+'</b>'+button('section','Разрез')+button('exit',story?'В меню ×':'Наружу ×')+'</header>'+
    '<output></output><footer><small></small><div class="pad">'+
    [['KeyA','←'],['KeyW','↑'],['KeyS','↓'],['KeyD','→']].map(([key,title])=>'<button data-hold="'+key+'">'+title+'</button>').join('')+
    '</div><div class="actions">'+button('talk',name+' · E')+button('power','')+(hoist?button('operate',''):'')+'</div></footer>';
  document.body.append(host);
  const $=selector=>host.querySelector(selector);
  const action=id=>$('[data-op="'+id+'"]');
  const controller=new AbortController(),{signal}=controller;
  const held=new Set(),eye=camera.position;
  const grid=life?.grid,feed=grid?.local?.address(id);
  if(feed)host.dataset.feeder=feed.b.serial;
  const supplied=()=>!feed||grid.local.live(feed);
  const production=life&&(id==='mill'||id==='yard')?life.aval:null;
  let t=0,talk=-10,walking=0,drive=!!story,power=production?production[id]:powered.has(id),notice=0,drag=null,received=false,reading=false;
  const horizontal=()=>+held.has('KeyD')-held.has('KeyA');
  const forward=()=>+held.has('KeyW')-held.has('KeyS');
  function label(el,text){if(el.textContent!==text)el.textContent=text}
  function say(text,seconds=6){
    $('output').textContent=text;notice=t+seconds;
  }
  function sound(freq,length=.14){
    const c=audio.ctx;
    if(!c||!audio.masterGain||audio.muted)return;
    const o=c.createOscillator(),g=c.createGain(),now=c.currentTime;
    o.frequency.value=freq;g.gain.setValueAtTime(.047,now);
    g.gain.exponentialRampToValueAtTime(.0001,now+length);
    o.connect(g);g.connect(audio.masterGain);o.start();o.stop(now+length);
  }
  function apply(op){
    held.clear();
    if(op==='exit')return leave();
    if(op==='section'){
      section=!section;drag=null;
      scene.activeCamera=section?overview:camera;
      scene.clipPlane=section?new B.Plane(0,1,0,-2.46):null;
      action('section').textContent=section?'От первого лица':'Разрез';
      return;
    }
    if(section&&op==='talk')apply('section');
    if(op==='next')return leave('calais');
    if(op==='talk'){
      reading=false;drive=false;talk=t;
      // Stand at the free side of the counter for the exchange.
      eye.set(-2.01,1.55,-2.36);
      camera.rotation.y=Math.atan2(-3.62-eye.x,-1.92-eye.z);
      camera.rotation.x=Math.atan2(eye.y-1.47,Math.hypot(-3.62-eye.x,-1.92-eye.z));
      say(name+' — '+line);return;
    }
    if(op==='power'){
      if(!supplied()){say('Нет тока · проверьте ТП '+feed.b.serial);return}
      power=!power;power?powered.add(id):powered.delete(id);
      if(production){
        production.switchDrive(id,power,life);
        say(power?'Привод включён. '+line:id==='mill'?'Прокат остановлен. Паром заберёт только готовые листы.':'Компрессор остановлен. Поступающие листы останутся на складе.');
      }
      sound(power?360:190);return;
    }
    if(op==='operate'&&hoist){
      if(hoist.lift.landed){
        received=reading=true;
        hoist.open();talk=-10;
        eye.set(hoist.lift.loadX,1.54,-1.36);
        camera.rotation.set(.18,0,0);
        if(story){
          checkpoint('post');
          say('Опись № 6. «Для Алисы, радистки „Бродяги“. Включить приёмник в минуту отправления поезда». '+postmark(journey.light),1e5);
          action('operate').dataset.op='next';
          label(action('next'),'На борт «Бродяги» →');
        }else say(id==='post'?postmark(journey.light):'Груз принят. '+line);
        return;
      }
      drive=!drive;
      if(drive){talk=-10;eye.set(0,1.58,-3.42);camera.rotation.set(.022,0,0);notice=0}
    }
  }
  host.onclick=e=>{const op=e.target.dataset.op;if(op)apply(op)};
  host.onpointerdown=e=>{
    if(e.target.dataset.hold)held.add(e.target.dataset.hold);
    else if(!e.target.closest('button'))drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    e.target.setPointerCapture(e.pointerId);
  };
  host.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    if(section){
      overview.alpha-=(e.clientX-drag.x)*.006;
      overview.beta=clamp(overview.beta+(e.clientY-drag.y)*.005,.08,.91);
      drag.x=e.clientX;drag.y=e.clientY;return;
    }
    camera.rotation.y+=(e.clientX-drag.x)*.004;
    camera.rotation.x=clamp(camera.rotation.x+(e.clientY-drag.y)*.004,-1.34,1.32);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  host.onpointerup=host.onpointercancel=e=>{
    held.delete(e.target.dataset.hold);if(drag?.id===e.pointerId)drag=null;
  };
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    e.stopImmediatePropagation();e.preventDefault();
    if(e.repeat)return;
    if(e.code==='Escape')apply('exit');
    else if(e.code==='KeyV')apply('section');
    else if(e.code==='KeyE')apply('talk');
    else if(e.code==='KeyL')apply('power');
    else if(e.code==='KeyF'||e.code==='Enter')apply(action('next')?'next':'operate');
    else held.add(e.code);
  },{capture:true,signal});
  window.addEventListener('keyup',e=>held.delete(e.code),{capture:true,signal});
  window.addEventListener('blur',()=>held.clear(),{signal});
  function clear(x,z){
    return Math.abs(x)<4.4&&Math.abs(z)<3.89&&!obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
  }
  return {update(dt,day){
    t+=dt;
    const aspect=engine.getAspectRatio(camera);
    if(section)overview.radius=18*Math.max(1,.84/aspect);
    const speaking=t-talk<5.8;
    const fov=speaking?(aspect<.9?.85:.57):reading?(aspect<.9?1.39:.66):Math.max(.99,2*Math.atan(.65/aspect));
    camera.fov+=(fov-camera.fov)*(1-Math.exp(-8*dt));
    const x=horizontal(),z=forward();
    camera.rotation.y+=dt*1.65*(+held.has('ArrowRight')-held.has('ArrowLeft'));
    camera.rotation.x=clamp(camera.rotation.x+dt*(+held.has('ArrowDown')-held.has('ArrowUp')),-1.32,1.32);
    if(!section&&!drive&&(x||z)){
      reading=false;talk=-10;
      const a=camera.rotation.y,u=dt*2.37/Math.hypot(x,z);
      const dx=u*(x*Math.cos(a)+z*Math.sin(a)),dz=u*(z*Math.cos(a)-x*Math.sin(a));
      if(clear(eye.x+dx,eye.z))eye.x+=dx;
      if(clear(eye.x,eye.z+dz))eye.z+=dz;
      walking+=dt*12;eye.y=1.58+.022*Math.sin(walking);
    }
    if(hoist){
      const lift=hoist.lift,done=lift.landed;
      if(story||supplied())hoist.update(dt,drive?x:0,drive?z:0,held.has('Space'));
      if(!done&&lift.landed){
        drive=false;talk=t;
        sound(541,.5);audio.playDock?.(true);
        say(name+' — Распишитесь. Здесь. И здесь. Последняя подпись подтверждает, что первые две ваши.');
      }
      if(!received)label(action('operate'),lift.landed?'Открыть ящик · F':drive?'Отойти · F':'За пульт · F');
      if(drive)label($('small'),lift.prompt()+'　 W S — трос　 A D — ход　 Пробел — тормоз');
    }
    if(!drive){
      const stock=production?(id==='mill'?'Пар '+production.steam+'　Прокат '+production.pressTime+'/24　На складе '+production.stock:
        'Секции '+production.installed+'/4　Принято '+production.delivered+'　Клёпка '+(production.fitting?28-production.fitting:0)+'/28'):null;
      label($('small'),stock||'WASD — шаг　 Мышь или стрелки — обзор');
    }
    $('output').hidden=t>notice;
    const hot=supplied();
    const rpm=update(t,dt,t-talk<5.8?t-talk:-1,grid?.nightTest?0:day,power&&hot,hot);
    label(action('power'),!hot?'Нет тока · ТП '+feed.b.serial:(motor?(power?'Стоп':'Пуск')+' · '+Math.round(rpm*30/Math.PI)+' об/мин':screen?power?'Погасить экран':'Включить проектор':power?'Погасить свет':'Зажечь свет')+' · L');
  },dispose(){
    controller.abort();host.remove();scene.dispose();
  }};
}
