// @ts-check
/** @typedef {{cut:boolean,isolated:boolean,charge:number}} Pair */
/** @param {Pair} b */
export function circuitFault(b){
  return b.cut?'Обрыв провода':b.isolated?'Цепь разомкнута':b.charge<=0?'Батарея разряжена':'';
}
