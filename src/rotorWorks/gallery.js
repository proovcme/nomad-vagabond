import {kit,node,sign,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';
import {handwheel,lineDrawing} from './instruments.js';
import {stair} from './layout.js';

export function inspectionBridge(root){
  const f=kit(root,'Мостик ОТК'),{height:h,x,start,end,count}=stair;
  const dz=(end-start)/count,dy=h/count;
  for(let i=0;i<count;i++){
    const z=start+dz*(i+.5),y=(i+1)*dy;
    f.box(x,y-.05,z,2.4,.1,-dz+.02,iron);
    f.box(x,y-.026,z-dz*.43,2.4,.063,.05,gold);
    for(const a of [-1,0,1])f.box(x,y+.008,z+a*.069,2.12,.016,.018,ink);
  }
  for(const d of [-1,1]){
    const u=x+d*1.16;
    f.bar([u,-.09,start],[u,h-.09,end],.127,ink);
    for(const y of [.53,1.08])f.pipe([u,y,start],[u,y+h,end],.047,sand);
    for(let i=0;i<=count;i+=4){
      f.box(u,i*dy+.52,start+dz*i,.12,1.25,.12,red);
      f.box(u,i*dy+.08,start+dz*i,.18,.25,.23,ink);
    }
    const edge=d>0?u:3.34;
    for(const y of [.55,1.1])f.pipe([edge,h+y,-19.2],[edge,h+y,-16],.055,sand);
  }
  f.box(18.25,h-.15,-17.6,30,.3,3.2,sea);
  for(const z of [-19.2,-16]){
    const to=z===-16?30.84:33.16;
    for(const y of [.53,1.08])f.pipe([3.34,h+y,z],[to,h+y,z],.05,sand);
    for(let u=3.34;u<=to;u+=2.28)f.box(u,h+.54,z,.098,1.12,.098,red);
    for(const y of [-.04,-.73])f.box(18.25,h+y,z,30,.13,.21,gold);
    for(let i=0;i<30;i++)f.bar([3.25+i,h-.73,z],[4.25+i,h-.04,z],.046,ink);
  }
  for(const u of [3.44,11.3,25.44,33.05]){
    f.box(u,h*.5,-18,.41,h,.47,sea);
    for(const d of [-1,1])f.bar([u,h-2.85,-18],[u+d*1.94,h-.53,-18],.15,iron);
    for(const y of [.12,.42,4.76,6.45])f.box(u,y,-18,.62,.18,.64,ink);
  }
  for(let i=0;i<36;i++)f.box(3.65+i*.83,h+.009,-17.59,.033,.016,2.99,iron);
  for(const z of [-18.9,-16.3])f.box(18.25,h+.012,z,29.24,.017,.065,gold);
  f.box(32,3.54,-3,2.74,.61,.18,sea);
  for(const u of [30.74,33.26])f.box(u,1.79,-3,.086,3.58,.086,iron);
  sign(root,'ГАЛЕРЕЯ   ОТК',32,3.54,-2.899,2.44,.47);
  sign(root,'III   •   БАЛАНСИРОВКА',18,6.78,-15.86,7.44,.68);
  f.finish();
  // A drafting board on the rear rail, clamps, gooseneck lamp and files.
  const table=node(root,'Место технолога',19,h,-19.07),desk=kit(table,'Планшет и оснастка');
  desk.box(0,1.46,0,3.72,1.7,.15,rust);
  lineDrawing(table,0,1.48,.085,3.03);
  for(const a of [-1,1]){
    desk.box(a*1.63,1.11,0,.12,2.22,.19,ink);
    for(const b of [-1,1])desk.box(a*1.42,1.48+b*.67,.11,.061,.061,.028,gold);
  }
  desk.box(0,.69,.19,3.79,.084,.44,ink);
  for(let j=0;j<4;j++)desk.pipe([-.84,.77,.1+j*.077],[.32,.77,.1+j*.077],.033,j%2?sand:gold);
  desk.finish();
}

export function fittingsByMachine(root,draw){
  const f=kit(root,'Коллекторы и фитинги'),brass='#dfae66',metal='#a4adb1';
  for(const x of [-30,-25]){
    for(const d of [-1,1]){
      const u=x+d*1.52;
      f.pipe([u,.15,-9.6],[u,5.08,-9.6],.104,rust);
      f.pipe([u,5,-9.6],[u,5,-12],.11,iron);
      for(const y of [.56,1.42,2.63,4.32])f.pipe([u,y,-9.6],[u,y+.184,-9.6],.17,brass);
      handwheel(f,u,2.1,-9.37,.32,red);
    }
    for(const y of [5.4,6.12]){
      f.hoop(x,y,-13,4.86,.24,brass,'y');
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8;
        f.pipe([x+2.42*Math.cos(a),y,-13+2.42*Math.sin(a)],[x+2*Math.cos(a),y-.6,-13+2*Math.sin(a)],.097,iron);
      }
    }
  }
  for(const x of [-19,-7]){
    handwheel(f,x,2.37,-9.63,.465,red);
    for(let j=0;j<11;j++)f.box(x,3.22+j*.14,-9.91,.73,.027,.077,j%5?metal:gold);
    for(const d of [-1,1]){
      const a=x+.37*d;
      f.pipe([a,.12,-9.54],[a,1.78,-9.54],.057,rust);
      f.box(a,.24,-9.54,.21,.23,.22,iron);
    }
  }
  for(const x of [-55,-41]){
    for(const d of [-1,1])f.box(x+d*.28,.83,-6.12,.16,1.54,.17,iron);
    f.box(x,.94,-6.1,1.18,.94,.33,sea);
    handwheel(f,x,1.12,-5.79,.43,gold);
  }
  for(const z of [-7,-13]){
    f.pipe([-55.54,1.89,z],[-40.54,1.89,z],.109,metal);
    for(let j=0;j<14;j++)f.hoop(-55+j*1.04,1.89,z,.33,.079,brass);
  }
  for(const x of [-64,-45,-27,-8,6,29]){
    // Reels, cable guides and storage lockers on the return side.
    for(let i=0;i<5;i++){
      const a=x-1.6+i*.78;
      f.box(a,1.17,8.98,.74,2.33,.64,i%2?iron:sea);
      for(let j=0;j<5;j++)f.box(a,1.69+j*.097,8.637,.49,.032,.066,ink);
      f.box(a,1.42,8.62,.31,.13,.056,sand);
      f.box(a+.21,1.12,8.58,.037,.19,.09,gold);
    }
  }
  // Two opposed carriers share a rotating spindle and fixed bearing blocks.
  const rollers=node(root,'Подающий вал',-48,1.61,-6.62),r=kit(rollers,'Звёздочки подачи');
  for(let j=0;j<10;j++){
    const x=-6.54+j*1.45;
    r.pipe([x-.135,0,0],[x+.135,0,0],.327,iron);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      r.box(x,.338*Math.cos(a),.338*Math.sin(a),.207,.083,.086,gold);
    }
  }
  r.finish();draw.push(s=>rollers.rotation.x=s.drive*1.81);
  f.finish();
}
