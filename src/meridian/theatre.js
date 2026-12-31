import {wreck} from './wreck.js';
import {releaseFittings} from '../refit/patina.js';
import {deck} from '../content/cruiserHull.js';
import {node} from './steel.js';
import {mountains} from './andes.js';
import {flotilla} from './tanks.js';
import {wing} from './wing.js';
export function theatre(world,p,ship){
 const {scene,remote}=world,flight=wing(scene,ship,p);
 let cell,animate;
 const anchor=p.ports[0],scars=wreck(scene,ship,false);
 function clear(){if(cell)releaseFittings(cell);cell=animate=null}
 return {flight,launch:flight.launch,dispose(){clear();scars.dispose();flight.dispose()},step(eye,t){
  const m=p.docket.meridian;
  flight.update(t,m);
  if(!remote)return;
  const d=Math.hypot(eye.x,eye.z-anchor.z);
  if(d>2600&&cell)clear();
  if(d>2200&&!cell)return;
  if(!cell){
   cell=node(scene,null,'Кильватер',0,anchor.y+deck,anchor.z+anchor.end);
   animate=(remote==='andes'?mountains:flotilla)(scene,cell);
  }
  animate(m,t,d);
 }};
}
