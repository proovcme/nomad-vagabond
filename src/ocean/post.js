import {page} from './logbook.js';
import {hasPassage} from './layout.js';
import {landingNote} from './airfield.js';
import {register,groups,airborne,rail,dive} from './register.js';
import {range,bearing,wrap,approach} from '../sim/cloudOcean.js';
import {cradle,pi} from './expedition.js';

const b=(key,title,on=false)=>'<button data-abyss="'+key+'" aria-pressed="'+on+'">'+title+'</button>';
const deg=x=>Math.round(x*180/pi),n=Math.round;
const pick=groups.map(([name,ids])=>'<optgroup label="'+name+'">'+ids.split(' ').map(id=>'<option value="'+id+'">'+register[id][0]+'</option>').join('')+'</optgroup>').join('');
const relay={hook:'covert',covert:'hook',tanker:'hook',mail:'mayo',mayo:'mail',tug:'sail',sail:'tug',hospital:'rescue',dock:'fitter'};
export function watch(s,view,el,tour){
  const a=s.a,id=a.id,plane=airborne(id),train=rail(id),shed=id==='shed',tied=a.linked||a.towed;
  let selector=el.querySelector('[data-ocean]');
  if(!selector){
    el.innerHTML='<select data-ocean class="civil-address" aria-label="Борт или опытный проект">'+pick+'</select><div class="ocean-orders"></div>';
    selector=el.firstChild;
  }
  if(selector.value!==id)selector.value=id;
  const controls=el.lastChild;
  if(s.book){
    const [title,status,note,leaf]=page(s,b);
    if(controls.dataset.last!==leaf){controls.innerHTML=leaf;controls.dataset.last=leaf}
    return [title,status,note];
  }
  const ship=!plane&&!train&&id!=='covert';
  const mate=s.patients&&['diver','rescue'].includes(id)?'hospital':relay[id];
  const door=tour?.door,room=tour?.room;
  const html=b('book','Вахтенный журнал')+(tour?
    b('walk','К управлению',true)+b('cut','Разрез')+b('step-down','Шаг назад')+b('step-up','Вперёд')+
    (tour.d.up?b('ascend','↑ '+tour.d.up.high.label,!!tour.route&&tour.route.sign>0):'')+
    (tour.d.down?b('descend','↓ '+tour.d.down.low.label,!!tour.route&&tour.route.sign<0):'')+
    (tour.hatch?b('hatch',tour.hatch.open?'Задраить люк':'Открыть люк',tour.hatch.open):'')+
    b('use',door?(door.open?'Задраить':'Открыть дверь'):room.job==='work'?s.action:({cab:'К штурвалу',stop:'Стоп машин',fill:'Балласт +',empty:'Осушить'})[room.job]||'Осмотреть',!!door)+
    b('low','Пригнуться',tour.crouch):
    (hasPassage(id)?b('walk','Внутрь'):'')+b('cab','Из кабины',view==='cab')+b('cut','Разрез',view==='cut')+
    b('work',s.action,a.open||id==='besson'&&s.launch)+
    (mate?b('pick-'+mate,'К борту · '+register[mate][0].split(' · ')[0]):'')+
    (ship?(id==='dock'?'':b('route',a.load&&['diver','rescue'].includes(id)?'К госпиталю':'По курсу',!!a.goal))+b('lamp','Свет',a.lamp)+
      (id!=='dock'?b('home','В док'):''):'')+
    (dive(id)?b('fill','Балласт +')+b('empty','−')+b('blow','Продуть'):'')+
    (!tied&&cradle[id]?b('home','Заход',a.goal==='home')+(id!=='sail'?b('fuel','Заправка',a.goal==='fuel'):''):'')+
    (plane&&!tied&&a.landing.phase!=='park'?(a.landing.kind==='strip'?b('land','На полосу',a.goal==='land'):'')+b('brake','Тормоз',a.landing.brake)+(['join','align','final','roll'].includes(a.landing.phase)?b('go','На второй круг'):''):'')+
    (id==='besson'&&!tied?b('route','К сигналу'):'')+(id==='geddes'?b('balance','Перекачать'):'')+
    (!tied?(!shed&&id!=='sail'?b('less','− ход')+b('more','+ ход'):'')+
    (!train||shed?b('left','←')+b('right','→'):'')+
    (!train?b('down','↓')+b('up','↑'):'')+
    (shed||id==='covert'?b('auto','Автомат',!a.manual):'')+b('stop','Нейтраль'):''));
  if(controls.dataset.last!==html){controls.innerHTML=html;controls.dataset.last=html}
  if(tour)return [a.title,tour.label+' · '+room.name+' · '+(tour.d.rooms.indexOf(room)+1)+' / '+tour.d.rooms.length+' · '+(tour.x-tour.d.lo).toFixed(1)+' м',
    tour.route?(tour.route.stage==='walk'?'К трапу · ':'По трапу · ')+tour.route.target.label:s.time<s.until?s.notice:door?'E · '+(door.open?'Задраить':'Открыть'):'WASD · идти   E · действие   I · рубка'+(tour.levels.length>1?'   R/F · трап':'')+(tour.hatch?'   H · люк':'')];
  let status=n(a.speed*3.6)+' км/ч · '+n(a.y)+' м · тяга '+n(a.throttle*100)+' % · руль '+n((plane?-1:1)*a.rudder*100)+' % · ↑ '+a.climb.toFixed(1);
  let note='Запас '+n(a.charge)+' % · корпус '+n(a.health*100)+' %';
  if(ship){
    const q=s.target,delta=deg(wrap(bearing(a,q)-a.yaw));
    note=(s.near?'На месте':(delta<0?'Лево ':'Право ')+Math.abs(delta)+'° · '+n(range(a,q))+' м · Δh '+n(q.y-a.y)+' м')+
      ' · '+n(a.charge)+' % · '+(dive(id)?'балласт '+(a.ballast/1000).toFixed(1)+' т':'груз '+(a.payload/1000).toFixed(1)+' т');
    if(id==='hospital')note='На палубе '+s.patients+' · спасено '+s.saved+' из 12 · пища '+s.life.sites.dover.food;
    if(id==='dock')note=(s.power?'Мол под током':'Мол обесточен')+' · узлы '+s.store.parts+' · топливо '+s.store.fuel;
    if(['diver','rescue'].includes(id)){
      if(!s.fix)note='SOS · «Ландыш» · сигнал '+n(s.radio.strength*100)+' % · '+(a.ballast?'балласт '+(a.ballast/1000).toFixed(1)+' т':'возьмите пеленг');
      else if(s.saved===12)note='12 из 12 спасены. Сигнал всё ещё идёт.';
      else note=(a.load?'На борту '+a.load:s.near&&!a.lamp?'Дайте свет':'SOS')+' · '+note;
    }
    if(id==='sweep')note='Мин '+s.mines.length+' · '+note;
    if(a.health<.94)note='Корпус '+n(a.health*100)+' % · '+note;
  }
  if(plane){
    note=(a.stress>.1?'Срыв! Уберите угол атаки · ':'')+'Горючее '+n(a.charge)+' % · тангаж '+deg(-a.pitch)+'° · крен '+deg(-a.bank)+'°';
    if(tied)note=a.towed?'Трос · '+n(a.pull||0)+' Н':id==='besson'?s.ready?'Готов к вылету':s.stage:id==='hook'?'Лифт Коверта · '+n(s.fleet.covert.level*100)+' %':'На спине Maia';
    else if(a.goal==='home'||a.goal==='fuel'){
      const q=approach(a,s.pad(a.goal==='home'?id:'fuel'),s.wind);
      note='До сцепки '+n(q.distance)+' м · Δh '+n(q.height)+' м · Δv '+q.speed.toFixed(1)+' м/с · бак '+n(a.charge)+' %';
    }
    if(id==='tanker')note='Для передачи '+n(a.payload)+' кг · '+note;
    if(id==='geddes')note='Груз '+a.payload/1000+' т · цистерны '+(n(a.trimLoad*100)+' %')+' · крен '+deg(a.bank)+'°';
  }
  if(id==='covert')note='Лифт '+n(a.level*100)+' % · «Чиж» '+(s.fleet.hook.linked?'на борту':'в воздухе');
  if(train){
    status=shed?'До ветра '+deg(a.error)+'° · '+a.speed.toFixed(2)+' м/с · ворота '+n(a.level*100)+' %':n(a.speed*3.6)+' км/ч · путь '+n(a.travel)+' м · тяга '+n(a.throttle*100)+' %';
    note=shed?'Остановите эллинг в створе ветра, затем откройте ворота':(a.open?'Тормоз · ':'')+(id==='ball'?'Крен '+deg(-a.bank)+'° · '+(a.speed*a.speed/123).toFixed(2)+' м/с²':'До площадки '+n(38*12*pi-a.travel)+' м');
    if(id!=='phare'&&!s.power)note='Нет питания с мола';
  }
  if(a.goal==='hold')note='Автопилот · '+((deg(a.course)+360)%360)+'° · '+n(a.levelOff)+' м · '+n(a.setSpeed)+' м/с · J настройки';
  if(plane&&!tied)note=landingNote(s,a)||note;
  if(a.detour&&(a.goal||!a.manual)&&!tied)status+=' · Обход';
  return [a.title,status,s.time<s.until?s.notice:note];
}
