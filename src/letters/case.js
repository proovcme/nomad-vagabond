import {restore} from '../meridian/log.js';
import {terminals,cable,postscript,endNote} from './ocean.js';
// One postal docket travels with the cruiser. Its evidence is independent
// of the island stamps and the decision about the wrecks' beacon.
export const halt='zero';
export const sites={
 sky_sat_2:{sea:'channel',name:'Бельвю',device:'Фотопластинки',mark:'photo',
  lead:'Уборщица сняла восемь закатов. На одном снимке в стекле кабины отразился вагон.',
  find:'В окне шестого вагона две фигуры. На стекле выведено «Лиз». Почерк тот же, что на подошве. На часах вагона 02:17.'},
 tyne:{sea:'north',name:'Тайн',device:'Шахтные весы',mark:'scale',
  lead:'На почтовой обёртке след угольной пыли и оттиск весовой Тайна. Проверьте вес вагона.',
  find:'Вагон оказался легче ведомости на четыре тонны. На обороте квитанции стоит пеленг на нижний путь. Подпись «В. Ланская».'},
 helgoland:{sea:'north',name:'Гельголанд',device:'Второй огонь',mark:'echo',
  lead:'Сургуч на посылке с маяка. Смотритель видит внизу свой же свет. Сверьте часы обоих огней.',
  find:'Два огня мигают одинаково. Нижний начинает на три минуты раньше верхнего. Отвечать по нижним часам.'}
};
export const opening='«Капитан, я отправила дочке ботинки. Седьмой год посылка возвращается. Каждый раз под подошвой карандашом выведен следующий размер. Вчера вместо цифры написали “Мама, мне уже можно на каблуках”. Посмотрите на это кривое «м». У меня такое же. Я её писать учила».';
export const reveal='«Мама, это Лиз. Я теперь сама вожу этот вагон. Помнишь, ты положила мне два левых? Я семь лет хотела спросить, у кого оба правых».';
export const after='Часы над пультом пошли. За стеклом проступили огни следующего вагона. Из него запросили смену на Азорах. Слышно, как кто-то диктует Ланской список детей.';
const endings={
 air:'Роза ответила в общем эфире. Ещё одиннадцать семей успели назвать свои фамилии. Дежурный сообщил, что частоту засекла и страховая экспедиция.',
 wax:'Голос Лиз записан на восковой валик. В эфир ушёл обычный сигнал занятости. Роза ждёт в кооперативе на Острове погибших кораблей.'
};
export const homecoming='Роза долго шарит под прилавком. Кладёт рядом с вашими руками два правых ботинка. «Они всё это время стояли тут. Если бы я их убрала, мне бы пришлось перестать ей покупать новые».';
const completed=d=>Object.values(sites).every(s=>d[s.mark]);
export function readCase(saved){
 const d={};
 for(const k of ['photo','scale','echo','visited','connected','heard','home'])d[k]=saved?.[k]===true;
 d.connected=d.connected&&completed(d);
 d.visited=d.connected&&d.visited;
 d.heard=d.visited&&d.heard;
 d.sent=d.heard&&['air','wax'].includes(saved?.sent)?saved.sent:'';
 d.home=d.home&&!!d.sent;
 for(const id of terminals)d[id]=d.home&&saved?.[id]===true;
 d.witnesses=terminals.filter(id=>d.home&&Array.isArray(saved?.witnesses)&&saved.witnesses.includes(id));
 d.decoded=terminals.every(id=>d[id])&&saved?.decoded===true;
 d.guess=terminals.includes(saved?.guess)?saved.guess:'';
 d.meridian=restore(d,saved?.meridian);
 return d;
}
export function leads(d){
 if(d.home)return terminals.filter(id=>!d[id]);
 if(d.sent)return ['wrecks'];
 if(d.connected)return [halt];
 if(completed(d))return ['helgoland'];
 return Object.keys(sites).filter(id=>!d[sites[id].mark]);
}
export function name(id){
 return cable[id]?.name|| (id===halt?'Разъезд Ноль':id==='wrecks'?'Остров погибших кораблей':sites[id].name);
}
export function region(id){
 return cable[id]?'atlantic':id===halt?'north':id==='wrecks'?'channel':sites[id].sea;
}
export function log(d){
 if(d.home)return d.decoded?endNote:postscript;
 if(d.sent)return endings[d.sent];
 if(d.heard)return reveal;
 if(d.visited)return 'На проводе разъезда кто-то просит соединить с кооперативом № 318.';
 if(d.connected)return 'Под вторым огнём ответил разъезд. Он держится на тросах ниже почтового эшелона. Подойдите к телефону в конце платформы.';
 if(completed(d))return 'Есть пеленг и час прохода. На Гельголанде выставьте время нижнего огня. Часы в вагоне идут по верхнему.';
 return 'Три следа. Проверяйте их в любом порядке. В каждом порту сойдите на берег по G и отпустите клавишу. На торговой пристани нажмите 3, чтобы подойти к прибору.';
}
export function stationInfo(d,id,view={}){
 const site=sites[id];
 if(id===halt){
  if(d.sent)return {title:d.sent==='air'?'На линии двенадцать семей':'Тубус опечатан',hint:d.home?homecoming:endings[d.sent]+'　J · Письмо',actions:[]};
  if(!d.visited)return {title:'Телефон дежурного',hint:'Кто-то семь раз подряд заказывает один и тот же номер. Кооператив 318. Соединения нет.',actions:[['jack','Вставить штекер']]};
  if(!d.heard)return {title:'Нижняя линия',hint:'«Дежурный? Передайте маме, я опять выросла». За голосом стучат колёса. Ветка уходит под облака.',actions:[['voice','Снять трубку']]};
  if(view.confirm)return {title:view.confirm==='air'?'Включить громкую связь?':'Увезти единственную запись?',
   hint:view.confirm==='air'?'Роза услышит дочь сразу. Сигнал смогут засечь и чужие суда. Решение останется в журнале.':'Сохраните путь в тайне. Валик придётся отвезти матери лично. Решение останется в журнале.',
   actions:[['send','Подтвердить'],['cancelWire','Подождать']]};
  return {title:'Лиз · вагонная связь',hint:reveal,actions:[['air','Общий эфир'],['wax','Записать на валик']]};
 }
 if(!site)return null;
 const info=(hint,actions=[])=>({title:site.device,hint,actions});
 if(d[site.mark]){
  if(id==='helgoland'&&completed(d)&&!d.connected)return info(view.error||'Вагон проходит в 02:17 по верхним часам. Когда его ждут на нижней линии?',
   [['early','02:14'],['same','02:17'],['late','02:20']]);
  return info(id==='helgoland'&&d.connected?log(d):site.find,[['case','Вложить в папку']]);
 }
 if(id==='sky_sat_2')return info(view.error||'Вечером вагон прошёл за спиной фотографа. Ищите отражение в стекле. Восьмой снимок хозяйка оставила себе.',
  [['plate5','Пятый'],['plate6','Шестой'],['plate7','Седьмой']]);
 if(id==='tyne')return info(view.error||'Вес вагона с углём 12 т. Сейчас на мосту 8 т. Поставьте на лёгкую чашу недостающую гирю.',
  [['mass2','2 т'],['mass4','4 т'],['mass8','8 т']]);
 return info(view.error||'Начало вспышек на ленте. Верхний 19:06, нижний 19:03. На сколько минут нижний опережает верхний?',
  [['plus3','На три'],['minus3','Отстаёт на три'],['plus6','На шесть']]);
}
export function operate(d,id,k,view){
 if(!stationInfo(d,id,view)?.actions.some(([a])=>a===k))return false;
 view.error='';
 if(k.startsWith('plate')){
  view.plate=Number(k.at(-1));d.photo=k==='plate7';
  view.error=k==='plate5'?'Солнце. Двойной блик от латунной рамы.':'В окне только рукав уборщицы. На кромке виден дым.';
 }else if(k.startsWith('mass')){
  view.mass=Number(k.at(-1));d.scale=k==='mass4';
  view.error=k==='mass2'?'Левая чаша всё ещё выше правой.':'Весы качнулись в другую сторону. Перевес.';
 }else if(['plus3','minus3','plus6'].includes(k)){
  d.echo=k==='plus3';view.error=d.echo?'':'Сначала загорелся нижний. Проверьте разность показаний.';
 }else if(['early','same','late'].includes(k)){
  d.connected=k==='early';view.error='В трубке только треск. На нижней линии поезд проходит раньше.';
 }else if(k==='jack')d.visited=true;
 else if(k==='voice')d.heard=true;
 else if(k==='air'||k==='wax')view.confirm=k;
 else if(k==='cancelWire')view.confirm='';
 else if(k==='send'){d.sent=view.confirm;view.confirm=''}
 else return false;
 return true;
}
