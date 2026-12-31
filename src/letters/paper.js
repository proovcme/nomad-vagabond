import {testimony,cable,transatlantic} from './ocean.js';
import {opening,sites,leads,name,region,log,after,homecoming,reveal,halt} from './case.js';
const ticket='<svg viewBox="0 0 310 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.25">'+
 '<path d="M1 106H309M12 101H298M16 98L60 57H263L290 98M82 102V12M254 102V12M55 32Q165 56 280 32M76 12H88M248 12H260"/>'+
 '<path d="M98 54V92H229V54L216 48H111Z M102 76H225M102 82H225M110 57H216V70H110Z"/>'+
 '<path d="M117 103h96M128 57V70M146 57V70M164 57V70M182 57V70M200 57V70M117 40V48M211 40V48"/>'+
 '<circle cx="119" cy="96" r="6"/><circle cx="207" cy="96" r="6"/><circle cx="82" cy="24" r="6"/><circle cx="254" cy="24" r="6"/></g>'+
 '<text x="164" y="26" text-anchor="middle" fill="currentColor" font-size="18" letter-spacing="3">N° 318</text></svg>';
export function docket(p,button,canCross){
 const d=p.docket;
 const links=leads(d).sort((a,b)=>Number(region(b)===p.sea)-Number(region(a)===p.sea));
 const course=id=>{
  const local=region(id)===p.sea;
  const k=!local&&!canCross?'book':local?'course'+p.ports.findIndex(a=>a.id===id):region(id)==='atlantic'?'west':'cross';
  const label=!local&&!canCross?'К штурвалу · удерживайте G':p.berth?.id===id?'У причала · G':local?'Проложить курс':region(id)==='atlantic'?'Перейти в Атлантику':region(id)==='north'?'Перейти в Северное море':'Перейти в Ла-Манш';
  const detail=cable[id]?cable[id].lead:id===halt?'Пройдите под арками. На дальнем конце платформы стоит телефон.':id==='wrecks'?'У прилавка Розы в лавке кооператива. После закрытия ищите почтовый ящик у кассы.':
   d[sites[id].mark]?'Ответить на нижний огонь.':sites[id].lead;
  return '<div><b>'+name(id)+'</b><p>'+detail+'</p>'+button(p.berth?.id===id?'book':k,label)+'</div>';
 };
 return '<div class="docket"><div class="fold"><div class="airpost">ПОЧТА ВОЗДУШНЫХ ЛИНИЙ　 /　 ЛИЧНО</div>'+
 '<h3>'+(d.home?'Три штемпеля':'До востребования')+'</h3><div class="ink">'+(d.home?after:opening)+'</div><p>'+(d.home?'Радиоперехват　·　Рейс 318':'Роза Руссель　·　Кооператив, корма № 318')+'</p>'+
 ticket+'<div class="imprint">'+(d.home?'ВРУЧЕНО':d.sent?'ПРИНЯТО':'АДРЕС НЕИЗВЕСТЕН')+'</div>'+
 (p.signal==='dark'?'<p>Сорок семей в нашей судовой роли. Координаты кормы остались у капитана.</p>':p.signal==='light'?'<p>Над кормой горит маяк. На мешке стоит штемпель почтового катера.</p>':'')+
 '</div><div class="notes"><b>ВАХТЕННЫЕ ЗАПИСИ</b><p>'+log(d)+'</p>'+links.map(course).join('')+
 (d.home?transatlantic(d,button)+'<div><b>Остров погибших кораблей</b><p>'+homecoming+'</p></div>':'')+
 d.witnesses.map(id=>'<div><b>'+name(id)+' · у стойки</b><p>'+testimony(d,id)+'</p></div>').join('')+
 (d.sent?'<div><b>Вагонная связь · '+(d.sent==='air'?'общий эфир':'восковой валик')+'</b><p>'+reveal+'</p></div>':'')+
 Object.values(sites).filter(s=>d[s.mark]).map(s=>'<div><b>✓ '+s.name+'</b><p>'+s.find+'</p></div>').join('')+
 button('courses','К лоции')+'</div></div>';
}
