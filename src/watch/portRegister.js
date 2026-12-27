import {tenderPosition} from '../channelLife.js';

// One dedicated berth at each end. A harbour order follows the vessel and
// can only hold a departure. It cannot stop a crossing, tug or unloading.
export function portOrder(l,key){
  const v=key==='ferry'?l.aval:key==='tanker'?l.bunker:key==='reper'?l.renewal.voyage:l.vessels.find(v=>v.id===key);
  if(!v)return;
  if(key==='ferry')return v.toggleDeparture(l);
  const flag=key==='reper'?'hold':'detained';
  v[flag]=!v[flag];
  l.event((v.name|| (key==='reper'?'Репер':'Мазут'))+' · '+(v[flag]?'капитан порта задержал отход.':'запрет на отход снят.'));
}
export function portRegister(l,routes){
  const ports=[],t=l.now,b=l.bunker,f=l.aval,y=l.renewal,v=y.voyage;
  function pair(key,titles,at,away,held,work,plants,released=false){
    const row=routes.find(x=>x.key===key);
    titles.forEach((title,i)=>{
      const alongside=!away&&at===i,inbound=away&&at!==i;
      const place=at===i?row.start:row.end;
      const status=alongside?(released?'Отдать концы':'На кильблоках'):inbound?'Подход':'Свободен';
      const cycle=alongside?work:inbound?row.status:'Судно на другом конце линии';
      ports.push({key:key+i,title,place,view:row.view,kind:'pier',order:key,held,alongside,
        inputs:[row.title,alongside?'У стенки':inbound?'Следует сюда':'Вне причала'],
        output:status,cycle,reason:held&&(alongside||inbound)?{why:alongside?'Отход запрещён':'По прибытии задержать'}:null,
        shipments:[key,'#'+plants[i]],manifest:alongside||inbound?row.manifest:''});
    });
  }
  pair('ferry',['Пристань вальцов','Пристань верфи'],f.from,f.sailing,f.detained,
    f.waiting?'Шквал · ждут разрешения':t-f.since<10?'Высадка и выгрузка':t-f.since<21?'Посадка и погрузка':'Трап поднят',
    ['rolling','slip'],t-f.since>=22&&!f.waiting&&!f.detained);
  pair('reper',['Ремонтный мол','Причал снабжения'],v.from,v.mode!=='berth',v.hold,
    y.ship.job&&!v.from?'Ремонт судна':v.issue||'Закреплён у мола',['hubs','steel']);
  pair('tanker',['Нефтеналивной','Мол № 3'],Number(b.end==='boulogne'),b.underway,b.detained,b.report,['rig','flour']);
  for(const ship of l.vessels){
    const leg=tenderPosition(ship,t),ore=ship.id==='ore';
    pair(ship.id,ore?['Рудная пристань','Западный мол']:['Малая нефтяная','Мельничный мол'],
      +!leg.outward,leg.elapsed>=8,ship.detained,ship.waiting?'Шквал · ждут разрешения':leg.elapsed<1?'Швартовка':leg.elapsed<7?'Пересменка':'Трап поднимают',
      ore?['mine','works']:['rig','flour']);
  }
  return ports;
}
