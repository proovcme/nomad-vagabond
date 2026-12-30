import {launch} from '../rescue/scenery.js';
import {kit,node,red,gold,iron,ink,sand,rust} from '../park/eastKit.js';
import {smooth} from '../rail/dispatch.js';

// Built only for an active call, disposed with its incident root.
export function workboats(base,a){
  const job=a.salvage,n=a.navy,deck=a.deck+4,side=a.box.halfZ+13;
  const oil=a.id==='ship/tanker';
  let tug,lighter,wire,sling,cradle,rope;
  const cargo=[];
  function crate(parent){
    const box=node(parent,'Грузовая партия'),f=kit(box,'Обвязка');
    f.box(0,0,0,1.35,1.13,1.43,rust);
    for(const x of [-.47,.47])f.box(x,0,0,.108,1.2,1.49,sand);
    f.finish();return box;
  }
  return (t,near)=>{
    const tow=job.approach>0&&!n.lost&&['distress','tow'].includes(job.phase);
    if(tow&&!tug){
      tug=launch(base.getScene(),base,true);
      wire=node(base,'Буксирный конец',-a.box.halfX,deck,0);
      const f=kit(wire,'Стальной трос');
      for(const s of [-1,1])f.bar([0,0,s*1.1],[-13,1,0],.115,ink);
      f.finish();
    }
    if(tug){
      tug.setEnabled(tow);wire.setEnabled(tow&&job.approach===1);
      const d=1-smooth(job.approach);
      tug.position.set(-a.box.halfX-20-d*62,deck+.48+d*18,0);
      if(near)tug.winch.rotation.z=t*2;
    }
    const load=job.alongside||job.loaded&&job.delivery<.34;
    if(load&&!lighter){
      lighter=launch(base.getScene(),base,false);
      if(oil){
        const f=kit(lighter,'Перекачка');
        for(const z of [-.8,.8]){
          f.pipe([-5,2,z],[.2,2,z],1.22,rust);
          for(const x of [-4,-1])f.pipe([x,2,z],[x+.22,2,z],1.28,sand);
        }
        for(const s of [-1,1]){
          const x=-2+s*.39;
          f.bar([x,2,0],[x,1.56,side/2],.24,ink);
          f.bar([x,1.56,side/2],[x,0,side],.24,ink);
        }
        f.finish();
      }else{
        const f=kit(lighter,'Грузовая стрела');
        f.bar([-2,1,1],[-2,10,1],.32,iron);
        f.bar([-2,10,1],[-2,10,side],.21,gold);
        f.bar([-2,6,1],[-2,10,side*.6],.18,iron);
        f.finish();sling=crate(lighter);
        const h=kit(sling,'Стропы');
        for(const s of [-1,1])h.bar([s*.61,.48,0],[0,1.42,0],.078,ink);
        h.finish();
        rope=node(lighter,'Таль');
        const line=kit(rope,'Трос лебёдки');
        line.pipe([0,0,0],[0,-1,0],.073,ink);line.finish();
      }
    }
    if(lighter){
      lighter.setEnabled(!!load);
      const away=1-smooth(n.age/6)+smooth(job.delivery*3);
      lighter.position.set(0,deck+away*16,-side-away*50);
      if(!oil){
        sling.setEnabled(job.alongside&&job.crane>0);
        sling.position.set(-2,2+Math.sin(job.crane*Math.PI)*6,side*(1-smooth(job.crane)));
        rope.setEnabled(sling.isEnabled(false));rope.position.set(-2,10,sling.position.z);
        rope.scaling.y=10-sling.position.y-1.42;
        for(let i=0;i<job.loaded;i++){
          const b=cargo[i]??=crate(lighter);b.position.set(-4.4+i%3*1.5,2+Math.floor(i/3)*1.23,0);
        }
      }
    }
    const repair=job.phase==='work'||job.phase==='dock';
    if(repair&&!cradle){
      cradle=node(base,'Ремонтные леса');
      const f=kit(cradle,'Стапель'),w=a.box.halfZ+2;
      for(const x of [-1,1].map(s=>s*a.box.halfX*.69)){
        f.box(x,-4,0,1,.91,w*2+2,iron);
        for(const z of [-w,w]){
          f.box(x,2,z,.33,12,.33,gold);
          f.box(x,7,z,.37,1,.37,red);
          f.bar([x,-4,z],[x,1,z*.52],.22,iron);
        }
        f.box(x,8,0,.52,.52,w*2,sand);
      }
      f.box(0,-.17,-9,4.2,.35,10.2,iron);
      for(const s of [-1,1]){
        f.bar([s*1.94,.97,-4],[s*1.94,.97,-14],.095,sand);
        for(const z of [4,9,14])f.box(s*1.94,.46,-z,.12,1.04,.12,gold);
      }
      f.finish();
    }
    cradle?.setEnabled(repair);
  };
}
