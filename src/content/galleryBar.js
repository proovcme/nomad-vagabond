import {supplyRecord} from '../repairYard/state.js';
import {craft} from '../park/serviceFleet.js';
export const ships=[
  ['carrier','Чайка'],['colossus','Колосс'],['cruiser','Бродяга'],['destroyer','Эсминец'],
  ['torpedo_boat','Стриж'],['coaster','Сухогруз'],['tug','Буксир'],['grain_tender','Катер'],['scout','Шквал'],
  ...Object.entries(craft).map(([id,v])=>[id,v.title]),['supply',supplyRecord.title]
];

export function galleryBar(change){
  const button=(label,id)=>{
    const node=document.createElement('button');
    node.id=id;node.textContent=label;
    return node;
  };
  const header=document.querySelector('header');
  const heading=document.createElement('div');
  heading.innerHTML='<small>Атлас интербеллума</small><h1>Галерея кораблей</h1>';
  const modes=document.createElement('div');modes.className='switch';
  for(const [id,title] of [['whole','Объём'],['side','Профиль'],['cut','Разрез'],['drawing','Чертёж'],['pair','Сравнить']]){
    modes.append(button(title,id));
  }
  const walk=button('Прогулка','aboard');  walk.disabled=true;  modes.append(walk);
  header.replaceChildren(heading,modes,button('Закрыть ×','exit'));
  const nav=document.querySelector('nav[aria-label="Корабли"]');
  return ships.map(([key,label])=>{
    const node=button(label,'ship-'+key);
    node.onclick=()=>change(key);nav.append(node);
    return node;
  });
}
