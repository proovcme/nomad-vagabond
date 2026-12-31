import {wreck} from '../meridian/wreck.js';
import {engineEffects} from './exhaust.js';
import {ports} from './harbour.js';
import {gear} from './gear.js';
import {WatchRoute,wheelKeys} from './watchRoute.js';
import {landingLights} from './landfall.js';
import {remember} from './repair.js';
import {slot} from './watch.js';
import {reef} from './reef.js';
import {Work,sites} from './work.js';
import {readLog,logKey,repairs} from './voyages.js';
import {equipment,outfit} from './outfit.js';
import {Boots,input} from './boots.js';
import {startChannelLife} from '../channelTraffic.js';
import {channelSight} from '../channelSight.js';
import {checkpoint,chapters,chapterIndex} from '../campaign.js';

// Optional inspection is read-only. Work always takes place at the player's feet.
const closeUp={
 refit:[[-6,-7.2,18.3],[-3,-10,12.5]],
 signatures:[[-30,5.55,-2.14],[-33.27,4.75,-7]],
 fly:[[-30.34,6.45,-4.23],[-36,4.68,1.55]],
 moor:[[8.17,4.87,7.44],[9.36,3.83,5.97]],
 sunforge:[[12.26,12.32,8.48],[15,11.02,12.19]],
 stack:[[12.22,15.46,2.98],[19,14.55,10.48]],
 seal:[[11.66,5.78,-1.62],[15,4.96,-6.64]],
 friday:[[-31.53,13.43,3.88],[-35.9,11.5,9.3]]
};
const b=(id,label)=>'<button data-refit="'+id+'">'+label+'</button>';
const draftKey=id=>'nomad.work.'+id+'.v1';
const title=id=>chapters[chapterIndex(id)][1];
export function refit(world,camera,exit,audio,_enter,_park,start='refit'){
 const B=BABYLON,V=B.Vector3,base=world.vagabondBase,group=base.group,root=base.exterior.root;
 const original=group.position.clone(),rot=group.rotation.clone(),near=camera.minZ,fov=camera.fov;
 group.position.set(-4180,16,4270);group.rotation.setAll(0);group.computeWorldMatrix(true);
 const stranded=world.stranded;
 world.refitting=true;if(!stranded)startChannelLife(world);
 const scene=world.scene,focus=new V(),boots=new Boots(),log=readLog();
 const hide=base.shipHistory;hide?.setEnabled(false);base.repairCollars?.setEnabled(false);
 const restore=stranded?()=>{}:channelSight(world,camera,world.channel.yard);
 const yard=equipment(scene,root);
 const origin=group.position.clone();origin.y+=root.position.y;
 const harbour=stranded?{update(){},dispose(){}}:ports(scene,origin),rigging=gear(scene,root);
 const scars=stranded?wreck(scene,root,true):null;
 const plume=engineEffects(world,root);
 const lamps=landingLights(scene,root);
 const lamp=new B.PointLight('Ручной фонарь',new V(),scene);
 lamp.range=7.5;lamp.diffuse.set(1,.79,.51);lamp.intensity=7.4;lamp.specular.set(.2,.15,.1);
 camera.minZ=.065;
 const el=document.createElement('section');
 el.id='refit';
 el.innerHTML='<header><strong></strong>'+b('view','V · С борта')+b('book','J · Журнал')+b('leave','В меню')+'</header>'+
  '<article><small></small><h2></h2><p></p><nav></nav><aside>WASD · идти　 Тянуть мышью · осмотр　 E или 1–5 · работа</aside></article>'+
  '<div class="footkeys"><button data-walk="KeyG">G · Вести к посту</button><button hidden data-walk="KeyT">T · Правый борт</button><button data-walk="KeyW">↑</button><button data-walk="KeyS">↓</button></div><div class="steer" hidden>'+wheelKeys()+'</div><section hidden></section>';
 document.body.append(el);
 const find=q=>el.querySelector(q);
 const nav=find('nav'),hint=find('p'),heading=find('h2'),gauge=find('small'),book=find('section');
 let inspect=false,w,rig,route,history,durable=true,exterior=false,t=0,next=0,last='',theme,reading=false,seen=false;
 function save(){
  try{
   if(w.result){
    localStorage.setItem(logKey,JSON.stringify(log));
    localStorage.removeItem(draftKey(w.id));
    if(w.id==='refit'){remember(w.result);localStorage.removeItem(slot)}
   }else{
    localStorage.setItem(draftKey(w.id),JSON.stringify({...w.save(),passage:route.p.save()}));
   }
  }catch{durable=false}
 }
 function rebuild(){
  history?.dispose(false,true);
  const changes={};
  for(const key of repairs){
   if(key===w.id&&!w.result)break;
   if(log[key])changes[key]=log[key];
   if(key===w.id)break;
  }
  w.visible=changes;history=outfit(scene,root,changes);
 }
 function begin(id){
  let draft,old;
  try{draft=JSON.parse(localStorage.getItem(draftKey(id)));old=localStorage.getItem(slot)}catch{durable=false}
  w=new Work(id,log,draft,old);
  rig?.dispose();rig=reef(scene,root,w.r);
  route=new WatchRoute(w,boots,draft,!route);
  rig.rock.position.copyFrom(origin);
  seen=false;inspect=false;boots.path=[];boots.keys.clear();exterior=false;
  find('strong').textContent=String(chapterIndex(id)+1).padStart(2,'0')+'　'+title(id);
  const url=new URL(location.href);
  url.searchParams.set('refit',id==='refit'?'1':id);
  window.history.replaceState(null,'',url);
  rebuild();next=0;
 }
 begin(start);
 let discovery=stranded&&!w.r.choice;
 if(stranded)find('strong').textContent='01　НЕМАЯ БАНКА';
 if(discovery)exterior=true;
 function complete(){
  if(!w.result||seen)return;
  seen=true;save();checkpoint(w.id);rebuild();next=0;audio?.playPing?.(.4);
 }
 function commands(){
  if(reading)return [];
  if(discovery)return [['board','Перейти с катера на борт']];
  if(stranded&&w.result)return [['landfall','Курс на Ла-Манш'],['inspect',inspect?'Вернуться на борт':'Осмотреть ремонт']];
  if(w.result)return [...w.task().actions,['inspect',inspect?'Вернуться на борт':'Осмотреть ремонт']];
  if(exterior&&!route.p.atWheel)return [['view','Вернуться на борт']];
  const transit=route.commands();
  if(transit)return transit;
  if(boots.near('tools')&&w.id==='refit'&&w.stage<2&&!w.puller)return [['findTool','Забрать съёмник']];
  const task=w.task();
  return boots.near(task.site)?task.actions:[];
 }
 function act(k){
  if(k==='leave'){if(!w.result)save();exit(null);return}
  if(k==='board'&&discovery){discovery=false;exterior=false;next=0;return}
  if(k==='landfall'&&stranded&&w.result){save();location.assign('?refit=cruise&course=landfall');return}
  if(discovery)return;
  if(k==='book'){
   reading=!reading;book.hidden=!reading;boots.keys.clear();
   if(reading){
    book.innerHTML='<small>БРОДЯГА　 /　 РЕМОНТНАЯ ВЕДОМОСТЬ</small><h2>'+title(w.id)+'</h2><p>'+chapters[chapterIndex(w.id)][3]+'</p><p></p><hr><p>Ангар от носа к корме<br>Мастерская · Багаж № 6 · Средние валы · Радиорубка · Насос · Инструментальная</p><p>Полётная палуба<br>Почта · Штурвал · Сигнальный мостик · Пеленгатор · Лебёдка · Таль · Сходни · Ферма</p><p>Трап у Боцмана. Подъём к носу, спуск к корме. Удерживайте G для проводки. Мышь с зажатой кнопкой или стрелки поворачивают голову. E выполняет одиночное действие, для выбора используйте 1–5.</p>'+b('book','Закрыть');
    book.querySelectorAll('p')[1].textContent=(w.part?'При себе — '+w.part+'. ':'')+(route.label()?.[2]||w.task().text);
    if(route.active)book.querySelectorAll('p')[2].textContent=route.p.phase==='reef'?'Наружная таль рядом с верхним концом трапа. Стопор должен быть закрыт до подъёма.':'Швартовка. Совместите курс с нулём (±6°), вдоль причала ±13 м, поперёк ±7 м, по высоте ±2,5 м. Ход до 2,4 м/с. W/S — ход, A/D — руль, Q/R — сдвиг, ↑↓ — высота. Пробел — стоп. Лоцман доведёт до створа. На берегу осмотрите укладки, вернитесь к сходням.';
   }
   next=0;return;
  }
  if(reading)return;
  if(k==='inspect'&&w.result){inspect=!inspect;exterior=false;boots.keys.clear();next=0;return}
  if(k==='view'){inspect=false;exterior=!exterior;boots.keys.clear();next=0;return}
  if(w.result&&k==='next'){
   if(w.next==='dover'){exit('dover');return}
   begin(w.next);return;
  }
  if((!exterior||route.p.atWheel)&&!inspect&&route.active){
   if(route.action(k)){audio?.playPing?.(.18);save();next=0}
   return;
  }
  if(!exterior&&!inspect&&(k==='findTool'?boots.near('tools')&&w.findTool():w.act(k,boots.near(w.task().site)))){
   audio?.playPing?.(.18);if(w.result)complete();else save();next=0;
  }
 }
 const stop=input(el,boots,key=>{
  if(key==='KeyV')act('view');
  else if(key==='KeyJ'||key==='Escape')act('book');
  else{
   const buttons=commands();
   if(key.startsWith('Digit'))act(buttons[Number(key.at(-1))-1]?.[0]);
   else if(buttons.length===1)act(buttons[0][0]);
  }
 });
 el.onclick=e=>{if(e.target.dataset.refit)act(e.target.dataset.refit)};
 function render(){
  const {r}=w,{site,text}=w.task(),close=boots.near(site);
  const target=site&&sites[site],deck=boots.high?'Полётная палуба':'Ангар';
  const position=inspect?'Осмотр':exterior?'Общий вид':boots.z>6.05&&boots.z<=8.05&&boots.x>=-5&&boots.x<=6?'Трап':deck;
  const distance=target?Math.round(Math.hypot(boots.x-target[0],boots.z-target[1])):0;
  const side=target&&target[2]!==+boots.high?(boots.high?'↓ В ангар':'↑ На палубу'):target&&boots.x<target[0]?'К корме':'К носу';
  find('[data-refit=view]').textContent=exterior?'V · На борт':'V · С борта';
  heading.textContent=w.result?'Внесено в журнал':exterior?title(w.id):close?target[3]:side+' · '+target[3]+' · '+distance+' м';
  hint.textContent=w.result?text:exterior?'Для работы вернитесь к своему посту.':(r.trip||w.note? (r.trip||w.note)+' ':'')+text;
  const status=w.id==='refit'?Math.floor(r.fuel)+' л  /  '+r.oil.toFixed(1)+' атм  /  Тяга '+Math.round(r.pull*100)+' %  /  '+Math.round(r.height)+' м':
   w.id==='earlycall'&&w.stage===2&&!w.result?'Огни · '+Math.round(w.heat)+' °C / 96 °C':w.id==='sunforge'&&w.branch==='beam'&&!w.result?'Луч · '+Math.ceil(240-w.clock)+' с':chapters[chapterIndex(w.id)][2];
  gauge.textContent=(durable?'':'Без сохранения · ')+position+'　/　'+status+(w.part?'　·　'+w.part:'');
  const p=route.p,change=route.label();
  if(change&&(!exterior||p.atWheel)&&!inspect){
   gauge.textContent=(durable?'':'Без сохранения · ')+change[0];heading.textContent=change[1];hint.textContent=change[2];
  }
  if(discovery){
   heading.textContent='Немая банка';
   gauge.textContent='МАЛЫЙ СПАСАТЕЛЬНЫЙ КАТЕР　/　ЗА ПРЕДЕЛАМИ КАРТ';
   hint.textContent='Мы шли за дымом второй день. Горела краска на левом борту. Под ней проступили старые буквы. «Бродяга». Из обшивки торчало сломанное крыло. На катере нас было трое.';
  }else if(stranded&&w.result){
   heading.textContent='Тридцать восемь метров';
   hint.textContent='На одном дизеле. Вера не даёт убирать подпорки. В кассете аэросъёмки остался последний кадр. Проявить его негде. Алиса поймала слабый маяк Булони.';
  }
  el.dataset.phase=p.phase;
  if(p.phase==='search'){
   el.dataset.x=boots.x.toFixed(2);el.dataset.z=boots.z.toFixed(2);
  }
  find('.steer').hidden=!p.atWheel||reading;
  find('aside').textContent=p.atWheel?'W/S · ход　A/D · руль　Q/R · боковая тяга　↑↓ · высота　Пробел · стоп':'WASD · идти　 Тянуть мышью · осмотр　 E или 1–5 · работа';
  const buttons=commands(),ids=buttons.map(a=>a[0]).join(',');
  if(last!==ids){nav.innerHTML=buttons.map(([k,label])=>b(k,label)).join('');last=ids}
  buttons.forEach(([k,label],i)=>{
   const btn=nav.children[i],s=(buttons.length===1?'E':String(i+1))+' · '+label;
   if(btn.textContent!==s)btn.textContent=s;
   if(k.startsWith('pair')||k==='pump')btn.setAttribute('aria-pressed',String(k==='pump'?r.pump:r.pairs[Number(k.at(-1))]));
  });
  find('[data-walk=KeyT]').hidden=w.id!=='refit'||!w.r.bushed||w.r.diesel;
  find('.footkeys').hidden=exterior||reading||inspect||route.busy;
  find('[data-walk=KeyG]').textContent=p.phase==='return'?'G · На борт':p.phase==='search'?'G · На причал':!change&&close?'У поста':'G · Вести к посту';
  find('[data-walk=KeyG]').hidden=!!w.result||p.phase==='search'&&boots.z>=48;
  el.dataset.post=close?site:'';
 }
 return {focus,get sheltered(){return !exterior&&!boots.high},
  update(dt){
   const {r}=w;t+=dt;
   if(!reading&&!discovery){
    if(!route.active){w.step(dt);complete()}
    if(route.update(dt,exterior||inspect))save();
   }
   const mood=discovery?'dawn':w.id==='earlycall'&&route.p.phase==='job'&&!w.result||w.id==='sunforge'&&w.stage>0&&!w.result?'night':w.id==='friday'?'dawn':'day';
   if(theme!==mood){theme=mood;world.setPreviewTheme(mood)}
   const p=route.p;
   const altitude=p.phase==='reef'?r.height:p.y+(w.id==='friday'&&p.phase==='job'?r.height-38:0);
   group.position.set(origin.x+p.x,16+altitude,origin.z+p.z);
   group.rotation.y=-p.yaw;group.rotation.z=r.pitch*.42-p.climb*.003;group.rotation.x=.063*Math.max(0,1-r.pull)+p.turn*.21;
   for(const a of world.fleet?.records||[])if(a.x<40&&a.root?.isEnabled())a.root.setEnabled(false);
   rig.rock.setEnabled(p.x> -950);
   yard.update(w,p);rig.step(t);harbour.update(p,w,t);rigging.update(p);lamps.setEnabled(w.id==='earlycall'&&w.stage===2&&!w.result);
   const m=root.computeWorldMatrix(true);
   if(inspect){
    const [eye,aim]=closeUp[w.result]||closeUp[w.id];
    V.TransformCoordinatesFromFloatsToRef(...eye,m,camera.position);
    V.TransformCoordinatesFromFloatsToRef(...aim,m,focus);camera.fov=.94;camera.setTarget(focus);
   }else if(exterior){
    const u=p.atWheel?Math.PI:t*.058;
    V.TransformCoordinatesFromFloatsToRef(p.atWheel?163:-105*Math.cos(u),44,p.atWheel?-32:112+30*Math.sin(u),m,camera.position);
    V.TransformCoordinatesFromFloatsToRef(-5,2,0,m,focus);camera.fov=1.03;camera.setTarget(focus);
   }else route.look(camera,m,focus);
   const aspect=scene.getEngine().getAspectRatio(camera);
   if(aspect<1)camera.fov=2*Math.atan(Math.tan(camera.fov*.5)/Math.max(.4,aspect));
   plume.update(dt,camera,p,r.diesel,r.rotors[2].rpm,!exterior&&!inspect&&!reading&&boots.z<8&&boots.z>-8);
   lamp.position.copyFrom(camera.position);lamp.setEnabled(!exterior);
   world._skyLifeCtx={airLine:world.airLine,isPlaying:false,camera};
   world.update(dt,null,camera.position);world.updateShadowFocus?.(focus);
   if(t>=next){render();next=t+.105}
  },
  dispose(){
   stop();scars?.dispose();world.refitting=false;restore();rig.dispose();el.remove();lamp.dispose();
   plume.dispose();harbour.dispose();rigging.dispose();lamps.dispose(false,true);yard.dispose(false,true);history.dispose(false,true);camera.minZ=near;camera.fov=fov;
   world.setPreviewTheme(world.theme);hide?.setEnabled(true);base.repairCollars?.setEnabled(true);
   group.position.copyFrom(original);group.rotation.copyFrom(rot);
   if(!stranded){world.channel.traffic=null;world.airLine.ledger.life=null}
  }};
}
