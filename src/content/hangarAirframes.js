// The pilot, parked fleet and cutaway must all use the same metre-scale GLBs.
// Variants are fictional game roles. The references describe shapes, not assignments.
// Paint centres in local GLB coordinates, before parking yaw.
export const hangarAirframes = Object.freeze({
  fighter: {
    year:'1938', paint:{name:'Лётчица', center:[0.401, 1.517, -2.01], size:0.603},
    file:'hangar_bugatti.glb', prototype:'Bugatti 100P', span:8.23, propRadius:1.12,
    detail:'Гоночный проект с двумя встречными винтами и Y-образным хвостом.',
    source:'https://www.eaa.org/eaa-museum/museum-collection/aircraft-collection-folder/1938-bugatti-model-100-racer',
  },
  diver: {
    year:'1929', paint:{name:'Морячка', center:[-1.69, 1.88, -0.978], size:1.37},
    file:'hangar_avion.glb', prototype:'Northrop Avion № 1', span:9.296, propRadius:1.021,
    detail:'Первый вариант 1929 года. Винт стоит за крылом между двумя хвостовыми балками.',
    source:'https://www.skytamer.com/Avion_Experimental_No.1.html',
  },
  attacker: {
    year:'1932', paint:{name:'Воздушный поцелуй', center:[1.10, 1.94, -1.229], size:0.786},
    file:'hangar_stipa.glb', prototype:'Stipa-Caproni', span:14.3, propRadius:.83,
    detail:'Винт спрятан в сквозном канале. Обе кабины вынесены наверх.',
    source:'https://commons.wikimedia.org/wiki/File:Stipa-Caproni_front_quarter_view.jpg',
  },
  torpedo: {
    year:'1935', paint:{name:'Королева пчёл', center:[0.42, 1.666, -1.959], size:0.727},
    file:'hangar_queen.glb', prototype:'DH.82B Queen Bee', span:8.94, propRadius:1.016,
    detail:'Радиоуправляемый биплан. За открытой кабиной пилота был отсек аппаратуры.',
    source:'https://www.dehavillandmuseum.co.uk/aircraft/pre-world-war-2-aircraft/',
  },
  cargo: {
    year:'1935', paint:{name:'Механик', center:[1.86, 1.951, -3.42], size:0.884},
    file:'hangar_burnelli.glb', prototype:'Burnelli UB-14', span:14.428, propRadius:1.093,
    detail:'Широкая кабина работает как крыло. Для ангара модель уменьшена до ⅔ размера оригинала.',
    source:'https://commons.wikimedia.org/wiki/File:Burnelli_UB-14_3-view_L%27Aerophile_February_1936.jpg',
  },
  bomber: {
    year:'1934', paint:{name:'Лунная ночь', center:[2.32, 1.518, -2.557], size:0.768},
    file:'hangar_comet.glb', prototype:'DH.88 Comet', span:13.406, propRadius:1.122,
    detail:'Два мотора, кабина за крылом и номер 34 на киле. Окраска гоночного G-ACSS.',
    source:'https://www.shuttleworth.org/discover/collection/aircraft/de-havilland-dh88-comet',
  },
});
export const hangarFiles = Object.freeze(Object.fromEntries(
  Object.entries(hangarAirframes).map(([key, spec]) => [key, spec.file])
));
export const HANGAR_FLEET_BAYS = Object.freeze([
  ['fighter',-27,0],['diver',-14,-.94],['attacker',17,-1.2],
  ['torpedo',33,-1.18],['cargo',51,-.99],['bomber',72,-.24],
].map(([variant,x,z])=>Object.freeze({variant,x,z})));

export function propDirection(variant, node) {
  return variant==='fighter' && node.name.endsWith('propeller_R') ? -1 : 1;
}
