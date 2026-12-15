import {newspaper} from './channelPaper.js';
import {updateNearClouds} from './nearClouds.js';
import {weatherChart} from './weatherChart.js';
import {weatherName,windText} from './channelAir.js';
import {settlements,mealPrice,portTime,tenderPosition,commodities} from './channelLife.js';
import {startChannelLife} from './channelTraffic.js';

const pictures={dover:'dover-town',boulogne:'boulogne-town',mine:'dredger',rig:'oilfield'};
const port=id=>settlements[id].name;
const clock=t=>portTime(t).clock;
const subjects={mine:'Рудокоп',rig:'Стальной остров',dover:'Дувр',boulogne:'Булонь',
  ore:'Крот',fuel:'Фитиль',feeder:'Ласточка',coaster:'Сухогруз',rail:'Товарный поезд',tower:'Башня Татлина'};

function route(v,t){
  const leg=tenderPosition(v,t);
  if(v.waiting)return port(leg.a)+' · задержка из-за шквала';
  const cargo=v.hold?commodities[v.hold.kind]+' × '+v.hold.lots:'порожнем';
  return port(leg.a)+' → '+port(leg.b)+' · '+(leg.elapsed<8?'у причала, ещё '+(2*(8-leg.elapsed))+' мин':cargo+' · ещё '+(2*leg.eta)+' мин');
}
function report(life,id){
  const s=life.sites[id];
  if(s.breakTime)return s.fed?'Обеденный перерыв':s.food<s.rations?'Нет провизии':'Не хватило жетонов';
  return life.reason(id)||(!s.fed?'Неполная смена':'Идёт работа');
}

function drawBook(page,life){
  const log=page.querySelector('aside'),ledger=life.ledger;
  const number=1+Math.floor(life.now/180)%4;
  for(const [id,s] of Object.entries(life.sites)){
    const card=page.querySelector('[data-card="'+id+'"]');
    const bar=(title,value)=>'<div class="stock"><span>'+title+'</span><meter min="0" max="12" value="'+value+'"></meter><b>'+value+'</b></div>';
    card.querySelector('section').innerHTML='<div>'+settlements[id].people+' жителей · на смене '+s.onShift+'</div>'+
      '<strong>'+settlements[id].trade+'</strong> · циклов за день '+s.productionToday+'<div class="work-status '+(life.reason(id)||!s.fed?'low':'')+'">'+report(life,id)+'</div>'+
      '<div class="lunch">'+(mealPrice(s)?'Цена обеда · '+mealPrice(s)+' жет.':'Столовая закрыта')+'</div>'+
      bar('Провизия',s.food)+bar(s.ore!==undefined?'Руда':'Топливо',s.ore??s.fuel);
  }
  page.querySelector('.tenders').innerHTML=life.vessels.map(v=>'<div><b>«'+v.name+'»</b><br>'+route(v,life.now)+'</div>').join('');
  page.querySelector('.stocks').innerHTML='<b>Дувр</b> · мука '+ledger.portFlour+' · запчасти '+ledger.spares+' · ремкомплекты '+ledger.kits+
    '<br><b>Булонь</b> · зерно '+ledger.grain+' · мука '+ledger.flour+' · запчасти '+ledger.millParts+
    '<br><b>Остров печати</b> · вода '+life.water.volume+' из 12 м³ · прачечная / выстирано партий '+life.water.washed+' · пропущено '+life.water.missed+
    '<br><b>Дьеп – Булонь</b> · '+(life.press.stopped?'поезд стоит':life.press.cut?'до ближайшей станции':'по графику')+
    ' · руда у дока '+life.press.stock+' · цена '+life.press.orePrice+' жет. · очередь '+life.press.backlog+
    '<br><b>«Ласточка»</b> · '+ledger.manifest+' &nbsp; / &nbsp; <b>Сухогруз</b> · '+ledger.describeHold(ledger.shipCargo);
  log.innerHTML='<h3>Хроника · смена № '+number+'</h3>'+life.history.map(e=>'<div class="dispatch"><time>'+clock(e.time)+'</time><span>'+e.message+'</span></div>').join('');
}

export function observeChannel(world,camera,exit){
  startChannelLife(world);
  const traffic=world.channel.traffic,{life,people}=traffic;
  const {rig,dredger}=world.channel.industry;
  const B=BABYLON,V=B.Vector3,line=world.airLine;
  const views={
    mine:[dredger.group,[6,-5,4],[55,38,96]],
    rig:[rig.group,[0,16,-7],[-103,68,-132]],
    dover:[line.quays[0].root,[-38,6,0],[-132,63,78]],
    boulogne:[line.quays[1].root,[-38,6,0],[-127,57,-79]],
  };
  const host=document.createElement('section');
  host.id='observer';
  host.innerHTML='<header><div class="masthead"><b>ЛА-МАНШ</b><span id="obsTime"></span></div>'+
    '<div class="rates">'+[0,1,4,16].map(n=>'<button data-rate="'+n+'">'+(n?n+'×':'Пауза')+'</button>').join('')+'</div>'+
    '<div class="tools"><button id="obsPaper">Газета</button><button id="obsWeather">Погода</button><button id="obsBook">Экономика</button><button id="obsExit">В меню ×</button></div></header>'+
    '<div id="newsPanel" hidden></div><div id="weatherPanel" hidden></div><div class="orbital" aria-label="Обзор в 3D"></div>'+
    '<div id="obsLedger" hidden><div><h2>Портовая ведомость</h2><div class="ports">'+
    Object.entries(settlements).map(([id,meta])=>'<button data-card="'+id+'"><img src="assets/encyclopedia/plates/'+pictures[id]+'.webp" alt=""><h3>'+meta.name+' ↗</h3><section></section></button>').join('')+
    '</div><div class="tenders"></div><div class="stocks"></div>'+
    '<p>Мельнице нужны зерно, топливо и запчасти из Дувра. Хлеб из местной муки везут на промыслы. Перед обедом касса выдаёт до двух жетонов и ещё один за выпуск продукции. Чем меньше еды, тем дороже обед. Если обед пропущен, на работу выходит половина смены.</p><div class="guide">Выберите поселение, затем имя. Точка отмечает дежурного. Вращайте вид мышью, приближайте колесом. Пробел — пауза, M — ведомость.</div></div><aside></aside></div>'+
    '<footer><div class="focus"><div><h2></h2><span></span><div class="purse"></div></div><button id="windReport"></button><div class="watch"></div></div>'+
    '<nav>'+Object.entries(subjects).map(([key,title])=>'<button data-view="'+key+'">'+title+'</button>').join('')+'</nav></footer>';
  document.body.append(host);
  const $=selector=>host.querySelector(selector);
  const book=$('#obsLedger'),surface=$('.orbital');
  const controller=new AbortController();
  let selected='mine',person=null,rate=1,previous=1,zoom=1,azimuth=0,elevation=0,stamp=-1;
  function speed(n){
    if(n)previous=n;
    rate=n;
    for(const button of host.querySelectorAll('[data-rate]'))button.setAttribute('aria-pressed',String(+button.dataset.rate===n));
  }
  const focus=new V();
  const panel=$('#weatherPanel');
  const news=$('#newsPanel'),paper=newspaper(news,life);
  let survey=null,room=0;
  const tower=world.channel.tower;
  function togglePaper(){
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
    survey={target:new V(p.x,p.y,p.z),label};
    select('survey');
  });
  function toggleWeather(){
    if(!news.hidden)togglePaper();
    if(!book.hidden)toggleBook();
    panel.hidden=!panel.hidden;
    $('#obsWeather').textContent=panel.hidden?'Погода':'Закрыть';
    $('#obsWeather').setAttribute('aria-expanded',String(!panel.hidden));
    host.classList.toggle('reading',!panel.hidden);
    if(!panel.hidden)weather.open(focus);
  }
  function toggleBook(){
    if(!news.hidden)togglePaper();
    if(!panel.hidden)toggleWeather();
    book.hidden=!book.hidden;
    $('#obsBook').textContent=book.hidden?'Экономика':'Закрыть';
    $('#obsBook').setAttribute('aria-expanded',String(!book.hidden));
    host.classList.toggle('reading',!book.hidden);
    stamp=-1;
  }
  function select(key,worker=null,volume=0){
    if(!news.hidden)togglePaper();
    if(!book.hidden)toggleBook();
    if(!panel.hidden)toggleWeather();
    selected=key;person=worker;room=volume;
    world.weather.monument=key==='tower'?tower.group:null;
    if(key==='tower'){
      const {at,eye}=tower.views[room];
      views.tower=[tower.root,at,eye];
    }
    zoom=1;azimuth=elevation=0;stamp=-1;
    for(const b of host.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===key));
    const workers=people.filter(p=>p.id===key);
    $('.watch').classList.toggle('tower-stops',key==='tower');
    $('.watch').innerHTML=key==='tower'?tower.views.map(({label},i)=>
      '<button data-room="'+i+'" aria-pressed="'+(room===i)+'">'+label+'</button>').join(''):workers.length?'<button data-worker="all" aria-pressed="'+(!person)+'">Общий вид</button>'+
      workers.map(p=>'<button data-worker="'+p.watch+'" aria-pressed="'+(person===p)+'">'+p.name+'</button>').join(''):'';
  }
  host.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const {view,card,worker,rate}=button.dataset;
    if(view||card)select(view||card);
    if(button.dataset.room)select('tower',null,Number(button.dataset.room));
    if(button.hasAttribute('data-well'))select('tower',null,tower.views.indexOf(tower.well));
    if(worker)select(selected,people.find(p=>p.id===selected&&p.watch===Number(worker)));
    if(rate)speed(Number(rate));
    if(button.id==='windReport'||button.id==='obsWeather')toggleWeather();
    if(button.id==='obsPaper')togglePaper();
    if(button.id==='obsBook')toggleBook();
    if(button.id==='obsExit')exit();
  };
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.code!=='Space')return;
    if(e.code==='Escape')!news.hidden?togglePaper():!panel.hidden?toggleWeather():book.hidden?exit():toggleBook();
    else if(e.code==='KeyG')togglePaper();
    else if(e.code==='KeyW')toggleWeather();
    else if(e.code==='Space'){e.preventDefault();if(!e.repeat)speed(rate?0:previous)}
    else if(e.code==='KeyM')toggleBook();
    else if(['ArrowRight','ArrowLeft'].includes(e.code)){
      const keys=Object.keys(subjects);
      select(keys[(keys.indexOf(selected)+(e.code==='ArrowRight'?1:-1)+keys.length)%keys.length]);
    }else return;
    e.stopImmediatePropagation();
  },{capture:true,signal:controller.signal});
  const pointers=new Map();
  const limitZoom=value=>Math.max(.22,Math.min(3,value));
  function spread(){
    const [a,b]=pointers.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  }
  surface.onpointerdown=e=>{
    surface.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  };
  surface.onpointermove=e=>{
    const from=pointers.get(e.pointerId);
    if(!from)return;
    const before=pointers.size===2?spread():0;
    pointers.set(e.pointerId,e);
    if(before){zoom=limitZoom(zoom*before/spread());return}
    azimuth+=(e.x-from.x)*.008;
    elevation=Math.max(-1.1,Math.min(1.35,elevation+(e.y-from.y)*.006));
  };
  surface.onlostpointercapture=e=>pointers.delete(e.pointerId);
  surface.onwheel=e=>{e.preventDefault();zoom=limitZoom(zoom*Math.exp(e.deltaY*.001))};
  surface.ondblclick=()=>{zoom=1;azimuth=elevation=0};
  function track(){
    let aim,offset;
    if(selected==='survey'){
      aim=survey.target.clone();
      offset=new V(-200,140,165);
    }else if(person){
      const matrix=person.root.computeWorldMatrix(true);
      const at=person.crew.root.position.add(new V(0,1.08,0));
      aim=V.TransformCoordinates(at,matrix);
      offset=V.TransformNormal(V.FromArray(person.alongX?[2.65,2.1,-3.85]:[-3.4,1.58,2.85]),matrix);
    }else if(selected==='rail'){
      const m=traffic.train.vehicle.computeWorldMatrix(true);
      aim=V.TransformCoordinates(new V(-4,2,0),m);
      offset=V.TransformNormal(new V(16,8,24),m);
    }else if(views[selected]){
      const [root,target,eye]=views[selected],m=root.computeWorldMatrix(true);
      aim=V.TransformCoordinates(V.FromArray(target),m);
      offset=V.TransformCoordinates(V.FromArray(eye),m).subtract(aim);
    }else{
      const tender=life.vessels.find(v=>v.id===selected);
      const boat=tender?.boat||(selected==='feeder'?line.planes[1].root:line.harbourShips[0]);
      aim=boat.position.clone();
      if(selected==='fuel')aim.y+=3;
      offset=selected==='coaster'?new V(64,39,73):tender?new V(18,10,20):new V(23,11,23);
    }
    const a=azimuth+Math.atan2(offset.z,offset.x);
    const b=Math.max(-.55,Math.min(1.48,elevation+Math.asin(offset.y/offset.length())));
    const aspect=world.scene.getEngine().getAspectRatio(camera);
    // The well stands between the lower trusses. Fit its width on portrait
    // displays without pushing the camera behind the opposite truss.
    const wellView=selected==='tower'&&tower.views[room]===tower.well;
    const width=wellView ? .56 : person ? .84 : selected==='tower'&&!room ? .78 : 1.38;
    const r=offset.length()*zoom*Math.max(person?1.06:1.13,width/aspect);
    camera.fov=.81;
    camera.position.copyFrom(aim).addInPlaceFromFloats(r*Math.cos(b)*Math.cos(a),r*Math.sin(b),r*Math.cos(b)*Math.sin(a));
    focus.copyFrom(aim);
    if(selected==='survey')camera.position.y=Math.max(138,camera.position.y);
    aim.y-=r*.04;
    camera.setTarget(aim);
    world.updateShadowFocus?.(aim);
  }
  function read(){
    if(stamp===life.now)return;
    stamp=life.now;
    const wind=world.air.sample(focus,world.simTime);
    $('#windReport').textContent=weatherName(wind)+' · '+windText(wind);
    const time=portTime(life.now);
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
    if(!book.hidden)drawBook(book,life);
  }
  const moonlight=B.Color3.FromHexString('#86acfa'),sunlight=B.Color3.FromHexString('#ffeacc');
  const initial=new URLSearchParams(location.search).get('view');
  speed(1);
  if(initial==='well')select('tower',null,tower.views.indexOf(tower.well));
  else select(Object.hasOwn(subjects,initial)?initial:'mine');
  if(new URLSearchParams(location.search).get('paper')==='1')togglePaper();
  return {
    focus,
    update(dt){
      const elapsed=dt*rate;
      if(elapsed){
        const hours=8+(world.simTime-life.origin+elapsed)/30;
        const daylight=Math.min(1,Math.max(0,.5+Math.sin((hours-6)*Math.PI/12)*1.24));
        world.timeOfDay=.06+.66*daylight;
        world.sunDirLight.intensity=.87+1.65*daylight;
        world.hemiLight.intensity=.42+.62*daylight;
        B.Color3.LerpToRef(moonlight,sunlight,daylight,world.sunDirLight.diffuse);
        world._skyLifeCtx={airLine:line,isPlaying:false,camera};
        world.update(elapsed,null,camera.position);
        world.industrialCranes?.update(elapsed);
      }
      track();
      if(person&&!person.crew.root.isEnabled())traffic.update(world.simTime,0,camera.position);
      if(!elapsed){
        if(stamp<0){
          world.updateStreaming(camera.position);
          traffic.update(world.simTime,0,camera.position);
        }
        world.weather.clouds(world.simTime,camera.position);
        updateNearClouds(world.cloudClusters,camera.position,world.sunDir,world.timeOfDay,world.simTime,world.scene.metadata.graphicsQuality);
      }
      read();
      if(!panel.hidden)weather.draw();
      if(!news.hidden)paper.paint();
    },
    dispose(){controller.abort();host.remove();world.channel.traffic=null;line.ledger.life=null}
  };
}
