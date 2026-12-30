import {roster,clock} from './duty.js';
import {airborne} from './register.js';
import {qnh} from './capsule.js';

// One sheet shared by all stations. Evidence is derived from completed
// operations so the order of the rescue and photographic flight is free.
export function dispatch(s,k){
  if(k!=='broadcast'&&k!=='silent')return false;
  if(s.verdict||s.saved!==12||!s.survey)return true;
  if(k==='broadcast'&&(!s.power||!s.store.parts)){
    s.log('Для ретранслятора нужны ток и один узел с мола');return true;
  }
  if(k==='broadcast'){
    s.store.parts--;
    s.verdict='Голос в эфире';
    s.report='В Кале ответила девочка. Она знает позывной отца. На обороте снимка его рукой выведено завтрашнее число.';
  }else{
    s.verdict='Конверт № 13';
    s.report='Пластинку запечатали. Утром Бюро вернуло расписку. Графа «Отправитель» заполнена вашим почерком.';
  }
  s.log(s.verdict+' · '+s.report,true);
  return true;
}
export function page(s,b){
  const d=s.duty,a=s.a,t=roster(a,d),plane=airborne(a.id);
  const title='Порт-Аваль · сутки '+d.day+' · '+clock(d.m);
  const status=(t.team?'II':'I')+' смена · '+clock(d.start)+' — '+clock(d.end)+' · '+t.line;
  const relief=t.next+' · '+(a.sortie!=null?'смена на земле':d.rest);
  let instruments=plane?'Давление у нуля '+Math.round(qnh(s.wind))+' мб · шкала '+Math.round(a.setting??1013.25)+' мб':
    a.sector!==a.answer?'Ждём ответ машины':'Вал '+Math.round(a.rpm*960)+' об/мин';
  if(['ball','phare','shed'].includes(a.id))instruments=s.power?'Мол под током':'На молу нет тока';
  const steer=plane&&!a.linked&&!a.towed&&a.landing.phase==='free';
  const hold=a.goal==='hold';
  const knobs=steer?b('hold',hold?'Снять автомат':'Держать курс',hold)+(hold?
    b('port','−10°')+b('starboard','+10°')+b('higher','+25 м')+b('lower','−25 м')+b('fast','+5 м/с')+b('slow','−5 м/с'):''):'';
  const course='Задано · '+Math.round((a.course*180/Math.PI+360)%360)+'° · '+Math.round(a.levelOff)+' м · '+Math.round(a.setSpeed)+' м/с';
  const event=s.verdict?s.report:s.saved<12?
    'Из шлюпок приняли '+s.saved+' из 12. Радистка слышит ещё кого-то. «Вахта» поднимет всех за рейс. Включите свет, затем передайте людей «Сестре».':
    !s.survey?'Двенадцать спасены. Сигнал не умолкает. Вылетайте на Besson к сигналу и снимите шлюпки.':
    'На снимке тринадцатый держит детский башмак. Дать запись в открытый эфир или отправить негатив с последним поездом на Кале?';
  const action=s.verdict?'':s.patients?b('pick-hospital','В лазарет'):s.saved<12?
    b('pick-'+(s.fleet.diver.load?'diver':'rescue'),'К спасателям'):!s.survey?b('pick-besson','К самолёту'):
      b('broadcast','В эфир · 1 узел')+b('silent','В почтовый вагон');
  return [title,hold?course:status,s.time<s.until?s.notice:relief+' · '+instruments,
    '<div class="ocean-sheet"><strong>№ 13 · '+(s.verdict||'Чужая вахта')+'</strong> '+event+'</div>'+
    b('book','Вернуться')+knobs+action+(plane?b('baro-','− 1 мб')+b('baro','Установить по сводке')+b('baro+','+ 1 мб'):'')];
}
