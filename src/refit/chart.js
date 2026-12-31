import {journal,charts} from '../meridian/log.js';
import {docket} from '../letters/paper.js';
import {position} from '../seas/convoys.js';
import {trading,bulletin,lineTitle,crossingForm} from '../seas/passage.js';
import {outcome} from './wrecks.js';
import {letter} from './logbook.js';
export const button=(k,title)=>'<button data-refit="'+k+'">'+title+'</button>';
 const x=a=>Math.round(45+(a.x+950)*.164);
 const z=a=>Math.round(30+(a.z+4160)*.112);
export function fleetMarks(p){
 return p.exchange.state.routes.map(r=>{
  const q=position(r,p.sea,p.harbourPoints,p.exchange.state.now);
  if(!q)return '';
  return '<g transform="translate('+x(q)+' '+z(q)+')" pointer-events="none"><path fill="#9c341e" stroke="#fff1cd" d="M-5 0L0 -5L5 0L0 5Z"/><text y="-9" style="fill:#752b1b">'+r.name+'</text></g>';
 }).join('');
}
export function chart(el,p,shake,b,mode='courses'){
 const placed=[];
 function marker(a,i){
  const u=x(a),v=z(a);
  let dx=0,dy=0;
  for(let n=1;n<80&&(v+dy>536||placed.some(q=>(q.x-u-dx)**2+(q.y-v-dy)**2<24**2));n++){
   dx=Math.round(7*Math.sqrt(n)*Math.cos(n*2.4));
   dy=Math.round(7*Math.sqrt(n)*Math.sin(n*2.4));
  }
  placed.push({x:u+dx,y:v+dy});
  return '<path d="M'+u+' '+v+'l'+dx+' '+dy+'" stroke="#214150"/><g data-refit="course'+i+'" transform="translate('+(u+dx)+' '+(v+dy)+')" class="'+(a===p.to?'destination':'')+'"><circle r="10"/><text y="4">'+(i+1)+'</text></g>';
 }
 const points=p.ports.map(marker).join('');
 const head='<header><b>'+lineTitle(p)+'</b>'+button('book','Закрыть ×')+'</header>';
 if(mode==='wake'){el.innerHTML=head+journal(p,button,p.phase==='flight'||p.berth&&b.near('wheel')&&!b.ashore);return}
 if(charts[mode]){el.innerHTML=head+crossingForm(p,button,mode);return}
 if(mode==='case'){el.innerHTML=head+docket(p,button,p.phase==='flight'||p.berth&&b.near('wheel')&&!b.ashore);return}
 if(mode==='west'){el.innerHTML=head+crossingForm(p,button,'atlantic');return}
 if(mode==='cross'){el.innerHTML=head+crossingForm(p,button);return}
 const desk=trading(p,b,button).replace('<div>', '<div>'+button('wake','Кильватер')+' '+button('case','✉ До востребования')+' ');
 if(mode==='routes'){
  el.innerHTML=head+desk.replace(button('routes','Сводка и конвои'),button('courses','К стоянкам'))+bulletin(p);return;
 }
 el.innerHTML=head+desk+
 '<div class="paper"><svg viewBox="0 0 470 552" aria-label="Схема якорных стоянок">'+
 '<defs><pattern id="grid" width="47" height="46" patternUnits="userSpaceOnUse"><path d="M47 0H0V46" fill="none" stroke="#7f836a" stroke-width=".75"/></pattern></defs>'+
 '<rect x="1" y="1" width="468" height="550" fill="url(#grid)" stroke="currentColor"/>'+
 '<text x="16" y="27" font-size="12">СХЕМА СТОЯНОК</text>'+
 '<path d="M'+x(p)+' '+z(p)+'L'+x(p.to)+' '+z(p.to)+'" stroke="#ab461f" stroke-width="2" stroke-dasharray="6 5"/>'+points+'<g class="sea-marks">'+fleetMarks(p)+'</g>'+
 '<path transform="translate('+x(p)+' '+z(p)+') rotate('+p.yaw*57.296+')" d="M-14 0L9 -6L5 0L9 6Z" fill="#ba391f" stroke="#fff4cc" pointer-events="none"/></svg>'+
 '<div><b>Бортовая почта　'+p.stamps.size+' / '+p.ports.length+'</b><ol>'+
 p.ports.map((a,i)=>'<li>'+button('course'+i,(a===p.to?'▸ ':'')+a.name+(p.stamps.has(a.id)?' ✉':p.visited.has(a.id)?' ✓':'')+' · '+Math.round(Math.hypot(a.x-p.x,a.z-p.z))+' м')+'</li>').join('')+
 '</ol>'+button('shake','Вибрация · '+(shake?'вкл':'выкл'))+'<p>Выберите стоянку. Лоцман доведёт до створа по команде. Ручной ход сразу отменяет проводку. Отдайте концы у штурвала. На берегу ищите красную почтовую колонку.</p></div></div>'+
 (outcome[p.signal]?'<p><b>Корма № 318</b><br>'+outcome[p.signal]+'</p>':'')+
 [...p.stamps].map(id=>'<p><b>'+p.ports.find(v=>v.id===id).name+' · '+letter(id)[0]+'</b><br>'+letter(id)[1]+'</p>').join('');
}
