import {kit,node,consoleDesk,engine,girder,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {axleSet} from '../rail/stock.js';

const olive='#53604b',slate='#343c42';
function wagon(parent){
  const root=node(parent,'МБВ · «Гром»'),armor=node(root,'Бронепояс');
  const g=kit(root,'Рама и двигатель'),p=kit(armor,'Башни и броня');
  const roll=axleSet(root,[-8.23,-6.59,-4.95,6.6,8.25],.47);
  g.box(0,1.02,0,20,.31,3.15,slate);
  g.box(0,1.19,0,19.65,.06,3.13,rust);
  g.box(0,2.1,-1.47,19.63,1.96,.14,olive);
  p.box(0,2.1,1.47,19.63,1.96,.14,olive);
  p.box(0,3.11,0,19.7,.19,3.12,olive);
  for(const s of [-1,1]){
    for(const x of [-10.22,10.22]){
      g.pipe([x-.38,.93,.91*s],[x+.38,.93,.91*s],.17,iron);
      g.box(x,1.52,0,.24,.64,3.03,olive);
      p.box(x,2.35,0,.19,1.11,2.81,olive);
    }
    for(let i=0;i<32;i++){
      const x=-9.52+i*.613;
      for(const y of [1.32,2.92])p.oval(x,y,1.56*s,.07,.07,.07,iron);
      if(!(i%5)){
        p.box(x,2.38,1.56*s,.43,.32,.11,slate);
        p.box(x,2.46,1.64*s,.26,.061,.038,sand);
      }
    }
    g.bar([-10,1.15,s*1.63],[10,1.15,s*1.63],.069,iron);
    p.bar([-3,4.59,s*1.33],[2,4.59,s*1.33],.042,iron);
    for(const x of [-3,-1,1,2])p.box(x,3.87,s*1.34,.067,1.46,.067,iron);
    p.box(5.1,1.97,s*1.57,1.42,1.81,.062,sea);
    g.pipe([-5,2.67,s*1.12],[5,2.67,s*1.12],.052,gold);
  }
  engine(g,3.93,1.22,0,3.2);
  const post=node(root,'Рубка',-1,1.22,0);post.rotation.y=-1.57;
  const panel=kit(post,'Контроллер'),read=consoleDesk(panel,0,0,0,['ТОК','ХОД','ЗАПАС']);
  panel.finish();
  for(let i=0;i<9;i++){
    g.pipe([-7.6+i*.29,1.22,.81],[-7.6+i*.29,2.07,.81],.108,gold);
    g.oval(-7.6+i*.29,2.1,.81,.19,.43,.19,red);
  }
  for(const x of [-8,-4.1,7.88]){
    p.pipe([x,3.11,0],[x,3.34,0],1.28,iron);
    p.pipe([x,3.34,0],[x,4.39,0],1.09,olive);
    p.hoop(x,4.38,0,2.18,.081,iron,'y');p.oval(x,4.41,0,1.18,.24,1.23,slate);
    const dir=Math.sign(x);
    p.bore([x,3.86,0],[x+dir*3.1,4,0],.105,slate);
    p.pipe([x,3.86,0],[x+dir*1.54,3.93,0],.22,iron);
  }
  p.box(-1.06,3.87,0,2.49,1.4,2.07,olive);
  p.box(-1.06,4.26,0,2.53,.24,2.1,ink);
  p.box(-1.06,4.61,0,2.62,.16,2.22,iron);
  const turret=node(armor,'Зенитная установка',3.3,3.15,0),m=kit(turret,'Тумба');
  m.pipe([0,0,0],[0,.69,0],.59,iron);
  const cradle=node(turret,'Качающаяся часть',0,.86,0),c=kit(cradle,'Стволы');
  for(const s of [-1,1]){
    m.box(s*.66,.74,0,.16,.9,.51,olive);
    for(const y of [-.11,.11]){
      c.pipe([s*.28,y,0],[s*.28,y,2.18],.058,ink);
      c.bore([s*.28,y,2.17],[s*.28,y,2.4],.098,iron);
    }
  }
  c.box(0,0,.11,1.06,.53,1.24,olive);c.finish();m.finish();
  g.finish();p.finish();
  return {root,update(s,id){
    root.position.x=-20-s.car.x;roll(-s.car.x);
    armor.setEnabled(id!=='mbvCut'&&id!=='mbvCab');
    read(s.live?.88:0,s.car.speed/15,s.rounds/6);
    turret.rotation.y=Math.atan2(-154-root.position.x,s.active?(s.strike-s.age)*34:570);
    cradle.rotation.x=-.19-(s.active?.88*Math.exp(-s.eta*.18):0);
    cradle.position.z=-.22*Math.max(0,(s.cool-3.68)*1.92);
  }};
}

export function battery(parent,views,owned){
  const root=node(parent,'Путь ПВО',0,.52,22),k=kit(root,'Ответвление');
  root.metadata={independentVisibility:true};
  k.box(-98,-.53,0,202,.73,5.9,iron);
  k.box(0,-.34,-10,7,.65,21,sea);
  for(const s of [-1,1]){
    k.box(-98,-.07,s,201,.14,.12,iron);
    k.box(-98,-3.31,s*2.7,200,.33,.31,ink);
    for(let i=0;i<22;i++){
      k.bar([-9*i,0,s*2.72],[-9*i-4.5,-3.31,s*2.72],.13,sea);
      k.bar([-9*i-4.5,-3.31,s*2.72],[-9*i-9,0,s*2.72],.13,sea);
      if(i%3===0)k.bar([-9*i,-3,s*2.65],[-9*i,0,-22],.42,iron);
    }
  }
  for(let i=0;i<264;i++)k.box(-i*.75,-.19,0,.31,.12,2.82,rust);
  k.box(-151,-.6,26,95,1.14,53,ink);
  const tower=node(root,'Chain Home',-141,0,27),g=kit(tower,'Мачты');
  for(const s of [-1,1]){
    const x=34*s;
    girder(g,x,0,0,109,3.2);
    for(const y of [34,61,87]){
      g.box(x,y,0,19,.49,2.62,iron);
      for(const d of [-1,1])g.bar([x+3*d,y+6,0],[x+9*d,y,0],.14,red);
      g.bar([x,y,0],[0,y-1.6,0],.11,sand);
    }
    for(let j=0;j<5;j++)g.bar([x-7+j*3.5,34,0],[x-7+j*3.5,87,0],.067,sand);
    g.box(x,109,0,7,.61,7,red);
  }
  // The receiving aerials are separate from the steel transmitting pair.
  for(const x of [-10,13]){
    const z=-17,h=73;
    for(const a of [-1,1])for(const b of [-1,1]){
      g.bar([x+2.55*a,0,z+2.55*b],[x+1.12*a,h,z+1.12*b],.23,rust);
    }
    for(let i=0;i<13;i++){
      const y=i*h/13,w=2.55-i*.11,v=w-.11;
      for(const a of [-1,1]){
        g.bar([x-w,y,z+a*w],[x+v,y+h/13,z+a*v],.117,rust);
        g.bar([x+w*a,y,z-w],[x+v*a,y+h/13,z+v],.117,rust);
        g.bar([x-w,y,z+a*w],[x+w,y,z+a*w],.133,iron);
      }
    }
    for(const y of [29,65]){
      g.box(x,y,z,8,.27,.25,iron);g.box(x,y,z,.25,.27,8,iron);
      for(const a of [-3.6,3.6]){
        g.bar([x+a,y-2,z],[x+a,y+2,z],.086,sand);
        g.bar([x,y-2,z+a],[x,y+2,z+a],.086,sand);
      }
    }
  }
  const stand=node(tower,'ВНОС',-18,24,17);
  girder(g,-18,0,17,24,1.85);
  g.box(-18,23.9,17,6,.22,6,olive);
  for(const x of [-2,2])g.box(x-18,24.64,17,.19,1.46,6,iron);
  const lens=kit(stand,'Стереотруба');
  lens.pipe([0,0,0],[0,1.5,0],.08,iron);
  for(const x of [-1,1]){
    lens.pipe([x*.13,1.5,-.3],[x*.16,1.5,.51],.105,olive);
    lens.pipe([x*.16,1.5,.38],[x*.16,1.5,.61],.15,ink);
    lens.pipe([0,1.42,0],[x*.9,1.42,0],.067,iron);
  }
  lens.finish();g.finish();k.finish();
  const train=wagon(root);
  views.mbv=[train.root,[0,2,0],[13,7,21]];
  views.mbvCut=[train.root,[0,1.74,0],[4,7,14]];
  views.mbvCab=[train.root,[-3,2.1,0],[.44,2.64,.07]];
  views.chainHome=[tower,[0,46,0],[-164,107,-195]];
  views.vnos=[stand,[-1.3,3.8,17],[0,1.83,-.66]];
  return {root,train,tower};
}
