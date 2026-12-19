import {checkpoint,delivery} from '../campaign.js';
import {startChannelLife} from '../channelTraffic.js';
import {channelSight} from '../channelSight.js';
import {Run,marks,home,range,bearing,pulse,origin,slot} from './run.js';
import {stretch} from './scenery.js';

const key=(id,label)=>'<button data-key="'+id+'">'+label+'</button>';
const text=(el,s)=>{if(el.textContent!==s)el.textContent=s};
const dispatches=[
  'Буй I. Из журнала смотрителя. «На огне опять чайки. По штату на буе никого. Прошу начислять им жалованье и удерживать за порчу линзы».',
  'Буй II. Под стеклом чужая записка. «Мадлен, если опоздаем, посвети ещё полчаса. Везём детей из Кале».',
  'Буй III. На поручне вырезаны имена. В конце свежая надпись «Л. Дюваль, младший проводник».'
];
const notation=code=>code.replaceAll('.','• ').replaceAll('-','━ ').trim();
const clamp=n=>Math.min(1,Math.max(-1,n));

export function rescueMission(world,camera,exit,audio){
  startChannelLife(world);
  const V=BABYLON.Vector3,focus=new V(),aim=new V(),air=world.air;
  air.frontOffset=-146;
  const run=new Run(),a=run.tug,b=run.boat,model=stretch(world,run);
  const restore=channelSight(world,camera,world.channel.yard);
  const controller=new AbortController(),pressed=new Set();
  const on=(el,type,fn)=>el.addEventListener(type,fn,{capture:true,signal:controller.signal});
  const host=document.createElement('section');
  host.id='rescue';
  host.innerHTML='<header><b>Четвёртый огонь</b><span></span>'+key('Escape','Ⅱ')+'</header>'+
    '<aside><small>РАДИО &nbsp; / &nbsp; «ВАХТА»</small><p></p><div></div></aside>'+
    '<footer><nav></nav><div class="rudder">'+key('KeyA','◀ A')+key('KeyW','▲ Ход &nbsp; W')+
    key('Space','Стоп')+key('KeyS','▼ S')+key('KeyD','D ▶')+key('KeyV','Обзор')+'</div></footer><article hidden></article>';
  document.body.append(host);
  const $=q=>host.querySelector(q),dialog=$('article'),nav=$('nav'),actions=$('aside div');
  const lamps=[marks[0],b,marks[1],marks[2]];
  let lock=null,notice='',expiry=0,mode='',next=0,look=false,paused=false,token='',locked=true;
  const say=s=>{notice=s;expiry=run.time+4};
  function whistle(long){
    const c=audio.ctx;
    if(!c||!audio.masterGain||audio.muted)return;
    const o=c.createOscillator(),g=c.createGain(),t=c.currentTime,end=t+(long?.62:.17);
    o.frequency.value=590;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.065,t+.025);
    g.gain.linearRampToValueAtTime(.05,end-.03);g.gain.linearRampToValueAtTime(0,end);
    o.connect(g);g.connect(audio.masterGain);o.start();o.stop(end);
  }
  function sheet(title,body,buttons){
    pressed.clear();dialog.hidden=false;paused=true;
    audio.setAircraftEngine(0,0,false,true);
    dialog.innerHTML='<small>ЗАПАДНЫЙ ПРОХОД &nbsp; / &nbsp; «ШМЕЛЬ»</small><h2>'+title+'</h2><p>'+body+'</p><div>'+buttons+'</div>';
  }
  function finish(){
    let saved=true;
    try{localStorage.setItem(slot,run.result)}catch{saved=false}
    checkpoint('rescue',run.result);
    const dock=run.result==='dock';
    sheet(dock?'Место у борта':'Поправка к лоции',(dock?
      'В мастерской «Вахты» нашли в фонаре сто сорок семь имён. Мадлен записывала на стекле всех, кому показывала путь в тумане. Завтра ей поставят новый винт. Стекло велела не мыть.':
      'Вы закрепили «Светляк» у третьего буя. В просвете за кормой один за другим мигнули огни ночной переправы. В лоции дежурный вывел чернилами «Четыре». Карандашом приписал «Пока».')+' '+delivery(run.result),
      key('post','На почту Порт-Авала →')+
      (saved?key('history','Увидеть в мире'):'Запись недоступна на этом устройстве')+key('exit','В меню'));
  }
  function command(id){
    if(paused&&!['exit','post','history','Escape'].includes(id))return;
    if(id==='post'&&run.result)return exit('post');
    if(id==='exit')return exit();
    if(id==='history'){
      const url=new URL(location.href);
      url.searchParams.delete('rescue');url.searchParams.set('observe','1');url.searchParams.set('view','fourth');
      location.assign(url);return;
    }
    if(id==='Escape'){
      if(run.result)return exit();
      if(paused){paused=false;dialog.hidden=true;return}
      return sheet('Машины стоп','Выберите огонь на шкале или рулите A и D. Держите W для хода, S для реверса. Пробел удерживает катер на месте. V меняет ракурс. Вблизи сигналят клавишами 1 и 2. Чтобы подать или отдать трос, нажмите F.',key('Escape','Продолжить')+key('exit','В меню'));
    }
    if(id==='KeyV'){look=!look;return}
    if(id.startsWith('aim')){
      const p=targets()[Number(id.slice(3))];
      lock=lock===p?null:p;return;
    }
    if((id==='Digit1'||id==='Digit2')&&run.phase==='search'&&run.near){
      const long=id==='Digit2';
      whistle(long);
      run.litUntil=run.time+(long?.62:.17);
      if(!run.signal(long?'-':'.'))say('Не разобрали. Дайте обратный рисунок. Длинный вместо короткого, короткий вместо длинного.');
      else expiry=0;
    }
    if(id==='KeyF'){
      const before=run.phase;run.act();
      if(run.result){audio.playDock(true);return finish()}
      if(run.phase!==before){audio.playWinchTick(.28);lock=null;locked=true;look=false;expiry=0}
    }
    panel();next=0;
  }
  const motion=['KeyW','KeyS','KeyA','KeyD','Space'];
  const aliases={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
  function down(id){
    if(audio.ctx?.state==='suspended')audio.init();
    if(!motion.includes(id))return command(id);
    if(paused)return;
    pressed.add(id);
    if(id==='KeyA'||id==='KeyD'||id==='KeyS')lock=null;
    if(id==='KeyW'||id==='KeyS')locked=false;
  }
  on(window,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const id=aliases[e.code]||e.code;
    e.stopImmediatePropagation();
    if(!motion.includes(id)&&!['Digit1','Digit2','KeyV','KeyF','Escape'].includes(id))return;
    e.preventDefault();if(!e.repeat)down(id);
  });
  on(window,'keyup',e=>{pressed.delete(aliases[e.code]||e.code);e.stopImmediatePropagation()});
  on(window,'blur',()=>pressed.clear());
  on(host,'pointerdown',e=>{
    if(audio.ctx?.state==='suspended')audio.init();
    const button=e.target.closest('button');
    if(!button||!motion.includes(button.dataset.key))return;
    e.preventDefault();button.setPointerCapture(e.pointerId);down(button.dataset.key);
  });
  on(host,'lostpointercapture',e=>pressed.delete(e.target.dataset.key));
  on(host,'click',e=>{
    const id=e.target.closest('button')?.dataset.key;
    if(id&&!motion.includes(id))command(id);
  });
  const targets=()=>run.phase==='tow'?[home,marks[2]]:lamps;
  function panel(){
    const tow=run.phase==='tow',near=run.near,ready=run.phase==='alongside';
    const speed=Math.round(run.speed*3.6),at=targets().find(p=>range(a,p)<55);
    const drift=Math.atan2(run.wind.z,run.wind.x)-a.yaw;
    const arrow='↑↗→↘↓↙←↖'[(Math.round(drift*4/Math.PI)+8)%8];
    text($('header span'),speed+' км/ч   ·   ветер '+arrow+' '+Math.round(run.wind.speed)+' м/с');
    const list=targets();
    if(mode!==run.phase){
      mode=run.phase;
      nav.innerHTML=list.map((_,i)=>key('aim'+i,'<i></i><strong></strong><span></span>')).join('');
    }
    list.forEach((p,i)=>{
      const el=nav.children[i],angle=Math.round(bearing(a,p)*180/Math.PI);
      el.classList.toggle('chosen',p===lock);
      el.classList.toggle('lit',!p.code||pulse(p.code,run.time));
      text(el.children[1],tow?(i?'Буй III':'«Вахта»'):run.time>3.2?notation(p.code):'···');
      text(el.children[2],(Math.abs(angle)<4?'↑':angle<0?'◂':'▸')+' '+Math.round(range(a,p))+' м');
    });
    text($('aside small'),near&&!tow?'СВЕТЛЯК   /   МАДЛЕН':tow?'НА БУКСИРЕ   /   «СВЕТЛЯК»':'РАДИО   /   «ВАХТА»');
    const hint=tow?run.berth?'Отдайте конец. Здесь её примут.':
      at?'Держите стоп до полной остановки.':'На «Вахте» починят винт. У буя III Мадлен сможет светить ночной переправе. Куда ведём?':
      ready?(!near?'Вернитесь к огню ━ • ━, ближе 48 м.':run.speed>=5?'Сбавьте ход. Удерживайте пробел или «Стоп».':
      'Винт заклинило. Свечу паромам, пока не сядет батарея. Дадите конец?'):
      near?'Вызов  ━ • ━ .  Ответьте наоборот. Меняйте длинный на короткий и короткий на длинный.':
      at&&at!==b?dispatches[marks.indexOf(at)]:
      lock?'Держите W или «Ход». У огня катер затормозит сам. Руль отключает наведение.':
      'По лоции три буя, все мигают коротко. Найдите лишний огонь. Выберите его внизу и держите «Ход».';
    const edge=a.x<-145||a.x>700||a.z<-306||a.z>358;
    text($('aside p'),edge?'Граница прохода. Выберите огонь и возвращайтесь на фарватер.':expiry>run.time?notice:hint);
    const line=run.berth?key('KeyF',run.berth===home?'К мастерской · F':'Закрепить у III · F'):
      ready&&near&&run.speed<5?key('KeyF','Подать трос · F'):
      near&&!ready&&!tow?key('Digit1','• Короткий · 1')+key('Digit2','━ Длинный · 2')+' <b>'+notation(run.reply)+'</b>':'';
    if(line!==token){actions.innerHTML=token=line}
    for(const el of $('.rudder').children)el.classList.toggle('chosen',pressed.has(el.dataset.key)||(el.dataset.key==='KeyV'&&look));
  }
  function wind(p,t){
    const w=air.sample(air.point(origin[0]+p.x,origin[1]+p.z,origin[2]),t);
    const {x,z}=w;
    w.x=x*air.eastX+z*air.eastZ;w.z=z*air.eastX-x*air.eastZ;
    return w;
  }
  let angle=0,zoom=0;
  function frame(dt){
    if(paused)return;
    dt=Math.min(.1,dt);
    const t=world.simTime;
    run.wind=wind(a,t);
    const thrust=Number(pressed.has('KeyW'))-.65*pressed.has('KeyS');
    const helm=lock?clamp(bearing(a,lock)*2.1):Number(pressed.has('KeyD'))-pressed.has('KeyA');
    const hold=pressed.has('Space')||locked||(lock&&thrust>=0&&range(a,lock)<(run.phase==='tow'?54:37));
    run.advance(dt,helm,thrust,hold,run.wind,wind(b,t));
    model.update(run.time,camera);
    focus.copyFrom(model.tug.position);
    angle+=Math.atan2(Math.sin(a.yaw-angle),Math.cos(a.yaw-angle))*(1-Math.exp(-dt*6));
    zoom+=((look!==(run.phase==='tow')?1:0)-zoom)*(1-Math.exp(-dt*2.7));
    const yaw=angle+Math.atan2(air.eastZ,air.eastX),x=Math.cos(yaw),z=Math.sin(yaw);
    const portrait=window.innerWidth<window.innerHeight;
    const dist=31+zoom*34,side=portrait?4+zoom*6:9+zoom*10;
    camera.position.set(focus.x-dist*x-side*z,origin[2]+10+zoom*14,focus.z-dist*z+side*x);
    aim.set(focus.x+x*(14-zoom*26),origin[2]-.5+zoom*1.8,focus.z+z*(14-zoom*26));
    camera.fov=.94;camera.setTarget(aim);
    world._skyLifeCtx={airLine:world.airLine,isPlaying:false,camera};
    world.update(dt,null,camera.position);world.industrialCranes?.update(dt);
    world.updateShadowFocus?.(focus);
    if(run.time>=next){
      next=run.time+.083;
      const airspeed=Math.hypot(a.vx-run.wind.x,a.vz-run.wind.z);
      const load=hold ? .14 : .18+.45*Math.abs(thrust)+(run.line ? .13 : 0);
      audio.setAircraftEngine(load,airspeed);
      model.tug.liftDrive.power=.61+.42*load;
      panel();
    }
  }
  frame(0);
  return {focus,update:frame,dispose(){
    audio.setAircraftEngine(0,0,false,true);
    restore();controller.abort();host.remove();model.root.dispose();
    world.channel.traffic=null;world.airLine.ledger.life=null;
  }};
}
