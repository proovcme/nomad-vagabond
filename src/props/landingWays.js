import {fittings} from './shipInteriors.js';

// The shore frame's +Z points out over the void. Two cantilever trusses
// carry timber keel blocks. Only the lines across the gap are removable.
export function landingWays(parent,x,z,yaw,offset,keel,halfSpan,beam,deck=0){
  const scene=parent.getScene(),root=new BABYLON.TransformNode('Причал · кильблоки',scene);
  root.parent=parent;root.position.set(x,0,z);root.rotation.y=yaw;
  const f=fittings(scene,root,'Фермы, тумбы и привальные брусья');
  const h=fittings(scene,root,'Швартовные концы');
  const ink='#213c4d',steel='#66828b',oak='#98633a',light='#e8ca85',red='#a34125';
  const w=Math.min(.59,offset*.068),d=-keel-w*1.22,height=offset*.34;
  for(const s of [-1,1]){
    const a=halfSpan*s,e=offset+beam*.64;
    f.box(a,(d-height)/2,-.44,w*1.8,height-d,1.08,ink);
    f.box(a,d,(e-1)/2,w*1.65,w,e+1,steel);
    f.bar([a,d-height,-.44],[a,d,e],w*.81,ink);
    f.bar([a,d-height,-.44],[a,d,e*.41],w*.61,steel);
    for(let i=1;i<5;i++){
      const b=e*i/5;
      f.bar([a,d,b],[a,d-height*(1-i/5),b],w*.48,red);
      f.bar([a,d,b-e/5],[a,d-height*(1-i/5),b],w*.4,steel);
    }
    f.box(a,d+.86*w,offset,w*2,.72*w,beam*.91,oak);
    f.box(a,d+.51*w,offset,w*2.08,.14*w,beam*.94,ink);
    for(const k of [-1,1]){
      const b=a+k*.39;
      f.pipe([b,0,-.52],[b,.68,-.52],.29,ink);
      f.pipe([b,.61,-.52],[b,.71,-.52],.42,light);
      const tip=[a*.75+k*.14,deck,offset-beam*.79];
      const bend=[a*.89+k*.23,Math.min(deck,.4)-.19,(tip[2]-.52)/2];
      h.pipe([b,.48,-.52],bend,w*.21,light);
      h.pipe(bend,tip,w*.21,light);
    }
    f.box(a,.06,-.52,1.42,.12,.87,steel);
  }
  f.bar([-halfSpan,d,.2],[halfSpan,d,offset],w*.46,ink);
  f.bar([halfSpan,d,.2],[-halfSpan,d,offset],w*.46,ink);
  f.finish();
  const lines=h.finish();
  return secured=>{if(secured!==lines.isEnabled(false))lines.setEnabled(secured)};
}
