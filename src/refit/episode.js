import {remember} from './repair.js';
import {Refit,slot} from './watch.js';
import {reef} from './reef.js';
import {startChannelLife} from '../channelTraffic.js';
import {channelSight} from '../channelSight.js';
import {checkpoint} from '../campaign.js';

const b=(id,label,on=false)=>'<button data-refit="'+id+'" aria-pressed="'+on+'">'+label+'</button>';
const pairNames=['Нос','Мидель','Корма'];
const views={
  hull:[[-115,45,177],[-5,-2,0]],
  shaft:[[-14,-3,31],[-3,-9,15]],
  shop:[[-5,6.11,4.67],[-22,4.91,1]],
  drive:[[88,-35,58],[4,-9,0]],
  cat:[[7.54,4.21,7.51],[8.62,3.68,6.12]]
};
function page(r){
  if(r.done)return ['Первый ход',r.choice==='radio'?'В эфире тихо. За снятой батареей нашли билет до Кале. Компостер пробил завтрашнее число.':'Ожила рация. «Папа, ты забыл мой башмак в шестом вагоне». Алиса снимает наушники. Голос её собственный.',b('dover','К белым скалам →')];
  if(!r.choice)return ['Немая банка · 312 миль от Дувра','Третий день на камнях. Вера нашла пусковой мотор. Батарея одна, у радистки. Снимем её или будем крутить динамо по очереди?',b('radio','Снять батарею рации')+b('hand','Крутить динамо')];
  if(r.fuel<=0)return ['Неприкосновенный запас','Снимаем бочку с катера. Придётся буксировать его до самого Дувра.',b('barrel','Подключить бочку')];
  if(r.charge<.99&&!r.diesel)return ['Ангар · ручной привод','«На третьем обороте даю вам отпуск. На четвёртом отзываю». Вера держит фонарь.',b('crank','Ещё оборот · '+Math.round(r.charge*100)+' %')];
  if(!r.bushed)return ['Правый борт · средняя пара','Обе втулки рассыпались. В ящике из почтового вагона две новые. На бирке выбит номер нашего крейсера. Его списали девять лет назад.',b('bush','Установить втулки')];
  if(!r.primed)return ['Ангар · расходный бак','Под настилом уцелела бочка соляра. Трубка подсасывает воздух. Вера держит конец над ведром.',b('line','Прокачать магистраль')];
  if(!r.diesel)return ['Пусковой щит','Топливо пошло без пузырьков. Боцман занял единственную сухую рукавицу.',b('start','Запустить дизель')];
  const orders=pairNames.map((name,i)=>b('pair'+i,name+' · 000',r.pairs[i])).join('');
  return ['Машинный телеграф',!r.pump?'Включите масляный насос. Муфты откроются при 2,4 атм.':!r.lashed?'Отходим от камней. Держите тягу до высоты 38 м.':r.pull>1?'Концы натянулись. Дайте отбой береговой партии.':'Вводите по паре. Ждите 150 об/мин перед следующим пуском.',
    b('pump','Маслонасос',r.pump)+orders+(r.lashed&&r.pull>1?b('release','Отдать концы'):'')];
}
export function refit(world,camera,exit,audio){
  const B=BABYLON,V=B.Vector3,base=world.vagabondBase,group=base.group,root=base.exterior.root;
  const original=group.position.clone(),rot=group.rotation.clone();
  group.position.set(-4180,16,4270);group.rotation.setAll(0);group.computeWorldMatrix(true);
  world.refitting=true;startChannelLife(world);
  const scene=world.scene,focus=new V(),offset=new V();
  let saved,durable=true;
  try{saved=localStorage.getItem(slot)}catch{durable=false}
  const r=new Refit(saved),rig=reef(scene,root,r);
  const restore=channelSight(world,camera,world.channel.yard);
  rig.rock.position.copyFrom(group.position);rig.rock.position.y+=root.position.y;
  const el=document.createElement('section');
  el.id='refit';
  el.innerHTML='<header><strong>БРОДЯГА　 /　Шесть винтов</strong>'+b('leave','В меню')+'</header><article><small></small><h2></h2><p></p><nav></nav><aside></aside></article>';
  document.body.append(el);
  const find=q=>el.querySelector(q);
  const nav=find('nav'),hint=find('p'),title=find('h2'),gauge=find('small');
  find('aside').innerHTML=b('hull','Банка')+b('shaft','Люлька')+b('shop','Ангар')+b('cat','Боцман')+b('drive','Винты');
  let view='hull',last='',time=0,next=0;
  function show(k){
    view=k;
    for(const n of el.querySelectorAll('aside button'))n.setAttribute('aria-pressed',String(n.dataset.refit===k));
  }
  show('hull');
  el.onclick=e=>{
    const k=e.target.dataset.refit;
    if(!k)return;
    if(k==='leave'||k==='dover'){exit(k==='dover'?'dover':null);return}
    if(Object.hasOwn(views,k)){show(k);return}
    r.act(k);audio?.playPing?.(.22);
    show(!r.bushed&&r.charge>=.99?'shaft':r.diesel?r.lashed?'drive':'hull':'shop');
    try{if(r.charge>=.99&&!r.diesel)localStorage.setItem(slot,r.save())}catch{durable=false}
    next=0;
  };
  return {focus,get sheltered(){return view==='shop'||view==='cat'},
    update(dt){
      time+=dt;
      if(!r.done){
        r.step(dt);
        if(r.done){
          checkpoint('refit');
          try{remember(r.choice);localStorage.removeItem(slot)}catch{durable=false}
          show('hull');next=0;
        }
      }
      group.position.y=16+r.height;
      group.rotation.z=r.pitch*.42;
      group.rotation.x=.063*Math.max(0,1-r.pull);
      rig.step(time);
      const m=root.computeWorldMatrix(true),[eye,aim]=views[view];
      V.TransformCoordinatesFromFloatsToRef(...aim,m,focus);
      offset.set(eye[0]-aim[0],eye[1]-aim[1],eye[2]-aim[2]);
      if(view==='hull'||view==='drive')offset.scaleInPlace(Math.max(1,1.19/scene.getEngine().getAspectRatio(camera)));
      V.TransformNormalToRef(offset,m,camera.position);camera.position.addInPlace(focus);
      camera.fov=.88;camera.setTarget(focus);
      world._skyLifeCtx={airLine:world.airLine,isPlaying:false,camera};
      world.update(dt,null,camera.position);world.updateShadowFocus?.(focus);
      if(time<next)return;
      next=time+.12;
      const [name,note,html]=page(r);
      title.textContent=name;hint.textContent=r.trip||note;
      gauge.textContent=(durable?'':'Без сохранения · ')+Math.floor(r.fuel)+' л  /  '+r.oil.toFixed(1)+' атм  /  Тяга '+Math.round(r.pull*100)+' %  /  '+Math.round(r.height)+' м';
      if(last!==html){nav.innerHTML=html;last=html}
      if(r.diesel&&!r.done)for(const [i,name] of pairNames.entries()){
        const button=nav.querySelector('[data-refit=pair'+i+']');
        const text=name+' · '+Math.round(r.rotors[2*i].rpm*180);
        if(button&&button.textContent!==text)button.textContent=text;
      }
    },
    dispose(){
      world.refitting=false;restore();rig.dispose();el.remove();
      group.position.copyFrom(original);group.rotation.copyFrom(rot);
      world.channel.traffic=null;world.airLine.ledger.life=null;
    }};
}
