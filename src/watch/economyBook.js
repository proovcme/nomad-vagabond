import {waybill} from '../rail/waybill.js';
import {soundingCycle} from '../channelFleet.js';
import {escortDuty} from '../atlanticLine.js';
import {settlements,mealPrice,portTime,tenderPosition,commodities} from '../channelLife.js';

const port=id=>settlements[id].name;
const clock=t=>portTime(t).clock;

export function route(v,t){
  const leg=tenderPosition(v,t);
  if(v.disabled)return 'Авария · груз на борту · ждём спасателей';
  if(v.waiting)return port(leg.a)+' · задержка из-за шквала';
  const cargo=v.hold?commodities[v.hold.kind]+' × '+v.hold.lots:'порожнем';
  return port(leg.a)+' → '+port(leg.b)+' · '+(leg.elapsed<8?'смена у трапа, ещё '+(2*(8-leg.elapsed))+' мин':cargo+' · ещё '+(2*leg.eta)+' мин');
}
export function report(life,id){
  const s=life.sites[id];
  if(s.breakTime)return s.fed?'Обеденный перерыв':s.food<s.rations?'Нет провизии':'Не хватило жетонов';
  return life.reason(id)||(!s.fed?'Неполная смена':'Идёт работа');
}

export function drawBook(page,life){
  const log=page.querySelector('aside'),ledger=life.ledger;
  const number=1+Math.floor(life.now/180)%4;
  const sheet=page.querySelector('.waybill');
  if(!sheet.hidden)sheet.innerHTML=waybill(life);
  for(const [id,s] of Object.entries(life.sites)){
    const card=page.querySelector('[data-card="'+id+'"]');
    const bar=(title,value)=>'<div class="stock"><span>'+title+'</span><meter min="0" max="12" value="'+value+'"></meter><b>'+value+'</b></div>';
    card.querySelector('section').innerHTML='<div>'+settlements[id].people+' жителей · на смене '+s.onShift+'</div>'+
      '<strong>'+settlements[id].trade+'</strong> · циклов за день '+s.productionToday+'<div class="work-status '+(life.reason(id)||!s.fed?'low':'')+'">'+report(life,id)+'</div>'+
      '<div class="lunch">'+(mealPrice(s)?'Цена обеда · '+mealPrice(s)+' жет.':'Столовая закрыта')+'</div>'+
      bar('Провизия',s.food)+bar(s.ore!==undefined?'Руда':'Топливо',s.ore??s.fuel);
  }
  page.querySelector('.tenders').innerHTML='<div><b>«Мазут»</b><br>'+life.bunker.report+'</div>'+life.vessels.map(v=>'<div><b>«'+v.name+'»</b><br>'+route(v,life.now)+'</div>').join('');
  page.querySelector('.stocks').innerHTML='<b>Дувр</b> · мука '+ledger.portFlour+' · запчасти '+ledger.spares+' · ремкомплекты '+ledger.kits+
    '<br><b>Булонь</b> · зерно '+ledger.grain+' · мука '+ledger.flour+' · запчасти '+ledger.millParts+
    '<br><b>Остров печати</b> · вода '+life.water.volume+' из 12 м³ · прачечная / выстирано партий '+life.water.washed+' · пропущено '+life.water.missed+
    (life.renewal?'<br><button data-view="repair">Ремонтный мол ↗</button> · прокат '+life.renewal.store.steel+' · узлы '+life.renewal.store.parts+' · топливо '+life.renewal.store.fuel+' · принятые работы '+life.renewal.completed+
    '<br><button data-view="supply">«Репер» ↗</button> · '+life.renewal.routeStatus+' · ящики '+life.renewal.voyage.kits+' · бочки '+life.renewal.voyage.drums:'')+
    '<br><button data-view="factory">Винтовые заводы ↗</button> · заготовок '+life.rotor.wood+' · втулок '+life.rotor.hubs+' · '+life.rotor.step+' · принято верфью '+life.rotor.sent+
    '<br><button data-view="lingotto">Восточный мол ↗</button> · шасси '+life.east.batches+' · испытано '+life.east.cars+' · почта на дальней линии '+life.east.loaded+
    '<br><b>Дьеп – Булонь</b> · '+(life.press.stopped?'поезд стоит':life.press.cut?'до ближайшей станции':'по графику')+
    ' · бункер '+life.press.pit+' · в составе '+life.press.wagon+' · руда у дока '+life.press.stock+' · цена '+life.press.orePrice+' жет. · очередь '+life.press.backlog+
    '<br><b>Паром «Чайка»</b> · '+life.aval.report(life.now)+' · прокат на складе '+life.aval.stock+' · доставлено '+life.aval.delivered+
    '<br><b>«Стриж»</b> · '+life.post.report(life.now)+' · доставлено по № '+life.post.last+
    '<br><b>Атлантика</b> · '+life.atlantic.bulletin+
    '<br>Охранение · «'+life.atlantic.active.escort+'» · '+escortDuty(life.atlantic.active)+
    '<br>Западный мол · апельсины '+life.atlantic.store[0]+' · треска '+life.atlantic.store[1]+
    ' · в столовую выдано '+life.atlantic.issued+' · вывезено запчастей '+life.atlantic.shipped+
    Object.entries(life.sites).map(([id,s])=>s.letter&&life.now-s.letter.time<18?
      '<br><button data-view="'+id+'" data-worker="'+s.letter.watch+'">'+port(id)+' · читают письмо с конвоя № '+s.letter.number+' ↗</button>':'').join('')+
    '<br><b>Крейсер «Бродяга»</b> · '+soundingCycle(life.now).phase+
    (life.sounding.report?' · '+clock(life.sounding.report.time)+' · '+life.sounding.report.text:'')+
    '<br><b>Авианосец «Чайка»</b> · '+life.patrol.phase+' · '+life.patrol.pilot+' · вернулись '+life.patrol.returns+
    life.patrol.log.slice(0,3).map(row=>'<br>'+clock(row.time)+' · '+row.text).join('')+
    '<br><b>Порт-Авал</b> · '+life.meridian.report(life.now)+
    '<br><b>«Ласточка»</b> · '+ledger.manifest+' &nbsp; / &nbsp; <b>Сухогруз</b> · '+ledger.describeHold(ledger.shipCargo);
  log.innerHTML='<h3>Хроника · смена № '+number+'</h3>'+life.history.map(e=>'<div class="dispatch"><time>'+clock(e.time)+'</time><span>'+e.message+'</span></div>').join('');
}
