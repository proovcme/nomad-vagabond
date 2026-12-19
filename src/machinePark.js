import {routes,exercises} from './park/routes.js';
import {MachineOrders,orders} from './machineOrders.js';
import {pumpPose} from './machineMotion.js';

const exhibits={
  ...routes,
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
      crank:['Кривошип','Два тёмных противовеса вращаются напротив пальцев шатунов.',[-22.4,2.69,6],[-18.7,4.21,12.41]],
      rod:['Штанга','Красная риска на подвеске должна подняться до красной полосы на рейке.',[-34.6,4.7,6],[-32.32,5.99,14.18]],
      rig:['Платформа','Привод питает промысел. Сравните выработку за смену до остановки и после пуска.']
    },
    source:'Lufkin · Уолтер Траут, 1925',url:'https://aoghs.org/technology/oil-well-pump/amp/',
    basis:'Станок-качалка с уравновешенным кривошипом превращает вращение в возвратно-поступательный ход насосных штанг.',
    fiction:'Размеры рычагов выбраны под нашу палубу. Положение вычисляется по длине шатунов. Скважина уходит в облака. Давление и подземная часть насоса не моделируются.'
  }
};
export function machinePark(host,traffic,select,speed,exit,world){
  const trip=exercises(world);
  const {life,ferry,machineTimes}=traffic;
  const ui=document.createElement('section');
  ui.id='machinePark';
  ui.innerHTML=`<div class="parkHead"><strong>Парк машин</strong><button data-park="routes">Рейсы →</button>
    <div class="parkList">${Object.entries(exhibits).map(([id,e])=>'<button data-exhibit="'+id+'" class="'+(e.actions?'routeTab':'museumTab')+'"><i>'+e.plate+'</i> '+e.title+'</button>').join('')}</div>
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
  function station(key){
    spot=key;
    select(trip.run?id==='post'?'carrier':'yard':id);
    ferry.inspect(trip.run?'':key);
    press('station',key);
    el('p').textContent=exhibits[id].stations[key][1];
  }
  function show(key){
    id=key;
    el('details').open=false;
    host.classList.add('park');
    trip.show(id);
    const e=exhibits[id];
    ui.classList.toggle('routeMode',!!trip.run);
    el('[data-park="routes"]').textContent=trip.run?'← Выставка':'Рейсы →';
    el('.telegraph').innerHTML=Object.entries(e.actions||{}).map(([k,title])=>'<button data-order="'+k+'">'+title+'</button>').join('');
    if(trip.run)speed(1);
    press('exhibit',id);
    el('b').textContent=e.type+' · '+e.title;
    el('.stations').innerHTML=Object.entries(e.stations).map(([k,[label]])=>'<button data-station="'+k+'">'+label+'</button>').join('');
    el('article').innerHTML='<h3>'+e.type+'</h3><div>'+e.basis+'</div><a target="_blank" rel="noopener" href="'+e.url+'">'+e.source+' ↗</a><h4>В мире «Бродяги»</h4><div>'+e.fiction+'</div>';
    if(e.extra){
      const a=document.createElement('a');a.textContent=e.extra[0]+' ↗';a.href=e.extra[1];a.target='_blank';a.rel='noopener';
      el('article').append(a);
    }
    station(Object.keys(e.stations)[0]);
  }
  function close(){
    const view=trip.run?id==='post'?'carrier':'yard':id;
    trip.show(null);
    host.classList.remove('park');id=spot='';
    el('details').open=false;
    select(view);
  }
  function action(e){
    const b=e.target.closest('button');
    if(!b)return;
    const {exhibit,station:key,pace,park}=b.dataset;
    if(park==='routes')show(trip.run?'ferry':'tow');
    if(exhibit)show(exhibit);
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
      const job=trip.run||jobs.jobs[id];
      set('[data-park="job"]',job&&(!trip.run||job.started)?(job.done?'Ещё раз':'Заново'):'Начать задание');
      set('.parkOrder span',(trip.run?routes[id].type:orders[id].name)+(job?' · '+job.hint:''));
      for(const b of ui.querySelectorAll('[data-exhibit]')){
        const done=!!(trip.cards[b.dataset.exhibit]?.run.done||jobs.jobs[b.dataset.exhibit]?.done);
        b.classList.toggle('completed',done);
      }
      const jog=el('[data-park="jog"]');
      const available=!!site?.stopped;
      if(jog.hidden===available)jog.hidden=!available;
      if(available)set('[data-park="jog"]',id==='rig'?'Проворот 15°':'Протяжка ½ м');
      let status;
      if(trip.run){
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
