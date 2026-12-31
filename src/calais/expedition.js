import {chapterIndex} from '../campaign.js';
import {journey,checkpoint,postmark,epilogue} from '../campaign.js';
import {startChannelLife} from '../channelTraffic.js';
import {channelSight} from '../channelSight.js';
import {places,notes,slot,restore,fresh,ports,add,lead,tasks,has,finish,endings,edition} from './case.js';
import {objects,scenery} from './scenery.js';
import {conversation} from './stories.js';
import {button as b,machines,result,ready,start,turn,face,solve,signal} from './instruments.js';
import {LastTrain} from './train.js';
import {voyage,deltaAngle} from './voyage.js';

const para=text=>text?'<p>'+text.replaceAll('\n','<br>')+'</p>':'';
const list=buttons=>'<div class="cl-list">'+buttons+'</div>';
const codeLink=(cmd,label,key)=>b(cmd,label+' <kbd>'+key+'</kbd>');
const clamp=(v,a,c)=>Math.max(a,Math.min(c,v));
export function expedition(world,camera,exit,audio){
  startChannelLife(world);
  const B=BABYLON,V=B.Vector3,scene=world.scene,controller=new AbortController();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:controller.signal,capture:true});
  const state=fresh(),keys=new Set(),focus=new V(),player=new V(),offset=new V();
  let durable=true;
  try{Object.assign(state,restore(localStorage.getItem(slot)))}catch{durable=false}
  const model=scenery(world,state,world.calaisRig);
  world.calaisRig=model.antenna;
  const restoreSight=channelSight(world,camera,world.channel.yard);
  const host=document.createElement('section');
  host.id='calais';
  host.innerHTML='<header><div class="cl-station"><small></small><strong></strong></div><nav>'+
    codeLink('near','Осмотр','R')+codeLink('journal','Записи','J')+codeLink('chart','Карта','M')+b('pause','Ⅱ','aria-label="Меню экспедиции"')+
    '</nav></header><div class="cl-lens"></div><aside class="cl-sheet" hidden></aside><div class="cl-call" hidden></div><footer></footer>';
  document.body.append(host);
  const $=q=>host.querySelector(q),sheet=$('.cl-sheet'),call=$('.cl-call'),foot=$('footer');
  let yaw=0,pitch=0,time=0,stepClock=0,walk=null,flight=null,cinema=null,toast=0,drag=null,book=false;
  let mode='',action='',hints=0,near=null,station,footprint='';
  const acting={player,clock:0,dt:0,speaker:'',start:0,duration:0};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let portrait=null,zoom=0;
  const found=(...ids)=>has(state,...ids);
  function save(){
    try{localStorage.setItem(slot,JSON.stringify(state));durable=true}catch{durable=false}
  }
  function cue(hz=430,duration=.11,delay=0){
    const c=audio.ctx;
    if(!c||!audio.masterGain||audio.muted)return;
    const oscillator=c.createOscillator(),gain=c.createGain(),t=c.currentTime+delay;
    oscillator.frequency.value=hz;
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.16,t+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    oscillator.connect(gain);gain.connect(audio.masterGain);oscillator.start(t);oscillator.stop(t+duration+.01);
  }
  function notify(text,length=4){toast=length;call.textContent=text;call.hidden=false}
  function page(tag,title,body,kind='page'){
    if(kind!=='conversation'){acting.speaker='';portrait=null}
    mode=kind;keys.clear();walk=null;sheet.hidden=false;
    sheet.className='cl-sheet cl-'+kind;
    sheet.innerHTML='<div class="cl-line"><small>'+tag+'</small>'+b('close','×','aria-label="Закрыть"')+'</div><h2>'+title+'</h2>'+body;
    sheet.scrollTop=0;host.classList.add('reading');
  }
  function close(){
    acting.speaker='';portrait=null;sheet.hidden=true;mode='';hints=0;book=false;keys.clear();host.classList.remove('reading');
  }
  function intro(){
    const played=state.log.length||state.visited.length>1;
    page('БРОДЯГА &nbsp; / &nbsp; ОБРАТНЫЙ АДРЕС','Последний поезд<br>на Кале',
      '<div class="cl-ticket"><b>BOULOGNE &nbsp; → &nbsp; CALAIS</b><span>6</span><em>Один детский &nbsp; • &nbsp; без обратного</em></div>'+
      (journey.step>=chapterIndex('calais')?para(postmark(journey.light)):'')+
      para(played?'В журнале '+state.log.length+' записей. Последняя стоянка — '+places[state.at][0]+'.':'Раз в минуту в эфире звонит вокзальный колокол. В расписании эту ветку зачеркнули ещё до того, как вы стали капитаном.')+
      list(b('begin',played?'Продолжить экспедицию':'Принять вахту →')+(played?b('reset','Начать заново'):'')+b('help','Как играть')+b('exit','В главное меню'))+
      '<small>'+(durable?'Автосохранение в этом браузере':'Хранилище недоступно · прогресс только до выхода')+'</small>','intro');
  }
  function enter(id){
    if(!state.visited.includes(id))state.visited.push(id);
    state.at=id;model.enter(id);station=model.sites[id];
    player.set(0,1.62,-4.08);yaw=0;pitch=-.034;walk=flight=null;footprint='';
    $('.cl-station small').textContent=places[id][1];
    $('.cl-station strong').textContent=places[id][0];
    host.classList.remove('flying');
    if(id!=='ship'&&station.items.some(n=>n.actor))cue(571,.29);
  }
  function journal(){
    book=true;
    const entries=[...state.log].reverse().map(n=>b('note '+n,notes[n][0])).join('');
    page('КАПИТАНСКАЯ КНИЖКА · '+state.log.length,'Дело № 6',
      para(lead(state))+(journey.step>=chapterIndex('calais')?para(postmark(journey.light)):'')+list(b('near','Осмотреть стоянку')+b('chart','Карта причалов')+(state.ending?b('edition','Итоговый выпуск'):''))+
      '<h3>Свидетельства</h3>'+list(entries||'Здесь останутся найденные документы.'),'journal');
  }
  function note(id,record=false){
    if(record&&add(state,id)){
      save();cue();cue(679,.23,.09);
      if(id==='array')return show('machine');
      if(id==='power')audio.playUpgrade();
      if(id==='voice'||id==='wax'){cue(940,.61,.21);cue(940,.41,.69)}
    }
    const [title,text]=notes[id];
    const more={
      voice:b('go alice','Подойти к Алисе'),alice:b('take promise','Обещать ей первый ответ'),
      key:b('go ticket','Осмотреть найденный билет'),menu:b('go key','Показать портье'),
      diagram:b('go route','Подойти к пульту'),recipe:b('go drum','К испытательному стенду'),
      lock:b('go child','Посмотреть за жезлом'),east:b('chart','Проложить курс'),
      west:b('go fix','К штурманскому столу'),power:b('go final','К диспетчерскому столу'),
    };
    page((record?'На полях · ':'Архив · ')+String(state.log.indexOf(id)+1).padStart(2,'0'),title,para(text)+
      list((record&&(id!=='alice'||!found('promise')&&!found('reunion'))?more[id]||'':'')+
      (book?b('journal','← К записям'):b('close','Убрать в книжку'))));
  }
  function chart(){
    if(flight)return;
    const known=ports(state),p=station.dock;
    const coords=id=>{const q=model.sites[id].dock;return [34+(q.x+650)*.164,41+(q.z+1080)*.112]};
    const points=known.map((id,i)=>{
      const [x,y]=coords(id);
      return '<g transform="translate('+x+' '+y+')" data-do="fly '+id+'"><circle r="11" fill="'+(id===state.at?'#ab341f':'#143e49')+'"/><text text-anchor="middle" y="4" fill="#fff1cd">'+(i+1)+'</text></g>';
    });
    const map='<svg class="cl-chart" viewBox="0 0 410 243"><path d="M5 8H405V235H5Z" fill="none" stroke="#997d51"/>'+
      '<path d="M0 64Q90 165 186 226T410 130 M0 54Q90 155 186 216T410 120 M40 0L260 245" fill="none" stroke="#499094" stroke-dasharray="3 4"/>'+
      '<polyline points="'+state.visited.map(id=>coords(id).join(',')).join(' ')+'" fill="none" stroke="#a13c22" stroke-width="1.5"/>'+points.join('')+'</svg>';
    page('ПОЧТОВЫЙ КАТЕР «СИНИЦА»','Выбрать причал',map+list(known.map((id,i)=>b('fly '+id,
      (i+1)+' · '+places[id][0]+'<small>'+(id===state.at?'здесь':Math.round(V.Distance(p,model.sites[id].dock))+' м')+'</small>',id===state.at?'disabled':'')).join(''))+
      para('Выберите пункт для вылета. Новые адреса появятся по ходу расследования.'),'map');
  }
  function nearby(){
    if(flight)return;
    page(places[state.at][1],'Осмотреться',list(station.items.filter(item=>!item.hidden).map(item=>b('go '+item.id,item.label+'<small>'+
      (found(result(item.id))?'✓ ':'' )+Math.hypot(player.x-item.x,player.z-item.z).toFixed(1)+' м</small>')).join('')+b('chart','К причалу ↗'))+
      para('Выберите предмет, чтобы подойти к нему. Можно идти самостоятельно — WASD, обзор мышью с зажатой кнопкой, E рядом с предметом.'));
  }
  function instrument(id,failed=false){
    const spec=tasks[id]||machines[id],missing=ready(state,id);
    if(missing.length)return page('МЕХАНИЗМ · '+places[state.at][0],spec[0],para('Не хватает следующего')+list(missing.map(i=>'<p>• '+notes[i][0]+'</p>').join('')+b('journal','Открыть книжку')));
    const v=state.work[id]??start(id),indices=tasks[id]?4:2;
    const related={locker:['key','ticket','time'],receiver:['case'],safe:['song','bulb'],route:['diagram'],drum:['recipe'],fix:['east','west'],motor:['plan']};
    const evidence=(related[id]||[]).filter(n=>found(n)).map(n=>'<details><summary>'+notes[n][0]+'</summary>'+para(notes[n][1])+'</details>').join('');
    page('РАБОЧИЙ СТОЛ · '+places[state.at][0],spec[0],para(spec[1])+
      (id==='motor'?'<small>Крайние пары цифр · первое и третье колёса</small>':id==='safe'?'<small>● короткий &nbsp; ━━ длинный</small>':'')+
      '<div class="cl-gear">'+face(id,v)+'</div>'+
      (failed?'<p class="cl-error">'+({route:'Дрезина упёрлась в разрыв или вышла наверху.',drum:'Крюки не уравновешены. Проверить гири.',fix:'Катер вернулся с пустой сетью. Проверьте пересечение лучей.',receiver:'Только треск и обрывки прогноза.'}[id]||'Нет отклика. Попробуем ещё.')+'</p>':'')+
      list(b('check',id==='route'?'Пустить дрезину':id==='safe'?'Отстучать':id==='receiver'?'Слушать':'Проверить')+
        '<div class="cl-row">'+b('clear','Сброс')+b('hint',hints?'Ещё подсказка':'Подсказка')+'</div>')+
      (hints?para(spec[indices+hints-1]):'')+evidence+
      (journey.step>=chapterIndex('calais')&&((id==='locker'&&journey.light==='dock')||(id==='safe'&&journey.light==='light'))?
        '<details><summary>Из ящика № 6</summary>'+para(postmark(journey.light))+'</details>':''),'instrument');
  }
  function talk(id){
    const info=conversation(state,id);
    if(!info)return;
    portrait=station.items.find(o=>o.id===action&&o.actor);
    if(portrait){
      acting.start=acting.clock;acting.duration=Math.min(5.6,1.4+info[1].length*.025);
      acting.speaker=action;acting.listening=id==='alice'||id==='scratch';
    }
    page('РАЗГОВОРЫ И НАХОДКИ',info[0],para(info[1])+list(info[2]||b('close','Вернуться')),portrait?'conversation':'page');
  }
  function interact(id){
    action=id;book=false;hints=0;
    if(id==='map')return chart();
    if(id==='gap')return show('gap');
    if(id==='final'){
      if(state.ending)return newspaper();
      if(!found('mother','wax','power','alice','voice'))return page('ПРИЁМНЫЙ ПУТЬ','Ход закрыт',para('Сначала проверьте питание, сверьтесь с книгой дежурств и узнайте, чей голос слышен на валике. Алиса на «Бродяге» поможет его узнать.')+list(b('journal','Книжка')));
      return page('КАЛЕ · ПОСЛЕДНЯЯ СМЕНА','Что передать в эфир?',para(found('reunion')?'Обе сестры у аппарата. Дежурный ждёт вашего решения.':'Вы ещё можете доставить письмо Леони. Сейчас у аппарата один дежурный.')+
        Object.entries(endings).map(([k,[title,body]])=>list(b('choose '+k,title,k==='secret'&&!found('trust','reunion')?'disabled':''))+para(body)).join('')+
        (!found('trust')?'<small>Для закрытой линии нужны печать Леони и разговор сестёр.</small>':''));
    }
    if(id==='trust'||id==='alice'||id==='plan'||id==='witness'||id==='key')return talk(id);
    if(id==='child'&&!found('lock'))return page('ПОД ПЛОМБОЙ','Письмо за стеклом',para('Конверт прижат к стенке жезлом. Ключ вынимается через почтовый сейф.'));
    if(id==='lit'&&!found('bulb'))return page('САДЫ','Сгоревшая лампа',para('На оправе вензель Северного огня. Запасная должна быть на маяке.'));
    if(id==='print'&&!found('manifest'))return talk('plate');
    if(id==='photo'&&!found('negative'))return page('ФОТОАРХИВ','Кассета опечатана',para('Архив откроют после сверки типографского клише.'));
    if(found(result(id)))return note(result(id));
    if(tasks[id]||machines[id])return instrument(id);
    if(notes[id])return note(id,true);
    talk(id);
  }
  function navigate(id){
    const item=station.items.find(n=>n.id===id);
    if(!item)return;
    close();
    const points=[];
    // A clear aisle across each room. Approach the far tables along it
    // rather than walking through the equipment in the vestibule.
    if(state.at!=='coach'){
      const side=player.z<1.6?-1.96:1.75;
      points.push([player.x,side],[0,side],[0,item.z>2?1.75:-1.96],[item.dx,item.z>2?1.75:-1.96]);
    }else points.push([0,player.z]);
    points.push([item.dx,item.dz]);
    walk={points,item};notify(item.label,1.1);
  }
  function show(type){
    close();cinema={type,elapsed:0,duration:type==='bridge'?11:9};footprint='';
    if(type==='bridge'){
      cinema.run=new LastTrain();
      notify('Мост поднимают. Дальше можно вести поезд самому или передать управление машинисту.',8);
    }
    if(type==='machine')audio.playUpgrade();
    else {cue(356,1);cue(449,1.3,.24)}
    host.classList.add('projecting');
  }
  function endShow(){
    const type=cinema.type;
    cinema=null;host.classList.remove('projecting');footprint='';
    if(type==='machine')note('array');
    else if(type==='gap')page('ЗА ПОСЛЕДНЕЙ ОПОРОЙ','Два берега',para('На другом конце рельсы уходят в облака. Между пролётами виднеется клочок насыпи. Под ней стучит что-то похожее на вагонную дверь.'));
    else newspaper();
  }
  function newspaper(){
    page('ВЕЧЕРНИЙ КУРЬЕР · СПЕЦВЫПУСК',({bridge:'Последний поезд на Кале',ferry:'Почта вернулась по воздуху',secret:'Голос умолк. Письма идут.'})[state.ending],
      edition(state).map(para).join('')+para(epilogue(state.ending))+(!found('reply')?para('За полями газеты карандашом выведено «Капитан, зайдите ко мне в рубку. Алиса».'):'')+list(b('show '+state.ending,'Ещё раз увидеть развязку')+b('close','Остаться в мире')+b('exit','В главное меню')),'edition');
  }
  function pause(){
    page('ПОСЛЕДНИЙ ПОЕЗД НА КАЛЕ','Вахта приостановлена',para(durable?'Записи сохраняются автоматически. После выхода вернётесь на последний причал.':'Хранилище недоступно. После выхода записи не сохранятся.')+
      list(b('close','Продолжить')+b('help','Управление')+b('reset','Начать заново')+b('exit','В главное меню')));
  }
  function command(cmd){
    const [op,key,arg]=cmd.split(' ');
    audio.init();
    switch(op){
      case 'begin':close();notify(lead(state),6);break;
      case 'close':close();break;
      case 'pause':pause();break;
      case 'exit':exit();break;
      case 'help':page('ПАМЯТКА','Капитану',para('WASD — шаг, стрелки или перетаскивание — обзор. E — взять предмет или заговорить. R — выбрать предмет и подойти автоматически.\n\nJ — записная книжка. M — выбор причала. Катер набирает высоту и идёт по курсу. В полёте A/D меняют курс, W/S — тягу. F возвращает управление рулевому. Для ускорения нажмите 4×.\n\nУлики можно открыть прямо под приборами. Опытные механики оставили там же подсказки.')+list(b('close','Понятно')));break;
      case 'reset':page('СБРОС ЗАПИСЕЙ','Сдать дело в архив?',para('Все записи и переделки этой экспедиции будут удалены. Другие главы останутся без изменений.')+list(b('close','Оставить записи')+b('restart','Стереть и начать заново')));break;
      case 'restart':checkpoint('restartCalais');Object.assign(state,fresh());cinema=null;host.classList.remove('projecting');enter('ship');save();intro();break;
      case 'journal':journal();break;
      case 'chart':chart();break;
      case 'near':nearby();break;
      case 'note':note(key);break;
      case 'go':navigate(key);break;
      case 'talk':talk(key);break;
      case 'take':note(key,true);break;
      case 'turn':{
        const v=state.work[action]=turn(action,state.work[action]??start(action),+key,+arg);
        if(['east','west'].includes(action)){const tone=signal(action,v);cue(270+tone*5);if(tone===100)cue(770,.16,.2)}
        else cue(330,.06);
        save();instrument(action);break;
      }
      case 'clear':state.work[action]=start(action);save();instrument(action);break;
      case 'hint':hints=Math.min(2,hints+1);instrument(action);sheet.scrollTop=sheet.scrollHeight;break;
      case 'check':{
        const v=state.work[action]??start(action);
        if(action==='safe')Array.from(v,(n,i)=>cue(607,n==='1'?.39:.12,.48*i));
        if(solve(action,v))note(result(action),true);
        else {cue(121,.34);instrument(action,true)}
        break;
      }
      case 'choose':page('РЕШЕНИЕ ДИСПЕТЧЕРА',endings[key][0],para(endings[key][1])+
        para('После передачи вернуть жезл можно только в новой игре.')+list(b('finish '+key,'Передать решение')+b('close','Пока отложить')));break;
      case 'finish':if(finish(state,key)){save();checkpoint('calais',key);show(key)}break;
      case 'show':show(key);break;
      case 'edition':newspaper();break;
      case 'skip':if(cinema)endShow();break;
      case 'auto':if(cinema?.run){cinema.run.automatic=!cinema.run.automatic;footprint=''}break;
      case 'notch':if(cinema?.run&&!cinema.run.wait){cinema.run.automatic=false;cinema.run.notch=Number(key);cue(190,.08)}break;
      case 'fly':
        if(!ports(state).includes(key)||state.at===key||flight)return;
        close();model.prepare(key);flight=voyage(world,model,key);host.classList.add('flying');
        $('.cl-station small').textContent='«Синица» · курс';
        $('.cl-station strong').textContent=places[key][0];
        audio.playDock();footprint='';notify('«Синица» · '+places[key][0],3);break;
      case 'lift':flight?.lift?.set(key);cue(255,.13);break;
      case 'fast':if(flight){flight.manual=false;flight.fast=!flight.fast}break;
      case 'helm':if(flight?.canSteer){flight.manual=!flight.manual;flight.fast=false;keys.clear();flight.orbit=0}break;
    }
  }
  host.onclick=e=>{
    const button=e.target.closest('[data-do]');
    if(button&&!button.disabled)command(button.dataset.do);
  };
  listen(window,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.code;
    e.stopImmediatePropagation();
    if(k==='Tab'||k==='Enter'&&e.target.closest?.('button'))return;
    if(['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Space'].includes(k))e.preventDefault();
    if(e.repeat)return;
    if(k==='Escape')return mode?close():pause();
    if(mode)return;
    if(cinema){
      if(cinema.run){
        const cmd={KeyW:'notch 1',KeyS:'notch -1',Space:'notch 0',KeyF:'auto'}[k];
        if(cmd)command(cmd);
      }else if(k==='Space')endShow();
      return;
    }
    if(flight?.lift){
      const cmd={KeyW:'lower',KeyS:'slow',Space:'hold',KeyF:'auto'}[k];
      if(cmd)command('lift '+cmd);
      return;
    }
    if(flight){
      if(k==='KeyF')return command('helm');
      if(k==='Space')return command('fast');
    }else{
      if(k==='KeyJ')return journal();
      if(k==='KeyM')return chart();
      if(k==='KeyR')return nearby();
      if(k==='KeyE')return near?navigate(near.id):nearby();
    }
    walk=null;keys.add(k);
  });
  listen(window,'keyup',e=>keys.delete(e.code));
  listen(window,'blur',()=>{keys.clear();drag=null});
  const lens=$('.cl-lens');
  lens.onpointerdown=e=>{
    if(mode||cinema)return;
    lens.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,0];walk=null;
  };
  lens.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
    if(flight)flight.orbit-=dx*.006;
    else {yaw-=dx*.005;pitch=clamp(pitch-dy*.005,-1.34,1.34)}
    drag=[e.clientX,e.clientY,drag[2]+Math.abs(dx)+Math.abs(dy)];
  };
  lens.onpointerup=e=>{
    if(drag&&drag[2]<6&&!flight&&!mode&&!cinema){
      const ray=scene.createPickingRay(e.clientX,e.clientY,B.Matrix.Identity(),camera);
      let best=Infinity,item;
      for(const o of station.items){
        const v=V.TransformCoordinates(new V(o.x,o.y,o.z),station.root.getWorldMatrix()).subtract(ray.origin);
        const d=V.Dot(v,ray.direction);
        if(d>0&&d<best&&v.lengthSquared()-d*d<.86){best=d;item=o}
      }
      if(item)navigate(item.id);else if(near)navigate(near.id);
    }
    drag=null;
  };
  lens.onlostpointercapture=()=>drag=null;
  function ground(dt){
    const coach=state.at==='coach';
    let moving=false;
    const down=k=>Number(keys.has(k));
    if(walk){
      const [x,z]=walk.points[0],dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);
      if(d<.07){
        walk.points.shift();
        if(!walk.points.length){
          const {item}=walk;walk=null;
          yaw=Math.atan2(item.x-player.x,item.z-player.z);pitch=item.actor?-.06:-.19;
          interact(item.id);
        }
      }else{
        yaw+=deltaAngle(Math.atan2(dx,dz)-yaw)*Math.min(1,dt*7);pitch*=Math.exp(-dt*5);
        const t=Math.min(1,dt*4.55/d);
        player.x+=dx*t;player.z+=dz*t;moving=true;
      }
    }else{
      yaw+=(down('ArrowLeft')-down('ArrowRight'))*dt*2;
      pitch=clamp(pitch+(down('ArrowUp')-down('ArrowDown'))*dt*1.6,-1.34,1.34);
      const strafe=down('KeyA')-down('KeyD'),forward=down('KeyW')-down('KeyS');
      const speed=(down('ShiftLeft')?4.8:2.6)*dt/Math.max(1,Math.hypot(strafe,forward));
      const ok=(x,z)=>station.items.every(o=>Math.abs(x-o.x)>(o.actor?.51:coach?.73:1.04)||Math.abs(z-o.z)>(coach?1.06:.83));
      const w=coach?1.53:4.7;
      const x=clamp(player.x+speed*(Math.sin(yaw)*forward+Math.cos(yaw)*strafe),-w,w);
      const z=clamp(player.z+speed*(Math.cos(yaw)*forward-Math.sin(yaw)*strafe),-4.57,coach?3.5:4.42);
      if(ok(x,player.z))player.x=x;
      if(ok(player.x,z))player.z=z;
      moving=!!(forward||strafe);
    }
    if(moving){stepClock-=dt;if(stepClock<=0){audio.playFootstep(false);stepClock=.39}}
    player.y=1.62+(moving?.022*Math.cos(stepClock*16):0);
    const m=station.root.computeWorldMatrix(true);
    V.TransformCoordinatesToRef(player,m,camera.position);
    const mobile=window.innerWidth<=760;
    const look=yaw-(mode&&mode!=='intro'&&!mobile?(portrait?.24:.36):0);
    let angle=pitch;
    if(portrait){
      const eyeHeight=1.53*portrait.actor.root.scaling.y;
      angle=Math.atan2(eyeHeight-player.y,Math.hypot(player.x-portrait.x,player.z-portrait.z));
      angle-=mobile?.23:.103;
    }
    offset.set(Math.sin(look)*Math.cos(angle),Math.sin(angle),Math.cos(look)*Math.cos(angle));
    V.TransformNormalToRef(offset,m,focus);focus.addInPlace(camera.position);camera.setTarget(focus);
    near=null;let best=1;
    for(const o of station.items){
      const dx=o.x-player.x,dz=o.z-player.z,d=Math.hypot(dx,dz);
      const score=Math.abs(deltaAngle(Math.atan2(dx,dz)-yaw))+.073*d;
      if(d<3.21&&score<best){best=score;near=o}
    }
  }
  function frame(dt){
    const {type,duration}=cinema;
    const u=clamp((cinema.elapsed+=dt)/duration,0,1);
    const eye=camera.position;
    if(type==='machine'){
      const m=model.antenna.arm.computeWorldMatrix(true);
      V.TransformCoordinatesToRef(new V(-11+18*u,7,-17),m,eye);
      V.TransformCoordinatesToRef(new V(0,4.7,0),m,focus);
    }else if(type==='bridge'||type==='gap'){
      if(type==='gap'){eye.set(900+124*u,186,306);focus.set(1026,101,387)}
      else if(u<1){eye.set(996,209,187);focus.set(1026,107+u*55,364)}
      else{
        const run=cinema.run,before=run.wait;
        if(dt&&run.step(dt)){endShow();return}
        if(!before&&run.wait){cue(491,.55);cue(617,.63,.3)}
        const x=854+run.x;
        eye.set(x-34,161,319);focus.set(x+4,139,364);
      }
    }else if(type==='ferry'){
      focus.copyFrom(model.shuttle.position);eye.copyFrom(focus).addInPlaceFromFloats(-20+30*u,8,-27);
    }else {focus.copyFrom(model.sites.garden.root.position);eye.copyFrom(focus).addInPlaceFromFloats(-44+76*u,20,-65)}
    camera.setTarget(focus);
    if(u>=1&&!cinema.run)endShow();
  }
  function footer(){
    if(flight?.lift){
      const r=flight.lift,setting=r.automatic?'auto':r.mode;
      if(footprint!=='lift'+setting){
        footprint='lift'+setting;
        foot.innerHTML='<div class="cl-rail cl-lift"><strong></strong><div class="cl-row">'+
          Object.entries({lower:'Спуск · W',slow:'Малый ход · S',hold:'Стоп · пробел',auto:'Механик · F'}).map(([k,l])=>
            b('lift '+k,l,'aria-pressed="'+(k===setting)+'"')).join('')+'</div><div class="cl-rail-tip"></div></div>';
      }
      foot.querySelector('strong').textContent='Лебёдка · до настила '+r.remaining.toFixed(1)+' м · '+r.speed.toFixed(1)+' м/с';
      foot.querySelector('.cl-rail-tip').textContent=r.warning?'Сработал ловитель. Продолжайте на малом ходу.':
        'Спустите клеть к вагону. За шесть метров до настила перейдите на малый ход.';
      return;
    }
    if(cinema?.run&&cinema.elapsed>=cinema.duration){
      const r=cinema.run;
      if(footprint!=='run'+r.automatic+r.notch){
        footprint='run'+r.automatic+r.notch;
        foot.innerHTML='<div class="cl-rail"><strong></strong><div class="cl-row">'+
          ['Тормоз · S','Выбег · пробел','Тяга · W'].map((l,i)=>b('notch '+(i-1),l,'aria-pressed="'+(!r.automatic&&r.notch===i-1)+'"')).join('')+
          b('auto',r.automatic?'Взять управление':'Машинист · F')+'</div><div class="cl-rail-tip"></div></div>';
      }
      foot.querySelector('strong').textContent=['Пост у пролома','Входной сигнал','Вокзал Кале'][r.stop]+' · '+Math.round(r.remaining)+' м   /   '+Math.round(r.speed*3.6)+' км/ч   /   тормозной путь '+Math.ceil(r.distance)+' м';
      foot.querySelector('.cl-rail-tip').textContent=r.message||'Остановитесь в пределах 4 м от створа. Тормозите, когда тормозной путь сравняется с остатком.';
      return;
    }
    const stamp=cinema?cinema.type:flight?'fly'+flight.manual+flight.fast+flight.canSteer:walk?'walk':near?.id||'base';
    if(stamp!==footprint){
      footprint=stamp;
      foot.innerHTML=cinema?'<strong>'+(endings[cinema.type]?.[0]|| (cinema.type==='gap'?'Километр сорок седьмой':'Новая оснастка · «Бродяга»'))+'</strong>'+(cinema.run?b('auto',cinema.run.automatic?'Взять управление':'Доверить машинисту'):b('skip','Дальше →')):
        flight?'<strong></strong>'+b('helm',flight.manual?'По курсу · F':'За штурвал · F',flight.canSteer?'':'disabled')+b('fast',flight.fast?'1×':'4×'):
        walk?'<small>Идём · WASD для остановки</small>':
        (near?codeLink('go '+near.id,near.label,'E'):codeLink('near','Осмотреться','R'))+'<small>WASD · шаг &nbsp; / &nbsp; тяните для обзора</small>';
    }
    if(flight&&!cinema)foot.querySelector('strong').textContent=flight.message();
  }
  enter(state.at);intro();
  return {focus,get sheltered(){return !flight&&!cinema&&!['ship','spur'].includes(state.at)},
    update(dt){
      const elapsed=mode?0:Math.min(dt,.1);
      time+=elapsed;
      if((toast-=dt)<=0)call.hidden=true;
      acting.dt=mode==='conversation'||!mode?Math.min(dt,.1):0;
      acting.clock+=acting.dt;
      zoom+=((portrait?1:0)-zoom)*(reduced?1:1-Math.exp(-Math.min(dt,.1)*12));
      camera.fov=(flight||cinema) ? .84 : 1.06-zoom*(window.innerWidth<=760?.32:.54);
      if(cinema)frame(elapsed);
      else if(flight){
        if(elapsed&&flight.step(elapsed,keys)){
          enter(flight.to);save();audio.playTouchdown(.2,false);notify(places[state.at][2]);ground(0);
        }else flight.camera(camera,focus);
      }else ground(elapsed);
      model.update(time,cinema?cinema.elapsed/cinema.duration:1,flight,cinema?.run,acting);
      if(elapsed){
        world._skyLifeCtx={airLine:world.airLine,isPlaying:false,camera};
        world.update(elapsed,null,camera.position);world.industrialCranes?.update(elapsed);
        world.updateShadowFocus?.(focus);
      }
      footer();
    },
    dispose(){
      restoreSight();controller.abort();host.remove();model.root.dispose();
      world.channel.traffic=null;world.airLine.ledger.life=null;
    }
  };
}
