import {part} from '../shore/machines.js';
import {fittings} from '../props/shipInteriors.js';

// Pitch radii in a 3:1 ratio. Both gears follow the same output shaft as
// the visible mechanism, including reversal and hand indexing.
export function reducer(parent,x,y,z,size){
  const scene=parent.getScene(),root=part(parent,'Reduction gear',x,y,z);
  root.scaling.setAll(size);
  const gold='#eca436',iron='#15394b',red='#b23f22',steel='#68989e';
  const base=fittings(scene,root,'Sump');
  base.box(.36,0,-.16,2.25,1.52,.17,iron);
  for(const s of [-1,1]){
    base.box(.36,s*.74,0,2.28,.074,.57,steel);
    base.box(.36+s*1.12,0,0,.085,1.55,.57,steel);
  }
  base.finish();
  const cover=fittings(scene,root,'Gearcase lid');
  cover.box(.36,0,.346,2.36,1.64,.1,'#276e72');
  for(const x of [0,.8])cover.pipe([x,0,.39],[x,0,.47],.143,steel);
  for(let i=0;i<6;i++)for(const s of [-1,1])cover.oval(i*.4-.64,s*.65,.406,.074,.074,.067,gold);
  const lid=cover.finish();
  function wheel(x,r,n){
    const axle=part(root,'Spur gear',x,0,.073),f=fittings(scene,axle,'Pinion');
    f.hoop(0,0,0,2*r-.135,.082,gold,'z');
    f.pipe([0,0,-.157],[0,0,.141],.083,red);
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,p=t=>[t*Math.cos(a),t*Math.sin(a),0];
      f.bar(p(r-.053),p(r+.024),.023,gold);
      if(i%4===0)f.bar(p(.016),p(r-.077),.031,steel);
    }
    f.finish();return axle;
  }
  const output=wheel(0,.6,36),input=wheel(.8,.2,12);
  const linkage=fittings(scene,root,'Shaft and bearings');
  linkage.pipe([0,0,-1.06],[0,0,-.17],.12,steel);
  for(const s of [-1,1]){
    linkage.box(.36+s*.99,-.87,-.11,.19,.23,.39,iron);
    linkage.box(.36+s*.99,-.98,-.12,.33,.09,.63,steel);
    for(let i=0;i<4;i++)linkage.oval(.36+s*1.12,-.63+i*.42,.288,.076,.076,.079,red);
  }
  linkage.finish();
  return {root,cut(on){lid.setEnabled(!on)},turn(angle){output.rotation.z=angle;input.rotation.z=Math.PI/12-3*angle}};
}
