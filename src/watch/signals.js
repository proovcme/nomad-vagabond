import {inks} from '../guard/plot.js';
import {circuitFault} from '../rail/circuit.js';
import {portTime} from '../channelLife.js';
import {escortDuty} from '../atlanticLine.js';
import {fortSector} from '../districts/network.js';

export function situation(l,n){
  const net=l.districts,coast=l.raid,m=l.meridian.latest,v=l.atlantic.active,air=l.patrol;
  const radio={key:'wireless',title:'Радиоприёмник',place:'Порт-Авал',view:'meridian',kind:'radio',
    inputs:['198 · новости','261 · джаз','332 · порт','411 · розыск'],output:m.from,cycle:m.text,
    manifest:'Последняя запись · '+portTime(m.time).clock,
    actions:[198,261,332,411].map(k=>['/tune-'+k,k+' кГц']),shipments:[]};
  const calls=n.stops.map((s,i)=>{
    const wire=n.sections.slice(Math.min(i,2),Math.max(i,2)),e=n.extension?.to===i?n.extension:null;
    const fault=wire.find(b=>circuitFault(b)||b.phone);
    return {key:'phone'+i,title:s.name,place:'Абонент 0'+(i+1),view:'signalbox',kind:'phone',
      inputs:['Этрета',wire.map(b=>b.code).join(' — ')||'Местный номер'],output:s.name,
      cycle:e?e.reply:fault?'Цепь занята или повреждена':'Свободно',
      reason:fault?{why:fault.code+' · '+(circuitFault(fault)||'Занято местным разговором'),action:'К линии',link:'#wire'+fault.id}:null,
      actions:[[e?'hang':'plug'+i,e?'Отбой':n.extension?'Переключить вызов':'Вызвать станцию']],
      shipments:wire.map(b=>'#wire'+b.id)};
  });
  const lines=n.sections.map(b=>{
    const f=circuitFault(b),p=b.phone;
    return {key:'wire'+b.id,title:'Провод '+b.code,place:n.stops[b.id].name+' — '+n.stops[b.id+1].name,
      view:'wire-'+b.id,kind:'phone',inputs:['АКБ '+Math.round(b.charge*100)+' %',b.isolated?'Разомкнуто':'Подключено'],
      output:p?p.connected?'Разговор':p.due?'Индуктор':'Трубка снята':f?'Нет связи':'Свободно',
      cycle:'Морзе · '+(b.telegraph+b.letter||b.last||'лента чиста'),
      reason:f?{why:f,link:'/wire-'+b.id,action:'К обходчику'}:null,
      actions:n.trains.flatMap((d,i)=>n.block(d)===b&&d.at&&d.phase!=='arrived'?[['/magneto-'+i,'Телефон № '+d.number+' ↗']]:[]),
      shipments:['#phone'+b.id,'#phone'+(b.id+1)]};
  });
  const defence=net.rows.map(r=>{
    const a=r.raid,i=r.i,forts=l.logistics.forts.filter((f,j)=>fortSector[j]===r.n.id);
    const tracks=r.incoming?.map(g=>g.id+(g.pending?.to.row===r?' · на приём':g.pending?' → '+g.pending.to.row.n.name:' · ведём')).join(' / ');
    const status=r.damage?'Ремонт цеха':!r.connected?'Нет связи':r.alert||tracks?'Тревога':'Вахта';
    const why=!r.live?'Штаб обесточен':r.damage?'Позиция повреждена':!r.online?'Отключена связь':
      !r.ammo&&!r.reloading?'Нет залпов':null;
    return {key:'sector'+i,title:'КП 0'+(i+1)+' · '+r.n.name,place:status,kind:'gun',view:'bastion-'+i,
      inputs:[r.connected?'Связь есть':'Линия молчит',a?.reporter?portTime(a.received).clock+' · '+a.reporter:'Ждут донесений',
        a?.relay?'Сосед · '+a.relay.n.name:'Без поддержки'],
      output:['4 орудия',r.reloading?'Заряжание':'Залпов '+r.ammo+' / 6',r.light?'Есть луч':'Луч погашен','Трос '+Math.round(r.cable)+' м'].join('<br>'),
      manifest:tracks?tracks:!r.alert?'':!a.sent?'Донесение ждёт связи':!r.connected?'Нет новых донесений':r.manualFilter&&!a.verified&&a.filter<1?'Ждут сверки · откройте журнал':a.filter<.5?'Фильтровальная комната':a.filter<1?'Передано группе':'H'+a.number+' · сектор принял · отвернули '+a.turned+' из '+a.count,
      marks:a?.plots,
      cycle:r.last,reason:why?{why,link:!r.live?'@guard/'+r.n.id:'#aa'+i,action:!r.live?'К щитку':'К запасам'}:null,
      actions:[['/sectors-'+i,'За планшет'],['/flak-'+i,'Батарея'],['/gunSeat-'+i,'К прицелу']],
      shipments:['#aa'+i,...forts.map(f=>'#post'+l.logistics.forts.indexOf(f)),...(i===0?['#escort']:[]),'#fleet']};
  });
  defence.unshift({key:'coast',title:'Береговой штаб',place:'Дандженесс',view:'hq',kind:'fort',
    inputs:[!coast.live?'РЛС без тока':coast.active&&coast.tracked?'Засечка есть':'Chain Home',coast.active&&coast.known?'ВНОС донёс':'ВНОС · наблюдение'],
    output:[coast.active&&coast.launch!=null?'Звено в воздухе':'Горючее × '+l.logistics.airfield.fuel,'Бронепоезд · '+coast.rounds+' залп.'].join('<br>'),
    marks:coast.active?coast.plots:null,cycle:coast.note,manifest:coast.active&&coast.alert&&!coast.result?'Тревога · ветка закрыта':'',
    actions:[['/nightCab','За штурвал'],['/chlDesk','Ночная вахта'],['/filterRoom','Фильтр'],['/radar','К индикатору'],['/vnos','К телефону ВНОС'],['/mbv','Бронепоезд']],shipments:['#post2','#air','#sector0']});
  defence.push({key:'fleet',title:'Дозор флота',place:'Авианосец «Чайка»',view:'patrol',kind:'plane',
    inputs:[air.destination,air.pilot,air.phase],output:'«'+v.escort+'»<br>'+escortDuty(v),
    cycle:net.rows.find(r=>r.danger&&r.raid.naval)?.raid.naval||'Вахта флота · слушают эфир',
    actions:[['/carrier','Авианосец'],['/escort','Эсминец']],shipments:net.rows.filter(r=>!r.i||r.n.name===air.destination).map(r=>'#sector'+r.i).concat('#wireless')});
  for(const d of defence)if(d.marks?.length)d.track=d.marks.map(m=>'<span style="color:'+inks[m.age%3]+'">▼ '+portTime(m.t).clock+' · '+Math.round(m.distance)+' м</span>').join('　');
  return {signals:[radio,...calls,...lines],defence};
}
