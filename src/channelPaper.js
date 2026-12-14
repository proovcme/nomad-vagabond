import {drawMoon} from './content/moon.js';
import {portTime} from './channelLife.js';

const ads=[
  ['ВЫСОТНАЯ ПОЧТА','Приму письма на пробный безмоторный рейс. Дату прибытия сообщу с места.'],
  ['БАШНЯ С ЧАСАМИ','Сдаётся бюро во вращающемся этаже. Южная сторона три месяца в году.'],
  ['ЛЁГКИЙ СПЛАВ','Патентному поверенному нужна комната без окон и часов ровно на трое суток.'],
  ['ВОКЗАЛ В ОБЛАКАХ','Общество воздушных пристаней ищет смотрителя. Семья и фисгармония перевозятся за счёт общества.'],
  ['ЭКСПРЕСС НАД РЕЛЬСАМИ','Ищу пайщиков в общество подвесных винтовых вагонов. Машинистов с боязнью высоты прошу не беспокоиться.'],
];
const letters=[
  ['Сколько кусков у Луны?', 'На старой гравюре их семь. Я вижу четыре. Куплю телескоп. Штатив обещал сделать товарищ Ян.','Карл, драга «Рудокоп»'],
  ['Кому нужны ботинки?', 'В третий раз ставлю на накладную штемпель «Тайная долина». Везут детскую обувь всех размеров. А куда, никто не знает.','Из почты товарной станции'],
  ['Лишняя станция', 'В полярной сводке опять передали погоду с острова, которого в лоции нет. Прошу выслать исправление или остров.','Второй штурман'],
  ['Две фотографии','Наш аппарат дважды напечатал вашу газету по радио. На первом снимке у вагона стоит дама. На втором остался только чемодан. Какой из них вы просили вернуть?','Карл, драга «Рудокоп»'],
  ['Расписание акведука','На испытаниях шаропоезда прошу давать воду после последнего рейса. Вчера у меня на кухне из крана свистели.','Домохозяин из Булони'],
  ['Музыка на курорте','Дирижёр на Райском острове всякий раз повторяет громкое место. В паузах снизу прекрасно слышны вагонетки.','Дачник'],
];
function lead(n){
  switch(n.kind){
    case 'missing':return ['Куда уехала Вера Ланская?','Инженер электростанции не приняла дежурство в Дьепе. Контора дороги говорит о переводе. Путейцы начали сбор денег на розыск.','etretat-station','Пикардийская линия','rail'];
    case 'cut':return ['На линии погасли сигналы','После двух пропущенных осмотров отключилось питание сигналов. Диспетчер разрешил машинисту дойти до ближайшей станции.','freight-viaduct','Товарный поезд','rail'];
    case 'held':return ['Товарный поезд встал','Пока в Дьепе ищут сменного инженера, паровоз ждёт у платформы. В запасе у булонского дока партий руды — '+n.stock+'.','freight','Товарный поезд','rail'];
    case 'dock':return ['В доке кончилась руда','В Булони отложили сдачу судов из ремонта. За срочную партию руды предлагают '+n.quotes[0]+' жет. На складе ремкомплектов — '+n.kits+'.','mill-quay','Причал Булони','boulogne'];
    case 'open':return ['Дорога открыта','Смена из Дувра вернула питание путевым сигналам. На ремонт ушёл один комплект. Где сама Ланская, в управлении объяснить не смогли.','freight-viaduct','Товарный поезд','rail'];
    case 'repair':return ['Док снова сдаёт суда','В Булони возобновили сдачу судов после перебоев с рудой. В очереди на ремонт остаётся заявок — '+n.backlog+'.','mill-quay','Причал Булони','boulogne'];
    default:
      if(n.stopped)return ['Вагонетки пусты, паровоз ждёт','Ночная смена не дождалась открытия дороги. На складе партий руды — '+n.stock+'. В очереди на ремонт судов — '+n.backlog+'.','freight','Товарный поезд','rail'];
      if(n.storm)return ['Шквал у Стального острова','На промысле закрыли выход малым судам. В Булони ждут «Фитиль» с топливом для мельницы. Новости с причала читайте в телеграммах.','oilfield','Стальной остров','rig'];
      return ['Две трубы без дыма','С «Фитиля» пишут по поводу недоумения читателей. Оба цилиндра на палубе служат парусами. При боковом ветре их раскручивает мотор.','oilfield-detail','Роторный катер «Фитиль»','fuel'];
  }
}
const cartoon='<svg viewBox="0 0 220 96" role="img" aria-label="Биржевик в цилиндре держит Луну на нитке">'+
  '<g fill="currentColor"><path d="M25 5h51l-6 34h17v6H19v-6h13zM18 96q0-24 23-26l9-10 14 2 6 13 23-17 8 9-27 29z"/>'+
  '<path fill="none" stroke="currentColor" stroke-width="2.8" d="M39 42Q28 62 54 68Q78 69 70 56L80 55 69 43M96 62Q138 88 164 47"/>'+
  '<circle cx="61" cy="50" r="2.7"/><path d="M68 57q-15-6-18 2 12 3 18-2M88 60l3-12 8 1 4 11zM143 28a25 25 0 0 1 32-24l-12 14 5 9-23 12zM178 6a24 24 0 0 1 10 36l-15-13-5-10zM148 43l20-11 16 13q-20 13-36-2"/>'+
  '<path d="M29 34h42v3H29zM41 73l20 17 2-17z" fill="#f9edcc"/></g></svg>';

export function newspaper(host,life){
  const press=life.press;
  host.innerHTML='<div class="edition"><div class="folio"><button data-prev>‹ Ранее</button><b></b><button data-next>Позже ›</button></div>'+
    '<div class="paperTitle"><canvas width="170" height="170"></canvas>Вестник пролива</div>'+
    '<div class="wire"></div><div class="columns"><article></article><aside class="opinion"></aside><aside class="exchange"></aside></div></div>';
  const $=s=>host.querySelector(s);
  drawMoon($('canvas'));
  let number=0,shown=null,lastWire=null;
  function paint(){
    const latest=press.issues[0];
    const n=press.issues.find(i=>i.number===number)||latest;
    if(n===latest&&life.history[0]!==lastWire){
      lastWire=life.history[0];
      $('.wire').textContent='Телеграф   /   '+portTime(lastWire.time).clock+'   '+lastWire.message;
    }
    const idx=press.issues.indexOf(n);
    $('[data-prev]').disabled=idx===press.issues.length-1;
    $('[data-next]').disabled=!idx;
    if(shown===n)return;
    shown=n;host.scrollTop=0;
    $('.folio b').textContent='№ '+n.number+'   ·   День '+n.day+'   ·   '+portTime(n.time).clock+'   ·   '+(n.kind==='morning'?'Утренний выпуск':'Экстренный выпуск');
    if(idx){$('.wire').textContent='АРХИВ   /   '+n.dispatches[0].message;lastWire=null}
    const [title,story,picture,label,key]=lead(n);
    $('article').innerHTML='<h2>'+title+'</h2><p>'+story+'</p><img src="assets/encyclopedia/plates/'+picture+'.webp" alt="Из архива редакции">'+
      '<button data-view="'+key+'">'+label+' ↗</button>';
    const [subject,note,by]=letters[(n.day-1)%letters.length];
    $('.opinion').innerHTML=(n.missing?
      '<h3>Два мнения</h3><p><b>Дирекция.</b> Перевод Ланской согласован. Публиковать адрес нового места службы преждевременно.</p><p><b>Путейцы.</b> За инженером никто не приезжал. На её столе нашли билет без названия станции.</p>':
      '<h3>Наука и жизнь</h3><p><b>Ветер вместо угля.</b> Изобретатель предлагает доставлять почту, меняя высоту полёта. Почтамт затребовал образец расписания. Изобретатель прислал розу ветров.</p>')+
      '<h3>Письма</h3><p><b>'+subject+'</b> '+note+'</p><em>'+by+'</em><div class="cartoon">'+cartoon+'Правление делит Луну</div><button data-room="3">В редакцию на башне ↗</button>';
    const [ad,copy]=ads[(n.number-1)%ads.length];
    $('.exchange').innerHTML='<h3>Цены в жетонах</h3>'+['Руда · партия','Обед · Дувр','Обед · Булонь'].map((l,i)=>{
      const delta=n.quotes[i]-n.previous[i];
      return '<div class="quote">'+l+'<b>'+(n.quotes[i]||'нет')+(delta?' ('+(delta>0?'+':'')+delta+')':'')+'</b></div>';
    }).join('')+'<h3>К сдаче номера</h3>'+n.dispatches.slice(0,3).map(e=>'<p><b>'+portTime(e.time).clock+'</b> '+e.message+'</p>').join('')+
      '<div class="advert"><b>'+ad+'</b><br>'+copy+'</div>';
  }
  host.onclick=e=>{
    const i=press.issues.indexOf(shown);
    if(e.target.matches('[data-prev]'))number=press.issues[i+1]?.number||0;
    if(e.target.matches('[data-next]'))number=i<=1?0:press.issues[i-1].number;
    paint();
  };
  return {open(){number=0;shown=null;lastWire=null;paint()},paint};
}
