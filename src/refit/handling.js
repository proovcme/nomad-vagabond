import {starboard,stationBit,shafts,davit,gate,racks,clamp} from './passage.js';
import {deck} from '../content/cruiserHull.js';
import {sites} from './work.js';

export const wheel=[-28,-2.4,1,'Ходовой пост'];
export const hoist=[davit,16.3,1,'Таль люльки'];
export const quay=[gate,7,1,'Сходни'];
export const stations={wheel,hoist,quay,right:[starboard,-16.3,1,'Таль правого борта']};
export const stop=id=>stations[id]||sites[id];
export const readyForRig=w=>w.id==='refit'&&w.r.bushed&&!w.r.diesel;
export const installation={
 signatures:['lathe','Посадить патрон на шпиндель'],
 earlycall:['chart','Заменить лампу огня'],
 sunforge:['truss','Вставить слюду в оправу'],
 matches:['hatch','Обжать штуцер'],
 friday:['signal','Закрепить лимб на визире']
};
export function yardTask(p,w){
 if(w.result)return null;
 if(p.phase==='reef'){
  if(!readyForRig(w)||p.fixed===4&&!p.lower&&!p.hoist&&!w.workshop)return null;
  if(p.hoist)return {action:'brake',label:p.paused?'Отдать тормоз':'Тормоз тали',text:p.paused?'Люлька на тормозе.':p.hoist>0?'Спуск. Маховик на стопоре.':'Подъём. Не отпускайте поручень.'};
  if(!p.lower)return {site:'hoist',action:'basket',label:'Встать в люльку',text:w.workshop?'Машины остановлены. Замкните стопор, прежде чем выйти за борт.':'Втулки готовы. На наружном винте трещина у комля. Возьмите страховку у тали на палубе.'};
  if(p.lower===1){
   if(p.shaft||p.right)return p.serviced&stationBit(p)?
    {action:'mend',label:'Поднять люльку',text:'Контрольная риска совпала. Путь до тали свободен.'}:
    p.shaft===0?{action:'service',label:'Поставить замок обоймы',text:'От вибрации вышел шплинт. Смените его и разведите концы.'}:
    p.shaft===1?{action:'service',label:'Сменить маслёнку',text:'Засорён канал смазки. Ключом на 17 выверните старую пресс-маслёнку.'}:
    {action:'service',label:'Обжать хомут',text:'Трубка подачи масла трётся о кожух. Подложите под хомут резину и обожмите.'};

   const work=['Расшплинтовать гайку','Стянуть накладку по меткам','Затянуть болты крест-накрест','Законтрить и проверить баланс','Поднять люльку'];
   const note=['Снимите проволоку и отпустите старый башмак.','Уложите бронзу у корня повреждённой лопасти.','Сводите накладку равномерно, без перекоса.','Последняя операция. Проверните винт ручной трещоткой.','Винт уравновешен. Вернитесь на палубу для пуска.'];
   return {action:'mend',label:work[p.fixed],text:note[p.fixed]};
  }
 }
 if(p.phase==='install'){
  const [site,label]=installation[w.id];
  return {site,label,action:'install',text:p.part+' на борту. Место установки — '+sites[site][3]+'.'};
 }
 if(p.phase==='bridge')return {site:'wheel',action:'helm',label:'Принять штурвал',text:'Отведите «Бродягу» к следующей стоянке. На полётной палубе есть выносной штурвал.'};
 if(p.phase==='flight')return {text:p.notice||p.instruction};
 if(p.phase==='lines')return {text:p.instruction};
 if(p.phase==='search')return {site:'quay',text:p.notice+p.order[2]};
 if(p.phase==='return')return {site:'quay',text:'Верните находку на борт. Пройдите по сходням до палубы.'};
 return null;
}
export function nextDoor(p,b){
 if(b.z<38)return -1;
 return racks.findIndex(([x,z])=>Math.hypot(b.x-x,b.z-z)<2.95);
}
export function ward(p,w,b,k){
 const task=yardTask(p,w);
 if(!task&&!(k==='right'&&readyForRig(w)&&b.near('right')))return false;
 if((k==='bow'||k==='stern')&&task.action==='mend'&&(p.fixed===4||p.right)){
  const n=k==='bow'?1:2;
  if(p.serviced&(1<<(n+(p.right?3:0))))return false;
  p.destination=n;p.hoist=-1;return true;
 }
 if(k==='pilot'&&p.phase==='flight'){p.pilot=!p.pilot;return true}
 if(k==='moor')return p.moor();
 if(k==='take'&&p.phase==='search'){
  const i=nextDoor(p,b);
  if(i!==p.order[3]||!(p.opened&(1<<i)))return false;
  p.part=p.order[1];p.phase='return';p.notice='';b.path=[];return true;
 }
 if(k==='search'&&p.phase==='search'){
  const i=nextDoor(p,b);
  if(i<0||p.opened&(1<<i))return false;
  p.find(i);return true;
 }
 if(k==='right'&&p.phase==='reef'&&readyForRig(w)&&!p.lower&&!p.hoist&&b.near('right')){
  p.right=true;p.shaft=0;p.hoist=1;b.yaw=Math.PI/2;b.pitch=-.21;b.keys.clear();b.path=[];return true;
 }
 if(k!==task?.action||!k||(task.site&&!b.near(task.site)))return false;
 if(k==='service'){p.serviced|=stationBit(p)}
 else if(k==='install'){p.phase='job';p.part=''}
 else if(k==='brake'){p.paused=!p.paused}
 else if(k==='basket'){
  if(w.r.rotors.some(r=>r.rpm>.01)||w.r.diesel)return false;
  p.right=false;p.shaft=0;p.hoist=1;b.yaw=-Math.PI/2;b.pitch=-.21;
 }else if(k==='mend'){
  if(!p.right&&p.fixed<4)p.fixed++;
  else p.hoist=-1;
 }else if(k==='helm'){p.sail();b.yaw=Math.PI;b.pitch=-.155}
 b.keys.clear();b.path=[];return true;
}
export function basketPose(p){
 const start=p.right?starboard:davit;
 const u=p.lower,travel=p.shaft?.58:p.right?.39:.25,slide=clamp(u/travel,0,1);
 const v=slide*slide*(3-2*slide),drop=clamp((u-travel)/(1-travel),0,1);
 return [start+(shafts[p.shaft]-start)*v,deck-22.3*drop*drop*(3-2*drop),(p.right?-1:1)*(14.45+1.62*v)];
}
// A single continuous floor from the deck through the hinged gangway.
// The quayside widens first, then the shed apron. Collision rails on both sides.
export function pierMove(b,dx,dz){
 const x=b.x,z=b.z;
 if(z<=8.05&&Math.abs(x-gate)>1.12)return false;
 if(z<=5.63&&z+dz<=5.63)return false;
 let nz=clamp(z+dz,5.5,83);
 const span=h=>h<27?1.06:h<44?3.34:24.6;
 if(Math.abs(x-gate)>span(nz)&&dz<0)nz=z;
 const width=span(nz);
 const nx=clamp(x+dx,gate-width,gate+width);
 const blocked=(u,v)=>[56,69,80].some(c=>Math.abs(v-c)<1.32&&
  Math.abs(u-gate)>7.51&&Math.abs(u-gate)<(c===80?8.51:10.76))||Math.hypot(u+9,v-73)<5.77||Math.hypot(u-29,v-73)<5||
  Math.hypot(u-10,v-82)<2.78||Math.abs(u-gate)>21.49&&[43.8,53,76].some(c=>Math.abs(v-c)<.73)||
  Math.abs(v-47)<.5&&Math.abs(Math.abs(u-gate-7)-2)<.55||racks.some(([a,c])=>Math.abs(u-a)<1.76&&Math.abs(v-c)<1.14);
 if(!blocked(nx,z))b.x=nx;
 if(!blocked(b.x,nz))b.z=nz;
 b.distance+=Math.hypot(x-b.x,z-b.z);
 return true;
}
