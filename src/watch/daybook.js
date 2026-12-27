import {Office,day,desks,penFor} from './office.js';
import {printTime} from '../rail/block.js';

const pad=x=>String(x).padStart(3,'0');
const button=(id,label,off=false)=>'<button data-entry="'+id+'" '+(off?'disabled':'')+'>'+label+'</button>';
const time=t=>t==null?'—':printTime(t);
function chart(line){
  const start=Math.max(0,Math.floor((line.now-110)/30)*30),length=150;
  const x=t=>147+4.96*(t-start),y=i=>30+36*i;
  const word=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
  const stroke=(x,y,u,v)=>'<path d="M'+x+' '+y+' L'+u+' '+v+'"/>';
  const labels=[];
  let body=line.stops.map((s,i)=>word(5,y(i)+4,s.name)+stroke(140,y(i),900,y(i))).join('');
  for(let t=start;t<=start+length;t+=5)body+=stroke(x(t),17,x(t),184)+(t%15?'':word(x(t)-17,202,printTime(t)));
  for(const [i,t] of [...line.trains,...line.freights].entries()){
    const inks=['#a03127','#235972','#2d704b','#8b5315','#614373'];
    const color=inks[i%inks.length];
    const path=(rows,plan=false)=>'<polyline points="'+rows.map(a=>x(a.time)+','+y(a.station)).join(' ')+'" stroke="'+color+'" '+(plan?'stroke-dasharray="4 5"':'stroke-width="2.2"')+'/>';
    if(t.passenger)for(let k=Math.floor(start/line.leg);k<=Math.floor((start+length)/line.leg);k++){
      body+=path(line.plan(i,k*line.leg).map(a=>({time:a.at,station:a.i})),true);
    }
    const marks=line.register.marks(t.passenger?'Э'+t.number:'Т'+t.slot,start-line.leg);
    body+=path(marks);
    for(const a of marks)if(a.time>=start)body+='<circle cx="'+x(a.time)+'" cy="'+y(a.station)+'" r="3.5" fill="'+color+'"/>';
    const last=marks.at(-1);
    if(last&&last.time>=start){
      let left=Math.min(891,x(last.time)+6);
      const top=y(last.station)+(t.passenger?-6:15);
      const free=pos=>!labels.some(q=>q.top===top&&Math.abs(q.left-pos)<36);
      for(let d=36;!free(left);d+=36){
        if(left+d<=891&&free(left+d)){left+=d;break}
        if(left-d>=144&&free(left-d)){left-=d;break}
        if(d>750)break;
      }
      labels.push({left,top});
      body+=word(left,top,'№'+last.number);
    }
  }
  return '<div class="string-chart"><svg viewBox="0 0 934 214" aria-label="График движения по донесениям"><defs><clipPath id="gridLimit"><rect x="142" y="12" width="761" height="174"/></clipPath></defs>'+body.replace(/<polyline/g,'<polyline clip-path="url(#gridLimit)"')+'</svg></div>';
}
function curves(o,p){
  const samples=o.history.get(p.id)||[];
  const [red,blue,unit]=[['Башня','Отстойник','м³'],['Подача','Обратка','°C'],['Выработка','Заявка','кВт']][p.i];
  const end=Math.max(60,Math.ceil(o.now/10)*10),start=end-60;
  const x=t=>83+13.5*(t-start),y=v=>111-v*86/limit;
  const limit=Math.max([25,100,60][p.i],...samples.flatMap(q=>q.values[p.i]));
  let grid='',paths='';
  for(let i=0;i<=6;i++){
    const t=start+10*i;
    grid+='<path d="M'+x(t)+' 15v101"/><text x="'+(x(t)-19)+'" y="133">'+time(t)+'</text>';
  }
  for(const a of [0,.5,1])grid+='<text x="15" y="'+(y(limit*a)+4)+'">'+Math.round(limit*a)+'</text><path d="M63 '+y(limit*a)+'h842"/>';
  for(const j of [0,1]){
    let d='',prev=-10;
    for(const q of samples)if(q.time>=start){
      const xy=x(q.time)+' '+y(q.values[p.i][j]);
      d+=(q.time-prev>6?'M':'L')+xy+'l1 0';prev=q.time;
    }
    paths+='<path d="'+d+'" style="stroke:'+(j?'#224978':'#a83925')+';stroke-width:2.6"/>';
  }
  return '<div class="string-chart"><small><b style="color:#a83925">━ '+red+'</b>　<b style="color:#224978">━ '+blue+'</b>　'+unit+' · по донесениям</small><svg viewBox="0 0 934 140">'+grid+paths+'</svg></div>';
}
export function daybook(book,board,network){
  const o=new Office(board.grid.life,network.north);
  const el=k=>book.querySelector(k);
  const page=el('.daybook'),strip=el('.dispatch-strip'),reg=o.north.register;
  let open=false,last='',train=0,index=0,key='',p,archive=0,lots=false;
  page.classList.add('ink-book');
  const tab=el('[data-entry=book]');
  const draw=(i=index,k=key)=>{
    index=i;key=k;
    if(!k&&i!==3)return;
    const target=i===3?'express'+train:k;
    p=o.select(i,target);
    const a=o.pending;
    const status=p.fault?'Нет связи · '+p.fault:p.time==null?'Ждём донесения':(i===8?'Пост связи':'Сводка')+' · '+time(p.time);
    const pending=a?'№ '+pad(a.no)+' · '+a.stage+' · '+a.p.source:'';
    const caption=(pending||status)+'   /   '+o.operator;
    if(strip.textContent!==caption)strip.textContent=caption;
    strip.classList.toggle('late',!!p.fault||!!a);
    const label=open?'К листу':a?'Вызов № '+pad(a.no):'Журнал';
    if(tab.textContent!==label)tab.textContent=label;
    if(!open)return;
    const sector=i===9&&k.startsWith('sector')?o.life.districts.rows[+k.at(-1)]:null;
    const raid=sector?.alert&&sector.wired?sector.raid:null;
    const slips=raid?.slips||[];
    const id=[i,k,train,sector?.manualFilter,slips.length,raid?.verified,p.time,p.fault,p.body,o.version,reg.hand,reg.updated,archive,Math.floor(o.now/5)].join('/');
    if(last===id||page.matches(':active'))return;
    last=id;
    const proposed=o.propose(p);
    const calls=a?'<strong>№ '+pad(a.no)+' · '+a.stage+' · '+a.p.source+'</strong><span>«'+a.text+'»</span>'+
      (a.stage==='Повтор'?button('sign','Повтор верен · подписать'):'')+button('cancel','Отбой'):
      button('ask','Вызвать пост',p.fault)+(proposed?button('order',proposed.title,p.fault):'');
    const rail=i===3;
    const jump=(m,label)=>{
      const dest=m.view||['waterDesk','stoker','powerDesk'][m.desk];
      if(!dest||!m.view&&!m.area)return label;
      const cab=/^(rapid|ride)-/.test(dest);
      return '<button class="journal-visit" data-jump="'+dest+'" data-area="'+(m.area||'')+'">'+
        (label||(cab?'В кабину':m.desk<3?'За пульт':'На место'))+' ↗</button>';
    };
    const station=jump({view:p.view,area:p.id,desk:i});
    const alert=rail&&o.journal.find(m=>m.desk===3&&m.type==='Устойчивость');
    const side=i===4||i===5?button('lots',lots?'К записям':'Партии леса',!!p.fault):rail?button('train','К № '+o.north.trains[1-train].number)+button('manual',reg.hand?'Дать график писарю':'Вести график самому'):'';
    const filter=sector?'<div class="filter-desk">'+button('filter',sector.manualFilter?'Сдать фильтр':'Принять фильтр')+
      (sector.manualFilter?button('verify','Свести в одну отметку',slips.length<2||raid?.verified||raid?.filter>=1):'')+
      (slips.length?'<span> H'+raid.number+'　'+slips.map(m=>time(m.time)+' '+m.name+' · '+m.range+' м').join('　/　')+'</span>':' Нет входящих донесений')+'</div>':'';
    const inventory=lots&&!p.fault;
    const record=inventory?o.life.logistics.timberReport():rail?reg.entries.slice().reverse():o.journal.filter(m=>m.desk==null||m.desk===i);
    if(archive>=record.length)archive=0;
    const pen=reg.entries.filter(m=>!m.drawn).length;
    const table=inventory?'<tr><th>Приёмщик</th><th>Бирка · путь леса</th></tr>':rail?'<tr><th>Станция</th><th>Событие</th><th>Принято</th><th>Поезд</th><th>График</th></tr>':
      '<tr><th>№</th><th>Время</th><th>Откуда</th><th>Запись</th><th>Принял</th></tr>';
    const lines=record.slice(archive,archive+6);
    if(!inventory)lines.reverse(); // Oldest at the top, like a ruled register.
    const rows=lines.map(m=>{
      const consist=rail&&(m.path.startsWith('Э')?'rapid-'+o.north.trains.findIndex(t=>t.number===m.number):'ride-'+m.path.slice(1));
      const row='<tr data-pen="'+penFor(m.by)+'"'+(m.type==='Подпись'?' class="handover"':'')+'>';
      return row+(inventory?'<td>'+m[0]+'</td><td class="route-record">'+m[1]+'</td></tr>':rail?
      '<td>'+o.north.stops[m.station].name+'</td><td>'+time(m.time)+' '+m.kind+'</td><td>'+time(m.received)+'</td><td>'+jump({view:consist},'№ '+m.number+' · в кабину')+'</td><td>'+(m.drawn?'✓':button('point-'+m.id,'Нанести'))+'</td></tr>':
      '<td>'+pad(m.n)+'</td><td>Д'+day(m.at)+' '+time(m.at)+(m.time+1<m.at?'<br>от '+time(m.time):'')+'</td><td>'+jump(m,m.from)+'</td><td><b>'+m.type+'</b> · '+m.body+'</td><td><i>'+m.by+'</i></td></tr>');
    }).join('');
    const title=['Водомерная ведомость','Журнал котельной','Ведомость нагрузки','График исполненного движения','Рапорт мастера','Ведомость отправок','Книга довольствия','Журнал капитана порта','Журнал соединений','Журнал воздушной обстановки'][i];
    const html='<div class="ledger-heading"><span>ЛА-МАНШ &nbsp; / &nbsp; '+desks[i]+'<strong>'+title+'</strong></span><i>День '+day(o.now)+'<br><em data-pen="'+penFor(o.operator)+'">'+o.operator+'</em></i></div>'+
      '<div class="carbon"><div><b>'+p.source+'</b> &nbsp; '+status+'</div>'+
      (p.body?'<div>'+p.body+'</div>':'')+'<div class="clerk-actions">'+(station||'')+calls+side+'</div>'+(alert?jump(alert,alert.from+' · '+alert.body):'')+filter+'</div>'+
      (i<3?curves(o,p):rail?chart(o.north)+'<small>Пунктир — расписание экспрессов. Сплошная — по станциям. Ждут нанесения '+pen+'.</small>':'')+
      '<div class="entries"><table>'+table+rows+'</table></div>'+
      '<div class="clerk-actions">'+button('older','Раньше',archive+6>=record.length)+button('newer','Позже',!archive)+
      button('plug',(o.lines.has(p.id)?'Подключить':'Вынуть штепсель')+' · '+p.name)+button('relief','Сдать смену',!!a)+
      button('copy',page.classList.contains('ink-book')?'Машинописная копия':'Подлинник')+'</div>';
    // Preserve live controls and the scroll position while new slips arrive.
    const frag=document.createElement('template');frag.innerHTML=html;
    const fields=[...frag.content.children];
    fields.forEach((f,j)=>{
      const prior=page.children[j];
      if(!prior)page.append(f);
      else if(!prior.isEqualNode(f)){
        const left=prior.scrollLeft,top=prior.scrollTop;
        prior.replaceWith(f);f.scrollLeft=left;f.scrollTop=top;
      }
    });
    while(page.children.length>fields.length)page.lastChild.remove();
  };
  function show(value){
    open=value;archive=0;lots=false;last='';book.classList.toggle('writing',open);
    page.hidden=!open;tab.setAttribute('aria-pressed',String(open));book.scrollTop=0;
    if(open)draw();
  }
  function action(cmd){
    if(cmd==='book')return show(!open);
    if(cmd==='hold'){show(true);cmd='order'}
    if(cmd==='lots')lots=!lots;
    if(cmd==='copy')page.classList.toggle('ink-book');
    if(cmd==='ask'||cmd==='order')o.send(p,cmd==='order');
    if(cmd==='sign')o.confirm();
    if(cmd==='cancel')o.cancel();
    if(cmd==='plug')o.pull(p.id);
    if(cmd==='relief')o.relieve();
    if(cmd==='older')archive+=6;
    if(cmd==='newer')archive=Math.max(0,archive-6);
    if((cmd==='filter'||cmd==='verify')&&index===9&&key.startsWith('sector')){
      const s=o.life.districts.rows[+key.at(-1)];
      s.command(cmd);
      if(cmd==='filter')o.log(s.n.name,s.manualFilter?'Фильтр принят вручную':'Фильтр сдан расчёту','Смена');
      o.tick(true,true);
    }
    if(cmd==='train')train=1-train;
    if(cmd==='manual')reg.hand=!reg.hand;
    if(cmd.startsWith('point-')){
      const m=reg.sign(+cmd.slice(6));
      if(m)o.log(o.north.stops[m.station].name,'№ '+m.number+' · '+m.kind+' '+time(m.time),'График');
    }
    if(!['older','newer','copy'].includes(cmd))archive=0;
    last='';draw();
  }
  return {o,action,draw,reset(){show(false)},get active(){return open}};
}
