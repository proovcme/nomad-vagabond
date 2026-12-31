import {forge,releaseFittings} from '../refit/patina.js';
import {deck} from '../content/cruiserHull.js';
import {node,steel,black,red,gold} from './steel.js';

// Scars clear of the usable centre lane. Temporary shoring comes off when
// the air group joins. The burned plating remains until a yard overhaul.
export function wreck(scene,parent,abandoned){
 const root=node(scene,parent,'Аварийный борт');
 const f=forge(scene,root,'Прогоревший настил');
 for(let i=0;i<38;i++){
  const x=18+i*1.41,z=4.8+.078*i;
  for(const s of [-1,1]){
   f.box(x,deck+.057,z+s*1.47,1.43,.018,.16+.026*i,black);
   if(i%3===0)f.box(x,deck+.071,z+s*1.53,1.1,.022,.09,red);
  }
  if(i<14){
   f.box(x,deck+.04,z,1.427,.051,3.98+Math.sin(7*i),i%4?'#362f2b':'#703b2c');
   for(let j=0;j<3;j++)f.box(x+j*.33,deck+.12,z+3.16,.22,.11,4.76,i%3?steel:red);
  }
 }
 for(const s of [-1,1])for(let i=0;i<17;i++){
  const x=11+i*2.33;
  f.box(x,deck-.52,s*12.69,2.29,.87,.17,i%3?black:red);
  f.bar([x,deck-.42,s*12.72],[x+1,deck-2.42-i%5,s*(13.76+i%3)],.27,i%3?red:steel);
 }
 f.finish();
 const debris=node(scene,root,'Сломанное крыло',25,deck+.23,7);
 const k=forge(scene,debris,'Разбитый разведчик');
 k.pipe([-5,1.5,0],[4,1.19,0],1.26,'#835033');
 k.pipe([-5.24,1.5,0],[-4.5,1.5,0],1.54,black);
 for(let i=0;i<8;i++){
  k.bar([-3+i*.46,1.26,0],[-3+i*.49,5.89,6],.09,black);
  if(i<5)k.bar([-3+i*.46,1.26,0],[-3+i*.49,5.17,5.12],.21,i%2?red:gold);
 }
 for(let i=0;i<16;i++){
  const u=Math.cos(i*36)*12,v=Math.sin(i*12)*3;
  k.bar([u,.03,v],[u+2,.28+i%3,v+1],.18,black);
 }
 k.finish();debris.setEnabled(abandoned);
 return {dispose(){releaseFittings(root)}};
}
