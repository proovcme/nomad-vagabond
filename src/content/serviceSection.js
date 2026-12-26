import {craft} from '../park/serviceFleet.js';

// Reuse the working model in the orthographic gallery. No historical
// drawing overlays for fictional hulls with different proportions.
export function serviceSection(model,record=craft[model.run.id]){
  const {run}=model,state={speed:1,power:true};
  const entries=record.rooms.map(([name,x,y,w,h,note],i)=>({
    name,x,y,w,h,note,type:'watch'+i,z:run.id==='airship'&&i===1?9:run.id==='surcouf'&&i===1?5:0
  }));
  return {
    root:model.interior,entries,state,plants:[],
    reveal(){model.cut(true)},
    restore(){model.cut(false)},
    update(dt){
      if(state.power)run.advance(dt*state.speed);
      model.render();
    }
  };
}
