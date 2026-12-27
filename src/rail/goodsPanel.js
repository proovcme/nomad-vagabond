import {roadName,yardPose} from './marshalling.js';
import {printTime} from './block.js';
import {cargoName,dateOfRun} from './goods.js';

export const goodsViews=['goods','goodspilot','goodscab','goodscut','goodsdeck','goodsbook'];
export function goodsPanel(g,id,leaf,b,v){
  const title='Товарный № '+g.number+' · '+(g.at?g.here.name:g.here.name+' → '+g.target.name);
  const hold=b('hold',g.hold?'Снять задержку':'Задержать');
  const crew=b('crew',g.crew?'Взять сборку':'Автосборка');
  const run=b('auto',g.auto?'Взять тягу':'Сдать тягу')+b('power','↑ Тяга')+b('coast','X Выбег')+b('brake','↓ Тормоз');
  const nav=v('goods','Состав')+(g.section?.id===3?v('skyrail','Паром D'):'')+(g.at?v('goodspilot','Маневровый'):'')+v('goodsdeck','Составитель')+v('goodscab','Кабина')+v('goodscut','Разрез')+
    v('goodsbook','Накладные')+v('signalbox','Диспетчер')+v('railnet','Все поезда');
  const pick=g.line.freights.map(t=>b('freight-'+t.slot,(g===t?'● ':'')+'№ '+t.number)).join('');
  let prep=crew+(g.crew?b('takeTurn',g.takeTurn?'Отменить ручной обгон':'Принять обгон'):'');
  const sort=g.at&&!g.crew&&!g.section;
  const orders=b('orders',g.orders?'Без остановок':'По командам');
  if(g.yard&&id!=='goodsbook'){
    const p=g.yard,stage=p.steps[p.index],loco=yardPose(p,p.loco);
    const set=p.waiting&&stage.route&&p.points!==stage.i;
    const movement=stage.travel&&stage.group.includes(p.loco);
    const op=set?b('points','Перевести на '+roadName(stage.i)):p.waiting||p.paused?b('execute','Выполнить'):b('halt','Стоп');
    const driver=movement?b('power','↑ Тяга')+b('coast','Выбег')+b('brake','↓ Тормоз'):'';
    const note='Стрелки '+roadName(p.points)+' · '+Math.round(Math.abs(loco.speed)*3.6)+' км/ч · № '+g.task.w.id+' · '+(g.slow?'1×':'20×');
    return [title+' · вытяжка',g.status,note,op+driver+orders+b('pace',g.slow?'Ускорить':'Натурный ход')+hold+nav];
  }
  if(g.turn&&id!=='goodsbook'){
    const t=g.turn;
    const command=t.key==='drive'?b('power','↑ Тяга')+b('coast','Выбег')+b('brake','↓ Тормоз'):b(t.key,t.label);
    return [title+' · '+g.track,g.status,
      (t.secured?'Закреплён':'Без башмаков')+' · '+(t.hook?t.tight?'Винт затянут':'Стяжка на крюке':'Расцеплен')+
      ' · '+(t.hoses?t.cocks?'Краны открыты':'Краны закрыты':'Рукава сняты'),
      (g.orders?command:'')+orders+b('pace',g.slow?'Ускорить':'Натурный ход')+hold+nav];
  }
  if(sort&&g.turning)prep+=orders+b('turn','Обгон локомотива');
  else if(sort){
    const w=g.chosen,on=g.train.includes(w);
    const card=(v,i)=>b('car-'+v.id,(v===w?'✓ ':'')+(v.station==null?(i+1)+' · ':'Парк ')+v.id+(v.qty?' ▪':''));
    prep+=g.train.map(card).join('')+g.parked.map(card).join('');
    if(g.count)prep+=b('position','Место '+(1+(g.insert??g.count-Number(on))));
    if(!on)prep+=b('join','Сцепить');
    if(on&&g.count>1)prep+=b('move','Переставить');
    if(!w||on)prep+=b('drop','Отцепить')+b('load','Загрузить')+b('empty','Выгрузить');
    if(on)prep+=b('hose',w.shut?'Открыть кран':'Перекрыть кран');
    if(on&&id==='goodsdeck')prep+=b('packing',w.leak?'Заменить прокладку':'Имитировать утечку');
    prep+=b('test','Проба тормозов')+orders;
  }
  if(id==='goodsbook')return [title,g.status,g.manifest,
    pick+b('traffic','Движение')+(leaf==='traffic'&&g.at&&!g.section?b('receive','Приём · '+g.destination)+b('priority',g.block.priority===g?'Снять приоритет':'Пропустить первым'):'')+
    b('sheet','Вагонный лист')+b('times','Расписание')+b('connections','Ветки')+b('events','Журнал')+
    (leaf==='times'?b('earlier','−10 мин')+b('later','+10 мин'):'')+hold+v('goods','К поезду')+v('goodsdeck','Составитель')+v('signalbox','Диспетчер')];
  const cab=id==='goodscab'||id==='goodscut';
  const info=(cab?'Тормозной путь '+Math.ceil(g.stopping)+' м · ':g.at?'Отпр. '+dateOfRun(g.due)+' · ':'Жезл '+g.block.code+' · ')+
    g.mass+' т · '+(g.count?'вагонов '+g.count:'без вагонов')+(g.checked?' · тормоза проверены':'');
  const w=g.chosen;
  const valve=id==='goodsdeck'&&sort&&g.train.includes(w)?' · № '+w.id+' ТМ '+w.pipe.toFixed(1)+' · ТЦ '+w.cylinder.toFixed(1)+' · ЗР '+w.reserve.toFixed(1)+' бар':'';
  const detail=sort&&w?' · № '+w.id+' '+w.type+' · '+cargoName(w)+(w.qty?' → '+g.stops[w.to].name:''):'';
  return [title+' · '+g.track,g.status,info+(valve||detail)+(cab||id==='goodsdeck'&&!valve?' · '+g.gauge:''),(cab?run:prep)+hold+(sort?'':pick)+nav];
}

// Paper on the dispatcher's desk. Its leaves read the same wagons
// and clock used by the yard, locomotives and industrial ledger.
export function goodsPaper(g,page,{box,write,keycap,hits}){
  const ink='#213743',red='#9b3823',green='#215d50',pale='#fff1cc',rule='#b39c76';
  const stops=g.stops;
  box(0,0,1440,640,ink);box(12,12,1416,616,pale);
  for(let i=0;i<34;i++)box(24,16+i*18,1392,1,'#eedfbd');
  box(32,29,1376,4,ink);box(32,104,1376,3,ink);
  write('N O R D   /   FRET',51,70,30,red,288,'left');
  write(page==='traffic'?'ОЧЕРЁДНОСТЬ НА ПЕРЕГОНАХ':page==='connections'?'МЕСТНЫЕ ПЕРЕДАЧИ':page==='times'?'ВЕДОМОСТЬ ОТПРАВЛЕНИЙ':page==='events'?'ЖУРНАЛ ПЕРЕДАЧИ':'ВАГОННЫЙ ЛИСТ   № '+g.number,720,70,36,ink,740);
  write(printTime(g.line.now),1384,68,37,ink,220,'right');
  if(page==='traffic'){
    for(const b of g.line.sections){
      const x=204+b.id*344;
      write(b.code+'   '+(b.owner?'жезл № '+b.owner.number:b.cut||b.isolated||b.relay||b.jam?'закрыт':'свободен'),x,143,26,b.owner?red:green,317);
    }
    for(const t of g.line.freights){
      const y=178+t.slot*91;
      box(36,y-6,1366,1,rule);
      keycap('freight-'+t.slot,'№ '+t.number+' · '+t.track,45,y,190,69,g===t?green:ink);
      write(t.here.name+' → '+t.target.name+' · '+t.destination,260,y+18,26,ink,370,'left');
      write(t.status,260,y+55,24,green,690,'left');
      write(t.block.code+'   '+dateOfRun(t.due),799,y+18,24,red,262);
      if(t.at&&!t.section)keycap('priority-'+t.slot,t.block.priority===t?'Отменить':'Первым',958,y,200,69,t.block.priority===t?red:ink);
      keycap('stop-'+t.slot,t.hold?'Отпустить':'Задержать',1170,y,216,69,t.hold?red:ink);
    }
  }else if(page==='connections'){
    const c=g.chain,press=c.life.press,skip=c.works?.sands?.run;
    const rows=c.routes.map(({d,label},i)=>{
      const q=d.order,stop=d.at?d.here:d.target;
      return ['train-'+i,'№ '+(q.number+Number(stop!==d.stops[0])),label,printTime(q.next),
        d.hold?'Задержан':d.noPower?'Нет тока':stop.name];
    });
    const leg=Math.ceil((c.life.now-press.lostTime+press.phase-5)/press.half);
    rows.push(['rail','Руда','Дьеп — Булонь',press.drive?'Ручной':press.stopped?'Стоп':printTime(leg*press.half-press.phase+press.lostTime+5),
      press.drive?.destination||(leg%2?'Булонь':'Дьеп')]);
    if(skip)rows.push(['decauville','600 мм','Карьер — Сент-Клер','По заявке',skip.full?'Бункер полон':'Песок × '+skip.delivered]);
    if(c.life.districts?.train)rows.push(['nightTrain','Резерв','Поезд-электростанция','По вызову',c.life.districts.train.station.n.name]);
    rows.forEach(([k,num,label,time,stop],i)=>{
      const y=125+i*323/Math.max(1,rows.length-1);
      write(num,124,y,22,red,143);write(label,242,y,23,green,520,'left');
      write(time,900,y,23,red,156);write(stop,1166,y,22,ink,307);write('↗',1361,y,23,green);
      hits.push({x:35,y:y-15,w:1351,h:31,k});
      box(36,y+16,1366,1,rule);
    });
  }else if(page==='events'){
    write('ВРЕМЯ',110,138,22,ink);write('ПЕРЕДАЧА ГРУЗА И МАНЁВРЫ',287,138,23,ink,820,'left');
    if(!g.docket.length)write('Ожидается первая подача',720,291,35,green);
    g.docket.slice(0,7).forEach(({time,text},i)=>{
      const y=188+42*i;
      box(36,y-23,1366,1,rule);write(printTime(time),110,y,25,red);
      write(text,247,y,26,ink,1121,'left');
    });
  }else if(page==='times'){
    const rows=g.schedule();
    write('Станция',62,139,25,ink,380,'left');write('План',435,139,25,ink);
    write('Отправление № '+g.number,740,139,25,ink);write('Местный вывоз',1190,139,25,ink);
    for(const [j,row] of rows.entries()){
      const y=201+60*j;
      const r=g.chain.routes.find(r=>r.d.order&&r.key===['cotentinRail','seineRail','normandyRail'][row.i]);
      const o=r?.d.order;
      box(36,y-31,1366,1,rule);
      write(row.name,64,y,30,ink,280,'left');write(dateOfRun(row.at),435,y,26,red);
      write(!j?g.at?g.status:'Ушёл · +'+Math.round(2*g.delay)+' мин':'Путь '+g.track,752,y,26,green,393);
      write(o?'№ '+(o.number+Number((r.d.at?r.d.here:r.d.target)!==r.d.stops[0]))+'   '+printTime(o.next):row.i===3?'Пикардия · руда':'Оборот',1190,y,26,ink,347);
    }
  }else{
    const col=[132,364,669,950,1253];
    ['Вагон','Положение','Партия','Откуда','Куда'].forEach((label,i)=>write(label,col[i],141,26,ink));
    for(const x of [217,518,815,1090])box(x,107,2,342,rule);
    const rows=[...g.train,...g.wagons.filter(w=>w.station!=null).sort((a,b)=>Number(b.station===g.index)-Number(a.station===g.index))];
    const step=Math.min(72,282/Math.max(1,rows.length));
    rows.forEach((w,i)=>{
      const y=165+step*(i+.5),on=w.station==null;
      box(36,y-step*.5,1366,1,rule);
      write(w.id,col[0],y,Math.min(31,step*.8),red);
      write(on?(i+1)+' · в составе':stops[w.station].name,col[1],y,27,on?green:ink,278);
      write((w.qty?'№ '+w.lot+' · ':'')+cargoName(w),col[2],y,26,ink,279);
      write(w.qty?stops[w.from].name:'—',col[3],y,27,ink,249);
      write(w.qty?stops[w.to].name:'—',col[4],y,27,green,281);
    });
  }
  box(35,455,1370,3,ink);
  write(g.here.name+'   /   '+g.mass+' т   /   '+g.status,48,493,29,red,1343,'left');
  for(const [i,k] of ['traffic','sheet','times','connections','events','goods'].entries())keycap(k,['Движение','Вагоны','Расписание','Ветки','Журнал','К поезду'][i],42+228*i,537,217,63,page===k?green:ink);
  return hits;
}
