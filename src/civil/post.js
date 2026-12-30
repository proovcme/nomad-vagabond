import {registerCargo} from './cargo.js';
import {registerFleet,shipReport} from './fleet.js';
import {registerTerrace} from './terrace.js';
import {CivilDefence} from './defence.js';
import {rescueScene} from './scene.js';

function loss(a,j){
  if(!j?.blocked)return '';
  if(a.effect)return a.effect;
  if(a.kind==='line')return 'Обрыв · '+Math.ceil(a.line.broken/(a.row.net.life.grid.repair===a.line?8:1))+' с';
  if(a.kind==='home')return 'Смена сокращена';
  if(a.id.startsWith('nord/'))return 'Станция закрыта';
  if(a.id==='landing'||a.id==='wharf')return 'Выгрузка остановлена';
  if(a.id.startsWith('pump/'))return 'Насосы остановлены';
  if(a.category&&!a.navy)return 'Ввод отключён';
  if(a.kind==='ship'){
    const qty=a.loaded?.()??a.vessel.hold?.lots;
    return 'Потеря хода · '+(qty?'в трюме '+qty:'порожнем');
  }
  if(a.section)return 'Перегон закрыт'+(a.section.owner?' · жезл № '+a.section.owner.number:'');
  if(a.kind==='command')return 'КП вне связи';
  return 'Выпуск остановлен';
}

export function installCivil(world,views,board,network,factory){
  const c=new CivilDefence(world,views,board,network,factory);
  registerFleet(c);registerCargo(c,world.channel.traffic.renewalBoat.quay);
  const aboard=new URLSearchParams(location.search).get('ship');
  if(aboard)c.current=c.fleet.find(a=>(a.id==='fleet/'+aboard||a.id==='ship/'+aboard)&&a.available())||c.current;
  const group=a=>a.category||(a.street?'street':a.kind);
  c.port=(island,city,rows)=>{
    for(const [block,list] of rows)registerTerrace(c,island,city,block,list);
    if(c.assets.some(a=>a.street))c.titles.street='Улицы';
  };
  const scene=rescueScene(world,views,c),s=c.life.raid;
  const front=()=>s.wave?.groups.find(g=>g.asset===c.current);
  function select(a){
    if(!a)return;
    c.current=a;
    const g=front();
    if(g){
      s.siteId=g.goal.row.n.id;
      if(s.wave.combat.spectator)s.wave.select(s.wave.groups.indexOf(g));
    }
  }
  c.board=id=>{
    if(id==='convoy'){
      const g=c.life.atlantic.active;
      const slot=g.hulls.findIndex(h=>h.disabled);
      id='ocean'+c.life.atlantic.groups.indexOf(g)+Math.max(0,slot>=0?slot:g.hulls.findIndex(h=>!h.lost));
    }
    select(c.fleet.find(a=>a.id==='fleet/'+id||a.id==='ship/'+id));
  };
  c.command=k=>{
    const j=c.calls.get(c.current.id);
    if(k==='rescue')c.current.followBoats=!c.current.followBoats;
    if(k==='tow'||k==='transfer')c.current.salvage?.order(k);
    if(k.startsWith('ship-'))c.current.navy?.order(k.slice(5));
    if(k==='dispatch'&&j)c.service.dispatch(j);
    if(k==='auto')c.service.auto=!c.service.auto;
    if(k==='alarm'&&front()&&!front().outcome)c.service.warn(c.current);
    if(k==='line'&&c.current.line)c.life.grid.command('mend-'+c.current.line.i);
    if(k==='next'){
      const items=[...new Set([...(s.wave?.groups.map(g=>g.asset).filter(Boolean)||[]),
        ...Array.from(c.calls.values(),v=>v.site)])];
      select(items[(items.indexOf(c.current)+1)%items.length]);
    }
    if(c.titles[k]||k==='street'){
      const list=c.assets.filter(a=>group(a)===k&&(!a.available||a.available()));
      select(list[(list.indexOf(c.current)+1)%list.length]);
    }
  };
  let saved='',addresses;
  function streetIndex(){
    if(addresses)return addresses;
    const list=document.createElement('select');
    list.className='civil-address';list.setAttribute('aria-label','Адрес объекта');
    list.add(new Option('Все адреса…',''));
    const districts=new Map();
    for(const site of c.premises){
      const label=site.row.n.name+' · '+(site.category||group(site)==='street'&&'Улицы'||'Основные объекты');
      if(!districts.has(label)){
        const block=document.createElement('optgroup');block.label=label;
        list.append(block);districts.set(label,block);
      }
      districts.get(label).append(new Option(site.name,site.id));
    }
    list.onchange=()=>{
      if(list.value)select(c.assets.find(a=>a.id===list.value));
      list.value='';
    };
    return addresses=list;
  }
  c.panel=(watch,b,v)=>{
    const a=c.current,j=c.calls.get(a.id),g=front(),engine=c.service;
    const more=c.calls.size||s.wave?.groups[0].asset;
    const assigned=g&&!g.outcome;
    const calls=engine.teams.filter(e=>!e.call&&!e.returning).length;
    const n=a.navy;
    const helm=n?.active;
    const job=a.salvage;
    const support=helm&&job?.phase==='distress'?
      (!job.tow?b('civil:tow','Буксир'):'')+(!job.transfer&&a.loaded()?b('civil:transfer','Снять груз'):''):'';
    const controls=n?support+(!n.lost?b('civil:ship-watch',n.auto?'Автовахта':'Ручная вахта',n.auto):'')+
      (helm&&!n.lost?(!n.sealed?b('civil:ship-seal','Задраить'):'')+(!n.boost?b('civil:ship-boost','Резерв'):'')+
        (!n.light?b('civil:ship-ballast','Сбросить балласт'):'')+(!n.evacuating?b('civil:ship-boats','Шлюпки'):''):'')+
      (helm&&n.tug<0&&(!n.lost||n.rafts)?b('civil:ship-tug','Вызвать «Шмель»'):''):'';
    const html=(!s.active&&!helm?b('civilRaid','Начать налёт'):'')+
      (more?b('civil:next','Другой адрес'):'')+
      controls+(n?.evacuating&&n.pending&&!n.lost?b('civil:rescue',a.followBoats?'К кораблю':'За шлюпками'):'')+
      (assigned&&!j&&a.people?b('civil:alarm','Эвакуация'):'')+
      (j?.heat?b('civil:dispatch',j.engines.length?'Подмога':'Выслать расчёт',false,!calls||j.engines.length>=2):'')+
      (a.line?.broken?b('civil:line','Обходчики',false,!!c.life.grid.repair):'')+
      (!n?b('civil:auto',engine.auto?'Автовызов':'Вручную',engine.auto):'')+
      (assigned?v('bombCam','Подвеска'):'')+(helm?'':v('nightCab','И-16'))+
      ((!s.active||!more)?Object.entries(c.titles).map(([k,t])=>b('civil:'+k,t+(group(a)===k?' ›':''),k===group(a))).join(''):'');
    if(saved!==html||!watch.querySelector('[data-war^="civil:"]')){
      watch.innerHTML=saved=html;
      if(!s.active&&c.premises)watch.append(streetIndex());
    }
    const phase=g?.pendingBombs?'Сброс · в воздухе '+g.pendingBombs:assigned?g.id+' · до цели '+Math.max(0,Math.ceil(g.end-s.age))+' с':g?.outcome;
    if(n){
      const [state,orders]=shipReport(a,j);
      if(job){
        const holds=['Трюм '+a.loaded(),job.loaded?'Лихтер '+job.loaded:'',job.saved?'Сдано '+job.saved:'',
          job.lost?'Утрачено '+job.lost:''].filter(Boolean).join(' · ');
        return [a.name,(!helm&&phase?phase+' · ':'')+state,
          (helm&&!n.lost?job.status+' · ':'')+holds+(helm?' · '+orders:'')];
      }
      return [a.name,(!helm&&phase?phase+' · ':'')+state,orders];
    }
    const status=[j?.stage,loss(a,j),phase].filter(Boolean).join(' · ');
    const water=a.area.water;
    const note=j?[j.heat?'Огонь '+Math.ceil(j.heat)+' %':'',j.engines.length?'Расчётов '+j.engines.length:'',
      a.people?'В укрытии '+Math.floor(j.sheltered)+'/'+a.people:'',j.water?'Подано '+Math.round(j.water)+' л':'',
      j.heat?'Башня '+Math.round(water.tower)+' л':'',!a.mount?a.row.rebuild.describe(a.kind):''].filter(Boolean).join(' · '):
      s.active?'Свободно расчётов '+calls+' из '+engine.teams.length+' · аварий '+c.calls.size:
      'Повторное нажатие меняет адрес · свободно расчётов '+calls;
    return [a.name,status||'Пост гражданской обороны · '+a.row.n.name,note];
  };
  c.update=(dt,id)=>{c.tick(dt);scene.frame(id,dt)};
  c.dispose=()=>{
    for(const j of c.calls.values())if(j.blocked)j.site.close(false);
    for(const s of Object.values(c.life.sites))s.evacuated=0;
    c.releaseShips();scene.dispose();
  };
  return c;
}
