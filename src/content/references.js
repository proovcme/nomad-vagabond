import {channelReading,channelProjects} from './channelReading.js';
import {drawingCards} from './drawingCards.js';
import {interbellumTransport} from './interbellumTransport.js';

// Original Russian articles and production notes. Each object links to its historical source.
export const references = [
  ...drawingCards,
  ...channelReading,
  ...channelProjects,
  {
    "category": "Техника",
    "title": "Schienenzeppelin · рельсовый цеппелин",
    "date": "1931",
    "source": "Deutsches Museum",
    "url": "https://www.deutsches-museum.de/assets/Verlag/Download/Kultur_und_Technik/2006/Kultur_Technik_2006_Heft2.pdf",
    "article": "Франц Крукенберг перенёс авиационный винт на железную дорогу. В июне 1931 года вагон достиг 230 км/ч на испытании между Берлином и Гамбургом. Название связано с обтекаемым силуэтом.",
    "note": "Вариант для будущего почтового вагона между островами. Винт прототипа разгонял машину вдоль рельсов.",
    "gallery": [
      {
        "file": "experiment-rail.webp",
        "caption": "Опытный вагон в Берлине.",
        "credit": "Bundesarchiv, Georg Pahl · уменьшено для атласа",
        "source": "https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_102-11902,_Berlin,_Schienenzeppelin.jpg",
        "license": "CC BY-SA 3.0 de",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/de/deed.en"
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "USS Macon · воздушный ангар",
    "date": "1933",
    "source": "Smithsonian National Air and Space Museum",
    "url": "https://airandspace.si.edu/stories/editorial/how-airship-became-flying-aircraft-carrier",
    "article": "Жёсткий дирижабль впервые поднялся в апреле 1933 года. Он брал на борт небольшие самолёты, которые цеплялись за выдвижную трапецию и поднимались в ангар.",
    "note": "Для парящих конструкций интересны видимые места подвеса и соотношение размеров оболочки и оборудования. Наши подвесные мосты — фантазия мира игры.",
    "gallery": [
      {
        "file": "experiment-macon.webp",
        "caption": "Macon у ангара.",
        "credit": "United States Navy · уменьшено для атласа",
        "source": "https://commons.wikimedia.org/wiki/File:USS_Macon_at_Hangar_One.jpg",
        "license": "Public domain",
        "licenseUrl": ""
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "Pitcairn PCA-2 · автожир",
    "date": "Начало 1930-х",
    "source": "National Air and Space Museum",
    "url": "https://airandspace.si.edu/collection-objects/model-static-pitcairn-pca-2-beech-nut/nasm_A19800402000",
    "article": "У автожира есть и носовой винт, и большой несущий ротор над кабиной. В полёте встречный поток раскручивает несущий ротор. Pitcairn рассчитывал заинтересовать гражданских пилотов управляемым полётом на малой скорости.",
    "note": "Возможный связной борт для коротких маршрутов. Его легко узнать по просвету между кабиной и несущим винтом.",
    "gallery": [
      {
        "file": "experiment-pca.webp",
        "caption": "Сохранившийся PCA-2 «Miss Champion», съёмка 2023 года.",
        "credit": "ZLEA · уменьшено для атласа",
        "source": "https://commons.wikimedia.org/wiki/File:Pitcairn_PCA-2_Autogiro_%27Miss_Champion%27_(NC11609,_cn_B-27)_(7-29-2023).jpg",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "Dornier Do X · летающий корабль",
    "date": "1929",
    "source": "Dornier Museum Friedrichshafen",
    "url": "https://www.dorniermuseum.de/ms-altenrhein/",
    "article": "Do X впервые поднялась с Боденского озера 12 июля 1929 года. Группы двигателей над крылом делали её узнаваемой издалека. На воде ей помогала моторная лодка Altenrhein, доставлявшая пассажиров и обслуживавшая машину.",
    "note": "Референс для пассажирского порта — показать рядом с большим лайнером небольшой служебный транспорт.",
    "gallery": [
      {
        "file": "experiment-dox.webp",
        "caption": "Моторная установка Do X, архивная фотография.",
        "credit": "Bundesarchiv, фотограф неизвестен · уменьшено для атласа",
        "source": "https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_102-10659,_Flugschiff_Dornier_%22Do_X%22,_Motorenanlage.jpg",
        "license": "CC BY-SA 3.0 de",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/de/deed.en"
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "ZR-3 Los Angeles · жёсткий дирижабль",
    "date": "1924 · фотография",
    "source": "Library of Congress · National Photo Company",
    "article": "На архивном снимке 1924 года — американский военно-морской дирижабль Los Angeles. Форму жёсткого дирижабля держал внутренний каркас. Экипаж занимал лишь небольшую часть огромного объёма корабля.",
    "note": "Сравнить размер гондолы с оболочкой и увидеть, насколько тонким кажется подвес. В сцене подхода к острову крупный корабль выдают мелкие детали известного размера.",
    "url": "https://www.loc.gov/item/2016645668/",
    "rights": "Архив указывает No known restrictions on publication. Включён снимок LC-DIG-ppmsca-40794.",
    "image": "los-angeles-1924.jpg"
  },
  {
    "category": "Техника",
    "title": "Радиотелетайп морской авиации",
    "date": "1922 · фотография",
    "source": "Library of Congress · National Photo Company",
    "article": "В 1922 году в Военно-морском ведомстве США сфотографировали установку, принимавшую печатные радиосообщения с самолётов. Наземная станция превращала передачу экипажа в текст, который можно было сохранить и передать дальше.",
    "note": "Для островного радиопоста: дать механику задание снять бумагу с приёмника. Так пропущенная передача становится предметом, который можно взять в руки.",
    "url": "https://www.loc.gov/pictures/item/2002697173/",
    "rights": "No known restrictions on publication. National Photo Company Collection, LC-USZ62-42074.",
    "image": "naval-teletype-1922.jpg"
  },
  {
    "category": "Корабли",
    "title": "Tribal · теоретический чертёж",
    "date": "1935",
    "source": "Royal Museums Greenwich · NPC8752",
    "article": "Чертёж британского Адмиралтейства ноября 1935 года показывает корпус эсминца сразу в нескольких проекциях. Кривые поперечных сечений объясняют, как узкий нос переходит в более полный корпус. Масштаб оригинала — 1:48.",
    "note": "Сверять сечения от носа к корме и подъём полубака. В модели эсминца проверить силуэт без мачт и труб.",
    "url": "https://www.rmg.co.uk/collections/objects/rmgc-object-1175776",
    "rights": "© Crown copyright, National Maritime Museum.",
    "gallery": [
      {
        "file": "tribal.webp",
        "caption": "HMS Cossack типа Tribal на ходу вскоре после постройки.",
        "credit": "Royal Navy official photographer",
        "source": "https://commons.wikimedia.org/wiki/File:HMS_Cossack.jpg",
        "license": "Public domain",
        "licenseUrl": ""
      },
      {
        "file": "tribal-profile.webp",
        "caption": "Эсминец типа Tribal. Боковой вид из справочника ONI 201-I, лист 8.",
        "credit": "U.S. Navy · Division of Naval Intelligence",
        "source": "https://www.ibiblio.org/hyperwar/USN/ref/ONI/ONI-201/ONI-201-I/ONI-201-I.pdf#page=10",
        "license": "Public domain · фрагмент листа"
      }
    ]
  },
  {
    category:'Корабли',title:'S-511-4 · проект авианесущего крейсера',
    date:'США · 19 декабря 1939',source:'Naval History and Heritage Command · Spring Styles',
    url:'https://www.history.navy.mil/our-collections/photography/numerical-list-of-images/nhhc-series/s-file/S-511-4.html',
    article:'На верхнем рисунке виден крейсер сбоку, на нижнем — сверху. Нос справа. Высокая плоская палуба тянется от кормы почти на две трети длины корабля. Под ней оставлен длинный ангар. На виде сверху особенно хорошо заметно, как мало места на палубе занимает узкая бортовая надстройка.',
    paragraphs:['S-511-4 — архивный номер листа. Корабль остался проектом. Указанная на листе длина 640 футов (195,1 м) измерена по ватерлинии. Для «Бродяги» мы указываем полную длину с кормовым свесом, около 197 м. Это разные обмеры.'],
    gameConnection:'Главный прототип «Бродяги». От него взяты расположение ангара, высокая полётная палуба и сдвинутый к борту мостик. Подъёмные винты и гиперболоид принадлежат вымышленному воздушному флоту.',
    seeAlso:['HMS Vindictive · две палубы','Gotland · авиакрейсер Швеции'],
    gallery:[{file:'s511-04.jpg',caption:'Предварительный проект Flight Deck Cruiser. Нажмите на лист, чтобы рассмотреть разрез и план.',credit:'U.S. Naval Historical Center · S-511-4',license:'Public domain',source:'https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/images/s-file/s511-04c.htm'}]
  },
  {
    category:'Корабли',title:'HMS Vindictive · две палубы',date:'Великобритания · 1918',
    source:'Naval History and Heritage Command · NH 57061',
    url:'https://www.history.navy.mil/our-collections/photography/numerical-list-of-images/nhhc-series/nh-series/NH-57000/NH-57061.html',
    article:'На снимке легко пропустить вторую площадку. Короткая взлётная палуба находится перед мостиком, посадочная — за трубами. При общей длине крейсера около 184 м кормовой участок занимал почти 59 м. Две площадки соединял бортовой проход.',
    gameConnection:'У раннего «Бродяги» полоса тоже занимала примерно треть длины корпуса. В новом варианте над ангаром появилась общая верхняя палуба.',
    seeAlso:['S-511-4 · проект авианесущего крейсера','Крейсер, палуба и ангар'],
    gallery:[{file:'vindictive.jpg',caption:'Британский крейсер Vindictive после перестройки. Нос слева.',credit:'Оскар Паркс · IWM',license:'Public domain',source:'https://commons.wikimedia.org/wiki/File:HMS_Vindictive_carrier.jpg'}]
  },
  {
    category:'Корабли',title:'Gotland · авиакрейсер Швеции',date:'Швеция · 1934',
    source:'Flottans Män · Flygplankryssaren Gotland',
    url:'https://marinkamraterna.se/wp-content/uploads/2024/03/FM-Nr-1-2024-LU.pdf#page=15',
    article:'Шведский крейсер «Готланд» вошёл в строй в 1934 году. При длине около 135 м он нёс гидросамолёты на открытой кормовой площадке. На фотографии с кормы видны свес настила и галерея под ним. На втором снимке можно сравнить рост человека с высотой поплавков и крыла.',
    gameConnection:'Для «Бродяги» важны открытые бортовые галереи и ритм опор под свесом. Для колёсной «Осы» понадобилась длинная полоса, поэтому основой стала американская компоновка S-511-4.',
    seeAlso:['S-511-4 · проект авианесущего крейсера','Крейсер, палуба и ангар'],
    gallery:[
      {file:'gotland.jpg',caption:'Gotland с кормы. Под авиационной площадкой тянется открытая галерея.',credit:'Svensk Flyghistorisk Förening · Marcusroos',license:'Public domain',source:'https://commons.wikimedia.org/wiki/File:Cruiser_Gotland_from_astern.jpg'},
      {file:'gotland-air.jpg',caption:'На авиационной палубе Gotland, 1936 год.',credit:'Koster · Wikimedia Commons',license:'Public domain',source:'https://commons.wikimedia.org/wiki/File:Gotlands_flygplan.jpeg'}
    ]
  },
  {
    "category": "Корабли",
    "title": "Ark Royal · ангарная и верхняя палубы",
    "date": "1934 · чертёж",
    "source": "Royal Museums Greenwich · NPC7903",
    "article": "На чертеже ноября 1934 года показаны нижняя ангарная и верхняя палубы будущего авианосца. Из вида сбоку трудно понять, сколько места самолёт занимает под полётной палубой. План сверху даёт это сравнение в одном масштабе.",
    "note": "Проследить путь борта от стоянки к подъёмнику. По нему расставить фермы, двери и световые пятна в ангаре «Бродяги».",
    "url": "https://www.rmg.co.uk/collections/objects/rmgc-object-1145827",
    "rights": "© Crown copyright, Admiralty Collection.",
    "gallery": [
      {
        "file": "ark.webp",
        "caption": "HMS Ark Royal и самолёты Swordfish, около 1939 года.",
        "credit": "United Kingdom Government",
        "source": "https://commons.wikimedia.org/wiki/File:HMS_Ark_Royal_h85716.jpg",
        "license": "Public domain",
        "licenseUrl": ""
      },
      {
        "file": "ark-deck.webp",
        "caption": "Заход Blackburn Skua на посадку. Вид с палубы HMS Ark Royal.",
        "credit": "Priest, L C (Lt), Royal Navy official photographer",
        "source": "https://commons.wikimedia.org/wiki/File:Blackburn_Skua_landing_on_HMS_Ark_Royal.jpg",
        "license": "Public domain",
        "licenseUrl": ""
      }
    ]
  },
  {
    "category": "Корабли",
    "title": "Belfast и Edinburgh · нижняя палуба",
    "date": "1936 · проект",
    "source": "Royal Museums Greenwich · NPA6718",
    "article": "Нижняя палуба лёгких крейсеров типа Edinburgh показана целиком в масштабе 1:96. За длинной непрерывной линией борта скрывается цепочка помещений и переборок. На листе стоят отметки Адмиралтейства и верфей.",
    "note": "Как переборки дробят длинный объём. Для пути от рубильника до штурвала придумать узнаваемый отсек на каждом повороте.",
    "url": "https://www.rmg.co.uk/collections/objects/rmgc-object-50676",
    "rights": "© Crown copyright, National Maritime Museum.",
    "gallery": [
      {
        "file": "edinburgh.webp",
        "caption": "HMS Edinburgh с воздуха, Скапа-Флоу, октябрь 1941 года.",
        "credit": "Coote, R G G (Lt), Royal Navy official photographer",
        "source": "https://commons.wikimedia.org/wiki/File:HMS_Edinburgh_at_Scapa_Flow,_28_October_1941_A6160.jpg",
        "license": "Public domain",
        "licenseUrl": ""
      },
      {
        "file": "belfast.webp",
        "caption": "HMS Belfast во время Корейской войны. Облик корабля после модернизации.",
        "credit": "Royal Navy official photographer",
        "source": "https://commons.wikimedia.org/wiki/File:HMS_Belfast_bombarding_Korea.jpg",
        "license": "Public domain",
        "licenseUrl": ""
      },
      {
        "file": "belfast-profile.webp",
        "caption": "HMS Belfast. Боковой вид из справочника ONI 201-I, лист 7.",
        "credit": "U.S. Navy · Division of Naval Intelligence",
        "source": "https://www.ibiblio.org/hyperwar/USN/ref/ONI/ONI-201/ONI-201-I/ONI-201-I.pdf#page=9",
        "license": "Public domain · фрагмент листа"
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "Hawker Hart II",
    "date": "1928 · первый полёт типа",
    "source": "RAF Museum · 74/A/29",
    "article": "Двухместный британский биплан впервые поднялся в воздух в июле 1928 года. Дневной бомбардировщик оказался быстрее состоявших тогда на вооружении британских истребителей. Родственные машины служили разведчиками и учебными самолётами.",
    "note": "Разобрать стык капота с полотняной обшивкой, открытые кабины и ритм стоек. Проверять разведчик в профиль и с задней полусферы.",
    "url": "https://www.rafmuseum.org.uk/research/collections/hawker-hart-ii",
    "gallery": [
      {
        "file": "hart.webp",
        "caption": "Hawker Hart G-ABMR на аэродроме в Ковентри, 1954 год.",
        "credit": "RuthAS",
        "source": "https://commons.wikimedia.org/wiki/File:Hawker_Hart_G-ABMR_CVT_19.06.54_edited-3.jpg",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0"
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "Breguet XIX «Point d’interrogation»",
    "date": "1930 · перелёт",
    "source": "Musée de l’Air et de l’Espace",
    "article": "На этом французском самолёте Дьёдонне Кост и Морис Беллонт в 1930 году перелетели из Парижа в Нью-Йорк. Яркий фюзеляж с вопросительным знаком превращал дальнюю экспедицию в событие, узнаваемое по одному снимку.",
    "note": "Смотреть, как большая цветовая масса и один фюзеляжный знак дают самолёту индивидуальность. Для почтового борта важны обзор и дальность.",
    "url": "https://www.museeairespace.fr/aller-plus-haut/collections/breguet-xix-tf-super-bidon-point-dinterrogation",
    "gallery": [
      {
        "file": "breguet.webp",
        "caption": "«Point d’interrogation» в экспозиции музея Ле-Бурже.",
        "credit": "Duch.seb",
        "source": "https://commons.wikimedia.org/wiki/File:Breguet_19_Point_D%27interrogation_(MAE).JPG",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "Lockheed Vega 5B Амелии Эрхарт",
    "date": "1932 · перелёты",
    "source": "Smithsonian National Air and Space Museum",
    "article": "В 1932 году Амелия Эрхарт на этой красной Vega в одиночку пересекла Атлантику. Обтекаемый фюзеляж был деревянным монококом, а свободнонесущее крыло обходилось без наружных стоек. После аварии самолёт получил новый, усиленный фюзеляж.",
    "note": "Красный деревянный монокок, цельное крыло, обтекатели колёс. Образец сочного окраса и читаемого гражданского самолёта.",
    "url": "https://airandspace.si.edu/collection-objects/lockheed-vega-5b-amelia-earhart/nasm_A19670093000",
    "gallery": [
      {
        "file": "vega.webp",
        "caption": "Lockheed Vega 5B Амелии Эрхарт, около 1932 года.",
        "credit": "U.S. Navy (Rear Admral Robert S. Quackenbush collection)",
        "source": "https://commons.wikimedia.org/wiki/File:Lockheed_Vega_5B_of_Amelia_Earhart_c1932.jpg",
        "license": "Public domain",
        "licenseUrl": ""
      },
      {
        "file": "vega-cockpit.webp",
        "caption": "Кабина Lockheed Vega Амелии Эрхарт.",
        "credit": "Smithsonian Institute",
        "source": "https://commons.wikimedia.org/wiki/File:Lockheed_Vega_5B,_Amelia_Earhart_-_Blick_ins_Cockpit.jpg",
        "license": "CC0",
        "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en"
      },
      {
        "file": "vega-plan.webp",
        "caption": "Предшественник борта Эрхарт: ранняя Vega в трёх проекциях, 1927 год.",
        "credit": "NACA · Aircraft Circular № 61, рис. 1",
        "source": "https://ntrs.nasa.gov/citations/19930090644",
        "license": "Public domain"
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "Supermarine S.6B",
    "date": "1931",
    "source": "Science Museum Group · S.1595",
    "article": "В 1931 году британский гоночный гидросамолёт завоевал Кубок Шнейдера. Поплавки позволяли использовать водную поверхность как взлётную полосу. Позднее машина этого типа подняла мировой рекорд скорости до 407,5 мили в час.",
    "note": "Сравнить ширину поплавков, узкий корпус и блеск обтекателей. Для быстрой машины держать длинную чистую линию.",
    "url": "https://collection.sciencemuseumgroup.org.uk/objects/co8636069/supermarine-seaplane-s-6-b-s-1595",
    "gallery": [
      {
        "file": "s6b.webp",
        "caption": "Supermarine S.6B, борт S1595. Видны поплавки и их крепления к фюзеляжу.",
        "credit": "Alan Wilson from Stilton, Peterborough, Cambs, UK",
        "source": "https://commons.wikimedia.org/wiki/File:Supermarine_S.6B_%E2%80%98S1595%E2%80%99_(18503351333).jpg",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0"
      }
    ]
  },
  {
    "category": "Авиация",
    "title": "Macchi MC.72",
    "date": "1930-е",
    "source": "Aeronautica Militare",
    "article": "Итальянский гоночный гидросамолёт строился вокруг длинного двигателя, занимавшего около двух пятых фюзеляжа. У его планера были стальная трубчатая конструкция в передней части и деревянная задняя часть, а топливо размещалось в поплавках.",
    "note": "Пройти взглядом вдоль вытянутого капота к кабине, затем к поплавкам. Для итальянского острова собрать собственную гоночную ливрею.",
    "url": "https://www.aeronautica.difesa.it/2022/12/22/macchi-mc72/",
    "gallery": [
      {
        "file": "macchi.webp",
        "caption": "Гоночный гидросамолёт Macchi M.C.72, первая половина 1930-х годов.",
        "credit": "Unknown author Unknown author",
        "source": "https://commons.wikimedia.org/wiki/File:Macchi_M.C.72.jpg",
        "license": "Public domain",
        "licenseUrl": ""
      }
    ]
  },
  {
    "category": "Техника",
    "title": "Marconi Type 730 · судовой приёмник",
    "date": "1935–1940",
    "source": "Science Museum Group · Y7002.275",
    "article": "Судовой приёмник Type 730 помещался в деревянном корпусе шириной около 45 см. Стекло шкалы, медь и металлические детали соседствовали с деревом. Такая радиостанция была заметным предметом обстановки в рубке.",
    "note": "Обратить внимание на толщину деревянного корпуса, масштаб ручек и стекло шкалы. Референс пульта Дозора и окна радио в HUD.",
    "url": "https://collection.sciencemuseumgroup.org.uk/objects/co8419267/marconi-marine-radio-receiver",
    "rights": "Фото © Board of Trustees of the Science Museum; коммерческое лицензирование отдельно."
  },
  {
    "category": "Техника",
    "title": "Marconiphone 279AC · переносной приёмник",
    "date": "ок. 1934",
    "source": "Science Museum Group",
    "article": "Переносной приёмник модели 279AC относится примерно к 1934 году. Его собственный корпус объединяет шкалу настройки, органы управления и громкоговоритель: радиопост можно представить и как отдельный предмет в каюте.",
    "note": "Сравнить размещение шкалы и динамика с морской моделью. В каюте радиста переносная вещь должна отличаться от врезного пульта.",
    "url": "https://collection.sciencemuseumgroup.org.uk/objects/co34707",
    "rights": "Указанное музеем изображение: CC BY-NC-SA 4.0."
  },
  {
    "category": "Техника",
    "title": "Duchess of Hamilton · обтекаемый паровоз",
    "date": "1938",
    "source": "Science Museum Group",
    "article": "Локомотив класса Coronation построили в Кру в 1938 году. Обтекаемый кожух и длинные полосы окраски связывали котёл и передок в один силуэт. Позже при переоборудовании кожух сняли.",
    "note": "Где декоративная полоса пересекает люк, где расходятся кожухи. Для подъёмных машин крейсера сделать доступ к обслуживанию видимым с палубы.",
    "url": "https://collection.sciencemuseumgroup.org.uk/objects/co205752",
    "rights": "Указанные музеем фотографии: CC BY-NC-SA 4.0."
  },
  {
    "category": "Техника",
    "title": "Napier Lion · детали двигателя",
    "date": "1917–1925 · семейство деталей",
    "source": "Science Museum Group",
    "article": "Музей хранит отдельные детали авиационного двигателя Napier Lion. Такой разборный вид показывает то, что скрыто под капотом готового самолёта: соединения, шатуны и поверхности, которые обрабатывали точнее наружных отливок.",
    "note": "Изучить реальные границы отливок и гладких обработанных поверхностей. Открытый двигатель в ремонтной нише должен иметь разный блеск по узлам.",
    "url": "https://collection.sciencemuseumgroup.org.uk/objects/co30452/components-of-napier-lion-aero-engine"
  },
  {
    "category": "Архитектура",
    "title": "Van Nelle · фабрика в Роттердаме",
    "date": "1920-е",
    "source": "UNESCO World Heritage Centre",
    "article": "Роттердамскую фабрику проектировали у канала в 1920-е годы. Стеклянные фасады обеспечивали рабочие помещения дневным светом. Переходы связывали отдельные производственные корпуса в единый комплекс.",
    "note": "Мостики между корпусами, стеклянные фасады и дневной свет на рабочей площадке. Для фабричного острова сначала наметить путь грузов.",
    "url": "https://whc.unesco.org/en/list/1441/"
  },
  {
    "category": "Архитектура",
    "title": "Баухаус в Дессау",
    "date": "1926 · открытие",
    "source": "UNESCO · Conservation Management Plan",
    "article": "Комплекс Баухауса в Дессау открылся в декабре 1926 года. Разные функции здания получили собственные объёмы. Стеклянная стена мастерских сделала рабочее пространство частью облика улицы.",
    "note": "Взять ритм окон, лестничное остекление и связь мастерских переходом. Деталь ангара должна читаться и при выключенных лампах.",
    "url": "https://whc.unesco.org/document/207227"
  },
  {
    "category": "Архитектура",
    "title": "Дом Шрёдер · Утрехт",
    "date": "1924",
    "source": "UNESCO World Heritage Centre",
    "article": "Дом в Утрехте построили в 1924 году по проекту Геррита Ритвельда для Трюс Шрёдер. Выступающие плоскости и открытые углы меняют силуэт небольшого здания, когда наблюдатель обходит его.",
    "note": "Разнести цвет по выступам, торцам и оконным рамам. Полезная палитра для небольшого дома, который должен быть виден с воздуха.",
    "url": "https://whc.unesco.org/en/list/965/"
  },
  {
    "category": "Архитектура",
    "title": "Берлинские жилые ансамбли модернизма",
    "date": "1910–1933 · в том числе межвоенные кварталы",
    "source": "UNESCO World Heritage Centre",
    "article": "Берлинские кварталы начала XX века показывают, как архитекторы работали с целыми ансамблями жилых домов. Дворы, улицы и зелень задавали общую форму района вместе с фасадами.",
    "note": "Группировать дома в квартал вокруг двора. На дальнем острове сначала должны читаться улица и общий силуэт.",
    "url": "https://whc.unesco.org/en/list/1239/"
  },
  {
    "category": "Архитектура",
    "title": "Крайслер-билдинг в панораме Нью-Йорка",
    "date": "ок. 1930 · снимок",
    "source": "Library of Congress · Prints and Photographs",
    "article": "Снимок Нью-Йорка около 1930 года сохраняет городской контекст Крайслер-билдинг. Завершение башни выделяется даже среди соседних высотных зданий — характерная работа с силуэтом в архитектуре эпохи.",
    "note": "Ступени силуэта и расстояния между башнями. Для островного города оставить просветы в линии горизонта.",
    "url": "https://www.loc.gov/item/2013645322/"
  },
  {
    "category": "Литература",
    "title": "Эрих Мария Ремарк · Три товарища",
    "date": "1936 · завершение романа",
    "source": "Erich Maria Remarque-Friedenszentrum, Universität Osnabrück",
    "article": "Герои Ремарка живут в послевоенной Германии. Автомастерская, дружба и повседневная необходимость зарабатывать связывают их крепче любых громких деклараций. Роман завершён в эмиграции в 1936 году.",
    "gameConnection": "У мастерской в Порт-Авале три хозяина. В кассе до получки один билет в кино. В «Вестнике пролива» можно прочитать, что стало с этим билетом, когда в доке кончилась руда.",
    "links": [["Передать ключ на семнадцать","../../?observe=1&view=ferry&plans=leclerc"],["Газета в режиме наблюдения","../../?observe=1&paper=1"]],
    "seeAlso": ["Клиши · рынок с подвижным полом","Невил Шют · Ruined City","Пьер Мак-Орлан · Набережная туманов"],
    "note": "Для экипажа написать сцену совместного ремонта: отношения проявляются через одолженный инструмент, шутку и то, кому доверяют последний запуск.",
    "url": "https://www.remarque.uni-osnabrueck.de/dreikam.htm"
  },
  {
    "category": "Литература",
    "title": "Эрих Мария Ремарк · Возвращение",
    "date": "1931 · немецкое книжное издание",
    "source": "Erich Maria Remarque-Friedenszentrum, Universität Osnabrück",
    "article": "Немецкое книжное издание вышло в 1931 году. Действие начинается с возвращения солдат домой в 1918–1919 годах: мирная улица оказывается для них едва ли не более чужой, чем фронт.",
    "note": "Для ветерана на борту придумать довоенную профессию и старую привычку. Это даст ему жизнь за пределами рассказа о боях.",
    "url": "https://www.remarque.uni-osnabrueck.de/dwz.htm"
  },
  {
    "category": "Литература",
    "title": "Антуан де Сент-Экзюпери · Ночной полёт",
    "date": "1931",
    "source": "Gallimard · Bibliothèque de la Pléiade",
    "article": "Роман 1931 года о ночных почтовых рейсах. Напряжение рождается и в кабине, и на земле: один человек летит в темноте, другие ждут его донесения и должны решать, что делать дальше.",
    "gameConnection": "У почтовой конторы две книги. Диспетчер пишет время посадки. Буфетчица записывает, когда остыл заказанный с борта кофе. По второй книге можно узнать, сколько раз семью вызывали встречать один и тот же рейс.",
    "seeAlso": ["Кингс-Кросс · аэродром-колесо","132 · Short Mayo Composite","Джеймс Хилтон · Потерянный горизонт"],
    "note": "Во время погони чередовать ожидание на земле, работу радиста и короткий ответ пилота. Дать тревоге прозвучать в паузе.",
    "url": "https://www.gallimard.fr/system/files/inline-files/Catalogue-Pleiade-2025.pdf"
  },
  {
    "category": "Литература",
    "title": "Антуан де Сент-Экзюпери · Планета людей",
    "date": "1939",
    "source": "Gallimard · Bibliothèque de la Pléiade",
    "article": "В книге 1939 года лётный опыт становится способом говорить о людях, одиночестве и взаимной ответственности. За маршрутом на карте проступают погода, усталость и товарищи, которых ждут на земле.",
    "note": "Для дальних перелётов записать, что пилот узнаёт о земле по одному огню внизу; в кабине оставить место тишине и бытовым деталям.",
    "url": "https://www.gallimard.fr/system/files/inline-files/Catalogue-Pleiade-2025.pdf"
  },
  {
    "category": "Об эпохе",
    "title": "Что такое интербеллум?",
    "date": "1918–1939 · Европа",
    "source": "Дом европейской истории · «Европа в руинах»",
    "url": "https://historia.europa.eu/en/exhibitions-events/permanent-exhibition/europe-ruins",
    "article": "Интербеллум означает «между войнами». В истории Европы так называют годы между окончанием Первой мировой войны в 1918 году и началом Второй мировой в 1939-м.",
    "paragraphs": [
      "Люди возвращались с фронта в города, где изменились границы, деньги и сама привычная жизнь. Одни связывали надежды с демократией и международным сотрудничеством. Другие пережили безработицу Великой депрессии, приход диктатур и новые войны. В Испании гражданская война шла уже в 1936–1939 годах.",
      "За эти два десятилетия изменилось и представление о расстоянии. Письмо можно было отправить самолётом, а голос с борта услышать на земле по радио. Рядом с бипланами летали обтекаемые монопланы, гоночные гидросамолёты ставили рекорды, на кораблях появились целые палубы для авиации. Эти машины и их экипажи встречаются дальше в атласе.",
      "Летающие острова и небесный крейсер «Бродяги» — фантастика. От межвоенной Европы у игры другой, вполне осязаемый слой: звук винта над облаками, тесная радиорубка и мастерская, где один и тот же самолёт чинят снова и снова."
    ],
    "note": "При работе над островом выбрать место и десятилетие: порт 1920-х и аэродром конца 1930-х дают разную технику и разный ритм жизни.",
    "gameConnection": "В технический мир игры входит и 1940 год. Британские часы, цветные отметки на планшете и порядок передачи донесений между постами и штабами взяты из практики этого года.",
    "seeAlso": ["ПВО образца 1940 года · от поста к планшету","Версальский договор","Данциг · порт и железная дорога","Монтрё · кто даёт коридор","Плотина Гувера · сначала железная дорога","Воздушная почта · от мешка до маяка"]
  },
  {
    "category": "Об эпохе",
    "title": "Версальский договор",
    "date": "28 июня 1919",
    "source": "Library of Congress · документы Парижской мирной конференции",
    "url": "https://guides.loc.gov/chronicling-america-treaty-versailles",
    "article": "Через семь месяцев после перемирия союзные державы и Германия подписали мирный договор в Зеркальной галерее Версаля. Он закрепил территориальные изменения, ограничил германские вооружённые силы и установил обязательства по репарациям. В договор вошёл устав Лиги Наций.",
    "paragraphs": ["Границы Европы пересматривались и по другим договорам. Бывшие имперские территории делились между старыми и новыми государствами. Мирное урегулирование оставило споры о границах, меньшинствах и долгах, с которыми правительства столкнулись уже в 1920-е."],
    "note": "Для атласа мира полезны линии постов, переправ и таможен, которые меняют повседневный маршрут.",
    "gallery": [{"file":"versailles.webp","caption":"Зеркальная галерея и первые страницы с подписями. Газетная публикация 1919 года.","source":"https://www.loc.gov/resource/ppmsca.07634/","credit":"Library of Congress","license":"Нет известных ограничений"}]
  },
  {
    "category": "Об эпохе",
    "title": "Великая депрессия",
    "date": "1929–1930-е",
    "source": "Office of the Historian · Великая депрессия",
    "url": "https://history.state.gov/milestones/1921-1936/great-depression",
    "article": "Биржевой обвал в США осенью 1929 года совпал с экономическими трудностями в Германии, Великобритании и Франции. Банковские кризисы, падение торговли и сокращение производства превратили локальные трудности в многолетний мировой спад.",
    "paragraphs": ["В 1931 году Великобритания отказалась от золотого стандарта. Лондонская экономическая конференция 1933 года не привела к общей программе выхода из кризиса. В это же время фотографы документировали, как по-разному потеря заработка меняла жизнь семей и целых районов."],
    "note": "Визуальный материал для реквизита и костюмов: повторный ремонт, перешитые куртки, перекрашенные вывески.",
    "gallery": [{"file":"depression.webp","caption":"Флоренс Оуэнс Томпсон в лагере сезонных рабочих. Нипомо, Калифорния, 1936.","source":"https://www.loc.gov/resource/fsa.8b29516/","credit":"Доротея Ланж · Library of Congress","license":"Нет известных ограничений"}]
  },
  ...interbellumTransport,
  {
    "category": "Архитектура",
    "title": "Кройдон · аэровокзал и вышка",
    "date": "1926–1928 · Великобритания",
    "source": "Historic England · Airport House",
    "url": "https://historicengland.org.uk/listing/the-list/list-entry/1188970",
    "article": "Министерство авиации спроектировало здание Кройдонского аэропорта с диспетчерской башней как единый комплекс. Пассажирский терминал стоял между дорогой и лётным полем. Из поднятого диспетчерского поста можно было наблюдать работу аэродрома.",
    "note": "Терминал, диспетчерская и перрон должны читаться за один проход игрока."
  },
  {
    "category": "Техника",
    "title": "Ford Model AA · рабочий грузовик",
    "date": "1929 · США",
    "source": "The Henry Ford · Ford Model AA Truck",
    "url": "https://www.thehenryford.org/collections/explore/artifact/454808?AssetId=THF136372",
    "article": "Ford взял платформу легкового Model A и сделал для грузовика более длинную колёсную базу и усиленную раму. На таком шасси ставили кузова для доставки, автобусов и санитарных машин.",
    "note": "У аэродромного заправщика та же простая конструктивная логика: кабина над шасси, отдельная цистерна, доступная снаружи арматура."
  },
  {
    "category": "Техника",
    "title": "Fordson · полевой трактор",
    "date": "1926 · США",
    "source": "The Henry Ford · Cutaway of Fordson Tractor",
    "url": "https://www.thehenryford.org/collections/explore/artifact/289332",
    "article": "Музей хранит разрез трактора Fordson, выполненный для выставок и демонстрационного зала в Росарио. Разрез показывает путь от двигателя к трансмиссии. Снаружи хорошо видны открытое место водителя и разница размеров передней и задней пары колёс.",
    "note": "У мельницы трактор работает в пределах поля и хозяйственной дороги."
  },
  {
    "category": "Техника",
    "title": "Renault FT и лёгкие танки межвоенья",
    "date": "1917–1930-е · Европа",
    "source": "The Tank Museum · Renault FT",
    "url": "https://tankmuseum.org/tank-nuts/tank-collection/renault-ft-17",
    "article": "Renault FT появился ещё в Первую мировую. Место водителя впереди, двигатель в корме и вращающаяся башня оказались компоновкой, которая пережила войну. После войны FT экспортировали, а в межвоенные годы рядом с ним появились новые машины с более низким корпусом, в том числе экспортный Vickers Mark E.",
    "note": "Две машины на островах показывают смену поколений по силуэту."
  },
  {
    "category": "Техника",
    "title": "Автомотрисы Renault и Bugatti",
    "date": "1933 · Франция",
    "source": "Cité du Train · Les Quais de l’Histoire",
    "url": "https://www.citedutrain.com/quais-de-l-histoire",
    "article": "На французские второстепенные линии выходили самоходные вагоны, позволявшие обслуживать маршруты без отдельного паровоза. В 1933 году появились Renault VH и скоростной Bugatti Présidentiel. На больших железных дорогах автомобилизация шла одновременно с развитием электрической тяги и продолжением паровой.",
    "links": [["Bugatti · как моторы Royale попали на рельсы","https://newsroom.bugatti.com/en/press-releases/bugatti-train-the-story-of-the-french-railway-revolution"]],
    "gameConnection": "Моторы автомобиля Royale приспособили для железной дороги. У нас дежурный механик казино по звуку проходящей автомотрисы узнаёт машину, которую хозяин велел списать после пожара.",
    "seeAlso": ["Луис Бреннан · вагон на одном рельсе","Бексхилл · павильон у моря"],
    "note": "У каждой островной ветки собственный состав. Служебной линии достаточно короткого самоходного вагона."
  },
  {
    "category": "Корабли",
    "title": "Линейные корабли типа Nelson (HMS Nelson / Rodney)",
    "date": "1927 · Королевский флот Великобритании",
    "source": "Imperial War Museums · Naval History",
    "url": "https://www.iwm.org.uk/collections/item/object/205121229",
    "article": "Построенные по условиям Вашингтонского морского договора 1922 года, линкоры типа Nelson получили уникальную компоновку «всё в носу»: все три трёхорудийные 406-мм башни главного калибра сосредоточены перед массивной башенной надстройкой-цитаделью, а единственная труба сдвинута к корме.",
    "note": "Первый вариант «Колосса» восходил к Nelson. Для нынешней модели выбран нереализованный N3.",
    "rights": "Архивный профиль и современная реконструкция приведены отдельно.",
    "gallery": [
      {
        "file": "nelson-sheet.webp", "caption": "Nelson · архивный профиль, лист 10",
        "credit": "U.S. Navy · ONI 201", "source": "https://www.ibiblio.org/hyperwar/USN/ref/ONI/ONI-201/index.html#nelson", "license":"Public domain"
      },
      {
        "file":"nelson-1931.png","caption":"Nelson на 1931 год · реконструкция 2001 года",
        "credit":"Andrew Arthur (Emoscopes)","source":"https://commons.wikimedia.org/wiki/File:HMS_Nelson_(1931)_profile_drawing.png",
        "license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/"
      }
    ]
  },
  {
    "category": "Живопись",
    "title": "Чарльз Демут · Мой Египет",
    "date": "1927",
    "source": "Whitney Museum of American Art",
    "url": "https://whitney.org/collection/works/635",
    "article": "Демут написал зерновой элеватор в Ланкастере, Пенсильвания. Низкая точка зрения и крыши соседних зданий у основания подчёркивают высоту бетонных силосов. В конце пролёта к восточному порту камера спускается к уровню перрона. Загрузочная галерея остаётся выше линии крыш.",
    "note": "В конце пролёта к восточному порту камера спускается к уровню перрона. Загрузочная галерея остаётся выше линии крыш.",
    "view": "arch_mill_port",
    "gallery": [
      {
        "file": "painting-demuth.webp",
        "caption": "«Мой Египет». Элеватор над крышами Ланкастера.",
        "credit": "Чарльз Демут · версия WebP",
        "source": "https://commons.wikimedia.org/wiki/File:Charles_Demuth_-_My_Egypt.jpg",
        "license": "Public Domain Mark",
        "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/"
      }
    ]
  },
  {
    "category": "Живопись",
    "title": "Эрик Равилиус · Пейзаж из поезда",
    "date": "1939",
    "source": "Aberdeen Art Gallery",
    "url": "https://emuseum.aberdeencity.gov.uk/objects/2547/train-landscape",
    "article": "В акварели Train Landscape тёмные сиденья и рамы вагона окружают освещённый склон с белой фигурой лошади. Музей связывает окончательную композицию с работой художника и его жены Тирзы Гарвуд над двумя акварелями. На пути к аэродрому ближние крыши проходят под путником, дальняя станция некоторое время остаётся в поле зрения.",
    "note": "На пути к аэродрому ближние крыши проходят под путником, дальняя станция некоторое время остаётся в поле зрения.",
    "view": "arch_mill_port",
    "gallery": [
      {
        "file": "painting-ravilious.webp",
        "caption": "Train Landscape. Вид из купе на меловой склон.",
        "credit": "Эрик Равилиус · версия WebP",
        "source": "https://commons.wikimedia.org/wiki/File:Ravilious_-_train-landscape%282%29.jpg",
        "license": "Public Domain Mark",
        "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/"
      }
    ]
  },
  {
    "category": "Живопись",
    "title": "Рауль Дюфи · Фея Электричества",
    "date": "1937",
    "source": "Musée d’Art Moderne de Paris",
    "url": "https://www.mam.paris.fr/en/oeuvre/la-fee-electricite",
    "article": "Дюфи создал монументальное панно для парижской выставки 1937 года. Художник свёл историю электричества, фигуры учёных и современную жизнь в единую панораму. В маршруте по острову поле, дорога, воздушная станция и зерновой причал показывают путь одного груза.",
    "note": "В маршруте по острову поле, дорога, воздушная станция и зерновой причал показывают путь одного груза.",
    "view": "arch_mill_port",
    "gallery": [
      {
        "file": "painting-dufy.webp",
        "caption": "Фрагмент панно в Музее современного искусства Парижа.",
        "credit": "Рауль Дюфи · фотография GFreihalter, 2023 · версия WebP",
        "source": "https://commons.wikimedia.org/wiki/File:Paris_16e_Palais_de_Tokyo_Mus%C3%A9e_d%E2%80%99Art_moderne_de_Paris_La_F%C3%A9e_%C3%89lectricit%C3%A9_074.jpg",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
      }
    ]
  }
];
