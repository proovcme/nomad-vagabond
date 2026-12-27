import {portBlocks} from '../content/portBlocks.js';
import {node,kit,sand,sea,rust,iron,ink} from '../park/eastKit.js';
import {terraceLevel} from '../props/portTowns.js';
import {streetDoors} from './streets.js';

// Stable attachment points for doors, pipes and feeds. Only the temporary
// masonry is replaced when the full port streams in.
export function earlyPort(island,city,register){
  const root=node(island.group,'Улицы · '+city),f=island.portTown?null:kit(root,'Дальние фасады','quay');
  for(const [street,[x,base,z],min,max,boxes] of portBlocks[city]){
    const y=terraceLevel(island,x,base,z,min[0],max[0],min[2],max[2]);
    const block=node(root,street,x,y,z);
    streetDoors(block,city,street,boxes,register);
    if(!f)continue;
    for(const [i,[a,b,c,d,e,g]] of boxes.entries()){
      const w=b-a,h=d-c,l=g-e,u=x+(a+b)/2,v=z+(e+g)/2;
      if(Math.min(w,h,l)<=0)continue;
      f.box(u,y+(c+d)/2,v,w,h,l,i?i%2?sand:'#c49c71':iron);
      if(!i||c>.1||h<2.4)continue;
      f.box(u,y+d+.11,v,w+.25,.22,l+.23,i%2?rust:sea);
      for(const s of [-1,1]){
        const face=v+s*(l/2+.015);
        f.box(u,y+1,face,1.1,2,.05,sea);
        for(let j=1.42;j<h-.4;j+=2.82)for(const t of [-1,1])f.box(u+t*1.36,y+j,face,.84,1.29,.025,ink);
      }
    }
  }
  let shell=f?.finish();
  return {update(){if(shell&&island.portTown){shell.dispose();shell=null}},dispose(){root.dispose()}};
}
