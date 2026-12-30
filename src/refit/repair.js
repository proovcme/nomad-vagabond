import {fittings} from '../props/shipInteriors.js';

const record='nomad.refit.log.v1';
export function remember(choice){
  localStorage.setItem(record,choice);
}
export function lastRepair(){
  try{
    const choice=localStorage.getItem(record);
    if(choice==='hand'||choice==='radio')return choice;
  }catch{}
}
export function collars(scene,root){
  const patch=fittings(scene,root,'Немая банка · запасные муфты № 36');
  for(const z of [-12.51,12.51]){
    patch.pipe([-3,-10.51,z],[-3,-9.6,z],1.43,'#ce8e43');
    for(let j=0;j<12;j++)patch.box(-3+1.41*Math.cos(j*.524),-9.83,z+1.41*Math.sin(j*.524),.14,.26,.14,'#274048');
  }
  return patch.finish();
}
