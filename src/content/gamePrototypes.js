import {eastCards} from './eastRecords.js';
import {hangarAirframes} from './hangarAirframes.js';
import {fleetIllustrations} from './atlasPlates.js';
import { references } from './references.js';

const channelModels = ['assets/models/channel1938.glb','src/props/channel1938.js','src/props/surfaceSides.js','src/props/transportCamera.js'];
const sources = {
  tatlin:{links:[['Осмотреть башню','../../?observe=1&view=tower'],['Читать газету','../../?observe=1&paper=1']],source:'Русский музей · Памятник III Интернационала',date:'1919–1920',url:'https://rusmuseumvrm.ru/data/collections/engraving/gr-45048/index.php'},
  buckau:{links:[['Наблюдать за рейсом','../../?observe=1&view=fuel']],source:'DLR · роторное судно Buckau',date:'1924',url:'https://www.dlr.de/en/media/publications/magazines/all-digital-magazines/dlrmagazine-177/a-voyage-of-rotating-cylinders'},
  deepworker:{source:'Dublin Port Archive · Deepworker',date:'около 1930',url:'https://www.dublinportarchive.com/collection/dredging/'},
  steelIsland:{source:'Steel Island · Калифорния, рис. 2.2',date:'1932',url:'https://www.govinfo.gov/content/pkg/GOVPUB-I-51cf6a08a3bcabd863d066fb8f807ebc/pdf/GOVPUB-I-51cf6a08a3bcabd863d066fb8f807ebc.pdf#page=13'},
  ...Object.fromEntries(Object.entries(hangarAirframes).map(([id,spec])=>['hangar-'+id,{
    date:spec.year, source:spec.prototype, url:spec.source, room:'hangar-'+id,
  }])),
  zveno:{date:'1935',source:'Виртуальный музей авиации · «Звено» Вахмистрова',url:'https://avia-museum.narod.ru/russia/vakhmistrov_zveno.html'},
  akron:{date:'1931',source:'NACA TR 443 · таблица I',url:'https://ntrs.nasa.gov/api/citations/19930091517/downloads/19930091517.pdf#page=13'},
  pClass:{source:'Bluebell Railway · SE&CR P Class № 323',date:'1910',url:'https://bluebell-railway.co.uk/bluebell/locos/p-appeal.html'},
  gwr:{source:'British United Traction · Diesel Rail Power',date:'автомотрисы 1930-х',url:'https://www.railcar.co.uk/assets/builders-and-suppliers/british-united-traction-diesel-rail-power.pdf#page=5'},
  foden:{source:'Science Museum Group · Foden',date:'1931',url:'https://collection.sciencemuseumgroup.org.uk/objects/co8065508/foden-6-ton-diesel-lorry'},
  spica:{source:'Marina Militare · Torpediniere classe Spica',date:'1930-е',url:'https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-operativo/mezzi/mezzi-storici/Pagine/torpediniere/spica_classe.aspx'},
  exhibition:{source:'Smithsonian · Imperial Airways Travel in Comfort',date:'1930-е',url:'https://www.si.edu/object/imperial-airways-travel-comfort%3Anasm_A19900591000'},
  dockSilo:{source:'Historic England · Silo D, Royal Victoria Dock',url:'https://historicengland.org.uk/listing/the-list/list-entry/1245030',date:'портовая архитектура'},
  windcharger:{source:'The Henry Ford · Wincharger',url:'https://www.thehenryford.org/collections/explore/artifact/23599',date:'1930-е'},
  "tug": {"source": "Eppleton Hall · National Park Service", "date": "1914", "url": "https://www.nps.gov/safr/learn/historyculture/eppleton-hall.htm", "gallery": [{"file": "fleet-tug.webp", "caption": "Игровая модель · Портовый буксир"}]},
  "coaster": {"source": "Wapama · обмеры HAER", "date": "1915", "url": "https://www.loc.gov/pictures/item/ca1521/", "gallery": [{"file": "fleet-coaster.webp", "caption": "Игровая модель · Каботажный сухогруз"}]},
  "skua": {"source": "Royal Navy · Blackburn Skua", "date": "1930-е", "url": "https://sccd.royalnavy.mod.uk/-/media/rnweb/locations-and-operations/navy-historical-branch/pdfs/war-at-sea/vol1-the-war-at-sea--sw-roskill.pdf", "gallery": [{"file": "fleet-skua.webp", "caption": "Игровая модель · Палубный пикировщик «Поморник»"}]},
  "swordfish": {"source": "Royal Navy · Swordfish и авиагруппа Ark Royal", "date": "1930-е", "url": "https://sccd.royalnavy.mod.uk/-/media/rnweb/locations-and-operations/navy-historical-branch/pdfs/war-at-sea/vol1-the-war-at-sea--sw-roskill.pdf", "gallery": [{"file": "fleet-swordfish.webp", "caption": "Игровая модель · Палубный торпедоносец «Рыба-меч»"}]},
  "fieldOak": {
    "source": "Woodland Trust · Quercus robur",
    "date": "ботанический образец",
    "url": "https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/british-trees/a-z-of-british-trees/english-oak"
  },
  "mkIIIa": {
    "source": "Australian War Memorial · лётные очки Mk IIIa",
    "date": "около 1935–1939",
    "url": "https://www.awm.gov.au/collection/C146631"
  },
  "simoun": {
    "source": "Музей Ле-Бурже · Caudron C.635 Simoun",
    "date": "1930-е",
    "url": "https://www.museeairespace.fr/aller-plus-haut/collections/caudron-c-635-simoun/"
  },
  "junkers": {
    "source": "Deutsches Museum · Junkers Ju 52",
    "date": "1930-е",
    "url": "https://www.deutsches-museum.de/en/museum-island/exhibitions/historic-aviation"
  },
  "hurricane": {
    "source": "RAF Museum · Hawker Hurricane Mk I",
    "date": "1930-е",
    "url": "https://www.rafmuseum.org.uk/london/exhibition-items/hawker-hurricane-mk-i/"
  },
  "stirling": {
    "source": "RAF Museum · Short Stirling, прототип 1939 года",
    "date": "1939",
    "url": "https://www.rafmuseum.org.uk/our-collection/supporting-research/archive-exhibitions/pilots-controls-stirling-i/"
  },
  "pinnace": {"source": "Норман Оу · On the Slipway", "date": "50-футовый паровой баркас", "url": "https://ontheslipway.com/50ft-steam-pinnace/"
  },
  "croydon": {
    "source": "Historic England · Airport House, Croydon",
    "date": "1928",
    "url": "https://historicengland.org.uk/listing/the-list/list-entry/1188970"
  },
  "battersea": {
    "source": "Battersea Power Station · диспетчерская A",
    "date": "1930-е",
    "url": "https://batterseapowerstation.co.uk/news/battersea-power-station-unveils-newly-restored-control-room-a/"
  },
  "radar": {
    "source": "Historic England · башня Chain Home",
    "date": "1930-е",
    "url": "https://historicengland.org.uk/listing/the-list/list-entry/1456445"
  },
  "aa": {
    "source": "Museum för rörligt kustartilleri · 40 mm автоматическая установка m/1936",
    "date": "образец 1936 года",
    "url": "https://digitaltmuseum.se/021028270314/40-mm-automatpjas-m-1936"
  },
  "aerofilms": {
    "source": "Historic England · архив воздушных снимков Aerofilms",
    "date": "коллекция с 1919 года",
    "url": "https://historicengland.org.uk/images-books/photos/collection/AFL03"
  },
  "cassandre": {
    "source": "MoMA · А. М. Кассандр, Nord Express",
    "date": "1927",
    "url": "https://www.moma.org/collection/works/105963"
  },
  "map": {
    "source": "Library of Congress · карта Сент-Луис — Чикаго",
    "date": "1930",
    "url": "https://www.loc.gov/resource/g3701pm.gct00064/?sp=142"
  },
  "altimeter": {
    "source": "Science Museum Group · механический высотомер",
    "date": "музейная датировка 1920–1970",
    "url": "https://collection.sciencemuseumgroup.org.uk/objects/co8005956/altimeter-three-pointer-type-1920-1970"
  },
  "crane": {
    "source": "Historic Environment Scotland · Stobcross Crane",
    "date": "1930-е",
    "url": "https://portal.historicenvironment.scot/designation/LB33285"
  },
  "lantern": {
    "source": "Royal Museums Greenwich · Board of Trade lantern",
    "date": "морской предмет",
    "url": "https://www.rmg.co.uk/collections/objects/rmgc-object-43169"
  },
  "dover": {
    "source": "English Heritage · Дуврский замок и подземные службы",
    "date": "довоенный форт и службы 1939 года",
    "url": "https://www.english-heritage.org.uk/siteassets/home/learn/teaching-resources/teachers-kits/dover-castle-20th-century-teachers-kit_ks1-4.pdf"
  },
  "metal_grate_rusty": {
    "source": "Poly Haven · metal grate rusty",
    "date": "натурный образец материала",
    "url": "https://polyhaven.com/a/metal_grate_rusty"
  },
  "anti_slip_concrete": {
    "source": "Poly Haven · anti slip concrete",
    "date": "натурный образец материала",
    "url": "https://polyhaven.com/a/anti_slip_concrete"
  },
  "aerial_rocks_02": {
    "source": "Poly Haven · aerial rocks 02",
    "date": "натурный образец материала",
    "url": "https://polyhaven.com/a/aerial_rocks_02"
  },
  "aerial_grass_rock": {
    "source": "Poly Haven · aerial grass rock",
    "date": "натурный образец материала",
    "url": "https://polyhaven.com/a/aerial_grass_rock"
  },
  "coast_sand_01": {
    "source": "Poly Haven · coast sand 01",
    "date": "натурный образец материала",
    "url": "https://polyhaven.com/a/coast_sand_01"
  },
  "brown_mud_leaves_01": {
    "source": "Poly Haven · brown mud leaves 01",
    "date": "натурный образец материала",
    "url": "https://polyhaven.com/a/brown_mud_leaves_01"
  }
};

const objects = [
  {title:'Верфь Порт-Авала',family:'Острова и порты',prototype:'dockSilo',
    article:'Порт-Авал — вымышленная почтовая верфь. Вдоль проспекта тянутся ленточные окна, угол гостиницы занимает круглая лестничная башня. Из дока Булони годные листы идут в прокатный цех. Паром «Чайка» доставляет их вместе с бригадой клепальщиков. Включите приёмник на 411 кГц. По эту сторону облаков уже три года никто не слышал радистку «Меридиана».',
    sourceOverride:{gameConnection:null,links:[['Журнал порта','../../?observe=1&view=repair&plans=ports'],['На верфь','../../?observe=1&view=yard'],['Сесть на паром','../../?observe=1&view=ferry']]},
    files:['src/props/portAval.js','src/meridian.js','src/channelRadio.js','src/avalAir.js','src/channelReel.js','src/props/avalFerry.js','src/props/landingWays.js','src/watch/portRegister.js','src/props/mouette.js','src/props/mouettePlant.js','src/machineMotion.js','src/machinePark.js','src/machineOrders.js','src/park/routes.js','src/park/lookout.js','src/park/oilPier.js','src/park/boiler.js','src/park/bunker.js','src/park/cloudDeck.js','src/park/operations.js','src/park/models.js','src/props/serviceCraft.js','src/park/serviceFleet.js','src/content/serviceSection.js','src/content/worldLink.js','src/props/sportAircraft.js','src/props/oddAircraft.js','src/props/flightLine.js','src/park/aviation.js','src/park/channelCraft.js','src/park/reducer.js','src/park/vapour.js','src/shore/hoist.js','src/shore/machines.js','src/shore/room.js','src/props/avalCinema.js','src/avalLine.js','src/channelFlight.js','src/channelSight.js'],
    modelViews:[{file:'plates/port-aval.jpg',caption:'Порт-Авал · на втором стапеле собирают почтовое судно «Июнь»'}]},
  {title:'Колодец на острове печати',family:'Острова и порты',prototype:'Прованс · воздушный колодец',
    article:'У подножия башни Татлина туман превращается в воду. В «Жизни Ла-Манша» включите 16× и последите за голубой шкалой. Домам выдают воду каждый час, прачечной каждые два. По красным делениям видно, сколько воды оставляют жильцам. Сравните уровень на фасаде с показанием в последней газете.',
    sourceOverride:{gameConnection:null,seeAlso:['Башня Татлина','Прованс · воздушный колодец']},
    files:['src/props/airWell.js'],modelViews:[{file:'plates/air-well.webp',caption:'Остров печати · на начало утренней смены в баке восемь кубометров'}]},
  {title:'Башня Татлина',family:'Острова и порты',prototype:'tatlin',
    article:'Для Петрограда Владимир Татлин задумал стальную спираль высотой 400 м с четырьмя вращающимися залами. В 1920 году показали макет. В нашем проливе башню достроили. Куб поворачивается за год, пирамида за месяц, цилиндр с редакцией за сутки, полусфера за час. В режиме «Жизнь Ла-Манша» ускорьте время и проследите за светящимся окном радиорубки.',
    files:['src/props/tatlin.js'],modelViews:[{file:'plates/tatlin.webp',caption:'Башня на острове. Игровая версия проекта 1919–1920 годов'},{file:'plates/tatlin-press.webp',caption:'Вращающийся цилиндр с балконом редакции и номером выпуска'}]},
  {title:'Роторный катер «Фитиль»',family:'Острова и порты',prototype:'buckau',
    article:'Два цилиндра на палубе немецкого судна Buckau работали как паруса. Вращение при боковом ветре создаёт поперечную силу. В проливе такую пару получил катер, доставляющий топливо со Стального острова. У причала роторы замирают. За подъём над облаками отвечают винты под корпусом.',
    files:['src/atlanticLine.js','src/props/atlanticWharf.js','src/channelTraffic.js','src/props/channelHomes.js','src/props/dieppePit.js','src/props/harbourShips.js'],modelViews:[{file:'plates/rotor-sail.webp',caption:'«Фитиль» у нефтяного причала перед отправлением в Булонь'}]},
  {title:'Рудокоп',family:'Острова и порты',prototype:'deepworker',view:'arch_dredger',
    article:'Между двумя понтонами проходит наклонная рама. Проследите за жёлтым ковшом от железной жилы до верхнего барабана. Здесь порода ссыпается в лоток и скатывается в баржу. У дублинского Deepworker подсмотрели ковшовую цепь и способ перегрузки. В Ла-Манше оба судна держатся на подъёмных винтах.',
    files:['src/props/channelIndustry.js'],modelViews:[{file:'plates/dredger.webp',caption:'Рудокоп и баржа у рудной жилы'},{file:'plates/dredger-detail.webp',caption:'Верхний барабан и перегрузочный лоток'}]},
  {title:'Стальной остров',family:'Острова и порты',prototype:'steelIsland',view:'arch_oilfield',
    article:'Решётчатая вышка с двумя обходными площадками повторяет силуэт калифорнийской Steel Island. Для воздушной станции добавили посадочную палубу длиной 124 м и вынесли причал танкера на противоположную сторону. Скважина уходит под облака. В свободном полёте снизьте скорость у полосы ниже 34 м/с и нажмите E для посадки и заправки.',
    files:['src/props/channelIndustry.js'],modelViews:[{file:'plates/oilfield.webp',caption:'Посадочная палуба со стороны захода'},{file:'plates/oilfield-detail.webp',caption:'Причал, насосная и диспетчерская'}]},
  {title:'Крейсер «Шквал»',prototype:'S-511-3 · крейсер «Шквал»',article:'Разведчик дальней линии. В корме расположен самолётный кран, ближе к середине корпуса попарно чередуются машины и котельные. Вариант B, 2 ноября 1939 года.',files:['src/props/scoutCruiser.js'],family:'Типы кораблей',modelViews:[{file:'ships/plate-scout.webp',caption:'«Шквал» · общий вид'}]},
  {
    title:'Выставка техники архипелага', prototype:'exhibition', view:'arch_flotilla',
    article:'Под расколотой Луной встретились «Бродяга», дирижабль USS Akron и «Звено» Вахмистрова. На плакате 53 экспоната в десяти разделах. В первых двух собраны все девять судов и пять моделей из галереи авиации.',
    files:['src/props/illustrativeLighting.js','src/props/transportCamera.js','assets/encyclopedia/brodyaga-flight-deck.webp','assets/encyclopedia/brodyaga-interbellum-poster.webp'],
    modelViews:[{file:'brodyaga-interbellum-poster.webp',caption:'Выставочный плакат «Бродяги»'}],
  },
  {title:'Авианосец «Чайка»',prototype:'S-584-183 · защищённый авианосец',article:'За основу авианосца взят американский бумажный проект 1923 года. За открытой носовой палубой начинаются два ангара. В сторону кормы высота под полётной палубой увеличивается. Лифт разделяет помещения для малых и крупных самолётов. В игре длина корпуса составляет 214,6 м. Воздушные винты, меблировка и мастерская добавлены для архипелага.',files:['src/props/carrierGroup.js','src/channelPatrol.js','src/props/fleetFittings.js','src/props/navalFittings.js','assets/textures/nomad/fleet-deck-teak.webp'],view:'arch_carrier'},
  {title:'Миноносец «Стриж»',prototype:'spica',article:'Небольшой корабль охранения с узким корпусом и одной трубой. За трубой два двухместных торпедных аппарата с видимыми торпедами. На баке и корме стоят лёгкие зенитки. Итальянские корабли типа Spica послужили ориентиром для силуэта.',files:['src/props/carrierGroup.js','src/props/navalFittings.js'],view:'arch_torpedo_boat'},
  {title:'«Авиаматка» Вахмистрова',prototype:'zveno',
    article:'В галерее самолётов показан опытный состав ноября 1935 года. Вокруг ТБ-3 собраны пять самолётов трёх типов. Группу можно развести для осмотра каждой машины.',
    files:['src/props/zveno.js','src/props/airframeKit.js']},
  {title:'Воздушный ангар USS Akron',prototype:'akron',
    article:'В галерее самолётов можно проследить за спуском биплана из ангара. Форму оболочки задают радиусы сечений из таблицы I отчёта NACA. Планировка помещений и отделка в разрезе реконструированы для игры.',
    files:['src/props/akron.js','src/props/airframeKit.js']},
  {title:'Дирижабль снабжения «Альбатрос»',prototype:'ZR-3 Los Angeles · жёсткий дирижабль',article:'Крейсер может пополнить запасы у летучего транспорта. Ремкомплекты прибывают с Западного порта и учитываются в портовой ведомости.',files:['src/skyLife.js']},
  {title:'Местный пассажирский поезд',prototype:'gwr',article:'За образец для обтекаемых кабин взяли британские автомотрисы GWR. Местный поезд связывает остановки по обе стороны железнодорожного пролёта. Меловая ветка соединяет Бичи-Хед и Дандженесс. Четыре грузовые линии соединяют мыс Ла-Аг, Барфлёр, Этрету, Дьеп и порт Булони. У платформ поезда останавливаются. Между островами стальные фермы опираются на подъёмные винты.',view:'arch_transport',viewParams:{subject:'rail'},sourceOverride:{links:[['Все линии','../../?observe=1&view=railnet'],['Кабина','../../?observe=1&view=localcab'],['Разрез','../../?observe=1&view=localcut']]},files:['src/rail/branches.js',...channelModels,'src/props/railwayTraffic.js','src/props/channelRailway.js']},
  {title:'Берега Ла-Манша',prototype:'dover',article:'Два берега собраны из парящих участков реальной береговой линии. У Дандженесса низкий галечный мыс, у Этрета и Бичи-Хеда высокие меловые обрывы, на мысе Ла-Аг гранит и вереск.',sourceOverride:{source:'Natural Earth · береговые линии',url:'https://www.naturalearthdata.com/downloads/10m-physical-vectors/'},files:['src/content/channelCoasts.js','src/content/channelGeography.js','src/props/channelFields.js','src/props/cliffPaint.js','scripts/bake_channel_art.py','scripts/bake_painted_cliff.py','assets/textures/nomad/channel-chalk.webp','assets/textures/nomad/painted-cliff.webp','assets/textures/nomad/channel-ground.webp'],view:'arch_channel',family:'Острова и порты',modelViews:[
    {file:'plates/etretat.webp',caption:'Этрета. Из-за мелового уступа на поля выходит железнодорожный мост.'},
    {file:'plates/wight.webp',caption:'Остров Уайт. На гребне за изгородями виден аэродром.'},
    {file:'plates/normandy-fields.webp',caption:'Нормандия. За платформой стоят фермы, по краям полей растут тополя.'},
  ]},
  {title:'Почтовые причалы Ла-Манша',family:'Острова и порты',prototype:'coaster',article:'Малые катера заходят на семь береговых островов за почтой и мелкими грузами. От причалов дороги ведут к домам, а на Уайте и в Дьепе можно сесть и заправиться на местном лётном поле.',view:'arch_island_post',files:['src/props/islandStations.js'],modelViews:[
    {file:'plates/wight-quay.webp',caption:'На причале Уайта. Почтовый катер у настила, груз подготовлен к отправке.'},
    {file:'plates/wight-airstrip.webp',caption:'Травяная полоса Уайта у маяка и почтового причала.'},{file:'plates/dieppe-airstrip.webp',caption:'Полоса Дьепа рядом с железной дорогой.'}]},
  {title:'Зерновая набережная',family:'Острова и порты',prototype:'dockSilo',article:'Порт Булони принимает запчасти и отгружает муку сухогрузу. У края палубы стоят силосы, над трюмом работает мостовой кран.',files:['src/props/freightQuays.js'],view:'arch_east_quay',modelViews:[{file:'plates/mill-quay.webp',caption:'Сухогруз у силосов Булони. За портовым краном видна посадочная полоса.'}]},
  {title:'Островные ветрогенераторы',prototype:'windcharger',
    article:'На береговых островах генераторы стоят на открытых участках. Головка разворачивается по ветру. Две установки питают тросовую переправу между Дандженессом и Дувром. Решётчатая опора и хвостовой флюгер опираются на образцы сельской ветроэнергетики 1930-х.',
    view:'arch_industrial',files:['src/props/windGenerator.js','src/props/channelSkyWatch.js']},
  {title:'Воздушный вокзал и приморская гостиница',family:'Острова и порты',prototype:'dover',
    article:'На фасадах вокзала в Дувре и гостиницы в Булони заметны две линии стиля 1930-х. Ступенчатый силуэт башни с часами и веер над входом относятся к ар-деко. Закруглённые крылья и ленты остекления характерны для стримлайна.',
    sourceOverride:{date:'1934–1935',source:'Historic England · пассажирский терминал Шорхэма',url:'https://historicengland.org.uk/listing/the-list/list-entry/1353731',
      gameConnection:'Оба здания вымышлены. У терминала Шорхэма можно увидеть, как оконные ленты огибают торцы крыльев и как оформлен центральный вход.'},
    files:['src/props/streamline.js'],view:'arch_dover_port',modelViews:[
      {file:'plates/dover-streamline.webp',caption:'Воздушный вокзал в Дувре. Крылья с ленточными окнами примыкают к башне с часами.'},
      {file:'plates/boulogne-streamline.webp',caption:'Гостиница за навесами рыбного рынка в Булони.'}
    ]},
  {title:'Дувр · город над портом',family:'Острова и порты',prototype:'dover',article:'За светлыми фасадами Морского променада видны башни замка. На востоке у часовой башни улица сворачивает к заводским трубам и причалам. В игре меловые уступы продолжаются под островом.',sourceOverride:{date:'исторический вид набережной',source:'Historic England · Waterloo Crescent, Marine Parade and Dover Castle',url:'https://historicengland.org.uk/images-books/photos/item/TUP01/01/0396'},files:['src/props/portTowns.js','assets/models/dover.glb'],view:'arch_dover_port',modelViews:[
    {file:'plates/dover-town.webp',caption:'Дувр со стороны меловых утёсов.'},
    {file:'plates/dover-clock.webp',caption:'Часовая башня над гостиницей, чайной и почтой.'},
    {file:'plates/dover-pier.webp',caption:'Кассы паромной линии у Морского променада.'},
    {file:'plates/dover-castle.webp',caption:'Замок и террасы Морского променада.'},
  ]},
  {title:'Булонь · верхний город и рыбный рынок',family:'Острова и порты',prototype:'dover',article:'От полосатых навесов рынка улицы поднимаются к куполу верхнего города. За кварталом Сен-Пьер начинаются поля. Между мельницей и пристанью сохранилась старая дорога.',sourceOverride:{date:'старая открытка',source:'Cartorum · Le Quai Gambetta et le Quartier Saint-Pierre',url:'https://cartorum.fr/carte-postale/321433/boulogne-sur-mer-boulogne-sur-mer-le-quai-gambetta-et-le-quartier-saint-pierre'},files:['src/props/portTowns.js','assets/models/boulogne.glb'],view:'arch_boulogne_port',modelViews:[
    {file:'plates/boulogne-town.webp',caption:'От торговых рядов к куполу верхнего города.'},
    {file:'plates/boulogne-market.webp',caption:'Рыбный рынок Булони. На вывесках над полосатыми навесами предлагают устриц, мидий и крабов.'},
    {file:'plates/boulogne-cliff.webp',caption:'Скалы и железнодорожный мост на подступах к Булони.'},
  ]},
  {title:'Аэродром Дувра · борт 17',prototype:'exhibition',
    article:'Санитарная машина выезжает из ангара с тягачом. На нижней станции ждёт раненый радист. Перед вылетом убедитесь, что на перроне закончили заправку и освободили полосу.',
    sourceOverride:{date:'1930-е',source:'National Museum of the USAF · Fi 156',url:'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196289/fieseler-fi-156c-2-storch/',links:[['Принять вахту','../../?observe=1&view=flight17'],['Санитарный ангар','../../?observe=1&view=aerodrome']]},
    files:['src/props/civilCouriers.js','src/park/courierTraffic.js','src/park/airDispatch.js','src/flight17/routes.js','src/flight17/fleet.js','src/flight17/scenes.js','src/flight17/dispatch.js','src/flight17/panel.js']},
  {title:'Островной экспресс · Nord 38',prototype:'dover',
    article:'Из Ла-Аг поезд идёт через Барфлёр, Этрету и Дьеп в Булонь. У перрона откройте двери и дождитесь посадки. На обратном рейсе работает вторая кабина. Из Булони навстречу № 38 выходит зелёная автомотриса № 39. На посту Этрета запросите согласие соседней станции, получите жезл и откройте выходной семафор. Силуэт автомотрисы навеян Renault ABJ. Две кабины, багажные сетки и мотор показаны в игровой компоновке.',
    sourceOverride:{date:'1930-е',source:'GEHF · план Renault ABJ',url:'https://www.gehf.fr/materiels-et-trafics-sur-bordeaux-aurillac-3/',links:[['На линию','../../?observe=1&view=express'],['Пост Этрета','../../?observe=1&view=signalbox&duty=1'],['Разъезд','../../?observe=1&view=crossing'],['Разрез','../../?observe=1&view=expresscut'],['Кабина','../../?observe=1&view=expresscab'],['Салон','../../?observe=1&view=salon'],['Логистика','../../?observe=1&view=railnet&logistics=1']]},
    files:['src/rail/network.js','src/rail/dispatch.js','src/rail/stock.js','src/rail/line.js','src/rail/block.js','src/rail/loops.js','src/rail/cabin.js','src/rail/table.js','src/rail/logistics.js','src/rail/waybill.js']},
  {title:'Маневровый тепловоз · Moyse',prototype:'dover',
    article:'В Барфлёре и Дьепе почтовые мешки надо передать с первого пути на второй. Сцепите два вагона по очереди, осадите за белую черту и переведите стрелку. У почтового пакгауза отцепите вагоны. За образец взят двухкапотный локомотив Moyse. Приборы и план двора придуманы для игры.',
    sourceOverride:{date:'1937',source:'Rail et Industrie · Moyse 24 TDE bi',url:'https://www.railetindustrie.com/RI65abstract.pdf#page=4',links:[['Двор','../../?observe=1&view=shunt'],['Стрелка','../../?observe=1&view=points'],['Разрез','../../?observe=1&view=moysecut'],['Кабина','../../?observe=1&view=moysecab']]},
    files:['src/rail/yard.js','src/rail/dispatch.js']},
  {title:'Береговые форты · дозор пролива',prototype:'dover',
    article:'Редуты и маяк следят за подходами к станциям. Внутри общего блока расположены дизель, связь и кубрик. Сигнальщик может задержать отправление поезда. Идею портового поста подсказала сигнальная служба Дувра. Форты и их связь с дорогой вымышлены.',
    sourceOverride:{date:'Межвоенный период',source:'English Heritage · Dover Port War Signal Station',url:'https://www.english-heritage.org.uk/visit/places/dover-castle/history-and-stories/fortress-dover/',links:[['Порфир','../../?observe=1&view=fort'],['Вахта','../../?observe=1&view=fort&post=2'],['Иголка','../../?observe=1&view=fort&post=3'],['Кессон','../../?observe=1&view=fort&post=6'],['Разрез','../../?observe=1&view=fortcut'],['Связь','../../?observe=1&view=fortdesk']]},
    files:['src/rail/forts.js','src/rail/network.js']},
  {title:'Летающие форты · «Шмель» и «Аргус»',prototype:'dover',
    article:'Под броневым диском «Шмеля» работают четыре винта. У «Аргуса» над казематом два газовых баллона. Из дозора оба возвращаются к трапу. Прожектор можно остановить и навести вручную. Береговая артиллерия послужила образцом для батарей. Летающие платформы придуманы для архипелага.',
    sourceOverride:{date:'Мир «Бродяги»',source:'Association du Fort de la Crèche · береговая батарея',url:'https://www.fortdelacreche.fr/info-pratique/',links:[['Шмель','../../?observe=1&view=fort&post=4'],['Аргус','../../?observe=1&view=fort&post=5'],['Разрез','../../?observe=1&view=fortcut&post=4'],['Прожектор','../../?observe=1&view=fortlamp&post=5']]},
    files:['src/rail/forts.js','src/props/liftPropellers.js']},
  {title:'Белые пески · паровая лопата 50-B',prototype:'dover',
    article:'На уступе над облаками машинист выдвигает рукоять и поднимает ковш. На весу поворачивает платформу. Днище открывается над вагонеткой. За образец взят паровой экскаватор Bucyrus, размеры и раскладка механизмов в кабине условны.',
    sourceOverride:{date:'1923',source:'Nederland Area Historical Society · Bucyrus 50-B',url:'https://www.nederlandareahistoricalsociety.org/bucyrus-model-50-b',links:[['В забой','../../?observe=1&view=quarry'],['Котёл и барабан','../../?observe=1&view=shovelcut'],['В кабину','../../?observe=1&view=shovelcab']]},
    files:['src/flight17/quarry.js']},
  {title:'Decauville · песок для стекловаров',prototype:'dover',
    article:'В Сири-ле-Нобль вагонетки с глиной шли по колее 600 мм. К цеху их поднимали лебёдкой. В Сент-Клере трос тянет песок через пролёт между островами. У бункера кузов поворачивается набок.',
    sourceOverride:{date:'Начало XX века',source:'Inventaire général Bourgogne-Franche-Comté · IM71000399',url:'https://inventaire-patrimoine.bourgognefranchecomte.fr/dossier/IM71000399',links:[['На эстакаду','../../?observe=1&view=decauville'],['Разрез','../../?observe=1&view=skipcut'],['Пост лебёдчика','../../?observe=1&view=sandwinch']]},
    files:['src/flight17/quarry.js','src/flight17/sandLine.js']},
  {title:'Гиперболоид Г-2 · Сент-Клер',prototype:'dover',
    article:'Вымышленный станок по мотивам романа Алексея Толстого. Сведите пятно на риску, выставьте фокус и вырежьте защитное стекло. Первую заготовку оставила ночная смена. За второй придётся идти в цех. Готовые стёкла забирает обратный паром в Булонь.',
    sourceOverride:{date:'1920-е',source:'Алексей Толстой · Гиперболоид инженера Гарина',url:'https://ru.wikisource.org/wiki/Гиперболоид_инженера_Гарина_(Толстой)',links:[['Станок','../../?observe=1&view=hyperboloid'],['Разрез','../../?observe=1&view=opticalcut'],['Пульт','../../?observe=1&view=opticalseat']]},
    files:['src/flight17/optics.js','src/park/boiler.js']},
  {title:'Стекольный завод Сент-Клер',prototype:'dover',
    article:'Из щели в огнеупорном поплавке валки вытягивают ленту. Выше по башне она постепенно остывает. Слишком быстрая вытяжка оставит напряжение в стекле. В отделе кадров Жаклин выдаёт назначения на смену.',
    sourceOverride:{date:'1927',source:'Bureau of Labor Statistics · вертикальная вытяжка Фурко',url:'https://fraser.stlouisfed.org/files/docs/publications/bls/bls_0441_1927.pdf#page=161',links:[['Открыть разрез','../../?observe=1&view=glasscut'],['Отдел кадров','../../?observe=1&view=jacqueline'],['Стекловоз','../../?observe=1&view=cart']]},
    files:['src/flight17/glass.js','src/flight17/personnel.js','src/rail/transfers.js']},
  {title:'Остовы кораблей',prototype:'dover',article:'Ржавый набор и надломленные края обшивки читаются в разрезе корпуса. Два остова сели на скалы, три секции дрейфуют в проливе.',sourceOverride:{source:'National Trust · остов SS Falcon у Дувра',url:'https://www.nationaltrust.org.uk/visit/kent/the-white-cliffs-of-dover/things-to-see-and-do-at-the-white-cliffs-of-dover'},files:['src/props/channelWrecks.js'],view:'arch_wrecks'},
  {title:'Фоторазведчик',prototype:'aerofilms',article:'Съёмка с воздуха стала работой гражданских и военных экипажей. В свободном полёте у «Осы» нажмите Shift+E. Для картографов нужны два кадра, над мельничным и промышленным островами. Затвор — P.',files:['src/aircraftJobs.js']},
  {"title": "Портовый буксир", "prototype": "tug", "article": "Колёсный буксир по обмерам Eppleton Hall разворачивает суда у заводской стенки. Загляните под кожух колеса, затем откройте разрез. На одной высоте с осью колёс видна паровая машина.", "files": ["src/props/harbourShips.js"], "view": "arch_tug"},
  {"title": "Каботажный сухогруз", "prototype": "coaster", "article": "За основу взята паровая шхуна Wapama. Между двумя мачтами остаётся длинная грузовая палуба. Средний трюм открыт под краном на причале. Ходит между промышленным и мельничным портами.", "files": ["src/props/harbourShips.js"], "view": "arch_coaster"},
  {title:'Палубный пикировщик «Поморник»', prototype:'hangar-diver',
    article:'У «Поморника» почти весь корпус спрятан в толстом крыле. Как на раннем Avion, за двумя открытыми кабинами вращается толкающий винт. Морячку нарисовали на левом крыле. Игровая роль и роспись «Морячка» придуманы для игры.',
    files:['assets/aircraft/'+hangarAirframes.diver.file, "assets/aircraft/fleet_diver.glb"]
  },
  {title:'Палубный торпедоносец «Рыба-меч»', prototype:'hangar-torpedo',
    article:'У «Рыбы-меча» два яруса крыльев и неподвижное шасси. За местом пилота у настоящего Queen Bee размещалась аппаратура радиоуправления. Название биплана подсказало сюжет росписи. Игровая роль и роспись «Королева пчёл» придуманы для игры.',
    files:['assets/aircraft/'+hangarAirframes.torpedo.file, "assets/aircraft/fleet_biplane.glb"]
  },
  {
    "title": "Черешчатый дуб у мельничной дороги",
    "prototype": "fieldOak",
    "article": "Низкая развилка и широкая неровная крона служат ориентиром для полевых дубов. Влажную полосу у озера занимают ольхи, а верхние склоны нагорья — хвойный лес.",
    "files": ["assets/benchmark/models/trees/field_oak.glb","scripts/bake_field_oak.py"],
    "view": "arch_mill"
  },
  {
    "title": "Пилот и полётная сумка",
    "family": "Люди",
    "modelViews": [{"file":"plates/crew-pilot.webp","caption":"Пилот почтовой линии в кожаном шлеме и зимней куртке с овчинным воротником."}],
    "prototype": "mkIIIa",
    "article": "У очков Mk IIIa тёмная металлическая оправа и кожаная перемычка. Пилот носит их на лётном шлеме. Куртку с широким овчинным воротником сшили по образцу британской Irvin. Красный шарф и сумка с картой принадлежат самому пилоту.",
    "files": [
      "assets/character/navigator.glb",
      "src/props/peopleCamera.js",
      "assets/character/nomad_hero.glb",
      "src/nomadHeroLook.js",
      "assets/benchmark/models/character/explorer.glb"
    ],
    "view": "arch_hero"
  },
  {
    "title": "Почтовый моноплан",
    "prototype": "simoun",
    "view": "arch_mail",
    "article": "Закрытая кабина, низкое крыло и обтекатели неподвижных колёс связывают силуэт с почтовой авиацией 1930-х. Раскраска принадлежит островной линии.",
    "files": [
      ...channelModels, "src/props/airLine.js",
      "assets/textures/nomad/airline-feeder.webp"
    ]
  },
  {
    "title": "Пассажирский экспресс",
    "prototype": "junkers",
    "article": "Фюзеляж с гофрированной обшивкой, три радиальных мотора и открытое неподвижное шасси. Экспресс обслуживает дальнюю гражданскую линию архипелага.",
    "files": [
      ...channelModels, "src/props/airLine.js",
      "assets/textures/nomad/airline-express.webp"
    ],
    "view": "arch_airliner"
  },
  {
    "title": "Дирижабль и причальная мачта",
    "prototype": "ZR-3 Los Angeles · жёсткий дирижабль",
    "article": "Носовой причальный узел, кольцевой набор оболочки и гондола задают масштаб воздушной станции.",
    "files": [
      "src/props/airLine.js",
      "assets/textures/nomad/airline-envelope.webp"
    ]
  },
  {
    title:'Истребитель', prototype:'hangar-fighter',
    article:'У синей «Осы» узкий нос, длинный фонарь кабины и два винта, которые вращаются в разные стороны. У гоночного прототипа Bugatti два двигателя стояли за пилотом. Игровая роль и роспись «Лётчица» придуманы для игры.',
    files:['assets/aircraft/'+hangarAirframes.fighter.file, "assets/aircraft/osa.glb",
      "assets/aircraft/scrapyard_fighter.glb",
      "src/props/interbellumAircraft.js",
      "src/props/openCockpitFighter.js",
      "assets/textures/nomad/fighter-painted-sheet.webp"]
  },
  {
    title:'Штурмовик', prototype:'hangar-attacker',
    article:'Если взглянуть на «Клык» спереди, сквозь фюзеляж видно ангар. У экспериментального Stipa-Caproni воздушный винт стоял прямо в этом канале. Пилоты сидели сверху друг за другом. Игровая роль и роспись «Воздушный поцелуй» придуманы для игры.',
    files:['assets/aircraft/'+hangarAirframes.attacker.file, "assets/aircraft/scrapyard_attacker.glb",
      "src/props/interbellumAircraft.js"]
  },
  {
    title:'Бомбардировщик', prototype:'hangar-bomber',
    article:'У «Молота» длинный красный нос и сдвинутая назад кабина. Номер 34 на киле и буквы G-ACSS на крыле пришли с гоночного Comet, победившего в перелёте из Англии в Австралию. Игровая роль и роспись «Лунная ночь» придуманы для игры.',
    files:['assets/aircraft/'+hangarAirframes.bomber.file, "assets/aircraft/scrapyard_bomber.glb"]
  },
  {
    title:'Транспорт пилота', prototype:'hangar-cargo',
    article:'У грузового «Бродяги» широкая кабина между моторами сама создаёт подъёмную силу. Две узкие балки тянутся от двигателей к хвосту. Чтобы поместиться в ангаре, машина уменьшена до ⅔ размера UB-14. Игровая роль и роспись «Механик» придуманы для игры.',
    files:['assets/aircraft/'+hangarAirframes.cargo.file, "assets/aircraft/scrapyard_plane.glb",
      "src/explorerAircraft.js",
      "assets/textures/nomad/airframe-sheet.webp",
      "assets/textures/nomad/cargo-cowling.webp",
      "assets/textures/nomad/ochre-aircraft-canvas.png"]
  },
  {
    "title": "Бортовая живопись и ремонт",
    "prototype": "Breguet XIX «Point d’interrogation»",
    "article": "Личная эмблема превращает машину в узнаваемый борт. Сюжет нашей росписи и рисунок ремонтных вставок авторские.",
    "files": [
      "src/props/repairTexture.js",
      "src/props/serviceFinish.js",
      "assets/textures/nomad/squadron-nose-art.webp",
      "assets/textures/nomad/field-repairs.webp"
    ]
  },
  {
    "title": "Крейсер, палуба и ангар",
    "view": "arch_poster",
    "prototype": "S-511-4 · проект авианесущего крейсера",
    "article": "«Бродяга» — воздушный крейсер длиной около 199 м. По американскому проекту S-511-4 от 19 декабря 1939 года мы сдвинули мостик к борту и подняли полётную палубу над ангаром. Её кормовая часть служит для разбега и посадки. К носу от неё лежит тиковая площадка с малым грузовым лифтом.",
    "sourceOverride": {
      "section": true,
      "paragraphs": ["У HMS Vindictive мы изучали короткую кормовую площадку, у шведского Gotland 1934 года — опоры и открытые галереи под свесом. Планы Ark Royal помогли разместить проходы в ангаре. Две трубы и ярусы остекления напоминают океанский лайнер Bremen."],
      "gameConnection": "Модель в разрезе следует профилю S-511-4 с низкой полётной палубой и общим кожухом труб. Сравните её с чертежом, запустите машины, поднимите «Осу» и верните её на палубу. Порядок котельных и машинных отделений взят с чертежа. Турбоэлектрический привод и два гребных вала показаны по аналогии с лайнерами того времени. Подъёмные винты вымышлены. В режиме «Мостик» отдельный разрез проходит через три яруса рубок и два дымохода. За штурвалом и с самолёта виден тот же корпус, что в атласе. В ангаре шесть стоянок вдоль борта, трап и подъёмник на полётную палубу.",
      "seeAlso": ["S-511-4 · проект авианесущего крейсера", "HMS Vindictive · две палубы", "Gotland · авиакрейсер Швеции", "Ark Royal · ангарная и верхняя палубы"]
    },
    "modelViews": [
      {"file":"plates/cruiser-flight.webp","caption":"«Бродяга» и самолёт сопровождения в небе."},
      {"file":"plates/cruiser-bays.webp","caption":"Стоянки ангара и крановые балки над самолётами."},
      {"file":"plates/cruiser-upper.webp","caption":"Тиковый настил, грузовой лифт и сигнальные флаги у мостика."},
      {"file":"plates/cruiser-repairs.webp","caption":"Борт после полевых ремонтов. Заплаты, сварные швы и сток ржавчины."}
    ],
    "files": [
      "src/props/flightDeckCruiser.js",
      "src/props/bore.js",
      "src/content/cruiserHull.js",
      "src/content/cruiserBridge.js",
      "src/props/cruiserExterior.js",
      "src/channelFleet.js",
      "src/content/cruiserActions.js",
      "src/content/cruiserSection.js",
      "src/props/shipInteriors.js",
      "src/props/engraved.js",
      "src/content/cruiser.js",
      "src/content/cruiserPlant.js",
      "src/content/steamCycle.js",
      "src/content/cruiserStern.js",
      "src/deckLanding.js",
      "assets/models/brodyaga.glb",
      "src/props/nomadLandmarks.js",
      "src/props/serviceEnsign.js",
      "src/hangar.js",
      "assets/textures/nomad/armored-deck-plates.png",
      "assets/textures/nomad/cruiser-service-wear.webp",
      "assets/textures/nomad/cruiser-painted-wear.webp",
      "assets/textures/nomad/hangar-bulkhead-normal.webp",
      "assets/textures/nomad/hangar-bulkhead.webp",
      "assets/textures/nomad/service-ensign.webp",
      "assets/textures/nomad/painted-teal-deck-v3.jpg",
      "assets/textures/nomad/painted-teal-steel.png",
      "assets/textures/nomad/weathered-iron-v2.jpg"
    ]
  },
  {
    "title": "Эсминец преследования",
    "view": "arch_destroyer",
    "prototype": "Tribal · теоретический чертёж",
    "article": "Обводы носа и переход к полному корпусу изучаем по чертежу Адмиралтейства. На крыльях надстройки установлены спаренные зенитки, за трубами стоит четырёхместный торпедный аппарат.",
    "files": [
      "src/props/pursuitDestroyer.js"
    ]
  },
  {
    "title": "Линкор «Колосс»",
    "view": "arch_colossus",
    "prototype": "N3 · британский проект линкора",
    "article": "Линкор длиной 250 м охраняет пути конвоев. В башенной надстройке видны переходы между постами. За ней корпус продолжается к отдельной дымовой трубе и кормовой мачте. Расположение главных объёмов взято с реконструкции N3. Меблировка и мастерская показаны по аналогам.",
    "files": [
      "src/props/heavyBattleship.js",
      "assets/textures/nomad/fleet-deck-teak.webp",
      "assets/textures/nomad/colossus-armor.webp"
    ]
  },
  {
    "title": "Рейдовый катер",
    "view": "arch_grain_tender",
    "prototype": "pinnace",
    "article": "Рейдовый катер обслуживает Мельничную пристань. На чертеже 50-футового баркаса видны кормовая рубка, низкий кожух машины и наклонная труба. Сопоставьте этот профиль с разрезом модели.",
    "files": [
      "assets/workshop/harbor-launch.glb",
      "src/props/harbourShips.js"
    ]
  },
  {
    "title": "Подъёмные винты",
    "prototype": "Pitcairn PCA-2 · автожир",
    "article": "Длинные лопасти и открытая втулка дают визуальный язык экспериментальной авиации. Подъём корабля винтами — фантастическое допущение.",
    "files": [
      "src/props/liftPropellers.js"
    ]
  },
  {
    "title": "Воздушный мост",
    "prototype": "USS Macon · воздушный ангар",
    "article": "Фермы и места подвеса различимы под крупной оболочкой. Мост на аэростатах — изобретение островитян.",
    "files": [
      "src/props/railViaduct.js",
      "assets/textures/nomad/bridge-linen.webp"
    ]
  },
  {
    "title": "Поезд и железнодорожная станция",
    "view": "arch_train",
    "modelViews": [
      {"file":"plates/etretat-station.webp","caption":"Этрета. За вагоном видны станционная вывеска и навес платформы."},
      {"file":"plates/freight-viaduct.webp","caption":"Паровоз на виадуке. Красная ферма идёт под рельсами."}
    ],
    "prototype": "pClass",
    sourceOverride:{links:[['Вести состав','../../?observe=1&view=railcab'],['Разрез котла','../../?observe=1&view=railcut']]},
    "article": "На портовые линии вышел небольшой танк-паровоз с боковыми баками, круглой парой окон и красными спицованными колёсами. Подобные паровозы P Class работали в британских доках.",
    "files": [
      ...channelModels, "src/props/railwayTraffic.js", "src/freightDrive.js", "src/flight17/freight.js"
    ]
  },
  {
    "title": "Аэровокзал и диспетчерская",
    "family": "Острова и порты",
    "prototype": "croydon",
    "article": "Дувр и Булонь связывает пассажирская линия «Ласточки». На обоих аэродромах пассажирский зал, часы и диспетчерская обращены к полосе. У Булони к перрону примыкают зерновые силосы и грузовой причал с краном.",
    "files": [
      "assets/buildings/control_tower.glb",
      "src/props/airfields.js",
      "assets/textures/nomad/airfield-east.webp",
      "assets/textures/nomad/airfield-west.webp",
      "assets/textures/nomad/aviation-runway-graphite-v1.jpg",
      "assets/textures/nomad/airfield-painted-runway.webp"
    ],
    "view": "arch_airfield",
    "modelViews": [
      {"file":"plates/dover-airfield.webp","caption":"Дуврский аэродром. Полоса, терминал и диспетчерская."},
      {"file":"plates/boulogne-airfield.webp","caption":"Аэродром Булони. За перроном видны силосы и грузовой кран."}
    ]
  },
  {
    "title": "Экипаж ангара и аэродрома",
    "family": "Люди",
    "view": "arch_crew",
    "prototype": "Кройдон · аэровокзал и вышка",
    "article": "Механик подтягивает крепёж на капоте «Осы», опираясь второй рукой на обшивку. Заправщик держит наконечник шланга, подключённого к цистерне. Сигнальщик подаёт знаки флажками при рулении, а двое носильщиков переносят багаж между люком и тележкой. Их синие джерси взяты из описания Кройдона 1930-х.",
    "sourceOverride": {"source":"Historic Croydon Airport · пассажиры и багаж в 1930-х","url":"https://www.historiccroydonairport.org.uk/the-ten-minute-check-in/"},
    "files": ["assets/character/crew.glb","src/props/groundCrew.js","src/props/crewPortraits.js","src/props/crewMotion.js","src/props/carrierCrewWork.js","src/props/airfieldBaggage.js"],
    "modelViews": [
      {"file":"plates/crew-deck.webp","caption":"Палубный сигнальщик в тёмно-синем кителе и фуражке."},
      {"file":"plates/crew-hangar.webp","caption":"Синий рабочий комбинезон механика ангара."},
      {"file":"plates/ground-crew.webp","caption":"Механик у капота «Осы»."},
      {"file":"plates/airfield-service.webp","caption":"Выгрузка из багажного люка «Ласточки»."},
      {"file":"plates/deck-crew.webp","caption":"Проверка заправочного шланга на палубе «Бродяги»."}
    ]
  },
  {
    "title": "Аэродромный тягач и заправщик",
    "view": "arch_ramp",
    "prototype": "Ford Model AA · рабочий грузовик",
    "article": "Открытый тягач забирает тележку с багажом. Заправщик возит горючее в отдельной цистерне со стальными лентами и наружным рукавом.",
    "files": ["src/props/groundVehicles.js"],
    "modelViews": [
      {"file":"plates/ramp-tug.webp","caption":"Водитель за рулём аэродромного тягача."},
      {"file":"plates/fuel-truck.webp","caption":"Грузовик-заправщик с топливной цистерной."},
      {"file":"plates/airfield-service.webp","caption":"Почтовый самолёт и тягач с водителем на перроне."}
    ]
  },
  {
    "title": "Аэродромная автоцистерна",
    "view": "arch_tanker",
    "prototype": "foden",
    "article": "У грузовика высокий радиатор, круглые фары и отдельные крылья. Для островной почты к шасси добавили светлую цистерну с полосой и крылатой эмблемой. Машины дежурят на двух аэродромах и в ангаре крейсера.",
    "files": [...channelModels,"src/props/groundVehicles.js"],
    "modelViews": [{"file":"plates/quay-tanker.webp","caption":"Цистерна на стоянке у терминала."}]
  },
  {
    "title": "Трактор у мельницы",
    "view": "arch_tractor",
    "prototype": "Fordson · полевой трактор",
    "article": "Короткая сельская машина с открытым местом тракториста и крупными задними колёсами ходит по дороге вдоль поля. Обороты колёс связаны с пройденным расстоянием.",
    "files": [...channelModels,"src/props/groundVehicles.js"],
    "modelViews": [{"file":"plates/mill-tractor.webp","caption":"Хозяйственная дорога между мельницей и полями."}]
  },
  {
    "title": "Танки береговых гарнизонов",
    "view": "arch_tanks",
    "prototype": "Renault FT и лёгкие танки межвоенья",
    "article": "У западного аэродрома стоит узкая ранняя машина с высокой башней. На восточном перроне дежурит более широкий и низкий танк. Обе машины можно разглядеть при облёте островов.",
    "files": ["src/props/lightTank.js"],
    "modelViews": [
      {"file":"plates/dover-tank.webp","caption":"Лёгкий танк у западного терминала."},
      {"file":"plates/signal-tank.webp","caption":"Машина гарнизона восточного аэродрома."}
    ]
  },
  {
    "title": "Рельсовый цеппелин «Стриж»",
    "view": "arch_signal_rail",
    sourceOverride:{links:[['На линию','../../?observe=1&view=localtrain&train=signalInspectionLine'],['Кабина','../../?observe=1&view=localcab&train=signalInspectionLine'],['Разрез','../../?observe=1&view=localcut&train=signalInspectionLine']]},
    "prototype": "Schienenzeppelin · рельсовый цеппелин",
    "article": "Обтекаемый двухосный вагон ходит по ветке сигнальной службы. На перегоне его толкает кормовой винт. У каждой конечной есть поворотный круг: вагон останавливается, разворачивается и уходит обратно носом вперёд.",
    "files": ["src/props/railwayTraffic.js"],
    "modelViews": [{"file":"plates/inspection-railcar.webp","caption":"Рельсовый цеппелин на мосту."}]
  },
  {
    "title": "Связной автожир «Чибис»",
    "view": "arch_autogiro",
    "prototype": "Pitcairn PCA-2 · автожир",
    "article": "Связной борт обходит аэродром и сигнальные посты. Носовой винт тянет аппарат вперёд, а встречный поток вращает четырёхлопастный ротор. Как у PCA-2, между кабиной и втулкой видна открытая ферма.",
    "files": ["src/props/experimentalAircraft.js"],
    "modelViews": [{"file":"plates/autogiro.webp","caption":"Связной автожир на маршруте между островами."}]
  },
  {
    "title": "Летающая лодка «Океан»",
    "view": "arch_flying_boat",
    "prototype": "Dornier Do X · летающий корабль",
    "article": "Пассажирская лодка проходит над дальним портом. У модели ступенчатое днище, боковые спонсоны и шесть тандемных гондол с двенадцатью винтами над крылом.",
    "sourceOverride": {"source":"Smithsonian · фотоальбом Dornier Do X","url":"https://sova.si.edu/record/nasm.xxxx.0653"},
    "files": ["src/props/experimentalAircraft.js","src/props/airframeKit.js","src/props/historicAircraft.js"],
    "modelViews": [{"file":"plates/flying-boat.webp","caption":"Двенадцатимоторная пассажирская лодка над архипелагом."}]
  },
  {
    "title": "Портовая фабрика и склады",
    "prototype": "Van Nelle · фабрика в Роттердаме",
    "article": "Ленты остекления и переходы показывают, как устроена работа в корпусах. Кирпич, штукатурка и вывески — местная отделка.",
    "files": [
      "src/props/portMachineWorks.js",
      "assets/textures/nomad/port-brick-normal.webp",
      "assets/textures/nomad/port-brick.webp",
      "assets/textures/nomad/port-glazed-block.webp",
      "assets/textures/nomad/port-machine-glass.webp",
      "assets/textures/nomad/port-workshop-sign.webp",
      "assets/textures/nomad/painted-olive-wall-v3.jpg"
    ]
  },
  {
    "title": "Электростанция и щит управления",
    "prototype": "battersea",
    "article": "Светлые шкалы и тёмные корпуса приборов повторяют иерархию исторического диспетчерского щита. Эфирный генератор вымышлен.",
    "files": [
      "assets/buildings/ether_generator.glb",
      "assets/textures/nomad/switchboard-volts.webp",
      "assets/textures/nomad/switchboard-enamel.webp"
    ]
  },
  {
    "title": "Радиопост и радар",
    "prototype": "radar",
    "view": "arch_radar",
    "article": "Очертания мачты навеяны стальными башнями Chain Home конца 1930-х. Небольшой круглый пост со смотровыми окнами и вращающаяся рама придуманы для крейсера.",
    "files": [
      ...channelModels, "assets/buildings/radar_array.glb",
      "src/props/dieselpunkStructures.js"
    ]
  },
  {
    "title": "Зенитная установка",
    "prototype": "aa",
    "view": "arch_turret",
    "article": "На борту «Бродяги» палубные установки получили окраску островного флота. На тёмно-зелёной эмали видны красная полоса и крылатая роза ветров.",
    "files": [
      ...channelModels, "assets/buildings/flak_turret.glb",
      "src/flak88.js"
    ]
  },
  {
    title:'Бельвю и Северный огонь',family:'Острова и порты',prototype:'aerofilms',view:'arch_islands',
    article:'На Бельвю дома с мансардами стоят вдоль террас. Над крышами поднимается бельведер. У Северного огня ориентир другой. Красная полоса на белой башне маяка видна издалека, ещё до того, как из облаков покажутся крыши посёлка.',
    files:['src/props/posterIslands.js','assets/models/bellevue.glb','assets/models/northlight.glb'],
    modelViews:[
      {file:'plates/bellevue.webp',caption:'Бельвю. Городские террасы и бельведер над скалами.'},
      {file:'plates/northlight.webp',caption:'Северный огонь. Маяк на краю посёлка.'},
    ],
  },
  {
    "title": "Посёлки, мельницы и поля",
    "family": "Острова и порты",
    "view": "arch_mill",
    "modelViews": [
      {"file":"plates/mill.webp","caption":"Мельница у Булони. Мимо озера и ржаного поля дорога идёт к пристани."},
      {"file":"plates/normandy-fields.webp","caption":"Фермы у Этрета. Живые изгороди отделяют пастбища от пашни."}
    ],
    "prototype": "aerofilms",
    "article": "Аэрофотографии позволяют сравнить размеры полей, участков и поселений. Леса и озёра расположены по географии игрового архипелага.",
    "files": [
      "src/props/europeIslands.js",
      "src/props/posterIslands.js",
      "assets/models/bellevue.glb",
      "assets/models/northlight.glb",
      "src/props/millFields.js",
      "src/props/woodlandLakes.js",
      "assets/textures/nomad/woodland-floor.webp",
      "assets/textures/nomad/mill-limewash.webp",
      "assets/textures/nomad/headland-farmland.webp",
      "assets/textures/nomad/autumn-meadow-albedo.png",
      "assets/textures/nomad/painted-meadow-v3.jpg",
      "assets/textures/nomad/viaduct-valley.webp",
      "assets/benchmark/models/trees/coastal_alder.glb",
      "assets/benchmark/models/trees/dead_snag.glb",
      "assets/benchmark/models/trees/fir_medium.glb",
      "assets/benchmark/models/trees/grass_clump.glb",
      "assets/benchmark/models/trees/pine_hero.glb",
      "assets/benchmark/models/fern_02/fern_02_1k.gltf",
      "src/islands/biomeIslands.js"
    ]
  },
  {
    "title": "Обрывы, водопады и дрейфующие скалы",
    "prototype": "aerofilms",
    "article": "По воздушным снимкам сверяем переход от освоенного берега к обрыву. Разломы, парящие обломки и водопады в облака — авторский ландшафт.",
    "files": [
      "src/props/viaductBanks.js",
      "src/props/driftingCrags.js",
      "src/props/cascade.js",
      "assets/textures/nomad/viaduct-rock.webp",
      "assets/textures/nomad/railway-sandstone.webp",
      "assets/textures/nomad/rose-granite.webp",
      "assets/textures/nomad/golden-cliff-albedo.png",
      "assets/textures/nomad/painted-rust-cliff-v3.jpg",
      "assets/benchmark/models/boulder_01/boulder_01_1k.gltf",
      "assets/benchmark/models/coast_rocks_01/coast_rocks_01_1k.gltf"
    ]
  },
  {
    "title": "Плакат, небо и панно воздушной почты",
    "prototype": "cassandre",
    "article": "Крупная диагональ и ограниченное число печатных красок связывают изображение с транспортным плакатом. Две светлые гряды обрамляют «Бродягу» и оставляют синее небо за носом.",
    "files": [
      "scripts/bake_terminal_panel.py",
      "assets/textures/nomad/airmail-poster.webp",
      "assets/textures/nomad/terminal-freight-panel.webp",
      "assets/textures/nomad/airmail-cloud-horizon.webp",
      "assets/textures/nomad/cloud-bank-relief.webp",
      "assets/textures/nomad/ivory-cloud-bank-v1.webp",
      "assets/textures/nomad/poster-cloud-high.webp",
      "assets/textures/nomad/poster-cloud-low.webp",
      "assets/models/cloud-high.bin",
      "assets/models/cloud-low.bin",
      "assets/textures/nomad/shattered-world-sky.png",
      "assets/textures/nomad/shattered-world-sky.webp"
    ]
  },
  {
    "title": "Бортовая карта",
    "prototype": "map",
    "article": "Направление маршрута, север и линейный масштаб позволяют ориентироваться по печатному листу. Береговая линия меняется вместе с игровым сектором.",
    "files": [
      "src/airChart.js"
    ]
  },
  {
    "title": "Приборная доска",
    "prototype": "altimeter",
    "article": "Круглый корпус, светлые риски и механическая стрелка читаются с места пилота. Игровые шкалы соответствуют показаниям симуляции.",
    "files": [
      "src/ui.js",
      "index.html",
      "src/combatHud.js"
    ]
  },
  {
    "title": "Диспетчер, пилот и офицер перехвата",
    "prototype": "Антуан де Сент-Экзюпери · Ночной полёт",
    "article": "Литературный ориентир для ночной почтовой линии, ожидания в наземной службе и ответственности пилота. Все три персонажа и радиореплики написаны для игры.",
    "files": [
      "src/content/passage.js"
    ]
  },
  {
    "title": "Портовые краны",
    "prototype": "crane",
    "article": "Ажурная стальная башня и высоко поднятая грузовая стрела дают порту характерный профиль. У игрового крана собственная кинематика.",
    "files": [
      "src/industrialCranes.js"
    ]
  },
  {
    "title": "Дозорный форт",
    "prototype": "dover",
    "article": "Обжитые помещения внутри скалы, портал и вынесенный наблюдательный пост задают последовательность подхода. Летающая крепость — игровая постройка.",
    "files": [
      "src/enemyFortressIsland.js",
      "src/archipelagoLandmarks.js"
    ]
  },
  {
    "title": "Палубный фонарь",
    "prototype": "lantern",
    "article": "Ручка, корпус и защищённое стекло объясняют устройство переносного фонаря. Музейный экспонат используется для сравнения формы.",
    "files": [
      "assets/benchmark/models/Lantern_01/Lantern_01_1k.gltf",
      "src/practicalLights.js"
    ]
  },
  {
    "title": "Грузовые ящики и бочки",
    "prototype": "Ark Royal · ангарная и верхняя палубы",
    "article": "Масштаб груза сверяем с проходами верхней палубы. Образцы формы и материала самих ящиков и бочек — натурные модели мастерской.",
    "files": [
      "assets/benchmark/models/old_military_crate/old_military_crate_1k.gltf",
      "assets/benchmark/models/Barrel_01/Barrel_01_1k.gltf"
    ]
  },
  {
    "title": "Напольная решётка",
    "prototype": "metal_grate_rusty",
    "article": "Натурный образец для сравнения цвета, шероховатости и мелкого рельефа поверхности. Датировка эпохи к природному материалу не применяется.",
    "files": [
      "assets/benchmark/textures/metal_grate_rusty/Diffuse.jpg",
      "assets/benchmark/textures/metal_grate_rusty/arm.jpg",
      "assets/benchmark/textures/metal_grate_rusty/nor_gl.jpg"
    ]
  },
  {
    "title": "Бетон перрона",
    "prototype": "anti_slip_concrete",
    "article": "Натурный образец для сравнения цвета, шероховатости и мелкого рельефа поверхности. Датировка эпохи к природному материалу не применяется.",
    "files": [
      "assets/benchmark/textures/anti_slip_concrete/Diffuse.jpg",
      "assets/benchmark/textures/anti_slip_concrete/arm.jpg",
      "assets/benchmark/textures/anti_slip_concrete/nor_gl.jpg"
    ]
  },
  {
    "title": "Скальный выход",
    "prototype": "aerial_rocks_02",
    "article": "Натурный образец для сравнения цвета, шероховатости и мелкого рельефа поверхности. Датировка эпохи к природному материалу не применяется.",
    "files": [
      "assets/benchmark/textures/aerial_rocks_02/Diffuse.jpg",
      "assets/benchmark/textures/aerial_rocks_02/arm.jpg",
      "assets/benchmark/textures/aerial_rocks_02/nor_gl.jpg"
    ]
  },
  {
    "title": "Трава на камне",
    "prototype": "aerial_grass_rock",
    "article": "Натурный образец для сравнения цвета, шероховатости и мелкого рельефа поверхности. Датировка эпохи к природному материалу не применяется.",
    "files": [
      "assets/benchmark/textures/aerial_grass_rock/Diffuse.jpg",
      "assets/benchmark/textures/aerial_grass_rock/arm.jpg",
      "assets/benchmark/textures/aerial_grass_rock/nor_gl.jpg"
    ]
  },
  {
    "title": "Песок на берегу",
    "prototype": "coast_sand_01",
    "article": "Натурный образец для сравнения цвета, шероховатости и мелкого рельефа поверхности. Датировка эпохи к природному материалу не применяется.",
    "files": [
      "assets/benchmark/textures/coast_sand_01/Diffuse.jpg",
      "assets/benchmark/textures/coast_sand_01/arm.jpg",
      "assets/benchmark/textures/coast_sand_01/nor_gl.jpg"
    ]
  },
  {
    "title": "Листва на влажном грунте",
    "prototype": "brown_mud_leaves_01",
    "article": "Натурный образец для сравнения цвета, шероховатости и мелкого рельефа поверхности. Датировка эпохи к природному материалу не применяется.",
    "files": [
      "assets/benchmark/textures/brown_mud_leaves_01/Diffuse.jpg",
      "assets/benchmark/textures/brown_mud_leaves_01/arm.jpg",
      "assets/benchmark/textures/brown_mud_leaves_01/nor_gl.jpg"
    ]
  }
];

const historicalAliases={croydon:'Кройдон · аэровокзал и вышка'};
export const gamePrototypes = objects.map(({title,prototype,article,files,view,viewParams,modelViews,sourceOverride,family})=>{
  const historical=references.find(entry=>entry.title===(historicalAliases[prototype]||prototype));
  const record=sources[prototype] || historical;
  if(!record) throw new Error('Нет источника для '+title);
  const illustrations=family ? {family,models:modelViews} : fleetIllustrations(title);
  return {...record, ...illustrations, category:'Прототипы игры', title, article, files, view, viewParams, modelViews:family?undefined:modelViews, paragraphs:[],historicalPrototype:historical?.title,
    note:article, source:sources[prototype]?.source || prototype+' · '+record.source, ...sourceOverride};
}).concat(eastCards);

gamePrototypes.push({
  category:'Прототипы игры',family:'Острова и порты',title:'Королевские винтовые заводы',
  date:'1937 · игровая реконструкция',source:'Dowty · история Rotol',url:'https://www.dowty.com/company',
  article:'В 1937 году Rolls-Royce и Bristol объединили усилия в Rotol. Устройство деревянной лопасти можно рассмотреть на более раннем винте LASCO из собрания Museums Victoria. Отдельная задача инженеров той эпохи состояла в том, чтобы проверять винты в контролируемом потоке воздуха. В Лэнгли для этого построили трубу со свободной струёй диаметром двадцать футов.',
  gameConnection:'У «Бродяги» три пары подъёмных винтов. Для каждого нужны четыре лопасти и втулка. На острове их делают в соседних пролётах, затем проверяют баланс и дают пробный ход. Открытый сорокаметровый стенд, компоновка корпусов, размеры и режимы работы придуманы для Ла-Манша.',
  files:['factory','architecture','finish','machines','port','line','layout','atmosphere','packet','instruments','gallery'].map(n=>'src/rotorWorks/'+n+'.js'),
  paragraphs:[],
  models:[['works','Остров и погрузочный кран'],['forge-cut','Разрез литейной и карусельный станок'],['fit-walk','Весы со стороны оператора'],['stand-cut','Редуктор стенда'],['gallery-walk','Мостик ОТК над весами'],['stand-walk','Испытательный пост'],['barge-walk','Ходовая рубка «Шпинделя»'],['arrival','Приёмка на верфи']].map(([id,caption])=>({file:'plates/royal-'+id+'.webp',caption})),
  links:[['К заводам','../../?observe=1&view=factory'],['Снять кровлю','../../?observe=1&view=factory&section=1'],['К весам','../../?observe=1&view=factory&shop=fit&seat=1'],['В испытательную рубку','../../?observe=1&view=factory&shop=stand&seat=1'],
    ['Мостик ОТК','../../?observe=1&view=factory&shop=gallery&seat=1'],['Рейс на верфь','../../?observe=1&view=factory&shop=barge&seat=1'],
    ['LASCO · Museums Victoria','https://collections.museumsvictoria.com.au/items/404875'],['Испытания винтов · NACA 300','https://ntrs.nasa.gov/citations/19930091369']]
});
