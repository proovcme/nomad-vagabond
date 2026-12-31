import {charts,unlocked} from '../meridian/log.js';
import {signed} from '../meridian/crew.js';
import {theatre} from '../meridian/theatre.js';
import {cable,decode} from '../letters/ocean.js';
import {readCase} from '../letters/case.js';
import {findStand,siding} from '../letters/route.js';
import {investigation} from '../letters/visit.js';
import {market} from '../quays/market.js';
import {approach,onSquare} from '../quays/plan.js';
import {wreckId,inquiry} from './wrecks.js';
import {registerCoast,keelGuard} from './anchorages.js';
import {Sailing,compass} from './sailing.js';
import {coastScene,ShoreBoots} from './landing.js';
import {chart,button,fleetMarks} from './chart.js';
import {letter} from './logbook.js';
import {WatchRoute,wheelKeys} from './watchRoute.js';
import {Work} from './work.js';
import {gear} from './gear.js';
import {input} from './boots.js';
import {deck} from '../content/cruiserHull.js';
import {wheel} from './handling.js';
import {engineEffects} from './exhaust.js';
import {startChannelLife} from '../channelTraffic.js';
import {channelSight} from '../channelSight.js';

import {track,yardLength,carAt} from '../seas/tram.js';
import {rangeCache} from '../seas/range.js';
import {northernTraffic} from '../seas/ports.js';
import {lineService} from '../seas/convoys.js';
import {Exchange,marketId} from '../seas/exchange.js';
import {cross,slot,readVoyage,quotation,bulletin} from '../seas/passage.js';
export function cruise(world,camera,exit,audio){
 const B=BABYLON,V=B.Vector3,scene=world.scene,base=world.vagabondBase,group=base.group,root=base.exterior.root;
 const position=group.position.clone(),rotation=group.rotation.clone(),near=camera.minZ,fov=camera.fov;
 const restoreVelocity=base.velocity.clone();
 const north=world.northern;
 if(!north)startChannelLife(world);
 const restore=north?()=>{}:channelSight(world,camera,world.channel.yard);
 const coast=north?{ports:[...world.northPorts],restore(){}}:registerCoast(world);
 const saved=readVoyage(),docket=readCase(saved.docket);
 if(north&&!world.remote&&!world.atlantic&&docket.connected)coast.ports.push(siding());
 let canSave=true,mode='courses',dispatch=-1,transit=false;
 const course=new URLSearchParams(location.search).get('course');
 const requested=!north&&course===wreckId;
 if(requested&&!saved.target)saved.target=wreckId;
 const p=new Sailing(coast.ports,saved),b=new ShoreBoots(),quays=coastScene(scene,coast.ports);
 if(requested)p.choose(wreckId);
 p.docket=docket;
 p.sea=world.remote||(world.atlantic?'atlantic':north?'north':'channel');
 p.exchange=new Exchange(saved.network,world.airLine);
 if(north)p.exchange.obstructed=(id,t)=>{
  if(!b.ashore||b.port.station||b.port.id!==id||Math.abs(b.x-track)>1.49)return false;
  const z=b.z-b.port.end,length=yardLength(id);
  const a=carAt(length,t-1),c=carAt(length,t+1);
  return Math.abs(c-z)<Math.abs(a-z)&&Math.abs(a-z)<3.4+Math.abs(c-a);
 };
 world.simTime=p.exchange.state.now;
 const places=saved.places||{},cache=rangeCache(scene,group);
 const horizon=theatre(world,p,root),flight=horizon.flight;
 const towns=north&&!world.remote?northernTraffic(world):null,shipping=lineService(scene,p);
 const district=market(scene,p,b),story=investigation(scene,p,b,district);
 p.clearance=keelGuard(coast.ports,world.railAirspace?.spans);
 const focus=new V(),engine=engineEffects(world,root),rig=gear(scene,root);
 const ship=new Work('refit');ship.r.bushed=true;ship.workshop=true;ship.visible={};
 const watch=new WatchRoute(ship,b,null,false),lift=watch.p;
 lift.serviced=p.serviced;lift.fixed=(p.serviced&1)?4:0;
 const helm=new WatchRoute(new Work('signatures'),b,null,true);helm.p=p;helm.zoom=1;
 const assigned=root.liftDrive.rotors.map(r=>r.shaft);
 root.liftDrive.rotors.forEach((r,i)=>r.shaft=ship.r.rotors[i]);
 p.air=engine.air;
 let shake=saved?.shake!==false,reading=false,outside=false,time=0,next=0,lastSave=0,last='',message='',letterOpen=false,held=false;
 const el=document.createElement('section');el.id='refit';el.className='cruise';
 el.innerHTML='<header><strong>БРОДЯГА</strong>'+button('book','J · Лоция')+button('view','V · С борта')+button('leave','В меню')+'</header>'+
 '<article><small></small><h2></h2><p></p><nav></nav><aside></aside></article>'+
 '<div class="footkeys"><button data-walk="KeyG"></button><button data-walk="KeyT">T · Правый борт</button><button data-walk="KeyL">L · Левый</button><button data-walk="KeyW">↑</button><button data-walk="KeyS">↓</button></div>'+
 '<div class="steer" hidden>'+wheelKeys()+'</div><section class="log-chart" hidden></section>';
 document.body.append(el);
 const get=q=>el.querySelector(q),book=get('section'),nav=get('nav'),foot=get('.footkeys');
 const footG=get('[data-walk=KeyG]');
 const busy=()=>!!(lift.hoist||lift.lower);
 function save(crossing=false){
  if(transit)return;
  p.serviced=lift.serviced|(lift.fixed===4?1:0);
  const position=p.save();
  places[p.sea]={stamps:position.stamps,visited:position.visited};
  let record={...position,docket,shake,places,sea:p.sea,network:p.exchange.record()};
  try{
   if(crossing){
    const voyage=new Exchange(JSON.parse(JSON.stringify(record.network)));
    voyage.advance(voyage.state.now+30,true);
    record=cross(p,{...record,network:voyage.record()},mode==='west'?'atlantic':charts[mode]?mode:undefined);
   }
   localStorage.setItem(slot,JSON.stringify(record));canSave=true;
  }catch{canSave=false}
  lastSave=time;
  return canSave;
 }
 const checkpoint=()=>save();
 window.addEventListener('pagehide',checkpoint);
 function redraw(){
  chart(book,p,shake,b,mode);
  dispatch=p.exchange.state.now;
 }
 function onDeck(){
  b.port=p.berth;b.cradle=true;b.inland=b.recall=held=false;b.trail=[];b.path=[];b.keys.clear();
  Object.assign(b,{x:wheel[0]+1.87,z:wheel[1],y:deck,high:true,yaw:.61,pitch:-.09});
  outside=false;message='';
 }
 if(p.berth)onDeck();
 const atRig=()=>busy()||b.near('right')||b.near('hoist');
 const island=()=>b.ashore&&p.berth?.id===wreckId;
 function actions(){
  if(flight.flying)return [['view','Изменить вид']];
  if(reading||p.phase==='lines')return [];
  if(p.atWheel)return [...(p.ready?[['moor','Подать швартовы']]:[]),['pilot',p.pilot?'Ручное управление':'Лоцман до створа']];
  if(outside)return [['view','Вернуться на борт']];
  const civic=story.details();
  if(civic)return civic.actions;
  if(island())return inquiry(p,b).actions;
  if(b.ashore)return b.postDistance<3.6?[['mail',p.stamps.has(p.berth.id)?'Перечитать письмо':'Вскрыть конверт']]:[];
  if(atRig())return watch.commands()||[];
  if(b.near('wheel')&&(p.berth?.id==='horta'&&signed(docket.meridian)||world.remote))
   return [['depart','Отдать концы'],['book','Выбрать курс'],['scout','Поднять разведчиков']];
  if(b.near('wheel'))return [['depart','Отдать концы'],['book','Выбрать курс']];
  return [];
 }
 function act(k){
  if(transit)return;
  if(k==='leave'){save();exit();return}
  if(flight.flying){if(k==='view')flight.toggle();return}
  if(k==='case'||k==='wake'){
   if(!reading){reading=true;book.hidden=false;b.keys.clear();b.taps.clear()}
   mode=k;redraw();book.scrollTop=0;return;
  }
  if(reading&&mode==='case'&&k?.startsWith('utc-')){
   if(decode(docket,k.slice(4))){save();redraw();book.scrollTop=0}return;
  }
  if(reading&&(['routes','courses','cross'].includes(k)||unlocked(docket,k==='west'?'atlantic':k))){
   mode=k;redraw();book.scrollTop=0;return;
  }
  if(reading&&['buy','sell'].includes(k)&&p.berth&&b.near('wheel')&&!b.ashore&&!busy()){
   if(p.exchange.trade(marketId(p.berth.id),k))save();
   redraw();return;
  }
  if(reading&&(mode==='cross'||mode==='west'||charts[mode])&&k==='sail'&&!busy()&&(p.phase==='flight'||p.berth&&b.near('wheel')&&!b.ashore)){
   if(!save(true)){book.querySelector('h3').textContent='Не удалось сохранить рейс. Переход отменён.';return}
   transit=true;
   book.querySelector('h3').textContent='Переходим облачный фронт…';
   const url=new URL(location.href);
   url.searchParams.delete('course');url.searchParams.set('refit','cruise');
   location.replace(url.href);return;
  }
  if(k==='shake'){shake=!shake;save();redraw();return}
  if(k==='book'||k?.startsWith('course')){
   if(k!=='book'&&p.phase!=='lines')p.choose(p.ports[Number(k.slice(6))]?.id);
   reading=!reading;book.hidden=!reading;b.keys.clear();b.taps.clear();
   if(reading){mode='courses';redraw();book.scrollTop=0}
   save();next=0;return;
  }
  if(reading)return;
  if(k==='view'){outside=!outside;b.keys.clear();next=0;return}
  if(!actions().some(v=>v[0]===k))return;
  if(k==='scout'){horizon.launch();b.keys.clear();b.taps.clear();save();next=0;return}
  if(story.act(k)||district.act(k)){save();next=0;audio?.playPing?.(.19);return}
  if(k==='pilot')p.pilot=!p.pilot;
  else if(k==='moor')p.moor();
  else if(k==='depart'){
   p.depart();b.port=null;b.cradle=false;b.keys.clear();b.path=[];
   b.yaw=Math.PI;b.pitch=-.155;helm.zoom=0;
  }else if(island()&&k!=='mail'){
   p.signal=k;
  }else if(k==='mail'){
   const a=p.berth;p.stamps.add(a.id);if(cable[a.id]&&docket.home)docket[a.id]=true;message=letter(a.id)[1];letterOpen=true;
  }else watch.action(k);
  save();next=0;audio?.playPing?.(.19);
 }
 const stop=input(el,b,key=>{
  if(key==='KeyJ'||key==='Escape')act('book');
  else if(key==='KeyV')act('view');
  else{
   const buttons=actions();
   if(key.startsWith('Digit'))act(buttons[Number(key.at(-1))-1]?.[0]);
   else if(buttons.length===1)act(buttons[0][0]);
  }
 });
 el.onclick=e=>{const k=e.target.closest('[data-refit]')?.dataset.refit;if(k)act(k)};
 const clear=()=>{b.path=[];b.goal=null};
 function walk(dt){
  const g=b.keys.has('KeyG'),right=b.keys.has('KeyT'),left=b.keys.has('KeyL');
  if(!g){held=false;heldDone=false}
  if(b.errand){
   if(g||b.keys.size)b.errand=0;
   else{if(b.errand==='inspect')findStand(b,dt);else approach(b,dt);return}
  }
  if(busy()){
   watch.update(dt,false);
   if(!busy()){b.recall=false;heldDone=false;save()}
   return;
  }
  if(!b.ashore&&!b.onBridge&&(left||right)){
   b.recall=false;
   b.keys.add('KeyG');b.step(dt,right?'right':'hoist',{});if(!g)b.keys.delete('KeyG');
   return;
  }
  if(g){
   if(!held){held=true;b.recall=b.ashore||b.recall||letterOpen||onSquare(b);clear()}
   if(b.recall&&!b.ashore&&!b.onBridge){
    b.step(dt,'wheel',{});
    if(b.near('wheel')){
     // The return ends as soon as the wheel accepts commands. A second G
     // must head out even if the player released it before the last waypoint.
     letterOpen=false;message='';b.recall=false;heldDone=true;clear();
    }
   }else if(!b.high||b.z>6&&!b.ashore&&!b.onBridge||b.z< -5.63){
    b.step(dt,'quay',{});
   }else if(!heldDone){
    if(b.guide(dt)&&!b.recall)heldDone=true;
   }
  }else{
   b.step(dt,null,{});
   if(b.ashore){b.recall=false;if(b.postDistance>4)letterOpen=false}
  }
 }
 let heldDone=false;
 function display(){
  const a=p.berth||p.to;
  let top,title,hint;
  const flying=p.atWheel;
  if(flying){
   top=compass(p.yaw)+'　'+p.speed.toFixed(1)+' м/с　'+Math.round(100*p.throttle)+' %　'+p.y.toFixed(0)+' м';
   title=(p.pilot?'Лоцман · ':'')+a.name+' · '+Math.round(p.distance)+' м';
   hint=(p.notice||p.instruction)+'　'+(p.dy>0?'↑ ':'↓ ')+Math.round(Math.abs(p.dy))+' м до уровня причала';
  }else if(!b.ashore&&atRig()&&watch.label()){
   [top,title,hint]=watch.label();
  }else{
   top=a.name+'　/　'+(b.ashore?'Берег':b.onBridge?'Сходни':b.high?'Полётная палуба':'Ангар');
   title=b.ashore?(letterOpen?letter(a.id)[0]:'Полевая почта · '+Math.round(b.postDistance)+' м'):b.onBridge?'Сходни · '+Math.round(Math.max(0,a.end-b.z))+' м':'Курс · '+p.to.name;
   const angle=Math.atan2(a.box.z-b.z,a.box.x-b.x)-b.yaw;
   const bearing=Math.atan2(Math.sin(angle),Math.cos(angle));
   const side=Math.abs(bearing)<.15?'впереди':Math.abs(bearing)>2.72?'позади':bearing<0?'слева':'справа';
   hint=b.ashore?(letterOpen?message:'Красная колонка '+side+'. Удерживайте G для возвращения к штурвалу.'):
    b.onBridge?'У края настила начинается остров.':'G — на берег. У штурвала выберите следующий остров в лоции. Обе тали доступны при остановленных винтах.';
  }
  if(island()){
   const info=inquiry(p,b);
   title=info.title;hint=info.hint;
  }
  if(course==='landfall'&&flying&&!p.visited.size&&!p.ready){
   hint='«Неизвестный борт, это Булонь. Мы вас видим. Встречный пройдёт ниже. Добро пожаловать домой».　J · Кильватер';
  }else if(!flying&&b.near('wheel')&&!b.ashore&&course==='landfall')hint='Журнал J · Кильватер. За механиком сходите в портовый кабак. G до берега, затем 2.';
  if(!flying&&b.near('wheel')&&a.id==='horta'&&docket.meridian.west)hint='Разведка докладывает о сигналах из Анд. Журнал J · Кильватер.';
  const civic=!flying&&!outside&&story.details();
  if(civic){title=civic.title;hint=civic.hint;top=a.name+'　/　Причал'}
  if(b.errand){title=b.errand==='inspect'?'К прибору':b.errand>0?'К трактиру':'К лавке';hint='WASD — продолжить путь самостоятельно.'}
  if(flight.flying){
   const q=flight.pose;
   title='Разведчик · '+q.label;top=Math.round(q.speed*3.6)+' км/ч　/　палуба +'+Math.round(q.y)+' м';
   hint='Рей ведёт по кругу. W/S · скорость. A/D · поправка курса. ↑↓ · высота. Заход и посадка автоматические.';
  }
  el.dataset.x=b.x.toFixed(1);el.dataset.z=b.z.toFixed(1);el.dataset.phase=p.phase;el.dataset.land=b.ashore?'shore':b.onBridge?'pier':'deck';
  get('small').textContent=(canSave?'':'Без сохранения · ')+top;get('h2').textContent=title;get('p').textContent=hint;
  get('aside').textContent=flight.flying?'V · кабина / снаружи':flying?'W/S · ход　A/D · руль　Q/R · сдвиг　↑↓ · высота　Пробел · стоп':'WASD · идти　 Мышь · осмотр　 E или 1–5 · действие';
  get('[data-refit=book]').disabled=flight.flying;
  get('[data-refit=view]').textContent=flight.flying?'V · Камера':outside?'V · На борт':'V · С борта';
  const actionsHtml=actions().map(([k,t],i,list)=>button(k,(list.length===1?'E':i+1)+' · '+t)).join('');
  if(last!==actionsHtml){nav.innerHTML=last=actionsHtml}
  get('.steer').hidden=!flying||reading;
  foot.hidden=flight.flying||flying||reading||outside||busy();
  footG.textContent=b.ashore||b.recall||onSquare(b)?'G · К штурвалу':'G · На берег';
  for(const key of ['KeyT','KeyL'])get('[data-walk='+key+']').hidden=b.ashore||b.onBridge;
 }

 if(course==='wake')act('wake');
 if(course==='landfall'&&!north){
  if(!saved.target)p.choose('Булонь-сюр-Мер');
  p.pilot=!p.berth;
 }

 if(course==='post')act('case');
 if(!north&&course==='north'){
  act('book');act('cross');
 }
 return {focus,get sheltered(){return !outside&&!b.high},
  update(dt){
   time+=dt;
   if(!reading&&!flight.flying){
    const was=p.phase;
    if(p.atWheel){
     const keys=b.taps.size?new Set([...b.keys,...b.taps]):b.keys;
     p.step(dt,keys);b.taps.clear();helm.zoom=Math.min(1,helm.zoom+dt*1.65);
     const turn=p.pilot||p.phase==='lines'?Math.max(0,1-p.distance/90)*2.34:0;
     helm.pan+=(turn-helm.pan)*(1-Math.exp(-7*dt));
     if(was==='lines'&&p.berth){onDeck();save()}
    }else if(!outside||busy())walk(dt);

   }
   const rpm=p.atWheel?.83+Math.abs(p.throttle)*.17:0;
   for(const shaft of ship.r.rotors)shaft.rpm=rpm;
   if(p.berth)for(const r of root.liftDrive.rotors)r.mesh.rotation.y=r.side*(Math.PI/4+.06);
   const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
   group.position.set(p.x,p.y-root.position.y,p.z);group.rotation.set(p.turn*.16,-p.yaw,-p.climb*.003);
   base.velocity.set(-p.speed*c+p.drift*s,p.climb,-p.speed*s+p.drift*c);
   world.wreckSignal=p.signal;
   quays.update(p);rig.update(p.berth?lift:p);
   const m=root.computeWorldMatrix(true);
   if(flight.flying){
    flight.fly(dt,b.keys,camera);
    if(!flight.flying){b.keys.clear();b.taps.clear();save();next=0}
   }else if(outside){
    const angle=p.atWheel?.79+(b.yaw-Math.PI):time*.074;
    V.TransformCoordinatesFromFloatsToRef(174*Math.cos(angle),66,-174*Math.sin(angle),m,camera.position);
    V.TransformCoordinatesFromFloatsToRef(-20,9,0,m,focus);camera.setTarget(focus);camera.fov=1.07;
   }else if(p.atWheel)helm.look(camera,m,focus);
   else if(busy())watch.look(camera,m,focus);
   else b.look(camera,m,focus);
   const aspect=scene.getEngine().getAspectRatio(camera);
   if(aspect<1)camera.fov=2*Math.atan(Math.tan(camera.fov*.5)/Math.max(.4,aspect));
   engine.update(dt,camera,p,p.atWheel,rpm,!outside&&!reading&&p.atWheel,shake);
   world._skyLifeCtx={airLine:world.airLine,isPlaying:false,camera};
   world.update(dt,null,camera.position);world.updateShadowFocus?.(focus);
   p.exchange.advance(world.simTime,north);
   towns?.update(camera.position,p.exchange.state);
   district.update(world.simTime,camera);story.update(camera.position,world.simTime);
   cache?.update(dt,camera.position);
   shipping.update(world.simTime,camera.position);horizon.step(camera.position,world.simTime);
   if(time-lastSave>5)save();
   if(reading&&['routes','courses'].includes(mode)&&dispatch!==p.exchange.state.now){
    const marks=book.querySelector('.sea-marks');
    if(marks)marks.innerHTML=fleetMarks(p);
    const desk=book.querySelector('.exchange');
    if(desk){
     const quote=quotation(p,b,button);
     if(desk.lastElementChild.innerHTML!==quote)desk.lastElementChild.innerHTML=quote;
    }
    const report=book.querySelector('.report');
    if(report)report.outerHTML=bulletin(p);
    dispatch=p.exchange.state.now;
   }
   if(time>=next){display();next=time+.105}
  },
  dispose(){
   cache?.dispose();horizon.dispose();story.dispose();district.dispose();towns?.dispose();shipping.dispose();
   window.removeEventListener('pagehide',checkpoint);stop();el.remove();restore();coast.restore();engine.dispose();rig.dispose();quays.dispose();
   root.liftDrive.rotors.forEach((r,i)=>r.shaft=assigned[i]);
   group.position.copyFrom(position);group.rotation.copyFrom(rotation);base.velocity.copyFrom(restoreVelocity);
   camera.minZ=near;camera.fov=fov;if(!north){world.channel.traffic=null;world.airLine.ledger.life=null}
  }};
}
