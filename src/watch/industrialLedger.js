import {situation} from './signals.js';
// A read-only view of the same bins and vehicles that the simulation debits.
// A lot is a game accounting unit. Never add in-transit cargo to a store.
import {tenderPosition,settlements,commodities,portTime} from '../channelLife.js';
import {crossing} from '../avalLine.js';
import {loads} from '../rail/goods.js';
import {works,needs,material} from '../districts/network.js';
import {cargo as contents} from '../rail/logistics.js';
import {smooth} from '../rail/dispatch.js';
import {convoyPhase,escortDuty} from '../atlanticLine.js';
import {portRegister} from './portRegister.js';
import {span} from '../flight17/sandLine.js';

const cargo=(...lines)=>lines.filter(Boolean).join(' · ')||'Порожняком';
const item=(name,n)=>n?name+' × '+n:'';
const pct=x=>Math.round(x*100)+' %';
const ship=(key,title,start,end,manifest,status,position,view,plant,kind='ship')=>
  ({key,title,start,end,manifest,status,position,view,plant,kind});
function trains(north){
  return north.freights.map(g=>{
    const route=north.stops,from=g.here,to=g.target||route[g.index?g.index-1:g.index+1];
    const wagons=g.train.map(w=>w.qty?'№ '+w.lot+' · вагон '+w.id+' · '+loads[w.kind]+' × '+w.qty+
      ' · '+route[w.from].name+' → '+route[w.to].name:'Вагон '+w.id+' · порожний');
    const onBoard=g.train.filter(w=>w.qty);
    const row=ship('freight'+g.slot,'Товарный № '+g.number,from.name,to.name,
      g.train.length?cargo(...onBoard.map(w=>item(loads[w.kind],w.qty))):'Один локомотив',
      g.status,g.at?0:(g.x-from.x)/(to.x-from.x),'ride-'+g.slot,null,'rail');
    return {...row,wagons,orders:onBoard.map(w=>({id:w.id,lot:w.lot,kind:w.kind,to:w.to}))};
  });
}
function distress(v){
  const j=v.salvage;
  return j?j.status+(j.loaded?' · на лихтере '+j.loaded:'')+(j.saved?' · сдано '+j.saved:'')+(j.lost?' · потеряно '+j.lost:''):'Авария';
}
function transport(l,north){
  const c=l.logistics,p=l.press,f=l.aval,y=l.renewal,v=y.voyage,r=l.rotor,z=l.victuals;
  const rows=l.vessels.map(v=>{
    const {a,b,u,eta}=tenderPosition(v,l.now);
    return ship(v.id,'«'+v.name+'»',settlements[a].name,settlements[b].name,
      v.hold?item(commodities[v.hold.kind],v.hold.lots):'Порожняком',
      v.disabled?distress(v):v.detained&&u===0?'Отход запрещён':v.waiting?'Шквал · выход задержан':(u?'В пути':'У причала')+' · до прибытия '+eta*2+' мин',u,v.id,v.id==='ore'?'mine':'rig');
  });
  const b=l.bunker,out=b.end==='rig';
  rows.push(ship('tanker','Танкер «Мазут»',out?'Стальной остров':'Булонь',out?'Булонь':'Стальной остров',
    'Топливо '+b.lots*20+' м³ · неснижаемый запас 20 м³',b.disabled?distress(b):b.report,b.underway?(l.now-b.departed)/b.crossing:0,'tanker','rig'));
  const d=p.drive,clock=p.trainTime(l.now+l.origin)-l.origin+p.phase,leg=Math.floor(clock/p.half);
  const forward=d?d.sign>0:leg%2===0;
  const progress=d?1-d.remaining/(d.route.to-d.route.from):
    (1-Math.cos(Math.PI*Math.max(0,clock%p.half-5)/(p.half-5)))/2;
  rows.push(ship('picardy','Рудный поезд',forward?'Дьеп':'Булонь',forward?'Булонь':'Дьеп',
    cargo(item('Руда',p.wagon)),p.stopped?'Сигналы погасли · нужна бригада':p.cut?'Задержка у следующей станции':d?.status||(progress?'В пути':'У платформы'),
    progress,'rail','pit','rail'));
  for(const [hold,name,view] of [['cargo','«Ласточка»','feeder'],['shipCargo','Сухогруз','coaster']]){
    const h=l.ledger[hold],a=c.aux[hold],east=h.lots?h.kind==='spares':a.kits?true:a.fuel?false:null;
    rows.push(ship(view,name,east===null?'Дувр / Булонь':east?'Дувр':'Булонь',east===null?'Оборотная линия':east?'Булонь':'Дувр',
      cargo(item(h.kind==='flour'?'Мука':'Запчасти',h.lots),item('Ремкомплекты',a.kits),item('Авиатопливо',a.fuel)),
      hold==='shipCargo'&&l.coaster?.disabled?distress(l.coaster):'По грузовой ведомости · основной и добавочный трюмы',null,view,east===null?null:east?'works':'flour',hold==='cargo'?'plane':'ship'));
  }
  rows.push(ship('reper','«Репер»',v.from?'Булонь':'Порт-Авал',v.from?'Порт-Авал':'Булонь',
    cargo(item('Лес',v.wood),item('Ящики с узлами',v.kits-v.plates),item('Прокат',v.plates),item('Бочки',v.drums)),
    y.disabled?distress(y):y.routeStatus+(v.hold?' · отход задержан':''),v.mode==='berth'?0:v.progress,'supply','steel'));
  const sent=r.phase===8&&r.sent<r.serial;
  rows.push(ship('spindle','«Шпиндель»',sent||r.phase!==8?'Винтовые заводы':'Порт-Авал',sent||r.phase!==8?'Порт-Авал':'Винтовые заводы',
    sent?'Винт № '+r.serial:c.raw?'Лес и втулка':'Порожняком',
    r.phase===8?r.prompt:r.hold?'Отход запрещён':'Ожидает винт № '+r.serial,sent?r.distance:r.phase===8?1-r.distance:0,'factory','rotor'));
  rows.push(ship('ferry','«Чайка»',f.from?'Порт-Авал':'Булонь',f.destination,
    cargo(item('Обшивка',f.hold),y.relief?.metal&&'Металл для мола',y.relief?.fuel&&'Резервная бочка',item('Вино',z.wine.boat),item('Хлеб',z.bread),item('Пиво',z.aboard),item('Тара',z.returns),item('Вода',z.returnWater),
      item('Стекло',f.glassHold),f.reel&&'Кинолента',f.parcel===2&&'Ключ на 17',f.parcel===5&&'Сверток для Леклер'),
    f.report(l.now).split(' · ').slice(1,3).join(' · '),f.sailing?(l.now-f.since)/crossing:0,'ferry','rolling'));
  if(rows.at(-1).manifest==='Порожняком')rows.at(-1).manifest='Без товарного груза';
  const s=c.works.sands.run;
  rows.push(ship('sand','Узкоколейка',s.phase==='back'?'Сент-Клер':'Карьер',s.phase==='back'?'Карьер':'Сент-Клер',
    s.phase==='haul'||s.phase==='tip'&&!s.ready||s.ready&&s.phase==='drop'?'Песок × 2':'Порожняя вагонетка',
    l.grid.power('yard','works','glass')?s.status:'Лебёдка без тока',s.phase==='back'?1-s.distance/span:s.distance/span,'quarry','glass','rail'));
  const t=c.truck;
  rows.push(ship('cart','Стекловоз',t&&!t.loaded?'Ремонтный мол':'Сент-Клер',t&&!t.loaded?'Сент-Клер':'Ремонтный мол',
    t?.loaded?'Остекление × 1':'Порожняком',c.cartStatus,t?(l.now-(t.loaded?t.start:t.arrive))/(t.arrive-t.start):0,'cart','glass','road'));
  rows.push(ship('grain','Зерновая телега',z.trip>25?'Элеватор':'Поле Булони',z.trip>25?'Поле Булони':'Элеватор',
    cargo(item('Зерно',z.trailer)),z.stop?'Подача остановлена':z.trip===25&&z.trailer?'Разгрузка · нужны ток и место':'Рейсы к элеватору',
    z.trip>25?(z.trip-25)/25:z.trip/25,'harvest','flour','road'));
  rows.push(...trains(north));
  function rail(key,g,title,manifest,view){
    const from=g.here,to=g.target||g.stops[g.index?g.index-1:g.index+1];
    rows.push(ship(key,title,from.name,to.name,manifest,g.status,g.at?0:(g.x-from.x)/(to.x-from.x),view,null,'rail'));
  }
  north.trains.forEach((g,i)=>rail('express'+i,g,'Экспресс № '+g.number,cargo(item('Пайки',g.guard.food),
    item('Почта',g.guard.papers),item('Письма',g.guard.letters),item('Пилы',g.guard.parts),g.guard.can&&'Канистра 20 л'), 'rapid-'+i));
  c.routes.forEach((r,i)=>{
    if(['chalkCoastRail','valleyGoodsLine'].includes(r.key))rail(r.key,r.d,r.key==='chalkCoastRail'?'Береговой поезд':'Угольный поезд',contents(r.hold),'train-'+i);
  });
  for(const trip of rows)trip.position=Number.isFinite(trip.position)?Math.min(1,Math.max(0,trip.position)):null;
  return rows;
}

export function industrialLedger(l,north){
  const routes=transport(l,north),plants=[];
  const c=l.logistics,p=l.press,f=l.aval,g=l.glassRun,y=l.renewal,r=l.rotor,z=l.victuals;
  const m=l.ledger,q=c.quay,store=y.store,t=l.now,sites=l.sites;
  const fail=(why,action,link)=>({why,action,link});
  const off=(id,site)=>l.civil?.offline.has(site)?fail('Авария · цех закрыт','Спасатели','/civil'):!l.grid.power(id,'works',site)&&fail('Нет тока','Проверить ввод','@'+site);
  function labour(id){
    const s=sites[id];
    return s.evacuated&&l.now%40<20?fail('Смена в укрытии','Спасатели','/civil'):!l.powered(id)?fail('Нет питания привода','К щитку','@'+({mine:'mineWorks',rig:'oilworks',boulogne:'flour',dover:'workshops'})[id]):
      l.grid.byId[id].heat.cold?fail('Холодный цех · нужно 14 °C','В котельную','!'+id):
      s.stopped?fail('Механик остановил привод','К машине','/'+id):
      s.breakTime?fail('Обеденный перерыв','До конца '+(90-t%90)*2+' мин'):
      !s.fed&&Math.floor(t/45)%2?fail('Неполная смена · нет обеда','К столовой','/harvest'):null;
  }
  function plant(key,title,place,view,inputs,output,cycle,reason,shipments,kind='works'){
    plants.push({key,title,place,view,inputs,output,cycle,reason:reason||null,shipments,kind});
  }
  for(const [id,title,product,k,route] of [['mine','Драга','Руда','ore','ore'],['rig','Нефтепромысел','Топливо','fuel','fuel']]){
    const s=sites[id];
    plant(id,title,settlements[id].name,id,['На смене '+s.onShift,'Место '+l.space(id,k)],product+' × '+s[k],
      'За сутки +'+s.productionToday,l.space(id,k)<=0?fail('Склад заполнен','Проверить вывоз',route):labour(id),
      id==='mine'?['ore']:['fuel','tanker']);
  }
  plant('works','Мастерские','Дувр','dover',['Руда '+sites.dover.ore+' / 1','Мука '+m.portFlour+' / 1'],
    'Узлы '+m.kits+' · запчасти '+m.spares,'Выпусков '+sites.dover.output,labour('dover')||
    (m.kits>=4&&m.spares>=8?fail('Склад заполнен','К отгрузке','feeder'):!m.portFlour?fail('Нет муки для смены','Из Булони','coaster'):
      !sites.dover.ore&&fail('Нет руды','Проверить «Крота»','ore')),['ore','feeder','coaster']);
  plant('flour','Мельница','Булонь','boulogne',['Зерно '+m.grain+' / 2','Запчасти '+m.millParts+' / 1','Топливо '+sites.boulogne.fuel+' / 1'],
    'Мука × '+m.flour,'Пар '+f.steam+' / 48',labour('boulogne')||
    (m.flour>6?fail('Нет места под муку','Отгрузка','feeder'):m.grain<2?fail('Не хватает зерна','К телеге','grain'):
      !m.millParts?fail('Нет запчастей','Мастерские','#works'):!sites.boulogne.fuel&&fail('Нет топлива','К танкеру','tanker')),
    ['grain','fuel','tanker','feeder','coaster']);
  plant('ale','Пивоварня','Булонь','brewery',['Зерно '+m.grain,'Вода '+z.water+' м³','Тара '+z.empty],
    'Бочки × '+z.stock,'Варок '+z.batch,off('boulogne','brewery')||(z.reason&&fail(z.reason,
    z.policy==='bread'?'К мастеру':z.empty<2?'К парому':!z.water?'К подпитке':z.reason.includes('пар')?'К котлу':'К полю',
    z.policy==='bread'?'/brewery':z.empty<2?'ferry':!z.water?'/waterworks':z.reason.includes('пар')?'#flour':'grain')),['grain','ferry']);
  plant('pit','Подъёмник','Дьеп','pit',['Цикл '+p.hoist+' / 54'], 'Руда × '+p.pit,'Поднято '+p.mined,
    off('mine','pit')||(p.pit>=6&&fail('Бункер заполнен','К поезду','picardy')),['picardy','freight0','freight1','freight2']);
  plant('dock','Сухой док','Булонь','boulogne',['Руда '+p.stock+' / 1','Комплекты '+c.dock.kits+' / 1','В очереди '+p.backlog],
    'Сдано судов '+p.repaired,p.backlog?'Очередь на ремонт':'Приём по графику',off('boulogne','dock')||
    (!p.stock?fail('Нет руды из Дьепа','К рудному поезду','picardy'):!c.dock.kits&&fail('Нет ремкомплекта','Проверить Дувр','#works')),
    ['picardy','feeder','coaster',...routes.filter(r=>r.orders?.some(o=>o.kind==='ore')).map(r=>r.key)]);
  const mill=off('boulogne','mill')||labour('boulogne')||(!f.mill&&fail('Механик выключил стан','К стану','/mill'));
  plant('steel','Прокат','Булонь','mill',['Руда '+p.stock+' / 2','Пар '+f.steam+' / 4'], 'Прокат × '+c.plate,'Прокатано '+c.rolled,
    mill||(c.plate>=4?fail('Склад проката полон','К снабженцу','reper'):p.stock<=1?fail('Последняя руда — доку','Из Дьепа','picardy'):
      f.steam<4&&fail('Не хватает пара','К мельнице','#flour')),['picardy','reper']);
  plant('rolling','Правка листа','Булонь','mill',['Судов сдано '+p.repaired,'Нужно '+2*(f.rolled+1),'Пар '+f.steam], 'Пакеты × '+f.stock,
    'Готово '+f.rolled+' из 4',f.rolled===4?null:mill||(p.repaired<2*(f.rolled+1)?fail('Ждут листы из дока','К доку','#dock'):
      !f.steam&&fail('Нет пара','К мельнице','#flour')),['ferry']);
  plant('slip','Стапель № 2','Порт-Авал','slip',['Принято '+f.delivered,'В работе '+(f.delivered-f.installed)],
    'Секций '+f.installed+' из 4',l.victuals.hungry?'Полсмены без пайка':'Клепальная бригада',f.installed===4?null:
    off('yard','yard')||(!f.yard?fail('Компрессор выключен','К стапелю','/slip'):!f.fitting&&fail('Ждут обшивку','К вальцам','#rolling')),['ferry']);
  const charge=g.phase==='idle'||g.phase==='crack';
  plant('glass','Стекольный цех','Сент-Клер','glass',['Песок '+g.sand+' / 4','Топливо в цехе '+g.stock,'На молу '+store.fuel],
    'В очереди '+q.glass,'Сдано '+g.sent+' · бой '+g.scrap,off('yard','glass')||
    (g.phase==='idle'&&!g.sand?fail('Бункер песка пуст','К вагонетке','sand'):charge&&!g.stock&&store.fuel<=1?fail('Последняя бочка в резерве','К «Реперу»','reper'):
    charge?fail(g.phase==='crack'?'Трещина · нужна переплавка':'Ждёт загрузки печи','К печи','/glass'):['hot','ready','rack'].includes(g.phase)&&fail(g.status,'К цеху','/glass')),
    ['sand','reper','cart']);
  const keep=c.policy==='timber'?1:2;
  plant('hubs','Сборка втулок','Порт-Авал','repair',['Узлы '+store.parts,'Резерв '+keep], 'Втулки × '+q.hubs,'Партия · 2 втулки',
    q.hubs>=2?null:y.ship.job?fail('Мол ремонтирует судно','К молу','/repair'):store.parts<=keep&&fail('Узлы оставлены в резерве','Подвоз деталей','reper'),
    ['cart','reper','spindle']);
  plant('wood','Лесопилка','Ла-Аг','railnet',['Пилы '+c.line[0].parts,'В Булони лес '+c.line[4].wood],
    'Лес × '+c.line[0].wood,'Напилено '+c.sawn,c.line[0].wood>4?fail('Нет места под распил','Вывоз леса','freight0'):
    !c.line[0].parts&&fail('Нет сменной пилы','Обратный рейс','freight1'),['freight0','freight1','freight2','reper']);
  plant('rotor','Винтовые заводы','Заводской остров','factory',['Заказ № '+r.serial,'Лес '+r.wood,'Втулки '+r.hubs,'На верфи '+q.props], 'Винтов сдано '+r.sent,
    r.step+' · '+pct(r.progress),r.phase!==8&&off('yard','factory')||
    (c.rotorWaiting?fail(c.rotorWaiting,!q.wood?'Лесопилка':'Сборка втулок',!q.wood?'#wood':'#hubs'):
    !r.running&&![6,8].includes(r.phase)?fail('Остановлен привод','К приводу','/factory'):
    (r.phase===3&&!r.auto||r.phase===7&&r.hold&&r.progress===1)&&fail(r.prompt,'К станку','/factory')),
    ['spindle','reper']);
  for(const s of plants){
    if(s.key==='slip')s.shipments.push('#ferry1');
    if(s.key==='glass')s.shipments.push('#reper0');
    if(s.key==='mine')s.shipments.push('#ore0');
    if(s.key==='rig')s.shipments.push('#tanker0');
  }
  const guard=military(l,north,plant,routes,fail);
  const ports=portRegister(l,routes);
  const a=l.atlantic,u=a.active,back=u.age>=159;
  const title='Конвой № '+u.number;
  const convoy=ship('convoy',title,back?'Дувр':u.from,back?u.from:'Дувр',
    cargo(item(u.goods,u.incoming),item('Запчасти',u.outgoing),u.age>=180&&'Обратная почта'),
    (u.hulls?.some(q=>q.disabled)?distress(u.hulls.find(q=>q.disabled)):convoyPhase(u))+' · «'+u.names.join('» и «')+'»',null,'convoy','works');
  convoy.recipient='wharf';
  routes.push(convoy);
  const close=u.age>=140&&u.age<180,waiting=u.waiting&&a.groups.some(x=>x!==u&&x.age>110&&x.age<204);
  ports.push({key:'wharf',title:'Океанский мол',place:'Дувр',kind:'pier',view:'wharf',cycle:waiting?'Рейд занят предыдущим конвоем':convoyPhase(u),
    inputs:['Апельсины × '+a.store[0],'Треска × '+a.store[1]],output:close?'Два судна у стенки':u.waiting?'Ждут на рейде':u.age>=180&&u.age<204?'Отход':'Свободен',
    manifest:title+' · '+convoy.manifest,shipments:['convoy','#escort']});
  guard.push({key:'escort',place:'Охранение · '+title,title:'Эсминец «'+u.escort+'»',kind:'ship',view:'escort',
    inputs:u.names,output:escortDuty(u),cycle:waiting?'Рейд занят':convoyPhase(u),shipments:['convoy','#wharf']});
  return {plants,routes,guard,ports,...situation(l,north)};
}

// A lorry belongs to its sending shop. It is still loaded if the destination
// loses power at the unloading platform. The previous receipt is not a trip.
function military(l,north,plant,routes,fail){
  const guard=[],net=l.districts,c=l.logistics;
  for(const r of net.rows){
    const {i,n,bins}=r,[name,product,raw]=works[i],key='shop'+i,lorry='lorry'+i;
    const source=['','#mine','#wood','reper','','#rig'][i];
    const missing=needs[i].find(k=>!bins[k]);
    const problem=!r.industrial?fail('Нет тока у станка','Проверить ввод','@press/'+n.id):
      r.rebuild?.works?fail(r.state,'Спасатели','/civil'):r.damage||r.trip?fail(r.damage?'Цех повреждён':'Перегрев привода',bins[3]?'Ремонт':'Найти комплект',bins[3]?'/orders-'+i:'#shop3'):
      r.cold?fail('Цех остыл','К отоплению','!'+n.id):
      !r.power||!r.feed?fail(!r.power?'Привод отключён':'Остановлена подача','К станку','/millCab-'+i):
      r.job?null:r.stock>=4?fail('Готовая продукция заняла склад','Проверить вывоз',lorry):
      !r.canMake?(missing===undefined?fail('Одна партия на складе неприкосновенна','К поставщику',source):
      fail('Не поступили '+works[missing][1],'Где груз','lorry'+missing)):
      !r.autoMill?fail('Ожидает наряд мастера','К станку','/millCab-'+i):null;
    const inputs=material[i]?[raw+' × '+r.source[material[i]],'Резерв 1']:needs[i].map(k=>works[k][1]+' × '+bins[k]);
    if(r.job)inputs.push('Сырьё в станке');
    plant(key,name,n.name,'orders-'+i,inputs,product+' × '+r.stock,(r.job||problem?r.state:r.autoMill&&r.stock>=2?'Запас достаточен':'Готов')+' · выпущено '+r.made,
      problem,[...needs[i].map(k=>'lorry'+k),lorry]);
    const trip=net.trips.find(t=>t.from===r),last=r.lastDelivery;
    const arrived=trip&&trip.left>=trip.time;
    const load=ship(lorry,'«Курьер» № '+(i+1),n.name,trip?trip.to.n.name:'В парке',
      trip?product+' × 1':'Под погрузку · '+product,trip?arrived?'Груз на борту · нет тока на разгрузке':'В пути · '+name:
      (net.dispatch?'Автоподвоз':'Ручная отправка')+' · '+(!r.industrial?'нет тока':r.damage||r.rebuild?.works?'цех повреждён':'на складе '+r.stock)+
      (last?' · сдано в '+portTime(last.time).clock+' · '+net.rows[last.to].n.name:''),
      trip?smooth(Math.min(1,trip.left/trip.time)):null,trip?'delivery-'+i:'orders-'+i,key,'truck');
    load.goods=product;
    if(trip)load.recipient=(i===0?'aa':'shop')+trip.to.i;
    routes.push(load);
    const trouble=r.rebuild?.command?fail('КП разрушен','Спасатели','/civil'):!r.live?fail('Нет тока на посту','Щиток штаба','@guard/'+n.id):r.damage?fail('Пост повреждён','К мастерским','#shop'+i):
      !r.online?fail('Оборвана связь','В штаб','/sectors-'+i):r.reloading?null:
      r.ammo<=3&&!bins[0]?fail('Нужны обоймы','К арсеналу','#shop0'):
      r.ammo<=3&&!r.auto?fail('Ждут команды на заряжание','На батарею','/flak-'+i):null;
    guard.push({key:'aa'+i,title:'Батарея № '+(i+1),place:n.name,view:'sectors-'+i,kind:'gun',
      inputs:['Обоймы × '+bins[0],'Ремкомплекты × '+bins[3],r.connected?'Связь есть':'Связи нет'],
      output:r.reloading?'Заряжание':'Залпов '+r.ammo+' / 6',cycle:r.alert?'Воздушная тревога':r.last,
      reason:trouble,shipments:['#sector'+i,'#shop0','lorry0','lorry3','#shop'+i]});
  }
  const fuel=c.airfield.fuel,held=c.aux.cargo.fuel||c.aux.shipCargo.fuel;
  guard.push({key:'air',title:'Аэродром',place:'Дувр',kind:'plane',view:'hq',
    inputs:['Булонь × '+l.sites.boulogne.fuel,'Резерв 2','В пути '+((c.aux.cargo.fuel||0)+(c.aux.shipCargo.fuel||0))],
    output:'Горючее × '+fuel,cycle:'Истребители и санитарный борт',
    reason:fuel?null:held?fail('Ждут разгрузку','Проверить рейс',c.aux.cargo.fuel?'feeder':'coaster'):
      fail('Нет горючего',l.sites.boulogne.fuel>2?'К перевозчику':'К танкеру',l.sites.boulogne.fuel>2?'feeder':'tanker'),
    shipments:['feeder','coaster','tanker']});
  c.forts.forEach((f,i)=>{
    const special=i===2?'chalkCoastRail':i===5?'valleyGoodsLine':null;
    const deliveries=special?[special]:['express0','express1'];
    if(i<2)for(const g of north.freights)if(g.train.some(w=>w.qty&&w.kind==='food'&&north.stops[w.to]===f.station))deliveries.unshift('freight'+g.slot);
    const stock=i===2?'Консервы '+c.coast[1].fish:i===5?'Уголь '+c.valley.coal:'Пайки в Булони '+c.rations.food;
    guard.push({key:'post'+i,title:f.root.name,place:f.station.name,view:'fort-'+i,kind:'fort',
      inputs:[stock,'На причале '+f.waiting,'Выдано '+f.consumed],output:'Запас '+f.reserve+' / 4',
      cycle:(f.flying?(f.age>1?'В дозоре':'Пришвартован'):'Гарнизон')+' · '+(f.light&&f.reserve&&!f.dark?'прожектор включён':'прожектор погашен'),
      reason:f.dark?fail('Нет питания','К форту','/fort-'+i):f.waiting?fail('Груз ждёт возвращения форта','К причалу','/fort-'+i):
        !f.reserve?fail('Запас исчерпан','Проверить подвоз',deliveries[0]):null,shipments:deliveries});
  });
  return guard;
}
