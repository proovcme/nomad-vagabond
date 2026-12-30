import {waterModes} from './water.js';
import {feeders,feederViews} from './feeders.js';
import {circuits} from './loads.js';
import {connectWind,sourceNames,shoreLights} from './energy.js';
import {modes,drum} from './heating.js';
import {PowerGrid,designs} from '../power.js';
import {substations} from './plants.js';
const button=(k,label,on=false,off=false)=>'<button data-grid="'+k+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+label+'</button>';
const view=(id,title)=>'<button data-view="'+id+'">'+title+' ↗</button>';
function repair(grid,l){
  if(grid.repair===l)return button('mend-'+l.i,'В работе · '+l.broken,true,true);
  const dock=!grid.life.ledger.kits;
  return button((dock?'spare-':'mend-')+l.i,dock?'С мола −1 узел':'Бригада −1 компл.',false,
    !!grid.repair||dock&&!grid.life.renewal.store.parts);
}
function diagram(grid,current){
  const n=grid.byId[current];
  if(grid.consumers)return consumers(grid,n);
  if(grid.readings)return readings(grid,n);
  const legend=grid.lines.map(l=>{
    const {x,y}=l.a,{x:X,y:Y}=l.b;
    const dx=X-x,dy=Y-y,u=l.flow<0?-1:1;
    const tone=l.broken?'broken':l.open?'open':l.flow?'live':'';
    return '<g class="'+tone+'"><path d="M'+x+' '+y+' L'+X+' '+Y+'"/>'+
      (l.flow&&!l.broken?'<path class="current" d="'+(u===1?'M'+x+' '+y+' L'+X+' '+Y:'M'+X+' '+Y+' L'+x+' '+y)+'"/>':'')+
      '<g transform="translate('+(x+dx/2)+' '+(y+dy/2)+')"><rect x="-32" y="-13" width="64" height="26" rx="13"/><text y="5">'+
      (l.broken?'× '+l.broken:l.open?'—':(l.flow?(dy===0?u>0?'→':'←':u>0?'↓':'↑'):'·')+' '+Math.abs(l.flow))+'</text></g></g>';
  }).join('');
  const z=grid.balance;
  return '<div class="watt-head"><b>Объединённая сеть</b>'+button('readings','Генерация и расход')+button('consumers','Потребители')+view('powerDesk','Диспетчерская')+view('quarter','Кварталы')+view('waterworks','Вода')+' <span>Выработка '+z.generated+' кВт　 Запрос '+z.wanted+' кВт　 Без тока '+grid.nodes.filter(n=>!n.online).length+'</span></div>'+
    '<div class="dispatch-totals">ВЭС '+z.wind+' · ТЭЦ '+z.steam+' · дизель '+z.diesel+' · экспресс '+z.mobile+' · Тесла '+z.wireless+' · гроза '+z.pulse+' · разряд (+) / заряд (−) '+z.battery+' · отдано '+z.served+' · резерв '+z.reserve+' · дефицит '+z.deficit+' кВт · ЛЭП 6,3 кВ · потери '+z.lossW.toFixed(1)+' Вт</div>'+
    '<div class="watt-layout"><div><div class="bus"><svg viewBox="0 0 772 384" aria-hidden="true">'+legend+'</svg>'+
    grid.nodes.map(q=>'<button class="bus-node '+(q.online?'':'broken')+'" style="left:'+100*q.x/772+'%;top:'+100*q.y/384+'%" data-grid="pick-'+q.id+'" aria-pressed="'+(q===n)+'">'+
      '<b>'+(q.priority?'◆ ':'')+q.name+'</b><span>'+(!q.online?'БЕЗ ТОКА':q.output+' / '+q.demand+' кВт')+'</span><i style="width:'+Math.round(q.battery/q.limit*100)+'%"></i></button>').join('')+
    '</div><p>Выработка / запрос в кВт. Полоска показывает резерв. Выберите район и переключите его линии.</p>'+
    '<div class="switches">'+button('auto','Автозапуск',grid.auto)+button('start',grid.diesel?'Дизель · '+grid.diesel+' с':'Дизель −1 бочка',!!grid.diesel,!!grid.diesel)+
    button('reset','Штатная схема')+button('drill',grid.blackout?'Устойчивость '+grid.stable+' / 20 с':'Авария · лёд',!!grid.blackout,!!grid.blackout)+'</div></div>'+
    '<div class="bus-info"><h3>'+n.name+'</h3><p>'+n.work+'</p><p>Ветер '+n.wind.toFixed(1)+' м/с · резерв '+Math.round(n.battery/n.limit*100)+' % · '+(n.charge>0?'+':'')+n.charge+' кВт</p>'+
    '<p>Свет '+n.lighting+' кВт · вся сеть '+z.lights+' кВт · снято '+z.shed+' кВт'+(n.masked?' · затемнение':'')+'</p>'+
    '<div class="switches">'+button('night','Пробная ночь',grid.nightTest)+button('cogen','Ночные ТЭЦ',grid.cogen&&grid.auto,!grid.auto)+button('shed','Сброс нагрузки',grid.shed)+
    button('home-'+n.id,'Дома',n.lights.home)+button('street-'+n.id,'Улицы',n.lights.street)+button('shop-'+n.id,'Цеха',n.lights.shop)+button('shade-'+n.id,'Затемнить',n.shade)+'</div>'+
    '<div class="switches">'+button('priority-'+n.id,'Приоритет',n.priority)+button('isolate-'+n.id,n.off?'Дать ток':'Снять нагрузку',n.off)+'</div>'+
    '<p>Жильё '+n.heat.home.toFixed(1)+' °C · цех '+n.heat.shop.toFixed(1)+' °C</p><h4>Линии · ток / предел</h4>'+n.links.map(l=>{
      const dest=l.a===n?l.b:l.a;
      return '<div class="line-switch"><span>№ '+(l.i+1)+'　'+dest.name+'</span>'+
        (l.broken?repair(grid,l):
        button('line-'+l.i,(l.open?'Замкнуть':Math.abs(l.flow)+' / '+l.capacity+'　Разомкнуть'),l.open))+'</div>';
    }).join('')+'<p>Дувр · комплектов '+grid.life.ledger.kits+'　 Булонь · бочек '+grid.life.sites.boulogne.fuel+'</p>'+
    '<div class="switches">'+view('tesla','Тесла')+view('lights','Освещение')+view('mirror','Зеркало')+view('power','Стройка')+view('generation','Генераторы')+view('span','ЛЭП')+view('heat','Тепло')+view(n.view,'К месту')+view('meridian','411 кГц')+'</div></div></div>'+
    '<div class="grid-news">'+grid.notice+'</div>';
}
export function switchboard(world,life,views,host,audio){
  const B=BABYLON,V=B.Vector3,at=(root,x,z)=>V.TransformCoordinates(new V(x,0,z),root.computeWorldMatrix(true));
  const {rig,dredger}=world.channel.industry,[a,b]=world.airLine.quays;
  const points={dover:at(a.root,-11,-13),boulogne:at(b.root,-12,14),mine:at(dredger.group,4,0),
    rig:at(rig.group,2,2),yard:at(world.channel.yard.root,-78,-8),rail:at(life.logistics.stations[2].root,-10,-6)};
  const grid=life.grid=new PowerGrid(life,(id,t)=>world.air.sample(points[id],life.origin+t));
  const disconnect=connectWind(world,grid),lights=shoreLights(world,grid);
  const sites=substations(world,grid,points,views,audio);
  const low=feeders(world,grid,sites,views,host);
  let current='yard',selectedSlot='mast',prev='',last=-1;
  const box=host.querySelector('.switchboard'),book=host.querySelector('#obsLedger');
  function open(on){
    const button=host.querySelector('#obsPower');
    button.setAttribute('aria-pressed',String(on));
    button.textContent=on?'Закрыть':'Сеть';
    book.classList.toggle('show-board',on);box.hidden=!on;
    if(on){book.scrollTop=0;box.innerHTML=diagram(grid,current)}
  }
  function command(k){
    if(k.startsWith('water-')){
      const n=grid.byId[current];
      n.water.command(k.slice(6),grid,n);
      grid.solve(life.now,false);
    }
    else if(k.startsWith('local-'))low.command(k);
    else if(k==='readings'||k==='consumers'||k==='scheme'){
      grid.readings=k==='readings';grid.consumers=k==='consumers';book.scrollTop=0;
    }
    else if(k.startsWith('pick-')){current=k.slice(5);sites.pointTo(current)}
    else if(k==='district'){
      current=grid.nodes[(grid.nodes.indexOf(grid.byId[current])+1)%grid.nodes.length].id;
      sites.pointTo(current);
    }
    else if(k==='nextLine'){
      const l=grid.lines[(sites.span+1)%grid.lines.length];
      current=l.a.id;sites.pointTo(current);sites.pickLine(l.i);
    }
    else if(k==='across'){
      const l=grid.lines[sites.span];
      current=l.a.id===current?l.b.id:l.a.id;sites.pointTo(current);sites.pickLine(l.i);
    }
    else if(k.startsWith('plan-'))selectedSlot=k.slice(5);
    else if(k==='storm'){
      world.air.bringFront(points[current],world.simTime);world.weather.strokeOrigin=world.simTime;
    }else grid.command(k);
    grid.office?.tick(false,true);
    if(!box.hidden)box.innerHTML=diagram(grid,current);
    prev='';
  }
  function panel(id,watch){
    if(feederViews.includes(id))return low.panel(id,watch);
    const n=grid.byId[current],j=n.job,s=life.renewal.store,type=selectedSlot,d=designs[type];
    if(['waterworks','waterCut','waterIntake','waterDesk'].includes(id)){
      const w=n.water,live=grid.power(n.id,'city','pump/'+n.id);
      const controls=button('district','Район')+button('water-mode','Насос · '+waterModes[w.mode],!!w.mode)+
        button('water-valve',w.main?'Перекрыть':'Открыть воду',!w.main)+
        button('water-burst',w.burst?'Заменить трубу':'Прорыв',w.burst,w.main&&w.burst)+
        button('storm','Дождь')+button('pumpBox','Щиток')+
        view('waterworks','Водокачка')+view('waterCut','Разрез')+view('waterIntake','Водосбор')+view('waterDesk','За пульт')+
        view('heat','Котельная')+view('powerDesk','Диспетчерская');
      if(prev!==controls||!watch.querySelector('[data-grid]'))watch.innerHTML=prev=controls;
      const state=w.burst?(w.main?'прорыв · перекройте воду':'замените трубу'):!w.main?'задвижка закрыта':
        !live?'насос без тока':w.starved?'нет напора':w.mode===2?'насос остановлен':w.demand?'насос в работе':!w.raw?'отстойник пуст':'самотёк';
      const supply=id==='waterIntake'?'Кровли '+Math.round(w.area)+' м² · внизу '+Math.round(w.sump)+' л · подъём '+(live&&w.mode!==2?w.lift/2:0).toFixed(1)+' л/мин':'Бак '+Math.round(w.tower)+' / 8000 л · '+w.bar.toFixed(2)+' бар · насос '+(live&&w.mode!==2?w.flow/2:0).toFixed(1)+' л/мин';
      const source='Осадки '+w.rate.toFixed(1)+' мм/ч · отстойник '+(w.raw/1000).toFixed(1)+' / 24 м³';
      const note=w.leak?'утечка '+w.leak/2+' л/мин':w.spill?'перелив '+Math.ceil(w.spill/2)+' л/мин':
        w.flush&&w.rate?'первый смыв':id==='waterDesk'?'подпитка котла '+Math.round(w.boiler)+' л':
        'сбор '+((w.rain+w.fog)/2).toFixed(1)+' л/мин';
      return [n.name+' · '+state,supply,source+' · '+note];
    }
    if(['heat','heatCut','stoker','heatMain'].includes(id)){
      const h=n.heat,k=n.id;
      const controls=button('board','Сеть')+button('district','Другой район')+view('heat','Котельная')+view('heatCut','Разрез')+
        view('stoker','К щиту')+view('heatMain','Теплотрасса')+view('generation','ВЭС')+
        button('pump-'+k,h.pump?'Стоп насос':'Пуск насоса',h.pump)+button('boiler-'+k,h.boiler?'Погасить':'Растопить',h.boiler)+
        button('electric-'+k,'ТЭН 12 кВт',h.electric)+button('heatmode-'+k,modes[h.mode],h.mode!==0)+
        button('oil-'+k,h.eta?'В пути '+h.eta+' с':'Мазут −1',false,!!h.eta||h.fuel>drum||life.sites.rig.fuel<=1)+
        button('autoheat-'+k,'Автозавоз',h.auto)+button('frost',grid.frost?'Снять мороз':'Мороз',grid.frost)+
        button('water-feed',n.water.feed?'Закрыть подпитку':'Подпитать',!n.water.feed)+view('waterworks','Водокачка');
      if(prev!==controls||!watch.querySelector('[data-grid]'))watch.innerHTML=prev=controls;
      const action=n.water.boiler<80?'Котёл без воды':!grid.power(n.id,'city','boiler/'+n.id)?'Без тока':!h.pump?'Нет циркуляции':h.cold?'Цех ждёт 14 °C':h.shelter?'Пункт обогрева':h.running?'Циркуляция':'Пуск';
      const fuel=' · мазут '+(h.fuel/drum).toFixed(2)+' б.';
      return [n.name+' · '+action,'За бортом '+Math.round(h.outside)+'° · жильё '+h.home.toFixed(1)+'° · цех '+h.shop.toFixed(1)+'°'+fuel,
        'Подача '+Math.round(h.supply)+'° · обратка '+Math.round(h.back)+'° · тепло '+h.delivered.toFixed(1)+' кВт'+(h.salvage?' · от дизеля '+Math.round(h.salvage)+' кВт':'')];
    }
    const jump=view('heat','Тепло')+view('generation','ВЭС')+view('generatorCut','Генератор')+view('generatorDesk','Машинист')+
      view('pylon','Опора')+view('span','ЛЭП')+view('cradle','Люлька');
    const wire=['span','cradle','pylon'].includes(id);
    if(wire||['generation','generatorCut','generatorDesk'].includes(id)){
      const l=grid.lines[sites.span],other=l.a===n?l.b:l.a;
      const live=l.a===n?l.flow:-l.flow;
      const reserve=n.id==='boulogne';
      const controls=button('board','Сеть')+jump+view('power','Стройка')+(wire?
        button('nextLine','Следующая ЛЭП')+button('across',other.name)+
        (l.broken?repair(grid,l):
        button('line-'+l.i,l.open?'Замкнуть':'Разомкнуть',l.open))+button('drill','Обледенение',false,!!grid.blackout):
        button('district','Другой район')+button('rotor-'+n.id,n.brake?'Снять тормоз':'Тормоз',n.brake)+
        (reserve?button('start',grid.diesel?'Дизель · '+grid.diesel+' с':'Дизель −1 бочка',!!grid.diesel,!!grid.diesel):button('pick-boulogne','Дизель Булони')));
      if(prev!==controls||!watch.querySelector('[data-grid]'))watch.innerHTML=prev=controls;
      if(wire)return ['ЛЭП № '+(l.i+1)+' · '+n.name+' — '+other.name,
        l.broken?'Обрыв · до восстановления '+Math.ceil(l.broken/(l===grid.repair?8:1))+' с':l.open?'Разъединители открыты':live?('Передача · '+(live>0?n.name+' → '+other.name:other.name+' → '+n.name)):'Под напряжением · перетока нет',
        Math.abs(live)+' / '+l.capacity+' кВт · '+(l.length/1000).toFixed(2)+' км · '+l.current.toFixed(2)+' А · ΔU '+l.drop.toFixed(1)+' В · '+l.watts.toFixed(1)+' Вт · нагрев '+Math.round(l.heat*100/11)+' %'];
      return [n.name+' · машинный зал','Ветер '+n.wind.toFixed(1)+' м/с · ВЭС '+n.rotorPower+' кВт'+(reserve?' · дизель '+(grid.generate?49:0)+' кВт · бочек '+life.sites.boulogne.fuel:''),
        'Нагрузка '+n.demand+' кВт · выработка '+n.output+' кВт · резерв '+Math.round(n.battery/n.limit*100)+' %'+(n.brake?' · вал остановлен':'')];
    }
    const over=n.induction,armed=n.armed,sec=j&&designs[j.type].time;
    const stage=j&&(j.remove?(j.age<sec?'Разборка':'Возврат'):j.age<j.transit?'Доставка':(['Опора','Каркас','Монтаж'][Math.floor((j.age-j.transit)*3/sec)]||'Приёмка'));
    const title=n.name+' · '+(n.online?'под током':'без тока');
    const status=j?(j.paused?'Пауза':j.wait?'Шквал · ждём окна':stage)+' · '+designs[j.type].name+' · ещё '+(j.transit+sec-j.age)+' с':
      type==='mast'&&n.plant.mast?(n.lock?'Защита · '+n.lock+' с':n.store?'В сеть до 48 кВт · остаток '+Math.ceil(n.store/48)+' с':armed?
      'Заряд '+over+' % · разрядите при 50–100 %':n.storm>.56?'Фронт над мачтой · замкните контур':'Ждите грозы или подведите фронт'):
      n.plant[type]?d.name+' · '+d.info:d.name+' · нужно '+d.steel+' проката и '+d.parts+' узел · '+(d.time+n.trip)+' с';
    const note='На молу · прокат '+s.steel+' / узлы '+s.parts+'　 Ветер '+n.wind.toFixed(1)+' м/с · '+n.output+' кВт · запас '+Math.round(n.battery/n.limit*100)+' %';
    const controls=button('board','Сеть')+
      Object.keys(designs).map(k=>button('plan-'+k,designs[k].name+(n.plant[k]?' ✓':''),type===k)).join('')+
      (j?button('pause-'+n.id,j.paused?'Продолжить':'Стоп')+view('worksFlight','Буксир'):
      !n.plant[type]?button(type+'-'+n.id,'Строить',true,s.steel<d.steel||s.parts<d.parts):
      (type==='mast'?button('storm','Гроза')+button('arm-'+n.id,armed?'Снять':'Поднять',armed,!!(n.lock||n.store))+button('release-'+n.id,'Разряд',over>=50,over<50):'')+
      button('remove-'+n.id+'-'+type,'Разобрать',false,type==='mast'&&!!(armed||n.lock||n.store)))+
      view('currents','Токи')+view('power','Снаружи')+view('plantCut','Разрез')+view('controlRoom','За щит')+view('heat','Тепло')+view('generation','Генераторы')+view('span','ЛЭП');
    if(prev!==controls||!watch.querySelector('[data-grid]')){watch.innerHTML=controls;prev=controls}
    return [title,status,note];
  }
  return {wires:sites.wires.lines,grid,low,open,command,panel,get current(){return current},has:id=>sites.keys.includes(id)||feederViews.includes(id),
    update(dt,id){
      if(!box.hidden&&last!==life.now&&!box.matches(':active')){last=life.now;box.innerHTML=diagram(grid,current)}
      low.update(id);lights.update();sites.update(dt,world.simTime-life.origin,id,current);
    },dispose(){low.dispose();disconnect();lights.dispose();sites.dispose();delete life.grid}};
}

function readings(grid,n){
  const z=grid.balance,m=grid.meter;
  const row=(name,total,here,energy)=>'<tr><th>'+name+'</th><td>'+total+'</td><td>'+here+'</td><td>'+energy.toFixed(1)+'</td></tr>';
  const all=Object.entries(sourceNames).map(([k,name])=>row(name,z.sources[k],n.sources[k],n.energy[k]||0)).join('');
  const mode=['По графику','Отбор пара','Отключена'][n.steamMode||0];
  const farms=(grid.machines||[]).map((w,i)=>w.id!==n.id?'':'<div class="line-switch"><span>'+w.name+' · '+
    w.speed.toFixed(1)+' м/с · '+Math.round(w.rpm)+' об/мин · '+w.kw.toFixed(1)+' кВт</span>'+
    button('machine-'+i,w.storm?'Шторм':w.brake?'Отпустить':'Тормоз',w.brake)+'</div>').join('');
  return '<div class="watt-head"><b>Генерация · '+n.name+'</b>'+button('consumers','Потребители')+button('scheme','К схеме сети')+'</div>'+
    '<div class="switches">'+grid.nodes.map(q=>button('pick-'+q.id,q.name,q===n)).join('')+'</div>'+
    '<div class="watt-layout"><div><table class="source-ledger"><thead><tr><th>Источник</th><th>Сеть · кВт</th><th>Район · кВт</th><th>Здесь · кВт·ч</th></tr></thead><tbody>'+
    all+row('Всего',z.generated,n.output,Object.values(n.energy).reduce((a,b)=>a+b,0))+'</tbody></table>'+
    '<p>По сети · потребители '+z.served+' кВт · батареи '+(z.battery>=0?'отдали ':'приняли ')+Math.abs(z.battery)+' кВт · свободно '+z.reserve+' кВт · дефицит '+z.deficit+' кВт</p>'+
    '<p>ЛЭП 6,3 кВ · потери '+z.lossW.toFixed(1)+' Вт · за вахту '+grid.lines.reduce((a,l)=>a+l.kwh,0).toFixed(3)+' кВт·ч</p><p>За вахту · выработка '+m.generated.toFixed(1)+' · потребление '+m.served.toFixed(1)+' · невостребовано '+m.spilled.toFixed(1)+' · недоотпуск '+m.unserved.toFixed(1)+' кВт·ч</p>'+
    '<div class="switches">'+view('windfleet','Ветряки')+view('honnef','Хоннеф · 270 м')+view('substation','Тяговая подстанция')+view('electric','Электричка')+view('oiltrain','Цистерны')+'</div></div>'+
    '<div class="bus-info"><h3>'+n.name+'</h3><p>Запрос '+n.demand+' кВт · из них тяговый преобразователь '+n.traction+' · насосы налива '+n.pumping+
    ' · освещение '+n.lighting+' · тепло '+(n.breakers.city&&!n.off?n.heat.draw:0)+' кВт</p>'+
    '<p>Мазут '+Math.round(n.heat.fuel/drum*100)+'% · котёл '+Math.round(n.heat.water)+' °C · батарея '+Math.round(n.battery/n.limit*100)+'%</p>'+
    '<div class="switches">'+button('steam-'+n.id,'ТЭЦ · '+mode,n.steamMode===1)+button('rotor-'+n.id,n.brake?'Пустить ВЭС':'Остановить ВЭС',n.brake)+
    button('start',grid.diesel?'Дизель · '+grid.diesel+' с':'Дизель −1 бочка',!!grid.diesel,!!grid.diesel)+view('generation','Машинный зал')+'</div>'+
    '<h4>Дополнительные установки</h4>'+(farms||'Районная ВЭС без выносных машин')+'</div></div>';
}

function consumers(grid,n){
  const z=grid.balance;
  const row=(name,total,here)=>'<tr><th>'+name+'</th><td>'+total+'</td><td>'+here+'</td></tr>';
  const all=Object.entries(circuits).map(([k,name])=>row(name,grid.nodes.reduce((v,q)=>v+q.totals[k],0),n.totals[k])).join('');
  const keys=Object.entries(circuits).map(([k,name])=>button('feed-'+n.id+'-'+k,name+' · '+(n.breakers[k]?'вкл':'выкл'),n.breakers[k])).join('');
  return '<div class="watt-head"><b>Потребители · '+n.name+'</b>'+button('readings','Генерация и расход')+button('scheme','К схеме сети')+'</div>'+
    '<div class="switches">'+grid.nodes.map(q=>button('pick-'+q.id,q.name,q===n)).join('')+'</div>'+
    '<div class="watt-layout"><div><table class="source-ledger"><thead><tr><th>Запрос</th><th>Сеть · кВт</th><th>Здесь · кВт</th></tr></thead><tbody>'+
    all+row('Потери · списание',grid.nodes.reduce((v,q)=>v+q.lineLoss,0),n.lineLoss)+row('Освещение',z.lights+z.shed,n.lighting+n.shed)+row('Всего',z.wanted,n.demand)+'</tbody></table>'+
    '<p>Подано '+(n.received+Math.max(0,-n.charge))+' из '+n.demand+' кВт · '+(n.off?'нагрузка снята':!n.online?'остановка приводов':'шины под током')+'</p>'+
    '<h4>Дувр · передатчик Actadis</h4><p>Команда уличным фонарям идёт по замкнутым ЛЭП. Автоматика ПВО имеет приоритет.</p>'+
    '<div class="switches">'+button('night','Пробная ночь',grid.nightTest)+button('actadis-off','Погасить улицы')+button('actadis-on','Зажечь улицы')+'</div>'+
    '<p>'+(grid.signal||'Сигнал ещё не подавали')+'</p></div>'+
    '<div class="bus-info"><h3>Отходящие линии</h3><div class="switches">'+keys+'</div>'+
    n.loads.map(l=>'<div class="line-switch"><span>'+l.name+'</span><b>'+(l.demand?l.demand+' кВт':'откл.')+'</b></div>').join('')+
    '<p>Свет · '+n.lighting+' кВт · '+(n.masked?'маскировка':!grid.night?'день':n.lit.street?'фонари горят':'улицы темны')+'</p>'+
    '<div class="switches">'+view(n.view,'К месту')+view('quarter','Вводы и щитки')+view('lights','Освещение')+view('heat','Теплосеть')+view('electric','Тяга')+'</div></div></div>';
}
