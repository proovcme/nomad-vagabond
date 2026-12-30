const groups=[
  ['Поезда','driver railnet balance signalbox shunt express goods rail electric oiltrain micheline kemper skyrail nightTrain emucab oilcab michcab kempcab skyhelm'],
  ['Флот и авиация','ocean cruiser carrier surcouf airship akron convoy ferry wheelhouse ore fuel feeder coaster birds'],
  ['Города','town dover boulogne blanche rouge cabaret fair tower midnight harvest'],
  ['Промышленность','industry orders yard factory repair glass rig mine power waterworks well waterIntake waterDesk waterCut'],
  ['Энергетика','trimDesk powerDesk generation quarter lowStation serviceBox windfleet honnef span lights heat substation subdesk highlift highdesk'],
  ['Службы и опыты','tesla goldIsland descent jonah meridian flight17 sectors hq defence nightCab raidSite civil apron chlDesk earDesk filterRoom vectorDesk fort rocket'],
  ['Разрезы и узлы','trimCut trimScope emucut oilcut michcut kempcut skycut subcut rockbase ringcut pantograph pour pneurail kempmagnet skylock']
];
const first=[
  ['driver','Вести поезд','Из Ла-Ага в Барфлёр'],['fly','Облететь острова','Свободная камера'],
  ['cruiser','На «Бродягу»','Палуба и ангар'],['town','В порт','Площадь Порт-Авала'],
  ['waterworks','На водокачку','Вода и электричество'],['film','Кинохроника','Наблюдать за миром']
];
const tags={ocean:'подлодка поиск спасатель конвой тральщик госпиталь дирижабль besson коверт бел геддес эллинг маяк шаропоезд ярмольчук майо short mayo',civil:'эвакуация разрушения пожарные дома мосты пути суда ЛЭП налёт',raidSite:'бомбы бомбардировщики разрушение зданий истребители сопровождение эскорт ястреб',apron:'стоянка аэродром бензозаправщик механик ветер полоса истребитель',nightCab:'лётчик пилот сова пилотировать перехват налёты истребитель',chlDesk:'радар пво ночной перехват радиолокатор CHL',earDesk:'звук акустические зеркала Денж',vectorDesk:'сова истребитель радио',balance:'вес мост домкраты лебёдки компенсатор дрейф островов',shunt:'маневры манёвры вагоны сортировка',well:'вода туман',factory:'завод винты',convoy:'корабли суда эскорт',driver:'поезд машинист кабина вести экспресс железная дорога',waterworks:'вода водопровод вода дождь осадки башня насос цистерна водоснабжение',powerDesk:'сеть электросеть авария диспетчерская',quarter:'дом ввод свет щиток трансформатор предохранитель',honnef:'Хоннеф ветробашня высотная 270 метров',electric:'поезд электричка контактная сеть пантограф',oiltrain:'бензин солярка топливо заправка',substation:'тяговые подстанции напряжение',windfleet:'генерация ВЭС электричество ветер',micheline:'мишлен шины почта железная дорога micheline',kemper:'магнитная дорога подвес поезд кемпера',skyrail:'железнодорожный паром Дьеп Булонь жезл поезд',goods:'грузовые поезда грузы составитель вагоны расписание третьего пути экономика',signalbox:'жезл пути семафор разъезд связь график расписание телеграф',tesla:'биплан лаборатория катер бенни ворденклиф турбина',rouge:'канкан танец кабаре',
  goldIsland:'гиперболоид',surcouf:'подлодка сюркуф',akron:'самолёт самолеты',generation:'ток электричество',railnet:'поезд железная дорога'};
const clean=s=>s.toLowerCase().replaceAll('ё','е').trim();
export function worldMenu(host,subjects){
  const nav=host.querySelector('footer nav'),foot=nav.parentElement;
  const more=host.querySelector('#moreTools'),tools=host.querySelector('#worldTools');
  const rest=new Set(Object.keys(subjects));
  const sections=groups.map(([label,ids])=>[label,ids.split(' ').filter(id=>rest.delete(id))]);
  if(rest.size)sections.push(['Другие места',[...rest]]);
  nav.innerHTML='<button id="places" aria-controls="destinations" aria-expanded="false" title="Поиск по миру · /">Мир</button>'+
    '<button id="inHand" aria-expanded="false">Управление</button>'+
    '<button id="angles" aria-expanded="false">Виды</button>'+
    '<div id="destinations" hidden><div class="finder"><strong>Ла-Манш</strong><input type="search" aria-label="Поиск по миру" placeholder="Найти место или занятие">'+
    '<button id="closeMap" aria-label="Закрыть список">✕</button></div>'+
    '<div class="directory"><div class="topics">'+['С чего начать',...sections.map(g=>g[0])].map((t,i)=>'<button data-topic="'+i+'">'+t+'</button>').join('')+
    '</div><div class="entries"><div class="journeys">'+first.map(([key,title,line])=>'<button data-jump="'+key+'"><b>'+title+'</b><span>'+line+'</span></button>').join('')+
    '</div><div class="stops">'+sections.map(([title,ids],i)=>'<section data-shelf="'+(i+1)+'"><h3>'+title+'</h3>'+ids.map(k=>'<button data-view="'+k+'">'+subjects[k]+'</button>').join('')+'</section>').join('')+
    '</div><p hidden>Совпадений нет. Попробуйте «поезд» или «вода».</p></div></div></div>';
  const list=nav.querySelector('#destinations'),field=list.querySelector('input'),places=nav.querySelector('#places'),angles=nav.querySelector('#angles');
  const results=list.querySelector('.entries'),journeys=list.querySelector('.journeys');
  let topic=0;
  function filter(){
    const term=clean(field.value);
    journeys.hidden=!!term||topic!==0;
    for(const b of list.querySelectorAll('[data-topic]'))b.setAttribute('aria-pressed',String(!term&&+b.dataset.topic===topic));
    for(const g of list.querySelectorAll('section')){
      for(const b of g.querySelectorAll('[data-view]')){
        const text=clean(b.textContent+' '+(tags[b.dataset.view]||''));
        b.hidden=term?!term.split(/\s+/).every(t=>text.includes(t)):+g.dataset.shelf!==topic;
      }
      g.hidden=!g.querySelector('button:not([hidden])');
    }
    list.querySelector('p').hidden=!journeys.hidden||!!list.querySelector('section:not([hidden])');
    results.scrollTop=0;
  }
  for(const b of list.querySelectorAll('[data-topic]'))b.onclick=()=>{
    topic=+b.dataset.topic;field.value='';filter();
  };
  const hand=nav.querySelector('#inHand'),watch=host.querySelector('#unfoldWatch');
  function instruments(on){
    foot.classList.toggle('using-tools',on);
    hand.setAttribute('aria-expanded',String(on));
    hand.textContent=on?'Убрать':'Управление';
  }
  function unfold(on){
    host.classList.toggle('full-watch',on);
    watch.setAttribute('aria-expanded',String(on));
    watch.textContent=on?'Свернуть':'Вахта';
    if(!on)toolbox(false);
  }
  watch.onclick=()=>unfold(!host.classList.contains('full-watch'));
  hand.onclick=()=>{open(false);showAngles(false);instruments(!foot.classList.contains('using-tools'))};
  function toolbox(on){
    tools.hidden=!on;more.setAttribute('aria-expanded',String(on));
    if(on)open(false);
  }
  more.onclick=()=>toolbox(tools.hidden);
  tools.addEventListener('click',e=>{if(e.target.closest('button'))toolbox(false)});
  function showAngles(on){
    foot.classList.toggle('show-angles',on);
    if(on)instruments(false);
    angles.setAttribute('aria-expanded',String(on));angles.textContent=on?'Назад':'Виды';
    foot.querySelector('.watch').scrollTop=0;
  }
  function open(on,keyboard=false){
    list.hidden=!on;places.setAttribute('aria-expanded',String(on));
    if(on){
      toolbox(false);showAngles(false);field.value='';filter();list.scrollTop=0;
      if(keyboard||matchMedia('(pointer:fine)').matches)field.focus({preventScroll:true});
    }
  }
  places.onclick=()=>open(list.hidden);
  angles.onclick=()=>{open(false);showAngles(!foot.classList.contains('show-angles'))};
  nav.querySelector('#closeMap').onclick=()=>open(false);
  field.oninput=filter;
  host.addEventListener('pointerdown',e=>{
    if(!tools.hidden&&!tools.contains(e.target)&&!more.contains(e.target))toolbox(false);
    if(!list.hidden&&!nav.contains(e.target))open(false);
    if(!foot.contains(e.target)&&foot.classList.contains('show-angles'))showAngles(false);
  },true);
  return {
    open(){open(true)},
    change(key,title){
      instruments(['ocean','apron','civil','raidSite','airCover','bombCam'].includes(key));unfold(false);
      host.querySelector('#watchTitle').textContent=title||subjects[key]||'Ла-Манш';
    },
    close(){toolbox(false);if(!list.hidden)open(false);if(foot.classList.contains('show-angles'))showAngles(false)},
    key(e){
      if(e.code==='Escape'&&tools.hidden&&list.hidden){
        if(foot.classList.contains('using-tools')){instruments(false);return true}
        if(host.classList.contains('full-watch')){unfold(false);return true}
      }
      if(!tools.hidden){if(e.code==='Escape'){e.preventDefault();toolbox(false);more.focus()}return true}
      if(!list.hidden){
        if(e.code==='Escape'){e.preventDefault();open(false);places.focus()}
        else if(e.key==='Enter'&&e.target===field){e.preventDefault();(journeys.hidden?list.querySelector('[data-view]:not([hidden])'):journeys.firstElementChild)?.click()}
        return true;
      }
      if(e.code==='Escape'&&foot.classList.contains('show-angles')){showAngles(false);return true}
      if(e.code==='Slash'&&!e.target.matches('input,textarea')&&places.offsetWidth){e.preventDefault();open(true,true);return true}
      return false;
    }
  };
}
