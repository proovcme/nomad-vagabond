import {craft,Watch} from './park/serviceFleet.js';
import {routes,exercises} from './park/routes.js';
import {MachineOrders,orders} from './machineOrders.js';
import {pumpPose} from './machineMotion.js';

const serviceCards=Object.fromEntries(Object.entries(craft).map(([id,v])=>{
  const y=v.centre,l=v.length;
  const stations={outside:['Снаружи',v.caption,[0,y,0],[l*.38,y+l*.23,l*.85]],
    section:['Разрез',v.caption,[0,y,0],[0,y+l*.02,l*.96]]};
  v.rooms.forEach(([label,x,y,w,h,note],i)=>{
    const z=id==='airship'&&i===1?9:0;
    if(id==='surcouf'&&i===1){stations.room1=[label,note,[27,2.15,5.5],[46,17,29]];return}
    stations['room'+i]=[label,note,[x,y,z],[x+w*.06,y+h*.16,z+Math.max(w*.83,h*1.71)]];
  });
  return [id,{...v,stations,type:v.name,service:true}];
}));
const exhibits={
  ...routes,
  ...serviceCards,
  ferry:{
    title:'Чайка',type:'Пассажирский паром',plate:'01',
    stations:{
      ferry:['Снаружи','Задержите паром и посмотрите, как у причала меняется смена.'],
      ferryCut:['Разрез','Снят ближний борт. Под салоном видны дизель и электрогенератор.',[0,.13,0],[3,1.25,18.7]],
      diesel:['Машины','Красный маховик на общем валу. Справа от него генератор питает шесть моторов.',[.02,-1.47,-.67],[.97,-.84,2.87],true],
      stern:['Винты','Два маршевых винта включаются после вертикального взлёта. У причала они стоят.',[9.8,-1.39,0],[16.4,.15,3.54]],
      saloon:['Салон','Сходня опускается до посадки. Двери закрываются перед отходом.',[-2.63,1.26,1.14],[-6.94,1.61,1.38],true],
      wheelhouse:['Рубка','Слева — сходня и подъёмные винты. Справа — высота и поворот штурвала.',[-6.73,4.14,1],[-4.53,4.54,1.21],true]
    },
    source:'Fire Fighter · 1938',url:'https://www.americasfireboat.org/about-fireboat-museum-history',
    basis:'У пожарного судна заимствован принцип дизель-электрической передачи. Дизель вращает генератор, ток идёт к гребным электромоторам.',
    fiction:'Корпус длиной 19,5 м, один шестицилиндровый дизель и полёт на четырёх подъёмных винтах придуманы для Ла-Манша. Траектория задана расписанием. Обороты условные.'
  },
  mine:{
    title:'Рудокоп',type:'Многочерпаковая драга',plate:'02',
    stations:{
      mine:['Снаружи','Проследите за полным ковшом от железной жилы до верхнего барабана.'],
      mineCut:['Разрез','Крышка привода снята. Малая шестерня делает три оборота на оборот верхнего барабана.',[-1.54,13,3.57],[-1.49,13.43,6.53]],
      dig:['Забой','На нижнем повороте пустые ковши захватывают породу.',[32,-9,0],[44,-4,18]],
      drum:['Барабан','Остановите привод во время разгрузки. Упавшая порода продолжит скользить по лотку.',[-2,12,0],[-10,17,13]],
      chute:['Баржа','У лотка нет двигателя. Камень разгоняется на уклоне и падает в трюм.',[-5,7,10],[14,15,20]]
    },
    source:'Драга № 4 · Parks Canada',url:'https://parks.canada.ca/lhn-nhs/yt/klondike/culture/lhn-nhs-drague4-dredge4',
    basis:'На драге 1912 года цепь из 66 ковшей подавала породу в приёмный бункер. В Клондайке из неё вымывали золото.',
    fiction:'Здесь добывают железную руду. Укороченная цепь несёт 38 ковшей. Лоток идёт прямо в баржу, а понтоны висят на воздушных винтах. Запас считается партиями.'
  },
  rig:{
    title:'Стальной остров',type:'Штанговый насос',plate:'03',
    stations:{
      pump:['Качалка','Поставьте на малый ход. За один оборот кривошипа штанга поднимется и опустится.',[-28,3.54,6],[-25.2,13.61,18.43]],
      rigCut:['Разрез','Большое колесо редуктора сидит на валу кривошипа. Остановите привод и включите проворот по 15°.',[-22.13,2.15,7.94],[-22,2.42,9.78]],
      crank:['Кривошип','Два тёмных противовеса вращаются напротив пальцев шатунов.',[-22.4,2.69,6],[-18.7,4.21,12.41]],
      rod:['Штанга','Красная риска на подвеске должна подняться до красной полосы на рейке.',[-34.6,4.7,6],[-32.32,5.99,14.18]],
      rig:['Платформа','Привод питает промысел. Сравните выработку за смену до остановки и после пуска.']
    },
    source:'Lufkin · Уолтер Траут, 1925',url:'https://aoghs.org/technology/oil-well-pump/amp/',
    basis:'Станок-качалка с уравновешенным кривошипом превращает вращение в возвратно-поступательный ход насосных штанг.',
    fiction:'Размеры рычагов выбраны под нашу палубу. Положение вычисляется по длине шатунов. Скважина уходит в облака. Давление и подземная часть насоса не моделируются.'
  }
};
// Local eye and target follow the same frame as the working mechanism.
const stations={
  surcouf:[[-29,6.37,1.27],[-4.67,11.42,1.27],'С ходового мостика видна носовая башня. Для выдачи разведчика всплывите.'],
  submarine:[[-15,2.84,.49],[-3.76,6.37,.49],'Смотрите вдоль лееров в нос. При погружении облака закроют горизонт.'],
  airship:[[-58,-16,3],[-36.71,-12.1,.42],'С носового поста гондолы следите за движением облаков.'],
  tanker:[[-26,4.44,0],[-7.04,6.82,0],'Перед вами переходный мостик над цистернами.'],
  mine:[[-3.92,11.41,1.36],[-8.23,11.94,4.52],'С поста у лотка следите за ковшами.'],
  rig:[[-28,5.26,6],[-24,1.63,10.43],'С палубы промысла видно работу балансира.'],
  tow:[[7,1.37,0],[3.91,3.47,1.19],'С кормового поста видно, как выбирают конец.'],
  crane:[[0,2.1,0],[-2.64,1.64,2.18],'С места стропальщика контролируйте высоту крюка.'],
  post:[[0,2.25,-8],[0,3.1,-1.06],'За козырьком передней кабины. Следите за обрезом палубы.']
};
for(const [id,e] of Object.entries(exhibits)){
  if(stations[id]){
    const [target,eye,note]=stations[id];
    e.stations.first=['От первого лица',note,target,eye,true];
  }else (e.stations.wheelhouse||e.stations.pilot)[0]='Рубка · от первого лица';
}
export function machinePark(host,traffic,select,speed,exit,world,service){
  const trip=exercises(world);
  const {life,ferry,machineTimes}=traffic;
  const ui=document.createElement('section');
  ui.id='machinePark';
  ui.innerHTML=`<div class="parkHead"><strong>Парк машин</strong><button data-park="routes">Рейсы →</button><button data-park="service">Флот</button>
    <button data-park="driver">Управлять поездом</button><button data-park="railnet">Поезда</button><button data-park="fort">Форты</button>
    <div class="parkList">${Object.entries(exhibits).map(([id,e])=>'<button data-exhibit="'+id+'" class="'+(e.service?'serviceTab':e.actions?'routeTab':'museumTab')+'"><i>'+e.plate+'</i> '+e.title+'</button>').join('')}</div>
    <button data-park="world">В мир</button><button data-park="exit" aria-label="В меню">×</button></div>
    <details><summary>Как устроено</summary><article></article></details>
    <div class="parkFoot"><div class="parkOrder"><button data-park="job"></button><span></span><button data-park="jog" hidden></button></div><div class="stations"></div><div class="telegraph"></div><div class="parkInfo"><div><b></b><p></p><output></output></div>
    <div class="lever"><button data-park="toggle"></button><div class="clockButtons">
    <button data-pace="0">Пауза</button><button data-pace="0.2">⅕×</button><button data-pace="1">1×</button><button data-pace="4">4×</button></div></div></div></div>`;
  host.append(ui);
  const el=q=>ui.querySelector(q);
  const jobs=new MachineOrders();
  let id='',spot='';
  const press=(group,key)=>ui.querySelectorAll('[data-'+group+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[group]===key)));
  const {rig,dredger}=world.channel.industry;
  function covers(key){
    rig.group.gearbox.cut(key==='rigCut');
    dredger.group.gearbox.cut(key==='mineCut');
  }
  function station(key){
    covers(key);
    spot=key;
    select(trip.run?id==='post'?'carrier':'yard':id);
    if(service.ships[id])service.ships[id].overhead=false;
    if(service.ships[id])service.ships[id].cut(key!=='outside'&&key!=='first');
    else ferry.inspect(trip.run?'':key);
    press('station',key);
    el('p').textContent=exhibits[id].stations[key][1];
  }
  function show(key){
    service.ships[id]?.cut(false);
    id=key;
    if(id==='surcouf'&&service.ships[id].run.time===0)service.ships[id].run.order='hold';
    el('details').open=false;
    host.classList.add('park');
    trip.show(id);
    const e=exhibits[id];
    ui.classList.toggle('routeMode',!!trip.run||!!e.service);
    ui.classList.toggle('serviceMode',!!e.service);
    el('[data-park="service"]').textContent=e.service?'← Выставка':'Флот';
    el('[data-park="routes"]').textContent=trip.run?'← Выставка':'Рейсы →';
    el('.telegraph').innerHTML=Object.entries(e.actions||{}).map(([k,title])=>'<button data-order="'+k+'">'+title+'</button>').join('');
    if(trip.run||e.service)speed(1);
    press('exhibit',id);
    el('b').textContent=e.type+' · '+e.title;
    el('.stations').innerHTML=Object.entries(e.stations).map(([k,[label]])=>'<button data-station="'+k+'">'+label+'</button>').join('');
    el('article').innerHTML='<h3>'+e.type+'</h3><div>'+e.basis+'</div><a target="_blank" rel="noopener" href="'+e.url+'">'+e.source+' ↗</a><h4>В мире «Бродяги»</h4><div>'+e.fiction+'</div>';
    if(e.extra){
      const a=document.createElement('a');a.textContent=e.extra[0]+' ↗';a.href=e.extra[1];a.target='_blank';a.rel='noopener';
      el('article').append(a);
    }
    station(e.service?'section':Object.keys(e.stations)[0]);
  }
  function close(destination){
    covers('');
    service.ships[id]?.cut(false);
    const view=trip.run?id==='post'?'carrier':'yard':id;
    trip.show(null);
    host.classList.remove('park');id=spot='';
    el('details').open=false;
    select(destination||view);
  }
  function action(e){
    const b=e.target.closest('button');
    if(!b)return;
    const {exhibit,station:key,pace,park}=b.dataset;
    if(park==='driver'||park==='railnet'||park==='fort')return close(park);
    if(park==='service')show(exhibits[id].service?'ferry':'surcouf');
    if(park==='routes')show(trip.run?'ferry':'tow');
    if(exhibit)show(exhibit);
    const ship=service.ships[id];
    if(b.dataset.order&&ship)ship.run.order=b.dataset.order;
    if(b.dataset.order&&trip.run){
      const a=trip.run;
      if(!a.done&&!a.failure&&routes[id].enabled(a,b.dataset.order)){
        if(!a.started){a.started=true;speed(1)}
        a.command(b.dataset.order);
      }
    }
    if(key)station(key);
    if(pace)speed(+pace);
    if(park==='job'){
      if(ship){ship.run=new Watch(id);speed(1);return}
      if(trip.run){trip.restart();speed(1);return}
      jobs.start(id);
      station(({mine:'drum',rig:'pump',ferry:'ferryCut'})[id]);
      speed(id==='rig'?.2:1);
    }
    if(park==='jog'&&life.sites[id]?.stopped){
      traffic.jog(id);
    }
    if(park==='world')close();
    if(park==='exit')exit();
    if(park==='toggle'){
      if(id==='ferry')life.aval.toggleDeparture(life);
      else life.toggleMachine(id);
    }
  }
  return {show,close,action,dispose:trip.dispose,
    frame(dt){trip.frame(dt,spot)},
    get target(){return trip.root(spot)},
    get active(){return !!id},
    get view(){return exhibits[id]?.stations[spot]},
    get enclosed(){return !!this.view?.[4]},
    update(rate,now){
      jobs.update(traffic,now);
      if(!id)return;
      const f=life.aval,site=life.sites[id];
      const set=(q,s)=>{if(el(q).textContent!==s)el(q).textContent=s};
      const ship=service.ships[id];
      const job=ship?.run||trip.run||jobs.jobs[id];
      set('[data-park="job"]',ship?'Заново':job&&(!trip.run||job.started)?(job.done?'Ещё раз':'Заново'):'Начать задание');
      set('.parkOrder span',(ship?craft[id].order:trip.run?routes[id].type:orders[id].name)+(job?' · '+job.hint:''));
      for(const b of ui.querySelectorAll('[data-exhibit]')){
        const done=!!(service.ships[b.dataset.exhibit]?.run.done||trip.cards[b.dataset.exhibit]?.run.done||jobs.jobs[b.dataset.exhibit]?.done);
        b.classList.toggle('completed',done);
      }
      const jog=el('[data-park="jog"]');
      const available=!!site?.stopped;
      if(jog.hidden===available)jog.hidden=!available;
      if(available)set('[data-park="jog"]',id==='rig'?'Проворот 15°':'Протяжка ½ м');
      let status;
      if(ship){
        status=ship.run.status+(id==='tanker'?' · '+life.bunker.report:'');
        for(const b of ui.querySelectorAll('[data-order]')){
          const pressed=String(b.dataset.order===ship.run.order);
          if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
        }
      }else if(trip.run){
        const a=trip.run,e=routes[id],active=e.active(a);
        for(const b of ui.querySelectorAll('[data-order]')){
          const k=b.dataset.order;
          const disabled=a.done||!!a.failure||!e.enabled(a,k);
          if(b.disabled!==disabled)b.disabled=disabled;
          const pressed=String(active.includes(k));
          if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
        }
        status=a.status;
      }else if(id==='ferry'){
        set('[data-park="toggle"]',f.detained?'Разрешить отход':f.sailing?'Задержать у причала':'Задержать рейс');
        status=ferry.drive.rpm+' об/мин · '+f.report(life.now);
      }else{
        set('[data-park="toggle"]',site.stopped?'Пуск привода':'Стоп привода');
        const state=site.stopped?'Стоп':site.reason||(!life.working(id)?'Перерыв':'В работе');
        const value=id==='mine'?'38 ковшей · руда '+site.ore:'Подвеска '+(Math.floor(pumpPose(machineTimes.rig*1.46).height*100)/100).toFixed(2).replace('.',',')+' м · топливо '+site.fuel;
        status=state+' · '+value+' · добыто за сутки '+site.productionToday;
      }
      set('output',(rate?'':'Пауза · ')+status);
      if(!el('[data-pace="'+rate+'"][aria-pressed=true]'))press('pace',String(rate));
    }
  };
}
