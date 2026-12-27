import {kit,node,iron,ink,sand,sea,gold,rust,red} from '../park/eastKit.js';
import {smooth} from './dispatch.js';

// The three through stations share a central platform. The second road
// diverges beyond the platform lifts and returns within the level throat.
export function loopZ(x){return -9.6*smooth((79-Math.abs(x))/48)}
export function passingLoop(root){
  const k=kit(root,'Разъезд · путь II');
  for(let i=-79;i<79;i+=2){
    const a=loopZ(i),b=loopZ(i+2);
    for(const s of [-1,1]){
      k.bar([i,-.071,a+s],[i+2,-.071,b+s],.07,iron);
      if(a< -3)k.bar([i,-.51,a+s*1.78],[i+2,-.51,b+s*1.78],.15,ink);
    }
    for(let j=0;j<2;j++){
      const z=loopZ(i+j);
      if(z< -3.4)k.box(i+j,-.22,z,.23,.17,3.36,rust);
      else if(z<-.12)k.box(i+j,-.22,z/2-1.72,.21,.17,-z,iron);
    }
    if(i%4===-3||i%4===1){
      k.bar([i,-.69,0],[i,-.69,a-1.65],.21,ink);
      k.bar([i,-4.41,-1.7],[i,-.69,a-1.65],.13,red);
    }
  }
  k.box(0,.37,-7.77,45,.18,.44,sand);
  for(const s of [-1,1]){
    k.bar([-71,-2.14,-4.65+s*1.35],[71,-2.14,-4.65+s*1.35],.26,sea);
  }
  for(const x of [-21,21])k.box(x,.56,-4.91,.097,.18,4.52,iron);
  k.finish();
  const ends=[-1,1].map(side=>{
    const heel=node(root,'Перевод',side*72,0,loopZ(72)),f=kit(heel,'Остряки');
    for(const s of [-1,1])f.bar([0,.018,s],[side*7,.018,s-loopZ(72)],.047,gold);
    f.bar([side*5,.046,-1],[side*5,.046,2.52],.036,iron);
    f.box(side*5,.19,2.56,.36,.33,.23,sand);f.finish();
    return lane=>{heel.rotation.y=lane?0:side*.097};
  });
  return lanes=>ends.forEach((set,i)=>set(lanes[i]));
}
