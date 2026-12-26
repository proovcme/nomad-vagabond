import {node} from '../park/eastKit.js';
import {neighbours,FairDay} from './day.js';
import {promenade} from './pier.js';
import {jonah} from './jonah.js';

const titles={fair:'Народный мол · Дувр',soup:'Рыбная кухня',soupCut:'Павильон в разрезе',bigWheel:'Полярная звезда',gondola:'Вагон № 1',localGuest:'Соседи',parade:'Вечерняя почта',jonah:'Механический кит «Иона»',jonahCut:'Почтовые машины',mailDeck:'Почтовая галерея',parcel:'Сумка из Кале'};
const has=id=>Object.hasOwn(titles,id),sky=id=>['jonah','parade','jonahCut','mailDeck','parcel'].includes(id);
const view=(k,title)=>'<button data-view="'+k+'">'+title+'</button>';
const button=(k,title,on=false,off=false)=>'<button data-fair="'+k+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+title+'</button>';
export function pierFair(world,views,life,home,audio){
  const s=life.fair=new FairDay(life),owned=[];
  const base=node(home.root,'Народный мол',-103,0,-81);
  base.metadata={independentVisibility:true};
  const pier=promenade(base,views,owned),ship=jonah(base,views,owned);
  let visitor=0,html='',serial=0,drop=0;
  function command(k){
    if(k==='stop')s.stop=!s.stop;
    if(k==='next')visitor=(visitor+1)%neighbours.length;
    if(k==='call')s.call();
    if(k==='auto')s.automatic=!s.automatic;
    if(k==='open')s.release();
  }
  function panel(id,watch){
    const guest=id==='localGuest',p=s.people[visitor],event=sky(id);
    const controls=(s.blackout?view('hq','В штаб'):'')+button('call',s.waiting?'Вызов принят':'Гудок',s.flight,s.flight||s.waiting)+
      (event||s.flight?button('auto','Автосброс',s.automatic)+button('open','Открыть люк',s.window,!s.window):'')+
      (event?view('jonahCut','Разрез')+view('mailDeck','Внутрь')+((s.burst>=0||s.post)?view('parcel','За почтой'):''):
        button('stop',s.stop?'Пуск':'Тормоз',s.stop)+view('soup','Кухня')+view('soupCut','Разрез')+
        (guest?button('next','Другой сосед'):view('localGuest','За соседом')))+
      view('fair','Мол')+view('bigWheel','Колесо')+view('gondola','В вагон')+view('parade','Панорама')+view('jonah','Иона');
    if(html!==controls||!watch.querySelector('[data-fair]'))watch.innerHTML=html=controls;
    const boarding=s.blackout?'Затемнение · в укрытии '+s.sheltered+'/6':s.closed?'Шквал · ждём окна':!s.live?'Дувр без тока':s.stop?'Тормоз затянут':s.heat.shelter?'Пункт обогрева':'Мол открыт';
    const cue=s.burst>=0&&!s.delivered?'Почта над молом':s.flight?(s.sent?'Обратный курс':s.window?'Сброс разрешён':s.launch<16?'До сброса '+Math.ceil(16-s.launch)+' с':'Ушёл за маяк'):s.waiting?'Ждём разрешения':'Рейс в 20:00 · гудок вызывает внеочередной';
    const stats='На колесе '+s.rides+' поездок · порций выдано '+s.diners+' · писем '+s.post;
    if(guest)return [neighbours[visitor][0],visitor===2&&s.tale?s.tale:neighbours[visitor][3],s.describe(p)];
    if(event)return [titles[id],s.delivered&&s.tale?s.tale:cue,boarding+' · '+(s.sent?(s.delivered?cue:'люк открыт'):'автосброс '+(s.automatic?'вкл':'выкл'))+' · писем '+s.post];
    return [titles[id],boarding+' · '+cue,stats];
  }
  return {base,has,sky,command,panel,update(dt,id){
    s.step(dt);
    if(s.show!==serial){serial=s.show;if(has(id))audio?.playDock?.(true)}
    if(s.post!==drop){drop=s.post;if(has(id))audio?.playFlarePop?.()}
    const eye=world.scene.activeCamera.position;
    base.computeWorldMatrix(true);
    const here=has(id)||BABYLON.Vector3.DistanceSquared(eye,base.getAbsolutePosition())<1350**2;
    if(base.isEnabled(false)!==here)base.setEnabled(here);
    if(here){pier(s,id,visitor,eye);ship(s,s.time,id)}
  },dispose(){owned.forEach(m=>m?.dispose());base.dispose();delete life.fair}};
}
