import {drawings} from './fleetDrawing.js';

const titles={
  carrier:'S-584-183 · защищённый авианосец',colossus:'N3 · британский проект линкора',
  scout:'S-511-3 · крейсер «Шквал»',destroyer:'Tribal · профиль эсминца',
  torpedo_boat:'Spica · профиль миноносца',coaster:'Vollrath Tham · грузовые трюмы',
  tug:'Деревянный буксир · общее расположение',grain_tender:'Паровой катер · обводы'
};
const scope={
  carrier:'Эскиз от 31 января 1923 года. Сравните уступ перед полётной палубой, положение острова, трубу и линию киля. Отдельно показаны планы ангара, трюма и верхней палубы. Эскиз задаёт границы отсеков, но не показывает всю обстановку.',
  colossus:'Профиль и планы британского проекта в авторской реконструкции. На них видны ступень палубы, башенный мостик и расположение машинных помещений. Для проверки отдельных кают нужен первичный комплект палубных планов N3. Чертежи G3 относятся к другому проекту.',
  scout:'Вариант B на основе Wichita. Отметьте разнесённые трубы, кормовую площадку и кран. В разрезе можно сопоставить расположение машинных отделений с продольным профилем. Меблировка условная.',
  destroyer:'Силуэт для опознавания. Видны полубак, мачты и трубы. Подводная часть и помещения по нему не проверяются.',
  torpedo_boat:'Справочные виды сбоку и сверху. По этому листу можно сравнить очертания надстроек, но нельзя восстановить кубрики.',
  coaster:'У крупного рудовоза и каботажного сухогруза разная компоновка. Лист иллюстрирует устройство трюмов.',
  tug:'Общее расположение деревянного буксира. Сравните открытую корму и положение рубки.',
  grain_tender:'Продольный вид и полуширота катера другого типа. Лист даёт представление о форме днища.'
};
const category='Чертежи';
const plans='https://maritime.org/doc/plans/';
const civil={
  tug:'Hercules · обмеры парового буксира',
  coaster:'Wapama · грузовая паровая шхуна',
  grain_tender:'Паровой баркас · 50 футов'
};
const haer=(file,caption,source)=>({file:file+'.webp',caption,source,credit:'Historic American Engineering Record · Library of Congress',license:'Public domain · HAER'});
const otherVessels={
  coaster:{file:'freighter-sheet.webp',caption:'рудовоз Vollrath Tham, 1909',credit:'Encyclopædia Britannica · 1911, том 24, с. 880',
    source:'https://commons.wikimedia.org/wiki/File:Britannica_Ship,_Ore-carrying_Steamer.jpg'},
  tug:{file:'tug-sheet.webp',caption:'100-футовый деревянный буксир, около 1920 года',credit:'International Marine Engineering · рис. 21',
    source:'https://s-media.nyc.gov/agencies/lpc/arch_reports/7_A.pdf#page=55'},
  grain_tender:{file:'launch-sheet.webp',caption:'теоретический чертёж парового катера, 1890',credit:'Work · № 71, рис. 1',
    source:'https://toolsforworkingwood.com/blogimg/work/WM-V002-N071-LASVTYLLMKGG.pdf#page=1'}
};
const sheets=[
  {category,drawingKey:'tug',title:'Eppleton Hall · колёсный буксир',source:'San Francisco Maritime National Historical Park',url:'https://www.nps.gov/safr/learn/historyculture/eppleton-hall.htm',
    article:'На Тайне этот британский буксир 1914 года водил угольные суда. У каждого бортового колеса своя паровая машина. Сравните ширину корпуса на теоретическом чертеже с шириной палубы у кожухов колёс. У модели длина по крайним точкам 31,9 м. На первом обмерном листе она указана в футах и дюймах. Профиль и план трюма развёрнуты носом в разные стороны.',
    seeAlso:['Портовый буксир',civil.tug],gallery:[
      haer('eppleton7-1','Лист 1 · Профиль левого борта и палуба','https://commons.wikimedia.org/wiki/File:Title_Sheet_-_Steam_Tug_EPPLETON_HALL,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,167_(sheet_1_of_7).png'),
      haer('eppleton7-3','Лист 3 · Обводы и поперечные сечения','https://commons.wikimedia.org/wiki/File:Body_Plan,_Half-Breadth_Plan,_Sheer_Plan_-_Steam_Tug_EPPLETON_HALL,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,167_(sheet_3_of_7).png'),
      haer('eppleton7-5','Лист 5 · Главная палуба и трюм','https://commons.wikimedia.org/wiki/File:Main_Deck_Plan,_Hold_Plan_-_Steam_Tug_EPPLETON_HALL,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,167_(sheet_5_of_7).png'),
      haer('eppleton7-6','Лист 6 · Мостик','https://commons.wikimedia.org/wiki/File:Bridge_Deck_Plan_-_Steam_Tug_EPPLETON_HALL,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,167_(sheet_6_of_7).png'),
      haer('eppleton7-2','Лист 2 · Ординаты и развёртка обшивки','https://commons.wikimedia.org/wiki/File:Table_of_Hull_Measurements,_Body_Plan,_Hull_Expansion_Plan_-_Steam_Tug_EPPLETON_HALL,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,167_(sheet_2_of_7).png'),
    ],links:[['Объёмные схемы корпуса','https://commons.wikimedia.org/wiki/File:Three-Dimensional_Hull_Models_-_Steam_Tug_EPPLETON_HALL,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,167_(sheet_4_of_7).png'],['История и обмеры HAER','https://tile.loc.gov/storage-services/master/pnp/habshaer/ca/ca1500/ca1508/data/ca1508data.pdf']]},
  {category,title:civil.tug,source:'HAER · Library of Congress',url:'https://www.loc.gov/resource/hhh.ca1507.sheet?st=gallery',
    article:'У Hercules есть и продольный разрез, и обмеры корпуса, и планы всех палуб. Сопоставьте высоту машинного отделения с положением рубки на соседнем листе. Это океанский буксир. Его компоновку нельзя целиком переносить на колёсный Eppleton Hall.',
    seeAlso:['Портовый буксир'],gallery:[
      haer('hercules7-2','Лист 2 · трюм и продольный разрез','https://commons.wikimedia.org/wiki/File:Lower_Hold,_Inboard_Profile_-_Steam_Tug_HERCULES,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,201-_(sheet_2_of_7).png'),
      haer('hercules7-3','Лист 3 · рубка, палубы и верхняя часть трюма','https://commons.wikimedia.org/wiki/File:Top_of_Wheelhouse,_Wheelhouse_Deck,_Boat_Deck,_Main_Deck,_Upper_Hold_-_Steam_Tug_HERCULES,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,201-_(sheet_3_of_7).png'),
      haer('hercules7-4','Лист 4 · мидель, машинное и котельное отделения','https://commons.wikimedia.org/wiki/File:Handrail_Details,_Coaming_Detail,_Composite_Structural_Section_Amidships,_Engine_Room,_Boiler_Room_-_Steam_Tug_HERCULES,_Hyde_Street_Pier,_San_Francisco,_San_HAER_CAL,38-SANFRA,201-_(sheet_4_of_7).png'),
      haer('hercules7-5','Лист 5 · теоретический чертёж и таблица ординат','https://commons.wikimedia.org/wiki/File:Body_Plan,_Half-Breadth_Plan,_Sheer_Plan,_Table_of_Measurements_-_Steam_Tug_HERCULES,_Hyde_Street_Pier,_San_Francisco,_San_Francisco_County,_CA_HAER_CAL,38-SANFRA,201-_(sheet_5_of_7).png'),
    ],links:[['Историческая справка и размеры','https://tile.loc.gov/storage-services/master/pnp/habshaer/ca/ca1500/ca1507/data/ca1507data.pdf']]},
  {category,drawingKey:'coaster',title:civil.coaster,source:'HAER · Library of Congress',url:'https://www.loc.gov/pictures/item/ca1521/',
    article:'На профиле Wapama хорошо читается открытая грузовая палуба между мачтами. Кормовая надстройка оставляет место для длинномерного груза. Сопоставьте разрез на листе 3 с планом трюма на листе 4. В игре рабочий люк сдвинут к середине судна под портовый кран.',
    seeAlso:['Каботажный сухогруз'],gallery:[
      haer('wapama8-2','Профиль с грузовыми стрелами · комплект из 8 листов, лист 2','https://commons.wikimedia.org/wiki/File:Profile_View_-_Steam_Schooner_WAPAMA,_Kaiser_Shipyard_No._3_(Shoal_Point),_Richmond,_Contra_Costa_County,_CA_HAER_CAL,21-SAUS,1-_(sheet_2_of_8).png'),
      haer('wapama8-3','Лист 3 · Продольный разрез','https://commons.wikimedia.org/wiki/File:Outboard_Profile,_Inboard_Profile_-_Steam_Schooner_WAPAMA,_Kaiser_Shipyard_No._3_(Shoal_Point),_Richmond,_Contra_Costa_County,_CA_HAER_CAL,21-SAUS,1-_(sheet_3_of_8).png'),
      haer('wapama8-4','Лист 4 · Трюм и главная палуба','https://commons.wikimedia.org/wiki/File:Plan_of_Hold_on_Barge,_Plan_of_Main_Deck_-_Steam_Schooner_WAPAMA,_Kaiser_Shipyard_No._3_(Shoal_Point),_Richmond,_Contra_Costa_County,_CA_HAER_CAL,21-SAUS,1-_(sheet_4_of_8).png'),
      haer('wapama22-6','Исправленные обводы · комплект из 22 листов, лист 6','https://commons.wikimedia.org/wiki/File:Corrected_Lines-_Body_Plan,_Half-Breadth_Plan,_Starboard_Profile,_1_of_3_-_Steam_Schooner_WAPAMA,_Kaiser_Shipyard_No._3_(Shoal_Point),_Richmond,_Contra_Costa_County_HAER_CAL,21-SAUS,1-_(sheet_6_of_22).png'),
    ],links:[["Продольный разрез", "https://commons.wikimedia.org/wiki/File:Outboard_Profile,_Inboard_Profile_-_Steam_Schooner_WAPAMA,_Kaiser_Shipyard_No._3_(Shoal_Point),_Richmond,_Contra_Costa_County,_CA_HAER_CAL,21-SAUS,1-_(sheet_3_of_8).png"], ["Трюм и главная палуба", "https://commons.wikimedia.org/wiki/File:Plan_of_Hold_on_Barge,_Plan_of_Main_Deck_-_Steam_Schooner_WAPAMA,_Kaiser_Shipyard_No._3_(Shoal_Point),_Richmond,_Contra_Costa_County,_CA_HAER_CAL,21-SAUS,1-_(sheet_4_of_8).png"], ["Каюты и верхние палубы", "https://commons.wikimedia.org/wiki/File:Plan_of_Cabin_Deck,_Plan_of_Boat_Deck_and_House_Tops,_Plan_of_Tween_Deck,_Plan_of_Fo%27c%27sle_Deck_-_Steam_Schooner_WAPAMA,_Kaiser_Shipyard_No._3_(Shoal_Point),_HAER_CAL,21-SAUS,1-_(sheet_5_of_8).png"], ["Такелаж", "https://commons.wikimedia.org/wiki/File:Rigging_Arrangement_-_Steam_Schooner_WAPAMA,_Kaiser_Shipyard_No._3_(Shoal_Point),_Richmond,_Contra_Costa_County,_CA_HAER_CAL,21-SAUS,1-_(sheet_8_of_8).png"]]},
  {category,drawingKey:'grain_tender',title:civil.grain_tender,source:'On The Slipway · разбор чертежа Нормана Оу',url:'https://ontheslipway.com/50ft-steam-pinnace/',
    article:'У 50-футового баркаса длина 15,24 м. По этому чертежу сделан рейдовый катер с кормовой рубкой. На листе совмещены продольный вид, план, полуширота и сечения корпуса. В публикации показаны различия между каютами отдельных баркасов.',
    seeAlso:['Рейдовый катер'],gallery:[{...drawings.grain_tender,license:'Норман Оу · разметка On the Slipway'}],links:[
      ['Профиль, палуба и сечения','https://ontheslipway.com/wp-content/uploads/2022/10/50ft_01.jpg'],
      ['Фотографии кают','https://ontheslipway.com/wp-content/uploads/2022/10/50ft_02.jpg'],
      ['Портовый катер 1904 года · 60 футов · опись Гринвича','https://www.rmg.co.uk/collections/objects/rmgc-object-1181845'],
      ['Buttercup · меньший катер · размеры и описание HAER','https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny2000/ny2058/data/ny2058data.pdf']
    ]},

  ...Object.entries(otherVessels).map(([id,{file,caption,credit,source}])=>({
    category,title:titles[id],source:credit,url:source,article:scope[id]+' Другой тип судна. Лист оставлен для справки.',
    gallery:[{file,caption,credit,source,license:'Исторический лист · см. источник'}]
  })),
  ...Object.entries(drawings).filter(([id])=>!civil[id]).map(([drawingKey,data])=>({
    category,drawingKey,title:titles[drawingKey],source:data.credit,url:data.source,
    article:scope[drawingKey],links:drawingKey==='scout'?[
      ['Wichita · справочный профиль ONI','https://www.ibiblio.org/hyperwar/NHC/NewPDFs/USN/ONI%20Recognition%20Manuals%20and%20other%20material/ONI%20FM.30-50.Recognition.Manual.Naval.Vessels.pdf#page=60'],
      ['Фотографии Baltimore · NHHC','https://www.history.navy.mil/content/history/nhhc/our-collections/photography/us-navy-ships/alphabetical-listing/b/uss-baltimore--ca-68-0.html']
    ]:[],gallery:[{...data,license:drawingKey==='colossus'?'© Maciej Chodnicki · с сайта автора': 'Исторический лист · см. источник'}]
  })),
  ...[
    ['cv2','Lexington · CV-2','Рубки и кормовые мастерские у ангара',6,9],
    ['cv3','Saratoga · CV-3','Общее расположение',4],
    ['cv5','Yorktown · CV-5','Палубный план',9],
    ['bb48','West Virginia · BB-48','Мастерская B-401 и соседние помещения',9],
    ['dd502','Sigsbee · DD-502','Палубный план эсминца',5],
    ['cvl26','Monterey · CVL-26','Лёгкий авианосец',3],
    ['ec2-s-c1','Liberty · EC2-S-C1','Компоновка сухогруза',3]
  ].map(([code,title,article,...pages])=>({
    category,title,article:article+'. Лист из комплекта общего расположения построенного корабля. Нумерация по страницам PDF.',
    source:'Booklet of General Plans',url:plans+code+'.pdf',
    gallery:pages.map(page=>({file:code+'-'+page+'.webp',caption:title+' · стр. '+page,source:plans+code+'.pdf#page='+page,credit:'Полный комплект',license:'U.S. Navy · архивный лист'}))
  })),
  {category,title:'S-584-157/158/159 · варианты крейсера',article:'Три эскиза 1919 года из коллекции Spring Styles.',
    gallery:[157,158,159].map(i=>({file:'s584'+i+'.jpg',caption:'S-584-'+i,credit:'U.S. Navy',license:'Public domain',source:'https://shipscribe.com/styles/S-584/images/s-file/s584'+i+'c.htm'}))},
  {category,title:'Архивы и фотографии интерьеров',article:'Комплекты планов и фотографии для сравнения обстановки. Доступность сканов зависит от коллекции.',
    links:[['Буксир Hercules · обмерные листы HAER','https://www.loc.gov/resource/hhh.ca1507.sheet?st=gallery'],
      ['Грузовая шхуна Wapama · фото и обмеры HAER','https://www.loc.gov/pictures/item/ca1521/'],
      ['Катер Buttercup · архив HAER','https://loc.gov/pictures/item/ny2058/'],
      ['G3 · музейная опись','https://www.rmg.co.uk/collections/objects/rmgc-object-375478'],['Ark Royal · музейная карточка','https://www.rmg.co.uk/collections/objects/rmgc-object-1143191'],
      ['Форпик, цепной ящик и рулевое отделение · справочный план WPC-627',plans+'wpc627.pdf#page=8'],
      ['K124',plans+'K124.pdf'],['DD-445',plans+'dd445.pdf'],['Рубка','https://www.sterling.rmplc.co.uk/visions/wlhse.html'],
      ['Мастерская','https://commons.wikimedia.org/wiki/File:Engine_room_artificer.jpg'],['Радиостанция','https://commons.wikimedia.org/wiki/File:Radio_MARCONI.jpg']]}
];

export const drawingCards=sheets.map(entry=>({
  note:entry.drawingKey?'Лист для сравнения с игровой моделью в галерее.':'Справочные материалы для реконструкции.',
  url:entry.gallery?.[0]?.source||entry.links?.[0]?.[1],...entry
}));
