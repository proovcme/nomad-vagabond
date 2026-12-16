import {tasks,has} from './case.js';

export const button=(cmd,label,extra='')=>'<button type="button" data-do="'+cmd+'" '+extra+'>'+label+'</button>';
const row=(text)=>'<div class="cl-row">'+text+'</div>';
const labels=['А','Б','В','Г','Д','Е','Ж'];
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const machines={
 route:['Перевод стрелок','Путь контрольной дрезины идёт слева направо. Внизу вход и выход. Крестами отмечены обрывы. Нажмите на стрелку, чтобы поменять ярус.','Проложите путь поверх первого провала. До второго провала вернитесь вниз.','Включите только первую и третью стрелки.'],
 drum:['Испытание лебёдки','Выберите гири на трёх крюках. Момент равен весу, умноженному на номер крюка. Перевес сорвёт испытание.','Сверьте требуемый момент с табличкой Реми. На всех трёх крюках должны быть гири разного веса.','На первый крюк — 1, на второй — 4, на третий — 3.'],
 east:['Пеленг · Слепой путь','Вращайте рамку. На максимуме сигнала слышны два коротких звонка. Зафиксируйте направление.','Смотрите на шкалу силы сигнала и слушайте звонки.','Попробуйте 60°.'],
 west:['Пеленг · Северный огонь','Найдите сильнейший сигнал на частоте 428 кГц. Второй звонок означает точную настройку.','Сила приёма зависит от поворота рамки.','Попробуйте 315°.'],
 fix:['План старой дороги','Отметьте квадрат, в котором пересекутся пеленги. Восток справа. Один шаг по вертикали равен одному по горизонтали.','Из А2 двигайтесь на две клетки вправо и на одну вниз. Из Ж2 — по диагонали влево и вниз.','Оба луча проходят через Д4.'],
 power:['Освещение Кале','Каждая рукоятка меняет состояние своего фонаря и четырёх соседних по сторонам. Зажгите все девять.','Повторное нажатие отменяет предыдущее. Сброс возвращает исходную схему.','После сброса нажмите верхний левый, средний, затем нижний средний.'],
};
export function toggleLights(v,i){
  return v.split('').map((a,j)=>Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1?1-a:a).join('');
}
export const initial={route:'00000',drum:'000',fix:'',east:0,west:0,
 power:[0,4,7].reduce(toggleLights,'111111111')};
export function result(id){return tasks[id]?.[3]||id}
export function ready(s,id){
  const need={locker:['key'],receiver:['case'],east:['tone','array'],west:['tone','array'],motor:['case','roller','drum','plan'],fix:['east','west'],power:['lock'],drum:['plan']};
  return (need[id]||[]).filter(n=>!has(s,n));
}
export function start(id){return initial[id]??'0'.repeat(tasks[id][2].length)}
function path(v){
  let y=1;
  return Array.from(v,n=>y=y^Number(n));
}
export const moment=v=>Array.from(v).reduce((a,d,i)=>a+(i+1)*Number(d),0);
export function signal(id,v){return Math.round(100*Math.pow((1+Math.cos((v-(id==='east'?60:315))*Math.PI/180))/2,6))}
export function solve(id,v){
  if(tasks[id])return v===tasks[id][2];
  if(id==='route'){
    const a=path(v);return !a[1]&&a[3]&&a[4];
  }
  if(id==='drum')return moment(v)===18&&new Set(v).size===3&&!v.includes('0');
  if(id==='fix')return v==='Д4';
  if(id==='power')return v==='111111111';
  return signal(id,v)===100;
}
export function turn(id,v,i,d){
  if(id==='power')return toggleLights(v,i);
  if(id==='fix')return labels[i%7]+(1+Math.floor(i/7));
  if(['east','west'].includes(id))return (v+360+d*15)%360;
  const n=id==='drum'?6:id==='route'||id==='safe'?2:10;
  return v.slice(0,i)+(Number(v[i])+d+n)%n+v.slice(i+1);
}
export function face(id,v){
  const key=(i,d,label)=>button('turn '+i+' '+d,label,'aria-label="'+(d>0?'Вперёд':'Назад')+' · '+(i+1)+'"');
  if(id==='power')return '<div class="cl-matrix">'+repeat(9,i=>key(i,1,v[i]==='1'?'☀':'○'))+'</div>';
  if(id==='fix')return '<div class="cl-grid">'+repeat(35,i=>{
    const loc=labels[i%7]+(1+Math.floor(i/7));
    return button('turn '+i+' 1',loc,'aria-pressed="'+(v===loc)+'" class="'+(['А2','Ж2'].includes(loc)?'source':'')+'"');
  })+'</div>';
  if(id==='route'){
    const lanes=path(v);
    return '<div class="cl-switch"><svg viewBox="0 0 360 96"><path d="M5 22H355 M5 74H355" stroke="#799699" stroke-width="4" stroke-dasharray="4 3"/>'+
      '<polyline points="0,74 '+lanes.map((l,i)=>(i*64+52)+','+(22+l*52)+' '+(i*64+78)+','+(22+l*52)).join(' ')+'" fill="none" stroke="#ffca68" stroke-width="5"/>'+
      '<path stroke="#ff6743" stroke-width="6" d="M116 64l20 20m0-20l-20 20 M244 12l20 20m0-20l-20 20"/><circle cx="7" cy="74" r="7" fill="#ffca68"/></svg>'+
      row(repeat(5,i=>key(i,1,v[i]==='1'?'↕':'→')))+'</div>';
  }
  if(id==='east'||id==='west')return '<div class="cl-bearing"><i style="transform:rotate('+v+'deg)">↑</i></div>'+row(key(0,-1,'− 15°')+'<b>'+v+'°</b>'+key(0,1,'+ 15°'))+'<meter min="0" max="100" value="'+signal(id,v)+'"></meter>';
  if(id==='safe')return row(repeat(4,i=>key(i,1,v[i]==='1'?'━━':'●')));
  return (id==='receiver'?'<meter min="0" max="100" value="'+Math.max(3,100-Math.abs(428-Number(v))*6)+'"></meter>':'')+
    row(repeat(v.length,i=>'<div class="cl-wheel">'+key(i,1,'＋')+'<strong>'+v[i]+'</strong>'+key(i,-1,'−')+'<small>'+(id==='drum'?'× '+(i+1):id==='motor'?i<2?'I':'III':'')+'</small></div>'))+
    (id==='drum'?'<p>Момент справа · '+moment(v)+' &nbsp; / &nbsp; гири 1–5, каждая в одном экземпляре</p>':'');
}
