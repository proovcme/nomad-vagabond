import {landfall} from './landfall.js';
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
 world.refitting=true;startChannelLife(world);
 const scene=world.scene,focus=new V(),boots=new Boots(),log=readLog();
 const hide=base.shipHistory;hide?.setEnabled(false);base.repairCollars?.setEnabled(false);
 const restore=channelSight(world,camera,world.channel.yard);
 const yard=equipment(scene,root);
 const lamp=new B.PointLight('Ручной фонарь',new V(),scene);
 lamp.range=7.5;lamp.diffuse.set(1,.79,.51);lamp.intensity=7.4;lamp.specular.set(.2,.15,.1);
 camera.minZ=.065;
 const el=document.createElement('section');
 el.id='refit';
 el.innerHTML='<header><strong></strong>'+b('view','V · С борта')+b('book','J · Журнал')+b('leave','В меню')+'</header>'+
  '<article><small></small><h2></h2><p></p><nav></nav><aside>WASD · идти　 Тянуть мышью · осмотр　 E или 1–5 · работа</aside></article>'+
  '<div class="footkeys"><button data-walk="KeyG">G · Вести к посту</button><button data-walk="KeyW">↑</button><button data-walk="KeyS">↓</button></div><section hidden></section>';
 document.body.append(el);
 const find=q=>el.querySelector(q);
 const nav=find('nav'),hint=find('p'),heading=find('h2'),gauge=find('small'),book=find('section');
 let inspect=false,w,rig,coast,history,durable=true,exterior=false,t=0,next=0,last='',theme,reading=false,seen=false;
 function save(){
  try{
   if(w.result){
    localStorage.setItem(logKey,JSON.stringify(log));
    localStorage.removeItem(draftKey(w.id));
    if(w.id==='refit'){remember(w.result);localStorage.removeItem(slot)}
   }else{
    localStorage.setItem(draftKey(w.id),JSON.stringify(w.save()));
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
  coast=landfall(scene,rig.rock,root,w);
  rig.rock.position.copyFrom(group.position);rig.rock.position.y=16+root.position.y;
  seen=false;inspect=false;boots.path=[];boots.keys.clear();exterior=false;
  find('strong').textContent=String(chapterIndex(id)+1).padStart(2,'0')+'　'+title(id);
  const url=new URL(location.href);
  url.searchParams.set('refit',id==='refit'?'1':id);
  window.history.replaceState(null,'',url);
  rebuild();next=0;
 }
 begin(start);
 function complete(){
  if(!w.result||seen)return;
  seen=true;save();checkpoint(w.id);rebuild();next=0;audio?.playPing?.(.4);
 }
 function commands(){
  if(reading)return [];
  if(w.result)return [...w.task().actions,['inspect',inspect?'Вернуться на борт':'Осмотреть ремонт']];
  if(exterior)return [['view','Вернуться на борт']];
  if(boots.near('tools')&&w.id==='refit'&&w.stage<2&&!w.puller)return [['findTool','Забрать съёмник']];
  const task=w.task();
  return boots.near(task.site)?task.actions:[];
 }
 function act(k){
  if(k==='leave'){if(!w.result)save();exit(null);return}
  if(k==='book'){
   reading=!reading;book.hidden=!reading;boots.keys.clear();
   if(reading){
    book.innerHTML='<small>БРОДЯГА　 /　 РЕМОНТНАЯ ВЕДОМОСТЬ</small><h2>'+title(w.id)+'</h2><p>'+chapters[chapterIndex(w.id)][3]+'</p><p></p><hr><p>Ангар от носа к корме<br>Мастерская · Багаж № 6 · Средние валы · Радиорубка · Насос · Инструментальная</p><p>Полётная палуба<br>Почта · Сигнальный мостик · Пеленгатор · Лебёдка · Ферма</p><p>Трап у Боцмана. Подъём к носу, спуск к корме. Удерживайте G для проводки. Мышь с зажатой кнопкой или стрелки поворачивают голову. E выполняет одиночное действие, для выбора используйте 1–5.</p>'+b('book','Закрыть');
    book.querySelectorAll('p')[1].textContent=(w.part?'При себе — '+w.part+'. ':'')+w.task().text;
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
  const position=inspect?'Осмотр':exterior?'Общий вид':boots.z>6.05&&boots.x>=-5&&boots.x<=6?'Трап':deck;
  const distance=target?Math.round(Math.hypot(boots.x-target[0],boots.z-target[1])):0;
  const side=target&&target[2]!==+boots.high?(boots.high?'↓ В ангар':'↑ На палубу'):target&&boots.x<target[0]?'К корме':'К носу';
  find('[data-refit=view]').textContent=exterior?'V · На борт':'V · С борта';
  heading.textContent=w.result?'Внесено в журнал':exterior?title(w.id):close?target[3]:side+' · '+target[3]+' · '+distance+' м';
  hint.textContent=w.result?text:exterior?'Для работы вернитесь к своему посту.':(r.trip||w.note? (r.trip||w.note)+' ':'')+text;
  const status=w.id==='refit'?Math.floor(r.fuel)+' л  /  '+r.oil.toFixed(1)+' атм  /  Тяга '+Math.round(r.pull*100)+' %  /  '+Math.round(r.height)+' м':
   w.id==='earlycall'&&w.stage===2&&!w.result?'Огни · '+Math.round(w.heat)+' °C / 96 °C':w.id==='sunforge'&&w.branch==='beam'&&!w.result?'Луч · '+Math.ceil(240-w.clock)+' с':chapters[chapterIndex(w.id)][2];
  gauge.textContent=(durable?'':'Без сохранения · ')+position+'　/　'+status+(w.part?'　·　'+w.part:'');
  const buttons=commands(),ids=buttons.map(a=>a[0]).join(',');
  if(last!==ids){nav.innerHTML=buttons.map(([k,label])=>b(k,label)).join('');last=ids}
  buttons.forEach(([k,label],i)=>{
   const btn=nav.children[i],s=(buttons.length===1?'E':String(i+1))+' · '+label;
   if(btn.textContent!==s)btn.textContent=s;
   if(k.startsWith('pair')||k==='pump')btn.setAttribute('aria-pressed',String(k==='pump'?r.pump:r.pairs[Number(k.at(-1))]));
  });
  find('.footkeys').hidden=exterior||reading||inspect;
  find('[data-walk=KeyG]').textContent=close?'У поста':'G · Вести к посту';
  find('[data-walk=KeyG]').hidden=!!w.result;
  el.dataset.post=close?site:'';
 }
 return {focus,get sheltered(){return !exterior&&!boots.high},
  update(dt){
   const {r}=w;t+=dt;
   if(!reading){
    w.step(dt);complete();
    if(!exterior&&!inspect)boots.step(dt,boots.keys.has('KeyG')?w.task().site:null,w.visible);
   }
   const mood=w.id==='earlycall'&&!w.result||w.id==='sunforge'&&w.stage>0&&!w.result?'night':w.id==='friday'?'dawn':'day';
   if(theme!==mood){theme=mood;world.setPreviewTheme(mood)}
   group.position.y=16+r.height;group.rotation.z=r.pitch*.42;group.rotation.x=.063*Math.max(0,1-r.pull);
   for(const a of world.fleet.records)if(a.x<40&&a.root?.isEnabled())a.root.setEnabled(false);
   yard.update(w);rig.step(t);coast();
   const m=root.computeWorldMatrix(true);
   if(inspect){
    const [eye,aim]=closeUp[w.result]||closeUp[w.id];
    V.TransformCoordinatesFromFloatsToRef(...eye,m,camera.position);
    V.TransformCoordinatesFromFloatsToRef(...aim,m,focus);camera.fov=.94;camera.setTarget(focus);
   }else if(exterior){
    const u=t*.058;
    V.TransformCoordinatesFromFloatsToRef(-105*Math.cos(u),44,112+30*Math.sin(u),m,camera.position);
    V.TransformCoordinatesFromFloatsToRef(-5,2,0,m,focus);camera.fov=1.03;camera.setTarget(focus);
   }else boots.look(camera,m,focus);
   const aspect=scene.getEngine().getAspectRatio(camera);
   if(aspect<1)camera.fov=2*Math.atan(Math.tan(camera.fov*.5)/Math.max(.4,aspect));
   lamp.position.copyFrom(camera.position);lamp.setEnabled(!exterior);
   world._skyLifeCtx={airLine:world.airLine,isPlaying:false,camera};
   world.update(dt,null,camera.position);world.updateShadowFocus?.(focus);
   if(t>=next){render();next=t+.105}
  },
  dispose(){
   stop();world.refitting=false;restore();rig.dispose();el.remove();lamp.dispose();
   yard.dispose(false,true);history.dispose(false,true);camera.minZ=near;camera.fov=fov;
   world.setPreviewTheme(world.theme);hide?.setEnabled(true);base.repairCollars?.setEnabled(true);
   group.position.copyFrom(original);group.rotation.copyFrom(rot);
   world.channel.traffic=null;world.airLine.ledger.life=null;
  }};
}
