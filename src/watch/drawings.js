import {daybook} from './daybook.js';
import {industrySheets} from './industrySheets.js';
import {printTime} from '../rail/block.js';
import {circuitFault} from '../rail/circuit.js';

const round=Math.round,fix=(v=0)=>v.toFixed(1).replace('.',',');
const text=(x,y,t,c='',a='middle')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${t}</text>`;
const path=(d,c='')=>`<path d="${d}" class="${c}"/>`;
const rect=(x,y,w,h,c='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
const circle=(x,y,r,c='')=>`<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const group=(key,svg)=>`<g data-site="${key}">${svg}</g>`;
const rule=(x,y,w)=>path(`M${x} ${y}h${w}`,'thin');
const hatch=(x,y,w,h)=>rect(x,y,w,h,'hatch');
function vessel(x,y,w,h,share){
  const level=h*Math.max(0,Math.min(1,share));
  return rect(x,y,w,h,'body')+rect(x,y+h-level,w,level,'liquid')+
    rule(x,y+h-level,w)+rect(x-4,y-6,w+8,6)+rect(x-4,y+h,w+8,5)+
    Array.from({length:9},(_,i)=>rule(x+1,y+h*(i+1)/10,i===4?15:7)).join('');
}
function pump(x,y,on){
  return circle(x,y,21,'body')+circle(x,y,15,on?'hot':'')+
    path(`M${x-6} ${y-9}l15 9 -15 9Z`,on?'lit':'')+hatch(x-24,y+22,48,7);
}
function water({n,grid}){
  const w=n.water,live=n.pump??grid.power(n.id,'city','pump/'+n.id),a=live&&w.mode!==2?w.lift/2:0,b=live&&w.mode!==2?w.flow/2:0;
  let s=text(124,32,'I   ВОДОСБОР','title')+text(124,56,round(w.area)+' м²   ·   '+fix(w.rate)+' мм/ч','value');
  s+=group('waterIntake',path('M28 148l91-58 91 58H28l91-49 91 49 M45 148v79h149v-79 M57 227v-54h35v54 M129 165v39h36v-39Z M147 165v39 M129 184h36')+
    hatch(37,227,169,9)+path('M209 145v118h-39v27','pipe')+
    Array.from({length:8},(_,i)=>path('M'+(45+i*22)+' 67l-9 19',w.rate?'hot':'ghost')).join('')+
    vessel(43,289,166,89,w.sump/w.sumpMax)+text(123,337,fix(w.sump/1000)+' / 12 м³','value'));
  s+=path('M210 358h61V248h74M495 249h78V91h81','pipe')+pump(271,295,a)+pump(573,196,b);
  s+=text(271,402,'I · '+fix(a)+' л/мин','value')+rect(501,134,144,26,'body')+text(573,152,'II · '+fix(b)+' л/мин','small');
  s+=group('waterworks',text(420,32,'II   ОТСТОЙНИК','title')+text(420,56,'Туман  +'+fix(w.fog/2)+' л/мин','value')+
    path('M328 92l92 38 92-38 M328 100l92 38 92-38 M420 138v54 M345 99v81 M495 99v81')+
    vessel(345,191,150,121,w.raw/w.capacity)+hatch(345,293,150,16)+text(420,238,fix(w.raw/1000)+' / 24 м³','value')+
    path('M351 317v58m139-58v58M351 317l139 58m0-58-139 58')+hatch(338,375,164,9));
  s+=group('waterCut',text(728,32,'III   БАШНЯ','title')+vessel(654,82,144,106,w.level)+
    rect(669,122,114,27,'body')+text(726,141,fix(w.tower/1000)+' / 8 м³','value')+path('M648 76l78-24 78 24 M666 193l-18 181 M786 193l18 181 M676 193v181 M776 193v181')+
    Array.from({length:3},(_,i)=>path('M676 '+(194+i*60)+'l100 60h-100l100-60Z','thin')).join('')+hatch(637,374,178,10));
  s+=group('waterDesk',path('M798 160h78v194h48','pipe')+path('M860 230h32l-32 31h32Z',w.main?'hot':'fault')+
    text(875,116,w.bar.toFixed(2).replace('.',',')+' бар','value')+text(873,402,!w.main?'ЗАКРЫТО':w.burst?'ПРОРЫВ':'В ГОРОД',w.burst?'bad':'title'));
  const note=!live?'Нет питания насосов':w.burst?'Прорыв · утечка '+round(w.leak/2)+' л/мин':!w.main?'Задвижка закрыта':w.starved?'Перебои у потребителей':w.spill?'Перелив '+round(w.spill/2)+' л/мин':'Сток с крыш '+round(w.rain/2)+' л/мин';
  return [s,note+'   ·   '+(w.mode===2?'Насосы выключены':'Подпитка котла '+round(w.boiler)+' л')];
}
function gridSheet({grid,n}){
  const x=q=>470+(q.x-386)*1.14,y=q=>q.y<150?87:324;
  let s='';
  for(const l of grid.office.cables){
    const a=l.flow<0?l.b:l.a,b=a===l.b?l.a:l.b;
    const dx=x(b)-x(a),dy=y(b)-y(a),mx=x(a)+dx/2,my=y(a)+dy/2;
    const state=l.broken?'ОБРЫВ':l.open?'ОТКЛ.':Math.abs(l.flow)+' кВт';
    const c=l.broken?'fault':l.open?'ghost':l.flow?'hot':'';
    s+=path('M'+x(a)+' '+y(a)+'L'+x(b)+' '+y(b),c)+rect(mx-44,my-15,88,30,'body')+text(mx,my+6,state,l.broken?'bad':'small');
    if(l.flow&&!l.broken&&!l.open)s+='<g transform="translate('+(mx+dx*.17)+' '+(my+dy*.17)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')">'+path('M-6 -6L5 0 -6 6Z','lit')+'</g>';
  }
  for(const node of grid.nodes){
    const q=grid.office.plates.get(node.id)?.value||node;
    const u=x(q),v=y(q),active=q.id===n.id;
    s+=group('district-'+q.id,rect(u-104,v-59,208,118,active?'chosen':'body')+
      text(u,v-32,q.name,'title')+rule(u-97,v-19,194)+circle(u-73,v+7,12)+circle(u-73,v+20,12)+
      text(u+16,v+12,q.online?fix(q.output).replace(',0','')+' / '+fix(q.demand).replace(',0','')+' кВт':'БЕЗ ТОКА',q.online?'value':'bad')+
      rect(u-89,v+41,178,5)+rect(u-89,v+41,178*q.battery/q.limit,5,'lit')+
      text(u,v+30,(grid.office.route(2,q.id).fault?'нет связи':printTime(grid.office.plates.get(q.id)?.time||0))+' · '+round(q.battery/q.limit*100)+' %','small'));
  }
  return [s,n.name+' · выработка / запрос в кВт · '+n.work+' · '+(n.online?'под током':'отключено')];
}
function rail({north}){
  const stops=north.stops,all=[...north.trains,...north.freights];
  const sx=i=>116+i*158;
  let s='';
  for(const [i,b] of north.sections.entries()){
    const x=sx(i)+79,fault=circuitFault(b)|| (b.jam?'Крыло':b.relay?'Замок':'');
    s+=group('signalbox',path('M'+(x-66)+' 85h132',fault?'fault':b.owner?'hot':'')+
      text(x,60,b.code+' · '+(fault|| (b.owner?'№ '+b.owner.number:'свободен')),fault?'bad':'small'));
  }
  for(const [i,stop] of stops.entries()){
    const x=sx(i);
    s+=text(x,28,stop.name,'title')+path('M'+(x-32)+' 85h64l-12-10h-40Z')+path('M'+x+' 98V382','ghost');
  }
  for(const [i,d] of all.entries()){
    const y=131+i*56;
    const m=north.register.location(d);
    const u=m?sx(m.i)+(m.enroute?79*m.dir:0):0;
    const key=d.passenger?'rapid-'+i:'ride-'+d.slot;
    const status=m?printTime(m.time)+(m.enroute?' отпр.':' на ст.'):'Ждём вызова';
    if(!m){s+=text(33,y+6,'№'+d.number,'value','start')+text(929,y+6,status,'small','end');continue}
    s+=group(key,rule(36,y+25,868)+path('M116 '+y+'h632','ghost')+
      text(33,y+6,'№'+m.number,'value','start')+text(929,y+6,status,'small','end')+
      '<g transform="translate('+u+' '+y+') scale('+m.dir+' 1)">'+rect(-26,-10,51,17,'body')+path('M-22-6h23v9h-23ZM6-6h8v9H6ZM25-10l13 9-13 9Z',d.passenger?'lit':'hot')+circle(-16,10,4)+circle(13,10,4)+'</g>');
  }
  s+=text(470,410,'Знак между станциями — отправление подтверждено. Время последней записи справа.','small');
  return [s,'Северная дорога · '+printTime(north.now)+' · '+all.filter(d=>north.register.location(d)?.enroute).length+' на линии по донесениям'];
}
function heat({n}){
  const h=n.heat,w=n.water;
  let s=text(175,41,'I   КОТЕЛЬНАЯ','title')+text(175,68,'Подпитка '+round(w.boiler)+' / 400 л','value');
  s+=group('stoker',rect(74,146,205,186,'body')+path('M98 146v-39h32v39 M91 171h170v65H91Z M90 260h173v48H90Z')+
    Array.from({length:6},(_,i)=>path('M'+(109+i*27)+' 298q-14-12 0-28q14 15 0 28Z',h.fire?'hot':'')).join('')+
    hatch(58,332,236,14)+circle(176,206,21)+path('M176 206l13-10')+text(175,386,'Топка '+fix(h.fire)+' кВт','value'));
  s+=group('heatMain',path('M280 179h236v-65h120m-120 65v98h120 M280 292h274v44h82m-82-44V174h82','pipe')+
    pump(397,179,h.running)+text(389,138,fix(h.supply)+' °C','value')+text(389,324,fix(h.back)+' °C','value')+
    text(393,250,h.running?'Циркуляция':'Остановлен',h.running?'small':'bad'));
  for(const [i,label,t] of [[0,'ЖИЛЬЁ',h.home],[1,'ЦЕХ',h.shop]]){
    const y=72+162*i;
    s+=group('heat',rect(636,y,225,129,'body')+text(749,y+26,label,'title')+text(800,y+78,fix(t)+' °C','value')+
      Array.from({length:6},(_,j)=>rect(654+j*13,y+47,9,60)).join(''));
  }
  return [s,'За бортом '+fix(h.outside)+' °C · подано '+fix(h.delivered)+' кВт · ТЭН '+fix(h.coil)+' кВт · тепло дизеля '+fix(h.salvage)+' кВт'];
}

const sheets=[
  ['water','Вода',water,[['waterIntake','Водосбор'],['waterCut','Башня в разрезе'],['waterDesk','За пульт'],['pumpBox','Щиток']]],
  ['heat','Тепло',heat,[['stoker','Котельная'],['heatMain','Теплотрасса'],['waterDesk','Подпитка']]],
  ['power','Ток',gridSheet,[['generation','Генерация'],['span','ЛЭП'],['powerDesk','Диспетчерская'],['board','Щит сети']]],
  ['rail','Поезда',rail,[['signalbox','Диспетчерская'],['trimDesk','Устойчивость'],['driver','Вести экспресс'],['goodsbook','Товарное движение'],['skyrail','Паром']]],
  ...[['industry','Цехи'],['freight','Грузы'],['military','Гарнизоны'],['ports','Порты'],['signals','Связь'],['defence','ПВО']].map(([key,title])=>[key,title,null,[]])
];
const names=['Водоснабжение','Теплоснабжение','Объединённая сеть','Северная дорога','Производство','Перевозки','Военное снабжение','Журнал капитана порта','Телефон и радио','Планшет ПВО'];
export function drawingBook(host,board,network,visit){
  const grid=board.grid,north=network.north,book=document.createElement('dialog');
  book.id='drawings';book.setAttribute('aria-label','Папка дежурного');
  book.innerHTML=`<div class="drawing-head"><strong>Папка дежурного</strong><time></time><button data-entry="book">Журнал</button>
    <button data-fold aria-label="Закрыть чертежи" autofocus>✕</button></div>
    <div class="drawing-tabs">${sheets.map(([id,label],i)=>'<button data-plate="'+id+'"><small>'+String(i+1).padStart(2,'0')+'</small> '+label+'</button>').join('')}</div>
    <div class="dispatch-strip"></div><div class="daybook" hidden></div>
    <div class="sheet-frame"><div class="drawing-title"><strong></strong>
    <select aria-label="Район на чертеже">${grid.nodes.map(q=>'<option value="'+q.id+'">'+q.name+'</option>').join('')}</select>
    <button data-enlarge>Увеличить</button></div>
    <div class="sheet-pan"><svg viewBox="0 0 940 425" role="img"></svg></div>
    <div class="bill" hidden><div class="bill-index"></div><div class="bill-main"></div></div>
    <div class="drawing-caption"><span></span><b></b><button data-guide>Атлас</button></div></div>
    <div class="drawing-visits"></div>`;
  host.append(book);
  const el=k=>book.querySelector(k),paper=el('svg'),area=el('select');
  const desk=daybook(book,board,network),office=desk.o;
  const trade=industrySheets(book,board,network,visit,page);
  let i=0,last='',data='';
  function draw(){
    if(!book.open)return;
    office.tick(i>=4);
    const tag=office.version+'/'+north.register.updated+'/'+i+'/'+area.value+'/'+Math.floor(north.now*2)+'/'+grid.life.now;
    if(last===tag||paper.matches(':active'))return;
    last=tag;
    el('time').textContent=printTime(north.now);
    desk.draw(i,area.value);
    if(i>=4)return trade.draw();
    const [svg,caption]=sheets[i][2]({grid,n:office.plates.get(area.value)?.value||grid.byId[area.value],north});
    el('.drawing-caption span').textContent=caption;
    if(data===svg)return;
    data=svg;
    paper.innerHTML='<defs><pattern id="engraved" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7 7 0" class="thin"/></pattern></defs>'+svg;
  }
  function page(index){
    desk.reset();i=index;last='';
    trade.prepare(i);
    delete el('.drawing-visits').dataset.state;
    el('.bill').hidden=i<4;
    el('.sheet-pan').hidden=el('[data-enlarge]').hidden=i>=4;
    book.classList.toggle('ledger',i>=4);
    for(const [j,b] of book.querySelectorAll('[data-plate]').entries())b.setAttribute('aria-pressed',String(i===j));
    el('.drawing-title strong').textContent=names[i];
    el('.drawing-caption b').textContent='Лист '+String(i+1).padStart(2,'0')+' / '+sheets.length;
    area.hidden=i===3;
    paper.setAttribute('aria-label',names[i]);
    el('.sheet-pan').scrollLeft=0;
    el('.drawing-visits').innerHTML=sheets[i][3].map(([key,title])=>'<button data-site="'+key+'">'+title+' ↗</button>').join('');
    draw();
  }
  area.onchange=()=>{trade.reset();last='';draw()};
  book.addEventListener('nomad:sheet',e=>{
    if(e.detail==='leclerc'){
      if(i<4)page(5);
      if(!trade.note)trade.action('letter');
      return;
    }
    const next=sheets.findIndex(s=>s[0]===e.detail);
    if(next>=0){trade.reset();page(next)}
  });
  book.onclick=e=>{
    e.stopPropagation();
    const b=e.target.closest('button,[data-site]');
    if(!b)return;
    if(b.hasAttribute('data-guide')){
      document.dispatchEvent(new CustomEvent('nomad:guide',{detail:trade.note?'leclerc':trade.guide||sheets[i][0]}));
      return;
    }
    if(b.hasAttribute('data-fold')){book.close();return}
    if(b.hasAttribute('data-enlarge')){
      const big=book.classList.toggle('magnify');b.textContent=big?'Весь лист':'Увеличить';b.setAttribute('aria-pressed',String(big));return;
    }
    if(b.dataset.jump){
      book.close();
      visit(b.dataset.jump,b.dataset.area||area.value,i>=3,true);
      return;
    }
    if(b.dataset.entry||b.dataset.bill==='hold'){
      desk.action(b.dataset.entry||'hold');last='';draw();return;
    }
    if(b.dataset.bill)return trade.action(b.dataset.bill);
    if(b.dataset.plate){trade.reset();page(sheets.findIndex(s=>s[0]===b.dataset.plate));return}
    const k=b.dataset.site;
    if(!k)return;
    if(k.startsWith('district-')){area.value=k.slice(9);draw();return}
    book.close();visit(k,area.value,i===3);
  };
  return {draw,journal(){desk.action('book')},tick(){office.tick()},get active(){return book.open},open(view,forced,sector){
    trade.prepare(0);trade.reset();
    const direct=sheets.findIndex(([id,,render])=>id===forced&&render);
    const sheet=direct>=0?direct:forced&&forced!=='1'?trade.open(view,forced,sector):view==='rail'?3:['heat','stoker','heatMain'].includes(view)?1:
      ['waterworks','waterDesk','waterIntake','waterCut'].includes(view)?0:board.has(view)?2:trade.open(view,forced,sector)??i;
    area.value=['powerDesk','serviceBox','quarter','lowStation'].includes(view)?board.low.district:board.current;
    book.showModal();page(sheet);
  }};
}
