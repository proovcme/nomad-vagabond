import {buildGeneratedIsland} from '../islandGenerator.js';
import {makeSolid} from '../collisions.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {node,kit,consoleDesk,rail,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {WindSet} from '../watch/energy.js';
import {halos} from './night.js';
import {shine} from '../under/town.js';

export const highViews=['honnef','rockbase','highdesk','ringcut','highlift'];
const tau=Math.PI*2;
const names=['Верхнее','Западное','Восточное'];

// Air-gap demonstration. The pole and armature rims run in opposite
// directions. The pilot pickups share a limited cable to the rail bus.
function wheel(top,i,x,y){
  const root=node(top,names[i]+' колесо',x,y,23);
  const set=new WindSet('Хоннеф · '+names[i], 'rail', 24,root,0,true);
  set.high=true;set.maxRPM=7.5;
  const rings=[],covers=[],insides=[];
  for(const s of [-1,1]){
    const rotor=node(root,'Ротор',0,0,s*2.7),f=kit(rotor,'Кольцевой генератор');
    const radius=s>0?60:57;
    f.pipe([0,0,-1.34],[0,0,1.34],5,sea);
    const c=kit(rotor,'Кожух кольца'),core=kit(rotor,'Обмотка и полюсные башмаки');
    c.hoop(0,0,0,radius*2,1.43,s>0?rust:ink,'z');
    core.hoop(0,0,0,radius*2,.68,iron,'z');
    f.hoop(0,0,0,radius*2-3,.42,s>0?gold:sand,'z');
    for(let j=0;j<24;j++){
      const a=j*tau/24;
      const p=(r,t=0,z=0)=>[r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a),z];
      f.bar(p(4),p(radius),.42,iron);
      f.bar(p(10),p(radius-1,-7),.26,sea);
      if(j%4===0){
        for(let l=-3;l<=3;l++){
          f.bar(p(11,l*.46,-s*l*.2),p(57,l*.71+2,-s*l*.24),.83,s>0?sand:'#75a6aa');
          f.bar(p(57,l*.71+2,-s*l*.24),p(74,l*.48+4,-s*l*.12),.76,s>0?sand:'#75a6aa');
          f.bar(p(74,l*.48+4,-s*l*.12),p(80,l*.39+4,-s*l*.08),.61,red);
        }
      }
      for(let j=-2;j<=2;j++){
        core.bar(p(radius-.68,j*.46,.46),p(radius+.68,j*.46,.46),.32,j===0?gold:'#d66d35');
        core.bar(p(radius+.58,j*.46,.49),p(radius+.58,j*.46,-.45),.28,rust);
      }
      f.pipe(p(radius,0,0),p(radius,0,-s*1.85),1.01,gold);
    }
    f.finish();rings.push(rotor);covers.push(c.finish());insides.push(core.finish());
  }
  return {root,set,animate(dt,cut){
    for(let i=0;i<2;i++){covers[i].setEnabled(!cut);insides[i].setEnabled(cut)}
    rings[0].rotation.z-=dt*set.rpm*Math.PI/30;
    rings[1].rotation.z+=dt*set.rpm*Math.PI/30;
  }};
}

export function honnef(line,x,owned){
  const root=node(line,'Высотная ВЭС Хоннефа',x,0,213),f=kit(root,'Стальная башня · 270 м');
  // A moored granite skerry moves with the bridge. The four grout pads
  // penetrate the sampled surface under all four corners of each footing.
  const rock=buildGeneratedIsland(root.getScene(),{parent:root,style:'industrial',seed:'Honnef',
    topY:-6,radiusX:63,radiusZ:58,depth:67,fractured:true,granite:true,coast:'shingle'});
  owned.push(rock);makeSolid(rock.terrain);makeSolid(rock.rock);
  const foundation=kit(root,'Скальные анкеры');
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=24*a,z=24*b;
    const floor=Math.min(...[-5,5].flatMap(dx=>[-5,5].map(dz=>rock.getHeight(x+dx,z+dz))))-2;
    foundation.box(x,(floor-2)/2,z,10.5,-2-floor,10.5,'#988467');
    foundation.box(x,-1.7,z,9.3,.7,9.3,ink);
    for(const i of [-3,3])for(const j of [-3,3])foundation.pipe([x+i,-2.1,z+j],[x+i,-.7,z+j],.28,gold);
    foundation.bar([x,-2,z],[x,0,-z],1.3,iron);
    foundation.bar([x,-2,z],[-x,0,z],1.3,iron);
    foundation.bar([x,-3,z],[0,-2,0],2.2,red);
  }
  for(const z of [-35,-43,-51])for(const s of [-1,1]){
    if(!rock.contains(s*1.72,z,.045))continue;
    const floor=rock.getHeight(s*1.72,z)-1;
    foundation.pipe([s*1.72,floor,z],[s*1.72,-.54,z],.41,iron);
    foundation.bar([s*1.72,floor+1,z],[-s*1.72,-.54,z],.23,rust);
  }
  for(const s of [-1,1])for(const d of [-1,1]){
    for(const t of [-1,1]){
      const x=28*s+5*t;
      foundation.bar([x,-3,27*d],[28*s,-15,54*d],1.53,sea);
      foundation.bar([x,-11,32*d],[28*s,-15,54*d],1.14,iron);
      foundation.bar([x,-3,27*d],[x,-11,32*d],.8,rust);
    }
    for(let i=0;i<5;i++){
      const z=27+i*5.4;
      foundation.bar([28*s,-3-i*2.4,z*d],[28*s,-11-(i+1)*.8,(z+5.4)*d],.78,rust);
    }
  }
  const steel=foundation.finish();makeSolid(steel);
  const props=node(root,'Выравнивающие винты');
  const blade=new BABYLON.StandardMaterial('Воронёная сталь',root.getScene());
  const mount=new BABYLON.StandardMaterial('Клёпаный кожух',root.getScene());
  blade.diffuseColor.set(.19,.32,.38);mount.diffuseColor.set(.37,.19,.12);
  owned.push(blade,mount);
  installLiftPropellers(props,[-28,28].map(x=>({x,y:-16,offset:65,radius:14,anchorY:-7,anchorZ:29})),
    {blade,mount},{cowled:true});
  const top=node(root,'Поворотная рама'),arm=kit(top,'Выносные фермы');
  const p=(j,a,b)=>[a*(24-18*j/18),j*15,b*(24-18*j/18)];
  for(const a of [-1,1])for(const b of [-1,1]){
    f.pipe([24*a,-9,24*b],[24*a,.4,24*b],4.6,iron);
    for(let j=0;j<18;j++){
      const col=j%6===5?red:sea;
      f.bar(p(j,a,b),p(j+1,a,b),1.57,col);
      f.bar(p(j,a,b),p(j,-a,b),.62,iron);
      f.bar(p(j,a,b),p(j+1,-a,b),.62,col);
      f.bar(p(j,a,b),p(j+1,a,-b),.62,col);
      if(a===1)f.bar(p(j,a,b),p(j,a,-b),.64,ink);
    }
  }
  for(const y of [0,60,120,180,240,270]){
    const d=57-y*.13;
    f.box(0,y-.62,0,d,1.2,d,iron);f.box(0,y-.14,0,d+.31,.27,d+.31,gold);
  }

  for(const z of [-1,1]){
    f.box(z*1.74,120,-32,.29,240,.29,red);
    for(let j=0;j<16;j++)f.bar([z*1.74,j*15,-32],p(j,z,-1),.23,iron);
  }
  // Passenger gangway and the three outgoing conductors to the viaduct.
  f.box(0,-.37,-121,4.2,.72,184,sea);
  for(const s of [-1,1]){
    f.box(1.94*s,1,-121,.09,.1,184,gold);
    f.box(1.94*s,-4,-121,.4,.4,184,rust);
    for(let j=0;j<46;j++){
      const z=-213+j*4;
      f.box(s*1.94,.5,z,.1,1,.1,ink);
      f.bar([1.94*s,j%2?-4:0,z],[1.94*s,j%2?0:-4,z+4],.26,iron);
    }
  }
  for(const dx of [-1,0,1])f.bar([dx,-1.64,-213],[dx,-1.64,-24],.13,gold);
  for(const s of [-1,1]){
    const corner=(j,a,b)=>[j*s*11,126+a*(8-j*.73),b*(9-j*.86)];
    for(const a of [-1,1])for(const b of [-1,1]){
      arm.bar(corner(0,a,b),corner(8,a,b),1.9,ink);
      for(let j=0;j<8;j++){
        arm.bar(corner(j,a,b),corner(j+1,-a,b),.81,red);
        arm.bar(corner(j,a,b),corner(j+1,a,-b),.47,iron);
      }
    }
    for(const y of [120,132])arm.bar([s*88,y,0],[0,y+77,0],.85,sea);
    arm.bar([s*88,126,0],[0,43,0],1.38,iron);
    arm.bar([s*6,263,0],[0,254,-92],1.07,iron);
  }
  arm.bar([0,232,0],[0,254,-92],.88,sea);
  for(let j=0;j<7;j++)arm.box(0,254,-78-2*j,.66,26-j,2.1,j===3?sand:red);
  const wheels=[[0,270],[-88,126],[88,126]].map(([x,y],i)=>{
    arm.pipe([x,y,0],[x,y,29],3.23,ink);arm.pipe([x,y,26],[x,y,31],3.81,red);
    return wheel(top,i,x,y);
  });
  const cabin=node(root,'Дежурный инженер',0,240,-12),desk=kit(cabin,'Пульт');
  const cover=node(cabin,'Обшивка поста'),walls=kit(cover,'Крыша и простенки');
  desk.box(0,-.11,0,10,.22,8,ink);walls.box(0,3.8,0,10.6,.33,8.6,sea);
  for(const s of [-1,1]){
    walls.box(0,.45,s*3.86,10,.9,.22,red);
    walls.box(s*4.86,.46,0,.24,.92,8,red);
    for(let j=-2;j<=2;j++)walls.box(j*2.42,2.2,s*3.87,.13,3,.13,iron);
    rail(desk,0,0,s*3.58,9);
  }
  const gauges=consoleDesk(desk,0,0,-2.61,['ВЕТЕР','КОЛЬЦО','В СЕТЬ'],['×3 м/с','об/мин','×6 кВт']);
  const lift=node(root,'Подъёмная клеть',0,0,-32),cage=kit(lift,'Решётчатая кабина');
  for(const s of [-1,1]){
    cage.box(0,s>0?3.2:-.1,0,3.39,.19,3.47,sea);
    rail(cage,0,0,s*1.54,3.21);
    for(const b of [-1,1])cage.box(s*1.57,1.59,1.57*b,.118,3.17,.118,red);
  }
  for(const y of [0,240])f.box(0,y-.15,-21,3.96,.28,19,iron);
  f.finish();arm.finish();walls.finish();desk.finish();cage.finish();
  const lights=[];
  const lamp=kit(root,'Посадочные огни');
  for(const y of [60,120,180,240,270])for(const s of [-1,1])for(const a of [-1,1]){
    const r=(57-y*.13)/2;
    lights.push([a*r,y+1,s*r,14,1,.26,.045]);
    lamp.oval(a*r,y+.48,s*r,1.88,1.43,1.88,sand);
  }
  const lamps=lamp.finish();shine(lamps,'Заградительные огни',5,.29,.036,owned);
  halos(lamps,lights,owned);
  const beacons=halos(top,wheels.flatMap(w=>{
    const p=w.root.position;
    return [[p.x,p.y,31.1,14,1,.26,.045],[p.x,p.y,32,5]];
  }),owned);
  const deck=halos(root,Array.from({length:11},(_,i)=>[1.94,1.18,-209+i*17,4.71]),owned);
  let picked=0,dest=0;
  const sets=wheels.map(w=>w.set);
  return {root,sets,cameras(camera){
    camera('honnef',top,[0,172,0],[226,201,584]);
    camera('rockbase',root,[0,-17,0],[111,20,-133]);
    camera('highdesk',cabin,[0,1.24,-4.8],[.16,1.68,-.91]);
    camera('ringcut',wheels[picked].root,[59,0,0],[79,7,17]);
    camera('highlift',lift,[0,2.1,-15],[0,1.69,.67]);
  },command(key){
    if(key==='wheel')picked=(picked+1)%3;
    if(key==='park')sets[picked].brake=!sets[picked].brake;
    if(key==='elevate')dest=dest?0:240;
  },display(b,v,grid){
    const w=sets[picked],bus=grid.byId.rail;
    const state=bus.crownOpen?'Выключатель разомкнут':w.storm?'Защита':w.brake?'Тормоз':bus.brake?'ВЭС отключена':w.kw?'Работа':'Штиль';
    return ['Хоннеф · мачта 270 м',state+' · '+names[picked]+' · '+w.speed.toFixed(1)+' м/с · '+w.rpm.toFixed(1)+' об/мин',
      'Съём '+w.kw.toFixed(1)+' кВт · в сеть '+bus.crown+' / 48 кВт · клеть '+Math.round(lift.position.y)+' м'+(!grid.power('rail','city','honnef')?' · нет тока':''),
      b('gridtie',bus.crownOpen?'Включить в сеть':'Отключить от сети')+b('wheel','Сменить колесо')+b('park',w.brake?'Отпустить':'Тормоз')+b('elevate',dest?'Вниз':'Подъём')+
      v('trimDesk','Устойчивость')+v('rockbase','Основание')+v('highlift','В клеть')+v('highdesk','За пульт')+v('ringcut','Разрез')+v('honnef','Башня')+v('windfleet','Ветряки')+v('electric','Электричка')];
  },update(h,id,grid){
    if(!grid)return;
    const bus=grid.byId.rail;
    const yaw=sets[0].yaw-line.rotation.y;
    top.rotation.y+=Math.atan2(Math.sin(yaw-top.rotation.y),Math.cos(yaw-top.rotation.y))*Math.min(1,h*.14);
    for(const w of wheels)w.animate(h,id==='ringcut'&&w===wheels[picked]);
    const delta=dest-lift.position.y;
    bus.lift=Math.abs(delta)>.001;
    if(grid.power('rail','city','honnef'))lift.position.y+=Math.sign(delta)*Math.min(Math.abs(delta),h*4);
    cover.setEnabled(id!=='highdesk');
    const lit=grid.night&&grid.power('rail','city','honnef')&&!bus.masked;
    lamps.setEnabled(lit);beacons.setEnabled(lit);
    deck.setEnabled(bus.lit.street>0&&grid.power('rail','city','honnef'));
    if(id==='highdesk')gauges(sets[picked].speed/30,sets[picked].rpm/10,bus.crown/60);
  }};
}
