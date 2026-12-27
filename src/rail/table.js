import {printTime,phaseName,trackName} from './block.js';

const next={idle:'call',calling:'wait',offered:'accept',accepted:'issue',issued:'signal',clear:'signal',running:'ride',arrived:'return'};
const labels={call:'Вызвать пост',wait:'Ждём ответ',accept:'Дать согласие',issue:'Вручить жезл',signal:'Открыть сигнал',
  return:'Сдать жезл',ride:'В кабину'};
export function status(line,d){
  const key=next[d.phase],b=line.block(d);
  const label=d.phase==='clear'?'Закрыть сигнал':labels[key];
  const note=!d.at?d.status:d.phase==='arrived'?'Верните жезл '+b.code+' в аппарат':line.unavailable(d)||
    (d.phase==='issued'&&line.reason(d))||phaseName[d.phase];
  return {key,label,note};
}
const ink='#142f39',brass='#d5a657',paper='#f7e7be',red='#a33521',green='#136553';

// Painted route board, engraved keys and two paper leaves share one atlas.
// The same rectangles drive ray hits. No separate screen-space hit targets.
export function printBoard(ctx,line,d,page,notice){
  const hits=[],b=line.block(d),{key,label,note}=status(line,d);
  function box(x,y,w,h,tone){ctx.fillStyle=tone;ctx.fillRect(x,y,w,h)}
  function write(txt,x,y,size,color=ink,max=1400,align='center',face='Georgia'){
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
    ctx.font='bold '+size+'px '+face;ctx.fillText(String(txt),x,y,max);
  }
  function keycap(k,label,x,y,w,h=62,tone=ink){
    box(x,y+5,w,h,'#301e16');box(x,y,w,h,brass);box(x+3,y+3,w-6,h-6,tone);
    for(const i of [x+10,x+w-10]){
      ctx.fillStyle=brass;ctx.beginPath();ctx.arc(i,y+h/2,2.5,0,Math.PI*2);ctx.fill();
    }
    write(label,x+w/2,y+h/2+2,29,paper,w-32);
    hits.push({x,y,w,h,k});
  }
  function lamp(x,y,r,tone){
    for(const [a,c] of [[r+5,'#412f20'],[r+3,brass],[r,tone],[r*.24,paper]]){
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(x-(a<r?r*.35:0),y-(a<r?r*.38:0),a,0,Math.PI*2);ctx.fill();
    }
  }
  box(0,0,1440,640,ink);
  write('NORD   •   1935',36,44,30,brass,237,'left');
  for(const [i,t] of line.trains.entries())keycap('pick'+i,'№ '+t.number,300+i*142,13,129,56,t===d?red:ink);
  for(const [i,k] of ['board','plan','log'].entries())keycap(k,['Линия','График','Телеграф'][i],611+i*191,13,181,56,k===page?green:ink);
  write(printTime(line.now),1309,46,46,paper);
  const stock=ctx.createLinearGradient(0,84,1440,564);
  stock.addColorStop(0,'#e1c496');stock.addColorStop(.38,'#fff0cf');stock.addColorStop(1,'#ecd3a0');
  box(14,86,1412,458,stock);
  for(let n=0;n<28;n++)box(15,86+16*n,1410,1,'#eeddba');
  const stops=line.stops;
  if(page==='board'){
    const station=i=>104+i*308;
    for(const [i,s] of stops.entries()){
      const x=station(i);
      write(s.name,x,123,30,ink,172);
      box(x-58,184,116,7,ink);
      if(i>0&&i<4){
        ctx.strokeStyle=ink;ctx.lineWidth=6;
        ctx.beginPath();ctx.moveTo(x-60,187);ctx.lineTo(x-37,228);ctx.lineTo(x+37,228);ctx.lineTo(x+60,187);ctx.stroke();
      }
    }
    for(const s of line.sections){
      const x=station(s.id)+58;
      box(x,184,192,7,s.owner?red:ink);
      write(s.code,x+96,152,24,ink);
      lamp(x+96,187,13,s.cut?'#353533':s.owner?'#ed4b2a':'#48a47c');
      write(s.cut?'ОБРЫВ':s.owner?'№ '+s.owner.number:'свободно',x+96,230,22,s.owner?red:ink);
    }
    for(const t of line.trains){
      const x=station(t.index)+(t.at?0:t.dir*(58+192*(1-t.remaining/Math.abs(t.target.x-t.here.x))));
      const y=t.at&&t.lane?228:187;
      box(x-36,y-17,72,34,t===d?red:ink);
      write(t.number+(t.dir>0?' ›':' ‹'),x,y+1,26,paper);
    }
    box(42,265,1356,3,ink);
    const route=d.phase==='arrived'?d.here.name+' · прибытие':d.here.name+'   →   '+d.target.name;
    write('№ '+d.number+'     '+route,43,313,39,ink,735,'left');
    write('Жезл '+b.code+'   •   '+phaseName[d.phase],1394,312,30,red,575,'right');
    write(notice||note,43,377,33,notice?red:green,862,'left');
    write(d.at?'Отпр. '+printTime(line.due(d)):'Опоздание '+Math.round(d.delay*2)+' мин',1394,377,31,ink,454,'right');
    keycap('road','Приём · '+trackName(d.nextLane),38,434,296,78);
    keycap(key,label,349,434,411,78,green);
    keycap('hold',d.hold?'Снять задержку':'Задержать',775,434,302,78,d.hold?red:ink);
    keycap('cancel','Отмена',1092,434,306,78);
  }else if(page==='plan'){
    write('ОТПРАВЛЕНИЯ    /    № '+d.number,48,127,33,ink,675,'left');
    write('СКРЕЩЕНИЙ   '+line.crossings,1391,127,26,red,470,'right');
    for(const [j,s] of line.schedule(d).entries()){
      const y=188+j*50;
      box(48,y-26,1340,2,'#ac956e');
      write(stops[s.i].name,60,y,32,ink,500,'left');
      write(printTime(s.at),736,y,35,red);
      write(j?'по графику':d.at?'у платформы · '+trackName(d.lane):'следующая',1376,y,29,green,520,'right');
    }
    keycap('earlier','−5 мин',42,440,290,72);
    keycap('later','+5 мин',348,440,290,72);
    write(notice||'Правка рейса на текущей стоянке',1392,479,28,ink,724,'right');
  }else{
    write('ЖУРНАЛ   ДВИЖЕНИЯ',42,124,31,ink,600,'left');
    write('№ 38   /   № 39',1392,124,27,red,320,'right');
    for(const [i,e] of line.journal.slice(0,5).entries()){
      const y=183+i*51;
      box(42,y-27,1350,2,'#ac956e');
      write(printTime(e.time)+'   '+e.number,44,y,29,red,200,'left');
      write(stops[e.from].name+(e.to===e.from?'':' → '+stops[e.to].name),260,y,29,ink,505,'left');
      write(e.text,1392,y,30,ink,585,'right');
    }
    keycap('wire',b.cut?'Соединить '+b.code:'Отключить '+b.code,40,440,337,72,b.cut?red:ink);
    keycap('call','Вызов',392,440,230,72);
    keycap('accept','Принимаю',636,440,309,72,green);
    keycap('cancel','Отбой',961,440,429,72);
  }
  keycap('shift',d.manual?'Сдать пост':'Принять пост',24,557,312,62,d.manual?red:green);
  write(notice||(d.manual?'Ручная вахта · № '+d.number:'Автовахта · № '+d.number),714,590,29,paper,714);
  keycap('ride','В кабину  ↗',1090,557,326,62);
  return hits;
}
