const groups=[
  ['Порты и улицы','dover boulogne town blanche rouge cabaret fair industry tower midnight'],
  ['Машины и рейсы','cruiser surcouf carrier airship akron railnet electric oiltrain substation windfleet honnef micheline kemper skyrail goods signalbox rail nightTrain ore fuel feeder coaster'],
  ['Снабжение','orders rig mine yard power powerDesk quarter waterworks glass generation span lights heat harvest'],
  ['Службы и опыты','tesla goldIsland descent jonah meridian flight17 sectors hq defence fort rocket']
];
const tags={waterworks:'вода водопровод вода дождь осадки башня насос цистерна водоснабжение',powerDesk:'сеть электросеть авария диспетчерская',quarter:'дом ввод свет щиток трансформатор предохранитель',honnef:'Хоннеф ветробашня высотная 270 метров',electric:'поезд электричка контактная сеть пантограф',oiltrain:'бензин солярка топливо заправка',substation:'тяговые подстанции напряжение',windfleet:'генерация ВЭС электричество ветер',micheline:'мишлен шины почта железная дорога micheline',kemper:'магнитная дорога подвес поезд кемпера',skyrail:'железнодорожный паром Дьеп Булонь жезл поезд',goods:'грузовые поезда грузы составитель вагоны расписание третьего пути экономика',signalbox:'жезл пути семафор разъезд связь график расписание телеграф',tesla:'биплан лаборатория катер бенни ворденклиф турбина',rouge:'канкан танец кабаре',
  goldIsland:'гиперболоид',surcouf:'подлодка сюркуф',akron:'самолёт самолеты',generation:'ток электричество',railnet:'поезд железная дорога'};
const clean=s=>s.toLowerCase().replaceAll('ё','е').trim();
export function worldMenu(host,subjects){
  const nav=host.querySelector('footer nav'),foot=nav.parentElement;
  const rest=new Set(Object.keys(subjects));
  const sections=groups.map(([label,ids])=>[label,ids.split(' ').filter(id=>rest.delete(id))]);
  if(rest.size)sections.push(['Другие места',[...rest]]);
  nav.innerHTML='<button id="places" aria-controls="destinations" aria-expanded="false" title="Поиск по миру · /">☰ Мир</button>'+
    '<button id="angles" aria-expanded="false">Виды</button>'+
    '<div id="destinations" hidden><div class="finder"><input type="search" aria-label="Поиск по миру" placeholder="Куда отправимся?">'+
    '<button id="closeMap" aria-label="Закрыть список">✕</button></div><div class="stops">'+
    sections.map(([title,ids])=>'<section><h3>'+title+'</h3>'+ids.map(k=>'<button data-view="'+k+'">'+subjects[k]+'</button>').join('')+'</section>').join('')+
    '</div><p hidden>Совпадений нет</p></div>';
  const list=nav.querySelector('#destinations'),field=list.querySelector('input'),places=nav.querySelector('#places'),angles=nav.querySelector('#angles');
  function filter(){
    const term=clean(field.value);
    for(const b of list.querySelectorAll('[data-view]'))b.hidden=!clean(b.textContent+' '+(tags[b.dataset.view]||'')).includes(term);
    for(const g of list.querySelectorAll('section'))g.hidden=!g.querySelector('button:not([hidden])');
    list.querySelector('p').hidden=!!list.querySelector('section:not([hidden])');
  }
  function showAngles(on){
    foot.classList.toggle('show-angles',on);
    angles.setAttribute('aria-expanded',String(on));angles.textContent=on?'Назад':'Виды';
    foot.querySelector('.watch').scrollTop=0;
  }
  function open(on,keyboard=false){
    list.hidden=!on;places.setAttribute('aria-expanded',String(on));
    if(on){
      showAngles(false);field.value='';filter();list.scrollTop=0;
      if(keyboard||matchMedia('(pointer:fine)').matches)field.focus({preventScroll:true});
    }
  }
  places.onclick=()=>open(list.hidden);
  angles.onclick=()=>{open(false);showAngles(!foot.classList.contains('show-angles'))};
  nav.querySelector('#closeMap').onclick=()=>open(false);
  field.oninput=filter;
  host.addEventListener('pointerdown',e=>{
    if(!list.hidden&&!nav.contains(e.target))open(false);
    if(!foot.contains(e.target)&&foot.classList.contains('show-angles'))showAngles(false);
  },true);
  return {
    close(){if(!list.hidden)open(false);if(foot.classList.contains('show-angles'))showAngles(false)},
    key(e){
      if(!list.hidden){
        if(e.code==='Escape'){e.preventDefault();open(false);places.focus()}
        else if(e.key==='Enter'&&e.target===field){e.preventDefault();list.querySelector('[data-view]:not([hidden])')?.click()}
        return true;
      }
      if(e.code==='Escape'&&foot.classList.contains('show-angles')){showAngles(false);return true}
      if(e.code==='Slash'&&!e.target.matches('input,textarea')&&places.offsetWidth){e.preventDefault();open(true,true);return true}
      return false;
    }
  };
}
