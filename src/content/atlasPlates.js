// Plates are rendered from the shipped Babylon meshes. Museum material stays in references.js.
const aircraft = {
  'Фоторазведчик':'fighter',
  'Истребитель':'fighter',
  'Штурмовик':'attacker',
  'Бомбардировщик':'bomber',
  'Транспорт пилота':'cargo',
  'Палубный торпедоносец «Рыба-меч»':'torpedo',
  'Палубный пикировщик «Поморник»':'diver',
  'Почтовый моноплан':'feeder',
  'Пассажирский экспресс':'express',
};
const ships = {
  'Авианосец «Чайка»':'carrier',
  'Миноносец «Стриж»':'torpedoBoat',
  'Крейсер, палуба и ангар':'cruiser',
  'Эсминец преследования':'destroyer',
  'Линкор «Колосс»':'colossus',
  'Каботажный сухогруз':'coaster',
  'Портовый буксир':'tug',
  'Рейдовый катер':'tender',
  'Дирижабль и причальная мачта':'airship',
  'Дирижабль снабжения «Альбатрос»':'albatross',
};
const equipment = {
  'Дозорный форт':['monolith'],
  'Воздушный мост':['airBridge','rotorBridge'],
  'Поезд и железнодорожная станция':['freight'],
  'Местный пассажирский поезд':['railcar'],
  'Портовые краны':['harbourCrane'],
  'Радиопост и радар':['radar'],
  'Зенитная установка':['flak'],
};

export function fleetIllustrations(title) {
  const plane=aircraft[title], ship=ships[title];
  const primary=plane||ship;
  if(!primary && !equipment[title])return null;
  const modelIds=primary?[primary]:equipment[title];
  if(primary==='airship')modelIds.push('mast');
  if(primary==='destroyer')modelIds.push('escort');
  const label=id=>id==='destroyer'?'Эсминец № 27':id==='escort'?'Эсминец № 21':id==='mast'?'Причальная мачта':'Вид игровой модели';
  const models=modelIds.map(id=>({
    file:'plates/'+id+'.webp',caption:label(id),
  }));
  if(primary==='tug')models.push({file:'plates/tug-deck.webp',caption:'Портовый буксир. Трап и кранцы вдоль борта.'});
  if(primary==='express')models.push({file:'plates/express-flight.webp',caption:'Пассажирский экспресс над городом.'});
  const plans=primary && primary!=='cruiser' ? modelIds.filter(id=>id!=='mast').map(id=>({
    file:'plates/'+id+'-views.webp',caption:label(id)+' · сбоку и сверху',
  })) : [];
  for(const id of modelIds)if(id==='freight'||id==='railcar'){
    plans.push({file:'plates/'+id+'-views.webp',caption:'Состав сбоку и сверху'});
  }
  return {family:plane?'Классы самолётов':ship?'Типы кораблей':'Оборудование',models,plans};
}
