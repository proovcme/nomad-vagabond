import {instruments} from '../props/engraved.js';
import {range} from './probe.js';
import {helicopter} from './helicopter.js';
import {kit,node,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {poseGroundCrew,buildGroundCrew} from '../props/groundCrew.js';

export function skyhook(parent,views,owned){
  const B=BABYLON,scene=parent.getScene();
  const base=node(parent,'Облачный утюг',-84,0,85);
  const g=kit(base,'Лифтовые шахты','quay');
  for(const [x,z] of [[-53,0],[32,0],[32,-43]]){
    g.box(x,26,z,10.4,52,10.4,sand);
    g.box(x,26,z+5.25,8.52,51.61,.14,ink);
    g.box(x-5.22,26,z,.21,52,8.4,sea);
    g.box(x,-2,z,12,4,12,iron);
    for(let i=0;i<17;i++)g.box(x,3*i,z+5.41,8.91,.37,.45,iron);
    g.bar([x,-3,z],[x,-8,-83],1.12,sea);
    g.bar([x,3,z],[x,-4,-83],.42,ink);
    g.box(x,-.29,(z-83)/2,4.61,.54,z+83,iron);
    for(const d of [-1,1])g.bar([x+2*d,.8,z],[x+2*d,.8,-82],.073,sand);
  }
  g.box(-6,51,0,137,1,16,red);
  g.box(32,51,-30,16,1,45,red);
  g.box(32,56,-30,15,9,45,ink);
  for(let i=0;i<3;i++){
    const y=52+i*3;
    g.box(-6,y,0,136,1.12,16,'#efdfb8');
    g.box(32,y,-30,16,1.12,45,sand);
    g.box(-6,y+1.53,-7.72,136,2.1,.24,sea);
    for(const d of [-1,1])g.box(-6+d*67.7,y+1.4,0,.37,2,16,sea);
    for(let x=-73;x<62;x+=3.4)g.box(x,y+1.46,7.77,.17,2.13,.14,iron);
  }
  g.box(-6,61,0,137,1,16,red);g.box(32,61,-30,16,1,45,sand);
  g.box(14,63,0,37,4.2,12,sea);
  g.box(14,65.21,0,38,.22,13,iron);
  for(let j=0;j<14;j++)g.box(j*2.52-2,63.26,6.11,2.18,2.1,.14,ink);
  g.finish();
  const rotor=helicopter(base,views),probe=range(base,views,owned);
  const hall=node(base,'Пост ПВО',-27,55.59,4),p=kit(hall,'Планшетная');
  const cover=node(base,'Лента остекления'),skin=kit(cover,'Стекло');
  for(let i=0;i<3;i++)skin.box(-6,53.51+i*3,7.71,135,2.1,.12,ink);
  skin.finish();
  for(let j=0;j<9;j++){
    const x=(j-4)*2;
    p.box(x,.46,-1.7,1.86,.89,1.12,iron);
    p.box(x,.92,-1.7,1.94,.09,1.14,rust);
    if(j!==4){
      p.box(x,1.23,-1.91,1.08,.61,.58,sea);
      for(const d of [-1,1])p.pipe([x+d*.23,1.27,-1.8],[x+d*.23,1.27,-1.54],.161,sand);
    }
    p.box(x,2.67,-1.72,1.6,.062,.28,sand);
  }
  p.box(0,1.42,-1.87,1.61,1.09,.51,ink);
  for(const d of [-1,1])for(let i=0;i<3;i++)p.pipe([d*.68,1.15+.245*i,-1.61],[d*.68,1.15+.245*i,-1.44],.072,i===0?red:gold);
  p.box(0,.874,-1.328,1.66,.193,.49,rust);
  const controls=scene.getEngine() instanceof B.NullEngine?null:instruments(hall);
  const keys=[];
  const face=controls?.plate('Пульт RDF',0,.874,-1.075,1.61,.178,keys);
  if(controls)owned.push(controls);
  const dial=node(hall,'Гониометр',.69,1.41,-1.427),metal=kit(dial,'Лимб');
  metal.pipe([0,0,0],[0,0,.068],.088,ink);
  metal.bar([0,0,.069],[0,.078,.069],.008,sand);
  metal.finish();
  p.finish();
  const screen=B.MeshBuilder.CreatePlane('Отметка дальности',{width:1.16,height:.79},scene);
  screen.parent=hall;screen.rotation.y=Math.PI;screen.position.set(0,1.42,-1.59);
  const m=shine(screen,'Послесвечение',0,0,0,owned);
  const tex=m.emissiveTexture=new B.DynamicTexture('Развёртка',{width:512,height:352},scene,false);
  owned.push(tex);
  const ctx=tex.getContext();ctx.setTransform(-1,0,0,1,512,0);let last;
  function trace(s,t){
    const code=[Math.floor(t*10),s.dial,s.sense,s.rdf,s.tracked,s.active,s.live].join('/');
    if(code===last)return;
    const hand=s.rdf&&s.active&&!s.result&&!s.tracked;
    dial.rotation.z=-s.dial*Math.PI/180;
    if(s.night){
      keys.splice(0,keys.length,'chlDesk','earDesk','filterRoom','vectorDesk');
      face?.(['CHL','СЛУХ','ФИЛЬТР','НАВЕДЕНИЕ']);
    }else if(hand){
      keys.splice(0,keys.length,'sense','ccw','cw','plot');
      face?.([s.sense?'ДАЛЬНОСТЬ':'ПЕЛЕНГ','− 5°',s.dial+'°  + 5°','ПЕРЕДАТЬ']);
    }else if(!s.active){
      keys.splice(0,keys.length,'practice','low','chainHome');
      face?.(['УЧЕБНЫЙ НАЛЁТ','НИЗКИЙ РЕЙД','К МАЧТАМ']);
    }else{
      keys.splice(0,keys.length,s.tracked?'hqBoard':'plot','phone','alarm','scramble');
      face?.([s.tracked?'К ПЛАНШЕТУ':'ЗАСЕЧКА','ВНОС','ТРЕВОГА','ПЕРЕХВАТ']);
    }
    last=code;
    ctx.fillStyle='#061d1c';ctx.fillRect(0,0,512,352);
    ctx.strokeStyle='#1f5643';ctx.lineWidth=1;
    for(let i=0;i<13;i++){
      ctx.beginPath();ctx.moveTo(i*40+16,16);ctx.lineTo(i*40+16,316);ctx.stroke();
      if(i<8){ctx.beginPath();ctx.moveTo(16,i*40+36);ctx.lineTo(496,i*40+36);ctx.stroke()}
    }
    if(s.live){
      ctx.font='18px monospace';ctx.fillStyle='#b8f29d';
      for(let j=0;j<6;j++)ctx.fillText(String(j*500),17+j*90,304);
      ctx.font='17px monospace';
      ctx.fillText(hand&&s.sense?'ПЕЛЕНГ   '+s.dial+'°':'ДАЛЬНОСТЬ  ·  М',60,39);
      if(hand)ctx.fillText(!s.echo?'ПОИСК':!s.sense?'ЗАМЕТЬТЕ ВТОРОЙ ПИК':s.balanced?'МИНИМУМ · ПЕРЕДАЙТЕ':'ИЩИТЕ МИНИМУМ',232,39);
      ctx.strokeStyle='#96ffb7';ctx.lineWidth=3;ctx.beginPath();
      for(let j=0;j<473;j++){
        const d=(j-9)*5.55;
        const echo=s.echo?180*s.amplitude*Math.exp(-(((d-s.distance)/29)**2)):0;
        const y=269-Math.sin(j*.73+t*38)*(4+17*s.storm)-214*Math.exp(-(((j-8)/4)**2))-echo;
        ctx.lineTo(j+16,y);
      }
      ctx.stroke();
    }
    tex.update();
  }
  const op=buildGroundCrew(hall,'Оператор ВНОС',0,'dispatch',{character:'alice'});
  op.root.position.set(1.7,0,-.71);op.root.rotation.y=Math.PI;
  views.skyhook=[base,[-6,40,0],[107,83,151]];
  views.radar=[hall,[0,1.29,-1.6],[0,1.43,.17]];
  views.plotRoom=[hall,[1,1.3,-1.4],[-2.8,1.33,1.43]];
  const update=(s,t,id)=>{
    rotor(s.scout,id);probe(s.probe,t,id);
    const inside=id==='radar'||id==='plotRoom';
    cover.setEnabled(!inside);op.root.setEnabled(inside);
    if(inside){trace(s,t);poseGroundCrew(op,t,0,false,{attention:1,beat:t%6})}
  };
  update.tap=controls?.tap;
  return update;
}
