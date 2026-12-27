import {cargo} from '../rail/logistics.js';
import {networkViews} from '../rail/network.js';
import {railViews} from './freight.js';
import {opticalViews} from './optics.js';
import {sandViews} from './quarry.js';
import {fuelPanel} from '../rail/refuel.js';
import {hornType} from '../rail/horn.js';
const button=(key,label)=>'<button data-ops="'+key+'">'+label+'</button>';
const view=(id,label)=>'<button data-view="'+id+'">'+label+'</button>';
const works=['cart','cartseat','glass','glasscut','glassfloor','glasshead','furnace'];
const special=['inspection17','jacqueline','flight17','aerodrome','lower','recovery','mechanic'];
const next={idle:'flight17',radio:'flight17',scan:'pby',dive:'surcouf',call:'lower',rescue:'storch',rope:'recovery',towing:'recovery',inspect:'inspection17',done:'inspection17'};
export const specialView=id=>networkViews.includes(id)||works.includes(id)||special.includes(id)||sandViews.includes(id)||opticalViews.includes(id)||railViews.includes(id);
export function opsPanel(service){
  const {watch:w,factory,command}=service.ops;
  const g=factory.run;
  function mission(){
    const t=Math.floor(w.age%18);
    switch(w.stage){
      case 'idle':return ['Борт 17 не отвечает','Эфир оборвался в грозу. Диспетчер записал «на восток», маяк принял другой сигнал.',button('begin','Принять вахту')];
      case 'radio':return ['Пеленг '+w.band+'° · '+(w.band===135?'«…семнадцатый… нижний…»':'помехи'),
        w.message||'Маяк на востоке, сигнал на 45° южнее. Шаг 15°.',button('left','−15°')+button('right','+15°')+button('fix','Дать курс')];
      case 'scan':return [w.window?'Просвет! Снимайте нижний маяк':'Catalina · до просвета '+(t<7?7-t:25-t)+' с',
        w.window?'Крыло у края полосы. Снимок нужен лодке.':w.message||'Дождитесь прохода над станцией.',button('expose','Снимок')];
      case 'dive':return ['«Сюркуф» · '+Math.round(w.depth||0)+' м · подход '+Math.max(0,Math.ceil(13-w.age))+' с',
        w.message||'Под крылом светится аварийный буй. Примите сигнал с глубины 28 м.',button('ping','Принять сигнал')];
      case 'call':return ['Нижняя станция · борт найден','Все живы. Радист со сломанной ногой, нужна санитарная машина.',button('evacuate','Вызвать Storch')];
      case 'rescue':return [w.status,w.rescued?'Радист на борту · посадка в Дувре':'Рейс 12 · ждём эвакуацию радиста',view('lower','Маяк')];
      case 'rope':return ['Радист в лазарете','Буксир готов забрать фюзеляж с нижней станции.',button('tow','Выбрать трос')];
      case 'towing':return ['На Порт-Авал · '+Math.ceil(30-w.age)+' с','Радист уверяет, что по приборам крылья были чистыми.',''];
      case 'inspect':return ['Акт осмотра · причина аварии',w.message||'На крыле прозрачная корка. В баках бензин, на лопастях следы вращения.',button('motor','Отказ моторов')+button('ice','Обледенение')];
      case 'done':return ['Борт 17 · дело закрыто','Под обшивкой нашли завтрашнюю газету. На первой полосе — ваш снимок маяка.',button('read','Развернуть газету')+button('begin','Повторить')+view('glass','Заказать стекло')];
    }
  }
  function display(id){
    const panel=basePanel(id);
    if(g.powered===false&&(works.slice(2).includes(id)||sandViews.includes(id)||opticalViews.includes(id))){
      panel[1]='Нет тока · Сеть → Потребители → Порт-Авал → Промышленность';
    }
    return fuelPanel(service.ops.network?.getTank?.(id),panel,button,view);
  }
  function basePanel(id){
    if(networkViews.includes(id)){
      const panel=service.ops.network.display(id,button,view);
      if(hornType(id))panel[3]+=button('horn','Гудок · V');
      return panel;
    }
    if(id==='jacqueline')return service.ops.hr.panel(button,view);
    if(railViews.includes(id)){
      const {p,route}=service.ops.freight,d=p.drive;
      const title={rail:'Дьеп — Булонь',railcab:'Будка машиниста',railcut:'Паровоз · разрез',orecar:'Рудный вагон'};
      const repair=p.repairDue!==null?'Бригада в пути · '+(p.repairDue-p.life.now)+' с':p.life.ledger.kits?'Сигналы погасли · можно вызвать бригаду':'Сигналы погасли · ждём ремкомплект';
      return [title[id],p.stopped?repair:d?d.status:p.cut?'Приказ остановиться у станции':'Рудный состав · по расписанию',
        (d?'Тормозной путь '+Math.ceil(d.stopping)+' м · ':'Шахта '+p.pit+' · ')+'вагон '+p.wagon+' · док '+p.stock+' · '+cargo(p.life.logistics.holds.picardyRail)+
        (p.cut?' · сигнал закрыт':' · уклон '+Math.round((d?.sign||1)*route.grade*1000)+'‰'),
        (p.stopped&&p.repairDue===null&&p.life.ledger.kits?button('rail-repair','Бригаду · −1 комплект'):'')+
        (d?button('rail-auto',d.auto?'Взять управление':'Сдать смену'):button('rail-take','Взять управление'))+
        button('rail-power','↑ Тяга')+button('rail-coast','X Выбег')+button('rail-brake','↓ Тормоз')+button('horn','Гудок · V')+button('rail-hold',d?.hold?'Открыть сигнал':'Закрыть сигнал')+
        view('railcab','В кабину')+view('railcut','Разрез')+view('rail','Снаружи')+view('orecar','Вагон')+view('pit','Шахта № 3')+view('railnet','Все поезда')+view('shunt','Манёвры')+view('express','Экспресс')+view('fort','Форты')];
    }
    if(opticalViews.includes(id)){
      const r=service.ops.optics.run,a=r.line;
      const task=!r.blank?(g.phase==='rack'?button('opt-load','Взять лист'):view('glasscut','Изготовить лист')):
        r.ready?button('opt-ship','Сдать на паром'):r.cooling?'':(r.open?'':button('opt-left','←')+button('opt-right','→')+button('opt-near','Фокус −')+button('opt-far','Фокус +'))+
        button('opt-fire',r.open?'Закрыть заслонку':'Открыть луч')+button('opt-cool','Охладить');
      return ['Гиперболоид · Г-2',r.status,r.blank?'Фокус '+r.focus+' м · нагрев '+Math.round(r.heat*100)+' % · рез '+Math.round(100*r.progress)+' %':
        'На молу '+a.windows+' · на пароме '+a.glassHold+' · в Булони '+a.filters,task+
        view('hyperboloid','Станок')+view('opticalcut','Разрез')+view('opticalseat','У пульта')+view('opticalglass','Стекло')+
        view('ferry','Паром')+view('industry','Котёл')+view('glasscut','К печи')];
    }
    if(sandViews.includes(id)){
      const r=service.ops.sands.run;
      const title={quarry:'Сент-Клер · белые пески',shovel:'Bucyrus 50-B',shovelcut:'Машинное отделение · 50-B',shovelcab:'Место машиниста · 50-B',
        decauville:'Decauville · 600 мм',skipcut:'Вагонетка № 8 · разрез',sandwinch:'Пост лебёдчика',sandbin:'Приёмная эстакада'};
      const control=(r.full?view('glasscut','Заказ на стекло'):!r.auto&&r.ready&&r.pressure>=.24?button('sand-step',r.action):!r.ready?button('sand-brake',r.brake?'Отпустить тормоз':'Тормоз'):'')+
        button('sand-auto',r.auto?'Взять управление':'Автосмена')+button('sand-fast',r.fast?'Экономный ход':'Полный пар');
      return [title[id],r.status,'Пар '+Math.round(r.pressure*100)+' % · песок '+g.sand+'/4 · доставлено '+r.delivered,control+
        view('quarry','Карьер')+view('shovel','50-B')+view('shovelcut','Разрез 50-B')+view('shovelcab','Из кабины')+
        view('decauville','Вагонетка')+view('skipcut','Разрез кузова')+view('sandwinch','У лебёдки')+view('sandbin','Бункер')+view('glasscut','К печи')];
    }
    if(id==='cart'||id==='cartseat'){
      const l=service.ops.freight.p.life.logistics;
      return ['Сент-Клер · тягач',l.cartStatus,'В экспедиции '+l.quay.glass+' · принято молом '+l.received+' · запас узлов '+l.life.renewal.store.parts,
        button('cart-hold',l.truckHold?'Открыть выезд':'Задержать выезд')+view('cart','Прицеп')+view('cartseat','За рулём')+
        view('glass','Стекольный цех')+view('repair','К получателю')+view('lingotto','Автозавод')];
    }
    if(works.includes(id)){
      const keys={idle:['charge','Засыпать шихту'],hot:['draw','Пуск валков'],pull:['speed',g.fast?'Замедлить':'Ускорить'],
        anneal:['cut','Резать горячим'],ready:['cut','Резать'],rack:['send','Сдать комплект'],crack:['charge','Переплавить бой']};
      return ['Сент-Клер · стекольный завод',g.status,'Песок '+g.sand+'/4 · сдано '+g.sent+' · бой '+g.scrap+' · топлива '+g.stock,
        (g.phase==='idle'&&!g.sand?'':keys[g.phase]?button('glass-'+keys[g.phase][0],keys[g.phase][1]):'')+view('cart','Доставка')+view('hyperboloid','Гиперболоид')+view('quarry','Карьер')+view('jacqueline','Отдел кадров')+view('glass','Фасад')+view('glasscut','Разрез')+view('glassfloor','У печи · 1-е лицо')+view('glasshead','У валков · 1-е лицо')+view('furnace','Ванна')+view('aerodrome','Аэродром')];
    }
    const s=service.air[id]?.state;
    const active=id===next[w.stage]||id==='flight17'||id==='recovery'&&w.stage==='inspect';
    const [status,note,actions]=mission();
    let controls=active?actions:'';
    if(id!==next[w.stage])controls+=view(next[w.stage],w.stage==='idle'?'Борт 17':'К заданию ↗');
    if(s&&id!=='storch'){
      controls+=({walrus:button('catapult',s.catapult?'На катапульту':'Пуск катапульты'),c30:button('escort',s.escort?'К «Шквалу»':'К авианосцу'),
        do26:button('explore',s.explore?'Набрать высоту':'Под облака'),bv141:button('survey',s.survey?'На маршрут':'Снять маяк')})[id]||'';
      controls+=button('power',s.power>.5?'Малый газ':'Полный газ')+button('cold',s.cloudTest?'Из тучи':'Ледяная туча')+button('heat',s.heater?'Выкл. обогрев':'Обогрев');
    }
    if(['storch','mechanic','aerodrome'].includes(id)){
      if(!w.index)controls+=button('dispatch','Выкатить');
      if(!w.block)controls+=button('close','Аварийная посадка');
      controls+=view('storch','Борт 12')+view('mechanic','Механик')+view('rapide','Пассажирский')+view('glass','Стекольный завод');
    }
    if(id!=='aerodrome')controls+=view('aerodrome','Аэродром');
    if(id!=='lower'&&w.stage!=='rescue'&&(s||special.includes(id)))controls+=view('lower','Нижний пост');
    const air=s?(s.stall?'Срыв! Дайте тягу':Math.round(s.speed)+' м/с')+' · лёд '+Math.round(s.ice*100)+' % · износ '+Math.round(s.wear*100)+' %':'';
    const ground=['aerodrome','mechanic','storch'].includes(id);
    const title={inspection17:'Мастерская · борт 17',flight17:'Борт 17 не отвечает',lower:'Нижний пост',aerodrome:'Дувр · ангар 12',mechanic:'Этьен · механик',recovery:'Спасательный буксир'}[id];
    return [title,active?status:ground?w.status:s?s.log[0]+' · '+s.crew:'',active?note:ground?
      (w.block?'Полоса закрыта · '+Math.ceil(w.block)+' с':w.runs+' рейсов · почта '+w.accepted+' · заправок '+w.fuel+' · стёкла '+g.sent):air,controls];
  }
  return {command(id,key){
    if(key==='rr-brake'&&railViews.includes(id))return service.ops.freight.command('brake');
    if(key.startsWith('rr-'))return service.ops.network.command(id,key.slice(3));
    const was=w.stage;command(id,key);
    if(w.stage!==was)return next[w.stage];
  },markup:id=>'<div class="ops">'+display(id)[3]+'</div>',
    refresh(id,host){
      if(!host.querySelector('.ops'))return;
      const [title,status,note,html]=display(id),box=host.querySelector('.ops');
      if(title)host.querySelector('.focus h2').textContent=title;
      if(status)host.querySelector('.focus span').textContent=status;
      if(note)host.querySelector('.purse').textContent=note;
      if(box.dataset.key!==html){box.innerHTML=html;box.dataset.key=html}
    }};
}
