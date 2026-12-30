import {fittings} from '../props/shipInteriors.js';
import {kit,node,rail,consoleDesk,girder,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {drop} from './line.js';

export function shine(mesh,name,r,g,b,owned){
  const B=BABYLON,m=mesh.material=new B.StandardMaterial(name,mesh.getScene());
  owned.push(m);m.disableLighting=true;m.emissiveColor.set(r,g,b);
  return m;
}
export function lowerTown(base,views,owned){
  const B=BABYLON,wharf=kit(base,'Верхняя станция');
  for(const z of [-3,3]){
    wharf.bar([-59,-7,z],[0,-.8,z],.41,sea);
    for(let i=0;i<11;i++){
      wharf.bar([-56+i*5,-6.8+i*.55,z],[-51+i*5,0,z],.24,iron);
      wharf.box(-55+i*5,.7,z,.14,1.31,.14,sand);
    }
    wharf.bar([-57,1.31,z],[-4,1.31,z],.091,gold);
  }
  wharf.box(-31.25,0,0,51.5,.36,6.12,iron);
  for(const side of [-1,1]){
    girder(wharf,-5,0,side*3.86,16,.63);
    wharf.bar([-5,11,side*3.86],[2,15,side*3.86],.26,sea);
    wharf.box(-2,15,side*3.86,12,.46,.49,red);
  }
  wharf.box(-1,15,0,8,.35,8.3,ink);
  const drum=node(base,'Канатоведущий шкив',0,13,0),gear=kit(drum,'Стальной обод');
  for(const z of [-.3,.3]){
    gear.hoop(0,0,z,5.98,.39,gold,'z');
    for(let j=0;j<12;j++)gear.bar([0,0,z],[3*Math.cos(.524*j),3*Math.sin(.524*j),z],.15,red);
  }
  gear.pipe([0,0,-1],[0,0,1],.65,iron);gear.finish();wharf.finish();
  const wires=[],cars=[],gates=[];
  for(const s of [-1,1]){
    const cage=node(base,'Клеть '+s,s*3,0,0),g=kit(cage,'Латунная рубка'),shutters=node(cage,'Стенки'),p=kit(shutters,'Двери');
    cars.push(cage);gates.push(shutters);
    g.pipe([0,0,0],[0,.28,0],2.42,ink);
    g.pipe([0,.27,0],[0,.31,0],2.28,rust);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,k=Math.sin(a),l=Math.cos(a),frame=l>.5?p:g;
      frame.box(k*2.18,.72,l*2.18,1.17,.82,.16,sea,a);
      frame.box(k*2.18,2.7,l*2.18,1.17,.43,.13,red,a);
      frame.box(k*2.25,1.61,l*2.25,.076,2.64,.086,gold,a);
      frame.box(k*2.26,1.14,l*2.26,1.19,.084,.085,gold,a);
      if(!(i%3))g.bar([k*2.24,2.91,l*2.24],[0,5.19,0],.099,iron);
    }
    p.pipe([0,2.9,0],[0,3.15,0],2.37,ink);
    g.hoop(0,5.22,0,.92,.16,gold,'z');
    g.finish();p.finish();
    const rope=node(base,'Подвес'),c=kit(rope,'Трос');
    c.pipe([0,0,0],[0,1,0],.073,ink);c.finish();wires.push(rope);
  }
  const desk=kit(cars[0],'Пост лифтёра'),read=consoleDesk(desk,0,.31,-1.47,['ГЛУБИНА','ХОД','ТРОС']);
  desk.finish();
  const goods=node(cars[0],'Поклажа',1.22,.31,.52),parcel=kit(goods,'Ящики');
  for(let i=0;i<4;i++)parcel.box(0,.15+i*.21,0,.97,.18,.79,rust);
  for(const x of [-.33,.33])parcel.box(x,.45,0,.08,.91,.84,gold);
  parcel.finish();
  const city=node(base,'Нижний Порт-Авал',0,-drop,0),core=node(city,'Квартал',0,0,-81);
  const blocks=[
    {id:'hotel',name:'Гостиница нижнего города',x:0,z:-25,size:[34,71,24],people:42},
    {id:'club',name:'Кабаре под облаками',x:0,z:16,size:[28,15,28],people:32,effect:'Представление прервано'}
  ];
  const f=kit(core,'Аркады'),lit=kit(core,'Окна'),lights=kit(core,'Фонари'),trees=fittings(base.getScene(),core,'Сады');
  const leaves=['#407144','#779440','#4c8d58','#87ad55','#628d3c'];
  const crown=B.VertexData.CreatePolyhedron({type:1,size:1.04});
  const apple=B.VertexData.CreatePolyhedron({type:2,size:.18});
  const pi=Math.PI;
  f.box(-3,-.48,71,7,.82,14,iron);
  for(const x of [-6.4,.4])f.bar([x,-.2,77],[0,-19,52],.36,ink);
  f.pipe([0,-6,0],[0,-.1,0],68,sea);
  for(const [h,r] of [[-1,68],[-6,68],[-12,58],[-23,42],[-41,22]])f.hoop(0,h,0,2*r,.73,gold,'y');
  for(let i=0;i<42;i++){
    const a=pi*i/21,x=Math.sin(a),z=Math.cos(a);
    f.bar([x*67,-3,z*67],[x*11,-55,z*11],2.21,iron);
    f.box(x*36,-19,z*36,9.3,39,11,ink,a);
    for(let k=0;k<4;k++)lit.box(x*42,-9-k*3,z*42,3.3,.67,1,gold,a);
    if(!(i%4))lights.oval(x*66,.67,z*66,1.18,1.18,1.18,sand);
    if(z>.45)continue;
    const h=12+7*(i%5)+8*Math.sin(i*3.6),tone=[sea,rust,'#755055',ink,sand][i%5];
    blocks.push({id:'house/'+i,name:'Кольцевая · дом '+(i+1),x:57*x,z:57*z,turn:a,
      size:[8.32,h+4.3,10.3],people:Math.ceil(h*.62)});
    f.box(57*x,h/2,57*z,8.31,h,10,tone,a);
    f.box(57*x,h,57*z,8.75,1,10.4,gold,a);
    f.box(57*x,h+2,57*z,5,4.2,5,iron,a);
    if(!(i%3))f.pipe([57*x,h,57*z],[57*x,h+18,57*z],.19,gold);
    for(let j=2;j<h;j+=3.8)for(const d of [-2,0,2]){
      lit.box(51.96*x+d*z,j,51.96*z-d*x,1.32,1.88,.18,sand,a);
    }
  }
  // Two glasshouses with repeated arched ribs and espalier fruit trees.
  for(const s of [-1,1]){
    const X=s*30;
    blocks.push({id:'garden/'+s,name:(s<0?'Западная':'Восточная')+' оранжерея',
      x:X,z:2,size:[19,13.3,54],people:6,effect:'Потеря урожая'});
    for(let j=0;j<13;j++){
      const z=4*j-23;
      f.box(X,.31,z,18,.61,3.95,'#304f42');
      for(let k=0;k<14;k++){
        const pt=a=>[X+9.4*Math.cos(a*pi/14),1+12*Math.sin(a*pi/14),z];
        f.bar(pt(k),pt(k+1),.18,sand);
        if(k%4===0)f.bar(pt(k),[...pt(k).slice(0,2),z+4],.092,gold);
      }
      for(const q of [-1,1]){
        const x=X+q*4.8;
        trees.pipe([x,.36,z],[x,4.6,z],.17,rust);
        trees.box(x,.83,z,5.81,.45,3.8,'#784c31');
        for(let l=0;l<9;l++){
          const a=j*3.1+l*2.39,y=2.15+.49*l,span=1.94-.13*l;
          const u=x+span*Math.cos(a),v=z+span*.73*Math.sin(a);
          trees.bar([x,y-1.42,z],[u,y,v],.085,'#773c28');
          trees.shape(crown,u,y,v,leaves[(l+j)%5]);
          if(l<6)trees.shape(apple,u-.96*q,y-.43,v+.26,l%3?'#e3421e':gold);
        }
        f.bar([x-q*2.95,1.17,z-1.98],[x-q*2.95,1.17,z+1.98],.05,gold);
        if(j%2===0){
          f.pipe([x-q*3.24,.62,z],[x-q*3.24,2.1,z],.064,iron);
          lights.oval(x-q*3.24,2.1,z,.29,.43,.29,sand);
        }
      }
    }
    for(let i=0;i<7;i++){
      const z=9+i*7,x=s*(13+.58*i);
      f.pipe([x,0,z],[x,5,z],.15,ink);lights.oval(x,5,z,1.01,1.36,1.01,sand);
    }
  }
  // The split crown of the hotel is readable all the way up the shaft.
  for(let k=0;k<6;k++){
    const w=34-4*k,y=k*11;
    f.box(0,y+5.5,-25,w,11,23-k*2,sea);
    for(const s of [-1,1])f.box(s*(w/2-.45),y+5.5,-25,.71,12,24-k*2,gold);
    for(let j=-Math.floor(w/6)+1;j<Math.floor(w/6);j++){
      f.box(j*3,y+5.5,-13.5-k,2.41,11,.39,ink);
      for(let l=0;l<3;l++)lit.box(j*3,y+1.6+l*3.54,-13.19-k,1.55,2.64,.34,sand);
    }
  }
  f.pipe([0,66,-25],[0,85,-25],.57,gold);
  lights.oval(0,85,-25,2.35,2.35,2.35,sand);
  for(let j=0;j<5;j++)f.hoop(0,66.8+j,-25,12-2*j,.31,gold,'y');
  for(let i=0;i<32;i++){
    const a=pi*i/16,x=Math.sin(a),z=Math.cos(a);
    const pt=(r,y)=>[x*r,y,16+z*r];
    if(z<.94)f.box(x*13.9,4.62,z*13.9+16,2.77,9.21,.36,'#863647',a);
    f.bar(pt(14.2,9.2),pt(4,14),.21,gold);
    f.bar(pt(4,14),pt(.14,14.4),.15,sand);
    lights.box(x*14,8.5,z*14+16,2.79,.154,.37,sand,a);
  }
  for(const [y,r] of [[9.23,14],[10.61,11.1],[12.15,7.88],[13.93,4.03]])f.hoop(0,y,16,2*r,.41,gold,'y');
  f.pipe([0,8.98,16],[0,9.24,16],14.03,ink);
  for(const x of [-4,4])f.pipe([x,0,30],[x,6,30],.45,gold);
  f.box(0,5.6,30,11,1.3,2,red);
  for(let i=-9;i<=9;i++)lights.oval(i*.54,5.86,31.04,.24,.25,.25,sand);
  for(let i=0;i<17;i++)f.box(0,.01,31+i*1.85,6,.12,1.82,i%2?rust:'#954340');
  f.finish();
  const garden=trees.finish();
  garden.material.metallic=0;garden.material.emissiveColor.set(.043,.061,.018);
  owned.push(garden.material);
  const windows=shine(lit.finish(),'Тёплые окна',1,.4,.11,owned);
  shine(lights.finish(),'Путевые огни',3,1.5,.4,owned);
  const cargo=node(core,'Урожай',-3,0,59),c=kit(cargo,'Ящики на сходне');
  for(let i=0;i<3;i++)c.box(i*1.09,0,0,1,1,.91,rust);c.finish();
  views.descent=[cars[0],[0,2,0],[10,4.3,12]];
  views.liftCab=[cars[0],[0,.35,-8],[0,2.04,.8]];
  views.liftCut=[cars[0],[0,1.2,0],[3,4.9,6.82]];
  views.atlasBelow=[core,[0,14,0],[88,64,174]];
  views.orchard=[core,[29.9,3.62,13],[30.51,2.71,23.71]];
  return {city,core,blocks,update(s,id){
    drum.rotation.z=s.x/3;
    read(s.x/drop,Math.abs(s.speed)/20,s.tension/60);goods.setEnabled(!!(s.basket||s.bottles));
    cargo.setEnabled(!!s.fruit);windows.emissiveColor.set(...(s.lit&&s.power?[3.5,1.81,.61]:[.42,.24,.13]));
    for(let i=0;i<2;i++){
      const car=cars[i],rope=wires[i],x=i?drop-s.x:s.x;
      gates[i].setEnabled(i!==0||id!=='liftCut');
      const drift=s.sway*Math.min(1,x/35,(drop-x)/35);
      car.position.y=-x;car.position.z=drift;car.rotation.x=-Math.atan2(drift,x+8);
      rope.position.set(car.position.x,5.22-x,drift);rope.scaling.y=Math.hypot(x+7.78,drift);
      rope.rotation.x=car.rotation.x;
    }
  }};
}
