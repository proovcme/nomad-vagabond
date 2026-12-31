import {cargo,ships,lights,story,letters} from './log.js';
export const clamp=x=>Math.min(1,Math.max(0,x));
export function passage(m,t){return m.run==null?0:clamp((t-m.run)/8)}
export function joint(m,t){
 const load=cargo[m.cars]?.[1]||0;
 const shift=m.cars===2&&!m.seated?2:0;
 const error=load+shift-4*m.trim;
 const u=passage(m,t);
 const gap=10+4*Math.sin(t*.38);
 // The pinned compensator carries the changing load across the joint.
 return {error,gap:m.run!=null||m.cars===3?10:gap,
  height:m.run!=null?-.13*Math.sin(Math.PI*u):m.cars===3?0:error*.145};
}
export const rain=(i,t)=>((i+Math.floor(t/24))%3)===0;
export const phase=(i,t)=>Math.cos(t*Math.PI/36+(i%3)*Math.PI*2/3);
export const distance=(i,t)=>96+64*(.5+.5*phase(i,t));
export function tick(m,t){
 const elapsed=Math.max(0,Math.floor(t)-Math.floor(m.last??t));
 if(m.last==null||Math.floor(m.last)!==Math.floor(t))m.last=t;
 if(m.run!=null&&t>=m.run+8){
  m.cars++;m.trim=0;m.run=null;
  if(m.cars===3)m.cinema=t;
 }
 if(m.pump>0){
  const volume=Math.min(elapsed,m.pump);m.pump-=volume;m.water+=volume;
  if(m.water===24)m.wake=t;
 }
}
export function current(m,t){
 if(m.wake==null)return 0;
 const age=(t-m.wake)%180;
 return Math.min(clamp(age/8),clamp((152-age)/10));
}
function west(m,t){
 const {error,gap}=joint(m,t);
 if(m.cars===3)return ['Линия над перевалом',story(m),[['case','В журнал']]];
 const [name,mass]=cargo[m.cars];
 if(m.run!=null)return ['Захваты замкнуты · '+name,'Компенсаторы держат стык. Вагон на мосту. '+Math.floor(100*passage(m,t))+' %',[]];
 const choices=[['lift','Тяга +4 тс'],['ease','Тяга −4 тс']];
 if(m.cars===2&&!m.seated)choices.push(['seat','Переложить раненых']);
 choices.push(['brake','Отпустить тормоз']);
 const advise=m.cars===2&&!m.seated?'Крен от носилок. Сдвиньте их к проходу.':
  error?'Сведите отметки тягой. Перекос '+(error>0?'+':'')+Math.round(error*14.5)+' см.':
  gap>12?'Ждите сближения до 12 м.':'Стык в допуске. Можно отпустить тормоз.';
 return [name+' · '+mass+' т　/　тяга '+m.trim*4+' тс','Разрыв '+gap.toFixed(1)+' м. '+advise,choices];
}
function radio(m,t){
 if(m.choice)return ['Ночная сторона',story(m),[['case','Запись капитана']]];
 if(m.heard===3)return ['Чей позывной?',story(m)+' Ответ выдаст положение школы.',[['answer','Зажечь палубу'],['silent','Хранить темноту']]];
 if(m.water===24){
  if(current(m,t)<.6)return ['Гидрофон · 318','Лебёдка подняла антенный кабель. Слышно шесть моторов. Ждите огней.',[]];
  return ['Посадочный створ · '+(m.heard+1)+' / 3','Число огней в '+['левом','среднем','правом'][m.heard]+' пролёте башни. Передайте ведущему.',[1,2,3,4,5].map(i=>['tap'+i,i+''])];
 }
 if(m.pump)return ['Вода · '+m.water+' / 24 т','Идёт перекачка с танкера «'+ships[m.valve]+'». Осталось '+m.pump+' т.',[]];
 const soaking=ships.filter((v,i)=>rain(i,t));
 return ['«'+ships[m.valve]+'» · '+m.water+' / 24 т','Под дождём «'+soaking.join('» и «')+'». До смены ветра '+Math.ceil(24-t%24)+' с. Выберите мокрый танкер и пустите лебёдку.',
  [['prev','← Кран'],['next','Кран →'],['open','Принять 12 т']]];
}
export function commands(id,m,t,view){
 const [title,hint,actions]=id==='quinta'?west(m,t):id==='school'?radio(m,t):
  m.cars<3?['Пятый тормоз','Будка заперта снаружи. Переправьте состав с Ла-Кинты.',[['case','К вокзалу']]]:
  m.passed?['Провод «Ориона»',letters.pampa[1],[['case','За дождевым флотом']]]:
  ['Пломба № 318','На подоконнике стоят двенадцать консервных банок с растопленным снегом. Провод заведён под жестяную обшивку.',[['seal','Сорвать пломбу']]];
 return {title,hint:(view.until>t?view.warning+' ':'')+hint,actions};
}
export function use(id,m,t,key,view){
 if(!commands(id,m,t,view).actions.some(a=>a[0]===key)||key==='case')return false;
 view.until=0;
 const warn=text=>{view.until=t+3;view.warning=text};
 if(key==='lift')m.trim=Math.min(3,m.trim+1);
 if(key==='ease')m.trim=Math.max(0,m.trim-1);
 if(key==='seat')m.seated=true;
 if(key==='brake'){
  const j=joint(m,t);
  if(j.error||j.gap>12)warn('Блокировка!');
  else m.run=t;
 }
 if(key==='seal')m.passed=true;
 if(key==='next'||key==='prev')m.valve=(m.valve+(key==='next'?1:5))%6;
 if(key==='open'){
  if(rain(m.valve,t))m.pump=12;
  else warn('Заборник сух.');
 }
 if(key.startsWith('tap')){
  if(+key.at(-1)===lights[m.heard])m.heard++;
  else warn('Из глубины вернулось эхо. Повторите.');
 }
 if(key==='answer'||key==='silent')m.choice=key;
 return true;
}
