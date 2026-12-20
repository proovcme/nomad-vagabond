import {kit,node,sign,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';
import {gauge} from '../park/eastFinish.js';
import {batch} from './architecture.js';
const brass='#e6ac58',black='#102630',ivory='#ffefd6';
const tau=Math.PI*2;

// All readings in the booth are driven by the same spindle as the rotating rig.
export function handwheel(f,x,y,z,r,color){
  f.hoop(x,y,z,r*2,r*.155,color,'z');
  for(let j=0;j<5;j++){
    const a=tau*j/5;
    f.pipe([x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],r*.059,iron);
  }
  f.pipe([x,y,z-.11],[x,y,z+.08],r*.23,brass);
  f.pipe([x+r,y,z],[x+r,y,z+.14],.032,black);
}
function face(f,x,y,z,r,label,unit){
  for(const [d,t,c] of [[1.14,.074,ink],[1.08,.114,brass],[1,.126,ivory]])
    f.pipe([x,y,z],[x,y,z+t],r*d,c);
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    f.box(x+1.065*r*Math.cos(a),y+1.065*r*Math.sin(a),z+.116,.013,.013,.012,ink);
  }
  return gauge(f.root,label,unit,r,x,y,z+.13,Math.PI);
}
export function lineDrawing(root,x,y,z,width){
  const B=BABYLON,scene=root.getScene();
  if(scene.getEngine() instanceof B.NullEngine)return;
  const map=new B.DynamicTexture('Чертёж КВЗ 32-04',{width:1024,height:512},scene,true),c=map.getContext();
  c.fillStyle='#174660';c.fillRect(0,0,1024,512);c.strokeStyle='#b9e8e4';c.fillStyle='#fcf1c8';
  const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
  const text=(s,x,y,size=17)=>{c.font='bold '+size+'px Arial';c.fillText(s,x,y)};
  c.lineWidth=3;c.strokeRect(12,12,1000,488);
  text('КВЗ    /    ПОДЪЁМНАЯ ГРУППА      •      32–04',38,49,22);
  c.save();c.translate(231,269);
  for(const r of [12,26,34,185,194]){
    c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
  }
  for(let j=0;j<4;j++){
    c.rotate(Math.PI/2);
    c.beginPath();c.moveTo(32,8);c.bezierCurveTo(84,39,180,35,181,22);
    c.bezierCurveTo(168,4,91,-33,32,-8);c.closePath();c.stroke();
    c.strokeRect(32,-10,17,20);line(0,0,201,0);
  }
  c.restore();c.lineWidth=2;
  for(let j=0;j<4;j++){
    const h=94+77*j;
    line(472,h,971,h);text(['I','II','III','IV'][j],447,h+6);
    c.save();c.translate(720,h);c.rotate(-.128+.035*j);
    c.beginPath();c.moveTo(-177,0);c.bezierCurveTo(-204,-24,24,-33,191,0);
    c.bezierCurveTo(10,-2,-144,23,-177,0);c.stroke();c.restore();
  }
  c.strokeRect(461,371,550,129);line(461,438,1011,438);line(766,371,766,500);
  text('ПРОФИЛИ СЕЧЕНИЙ',480,413,22);text('ЛИСТ  4',803,413,20);
  text('БРОДЯГА    •    Ø 32 м',480,477,22);text('ОТК    /    КАЛЕ',803,477,20);
  map.update();
  const plane=B.MeshBuilder.CreatePlane('Калька КВЗ',{width,height:width*.5},scene);
  plane.parent=root;plane.position.set(x,y,z);plane.isPickable=false;
  const m=plane.material=new B.StandardMaterial('Синька',scene);
  m.diffuseTexture=map;m.emissiveColor.setAll(.59);m.specularColor.setAll(.06);m.backFaceCulling=false;
}
export function booth(root,draw){
  const post=node(root,'Рубка стенда № 4',44,.03,0);
  post.rotation.y=-Math.PI/2;
  const f=kit(post,'Испытательный пост'),lamps=batch(post,'Подсветка щита','lamp');
  f.box(0,.39,0,5.25,.78,.62,sea);
  f.box(0,.8,.125,5.43,.104,1,black);
  f.box(0,.851,.14,5.46,.046,1.04,rust);
  f.box(0,.88,.65,5.44,.037,.047,brass);
  f.box(0,1.137,-.21,5.31,.57,.239,ink);
  const gauges=[];
  for(let i=-3;i<=3;i++){
    const x=i*.741;
    f.box(x,1.144,-.084,.72,.53,.056,sea);
    for(const a of [-1,1])for(const b of [-1,1])f.box(x+a*.313,1.145+b*.211,-.046,.026,.026,.019,brass);
    gauges.push(face(f,x,1.14,-.066,i===0?.23:.188,
      ['СЕТЬ','ЛИНИЯ','ВЕСЫ','ВАЛ','РЕЙС','ПРОБА','ПРИВОД'][i+3],
      ['% ×10','% ×10','ноль 5','об/мин ×10','% ×10','% ×10','% ×10'][i+3]));
    f.box(x,.39,.33,.693,.68,.054,iron);
    for(let k=0;k<6;k++)f.box(x,.18+k*.044,.37,.45,.019,.04,black);
    f.box(x,.591,.39,.34,.044,.069,brass);
    if(Math.abs(i)>1)for(let k=-1;k<=1;k++){
      const u=x+k*.192;
      f.pipe([u,.88,.28],[u,.933,.28],.074,brass);
      f.pipe([u,.93,.28],[u,.985,.28],.059,k===1?red:ivory);
      f.box(u,.889,.45,.14,.012,.066,ivory);
    }
  }
  f.box(0,1.456,-.13,5.36,.072,.44,ink);
  lamps.box(0,1.41,.039,5.22,.022,.042,ivory);
  for(const s of [-1,1]){
    for(const x of [1.01,2.52]){
      f.pipe([s*x,.18,.47],[s*x,.18,2.12],.052,rust);
      f.pipe([s*x,.18,2.12],[s*x,.02,2.12],.052,rust);
    }
    const a=s*2.85;
    f.box(a,1.48,-.41,.42,2.96,.29,sea);
    for(let i=0;i<8;i++){
      f.box(a,1.03+i*.217,-.23,.33,.17,.08,black);
      f.box(a,1.03+i*.217,-.172,.24,.082,.046,i%4?ivory:red);
    }
    f.pipe([s*2.59,1.49,-.13],[s*2.59,1.94,-.13],.035,brass);
    f.oval(s*2.59,1.99,-.13,.37,.182,.37,ink);
    lamps.oval(s*2.59,1.957,-.13,.31,.149,.31,ivory);
    for(let i=0;i<4;i++){
      const x=s*(.39+i*.18);
      f.box(x,.89,.26,.092,.04,.5,black);
      for(let j=0;j<=6;j++)f.box(x+.051,.916,.08+j*.06,.033,.01,.01,sand);
    }
  }
  const bank=node(post,'Контроллеры',0,.86,.27),levers=kit(bank,'Рычаги нагрузки');
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=s*(.39+i*.18);
    levers.pipe([x,0,0],[x,.236,0],.017,brass);
    levers.oval(x,.248,0,.104,.104,.104,i===0?red:ink);
  }
  levers.finish();
  f.pipe([0,.9,.28],[0,1.01,.28],.162,brass);
  const lamp=node(post,'Разрешение пуска',0,1.03,.28);
  const lens=batch(lamp,'Лампа пробы','lamp');lens.oval(0,0,0,.244,.16,.244,gold);lens.finish();
  f.oval(0,.998,.28,.24,.12,.24,red);
  // Upper repeater, wiper blades and the air line to the instrument rack.
  f.box(0,3.43,-1.62,9.54,.72,.43,ink);
  sign(post,'СТЕНД   IV      •      ПРИ ПРОБЕ ДВЕРЬ ЗАКРЫТЬ',0,3.47,-1.386,5.9,.45);
  for(const s of [-1,1]){
    f.pipe([s*3.19,.1,-1.31],[s*3.19,3.49,-1.31],.058,rust);
    for(let j=0;j<6;j++)f.hoop(s*3.19,.31+j*.54,-1.31,.142,.036,brass,'y');
    f.bar([s*1.35,3.1,-1.54],[s*1.86,1.82,-1.54],.017,iron);
    f.bar([s*1.86,2.28,-1.54],[s*1.86,1.36,-1.54],.026,ink);
    f.box(s*1.35,3.09,-1.54,.33,.16,.19,sea);
  }
  f.finish();lamps.finish();
  draw.push(s=>{
    const power=Number(s.running),rpm=s.rpm/100;
    const values=[power,s.phase/8,.5+s.error/10,rpm,s.phase===8?s.progress:0,s.phase===5?s.progress:Number(s.passed),rpm/.84];
    gauges.forEach((g,i)=>g?.(values[i]));
    bank.rotation.x=.52-s.rpm*.012;
    lamp.setEnabled(s.running&&((s.phase===3&&!s.error)||s.rpm>0));
  });
}
