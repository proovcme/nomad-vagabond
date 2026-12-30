import {installCivil} from '../civil/post.js';
import {windReport} from './strip.js';
import {flightLine} from './flightArt.js';
import {flightInput} from './cockpit.js';
import {nightRooms,nightViews} from './rooms.js';
import {headphones} from './receiver.js';
import {headquarters,commandViews} from './headquarters.js';
import {Sounding} from './probe.js';
import {Raid} from './raid.js';
import {battery} from './battery.js';
import {skyhook} from './skyhook.js';
import {scramble} from './sky.js';

const ranges=['rocket','probeCut','fwCut','silk','fw61','fwCab','hook'];
const keys=['civil','airCover','raidSite','bombCam',...Object.keys(nightViews),...commandViews,...ranges,'defence','heli','heliCab','mbv','mbvCut','mbvCab','chainHome','vnos','skyhook','radar','plotRoom','bombers','wing','interceptor'];
const has=id=>keys.includes(id);
const v=(k,label)=>'<button data-view="'+k+'">'+label+'</button>';
const b=(k,label,on=false,off=false)=>'<button data-war="'+k+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+label+'</button>';
export function homeGuard(world,views,life,service,host,audio,pier){
  const s=life.raid=new Raid(life),owned=[];
  const q=s.probe=new Sounding(life);
  const hq=headquarters(pier,views,owned);
  const station=s.fort.station.root;
  const {root,train,tower}=battery(station,views,owned);
  const scope=skyhook(root,views,owned),air=scramble(root,service.air.zveno,views,owned);
  const strip=flightLine(world,root,s,owned,views);
  let engine=false,shots=0,hits=0,guns=0,kills=0;
  const rooms=nightRooms(world,root,pier,views,owned,s),receiver=headphones(audio);
  owned.push(receiver);
  const nav=host.querySelector('nav [data-view=defence]');
  views.defence=[root,[-118,29,53],[-305,127,231]];
  let old='',alert=false,fire=-1,stage=0;
  function command(k){
    if(['fire','silk','send','pay','wind','stop','hook','assist'].includes(k)){
      q.command(k);
      if(k==='fire'&&!q.ready)audio?.playHeavyLaunch?.();
      return;
    }
    if(['sortie','wingRaid','controls','repeatCall','nightRaid','guide','focusEar','hornLeft','hornRight','radioLink'].includes(k))audio?.init?.();
    s.command(k);
    if(k==='phone'||k==='plot')audio?.playPing?.(.4);
  }
  const stick=flightInput(s,command);owned.push(stick);
  function panel(id,watch){
    if(ranges.includes(id)){
      const html=b('fire','Пуск',false,!q.ready||q.flying)+b('silk','Парашют',q.open,q.phase!=='rise'||q.age<7)+
        b('send','Вылет',q.flying,q.ready||q.flying)+b('assist','Автоэкипаж',q.auto)+
        b('pay','Травить',q.order>0,!q.flying)+b('stop','Стоп',false,!q.flying)+
        b('hook','Захват',q.caught,!q.open||!q.flying)+b('wind','Выбрать',q.order<0,!q.flying)+
        v('rocket','Ракета')+v('probeCut','Зонд в разрезе')+v('fwCut','Привод')+v('silk','Капсула')+v('fw61','Fw 61')+v('fwCab','В кабину')+v('hook','Лебёдка')+v('heli','ЦАГИ')+v('defence','ПВО');
      if(old!==html||!watch.querySelector('[data-war=assist]'))watch.innerHTML=old=html;
      const title={probeCut:'Зонд · барограф',fwCut:'Fw 61 · трансмиссия',rocket:'Метеопочта · ГИРД',silk:'Самописец',fw61:'Почтовый Fw 61',fwCab:'Пилот Fw 61',hook:'Подъём с воздуха'}[id];
      const readout=q.ready?'Пусков в запасе '+q.kits+' · лент '+q.samples:'Высота '+Math.round(q.y)+' м · ветер до '+q.wind.toFixed(1)+' м/с · до цели '+q.gap.toFixed(1)+' м';
      return [title,q.note,readout+' · трос '+q.length.toFixed(1)+' м'+(q.open?' · по высоте '+(q.h-q.length-q.y).toFixed(1)+' м':'')];
    }
    const w=s.watch;
    if(id==='apron'){
      const c=s.service;
      const html=v('nightCab','В кабину')+b('runwayLights',s.lights?'Погасить огни':'Дать огни',!!s.lights,!s.stores?.live)+
        b('handPump',c.hand?'Электронасос':'Ручной насос',c.hand)+v('filterRoom','К ПВО')+v('fuel','К «Фитилю»');
      if(old!==html||!watch.querySelector('[data-war=handPump]'))watch.innerHTML=old=html;
      return [nightViews[id],s.lineStatus+' · '+(!s.stores?.live?'Нет тока':s.lights?'Огни горят':'Полоса погашена')+' · горючее '+life.sites.boulogne.fuel,
        s.horizon.text||windReport(s.field)+(c.hand?' · ручной насос':'')];
    }
    if(id==='civil')return life.civil.panel(watch,b,v);
    if(id==='airCover'||id==='raidSite'||id==='bombCam'){
      const c=s.wave?.combat,air=id==='airCover',g=s.wave?.chosen,drop=id==='bombCam';
      const row=s.stations.find(b=>b.row.n.id===(s.siteId||'boulogne'))?.row;
      const key=b=>b.row.n.id;
      const places=s.stations.filter(b=>['dover','boulogne','yard'].includes(key(b)));
      const rescue=s.wave?.groups[0].asset;
      const links=drop?v(rescue?'civil':'raidSite','На землю')+v('airCover','За эскортом'):air?b('nextRaid','Другая группа')+v('bombers','Вороны')+v(rescue?'civil':'raidSite','На землю'):
        places.map(p=>b('observe:'+key(p),p.row.n.name,p.row===row)).join('')+v('airCover','За эскортом');
      const html=(!s.active?b('watchRaid','Наблюдать налёт'):'')+links+(drop||air?'':v('bombCam','Подвеска'))+v('nightCab','И-16');
      if(old!==html||!watch.querySelector('[data-view=nightCab]'))watch.innerHTML=old=html;
      const flight=c?.opponent;
      const sector=s.wave?.groups.find(q=>q.goal.row===row);
      if(drop&&sector?.asset)return ['Подвеска · '+sector.asset.name,sector.pendingBombs?'Сброс · в воздухе '+sector.pendingBombs:sector.outcome||'Группа '+sector.id,'Цель · '+row.n.name];
      const fromGround=sector?(sector.pendingBombs?'Сброс · в воздухе '+sector.pendingBombs:
        sector.outcome||sector.id+' · до цели '+Math.max(0,Math.ceil(sector.end-s.age))+' с'):'Дежурство';
      const report=row?.rebuild;
      return [drop?'Бомбовый отсек · '+row?.n.name:air?'Ястреб · '+(g?.id||'охрана'):row?.n.name+' · пост наблюдения',
        air&&flight?(flight.down?'Выбыл':flight.mode)+' · БК '+flight.ammo+' · пробоин '+flight.damage.hits:fromGround,
        air&&c?c.tally:[report?.describe('works'),report?.describe('command')].filter(Boolean).join(' · ')||'Цех и КП целы'];
    }
    const nightLinks=v('nightCab','И-16 · вылет')+v('apron','Стоянка')+v('chlDesk','CHL')+v('earDesk','Слух')+v('filterRoom','Фильтр')+v('vectorDesk','Наведение');
    if(nightViews[id]||s.night&&['interceptor','bombers'].includes(id)){
      const pilot=w.pilot;
      const air=pilot?v('interceptor','Снаружи')+v('bombers','Группа')+(s.wave?.combat?v('airCover','Эскорт')+v('raidSite','На землю'):''):'';
      const steer=s.wave?.combat?.spectator&&!s.result?b('sortie','Взлететь по тревоге'):pilot&&!s.result&&!pilot.loss?b('controls',pilot.manual?'Сдать управление':'За штурвал',pilot.manual)+b('repeatCall','Повторить'):'';
      const wave=s.wave;
      if(wave){
        const html=steer+b('nextRaid','Сменить цель')+b('radioLink','Радио',w.channel)+
          (wave.chosen.pending?b('takeRaid','Принять цель'):'')+nightLinks+air+v('sectors','Сектора')+v('hqBoard','Штаб');
        if(old!==html||!watch.querySelector('[data-war=nextRaid]'))watch.innerHTML=old=html;
        const msg=s.result?s.note:wave.combat?.report||pilot.loss||(!w.channel?'Приёмник выключен':!wave.connected?'Нет связи с КП':w.radio||w.message);
        return [nightViews[id]||'Ночной перехват',msg,wave.status+(wave.combat?' · БК '+wave.combat.ammo+' · '+wave.combat.tally+' · попаданий по нам '+pilot.damage.hits+' · '+(pilot.gear?'шасси выпущены':'шасси убраны'):'')+' · '+Math.round(pilot.y)+' м · '+Math.round(pilot.speed*3.6)+' км/ч'];
      }
      const ops=(!s.active?b('nightRaid','Ночной рейд'):s.result?'':b('mergePlot','Свести',w.joined,!w.pair||w.joined)+
        (s.night?b('guide','Навести',w.guide,!w.joined||!w.link)+b('holdCourse','Вручную',!w.guide,!w.pilot)+(w.pilot&&!w.guide?b('port10','−10°')+b('star10','+10°'):'')+b('auto','Дежурный',s.auto):''))+
        (id==='earDesk'||id==='mirrors'?b('hornLeft','−2°')+b('hornRight','+2°')+b('focusEar','Слушатель',w.follow):'')+
        (id==='chlDesk'||id==='chl'?b('scan',w.motor?'Стоп':'Пуск'):'')+b('radioLink','Радио',w.channel);
      const html=(!s.active?b('sortie','Боевой вылет')+b('wingRaid','Учения в воздухе'):'')+steer+ops+nightLinks+air+v('mirrors','Зеркала')+v('chl','Антенна')+v('shadowRock','Страж')+v('filterCut','Разрез')+v('hqBoard','Штаб')+v('radar','CH');
      if(old!==html||!watch.querySelector('[data-view=earDesk]'))watch.innerHTML=old=html;
      const title=nightViews[id]||(id==='interceptor'?'Сова · дозор':'Ночная группа');
      return [title,s.result?s.note:!s.active&&s.horizon.text?s.horizon.text:id==='nightCab'||id==='interceptor'?w.radio||s.lineStatus:w.message,
        !s.active&&id==='nightCab'?windReport(s.field):!s.active?'Дежурство · запустите ночной рейд':'До рубежа '+s.eta+' с · '+(w.shade?'Тень · '+w.shade:w.joined?w.fresh?'Трасса H'+s.sequence:'Связь с целью потеряна':w.pair||'Сбор донесений')];
    }
    const battery=['mbv','mbvCut','mbvCab'].includes(id);
    const orders=s.night?'':s.active&&!s.result?
      b('plot','Засечка',s.tracked,!s.echo||s.tracked)+b('phone','Донести',s.known,!s.visual||s.known)+
      b('alarm','Тревога',s.alert,s.alert||!(s.tracked||s.known))+
      b('scramble','Перехват',s.launch!==null,s.launch!==null||!s.alert||!s.known||s.eta<24)+
      b('salvo',s.cool?'Перезарядка':'Залп',s.eta<=16,!s.ready||!s.armed||!s.known||!s.alert||!!s.cool||!s.rounds)+
      b('auto','Дежурный',s.auto):s.active?'':b('raid','Налёт')+b('low','Низкий рейд');
    const pilot=id==='heli'||id==='heliCab';
    const staff=commandViews.includes(id);
    const link=staff?v('hqBoard','Планшет')+v('hqCut','Разрез')+v('hqOutside','Снаружи')+v('fair','На мол')+
      (s.active&&!s.result?b('darken',s.darken?'Снять затемнение':'Укрыть мол',life.fair.blackout,s.alert):''):'';
    const set=id==='radar'||id==='chainHome';
    const rdf=!set||s.tracked?'':s.rdf?b('sense',s.sense?'Дальность':'Пеленг')+b('ccw','−5°')+b('cw','+5°'):
      b('practice','Учебный налёт · ручной пеленг');
    const html=(s.night?'':rdf)+orders+link+nightLinks+v('sectors','Все сектора')+v('hq','Штаб Дувра')+(pilot?b('engine',s.scout.motor?'Заглушить':'Пуск',s.scout.motor)+b('rise','Набор')+b('hover','Висеть')+b('land','Сесть')+v('heliCab','Пилот'):'')+(battery?b('advance','К батарее')+b('power','Тяга')+b('coast','Выбег')+b('brake','Тормоз')+b('home','В депо')+v('mbvCut','Разрез')+v('mbvCab','В рубку'):'')+
      v('defence','ПВО')+v('chainHome','Chain Home')+v('radar','Экран')+v('vnos','ВНОС')+v('mbv','МБВ')+v('heli','ЦАГИ')+v('rocket','Ракеты')+v('skyhook','Лисицкий')+v('plotRoom','КП сектора')+v('wing','Звено')+
      (s.active?v('bombers','Группа'):'')+(s.active&&s.launch!==null?v('interceptor','И-Z'):'');
    if(old!==html||!watch.querySelector('[data-view=mbv]'))watch.innerHTML=old=html;
    const title={hq:'Штаб ПВО · Дувр',hqCut:'Зал связи · разрез',hqBoard:'Планшет группы',hqOutside:'Штаб над молом',heli:'ЦАГИ 1-ЭА',heliCab:'Наблюдатель ЦАГИ',mbv:'«Гром» · МБВ',mbvCab:'Пост машиниста',mbvCut:'Броневой пояс',skyhook:'Горизонтальный небоскрёб',vnos:'ВНОС · Дандженесс',radar:'Chain Home · развёртка',plotRoom:'КП сектора · Дандженесс',wing:'«Звено» Вахмистрова',interceptor:'Перехват · И-Z',bombers:'Воздушный дозор',chainHome:'Chain Home'}[id]||'Меловая ветка · ПВО';
    const target=s.active?(s.low?'Рейд':'Налёт')+' · '+s.eta+' с · отвернули '+s.repelled+'/'+s.flight.length:'Дежурство';
    const hint=!s.live?'Отключён Дувр':!s.armed?'Форт без снабжения':!s.active?'Два сценария · часы мира продолжают идти':s.result?'Группа уходит':!s.alert?(s.echo&&!s.tracked?'Снимите отметку':s.tracked||s.known?'Объявите тревогу':s.visual?'Телефон ВНОС':'Наблюдайте'):
      !s.known?'Подтвердите с ВНОС':s.launch===null&&s.eta>=24?'Поднимите звено':s.ready?s.eta<=16?'Ближняя зона · залп':'Огонь с 16 с':'Броневагон в пути';
    const note=s.night?w.message:staff?'В укрытии '+life.fair.sheltered+'/6 · '+hint:pilot?'Высота '+Math.round(s.scout.height)+' м · винт '+Math.round(100*s.scout.rpm)+' % · топливо '+Math.ceil(s.scout.fuel)+' с · снос '+s.scout.offset.toFixed(1)+' м':id==='radar'?(s.echo?'Дальность '+Math.round(s.distance)+' м':'Помехи · отметки нет'):battery?
      Math.round(s.car.speed*3.6)+' км/ч · '+s.rounds+' залпов · '+(s.car.at?s.car.here.name:Math.round(s.car.remaining)+' м'):hint;
    const fuel=pilot&&!s.scout.fuel&&!life.logistics.airfield.fuel;
    return [title,fuel?'Аэродром Дувра пуст. Горючее идёт из Булони.':s.note,target+' · '+note+(s.repair?' · ремонт '+Math.ceil(s.repair)+' с':'')];
  }
  const played=new WeakSet();
  const aloft={},pos=new BABYLON.Vector3();
  return {install({board,network,factory}){
    life.civil=installCivil(world,root,views,board,network,factory,owned);
  },has,stick,tap:(e,id)=>id==='radar'?scope.tap?.(e):rooms.tap(e,id),range:id=>ranges.includes(id),command,panel,update(dt,id){
    const wind=world.air.sample(tower.getAbsolutePosition(),world.simTime);
    rooms.coast.move(dt);strip(dt,id);
    life.civil?.project(root,dt);
    s.step(dt,wind.storm,wind.x);
    life.civil?.update(dt,id);
    const c=s.wave?.combat;
    if(c)for(const hit of c.bombs.impacts)if(!played.has(hit)){
      played.add(hit);
      BABYLON.Vector3.TransformCoordinatesFromFloatsToRef(hit.x,hit.y,hit.z,root.getWorldMatrix(),pos);
      const distance=BABYLON.Vector3.Distance(world.scene.activeCamera.position,pos);
      if(distance<1300)world.explosions?.spawn(pos,2.4);
      if(distance<540)audio?.playExplosion?.(.94/(1+distance/210));
    }
    const running=c&&dt>0&&!c.a.loss&&!c.a.landed&&c.a.fuel>0&&['nightCab','interceptor'].includes(id);
    if(running)audio?.setAircraftEngine?.(c.a.throttle,c.a.speed);
    else if(engine)audio?.setAircraftEngine?.(0,0,false,true);
    engine=running;
    if(c&&['nightCab','interceptor','bombers','airCover'].includes(id)&&dt){
      if(c.shots>shots)audio?.playGunshot?.('fighter');
      else if(c.incoming>guns)audio?.playGunshot?.('attacker');
      if(c.down>kills)audio?.playExplosion?.(.45);
      if(c.a.damage.hits>hits)audio?.playFlakCannon?.();
    }
    shots=c?.shots||0;guns=c?.incoming||0;kills=c?.down||0;hits=c?.a.damage.hits||0;
    rooms.update(id,world.simTime);receiver.update(s.watch,id,dt);
    if(!q.ready||q.flying){
      const probe=views.rocket[0];
      probe.computeWorldMatrix(true);
      pos.copyFrom(probe.getAbsolutePosition());
      world.air.sample(pos,world.simTime,aloft);
      const yaw=station.rotation.y+root.rotation.y,c=Math.cos(yaw),sn=Math.sin(yaw),x=aloft.x;
      aloft.x=x*c-aloft.z*sn;aloft.z=aloft.z*c+x*sn;
      q.step(dt,aloft);
    }
    const warning=s.active&&!s.result;
    if(warning!==alert){
      alert=warning;nav.textContent=alert?'⚠ Налёт':'ПВО';nav.classList.toggle('alarm',alert);
      if(alert){audio?.playRadioSquelch?.();fire=-1}
    }
    const last=s.bursts.at(-1),local=has(id);
    if(last&&fire!==last.at){fire=last.at;if(local&&dt<.5)audio?.playFlakCannon?.()}
    if(local&&s.result&&stage!==s.sequence){stage=s.sequence;if(s.damage)audio?.playExplosion?.(.66)}
    hq(s,world.simTime,id);
    train.update(s,id);scope(s,world.simTime,id);air.update(s,id,world.simTime);
    const f=s.fort;
    if(s.active&&s.alert&&!s.result&&f.sweep)f.post.rotation.y=Math.atan2(-154,74+(s.strike-s.age)*34);
  },dispose(){if(engine)audio?.setAircraftEngine?.(0,0,false,true);s.wave?.clear();air.restore();life.civil?.dispose();delete life.civil;owned.forEach(m=>m.dispose());root.dispose();delete life.raid}};
}
