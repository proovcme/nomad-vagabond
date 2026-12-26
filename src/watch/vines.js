import {kit,node,rail,iron,sand,sea,rust,red,ink,gold} from '../park/eastKit.js';
export function vineyard(life,views,terrace){
  const root=node(life.logistics.stations[2].root,'Этрета · винный двор',17,0,29);
  const f=kit(root,'Террасы','quay');
  f.box(0,-.39,-18.34,4.14,.86,13.69,iron);
  f.box(0,-.59,0,43,1.19,24,'#c89560');
  for(const s of [-1,1]){
    rail(f,0,0,s*11.88,42);
    for(let i=0;i<5;i++){
      const x=-19+i*9.5;
      f.bar([x,-1,11*s],[0,-19,-25],.37,iron);
    }
  }
  const ripe=node(root,'Кисти'),grapes=kit(ripe,'Мускат');
  for(let j=0;j<6;j++){
    const z=j*3.59-9.16,y=j*.38;
    f.box(-5.41,y/2+.03,z,29.3,y+.19,3.54,'#93754c');
    for(let i=0;i<12;i++){
      const x=-18.7+2.42*i;
      f.box(x,1.12+y,z,.13,2.24,.13,sand);
      for(let k=0;k<4;k++){
        const a=i*4+j*81+k*7;
        f.box(x+.45*Math.sin(a),1.49+y+.42*Math.cos(a*4),z+.21*Math.sin(a*7),1.39,.9,.95,k%2?'#4d723c':'#93a33d',a);
      }
      for(const s of [-1,1])grapes.oval(x,.79+y,z+s*.39,.48,.68,.39,'#592e58');
    }
    for(const dy of [.86,1.84])f.bar([-19.36,y+dy,z],[8.49,y+dy,z],.05,rust);
  }
  f.finish();grapes.finish();
  const floor=node(root,'Прессовая',15,0,0),e=kit(floor,'Винтовой пресс','timber');
  const cover=node(floor,'Крыша'),roof=kit(cover,'Панели');
  e.box(0,.1,0,10.2,.2,16.3,sand);
  for(const s of [-1,1]){
    for(const z of [-7,-2,3,7])e.box(s*4.83,3,z,.32,6,.34,rust);
    for(let j=0;j<13;j++)roof.box((.2+j*.41)*s,8.35-j*.19,0,.42,.3,16.8,red);
    roof.box(s*4.9,5.75,0,.41,.53,16,ink);
    for(let i=0;i<4;i++){
      const z=4.5-2.84*i;
      e.pipe([s*3.42,.24,z],[s*3.42,3.11,z],1.18,rust);
      for(const y of [.51,1.31,2.11,2.91])e.pipe([s*3.42,y,z],[s*3.42,y+.13,z],1.21,ink);
    }
    e.box(1.59*s,2.48,0,.31,4.65,.53,sea);
  }
  e.box(0,4.74,0,3.9,.45,.53,iron);
  e.pipe([0,.27,0],[0,1.47,0],1.27,rust);
  for(let j=0;j<24;j++)e.box(1.28*Math.cos(j*.2618),.93,1.28*Math.sin(j*.2618),.17,1.29,.28,sand,-j*.2618);
  e.finish();roof.finish();
  const ram=node(floor,'Винт'),g=kit(ram,'Штурвал');
  g.pipe([0,0,0],[0,4.44,0],.17,iron);g.pipe([0,-.11,0],[0,.12,0],1.36,ink);
  for(let j=0;j<15;j++)g.hoop(0,.33+j*.23,0,.38,.093,iron,'y');
  g.hoop(0,1.12,0,2.54,.12,gold,'y');
  for(let j=0;j<6;j++)g.bar([0,1.12,0],[1.27*Math.cos(j*1.047),1.12,1.27*Math.sin(j*1.047)],.051,rust);
  g.finish();
  const bottle=node(terrace,'Бутылка с Этреты',11.33,1.68,31.68),w=kit(bottle,'Зелёное стекло');
  w.pipe([0,0,0],[0,.29,0],.082,'#254731');w.oval(0,.28,0,.165,.141,.165,'#254731');
  w.pipe([0,.24,0],[0,.46,0],.034,'#254731');w.pipe([0,.424,0],[0,.48,0],.038,red);
  w.pipe([0,.075,0],[0,.233,0],.085,sand);w.finish();
  const bins=Array.from({length:6},(_,i)=>{
    const bin=node(floor,'Ящик к поезду',i%3*1.35-1.35,.2+Math.floor(i/3)*.95,6.18);
    const crate=kit(bin,'Сухое · Этрета','timber');
    crate.box(0,.08,0,1.19,.15,.87,rust);
    for(const side of [-1,1]){
      for(let j=0;j<3;j++)crate.box(0,.21+j*.22,.43*side,1.16,.17,.044,sand);
      crate.box(.57*side,.44,0,.055,.73,.85,rust);
      for(const x of [-.42,.42])crate.box(x,.45,side*.47,.071,.78,.045,iron);
      for(const x of [-.34,0,.34]){
        crate.pipe([x,.32,side*.2],[x,.71,side*.2],.131,'#294a36');
        crate.pipe([x,.7,side*.2],[x,.88,side*.2],.063,'#284734');
        crate.pipe([x,.83,side*.2],[x,.9,side*.2],.071,red);
      }
    }
    crate.finish();return bin;
  });
  views.vines=[root,[0,2,0],[31,22,44]];
  views.pressCut=[floor,[0,2,0],[6.62,8.64,10.63]];
  views.wineDesk=[floor,[0,2,0],[.23,1.94,4.81]];
  return {update(id){
    const s=life.victuals.wine;
    bins.forEach((bin,i)=>bin.setEnabled(i<s.cellar));
    cover.setEnabled(id!=='pressCut');
    ripe.setEnabled(s.fruit>0);bottle.setEnabled(!!s.open);
    const angle=Math.min(1,s.vat/15)*Math.PI*2;
    ram.rotation.y=angle;ram.position.y=2.21+.53*Math.cos(angle);
  },dispose(){bottle.dispose();root.dispose()}};
}
