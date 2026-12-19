import {getMissionRecord} from './storage/records.js?v=mission1';
import {slot as trainSlot,restore,endings} from './calais/case.js';
import {slot as lightSlot} from './rescue/run.js';

export const chapters=[
  ['prologue','Туманный фарватер','Рейс 36','Вместо «Ласточки» на линию вышли вы. В списках вашего борта нет. Эсминец уже требует посадки.'],
  ['dover','Перехват у Дувра','Белые скалы','В почте «Ласточки» нашли требование вернуть шестой вагон. Подписал смотритель плавучего маяка «Вахта». Пройти к нему мешает «Коршун».'],
  ['rescue','Четвёртый огонь','Западный проход','«Вахта» вызывает буксир. Мадлен повезла в порт письма из шестого вагона. В канале три буя, но сквозь дождь видно четыре огня.'],
  ['post','До востребования','Порт-Авал','На почте ждёт ящик из Кале. Переставьте его краном на тележку и прочтите обратный адрес.'],
  ['calais','Последний поезд на Кале','Почтовая палуба','В эфире девочка просит встретить её на вокзале. Алиса узнала собственный голос. С тех пор прошло больше двадцати лет.']
];
const slot='nomad.return.v1';
export function readCampaign(storage,records=getMissionRecord){
  let saved,light,train;
  try{
    storage??=localStorage;
    light=storage.getItem(lightSlot);
    train=restore(storage.getItem(trainSlot));
    saved=JSON.parse(storage.getItem(slot));
  }catch{}
  const validLight=v=>v==='dock'||v==='light'?v:null;
  if(Number.isInteger(saved?.step)&&saved.step>=0&&saved.step<=5&&
     (saved.step!==5||Object.hasOwn(endings,saved.ending))){
    return {step:saved.step,light:validLight(saved.light),ending:Object.hasOwn(endings,saved.ending)?saved.ending:null};
  }
  // Old saves have no journey order. Keep the furthest played episode accessible.
  const step=train?.ending?5:train?.log.length||train?.visited.length>1?4:validLight(light)?3:
    records('dover_convoy')?2:records('prologue')?1:0;
  return {step,light:validLight(light),ending:train?.ending||null};
}
export function advance(run,id,result){
  if(chapters[run.step]?.[0]!==id)return false;
  if(id==='rescue'){
    if(!['dock','light'].includes(result))return false;
    run.light=result;
  }
  if(id==='calais'){
    if(!Object.hasOwn(endings,result))return false;
    run.ending=result;
  }
  run.step++;
  return true;
}
export const journey=typeof window==='undefined'?{step:0,light:null,ending:null}:readCampaign();
export function checkpoint(id,result){
  // A deliberate replay can replace either shared world outcome. Other
  // completed chapters retain their position in the journal.
  if(id==='restartCalais'&&journey.step===5){
    journey.step=4;journey.ending=null;
  }else if(id==='calais'&&journey.step===5&&Object.hasOwn(endings,result))journey.ending=result;
  else if(id==='rescue'&&journey.step>2&&['dock','light'].includes(result))journey.light=result;
  else if(!advance(journey,id,result))return;
  try{localStorage.setItem(slot,JSON.stringify(journey))}catch{journey.volatile=true}
}
export function delivery(light){
  return light==='dock'?'На стекле фонаря под именем Л. Дюваля процарапано «Ящик 6, Порт-Авал». Мадлен просит отдать письма лично.':
    light==='light'?'По вашему огню прошёл ночной паром. С него сдали на почту Порт-Авала ящик № 6. В графе отправителя стоит «Кале».':chapters[3][3];
}
export function postmark(light){
  return light==='light'?'На дне ящика остался паромный билет. На обороте рукой Люсьена записана песенка машиниста. «Длинный, два коротких, длинный».':
    light==='dock'?'Мадлен обвела на стекле две цифры. «На восемь минут отставали вокзальные часы в Кале. Помню, весь перрон успел проститься дважды».':
    'В описи ящика есть синий чемодан. Багаж ещё хранится в гостинице «Атлас».';
}
export function epilogue(id){
  return ({bridge:'На платформе Кале снова продают билеты. Фернан просит оставить ему место у окна.',
    ferry:'Первая смена идёт на переправу. К вечеру обещали перевезти почту и рояль. Пока спорят, кому сесть за педали.',
    secret:'Кале по-прежнему нет на карте. По закрытой линии проходят семейные письма. Откройте вахту Ла-Манша.'})[id]||'Вахта в Ла-Манше продолжается.';
}
