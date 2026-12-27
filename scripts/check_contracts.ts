// Compile only. These negative cases must keep failing type checking.
import {Simulation} from '../src/sim/core.js';
import {TrainRegister} from '../src/rail/register.js';

declare const sim: Simulation;
declare const register: TrainRegister;
sim.report('ports','yard','Причал','Швартовы поданы','Приход');
// @ts-expect-error a district cannot be used as a desk
sim.report('yard','ports','Причал','Швартовы поданы','Приход');
// @ts-expect-error a transfer needs a lot and a waybill field
sim.emit({kind:'transfer',qty:1,to:'Вагон'});
// @ts-expect-error raw UI captions are not order stages
sim.emit({kind:'order',stage:'Исполнено',number:1,source:'A',text:'B'});
sim.subscribe(event=>{
  // @ts-expect-error published records are immutable
  event.seq=99;
  // @ts-expect-error movement does not carry an inventory count
  if(event.kind==='movement')void event.qty;
});
// @ts-expect-error a freight record without a slot cannot be plotted
register.enter({passenger:false,number:71,lane:1,index:0,dir:1,track:'III'},'стоит');
