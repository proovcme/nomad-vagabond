import {unlocked} from '../meridian/log.js';
import {westLog} from './packet.js';
import {labels,marketId,goods,markets,names,eta} from './exchange.js';
import {portTime} from '../channelLife.js';

export const slot='nomad.cruise.v1';
export function readVoyage(){
 try{return JSON.parse(localStorage.getItem(slot))||{}}catch{return {}}
}
export const offshore=()=>['north','atlantic','andes','pacific'].includes(readVoyage().sea);
const region=p=>p.sea==='channel'?'north':'channel';
const name=id=>names[id]||id;
export function cross(p,previous,destination=region(p)){
 const sea=destination;
 const remembered=previous.places?.[sea]||{};
 const target=sea==='andes'?'quinta':sea==='pacific'?'school':sea==='atlantic'?'horta':sea==='north'?'tyne':'Дувр';
 // Navigation is reset at the receiving pilot station. The old save stays
 // intact until the complete record fits in one atomic storage operation.
 const record={...previous,...remembered,sea,target,port:null,stamps:remembered.stamps||[],visited:remembered.visited||[]};
 for(const k of ['x','y','z','yaw'])delete record[k];
 return record;
}
export function lineTitle(p){
 if(p.sea==='andes'||p.sea==='pacific')return labels[p.sea]+'　/　ПРОМЕРЫ АВИАГРУППЫ';
 if(p.sea==='atlantic')return 'АТЛАНТИКА　/　ПОЧТОВАЯ СХЕМА № 38';
 return (p.sea==='north'?'СЕВЕРНОЕ МОРЕ':'ЛА-МАНШ')+'　/　ЛОЦИЯ № '+(p.sea==='north'?'37':'36');
}
export function quotation(p,b,button){
 const x=p.exchange,s=x.state,m=marketId(p.berth?.id),port=markets[m];
 const allowed=p.phase==='flight'||p.berth&&b.near('wheel')&&!b.ashore;
 const hold=s.hold?'№ '+s.hold.id+' · '+goods[s.hold.kind]+' · '+names[s.hold.origin]:'свободен';
 let desk='<b>Фрахт · '+s.cash+' фр.　 Трюм · '+hold+'</b>';
 if(port&&allowed){
  const {sell,buy}=port;
  const amount=x.amount(m,sell);
  desk+=' '+(!s.hold&&amount&&s.cash>=x.quote(m,sell)?button('buy','Купить · '+goods[sell]+' · '+x.quote(m,sell)+' фр.'):
    s.hold?.kind===buy&&s.transfer[m]?' · Дрезина на линии':s.hold?.kind===buy&&x.amount(m,buy)<12?button('sell','Сдать · '+goods[buy]+' · '+x.quote(m,buy)+' фр.'):
    '<span> · '+(s.hold?'Здесь принимают груз «'+goods[buy]+'»':'Нет доступной партии')+'</span>');
 }
 return desk;
}
export function trading(p,b,button){
 const allowed=p.phase==='flight'||p.berth&&b.near('wheel')&&!b.ashore;
 const desk=quotation(p,b,button);
 return '<div class="exchange"><div>'+button('routes','Сводка и конвои')+' '+
 (allowed&&p.docket&&unlocked(p.docket,'atlantic')&&p.sea!=='atlantic'?button('west','Атлантика'):'')+
 (allowed&&p.docket?.meridian?['andes','pacific'].filter(id=>id!==p.sea&&unlocked(p.docket,id)).map(id=>button(id,labels[id])).join(''):'')+
 (allowed?button('cross','Дальний рейс → '+labels[region(p)]):'<span>Для перехода вернитесь к штурвалу</span>')+'</div><div>'+desk+'</div></div>';
}
export function bulletin(p){
 const x=p.exchange,s=x.state,l=x.ledger.life,clock=portTime(s.now);
 const cargo=r=>r.load?.lots?'№ '+r.load.id+' · '+goods[r.load.kind]+' × '+r.load.lots:r.load?'балласт':'погрузка';
 return '<div class="report"><b>РАДИОСВОДКА　 /　 День '+clock.day+' · '+clock.clock+'</b>'+
 '<table><tr><th>Судно</th><th>Линия</th><th>Накладная</th><th>До события</th></tr>'+
 s.routes.map(r=>'<tr><td>'+r.name+'</td><td>'+name(r.from)+' → '+name(r.to)+'</td><td>'+cargo(r)+'</td><td>'+(r.wait?'Ожидает склад':(r.load?'Приход':'Отход')+' · '+eta(r,s.now)+' с')+'</td></tr>').join('')+
 '</table><b>ПОРТЫ ОБМЕНА · партии / цена во франках</b><table><tr><th>Порт</th><th>Продаёт</th><th>Принимает</th></tr>'+
 Object.entries(markets).map(([m,{sell,buy}])=>'<tr><td>'+names[m]+'</td><td>'+goods[sell]+' · '+x.amount(m,sell)+' / '+x.quote(m,sell)+'</td><td>'+goods[buy]+' · '+x.amount(m,buy)+' / '+x.quote(m,buy)+'</td></tr>').join('')+
 '</table><p>У штурвала после швартовки можно купить одну партию и продать в порту назначения. Курс цен зависит от запасов.</p>'+
 westLog(s)+'<b>ЛА-МАНШ</b><p>Смена '+(1+l.sites.dover.shift)+' · выработано в Дувре '+l.sites.dover.output+' · в Булони '+l.sites.boulogne.output+
 ' · ремонт судов '+l.press.repaired+' · руды поднято '+l.press.mined+' · бункеровка '+l.bunker.delivered+' · свежий выпуск газеты № '+l.press.number+
 '</p><p>'+l.history.slice(0,3).map(v=>portTime(v.time).clock+' · '+v.message).join('<br>')+'</p>'+
 '<b>СЕВЕРНОЕ МОРЕ</b><p>Тайн · добыто '+s.mined+' · '+(!s.tyne.spares?'нет запчастей':s.tyne.coal>9?'полон склад':'шахта работает')+
 '　 Доггер · улов '+s.caught+' · '+(!s.dogger.flour?'нет муки':s.dogger.fish>8?'ждут рефрижератор':'идёт лов')+'　 Гельголанд · угля '+s.helgoland.coal+
 '</p><p>'+Object.entries(s.transfer).map(([id,v])=>names[id]+' · дрезина № '+v.id+' · '+(v.unloaded?'обратно к причалу':'до склада '+(15+v.start-s.now)+' с')).join('<br>')+
 '</p><b>ПОРТОВАЯ КНИГА · принято '+s.received+'</b><p>'+s.journal.slice(0,10).join('<br>')+'</p></div>';
}
export function crossingForm(p,button,to=region(p)){
 return '<div class="report"><h3>'+labels[p.sea]+' → '+labels[to]+'</h3><p>Лоцман проводит крейсер через облачный фронт. До приёмного створа один портовый час. Смена карт потребует загрузки. Линии снабжения продолжат работу.</p>'+
 '<p>По прибытии · '+(to==='andes'?names.quinta:to==='pacific'?names.school:to==='atlantic'?'Орта':to==='channel'?'Дувр':'Тайн')+'　 /　'+(p.exchange.state.hold?'Груз под пломбой № '+p.exchange.state.hold.id:'Без груза')+'</p>'+
 button('sail','Подтвердить переход')+' '+button('courses','Остаться')+'</div>';
}
