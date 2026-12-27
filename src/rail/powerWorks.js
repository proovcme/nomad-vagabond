import {node,kit,sign,consoleDesk,ink,iron,red,sea,sand,gold,rust} from '../park/eastKit.js';
import {WindSet} from '../watch/energy.js';

// Interwar downwind carriage on a circular track, adapted to a sky berth.
export function windStation(parent,x,id,name){
  const root=node(parent,name,x,0,32),f=kit(root,'Кольцевой путь и опоры');
  const crane=node(root,'Поворотная ферма'),r=kit(crane,'Раскосы');
  f.oval(0,-4,0,55,7,55,'#735142');
  f.pipe([0,-1.71,0],[0,-.07,0],25.92,iron);
  f.hoop(0,.07,0,50,.19,gold,'y');
  for(let i=0;i<40;i++){
    const a=2*Math.PI*i/40,v=Math.cos(a),u=Math.sin(a);
    f.bar([v*23,-.025,u*23],[v*26,-.025,u*26],.14,rust);
  }
  for(const s of [-1,1])for(const d of [-1,1]){
    const p=(j,side=d)=>[s*(3-j*.17),j*2.7,side*(3-j*.17)];
    f.bar(p(0),p(13),.18,ink);
    for(let j=0;j<13;j++){
      f.bar(p(j),p(j,-d),.065,iron);
      f.bar(p(j),p(j+1,-d),.076,sea);
      const q=p(j+1);f.bar(p(j),[-q[0],q[1],q[2]],.075,red);
    }
  }
  for(const s of [-1,1]){
    f.bar([s*2,.4,0],[s*3,2,0],.17,gold);
    r.bar([.82*s,34.4,0],[1.2*s,1.21,-25],.186,sea);
    r.bar([.82*s,30.2,0],[1.2*s,1.21,-25],.129,red);
    for(let i=0;i<9;i++){
      const a=i/9,b=(i+1)/9;
      r.bar([s,34.4-33.19*a,-25*a],[s,30.2-28.99*b,-25*b],.079,iron);
    }
    r.pipe([1.5*s,.65,-25.23],[1.5*s,.65,-24.76],.47,ink);
    r.bar([s*.72,33.2,-.89],[-s,1.34,-25],.094,iron);
  }
  r.box(0,1.19,-25,4.88,.7,1.77,red);
  r.rounded(0,2.19,-25,3.31,1.34,1.45,sand);
  r.box(0,35.81,0,2.35,2.64,6.42,sea);
  r.pipe([0,36,-4.76],[0,36,4],1.27,iron);
  r.box(0,36.73,0,2.67,.24,7.12,gold);
  r.pipe([0,36,3.6],[0,36,5.1],.54,rust);
  const rotor=node(crane,'Три лопасти',0,36,4.65),b=kit(rotor,'Ветроколесо');
  b.oval(0,0,0,2.9,2.9,3.11,red);
  for(let j=0;j<3;j++){
    const p=(l,w,t)=>[l*Math.cos(j*2.0944)-w*Math.sin(j*2.0944),l*Math.sin(j*2.0944)+w*Math.cos(j*2.0944),t];
    b.pipe(p(.83,0,0),p(2.42,0,0),.31,iron);
    for(const [a,c,width,col] of [[2.3,6,.72,sand],[6,11,.58,sand],[11,12,.51,red],[12,14,.49,sand],[14,15,.43,red]]){
      for(let i=-2;i<=2;i++)b.bar(p(a,width*i*.42,.096*i),p(c,width*i*.41,.073*i),width*.242,col);
    }
  }
  f.finish();r.finish();b.finish();
  const machine=new WindSet(name,id,100,root,36,true);
  machine.rotor=rotor;
  machine.animate=(h,wind)=>{
    const yaw=Math.atan2(-wind.x,-wind.z)-parent.rotation.y;
    crane.rotation.y+=Math.atan2(Math.sin(yaw-crane.rotation.y),Math.cos(yaw-crane.rotation.y))*Math.min(1,h*.65);
    rotor.rotation.z+=machine.rpm*h*Math.PI/30;
  };
  return machine;
}

export function convertingHouse(parent,x,station,label){
  const root=node(parent,'Тяговая · '+label,x,0,11);
  const cover=node(root,'Стена и кровля'),k=kit(root,'Машинный зал'),outer=kit(cover,'Пилястры и кровля');
  k.box(0,-.48,0,19,.97,10,iron);
  k.box(0,2.45,-4.45,17.4,4.9,.26,rust);
  for(const s of [-1,1]){
    k.box(s*8.46,2.4,0,.28,4.8,8.85,'#bd8653');
    outer.box(s*5.25,1.34,4.39,6.69,2.69,.24,rust);
    k.box(s*6.66,.52,-1,2.53,1.04,3.35,ink);
    for(let j=-4;j<=4;j++)k.box(s*6.66+ j*.241,2,-1,.144,2.61,2.92,sea);
    for(let j=-1;j<=1;j++){
      const X=s*6.66+j*.74;
      for(let l=0;l<5;l++)k.pipe([X,3.29+l*.133,-1],[X,3.4+l*.133,-1],.188,sand);
      k.pipe([X,3.96,-1],[X,5.83,-1],.047,gold);
    }
  }
  for(let j=-4;j<=4;j++){
    outer.box(j*2,2.56,4.53,.22,5.17,.33,sand);
    outer.box(j*2,4.01,4.44,1.98,.089,.148,iron);
  }
  outer.box(0,5.07,0,18.48,.36,9.68,sea);
  outer.box(0,5.46,0,13,.64,1.71,iron);
  sign(cover,'1500 V    •    '+label,0,4.84,4.86,6.12,.88);
  k.box(0,.24,-1.2,9.81,.48,3.02,ink);
  for(const x of [-3.6,3.6]){
    k.pipe([x-1.11,1.81,-1.17],[x+1.11,1.81,-1.17],1.29,sea);
    for(let i=-3;i<=3;i++)k.hoop(x+i*.31,1.81,-1.17,2.61,.14,rust);
    k.box(x,.91,-1.17,2.31,.84,2.5,iron);
  }
  const rotor=node(root,'Маховик',0,1.81,-1.17),wheel=kit(rotor,'Вал и коллектор');
  wheel.pipe([-5,0,0],[5,0,0],.234,gold);wheel.hoop(0,0,0,2.77,.32,red);
  for(let j=0;j<10;j++)wheel.bar([0,0,0],[0,1.31*Math.sin(j*.6283),1.31*Math.cos(j*.6283)],.084,red);
  for(let i=0;i<9;i++)wheel.pipe([1.1+i*.141,0,0],[1.23+i*.141,0,0],.71,i%2?rust:gold);
  const rack=node(root,'Стол преобразователя',0,.01,1.65),f=kit(rack,'Вольтметр и амперметр');
  const gauge=consoleDesk(f,0,0,0,['СЕТЬ','ТОК','ЗАПАС'],['×200 В','×10 А','×10 %']);
  f.finish();k.finish();outer.finish();wheel.finish();
  return {root,rack,update(h,open){
    cover.setEnabled(!open);rotor.rotation.x+=h*7.9*Math.sqrt(station.energy/station.capacity);
    if(open)gauge(station.volts/2000,station.amps/100,station.energy/station.capacity);
  }};
}
