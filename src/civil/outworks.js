import {fortSector} from '../districts/network.js';
import {fortNames} from '../rail/forts.js';

// Structures with their own machinery, outside the street distribution
// catalogue. Use the same local frames as the renderer, even below cloud.
export function registerOutworks(c,mask){
  const {life,world}=c;
  function site(category,id,area,name,mount,offset,size,people,effect,options={}){
    const a=c.add(id,options.residential?'home':'factory',area,name,mount,...offset,...size,{
      category,structure:mount,people,effect,inputs:[],...options,
      close(on){
        if(on)c.offline.add(id);else c.offline.delete(id);
        if(!a.parts)mask(a,on);
        options.change?.(on);
      }
    });
  }
  for(const [i,f] of world.airLine.fields.services.entries()){
    const area=i?'boulogne':'dover';
    site('Аэродромы','terminal/'+area,area,i?'Аэровокзал Булони':'Аэровокзал Дувра',
      f.root,[18.55*f.sign,0,3*f.sign],[11.5,14.4,24.5],18,'Закрыт грузовой зал');
    if(i)site('Аэродромы','silos',area,'Зерновой элеватор Булони',f.root,[20,0,28.5],
      [5.2,17,17.4],6,'Приём зерна остановлен');
  }
  for(const f of life.logistics.forts){
    site('Форты','fort/'+f.i,fortSector[f.i],fortNames[f.i]+' · пост связи',f.root,[0,0,0],[17,5,8],7,
      'Нет связи с ПВО',{mobile:f.flying,change(on){f.damaged=on}});
  }
  for(const [i,m] of life.grid.machines.entries()){
    const id='wind/'+i;
    const size=m.high?[119,120,12]:m.large?[12,51,13]:[8,30,8];
    site('Ветростанции',id,m.id,m.name,m.root,[0,m.high?-60:0,0],size,m.high?0:3,
      'Генератор отсоединён',{mobile:m.high,parts:m.high?[m.root]:undefined,
        change(on){m.damaged=on}});
  }
  const lower=life.lower;
  for(const h of lower.blocks){
    site('Нижний Порт-Авал','below/'+h.id,'yard',h.name,lower.core,[h.x,0,h.z],h.size,h.people,
      h.effect||'Жильцы в убежище',{residential:!h.effect,turn:h.turn,subterranean:true,finial:18});
  }
}
