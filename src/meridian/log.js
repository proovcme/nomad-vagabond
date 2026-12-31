import {officers,signed,crewPage} from './crew.js';
// The same clock advances cargo, the tide and the submerged watch. Preserve
// in-flight manoeuvres when the player leaves a chart or closes the browser.
export const charts={andes:'Анды',pacific:'Тихий океан'};
export const ports={quinta:'Ла-Кинта',pampa:'Пампа · пятый тормоз',school:'Караван · Шесть Сестёр'};
export const cargo=[['Кислород',8],['Станция наведения',4],['Санитарный',12]];
export const ships=['Апрель','Май','Июнь','Июль','Август','Сентябрь'];
export const lights=[2,5,3];
export function restore(d,raw){
 const count=(key,cap)=>Math.max(0,Math.min(cap,raw?.[key]|0));
 const clock=k=>Number.isFinite(raw?.[k])&&raw[k]>=0?raw[k]:null;
 const cars=count('cars',3);
 const passed=cars===3&&!!raw?.passed;
 const water=passed?count('water',24):0;
 const heard=water===24?count('heard',3):0;
 const choice=heard===3&&['answer','silent'].includes(raw?.choice)?raw.choice:'';
 const crew=Object.keys(officers).filter(id=>Array.isArray(raw?.crew)&&raw.crew.includes(id));
 return {crew,air:!!raw?.air,west:!!raw?.west,last:clock('last'),cars,passed,water,heard,choice,trim:count('trim',3),seated:!!raw?.seated,
  run:cars<3?clock('run'):null,cinema:clock('cinema'),valve:count('valve',5),
  wake:water===24?clock('wake'):null,pump:water<24?count('pump',12):0};
}
export function unlocked(d,id){
 return id==='atlantic'?d.home||signed(d.meridian):id==='andes'?d.decoded||d.meridian.west||d.meridian.cars>0:id==='pacific'?d.meridian.passed:false;
}
export function stage(m){return m.cars<3?'quinta':!m.passed?'pampa':'school'}
export const call='В три часа ночи на «Бродяге» сыграли боевую тревогу. Из облаков один за другим просили посадку самолёты с «Ориона». На шестой машине радистом шёл мой брат. Я сам семь лет назад отдал его вещи жене.';
export const brief='Мы были уже за экватором. Сигнал шёл из Анд, в семистах милях от ближайшего аэродрома. На проявленном снимке «Бродяги» Грейс нашла такой же горный профиль. Отсюда корабль однажды сумел вернуться.';
export function story(m){
 if(m.choice)return m.choice==='answer'?
  'Сели пять машин. В сетке остался моток провода с шестой. Первый лётчик написал на борту мелом «Который год?» Вслед за ним неизвестная станция открытым текстом выставила на торги право пользоваться позывным «Бродяги».':
  'Мы остались без огней. Под утро пять машин сели на танкеры. Шестая прошла у самых окон. За стеклом никого. На проводе, который она тащила за хвостом, качалась антенна. Из неё брат ещё сорок минут просил посадку.';
 if(m.heard===3)return 'У заката шесть силуэтов. Наш ведущий видит людей только в пяти кабинах. На шестой знакомый голос считает остаток бензина. Если открыть палубу, передатчик на шестой машине получит нашу позицию.';
 if(m.water===24)return 'За дождём на нижней стороне скалы стоит город. На трёх опорах горят створные огни. Прочитайте их слева направо. По этому створу из облаков заходил «Орион».';
 if(m.passed)return 'Танкеры семь лет уходят перед чёрной полосой в облаках. Каждую ночь их винты слышат снизу. Флоту нужна вода для паровой лебёдки. Вытащите из тумана воздушный кабель «Ориона».';
 if(m.cars===3)return 'Возле путей зажглись посадочные огни. Они идут над пропастью до самого горизонта. Лётчики нашли в Пампе будку пятого тормоза. К ней тянется провод с авианосца «Орион».';
 return 'На станции Ла-Кинта остались три вагона. На той стороне ждут кислород и двенадцать обмороженных. Наши самолёты нашли в снегу шасси палубного истребителя. Шасси торчат колёсами вверх. Пропеллер ещё крутится.';
}
export function journal(p,button,canCross){
 const d=p.docket,m=d.meridian,id=stage(m),sea=id==='school'?'pacific':'andes';
 if(!d.decoded&&!m.west&&!m.cars){
  if(!signed(m))return crewPage(p,button,canCross);
  const local=p.sea==='atlantic',here=p.berth?.id==='horta';
  return '<div class="docket"><div class="fold"><div class="airpost">ПЕРВЫЙ ДАЛЬНИЙ РЕЙС</div><h3>За последним маяком</h3><div class="ink">Последний катер привёз свежий хлеб и забыл отвязаться. Старшина потом уверял, что мы его буксировали. По лагу выходило наоборот.</div><p>Утром Жан вывел на палубу три разведчика. На картах Грейс нанесён один проверенный курс. Кабельный двор в Орте.</p></div><div class="notes"><b>СУДОВАЯ РОЛЬ · ВАХТЫ РАССТАВЛЕНЫ</b><p>У штурвала в Орте поднимите авиагруппу на поиск перевала. Опознавательный знак на плёнке — раздвоенный пик.</p>'+
  button(here||!canCross&&!local?'book':local?'course'+p.ports.findIndex(a=>a.id==='horta'):'west',here?'К штурвалу':local?'Курс на Орту':canCross?'В Атлантику':'К штурвалу · G')+'<p>'+Object.values(officers).map(v=>v.name+' · '+v.job).join('<br>')+'</p>'+button('courses','К карте')+'</div></div>';
 }
 const local=p.sea===sea,here=p.berth?.id===id;
 const action=local&&!here?'course'+p.ports.findIndex(a=>a.id===id):local||!canCross?'book':sea;
 const title=here?'На берег · G':local?'Проложить курс':canCross?'Переход · '+charts[sea]:'Вернитесь к штурвалу · G';
 return '<div class="docket"><div class="fold"><div class="airpost">АВИАНОСЕЦ «БРОДЯГА»　/　ЛИЧНО</div><h3>Кильватер</h3><div class="ink">'+call+'</div><p>'+brief+'</p><div class="imprint">ПОТЕРЯ СВЯЗИ</div></div>'+
 '<div class="notes"><b>'+ports[id]+'　/　'+charts[sea]+'</b><p>'+story(m)+'</p>'+
 (m.choice?'<em>Продолжение · Чёрная биржа Шанхая</em>':button(action,title))+
 '<p>Переправлено '+m.cars+' из 3'+(m.passed?' · карта на борту · вода '+m.water+' т':'')+'</p>'+
 (m.passed?'<div><b>Карандашом на стене будки</b><p>'+letters.pampa[1]+'</p></div>':'')+
 '<div><b>Вахта</b><p>У штурвала вызовите лоцмана. Подайте швартовы, удерживайте G до берега и пройдите прямо к пульту. В лоции J лежат журнал и карты.</p>'+button('courses','К лоции')+'</div></div></div>';
}
export const letters={
 quinta:['Книга отправлений','За сутки горный массив сместился на девять миль. Больницу унесло на восток. Рельсы успели обрезать.'],
 pampa:['Тормозная будка','«Не слушайте разрешение на посадку. Они выучили наши голоса». Ниже карта Тихого океана. Одна полоса шириной в Бельгию выскоблена до дыр. На краю полосы наколоты булавкой все стоянки «Бродяги». Даже Немая банка.'],
 school:['На нижнем конце кабеля','В кабель впаяны приёмники с потерянных судов. Некоторые ещё тёплые.']
};
