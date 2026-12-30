import {registerTerrace} from './terrace.js';
import {CivilDefence} from './defence.js';
import {rescueScene} from './scene.js';

function loss(a,j){
  if(!j?.blocked)return '';
  if(a.kind==='line')return 'Обрыв · '+Math.ceil(a.line.broken/(a.row.net.life.grid.repair===a.line?8:1))+' с';
  if(a.kind==='home')return 'Смена сокращена';
  if(a.kind==='ship'){
    const qty=a.loaded?.()??a.vessel.hold?.lots;
    return 'Потеря хода · '+(qty?'в трюме '+qty:'порожнем');
  }
  if(a.section)return 'Перегон закрыт'+(a.section.owner?' · жезл № '+a.section.owner.number:'');
  if(a.kind==='command')return 'КП вне связи';
  return 'Выпуск остановлен';
}

export function installCivil(world,root,views,board,network,factory,owned){
  const c=new CivilDefence(world,views,board,network,factory);
  c.port=(island,city,rows)=>{
    for(const [block,list] of rows)registerTerrace(c,island,city,block,list);
    if(c.assets.some(a=>a.street))c.titles.street='Улицы';
  };
  const scene=rescueScene(world,views,c,owned),s=c.life.raid;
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
  c.command=k=>{
    const j=c.calls.get(c.current.id);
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
      const list=c.assets.filter(a=>k==='street'?a.street:a.kind===k&&!a.street);
      select(list[(list.indexOf(c.current)+1)%list.length]);
    }
  };
  let saved='';
  c.panel=(watch,b,v)=>{
    const a=c.current,j=c.calls.get(a.id),g=front(),engine=c.service;
    const more=c.calls.size||s.wave?.groups[0].asset;
    const assigned=g&&!g.outcome;
    const calls=engine.teams.filter(e=>!e.call&&!e.returning).length;
    const html=(!s.active?b('civilRaid','Начать налёт'):'')+
      (more?b('civil:next','Другой адрес'):'')+
      (assigned&&!j&&a.people?b('civil:alarm','Эвакуация'):'')+
      (j?.heat?b('civil:dispatch',j.engines.length?'Подмога':'Выслать расчёт',false,!calls||j.engines.length>=2):'')+
      (a.line?.broken?b('civil:line','Обходчики',false,!!c.life.grid.repair):'')+
      b('civil:auto',engine.auto?'Автовызов':'Вручную',engine.auto)+
      (assigned?v('bombCam','Подвеска'):'')+v('nightCab','И-16')+
      ((!s.active||!more)?Object.entries(c.titles).map(([k,t])=>b('civil:'+k,t+((a.street?'street':a.kind)===k?' ›':''),k===(a.street?'street':a.kind))).join(''):'');
    if(saved!==html||!watch.querySelector('[data-war="civil:auto"]'))watch.innerHTML=saved=html;
    const phase=g?.pendingBombs?'Сброс · в воздухе '+g.pendingBombs:assigned?g.id+' · до цели '+Math.max(0,Math.ceil(g.end-s.age))+' с':g?.outcome;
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
    scene.dispose();
  };
  return c;
}
