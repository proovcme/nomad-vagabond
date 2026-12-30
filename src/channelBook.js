import {worldMenu} from './worldMenu.js';
import {tesla} from './tesla/index.js';
import {boulevard} from './blanche/index.js';
import {midnight} from './midnight/index.js';
import {helmTrials} from './park/helm.js';
import {districts} from './districts/index.js';
import {pierFair} from './fair/index.js';
import {homeGuard} from './guard/post.js';
import {oceanStation} from './ocean/station.js';
import {underPort} from './under/port.js';
import {provision} from './watch/malt.js';
import {switchboard} from './watch/switchboard.js';
import {nightWatch,channels} from './watch/episode.js';
import {drawBook,route,report} from './watch/economyBook.js';
import {hornType,blow} from './rail/horn.js';
import {watchController} from './watch/controller.js';
import {cabViews} from './rail/equipment.js';
import {channelCamera,railDesks} from './channelCamera.js';
import {railNetwork,networkViews} from './rail/network.js';
import {railViews} from './flight17/freight.js';
import {specialView,opsPanel} from './flight17/panel.js';
import {lastRepair} from './refit/repair.js';
import {repairYard,yardKeys} from './repairYard/yard.js';
import {rotorWorks} from './rotorWorks/factory.js';
import {eastPier} from './park/eastPier.js';
import {lookout} from './park/lookout.js';
import {channelCraft,airNames,seaNames} from './park/channelCraft.js';
import {craft} from './park/serviceFleet.js';
import {machinePark} from './machinePark.js';
import {earlyPort} from './shore/earlyPort.js';
import {registerAddresses} from './civil/addresses.js';
import {buildings,avenue,byId} from './shore/addresses.js';
import {fourthHistory} from './rescue/scenery.js';
import {railHistory} from './calais/scenery.js';
import {convoyPhase,letterText,escortDuty} from './atlanticLine.js';
import {soundingCycle} from './channelFleet.js';
import {channelFlight} from './channelFlight.js';
import {channelSight} from './channelSight.js';
import {channelReel} from './channelReel.js';
import {channelRadio} from './channelRadio.js';
import {newspaper} from './channelPaper.js';
import {updateNearClouds} from './nearClouds.js';
import {weatherChart} from './weatherChart.js';
import {weatherName,windText} from './channelAir.js';
import {settlements,mealPrice,portTime,tenderPosition,commodities} from './channelLife.js';
import {startChannelLife} from './channelTraffic.js';

const pictures={dover:'dover-town',boulogne:'boulogne-town',mine:'dredger',rig:'oilfield'};
const port=id=>settlements[id].name;
const clock=t=>portTime(t).clock;
const subjects={ocean:'Облачный океан',civil:'Гражданская оборона',raidSite:'Воздушный налёт',airCover:'Истребители сопровождения',bombCam:'Подвеска «Ворона»',apron:'Булонь · стоянка И-16',nightCab:'За штурвал И-16 · перехват',chlDesk:'Chain Home Low · ночной рейд',earDesk:'Слушатель Денжа',filterRoom:'Фильтрационная комната',vectorDesk:'Наведение по радио',chainHome:'Chain Home · Дандженесс',radar:'Приёмная RDF',balance:'Служба устойчивости',trimDesk:'Пульт устойчивости',trimCut:'Компенсатор в разрезе',trimScope:'Оптический пост',waterworks:'Водокачка',waterIntake:'Водосбор',waterCut:'Водонапорная башня в разрезе',waterDesk:'Пульт водокачки',quarter:'Квартальные сети',lowStation:'Трансформаторная подстанция',serviceBox:'Домовой щиток',powerDesk:'Энергодиспетчерская',rockbase:'Основание Хоннефа',honnef:'Башня Хоннефа',ringcut:'Кольцевой генератор',highdesk:'Пост на 240 м',highlift:'Подъёмник Хоннефа',electric:'Электричка',emucab:'Кабина NORD Z',emucut:'Разрез NORD Z',pantograph:'Пантограф',oiltrain:'Цистерны',oilcab:'Кабина № 82',oilcut:'Разрез № 82',pour:'Эстакада налива',substation:'Тяговая подстанция',subcut:'Разрез ТП',subdesk:'Пульт ТП',windfleet:'Ветряки островов',pneurail:'Колёса Мишелины',kempmagnet:'Подвеска Кемпера',micheline:'Мишелина',michcab:'Кабина Мишелины',michcut:'Разрез Мишелины',kemper:'Дорога Кемпера',kempcab:'Кабина Кемпера',kempcut:'Разрез Кемпера',skyrail:'Летучий паром',skyhelm:'Рубка парома',skylock:'Стык',skycut:'Разрез парома',tesla:'Тесла',blanche:'Бульвар Бланш',rouge:'Мулен Руж',midnight:'Город на ходу',sectors:'Сектора ПВО',lights:'Освещение',goldIsland:'Гарин',orders:'Промышленность',nightTrain:'Ночной экспресс',hq:'Штаб ПВО',defence:'ПВО',fair:'Народный мол',jonah:'Кит «Иона»',rocket:'Ракеты',generation:'Генераторы',span:'ЛЭП',heat:'Тепло',descent:'Под облака',cabaret:'Кабаре',power:'Стройка',harvest:'Еда',meridian:'411 кГц',flight17:'Борт 17',railnet:'Поезда',goods:'Товарные',signalbox:'Диспетчерская',fort:'Форты',glass:'Стекло',surcouf:'Флот',akron:'Авиация',airship:'Дирижабли',industry:'Здания',yard:'Верфь',town:'Порт-Авал',mine:'Рудокоп',rig:'Стальной остров',dover:'Дувр',boulogne:'Булонь',
  cruiser:'Бродяга',carrier:'Авианосец',ore:'Крот',fuel:'Фитиль',feeder:'Ласточка',coaster:'Сухогруз',rail:'Рудный состав',tower:'Башня Татлина'};

export function observeChannel(world,camera,exit,audio,enterBuilding,startPark=false){
  startChannelLife(world);
  const history=railHistory(world);
  const traffic=world.channel.traffic,{life,people}=traffic;
  const {rig,dredger}=world.channel.industry;
  const B=BABYLON,V=B.Vector3,line=world.airLine;
  const {yard}=world.channel;
  const {homes,patrol}=traffic;
  const {root,carriage,balloon,colossus}=traffic.fleet;
  const ocean={convoy:'Конвой',escort:'Эсминец',flagship:'Флагман',wake:'По следу',packet:'Почта',pilotboat:'Буксир',wharf:'Мол',customs:'Разгрузка'};
  const fourth=fourthHistory(world);
  if(fourth)ocean.fourth='Светляк';
  const {atlantic,sky}=traffic;
  const refit=lastRepair();
  const cruiser={cruiser:'Бродяга',hangar:'Ангар',winch:'Подъёмник',balloon:'Зонд',boatswain:'Боцман'};
  const fleet={carrier:'Авианосец',deck:'Палуба',patrol:'Патруль',cockpit:'Экипаж',duty:'Вахта',colossus:'Линкор',flotilla:'Эскадра'};
  const service=channelCraft(world);
  const network=service.ops.network=railNetwork(world,history,service.views,audio);
  life.logistics.works=service.ops;life.logistics.courier=service.courier;
  const ops=opsPanel(service);
  const edition=document.createElement('dialog');
  edition.className='edition17';
  edition.innerHTML='<div class="dateline">ЛА-МАНШ · ЭКСТРЕННЫЙ ВЫПУСК · <b></b></div><h2>Борт 17 найден</h2><canvas width="640" height="340"></canvas><p>Все пассажиры живы. Радист доставлен в Дувр. На вопрос, откуда у редакции снимок, фотограф попросил перезвонить вчера.</p><button>Сложить газету</button>';
  edition.querySelector('button').onclick=()=>edition.close();
  const seat=lookout(world,service);
  const east=eastPier(world,audio);
  const factory=rotorWorks(world,audio);
  const buildingShip=new URLSearchParams(location.search).get('build')==='1';
  const renewal=repairYard(world,service.ships.tanker,buildingShip);
  const shore={yard:'Верфь',slip:'Стапель',ferry:'Паром',wheelhouse:'Рубка',mill:'Прокат',landing:'Причал',cinema:'Кино',mail:'Почта',town:'Площадь',cafe:'Кафе',post:'Моро',hotel:'Гостиница',homes:'Жильё'};
  const {halls}=traffic.pier;
  const pierViews={beacon:'Ярусный маяк',pontoon:'Аэропочта'};
  let pierCut='';
  const views={...service.views,
    beacon:[halls.beacon.root,[0,30,0],[54,59,86]],
    pontoon:[halls.pontoon.root,[0,10,0],[26,33,40]],
    ...Object.fromEntries(Object.entries(yard.views).map(([id,v])=>[id,[yard.root,v.at,v.eye]])),
    birds:[sky.root,[0,0,5],[10,8,26]],
    packet:[atlantic.packet,[0,1.9,0],[-13,9,16]],
    convoy:[atlantic.centre,[23,13,-46],[-69,78,156]],
    escort:[atlantic.escort,[0,5,0],[-87,42,100]],
    flagship:[atlantic.centre,[1,7,0],[-41,23,56]],
    wake:[atlantic.centre,[31,0,0],[121,33,76]],
    pilotboat:[atlantic.tug,[0,3,0],[-20,12,-30]],
    wharf:[atlantic.root,[-52,2,-157],[-149,160,-268]],
    customs:[atlantic.root,[-53,8,-117],[-74,24,-86]],
    cruiser:[root,[-13,4,0],[-132,63,167]],
    hangar:[root,[-22,4.91,1],[-5,6.11,4.67]],
    boatswain:[root,[8.62,3.68,6.12],[7.54,4.21,7.51]],
    colossus:[colossus,[-15,7,0],[-177,73,-197]],
    carrier:[patrol.carrier,[-14,6,-18],[-108,158,148]],
    deck:[patrol.carrier,[38,19,0],[101,37,-35]],
    duty:[patrol.carrier,[32.7,19.58,10.03],[30.15,20.4,6.05]],
    flotilla:[patrol.carrier,[-15,-21,0],[-282,278,416]],
    pit:[traffic.pit.root,[0,6,7],[20,12,-16]],
    mail:[traffic.news.boat,[0,1.35,0],[12,7,16]],
    wheelhouse:[traffic.ferry.boat,[-6.73,4.14,1],[-4.53,4.54,1.21]],
    ferry:[traffic.ferry.boat,[0,1.5,0],[16,10,21]],
    industry:[traffic.ferry.boiler.root,[0,1.72,0],[4.2,5.25,10.8]],
    mill:[traffic.ferry.mill,[0,2.1,-3],[17,14,24]],
    landing:[traffic.ferry.quay,[0,2,-3],[-19,12,23]],
    mine:[dredger.group,[6,-5,4],[55,38,96]],
    rig:[rig.group,[0,16,-7],[-103,68,-132]],
    dover:[line.quays[0].root,[-38,6,0],[-132,63,78]],
    boulogne:[line.quays[1].root,[-38,6,0],[-127,57,-79]],
  };
  if(fourth)views.fourth=fourth.view;
  if(history)views.calais=history.view;
  const host=document.createElement('section');
  host.id='observer';
  host.classList.toggle('pinned',new URLSearchParams(location.search).get('panels')==='1');
  host.innerHTML='<header><div class="masthead"><b id="watchTitle">Ла-Манш</b><span id="obsTime"></span></div>'+
    '<div class="rates">'+[0,1,4,16].map(n=>'<button data-rate="'+n+'">'+(n?n+'×':'Пауза')+'</button>').join('')+'</div>'+
    '<div class="quickTools"><button id="unfoldWatch" aria-expanded="false">Вахта</button><button id="obsFly"></button><button id="obsPlans" title="Папка дежурного и журнал">Папка</button><button id="obsPark">Машины</button>'+
    '<button id="moreTools" aria-controls="worldTools" aria-expanded="false">Ещё ▾</button><button id="closeSheet">Закрыть</button><button id="obsExit">Меню</button></div></header>'+
    '<div class="cameraModes" id="worldTools" hidden><div class="tools"><button id="obsNight" data-grid="moon">Ночь</button>'+
    '<button id="obsPower" data-grid="board">Энергосеть</button><button id="obsPaper">Газета</button><button id="obsWeather">Погода</button><button id="obsBook">Экономика</button></div>'+
    '<div class="cameraTools"><button id="obsFilm">Кинохроника</button><button data-view="convoy" id="obsConvoy">Конвои</button><button data-view="birds" id="obsBirds">Птицы</button>'+
    '<button id="obsStorm" title="Перенести грозовой фронт сюда">Гроза</button><button id="obsHide" title="Вернуть панели можно щелчком по сцене">Без панелей · H</button></div></div>'+
    '<div id="newsPanel" hidden></div><div id="weatherPanel" hidden></div><div class="orbital" aria-label="Обзор в 3D"></div>'+
    '<div id="obsLedger" hidden><div><div class="switchboard" hidden></div><h2>Портовая ведомость</h2><button data-grid="ledgerBoard">Энергосеть и стройка ↗</button><button data-sheet aria-expanded="false">Логистика · показать поставки ↓</button><section class="waybill" hidden></section><div class="ports">'+
    Object.entries(settlements).map(([id,meta])=>'<button data-card="'+id+'"><img src="assets/encyclopedia/plates/'+pictures[id]+'.webp" alt=""><h3>'+meta.name+' ↗</h3><section></section></button>').join('')+
    '</div><h3>Пути сообщения</h3><div class="connections">'+
    [...(fourth?[['fourth','Западный проход · «Светляк»']]:[]),...(history?[['calais',history.label]]:[]),['ore','Дувр ⇄ Рудокоп · «Крот» · вахта, руда и провизия'],['fuel','Булонь ⇄ Стальной остров · «Фитиль» · вахта, топливо и хлеб'],
    ['express','Ла-Аг — Булонь · островной экспресс'],['shunt','Барфлёр · манёвры'],['fort','Дозор · береговые и летающие форты'],
    ['flight17','Борт 17 не отвечает'],['glass','Сент-Клер · листовое стекло'],['hyperboloid','Гиперболоид · раскрой стекла'],['quarry','Белые пески · 50-B и узкоколейка'],['jacqueline','Жаклин Буфонидэ · отдел кадров'],['tanker','Стальной остров ⇄ Булонь · танкер «Мазут»'],['supply','Булонь ⇄ Порт-Авал · «Репер» · прокат, узлы и топливо'],['reliant','Булонь → Порт-Авал · Stinson · авиаремкомплекты'],['rapide','Дувр ⇄ Булонь · Dragon Rapide · пассажирская линия'],['feeder','Дувр ⇄ Булонь · «Ласточка» · мука и запчасти'],['rail','Дьеп → Булонь · рудный состав'],['pit','Дьеп · шахта № 3 и погрузка'],
    ['convoy','Атлантика → Дувр · конвои'],['wharf','Дувр · Западный мол и таможня'],
    ['cruiser','Крейсер «Бродяга» · плавучая мастерская'],['colossus','Линкор «Колосс» · эскадра'],
    ['carrier','Авианосец «Чайка» · палубная вахта'],['patrol','Метеопатруль · за бипланом'],
    ['ferry','Булонь ⇄ Порт-Авал · паром «Чайка» · пассажиры и металл'],['mail','Остров печати ⇄ Порт-Авал · «Стриж» · газеты и письма']].map(([id,line])=>
      '<button data-view="'+id+'">'+line+' ↗</button>').join('')+'</div><div class="tenders"></div><div class="stocks"></div>'+
    '<p>Мельнице нужны зерно, топливо и запчасти из Дувра. Хлеб из местной муки везут на промыслы. Перед обедом касса выдаёт до двух жетонов и ещё один за выпуск продукции. Чем меньше еды, тем дороже обед. Если обед пропущен, на работу выходит половина смены.</p><div class="guide">Выберите поселение, затем имя. Точка отмечает дежурного. Вращайте вид мышью, приближайте колесом. Пробел — пауза, M — ведомость.</div></div><aside></aside></div>'+
    '<footer><div class="focus"><div><h2></h2><span></span><div class="purse"></div></div><button id="windReport"></button><div class="watch"></div></div>'+
    '<nav aria-label="Обзор мира"></nav></footer>';
  const destinations=worldMenu(host,{...subjects,driver:'Управлять поездом',factory:'Винтовые заводы',well:'Туманный колодец',shunt:'Маневровый локомотив',convoy:'Конвои',birds:'Птицы',ferry:'Паром «Чайка»',wheelhouse:'Рубка «Чайки»',express:'Островной экспресс',repair:'Ремонтный мол'});
  host.append(edition);
  document.body.append(host);
  const $=selector=>host.querySelector(selector);
  const book=$('#obsLedger'),surface=$('.orbital');
  const board=switchboard(world,life,views,host,audio);
  if(new URLSearchParams(location.search).get('night')==='1')board.command('night');
  const food=provision(world,views,life);
  const episode=nightWatch(world,life,views,audio);
  const abyss=oceanStation(world,views,life,service,audio);
  const lower=underPort(world,views,life,audio);
  const fair=pierFair(world,views,life,homes.dover,audio);
  const guard=homeGuard(world,views,life,service,host,audio,fair.base);
  const helm=helmTrials(world,service,renewal);
  const lab=tesla(world,life,views,audio);
  const street=boulevard(world,life,views,audio);
  const cityTrain=midnight(world,life,views,audio);
  const region=districts(world,life,views,host,audio,homes,board);
  const special=id=>id==='ocean'||lab.has(id)||street.has(id)||cityTrain.has(id)||region.has(id)||fair.has(id)||guard.has(id)||lower.has(id)||board.has(id)||food.has(id)||channels.includes(id);
  function openGrid(){
    if(book.hidden)toggleBook();
    board.open(true);$('#obsBook').textContent='Экономика';
  }
  const radio=channelRadio(host,life);
  const controller=new AbortController();
  let selected='mine',person=null,rate=1,previous=1,zoom=1,azimuth=0,elevation=0,stamp=-1;
  factory.mount(host,controller.signal,()=>{zoom=1;azimuth=elevation=0;stamp=-1});
  function rescueLink(id){
    return ['ore','fuel','tanker','supply','coaster','convoy'].includes(id)?
      '<button data-hull="'+id+'">Живучесть</button>':'';
  }
  function renewControls(){
    $('.watch').innerHTML=renewal.controls()+rescueLink(selected);
    zoom=1;azimuth=elevation=0;stamp=-1;
  }
  renewal.mount(host,controller.signal,renewControls);
  function speed(n){
    if(n)previous=n;
    rate=n;
    world.weather.accelerated=n>1;
    for(const button of host.querySelectorAll('[data-rate]'))button.setAttribute('aria-pressed',String(+button.dataset.rate===n));
  }
  const watchDesk=watchController({host,board,network,region,radio,current:()=>selected,select,speed,exit,openGrid,
    prepare(){destinations.close();if(rolling)film(false)},horn:()=>blow(audio,selected)});
  const {drawings,plans,driver}=watchDesk;
  const park=machinePark(host,traffic,select,speed,exit,world,service);
  const focus=new V();
  const panel=$('#weatherPanel');
  const news=$('#newsPanel'),paper=newspaper(news,life);
  let survey=null,room=0;
  const tower=world.channel.tower;
  function togglePaper(){
    if(radio.open)radio.toggle();
    if(!panel.hidden)toggleWeather();
    if(!book.hidden)toggleBook();
    news.hidden=!news.hidden;
    $('#obsPaper').textContent=news.hidden?'Газета':'Закрыть';
    $('#obsPaper').setAttribute('aria-expanded',String(!news.hidden));
    host.classList.toggle('reading',!news.hidden);
    if(!news.hidden)paper.open();
    stamp=-1;
  }
  const weather=weatherChart(panel,world,traffic,p=>{
    let label='Ла-Манш',near=Infinity;
    for(const i of world.air.islands){
      const d=Math.hypot(p.x-i.p.x,p.z-i.p.z);
      if(d<near&&d<i.rx*1.6){near=d;label=i.name}
    }
    for(const site of [rig,dredger]){
      if(Math.hypot(p.x-site.group.position.x,p.z-site.group.position.z)<100)label=site.name;
    }
    if(label==='Винтовые заводы')return select('factory');
    survey={target:new V(p.x,p.y,p.z),label};
    select('survey');
  });
  function toggleWeather(){
    if(radio.open)radio.toggle();
    if(!news.hidden)togglePaper();
    if(!book.hidden)toggleBook();
    panel.hidden=!panel.hidden;
    $('#obsWeather').textContent=panel.hidden?'Погода':'Закрыть';
    $('#obsWeather').setAttribute('aria-expanded',String(!panel.hidden));
    host.classList.toggle('reading',!panel.hidden);
    if(!panel.hidden)weather.open(focus);
  }
  function toggleBook(){
    if(radio.open)radio.toggle();
    if(!news.hidden)togglePaper();
    if(!panel.hidden)toggleWeather();
    board.open(false);book.hidden=!book.hidden;
    $('#obsBook').textContent=book.hidden?'Экономика':'Закрыть';
    $('#obsBook').setAttribute('aria-expanded',String(!book.hidden));
    host.classList.toggle('reading',!book.hidden);
    stamp=-1;
  }
  const reel=channelReel(life,people,sky);
  const flight=channelFlight(host,camera,controller.signal);
  function fly(on){
    if(on){film(false);if(renewal.walking){renewal.leaveWalk();renewControls()}if(seat.active)select(selected)}
    flight.set(on);stamp=-1;
  }
  const escort={route:null};
  let rolling=false,courierGround=false;
  function film(on){
    rolling=on;
    if(on){if(renewal.walking){renewal.leaveWalk();renewControls()}if(flight.active)fly(false);if(seat.active)select(selected,null,0,true);reel.reset()}
    host.classList.toggle('rolling',on);
    $('#obsFilm').setAttribute('aria-pressed',String(on));
    $('#obsFilm').textContent=on?'Ⅱ  Ручной обзор':'▶  Кинохроника';
  }
  function select(key,worker=null,volume=0,automatic=false){
    guard.stick.reset();
    if(key==='well')return select('tower',null,tower.views.indexOf(tower.well));
    if(key==='driver'){
      if(radio.open)radio.toggle();
      select('expresscab');driver.enter();return;
    }
    if(!automatic)destinations.close();
    helm.stop();
    if(flight.active)fly(false);
    if(rolling&&!automatic)film(false);
    if(!news.hidden)togglePaper();
    if(!book.hidden&&key==='lights')region.pickGrid();
    if(!book.hidden)toggleBook();
    if(!panel.hidden)toggleWeather();
    if(seat.active)seat.set('');
    host.classList.remove('in-seat');
    service.cut('');
    traffic.ferry.boiler.cut(false);
    pierCut='';traffic.pier.cut('');
    traffic.ferry.inspect(key);
    if(key==='waterworks'&&selected==='serviceBox')board.command('pick-'+board.low.district);
    if(key==='generation'&&region.has(selected))board.command('pick-'+region.report().n.id);
    lower.open(key);abyss.open(key);
    if(key==='jonah'&&!automatic)fair.command('call');
    if(channels.includes(key))episode.enter();
    host.classList.toggle('power-mode',special(key));
    host.classList.toggle('at-instruments',['radar','earDesk','filterRoom','vectorDesk','chlDesk','nightCab'].includes(key)||key==='powerDesk'||railDesks.includes(key)||cabViews.includes(key));
    destinations.change(key,worker?.name||({goodscab:'Товарный поезд',expresscab:'Островной экспресс',moysecab:'Маневровый тепловоз',localcab:'Местный поезд'})[key]);
    selected=key;person=worker;room=volume;courierGround=false;
    if(key==='escort')escort.route=life.atlantic.active;
    world.weather.monument=key==='tower'?tower.group:shore[key]&&!['mill','ferry','wheelhouse','mail'].includes(key)?yard.group:null;
    if(key==='tower'){
      const {at,eye}=tower.views[room];
      views.tower=[tower.root,at,eye];
    }
    zoom=1;azimuth=elevation=0;stamp=-1;
    east.set(key);factory.select(key==='factory');renewal.select(key);
    const main=lab.has(key)?'tesla':street.has(key)?(['rouge','soloist','wings','rougeCut','blancheMill'].includes(key)?'rouge':'blanche'):cityTrain.has(key)?'midnight':region.has(key)|| (fair.has(key)?(fair.sky(key)?'jonah':'fair'):['heat','heatCut','stoker','heatMain'].includes(key)?'heat':['generation','generatorCut','generatorDesk'].includes(key)?'generation':['pylon','span','cradle'].includes(key)?'span':guard.range(key)?'rocket':key.startsWith('hq')?'hq':guard.has(key)?'defence':lower.has(key)?(['descent','liftCut','liftCab','atlasBelow','orchard'].includes(key)?'descent':'cabaret'):food.has(key)?'harvest':board.has(key)?'power':channels.includes(key)?'meridian':networkViews.includes(key)?(key.startsWith('fort')?'fort':'railnet'):key==='supply'?'surcouf':renewal.views[key]?'yard':east.views[key]||halls[key]?'industry':key==='airship'?'airship':seaNames[key]?'surcouf':airNames[key]?'akron':cruiser[key]?'cruiser':fleet[key]?'carrier':key==='pit'||railViews.includes(key)?'rail':key==='slip'?'yard':key==='homes'||key==='mail'||key==='cinema'||key==='cafe'||key==='post'||key==='hotel'?'town':key);
    for(const b of host.querySelectorAll('nav [data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===main));
    $('#obsBirds').setAttribute('aria-pressed',String(key==='birds'));
    $('.watch').classList.toggle('ocean',!!ocean[key]);
    if(key==='kites')views.kites=[sky.kites[sky.festival||'dover'],[0,-1,0],[4,7,10]];
    $('#obsConvoy').setAttribute('aria-pressed',String(!!ocean[key]));
    const workers=people.filter(p=>p.id===key);
    $('.watch').classList.toggle('tower-stops',key==='tower'||!!shore[key]);
    const places=shore[key]?( ['yard','slip','mill','landing','ferry','wheelhouse'].includes(key)?['yard','slip','mill','ferry','wheelhouse','landing','town']:['yard','town','cafe','post','homes','hotel','cinema','mail','ferry'] ):[];
    const aboard=cruiser[key]?'cruiser':key==='colossus'?'colossus':'carrier';
    const choices=airNames[key]?airNames:seaNames[key]?seaNames:null;
    const action=service.air[key]?.model.action;
    const works={...pierViews,mill:'Прокат',slip:'Стапель',pit:'Шахта',rig:'Вышка',mine:'Драга',tower:'Башня Татлина',hotel:'«Атлас»',cinema:'Кино',tanker:'Танкер'};
    $('.watch').classList.toggle('east-pier',!!east.views[key]);
    $('.watch').classList.toggle('renewal',!!renewal.views[key]);
    $('.watch').scrollTop=0;
    $('.watch').innerHTML=specialView(key)?ops.markup(key):renewal.views[key]?renewal.controls():east.views[key]?east.controls():halls[key]?
      '<button data-pier>Разрез</button><button data-board>От первого лица</button><button data-view="beacon">Маяк</button><button data-view="pontoon">Аэропочта</button><button data-view="tanker">Танкер</button><button data-view="industry">Котельная</button>':key==='industry'?
      '<button data-view="glass">Стекольный завод</button><button data-view="quarry">Карьер</button><button data-view="hyperboloid">Гиперболоид Г-2</button><button data-heat>Пуск</button><button data-lid>Разрез</button><button data-board>От первого лица</button>'+
      '<button data-view="factory">Винтовые заводы</button><button data-view="repair">Ремонтный мол</button>'+east.shortcuts+Object.entries(works).map(([v,label])=>'<button data-view="'+v+'">'+label+'</button>').join('')+
      '<button data-well>Воздушный колодец</button>':choices?Object.entries(choices).map(([id,title])=>
      '<button data-view="'+id+'" aria-pressed="'+(key===id)+'">'+title+'</button>').join('')+
      (craft[key]?'<button data-service>Разрез и управление</button>':airNames[key]?'<button data-cut>Разрез</button><button data-seat>От первого лица</button>':
      '<a class="aboard" href="src/content/fleet.html?cut#'+key+'" target="_blank" rel="noopener">Разрез ↗</a>')+
      ((airNames[key]||key==='surcouf')?ops.markup(key):'')+service.courier.controls(key)+
      (action&&!service.courier.isCourier(key)?'<button data-sortie>'+(action.open?action.reverse:action.label)+'</button>':'')+
      (key==='surcouf'||key==='submarine'?'<button data-depth-view>'+(service.ships[key].overhead?'К борту':'Над облаками')+'</button>':'')+
      (key==='tanker'?'<button data-hold-tanker>Задержать рейс</button><button data-maintain-tanker>Обслужить насос</button>':'')+
      (key==='airship'?'<button data-view="akron">USS Akron</button>':'')+
      (key==='akron'?'<button data-view="airship">Почтальон</button>':''):ocean[key]?Object.entries(ocean).map(([id,title])=>
      '<button data-view="'+id+'" aria-pressed="'+(key===id)+'">'+title+'</button>').join(''):(fleet[key]||cruiser[key])?Object.entries(cruiser[key]?cruiser:fleet).map(([id,title])=>
      '<button data-view="'+id+'" aria-pressed="'+(key===id)+'">'+title+'</button>').join('')+
      '<button data-hull="'+aboard+'">Живучесть</button>'+
      '<a class="aboard" href="src/content/fleet.html?walk=1#'+aboard+'" target="_blank" rel="noopener" title="Открыть прогулку в отдельной вкладке">Внутрь ↗</a>':(key==='rail'||key==='pit')?
      '<button data-view="rail" aria-pressed="'+(key==='rail')+'">Поезд</button><button data-view="pit" aria-pressed="'+(key==='pit')+'">Шахта</button>':shore[key]?places.map(id=>
      '<button data-view="'+id+'" aria-pressed="'+(key===id)+'">'+shore[id]+'</button>').join('')+'<button data-view="repair">Ремонтный мол</button>':key==='tower'?tower.views.map(({label},i)=>
      '<button data-room="'+i+'" aria-pressed="'+(room===i)+'">'+label+'</button>').join(''):workers.length?'<button data-worker="all" aria-pressed="'+(!person&&room!==-1)+'">Общий вид</button>'+
      '<button data-home aria-pressed="'+(room===-1)+'">Жильё</button>'+
      workers.map(p=>'<button data-worker="'+p.watch+'" aria-pressed="'+(person===p)+'">'+p.name+'</button>').join(''):'';
    if(['surcouf','submarine','convoy','akron'].includes(key))$('.watch').insertAdjacentHTML('beforeend','<button data-view="ocean">Облачный океан</button>');
    const rescue=rescueLink(key);
    if(rescue)$('.watch').insertAdjacentHTML('beforeend',rescue);
  }
  const doors=document.createElement('select');
  doors.id='doorList';doors.setAttribute('aria-label','Войти в здание');
  const addresses={...byId};
  doors.add(new Option('Войти в здание',''));
  for(const [id,title] of buildings)doors.add(new Option(title,id));
  host.append(doors);
  function visit(id){
    const incident=life.civil.calls.get(life.civil.byInput?.get(id)?.id||id);
    if(incident?.blocked){life.civil.current=incident.site;select('civil');return}
    flight.reset();
    if(rolling)film(false);
    if(radio.open)radio.toggle();
    doors.selectedIndex=0;doors.blur();
    enterBuilding(addresses[id]);
  }
  doors.onchange=()=>{if(doors.value)visit(doors.value)};
  guard.install({board,network,factory});
  board.low.install({yard,homes,halls,factory,renewal,east,fair,street,lab,tower,region});
  const restoreSight=channelSight(world,camera,yard,[...service.sectors,...network.sectors,...east.instruments,...factory.sectors,...renewal.sectors]);
  const entries=[
    ...Object.entries(halls).map(([id,h])=>[id,h.root,-2.61,1.52,0]),
    ...avenue.map(([id,,,,x])=>[id,yard.root,x,2.4,36]),
    ['homes',yard.root,30,10,35],['landing',traffic.ferry.quay,4,1.5,-7],
    ['mill',traffic.ferry.mill,-2.5,1.6,-7.8],
    ...Object.entries(homes).map(([id,h])=>[id,h.root,0,1.5,0])
  ].map(([id,root,x,y,z])=>[id,root,new V(x,y,z)]);
  const ports=[];
  if(world.scene.metadata.posterPorts)for(const [city,island] of [['dover',world.industrialIsland],['boulogne',world.forestIsland]]){
      const group=document.createElement('optgroup');
      group.label=city==='dover'?'Дувр':'Булонь';
      const rows=new Map();
      ports.push(earlyPort(island,city,(address,block,x,z0,z1,use,height,width)=>{
        if(!rows.has(block))rows.set(block,[]);
        rows.get(block).push([address[0],x,0,z1,width,height,'port','home',address[1],0,z1-z0]);
        const [id,title]=address;
        addresses[id]=address;
        for(const z of [z0,z1])entries.push([id,block,new V(x,1.52,z)]);
        group.append(new Option(title+' · '+use,id));
      }));
      board.low.port(city,rows);life.civil.port(island,city,rows);doors.append(group);
  }
  registerAddresses(life.civil);
  const centre=new V();
  function nearest(){
    if(flight.active){
      let distance=49,door=null;
      for(const [id,root,point] of entries){
        V.TransformCoordinatesToRef(point,root.getWorldMatrix(),centre);
        const d=V.DistanceSquared(camera.position,centre);
        if(d<distance){distance=d;door=id}
      }
      return door;
    }
    if(selected==='industry')return 'mill';
    return byId[selected]?selected:({town:'post',slip:'yard',rail:'station3',mail:'post'})[selected];
  }
  function issueOcean(k){
    abyss.command(k);stamp=-1;
    if(k==='cut'||k==='cab'||k==='walk'||k.startsWith('pick-')){zoom=1;azimuth=elevation=0}
  }
  host.addEventListener('change',e=>{
    if(e.target.matches('[data-ocean]')){issueOcean('pick-'+e.target.value);e.target.blur()}
  });
  host.addEventListener('input',e=>{
    if(e.target.matches('[data-az]')){east.tune(+e.target.value);stamp=-1}
  });
  host.onclick=e=>{
    if(park.active)return park.action(e);
    const button=e.target.closest('button');
    if(button?.id==='obsPlans')return plans();
    if(button?.dataset.jump){
      const k=button.dataset.jump;
      if(k==='fly'){destinations.close();fly(true)}
      else if(k==='film'){destinations.close();film(true)}
      else select(k);
      return;
    }
    if(button?.dataset.drive)return driver.act(button.dataset.drive);
    if(button?.dataset.helm){
      if(rolling)film(false);
      helm.command(selected,button.dataset.helm);stamp=-1;
      $('.helm').innerHTML=helm.buttons();return;
    }
    if(button?.dataset.fair){fair.command(button.dataset.fair);stamp=-1;return}
    if(button?.dataset.tesla){lab.command(button.dataset.tesla);stamp=-1;return}
    if(button?.dataset.blanche){
      const k=button.dataset.blanche;
      street.command(k);
      if(k==='fault')select('blancheSide');
      stamp=-1;return;
    }
    if(button?.dataset.midnight){
      const k=button.dataset.midnight;
      cityTrain.command(k);
      if(k==='hotel'||k==='radio')select('sixFlight');
      if(k==='clutch')select('cityDock');
      stamp=-1;return;
    }
    if(button?.dataset.district){region.command(button.dataset.district);stamp=-1;return}
    if(button?.dataset.hull){life.civil.board(button.dataset.hull);select('civil');return}
    if(button?.dataset.war){guard.command(button.dataset.war);stamp=-1;return}
    if(button?.dataset.abyss){issueOcean(button.dataset.abyss);return}
    if(button?.dataset.deep){lower.command(button.dataset.deep);stamp=-1;return}
    if(button?.dataset.food){food.command(button.dataset.food);stamp=-1;return}
    if(button?.dataset.grid){
      const k=button.dataset.grid;
      if(k==='pumpBox'){board.low.address('pump/'+board.current);select('serviceBox')}
      else if(k==='board'||k==='ledgerBoard'){if(book.classList.contains('show-board'))toggleBook();else openGrid()}
      else if(k==='ledger')board.open(false);
      else{board.command(k==='moon'?'night':k);if(k==='storm')speed(1)}
      stamp=-1;return;
    }
    if(button?.dataset.watch){
      const k=button.dataset.watch;
      if(k==='paper')togglePaper();else episode.command(k);
      stamp=-1;return;
    }
    if(button?.hasAttribute('data-sheet')){
      const sheet=$('.waybill');sheet.hidden=!sheet.hidden;
      button.setAttribute('aria-expanded',String(!sheet.hidden));
      button.textContent=sheet.hidden?'Логистика · показать поставки ↓':'Логистика · свернуть ↑';
      stamp=-1;return;
    }
    if(button?.dataset.dispatch){select(network.command(selected,button.dataset.dispatch));return}
    if(button?.hasAttribute('data-maintenance')){
      life.logistics.maintenance=!life.logistics.maintenance;stamp=-1;return;
    }
    if(button?.dataset.allocation){
      life.logistics.policy=button.dataset.allocation;stamp=-1;return;
    }
    if(button?.dataset.renewal){
      const command=button.dataset.renewal;
      renewal.command(command);
      if(['cut','first','engine','walk'].includes(command)){
        if(command==='walk'&&rate>1)speed(1);
        renewControls();
      }else{$('.watch').innerHTML=renewal.controls();stamp=-1}
      return;
    }
    if(button?.dataset.ops){
      if(button.dataset.ops==='horn'){blow(audio,selected);return}
      if(button.dataset.ops==='read'){edition.showModal();return}
      if(button.dataset.ops==='expose'&&service.ops.watch.window){
        // Record the actual search pass before switching to the submarine.
        world.scene.onAfterRenderObservable.addOnce(()=>{
          const c=world.scene.getEngine().getRenderingCanvas(),paper=edition.querySelector('canvas');
          const k=Math.min(c.width/paper.width,c.height/paper.height);
          paper.getContext('2d').drawImage(c,(c.width-k*paper.width)/2,(c.height-k*paper.height)/2,k*paper.width,k*paper.height,0,0,paper.width,paper.height);
          if(ops.command(selected,'expose'))select('surcouf');stamp=-1;
        });
        return;
      }
      if(button.dataset.ops==='ice')edition.querySelector('b').textContent='ДЕНЬ '+(portTime(life.now).day+1);
      const target=ops.command(selected,button.dataset.ops);
      if(target)select(target);
      stamp=-1;return;
    }
    if(button?.dataset.works)return factory.action(button.dataset.works);
    if(button?.dataset.east){
      const key=button.dataset.east;
      east.action(key,button);
      if(key!=='run'){
        for(const b of host.querySelectorAll('[data-east]:not([data-east=run])'))b.setAttribute('aria-pressed',String(key===b.dataset.east));
        zoom=1;azimuth=elevation=0;
      }
      stamp=-1;return;
    }
    if(button?.hasAttribute('data-board'))return visit(nearest());
    if(button?.hasAttribute('data-pier')){
      pierCut=pierCut?'':selected;traffic.pier.cut(pierCut);
      azimuth=elevation=0;zoom=1;
      button.textContent=pierCut?'Снаружи':'Разрез';return;
    }
    if(button?.hasAttribute('data-heat')){life.aval.fire(life);stamp=-1;return}
    if(button?.hasAttribute('data-lid')){
      const open=button.textContent==='Разрез';
      traffic.ferry.boiler.cut(open);button.textContent=open?'Кожух':'Разрез';return;
    }
    if(button?.hasAttribute('data-depth-view')){
      const m=service.ships[selected];m.overhead=!m.overhead;
      button.textContent=m.overhead?'К борту':'Над облаками';return;
    }
    if(button?.hasAttribute('data-maintain-tanker')){
      if(life.bunker.repairEnds===null)life.bunker.service=!life.bunker.service;
      stamp=-1;return;
    }
    if(button?.hasAttribute('data-hold-tanker')){
      life.bunker.detained=!life.bunker.detained;stamp=-1;return;
    }
    if(button?.id==='obsStorm'){
      film(false);world.air.bringFront(focus,world.simTime);
      world.weather.strokeOrigin=world.simTime;
      stamp=-1;speed(1);return;
    }
    if(button?.hasAttribute('data-seat')){
      const on=!seat.active;
      courierGround=false;
      $('[data-flight-station]')?.setAttribute('aria-pressed','false');
      service.cut('');seat.set(on?selected:'');host.classList.toggle('in-seat',on);
      $('[data-cut]').textContent='Разрез';
      button.textContent=on?'Снаружи':'От первого лица';
      zoom=1;azimuth=elevation=0;stamp=-1;return;
    }
    if(button?.hasAttribute('data-cut')){
      seat.set('');courierGround=false;
      $('[data-flight-station]')?.setAttribute('aria-pressed','false');
      host.classList.remove('in-seat');$('[data-seat]').textContent='От первого лица';
      service.cut(service.open?'':selected);
      button.textContent=service.open?'Обшивка':'Разрез';zoom=1;azimuth=elevation=0;return;
    }
    if(button?.hasAttribute('data-flight-station')){
      courierGround=!courierGround;
      if(courierGround&&(seat.active||service.open)){
        seat.set('');service.cut('');host.classList.remove('in-seat');
        $('[data-seat]').textContent='От первого лица';$('[data-cut]').textContent='Разрез';
      }
      button.setAttribute('aria-pressed',String(courierGround));
      zoom=1;azimuth=elevation=0;stamp=-1;return;
    }
    if(button?.dataset.flightOrder&&service.courier.isCourier(selected)){
      service.courier.command(selected,button.dataset.flightOrder);stamp=-1;return;
    }
    if(button?.hasAttribute('data-sortie')){
      const action=service.air[selected].model.action;action.open=!action.open;
      button.textContent=action.open?action.reverse:action.label;return;
    }
    if(button?.hasAttribute('data-service')||button?.id==='obsPark'&&craft[selected])return park.show(selected);
    if(button?.id==='obsPark'){speed(1);return park.show(['mine','rig'].includes(selected)?selected:'ferry')}
    if(!button)return;
    const {view,card,worker,rate:rateKey}=button.dataset;
    if(view||card)select(view||card);
    if(button.dataset.room)select('tower',null,Number(button.dataset.room));
    if(button.hasAttribute('data-well'))select('tower',null,tower.views.indexOf(tower.well));
    if(button.hasAttribute('data-home'))select(selected,null,-1);
    if(worker)select(selected,people.find(p=>p.id===selected&&p.watch===Number(worker)));
    if(rateKey)speed(Number(rateKey));
    if(button.id==='windReport'||button.id==='obsWeather')toggleWeather();
    if(button.id==='obsPaper')togglePaper();
    if(button.id==='obsBook'){if(book.classList.contains('show-board')){board.open(false);$('#obsBook').textContent='Закрыть'}else toggleBook()}
    if(button.id==='obsFly')fly(!flight.active);
    if(button.id==='obsHide')host.classList.add('clear-frame');
    if(button.id==='obsFilm')film(!rolling);
    if(button.id==='closeSheet'){
      if(!news.hidden)togglePaper();else if(!panel.hidden)toggleWeather();else if(!book.hidden)toggleBook();
    }
    if(button.id==='obsExit')exit();
  };
  window.addEventListener('keyup',e=>abyss.release(e.code),{signal:controller.signal});
  window.addEventListener('blur',abyss.reset,{signal:controller.signal});
  window.addEventListener('keydown',e=>{
    if(edition.open)return;
    if(drawings.active){e.stopImmediatePropagation();if(e.code==='Escape')host.querySelector('#drawings').close();return}
    if(driver.active&&!e.ctrlKey&&!e.metaKey&&!e.altKey)return driver.key(e);
    if(destinations.key(e)){e.stopImmediatePropagation();return}
    if(e.ctrlKey||e.altKey||e.metaKey||!host.offsetWidth||(e.target===doors||e.target?.matches?.('.civil-address'))&&e.code!=='KeyH')return;
    if(selected==='ocean'&&!flight.active&&!radio.open&&!host.classList.contains('reading')&&!e.target.closest?.('input,textarea,select')&&abyss.key(e)){
      e.preventDefault();e.stopImmediatePropagation();issueOcean(abyss.key(e));return;
    }
    if((selected==='nightCab'||selected==='interceptor')&&!flight.active&&!radio.open&&!host.classList.contains('reading')&&!e.target.closest?.('input,textarea')&&guard.stick.key(e)){
      e.preventDefault();e.stopImmediatePropagation();stamp=-1;return;
    }
    if(e.target.matches?.('[data-az]')&&e.code.startsWith('Arrow'))return;
    if(park.active){
      if(e.code==='Escape')park.close();
      else if(e.code==='Space'&&!e.target.closest?.('button,summary')){
        e.preventDefault();if(!e.repeat)speed(rate?0:previous);
      }
      e.stopImmediatePropagation();return;
    }
    if(!e.repeat&&!host.classList.contains('reading')&&(e.code==='KeyH'||e.code==='Escape'&&host.classList.contains('clear-frame'))){
      host.classList.toggle('clear-frame');e.stopImmediatePropagation();e.preventDefault();return;
    }
    if(!flight.active&&!radio.open&&!host.classList.contains('reading')&&helm.key(e.code)){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(renewal.walkKey(e)){e.stopImmediatePropagation();e.preventDefault();return}
    if(factory.key(e)){e.stopImmediatePropagation();e.preventDefault();return}
    if(e.code===(flight.active?'KeyG':'KeyE')&&!e.repeat&&!host.classList.contains('reading')&&nearest()){
      e.stopImmediatePropagation();e.preventDefault();visit(nearest());return;
    }
    if(!host.classList.contains('reading')&&!e.target.closest?.('input')&&flight.key(e)){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(!flight.active&&!radio.open&&!host.classList.contains('reading')&&(railViews.includes(selected)||networkViews.includes(selected))){
      if(e.code==='KeyV'&&hornType(selected)){
        if(!e.repeat)blow(audio,selected);
        e.stopImmediatePropagation();e.preventDefault();return;
      }
      const handle={ArrowUp:'power',ArrowDown:'brake',KeyX:'coast'}[e.code];
      if(handle){
        e.stopImmediatePropagation();e.preventDefault();
        if(!e.repeat){if(networkViews.includes(selected))network.command(selected,handle);else service.ops.freight.command(handle);stamp=-1}
        return;
      }
    }
    if(e.repeat&&e.code!=='Space')return;
    if(e.code==='KeyR'||(e.code==='Escape'&&radio.open)){
      radio.toggle();e.stopImmediatePropagation();return;
    }
    if(e.target.closest?.('.wireless,.radioKey')&&['Space','ArrowRight','ArrowLeft','Enter'].includes(e.code)){
      e.stopImmediatePropagation();return;
    }
    if(e.code==='KeyF'&&!host.classList.contains('reading'))fly(!flight.active);
    else if(e.code==='Escape'&&flight.active&&!host.classList.contains('reading'))fly(false);
    else if(e.code==='Escape')!news.hidden?togglePaper():!panel.hidden?toggleWeather():book.hidden?exit():toggleBook();
    else if(e.code==='KeyK')film(!rolling);
    else if(e.code==='KeyG')togglePaper();
    else if(e.code==='KeyW')toggleWeather();
    else if(e.code==='Space'){e.preventDefault();if(!e.repeat)speed(rate?0:previous)}
    else if(e.code==='KeyM')toggleBook();
    else if(['ArrowRight','ArrowLeft'].includes(e.code)){
      const keys=Object.keys(subjects);
      select(keys[(keys.indexOf(ocean[selected]?'dover':cruiser[selected]?'cruiser':fleet[selected]?'carrier':selected)+(e.code==='ArrowRight'?1:-1)+keys.length)%keys.length]);
    }else return;
    e.stopImmediatePropagation();
  },{capture:true,signal:controller.signal});
  const pointers=new Map();
  const limitZoom=value=>Math.max(.22,Math.min(3,value));
  function spread(){
    const [a,b]=pointers.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  }
  let tap;
  surface.onpointerup=e=>{
    guard.stick.release(e.pointerId);
    if(tap&&Math.hypot(e.x-tap.x,e.y-tap.y)<4){
      if(selected==='ocean'&&!flight.active){
        const k=abyss.tap(e);if(k)issueOcean(k);
      }
      if(guard.has(selected)&&!flight.active&&!host.classList.contains('clear-frame')){
        const action=guard.tap?.(e,selected);
        if(guard.has(action))select(action);
        else if(action){guard.command(action);stamp=-1}
      }
      if(selected==='powerDesk'&&!flight.active&&!host.classList.contains('clear-frame')){
        board.low.tap(e);stamp=-1;
      }
      if((railDesks.includes(selected)||cabViews.includes(selected))&&!flight.active&&!host.classList.contains('clear-frame')){
        const action=network.tap(e,selected);
        if(action){
          if(action==='horn'){blow(audio,selected);tap=null;return}
          if(action==='journal'){plans('rail');drawings.journal();tap=null;return}
          const target=network.command(selected,action);
          if(target)select(target);
          stamp=-1;
        }
      }
      host.classList.remove('clear-frame');
    }
    tap=null;
  };
  surface.onpointerdown=e=>{
    tap=pointers.size?null:e;
    if(rolling)film(false);
    surface.setPointerCapture(e.pointerId);
    if(selected==='nightCab'&&!flight.active&&!host.classList.contains('clear-frame')&&guard.stick.press(e.pointerId,guard.tap(e,selected))){
      tap=null;return;
    }
    pointers.set(e.pointerId,e);
  };
  surface.onpointermove=e=>{
    const from=pointers.get(e.pointerId);
    if(!from)return;
    const before=pointers.size===2?spread():0;
    pointers.set(e.pointerId,e);
    if(flight.active){
      if(before)flight.push((spread()-before)*.07);
      else flight.turn(e.x-from.x,e.y-from.y);
      return;
    }
    if(before){zoom=limitZoom(zoom*before/spread());return}
    azimuth+=(e.x-from.x)*.008;
    elevation=Math.max(-1.1,Math.min(1.35,elevation+(e.y-from.y)*.006));
  };
  surface.onlostpointercapture=e=>{pointers.delete(e.pointerId);guard.stick.release(e.pointerId)};
  surface.onwheel=e=>{e.preventDefault();if(flight.active)return flight.push(-e.deltaY*.03);if(rolling)film(false);zoom=limitZoom(zoom*Math.exp(e.deltaY*.001))};
  surface.ondblclick=()=>{zoom=1;azimuth=elevation=0};
  const follow=channelCamera({world,camera,focus,service,views,renewal,factory,seat,east,park,escort,ocean,cruiser,fleet,shore});
  function track(){
    follow(selected,room,person,survey,courierGround,pierCut,zoom,azimuth,elevation);
  }
  function read(){
    const watchTime=networkViews.includes(selected)?Math.floor(life.logistics.north.now*2)/2:life.now;
    if(stamp===watchTime)return;
    stamp=watchTime;
    if(driver.active){driver.read();return}
    radio.update();
    const wind=world.air.sample(focus,world.simTime);
    $('#obsStorm').setAttribute('aria-pressed',String(wind.storm>.63));
    $('#windReport').textContent=weatherName(wind)+' · '+windText(wind);
    const time=portTime(watchTime);
    $('#obsTime').textContent='День '+time.day+' · '+time.clock;
    const site=life.sites[selected],v=life.vessels.find(v=>v.id===selected);
    const atWell=selected==='tower'&&tower.views[room]===tower.well;
    $('.focus h2').textContent=atWell?'Воздушный колодец':person?person.name+' · '+person.title:selected==='survey'?survey.label:subjects[selected];
    const state=line.freightStatus;
    if(site)for(const button of host.querySelectorAll('[data-worker]')){
      const onDuty=Number(button.dataset.worker)===site.shift;
      button.classList.toggle('on-duty',onDuty);
      button.title=onDuty?'Дежурная смена':'';
    }
    const wallet=person&&site.crews[person.watch];
    $('.purse').textContent=person?'На руках '+wallet.wallet+' жет. · '+
      (wallet.pay===null?'первая выплата впереди':'начислено '+wallet.pay+' · '+(wallet.spent?'за обед −'+wallet.spent:'без обеда'))+
      (mealPrice(site)?' · обед сейчас '+mealPrice(site):' · столовая закрыта'):'';

    $('.focus span').textContent=person?port(selected)+' · '+person.activity+' · смена '+clock(180*person.watch)+'–'+clock(180*(person.watch+1)):
      atWell?
        'Вода '+life.water.volume+' / 12 м³ · '+(life.water.collecting?'сбор тумана':'сухо')+' · '+(life.water.volume<=3?'прачечная закрыта':'прачечная открыта'):
      selected==='tower'?tower.views[room].caption:
      selected==='rail'?'Дьеп – Булонь · '+(life.press.stopped?'стоит у платформы':life.press.cut?'идёт до станции':'движение по расписанию')+' · руда '+life.press.orePrice+' жет. · очередь в доке '+life.press.backlog:
      selected==='survey'?'Высота замера '+focus.y+' м · '+wind.temperature.toFixed(1)+' °C · '+Math.round(wind.pressure)+' гПа':
      site?report(life,selected)+' · на смене '+site.onShift+' из '+settlements[selected].people+' · провизия '+site.food+
          ' · '+(site.ore===undefined?'топливо '+site.fuel:'руда '+site.ore):
      v?route(v,life.now):selected==='feeder'?'Рейс № 36 · '+life.ledger.manifest:
      (state.mode==='enroute'?'На переходе':state.mode==='inspection'?'Досмотр':'У причала')+' · '+life.ledger.describeHold(life.ledger.shipCargo);
    if(renewal.views[selected]){
      $('.focus h2').textContent=yardKeys[selected];
      $('.focus span').textContent=renewal.status(selected);
      $('.purse').textContent=renewal.parts(selected);
      const b=$('.watch [data-renewal^="repair-"]'),label=renewal.repairLabel();
      if(b.textContent!==label)b.textContent=label;
    }
    if(east.views[selected]){
      const [title,status,note]=east.describe();
      $('.focus h2').textContent=title;
      $('.focus span').textContent=status;
      $('.purse').textContent=note;
    }
    if((seaNames[selected]||airNames[selected])&&!renewal.views[selected]){
      $('.focus h2').textContent=craft[selected]?.name||seaNames[selected]||airNames[selected];
      $('.focus span').textContent=service.ships[selected]?.run.status||service.notes[selected];
      if(seat.active)$('.purse').textContent='Ветер · вертикальный поток · высота '+Math.round(focus.y)+' м';
    }
    if(service.courier.isCourier(selected)){
      const [status,details]=service.courier.report(selected,host);
      $('.focus span').textContent=status;
      $('.purse').textContent=details;
    }
    if(halls[selected]){
      $('.focus h2').textContent=pierViews[selected]+' · мол № 3';
      $('.focus span').textContent=selected==='beacon'?'По проекту Лоссье · вахта на высоте 53 м':'По патенту Армстронга · площадка над нефтяным молом';
      $('.purse').textContent='«Мазут» · '+life.bunker.report;
    }
    if(selected==='industry'){
      const f=life.aval,b=$('[data-heat]'),fuel=life.sites.boulogne.fuel;
      $('.focus h2').textContent='Гиперболоид · Булонь';
      $('.focus span').textContent='Опытный котёл на крыше проката · топливо '+fuel+' · пар '+f.steam+' / 48';
      b.disabled=!f.optics&&!f.burn&&(fuel<2||f.steam>=48);
      b.textContent=f.optics?'Закрыть заслонку':f.burn?'Продолжить нагрев':'Нагреть · −1 топливо';
      $('.purse').textContent=f.optics&&f.steam===48?'Накопитель полон · ждём проката':f.burn?(f.optics?'Нагрев':'Заслонка закрыта')+' · осталось '+f.burn+' из '+f.charge:
        f.steam===48?'Накопитель полон':fuel<2?'Последняя партия для мельницы. Ждём танкер.':f.filters?'Защитное стекло Г-2 · нагрев на 18 делений пара':'1 партия даёт 12 делений пара. Инженер просит не целиться в чайник.';
    }
    if(selected==='tanker'){
      const run=life.bunker,b=$('[data-maintain-tanker]');
      $('.purse').textContent=run.report+' · насос '+Math.ceil(run.pump)+' % · промысел '+life.sites.rig.fuel+' · Булонь '+life.sites.boulogne.fuel;
      $('[data-hold-tanker]').textContent=run.detained?'Разрешить отход':run.underway?'Задержать в порту':'Задержать рейс';
      b.textContent=run.repairEnds!==null?'Насос в ремонте':run.service?'Снять заказ':'Обслужить насос';
      b.disabled=run.repairEnds!==null;
    }
    if(selected==='calais'){
      $('.focus h2').textContent=history.label;
      $('.focus span').textContent='Последний поезд на Кале';
      $('.purse').textContent='';
    }
    if(selected==='birds'||selected==='kites'){
      const geese=selected==='birds';
      $('.focus h2').textContent=geese?'Дикие гуси':'Воздушные змеи';
      $('.focus span').textContent=geese?sky.crossing:'Обеденный перерыв · крыша столовой';
      $('.purse').textContent=geese?sky.action:'До гудка надо успеть смотать леску';
    }
    if(selected==='fourth'){
      $('.focus h2').textContent='Маячный катер «Светляк»';
      $('.focus span').textContent=fourth.dock?'У борта «Вахты» · мастерская':'Западный проход · буй III';
      $('.purse').textContent=fourth.dock?'Стекло со 147 именами оставили в старой оправе.':'Мадлен указывает путь ночной переправе. Длинный, короткий, длинный.';
    }else if(ocean[selected]){
      const a=life.atlantic,c=selected==='escort'?escort.route:a.active,p=c.age;
      const lead='«'+c.names[0]+'»';
      $('.focus h2').textContent={
        convoy:'Конвой № '+c.number,escort:'Эсминец «'+c.escort+'»',flagship:lead,wake:lead,
        packet:'Почтовый катер',pilotboat:'Рейдовый буксир',wharf:'Дувр · Западный мол',customs:'Таможня Дувра'
      }[selected];
      $('.focus span').textContent=(p>=180?'Дувр → '+c.from:c.from+' → Дувр')+' · '+convoyPhase(c);
      $('.purse').textContent=selected==='escort'?'Конвой № '+c.number+' · '+escortDuty(c):selected==='packet'?
        (p<80?'Везёт письма с запада':p<128?'Спешит к сортировочной':p<176?'Письма у почтмейстера Дувра':'Забрал обратную почту'):
        selected==='customs'||selected==='wharf'?
        'На складе · апельсины '+a.store[0]+' · треска '+a.store[1]+' · в столовую выдано '+a.issued:
        p>=162?'Почта · запчасти × '+c.outgoing:
        p>=156?'Таможня приняла груз':c.goods+' × '+c.incoming+(c.waiting?' · прибытие отложено':p<140?' · у мола в '+clock(life.now+140-p):' · два судна у причала');
    }
    if(cruiser[selected]){
      const {phase,line}=soundingCycle(life.now),r=life.sounding.report;
      $('.focus h2').textContent=({cruiser:'Крейсер «Бродяга»',hangar:'Авиамастерская',winch:'Грузовой подъёмник',balloon:'Метеозонд',boatswain:'Боцман'})[selected];
      $('.focus span').textContent=selected==='boatswain'?'У трапа дежурит Боцман. Сменщика пока не признал.':
        selected==='hangar'?'Вахта механиков · у трапа выход на полётную палубу':
        phase+(line?' · '+Math.round(68*line)+' м над палубой':'');
      $('.purse').textContent=selected==='boatswain'?(refit==='hand'?'В каюте Алисы до сих пор лежит рукоятка динамо.':refit==='radio'?'Вместо батареи в приёмнике билет до Кале.':''):r?clock(r.time)+' · '+r.text:'Первый промер ветра в 09:36';
    }
    if(fleet[selected]){
      const w=patrol.watch,r=w.log[0];
      $('.focus h2').textContent=({carrier:'Авианосец «Чайка»',deck:'Полётная палуба',duty:'Чиж и сигнальщик',cockpit:'Экипаж № '+(w.index+1),colossus:'Линкор «Колосс»',flotilla:'Эскадра',patrol:w.pilot+' · № '+(w.index+1)})[selected];
      $('.focus span').textContent=selected==='cockpit'?w.pilot+' · '+(w.age>=48&&w.age<68?'наблюдатель снимает показания':'лётчик, наблюдатель и радист'):selected==='duty'?'Чиж заступает на вахту первым. Расписываться за него приходится сигнальщику.':
        w.phase+' · '+w.destination+(selected==='patrol'?' · высота '+Math.round(patrol.aircraft.y)+' м':' · '+w.pilot);
      $('.purse').textContent=selected==='flotilla'?'На палубе '+(w.age>=20&&w.age<96?2:3)+' из 3 · завершено вылетов '+w.returns:
        w.start===null?(w.waiting?'Ждут, пока пройдёт фронт':'Следующий выход в '+clock(w.next)):
        r&&r.time>=w.start?clock(r.time)+' · '+r.text:'Метеопатруль № '+w.count+' · ждут сводку с борта';
    }
    if(selected==='colossus'||selected==='flotilla'){
      const d=Math.round(colossus.position.length());
      $('.focus span').textContent=selected==='colossus'?'До «Чайки» '+d+' м · высота '+Math.round(focus.y)+' м':'«Чайка», «Колосс», «Стриж» и два эсминца';
      if(selected==='colossus')$('.purse').textContent='Метеопатруль · '+patrol.watch.destination+' · '+patrol.watch.phase;
    }
    if(['ore','fuel','supply','tanker','coaster'].includes(selected)){
      const a=life.civil.fleet.find(q=>q.id==='ship/'+selected);
      if(a?.navy.active){
        $('.focus span').textContent=a.salvage.status;
        $('.purse').textContent='В трюме '+a.loaded()+' · на лихтере '+a.salvage.loaded+' · доставлено '+a.salvage.saved;
      }
    }
    if(cruiser[selected]||fleet[selected]){
      const target=cruiser[selected]?'cruiser':selected==='colossus'?'colossus':'carrier';
      const ship=life.civil.fleet.find(a=>a.id==='fleet/'+target);
      if(ship?.navy.active){
        $('.focus span').textContent=ship.navy.lost?'Корабль ушёл под облака':'Авария · '+Math.round(ship.navy.height)+' м над облаками';
        $('.purse').textContent='На борту '+ship.navy.aboard+' · в шлюпках '+ship.navy.rafts+' · спасены '+ship.navy.saved;
      }
    }
    if(selected==='rail'||selected==='pit'){
      const p=life.press;
      if(selected==='pit'){
        $('.focus h2').textContent='Дьеп · шахта № 3';
        $('.focus span').textContent=p.pit===6?'Бункер полон · подъёмник ждёт товарного':'Идёт подъём · добыто партий '+p.mined;
      }
      $('.purse').textContent='Бункер '+p.pit+' из 6 · в поезде '+p.wagon+' · у дока '+p.stock;
    }
    if(site&&room===-1){
      const h=homes[selected],residents=people.filter(p=>p.id===selected);
      $('.focus h2').textContent=h.name;
      $('.focus span').textContent=port(selected)+' · '+(h.marine?'вахтовое жильё':'квартиры у причала')+
        ' · '+((site.breakTime?site.fed:site.food>=site.rations)?'раздача открыта':'раздача закрыта');
      $('.purse').textContent=residents.map(p=>p.name+' '+(p.inside?(p.asleep?'спит':'дома'):p.watch===site.shift?'на смене':'вышел')).join(' · ');
    }
    ops.refresh(selected,host);
    if(person?.letter)$('.purse').textContent='«'+letterText(person.id,person.letter)+'»';
    else if(person)$('.purse').textContent=person.home.name+' № '+(person.watch+1)+' · '+$('.purse').textContent;
    if(shore[selected]){
      $('.focus h2').textContent=({yard:'Верфь Порт-Авала',slip:'Стапель № 2',town:'Порт-Авал',cafe:'«Синяя птица»',ferry:'Паром «Чайка»',wheelhouse:'Рубка «Чайки»',mill:'Булонь · прокат',landing:'Пассажирский причал',mail:'Почтовый «Стриж»',cinema:'Место № 9',post:'Анри Моро',hotel:'Гостиница «Атлас»',homes:'Дом над табачной лавкой'})[selected];
      const m=life.meridian,phase=life.now%90;
      const f=life.aval;
      const show=f.show(life.now);
      $('.focus span').textContent=selected==='mail'?life.post.report(life.now):selected==='cinema'?
        (show===null?'Мастерская Леклер · сеансы в 09:12, 19:00 и 21:32':
          f.premiere!==null&&show>=f.premiere?'Две табуретки и один билет. Наконец все трое увидят конец.':
          life.now-show<39?'Первая часть · братья делят один билет с сестрой':'Копия обрывается. Вторая часть осталась в Булони.'):
        selected==='ferry'||selected==='wheelhouse'?f.report(life.now)+(f.glassHold?' · на борту стекло Г-2':f.windows?' · ждёт стекло Г-2':''):
        selected==='mill'?(!f.mill?'Привод отключён в цехе':f.rolled===4?'Заказ верфи выполнен':!f.steam?'Ждут пара от котельной мельницы':f.pressTime?'Вальцы правят листы · '+f.pressTime+' из 24':'Ждут металл с двух судов из ремонта')+' · готово к отправке '+f.stock:
        selected==='homes'?(life.now%720<48?'Жанна спускается со второго этажа на верфь':life.now%720<180?'Жанна у стапеля · домой в 14:00':
          life.now%720<228?'Конец смены · Жанна возвращается со стапеля':life.now%720<410?'Жанна дома · бельё велено снять до первого шквала':life.now%720<681?'В квартире Жанны погас свет':'Скоро утренняя смена'):
        selected==='landing'?'Из Булони на «Чайке» · через таможню на площадь к «Атласу»':
        selected==='post'||selected==='cafe'?
        (phase<17?'Каждое утро Моро просит оставить второй прибор':phase<30?(life.now<90?'Портье несёт радиограмму':life.post.read?'Портье несёт «Вестник» № '+life.post.read:'Портье идёт к Моро'):
        phase<34?'Портье и Моро у приёмника':phase<45?(life.now<90?'В телеграмме подпись дочери. Три года ни строчки.':life.post.read?'Моро читает «Вестник» № '+life.post.read:'Почту задержала погода'):
        phase<51?'Моро сверяет часы':phase<63?'Моро идёт в «Атлас»':phase<77?(m.berth?'Моро ушёл узнать, кто в двенадцатом':'Моро разглядывает знакомый чемодан'):
        'Моро возвращается к приёмнику'):
        selected==='hotel'?(!m.berth?'Багаж доставлен. Постоялица не прибыла.':life.now>=342?'В пустом номере 12 горит свет':'Номер 12 забронирован для Лизы Моро.'):
        selected==='town'?(life.now>=630?'Красный флаг для «Меридиана» над гостиницей':'Площадь Почтальонов · сюда ходит паром из Булони'):m.report(life.now);
      $('.purse').textContent=selected==='mill'?'Топливо со Стального острова · запас пара '+f.steam+' из 48':selected==='landing'?f.report(life.now):selected==='yard'||selected==='slip'?
        !f.yard?'Компрессор отключён в цехе':f.fitting?'Клепают секцию № '+(f.installed+1):f.hold?'Листы на пароме из Булони':f.stock?'Обшивка ждёт отправки из Булони':
        (life.press.backlog&&!life.press.stock?'Док ждёт руду':life.press.repaired+' судов из ремонта')+' · '+life.ledger.kits+' ремкомпл.':'';
    }
    if(flight.active){
      $('.focus h2').textContent='Свободный облёт';
      $('.focus span').textContent=matchMedia('(pointer:coarse)').matches?'Слева движение · тяните вид для поворота':'WASD · Q вниз · E вверх · Shift быстрее · мышью с зажатой кнопкой — обзор';
      $('.purse').textContent='';
    }
    if(!flight.active&&['ferry','cafe'].includes(selected)){
      const s=life.victuals;
      $('.purse').textContent+=selected==='cafe'?'　Пиво · на кране '+Number(!!s.onTap)+' · в погребе '+s.cellar:'　Хлеб '+s.bread+' · пиво '+s.aboard+' · пустые '+s.returns+' · вино '+s.wine.boat+' · вода '+s.returnWater;
    }
    if(!flight.active&&!special(selected)){
      const sector=({mill:'boulogne',boulogne:'boulogne',dover:'dover',mine:'mine',rig:'rig',factory:'yard',glass:'yard',lingotto:'yard',cable:'yard',nieder:'yard',repair:'yard',yard:'yard',slip:'yard',rail:'rail',express:'rail',localtrain:'rail',shunt:'rail'})[selected];
      if(sector&&!life.grid.power(sector))$('.purse').textContent='Нет тока · '+life.grid.byId[sector].name+' · откройте «Сеть»';
    }
    if(!flight.active&&['hotel','post','cafe'].includes(selected)&&life.meridian.recipient==='father'){
      $('.focus span').textContent='Моро отводит стрелки на восемь минут. Из номера 12 отвечают стуком.';
      $('.purse').textContent='Портье · «Я ведь просил не трогать эти часы».';
    }
    if(!book.hidden)drawBook(book,life);
  }
  const dayFog=world.scene.fogColor.clone(),darkFog=B.Color3.FromHexString('#15293e');
  const daylightIBL=world.scene.environmentIntensity;
  const moonlight=B.Color3.FromHexString('#86acfa'),sunlight=B.Color3.FromHexString('#ffeacc');
  const initial=startPark==='driver'?'driver':new URLSearchParams(location.search).get('view');
  speed(1);flight.set(false);
  if(startPark==='world')select('yard');
  else if(initial==='driver')select('driver');
  else if(startPark==='factory'||initial==='factory')select('factory');
  else if(startPark==='industry')select('industry');
  else if(Object.hasOwn(renewal.views,initial))select(initial);
  else if(Object.hasOwn(craft,initial)&&initial==='tanker'&&new URLSearchParams(location.search).has('route'))select(initial);
  else if(Object.hasOwn(craft,initial))park.show(initial);
  else if(Object.hasOwn(east.views,initial))select(initial);
  else if(Object.hasOwn(halls,initial))select(initial);
  else if(special(initial))select(initial);
  else if(Object.hasOwn(service.views,initial))select(initial);
  else if(startPark||initial==='machines')park.show('ferry');
  else if(initial==='trials')park.show('tow');
  else if(history&&initial==='calais')select('calais');
  else if(initial==='well')select('tower',null,tower.views.indexOf(tower.well));
  else select(initial==='birds'||initial==='pit'||Object.hasOwn(ocean,initial)||Object.hasOwn(cruiser,initial)||Object.hasOwn(fleet,initial)||Object.hasOwn(subjects,initial)||Object.hasOwn(shore,initial)?initial:'yard');
  if(new URLSearchParams(location.search).get('logistics')==='1'){
    toggleBook();$('[data-sheet]').click();
  }
  if(homes[selected]){
    const query=new URLSearchParams(location.search);
    if(query.has('home'))select(selected,null,-1);
    else if(query.has('watch'))select(selected,people.find(p=>p.id===selected&&p.watch===Number(query.get('watch'))));
  }
  if(new URLSearchParams(location.search).get('section')==='1'){
    if(east.views[selected])$('[data-east=cut]').click();
    if(service.air[selected])$('[data-cut]').click();
    const cut={express:'expresscut',shunt:'moysecut',localtrain:'localcut',fort:'fortcut'}[selected];
    if(cut)select(cut);
    if(selected==='rail')select('railcut');
    if(selected==='hyperboloid')select('opticalcut');
    if(selected==='glass')select('glasscut');
    if(['shovel','quarry'].includes(selected))select('shovelcut');
    if(selected==='decauville')select('skipcut');
    if(renewal.views[selected])$('[data-renewal=cut]').click();
  }
  if(new URLSearchParams(location.search).get('seat')==='1'){
    if(east.views[selected])$('[data-east=first]').click();
    if(renewal.views[selected])$('[data-renewal=first]').click();
    const cab={express:'expresscab',shunt:'moysecab',localtrain:'localcab',fort:'fortdesk'}[selected];
    if(cab)select(cab);
    if(selected==='rail')select('railcab');
    if(selected==='hyperboloid')select('opticalseat');
    if(selected==='glass')select('glassfloor');
    if(['shovel','quarry'].includes(selected))select('shovelcab');
    if(selected==='decauville')select('sandwinch');
    if(service.air[selected])$('[data-seat]').click();
    else if(park.active)host.querySelector('[data-station="first"]')?.click();
  }
  if(renewal.views[selected]&&new URLSearchParams(location.search).get('walk')==='1')$('[data-renewal=walk]').click();
  if(new URLSearchParams(location.search).has('grid'))openGrid();
  if(initial==='free'){track();fly(true)}
  if(!park.active&&selected!=='factory'&&startPark!=='industry')film(initial==='live');
  if(startPark==='world')destinations.open();
  const sheet=new URLSearchParams(location.search).get('plans');
  if(!park.active&&!host.classList.contains('reading'))watchDesk.launch(sheet);
  if(!park.active&&new URLSearchParams(location.search).get('paper')==='1')togglePaper();
  return {
    focus,life,
    get sheltered(){return !flight.active&&(selected==='ocean'&&abyss.inside||factory.indoors||renewal.indoors||east.inside||park.enclosed||selected==='hangar'||selected==='boatswain'||selected==='wheelhouse'||((selected==='winch'||selected==='balloon')&&carriage.position.y<5.53))},
    update(dt){
      life.civil.unpose();
      helm.restore();
      let moved=false;
      if(flight.active){
        if(host.classList.contains('reading'))flight.reset();
        moved=flight.update(dt,focus);world.updateShadowFocus?.(focus);
      }
      moved=renewal.stepWalk(dt,azimuth)||moved;
      if(flight.active||host.classList.contains('reading')||drawings.active||!rate)guard.stick.reset();
      const elapsed=dt*rate;
      const veil=episode.update(elapsed,channels.includes(selected)&&!flight.active?selected:null);
      world.skyMat?.setFloat('uCurtain',veil);
      if(elapsed||stamp<0){
        const nightButton=$('#obsNight');
        if(nightButton.ariaPressed!==String(life.grid.nightTest)){
          nightButton.ariaPressed=String(life.grid.nightTest);nightButton.textContent=life.grid.nightTest?'По часам':'Ночь';
        }
        const hours=8+(world.simTime-life.origin+elapsed)/30;
        const daylight=life.grid.nightTest?0:(1-veil)*Math.min(1,Math.max(0,.5+Math.sin((hours-6)*Math.PI/12)*1.24));
        world.timeOfDay=.018+.702*daylight;
        if(world.graphics)world.graphics.nightWatch=1-daylight;
        world.scene.environmentIntensity=.24+(daylightIBL-.24)*daylight;
        B.Color3.LerpToRef(darkFog,dayFog,daylight,world.scene.fogColor);
        world.sunDirLight.intensity=.35+2.17*daylight;
        world.hemiLight.intensity=.23+.81*daylight;
        B.Color3.LerpToRef(moonlight,sunlight,daylight,world.sunDirLight.diffuse);
        world.skyMat?.setFloat('uTimeOfDay',world.timeOfDay);
      }
      if(elapsed){
        world._skyLifeCtx={airLine:line,isPlaying:false,camera};
        world.update(elapsed,null,camera.position);
        world.industrialCranes?.update(elapsed);
        history?.update(world.simTime,1,false);
        fourth?.update(world.simTime,camera);
      }
      if(rolling&&elapsed&&news.hidden&&panel.hidden&&book.hidden){
        const shot=reel.next(dt,selected,rate);
        if(shot)select(shot[0],shot[1],0,true);
      }
      factory.frame(elapsed,dt,camera.position,flight.active);
      east.frame(elapsed,flight.active);
      service.frame(elapsed,selected);
      abyss.move(dt,azimuth,selected==='ocean'&&!flight.active&&!radio.open&&!host.classList.contains('reading'));
      abyss.update(elapsed,flight.active?'':selected);
      network.update(elapsed,selected,camera.position);
      watchDesk.update(elapsed);
      board.update(elapsed,selected);food.update(selected);lower.update(elapsed,flight.active?'':selected);
      lab.update(elapsed,flight.active?'':selected);
      street.update(elapsed,flight.active?'':selected);
      cityTrain.update(elapsed,flight.active?'':selected);
      region.update(elapsed,flight.active?'':selected);
      guard.update(elapsed,flight.active?'':selected);fair.update(elapsed,flight.active?'':selected);
      renewal.frame(elapsed,camera);
      park.frame(elapsed);
      if(park.active||flight.active)helm.stop();
      helm.frame(elapsed);
      if(!flight.active)track();
      service.mist();
      if(shore[selected]&&stamp<0){
        yard.update(world.simTime,camera.position);
        if(selected==='post'&&!flight.active)track();
      }
      if(((selected==='birds'||selected==='kites'||selected==='ferry'||selected==='wheelhouse'||ocean[selected]||fleet[selected]||cruiser[selected])&&stamp<0)||(person&&!person.inside&&!person.crew.root.isEnabled()))traffic.update(world.simTime,0,camera.position);
      if(!elapsed){
        if(stamp<0||moved){
          if(moved)yard.update(world.simTime,camera.position);
          world.updateStreaming(camera.position);
          traffic.update(world.simTime,0,camera.position);
        }
        world.weather.clouds(world.simTime,camera.position);
        updateNearClouds(world.cloudClusters,camera.position,world.sunDir,world.timeOfDay,world.simTime,world.scene.metadata.graphicsQuality);
      }
      for(const port of ports)port.update();
      const door=renewal.walking?null:nearest(),hint=door?(flight.active?'G':'E')+' · '+addresses[door][1]:'Войти в здание';
      doors.classList.toggle('nearby',!!door);
      if(doors.options[0].text!==hint)doors.options[0].text=hint;
      read();park.update(rate,world.simTime);
      if(special(selected)&&!flight.active&&!park.active){
        const [title,status,note]=(selected==='ocean'?abyss:lab.has(selected)?lab:street.has(selected)?street:cityTrain.has(selected)?cityTrain:region.has(selected)?region:fair.has(selected)?fair:guard.has(selected)?guard:lower.has(selected)?lower:food.has(selected)?food:board.has(selected)?board:episode).panel(selected,$('.watch'));
        for(const [id,value] of [['.focus h2',title],['.focus span',status],['.purse',note]]){
          const el=$(id);if(el.textContent!==value)el.textContent=value;
        }
      }
      if(!park.active&&!flight.active&&(airNames[selected]||seaNames[selected])){
        const watch=$('.watch');
        if(!watch.querySelector('.helm'))watch.insertAdjacentHTML('afterbegin','<div class="helm">'+helm.buttons()+'</div>');
        if(helm.active){
          $('.focus span').textContent='Ходовая проба · '+helm.status;
          $('.purse').textContent=helm.instruments;
        }
      }
      if(!panel.hidden)weather.draw();
      if(!news.hidden)paper.paint();
    },
    dispose(){
      if(world.graphics)world.graphics.nightWatch=0;
      world.scene.environmentIntensity=daylightIBL;world.scene.fogColor.copyFrom(dayFog);
      helm.stop();lab.dispose();street.dispose();cityTrain.dispose();region.dispose();fair.dispose();guard.dispose();abyss.dispose();lower.dispose();food.dispose();episode.dispose();board.dispose();ports.forEach(p=>p.dispose());network.dispose();factory.dispose();renewal.dispose();east.dispose();park.dispose();seat.dispose();service.dispose();fourth?.root.dispose();history?.root.dispose();restoreSight();radio.dispose();controller.abort();host.remove();world.channel.traffic=null;line.ledger.life=null}
  };
}
