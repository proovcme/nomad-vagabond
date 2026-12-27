import {localNotice} from './goods.js';
import {cargo} from './logistics.js';
import {portTime} from '../channelLife.js';

const link=(v,title)=>'<button data-view="'+v+'">'+title+' ↗</button>';
const jump=(k,title)=>'<button data-dispatch="'+k+'">'+title+' ↗</button>';
const row=(from,where,stock,low=false)=>'<div class="consignment'+(low?' short':'')+'"><div>'+from+'</div><div>'+where+'</div><strong>'+stock+'</strong></div>';
export function waybill(life){
  const c=life.logistics,y=life.renewal,v=y.voyage,p=life.press,q=c.quay,l=life.ledger;
  const food=life.victuals,a=life.aval,r=life.rotor,g=c.works.factory.run,e=life.east;
  const timber=c.line.map((s,i)=>c.stations[i].name+' '+s.wood).join(' → ');
  const source=(key,name)=>jump('train-'+c.routes.findIndex(item=>item.key===key),name);
  const dock=p.stopped?'Сигналы погасли':p.drive?.hold?'Задержан':p.cut?'Задержка у станции':p.drive?.status||'По графику';
  const need=c.rotorWaiting||(!c.line[0].parts&&c.line[0].wood<=4?'Ла-Аг ждёт запчасти из Булони':y.voyage.hold?'«Репер» задержан':
    p.stopped?'Дьеп ждёт бригаду у семафора':e.waiting?'Сборка шасси ждёт прокат':!c.dock.kits?'Док ждёт комплект из Дувра':'Перевозки идут');
  const controls=[['balanced','Обычный'],['timber','Винты'],['repairs','Ремонт']].map(([key,title])=>
    '<button data-allocation="'+key+'" aria-pressed="'+(c.policy===key)+'">'+title+'</button>').join('');
  return '<h3>Диспетчерская · '+need+'</h3><div class="allocation">Приоритет верфи '+controls+
    '<button data-maintenance aria-pressed="'+c.maintenance+'">Ремонт «Репера» · '+(c.maintenance?'авто':'вручную')+'</button>'+
    '<span>'+({balanced:'Две партии узлов остаются в резерве',timber:'На втулки можно выдать предпоследнюю партию',repairs:'Лес по одной партии за рейс, шасси только при запасе от шести листов'})[c.policy]+'</span></div>'+
    '<h4>Лес и металл · остатки по станциям</h4><div class="rail-stock">'+timber+'</div>'+
    (c.goods?c.goods.line.freights.map(g=>row(jump('ride-'+g.slot,'№ '+g.number+' · '+g.track)+
      (g===g.line.selectedGoods?link('goodsbook','Накладные'):jump('board-'+g.slot,'Движение')),g.status+' · '+g.mass+' т',g.manifest,g.hold||!!g.fault)).join(''):'')+
    ['cotentinRail','seineRail','normandyRail'].map((key,i)=>{
      const train=c.routes.find(item=>item.key===key);
      return row(source(key,train.label),localNotice(train.d),cargo(train.hold),train.d.blocked);
    }).join('')+
    row(link('rail','Дьеп — Булонь'),dock,'Руда '+p.wagon+(c.holds.picardyRail.wood||c.holds.picardyRail.parts?' · '+cargo(c.holds.picardyRail):''),p.stopped||p.drive?.hold)+
    row(link('mill','Прокат Булони'), 'Док · руда '+p.stock+' · комплекты '+c.dock.kits+' · пар '+a.steam,'Для «Репера» '+c.plate+' · для «Чайки» '+a.stock,!c.plate)+
    row(link('supply','«Репер»'),y.routeStatus,'Лес '+v.wood+' · ящики '+v.kits+' · бочки '+v.drums,v.hold)+
    (c.traction?row(link('oiltrain','Наливной № 82'),'В цистернах '+Math.round(c.traction.oil.total)+' л · сдано '+Math.round(c.traction.oil.shipped)+' л','Рейсов '+c.traction.oil.trips+' · бочек в Булони '+c.life.sites.boulogne.fuel):'')+
    (c.depot?row(link('expresscab','Экипировка NORD'),'Солярка '+Math.floor(c.depot.store.diesel)+' л · бензин '+Math.floor(c.depot.store.petrol)+' л','Вода '+Math.floor(c.depot.store.water)+' л · уголь '+Math.floor(c.depot.store.coal)+' кг'):'')+
    row(link('repair','Порт-Авал'),'Прокат '+y.store.steel+' · узлы '+y.store.parts+' · топливо '+y.store.fuel,'Лес '+q.wood+' · втулки '+q.hubs+' · винты '+q.props)+
    row(link('factory','«Шпиндель»'),r.prompt,c.raw?'Лес и втулка на борту':'Принято винтов '+r.sent+' · установлено на стапеле '+c.fitted,!!c.rotorWaiting)+
    '<h4>Мастерские и снабжение</h4>'+
    row(link('mine','«Крот»')+link('rig','«Фитиль»'),'Рудокоп → Дувр · руда '+life.sites.dover.ore,'Стальной остров → Булонь · топливо '+life.sites.boulogne.fuel)+
    row(link('tanker','«Мазут»'),life.bunker.report,'Отгружено '+life.bunker.delivered,life.bunker.detained)+
    row(link('feeder','«Ласточка»')+link('coaster','Сухогруз'),l.manifest+' · '+l.describeHold(l.shipCargo),'Доп. груз · '+cargo(c.aux.cargo)+' / '+cargo(c.aux.shipCargo))+
    row(link('aerodrome','Аэродром Дувра'),'Санитарная служба · заправок '+c.works.watch.fuel,'Бочек в резерве '+c.airfield.fuel)+
    row(link('quarry','Карьер')+link('glass','Сент-Клер'),'Песок '+g.sand+' · топливо '+g.stock+' · бой '+g.scrap,'Отгружено стёкол '+g.sent,!g.sand)+
    row(link('cart','Стекловоз'),c.cartStatus,'В очереди '+q.glass+' · принято молом '+c.received,c.truckHold)+
    row(link('hyperboloid','Гиперболоид')+link('ferry','«Чайка»'),'Стёкла · причал '+a.windows+' · паром '+a.glassHold,'Заслонки котла '+a.filters,a.detained)+
    row(link('nieder','Подъёмник')+link('lingotto','Автозавод'),e.waiting?'Ждут металл с мола':'Шасси '+e.batches+' · на испытании '+Number(!!e.test),'Машин '+e.cars+' · актов отправлено '+e.loaded,e.waiting)+
    '<h4>Дежурства, продовольствие и почта</h4>'+
    row(link('harvest','Поля Булони'),'В амбаре '+food.farm+' · на телеге '+food.trailer+' · в элеваторе '+l.grain,'Доставлено '+food.delivered+' · в помол '+food.wheat,food.stop)+
    row(link('boulogne','Пекарни'),'Мука · Булонь '+l.flour+' · Дувр '+l.portFlour,'Испечено партий '+food.baked.boulogne+' / '+food.baked.dover)+
    row(link('mail','Вода из облаков'),'«Стриж» '+food.byPost+' · у верфи '+food.quay+' · «Чайка» '+food.returnWater,'В пивоварне '+food.water+' м³')+
    row(link('fish','«Зяблик»')+link('cannery','Цех'),food.fish.status+' · в сети '+food.fish.hold,'На льду '+food.fish.stock+' · консервов выпущено '+food.fish.tins)+
    row(link('vines','Виноградники'),food.wine.status+' · Этрета '+food.wine.cellar+' · Дьеп '+food.wine.dieppe,'Булонь '+food.wine.pier+' · на пароме '+food.wine.boat+' · кафе '+food.wine.cafe)+
    row(link('brewery','Пивоварня'),food.stage,'Полных '+food.stock+' · порожних '+food.empty,!!food.reason)+
    row(link('ferry','«Чайка»')+link('canteen','Кафе'),'На борту хлеб '+food.bread+' · пиво '+food.aboard+' · порожние '+food.returns,'В кафе хлеб '+food.pantry+' · пиво '+food.cellar+' · пустые '+food.used,food.hungry)+
    row(link('convoy','Конвой')+link('wharf','Таможня'),'Западный мол · апельсины '+life.atlantic.store[0]+' · треска '+life.atlantic.store[1],'Для столовой '+life.atlantic.issued)+
    row(source('chalkCoastRail','Меловая ветка'), 'Дандженесс → Дувр · в кабине '+cargo(c.cabin),'Консервы на причале '+c.coast[1].fish)+
    (c.north?c.north.trains.map((d,i)=>row(jump('rapid-'+i,'Экспресс № '+d.number),d.status,
      'В салоне '+d.riders+' · пайки '+d.guard.food+(d.section?(d.pilot?' · приказ ':' · жезл ')+d.section.code:''),d.blocked)).join('')+link('signalbox','Пост Этрета'):
      row(link('express','Экспресс'),c.express.status,'В салоне '+c.express.riders+' · пайки '+c.guard.food,c.express.blocked))+
    (c.goods?row(link('goodsbook','Смены Этрета'),c.mess.hungry?'Нет пайков · двойное время обработки':'Столовая · пайков '+c.mess.food+'/4','Накормлено смен '+c.mess.served,c.mess.hungry):'')+
    row('Местная почта','На остановках принято '+c.localBags,'Доставлено нарядов связи '+c.relay)+
    row('Гарнизоны',c.forts.map(f=>jump('fort-'+f.i,f.root.name+' · '+f.reserve+(f.waiting?' (на причале '+f.waiting+')':''))).join(' '),'Запас на четыре смены',c.forts.some(f=>!f.reserve))+
    c.yards.map(({r},i)=>row(jump('yard-'+i,c.stations[1+2*i].name),r.status,(r.industry?r.industry+' на III '+r.ready+' · ':'')+'К поезду '+c.stations[1+2*i].mail+' · сдано '+r.shipped,r.stop)).join('')+
    row(link('rapide','Dragon Rapide'),'Почта Дьепа · в Булони '+c.registry+' · в полёте '+c.postBag,'Принято в Дувре '+c.airMail)+
    row(link('reliant','Stinson'),c.courier.mail.status,'Доставлено '+c.courier.mail.delivered)+
    '<h4>Последние передачи груза</h4>'+c.manifest.map(m=>'<div class="dispatch"><time>'+portTime(m.t).clock+'</time>'+m.text+'</div>').join('');
}
