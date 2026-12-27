import {printTime} from './block.js';
import {cargoName,dateOfRun} from './goods.js';

export const goodsViews=['goods','goodscab','goodscut','goodsdeck','goodsbook'];
export function goodsPanel(g,id,leaf,b,v){
  const title='Товарный № '+g.number+' · '+(g.at?g.here.name:g.here.name+' → '+g.target.name);
  const hold=b('hold',g.hold?'Снять задержку':'Задержать');
  const crew=b('crew',g.crew?'Взять сборку':'Автосборка');
  const run=b('auto',g.auto?'Взять тягу':'Сдать тягу')+b('power','↑ Тяга')+b('coast','X Выбег')+b('brake','↓ Тормоз');
  const nav=v('goods','Состав')+v('goodsdeck','Составитель')+v('goodscab','Кабина')+v('goodscut','Разрез')+
    v('goodsbook','Накладные')+v('signalbox','Диспетчер')+v('railnet','Все поезда');
  const prep=crew+(!g.crew&&g.at?b('join','Сцепить')+b('drop','Отцепить')+b('load','Загрузить')+b('empty','Выгрузить')+b('test','Проба тормозов'):'');
  if(id==='goodsbook')return [title,g.status,g.manifest,
    b('sheet','Вагонный лист')+b('times','Расписание')+b('connections','Ветки')+b('events','Журнал')+
    (leaf==='times'?b('earlier','−10 мин')+b('later','+10 мин'):'')+hold+v('goods','К поезду')+v('goodsdeck','Составитель')+v('signalbox','Диспетчер')];
  const cab=id==='goodscab'||id==='goodscut';
  const info=(cab?'Тормозной путь '+Math.ceil(g.stopping)+' м · ':g.at?'Отпр. '+dateOfRun(g.due)+' · ':'Жезл '+g.block.code+' · ')+
    g.mass+' т · '+(g.count?'вагонов '+g.count:'без вагонов')+(g.checked?' · тормоза проверены':'');
  return [title,g.status,info,(cab?run:prep)+hold+nav];
}

// Paper on the dispatcher's desk. Its three leaves read the same wagons
// and clock used by the yard, locomotives and industrial ledger.
export function goodsPaper(g,page,{box,write,keycap,hits}){
  const ink='#213743',red='#9b3823',green='#215d50',pale='#fff1cc',rule='#b39c76';
  const stops=g.stops;
  box(0,0,1440,640,ink);box(12,12,1416,616,pale);
  for(let i=0;i<34;i++)box(24,16+i*18,1392,1,'#eedfbd');
  box(32,29,1376,4,ink);box(32,104,1376,3,ink);
  write('N O R D   /   FRET',51,70,30,red,288,'left');
  write(page==='connections'?'МЕСТНЫЕ ПЕРЕДАЧИ':page==='times'?'ВЕДОМОСТЬ ОТПРАВЛЕНИЙ':page==='events'?'ЖУРНАЛ ПЕРЕДАЧИ':'ВАГОННЫЙ ЛИСТ   № '+g.number,720,70,36,ink,740);
  write(printTime(g.line.now),1384,68,37,ink,220,'right');
  if(page==='connections'){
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
      write(!j?g.at?g.status:'Ушёл · +'+Math.round(2*g.delay)+' мин':'Путь III',752,y,26,green,393);
      write(o?'№ '+(o.number+Number((r.d.at?r.d.here:r.d.target)!==r.d.stops[0]))+'   '+printTime(o.next):row.i===3?'Пикардия · руда':'Оборот',1190,y,26,ink,347);
    }
  }else{
    const col=[132,364,669,950,1253];
    ['Вагон','Положение','Партия','Откуда','Куда'].forEach((label,i)=>write(label,col[i],141,26,ink));
    for(const x of [217,518,815,1090])box(x,107,2,342,rule);
    g.wagons.forEach((w,i)=>{
      const y=200+72*i,on=i<g.count;
      box(36,y-36,1366,1,rule);
      write(w.id,col[0],y,34,red);
      write(on?'В составе':stops[i].name,col[1],y,27,on?green:ink,278);
      write((w.qty?'№ '+w.lot+' · ':'')+cargoName(w),col[2],y,26,ink,279);
      write(w.qty?stops[w.from].name:'—',col[3],y,27,ink,249);
      write(w.qty?stops[w.to].name:'—',col[4],y,27,green,281);
    });
  }
  box(35,455,1370,3,ink);
  write(g.here.name+'   /   '+g.mass+' т   /   '+g.status,48,493,29,red,1343,'left');
  for(const [i,k] of ['sheet','times','connections','events','goods'].entries())keycap(k,['Вагоны','Расписание','Ветки','Журнал','К поезду'][i],42+274*i,537,255,63,page===k?green:ink);
  return hits;
}
