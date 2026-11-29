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
  const models=modelIds.map(id=>({
    file:'plates/'+id+'.webp',caption:id==='mast'?'Причальная мачта · в игре':'Вид игровой модели',
  }));
  const plans=primary && primary!=='cruiser' ? [{
    file:'plates/'+primary+'-views.webp',caption:'Проекции игровой модели · вид сбоку и сверху',
  }] : [];
  return {family:plane?'Классы самолётов':ship?'Типы кораблей':'Оборудование',models,plans};
}
