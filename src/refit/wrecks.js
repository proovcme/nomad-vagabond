import {deck} from '../content/cruiserHull.js';
import {gate} from './passage.js';

// In berth coordinates. The deck outline is shared by the loft and foot survey.
export const wreckId='wrecks';
export const fleet=[
 {x:-9,z:66,l:55,b:10,h:13,skin:'#283e46',stack:1},
 {x:23,z:96,l:72,b:12,h:17,skin:'#185054',stack:2},
 {x:-13,z:128,l:49,b:10,h:12,skin:'#683c30',stack:0}
];
export const bilge=t=>Math.max(.018,1-Math.abs(t)**3.6)**.69;
export const station={stamp:{x:gate+1.9,z:95},signal:{x:gate-1.9,z:128}};
export const lodgings=[];
for(const a of fleet)for(const side of [-1,1]){
 const w=(a.l-18+side*(a.x-gate))*.5;
 for(const dir of [-1,1]){
  const x=gate+side*(6+w),z=a.z+dir*(a.b-4.9);
  lodgings.push({x,z,w:w*2,d:5,levels:a.stack===2?3:side===dir?2:1,side,dir});
 }
}
const y=-73,h=y+deck,x=-873,z=-2640;
function surface(u,v){
 for(const a of fleet){
  const t=(u-a.x)/a.l;
  if(v>135.8&&a.stack===0)continue;
  if(Math.abs(t)<.967&&Math.abs(v-a.z)<a.b*bilge(t)-.44)return h;
 }
 if(Math.abs(u-gate)<1.76&&v>=56&&v<=129)return h;
 return null;
}
function blocked(u,v){
 if(v>130.6&&Math.abs(u-gate)<6.21)return true;
 if(lodgings.some(o=>Math.abs(u-o.x)<o.w/2+.24&&Math.abs(v-o.z)<o.d/2+.26||
  Math.abs(u-gate)>3.82&&Math.abs(u-gate)<6.46&&Math.abs(v-o.z)<2.33))return true;
 if(Object.values(station).some(o=>Math.hypot(u-o.x,v-o.z)<.83))return true;
 return fleet.some(a=>Math.abs(v-a.z)<2.05&&Math.abs(u-a.x)<3);
}
export function wreckPort(){
 return {id:wreckId,name:'Остров погибших кораблей',x,y,z,end:57,face:1,angle:0,
  ox:x,oy:h,oz:z+96,radius:150,depth:74,box:{x:gate-1.85,y:h,z:66},
  surface,blocked,ground:(u,v)=>surface(u-x,v-z)??(Math.abs(u-x)<142&&v-z>51&&v-z<173?h:null)};
}
export function restoreSignal(saved){
 return ['stamp','light','dark'].includes(saved)?saved:'';
}
export const outcome={
 light:'На мачте горит маяк. Почтовый катер запрашивает посадку. Следом верфь требует опись жилых помещений.',
 dark:'В окнах горит свет. Маяк погашен. Почту заберёт «Бродяга». В судовую роль вписаны сорок семей.'
};
export function inquiry(p,b){
 const mailed=p.stamps.has(wreckId),stage=p.signal;
 const site=!mailed?p.berth.box:!stage?station.stamp:station.signal;
 const d=Math.hypot(b.x-site.x,b.z-site.z);
 const a=Math.atan2(site.z-b.z,site.x-b.x)-b.yaw;
 const side=Math.cos(a)>.94?'прямо':Math.cos(a)<-.8?'позади':Math.sin(a)<0?'слева':'справа';
 const label=!mailed?'Почта':!stage?'Клеймо на шпангоуте':'Рубильник маяка';
 const actions=d>3.65?[]:!mailed?[['mail','Вскрыть конверт']]:!stage?[['stamp','Счистить краску']]:
  stage==='stamp'?[['light','Дать координаты почте'],['dark','Сохранить тайну']]:[];
 const title=outcome[stage]?'Корма № 318':label+' · '+Math.round(d)+' м · '+side;
 const hint=outcome[stage]||(!mailed?'За сходнями видна красная почтовая колонка.':!stage?
  '«Капитану. Верните корму „Бродяги“. У нас в ней живут сорок семей». На втором судне сверить клеймо верфи.':
  'Под краской № 318. Как у нас. Только эту корму списали за год до закладки нашей. Если зажечь маяк, вслед за почтой придут разборщики.');
 return {title,hint,actions};
}
