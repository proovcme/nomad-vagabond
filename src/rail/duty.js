import {phaseName,trackName} from './block.js';
import {circuitFault} from './circuit.js';
import {status} from './table.js';

export const dutyViews=['stationdesk','magneto','receivebox','pointsman','linesman','postwindow'];
export const farEnd=id=>['receivebox','pointsman','postwindow'].includes(id);
export function workplace(n,d,id,notice,b,v,repair){
  const block=id==='linesman'&&repair?repair:n.block(d),remote=farEnd(id),arrived=d.phase==='arrived';
  const s=remote&&!arrived?d.target:d.here,station=v('stationdesk',d.here.name+' · пост');
  const next=arrived?'':v('receivebox','Приём · '+d.target.name);
  const office=v('signalbox','Диспетчер'),line=v('linesman','Обходчик');
  const phone=v('magneto','Телефон и ключ'),back=station+office;
  const {key,label,note}=status(n,d);
  const shift=b('shift',d.manual?'Сдать пост':'Принять пост');
  const route=block.code+' · № '+d.number+' · '+(d.pilot?'Проводник':phaseName[d.phase]);
  const lever=b('road','Путь '+trackName(d.nextLane)),lock=b('bolt',d.bolted?'Отпереть':'Запереть');
  const fault=circuitFault(block);
  const help=d.phase==='offered'&&!n.unavailable(d)?(d.tended?d.bolted?'Путь заперт · дать согласие':'Переведите и заприте стрелку':'Дежурный готовит приём'):note;
  if(id==='magneto'){
    const p=block.phone;
    const state=p?.connected?d.target.name+' слушает':p?.due?'Вызов…':p?'Вращайте индуктор':'Снимите трубку';
    const tape=block.telegraph+block.letter||block.last||'СТОП  ··· / − / −−− / ·−−·';
    return ['Связь · '+s.name+' → '+d.target.name,notice||fault||state+' · '+phaseName[d.phase],
      'Морзе · '+tape+' · АКБ '+Math.round(block.charge*100)+'%',
      b('hook',p?'Повесить трубку':'Снять трубку')+b('crank','Индуктор')+b('speak','Запросить путь')+
      b('dot','· Точка')+b('dash','− Тире')+b('letter','Буква')+b('send','Передать')+b('erase','Сброс')+back+line];
  }
  if(id==='linesman'){
    const parts=[block.cut?'Обрыв провода':'',block.relay?'Замок отказал':'',block.jam?'Крыло заело':''].filter(Boolean).join(' · ');
    return ['Обходчик · '+block.code+' · '+n.stops[block.id].name+' — '+n.stops[block.id+1].name,
      notice||parts||fault||'Цепь исправна', (block.test?'Осмотрено':'Нет осмотра')+' · '+(block.isolated?'Цепь разомкнута':'Цепь включена')+' · АКБ '+Math.round(block.charge*100)+'%',
      b('inspect','Осмотр')+b('isolate',block.isolated?'Включить цепь':'Отключить цепь')+
      (block.cut?b('splice','Срастить'):b('wire','Учения · обрыв'))+(block.relay?b('reset','Сменить замок'):b('relay','Отказ замка'))+
      (block.jam?b('free','Освободить крыло'):b('jam','Заклинить крыло'))+b('nextline','Перегон '+n.sections[(block.id+1)%4].code)+(block===n.block(d)?next:'')+back];
  }
  if(remote){
    const tasks=b('tend',d.tended?'Сдать стрелку':'Взять стрелку')+lever+b('throw','Перевести')+lock;
    return [(id==='pointsman'?'Стрелочник':id==='postwindow'?'У окна':'Дежурный')+' · '+s.name,notice||help,route,
      (arrived?station:tasks+b('accept','Дать согласие')+(block.isolated?b('pilot','Подписать приказ'):'')+
      (id==='receivebox'?'':next)+(id==='pointsman'?'':v('pointsman','К острякам'))+(id==='postwindow'?'':v('postwindow','К окну'))+station)+line+office];
  }
  const main=d.phase==='offered'||d.phase==='calling'?'':b(key,label);
  return ['Дежурный · '+s.name+' · № '+d.number,notice||help,route+' · '+(d.manual?'Ручная вахта':'Автовахта'),
    shift+main+(arrived?'':phone+next)+b('cancel','Отмена')+line+office+v('expresscab','В кабину')];
}
