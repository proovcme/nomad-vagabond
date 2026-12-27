import {kit,node,sign,engine,rail,iron,sand,sea,ink,red,gold,rust} from '../park/eastKit.js';
import {Siding,trackZ,blade,clearance,spacing} from './dispatch.js';
import {semaphore} from './line.js';
import {instruments,axleSet} from './stock.js';

export function rolling(parent,engineCar,n){
  const root=node(parent,engineCar?(n==='goods'?'NORD · 48':'Moyse · 24 TDE'):'Почтовый вагон '+n),k=kit(root,'Рама и буфера');
  const wheels=axleSet(root,[-1.88,1.88],.51);
  k.box(0,.84,0,6.52,.46,2.52,ink);
  for(const d of [-1,1]){
    k.box(0,1.06,d*1.35,6.63,.18,.21,iron);
    k.box(d*3.23,.86,0,.24,.41,2.81,red);
    for(const z of [-.88,.88]){
      k.pipe([3.28*d,.91,z],[3.72*d,.91,z],.085,iron);
      k.pipe([3.72*d,.91,z],[3.79*d,.91,z],.183,ink);
    }
    k.pipe([d*3.22,.84,0],[d*3.61,.84,0],.066,iron);
    k.hoop(d*3.57,.79,0,.28,.053,gold,'z');
    for(const x of [-1.88,1.88])k.box(x,.57,1.269*d,.51,.31,.16,iron);
  }
  k.finish();
  const link=node(root,'Стяжка',-3.8,.78,0),b=kit(link,'Винтовая сцепка');
  b.pipe([-.31,0,0],[.31,0,0],.05,rust);b.hoop(0,0,0,.26,.038,gold);
  b.pipe([0,.17,0],[0,-.17,0],.027,sand);b.finish();
  const cover=node(root,'Съёмный капот'),f=kit(root,'Ходовая часть'),shell=kit(cover,'Обшивка');
  let read;
  if(engineCar){
    const motif='#276157';
    for(const d of [-1,1]){
      shell.box(d*2,1.73,0,1.98,1.26,1.88,motif);
      shell.rounded(d*2,2.38,0,2.19,.166,2,sea);
      shell.box(3*d,1.81,0,.1,.91,1.54,ink);
      for(let j=0;j<10;j++)shell.box(3.07*d,1.39+j*.086,0,.038,.033,1.47,iron);
      for(const z of [-1,1]){
        for(let i=0;i<8;i++)shell.box(d*(1.351+.17*i),1.81,z*.96,.059,.67,.057,ink);
        f.pipe([d*3.09,1.15,z*1.12],[d*3.09,1.91,z*1.12],.027,sand);
        f.pipe([d*3.07,1.75,z*1.13],[d*3.26,1.75,z*1.13],.121,gold);
        f.box(d,2.57,z*1.196,.098,2.96,.102,motif);
        f.pipe([d*.71,1.01,z*1.33],[d*.71,2.66,z*1.33],.023,gold);
        f.pipe([3.11*d,1.91,1.124*z],[1.13*d,1.91,1.124*z],.029,sand);
      }
      f.box(d,1.86,0,.12,1.45,2.4,motif);
      f.box(d,3.33,0,.079,1.41,.104,iron);
      f.box(d,3.87,0,.13,.31,2.37,sand);
      const side=d>0?shell:f;
      side.box(0,1.98,1.19*d,1.96,1.74,.083,motif);
      side.box(0,2.77,1.254*d,1.93,.11,.06,gold);
      side.box(0,3.86,1.19*d,2,.36,.119,sand);
      for(let j=0;j<3;j++)f.box(0,.39+j*.29,d*1.422,.79,.087,.32,iron);
      const motor=node(root,'Дизель',2*d,1.28,0);motor.scaling.setAll(.59);
      const block=kit(motor,'Генератор и мотор');engine(block,0,0,0,2.88);block.finish();
    }
    shell.box(0,4.08,0,2.62,.171,2.81,ink);
    shell.box(0,4.22,0,1.84,.182,2.62,sea);
    f.pipe([-1.66,2.31,-.57],[-1.66,4.43,-.57],.101,ink);
    sign(cover,n==='goods'?'NORD  48':'M O Y S E',0,2.16,1.27,1.27,.43);
    read=instruments(root,.62,1.56,0);
    if(n==='goods'||n==='yard'){
      const east=read,west=instruments(root,-.62,1.56,0,-1);
      read=(v,stop,left,mode)=>{east(v,stop,left,mode);west(v,stop,left,mode)};
    }
  }else{
    f.box(0,1.19,0,6.46,.21,2.71,rust);
    for(const d of [-1,1]){
      for(let j=0;j<6;j++)f.box(0,1.35+j*.171,d*1.29,6.31,.154,.087,n?sea:rust);
      for(let j=0;j<6;j++)f.box(j*1.21-3,1.81,d*1.37,.078,1.18,.081,ink);
      f.box(d*3.1,1.79,0,.13,1.16,2.61,sea);
    }
    for(let i=0;i<4;i++)for(const z of [-.61,.61]){
      const x=-2.06+1.39*i;
      shell.rounded(x,1.99,z,1.37,1.36,1.06,n?'#a37941':'#d7b986');
      shell.box(x,2.22,z,.112,.96,1.104,ink);
      shell.box(x,2.68,z,.131,.056,1.08,ink);
    }
    sign(root,'POSTES   /   0'+(n+1),0,1.81,1.435,1.77,.44);
  }
  f.finish();shell.finish();
  return {root,cover,link,read,place(x,branch){
    root.position.set(x,0,trackZ(x,branch));
    root.rotation.y=-Math.atan2(trackZ(x+2,branch)-trackZ(x-2,branch),4);
    wheels(x);
  }};
}

export function buildYard(station){
  const root=node(station.root,'Двор · '+station.name,64,0,49.4),r=new Siding();
  r.onMail=n=>station.mail+=n;
  const f=kit(root,'Почтовый пакгауз и тупики');
  f.box(42,-.87,3.11,89,1.15,19,'#917057');
  f.box(37,-.81,-7.3,4,1.25,4,iron);
  for(const z of [-5,11]){
    f.box(42,-3.76,z,88,.43,.47,ink);
    for(let i=0;i<11;i++){
      f.bar([i*8,-1,z],[i*8+4,-3.76,z],.165,iron);
      f.bar([i*8+4,-3.76,z],[i*8+8,-1,z],.165,iron);
    }
    rail(f,42,-.27,z,88);
  }
  for(const branch of [0,1]){
    for(let x=branch?blade:0;x<84;x++){
      const z=trackZ(x,branch),z1=trackZ(x+1,branch);
      if(!branch||z>3)f.box(x,-.216,z,.21,.168,3.45,rust);
      else if(z>.11)f.box(x,-.22,z+1.69,.2,.17,z,iron);
      for(const side of [-1,1])if(!branch||x>blade+4)
        f.bar([x,-.058,z+side],[x+1,-.058,z1+side],.062,iron);
    }
    const z=trackZ(82,branch);
    f.box(82.31,.83,z,.39,.39,3.16,red);
    for(const side of [-1,1])f.bar([81,.04,z+side],[82.4,.91,z+side],.119,ink);
    const front=branch?9.66:-3.1;
    f.box(72,.42,front,21,1.31,2.58,iron);
    f.box(72,4.33,front,21,.21,2.97,sea);
    for(let j=0;j<5;j++)f.box(62+j*5,2.49,front+(branch?1:-1),.177,3.54,.18,red);
    sign(root,branch?'II     /     POSTES':'I     /     DÉPÔT',71.5,3.68,front+(branch?-1.42:1.41),5,.79);
  }
  f.box(blade-1,-.116,0,.21,.03,3.91,sand);
  f.box(37,1.38,-3.81,6.7,3.14,3.1,rust);f.box(37,3.88,-3.81,6.79,1.88,3.17,sea);
  f.box(37,4.11,-2.16,5.98,1.06,.16,ink);
  for(let i=0;i<8;i++)f.box(34.1+i*.84,4.09,-2.06,.084,1.26,.072,sand);
  f.box(37,5.03,-3.81,7.44,.36,3.91,ink);f.finish();
  const blades=node(root,'Остряки',blade+5,0,0),ironwork=kit(blades,'Переводная тяга');
  for(const z of [-1,1])ironwork.bar([0,.038,z+trackZ(blade+5,1)],[-5,.038,z],.043,gold);
  ironwork.box(-4,.042,0,.102,.056,3.8,red);ironwork.finish();
  const lever=node(root,'Стрелочный рычаг',blade,.19,2),handle=kit(lever,'Противовес');
  handle.pipe([0,0,0],[0,1.22,0],.048,iron);
  handle.pipe([0,.91,-.139],[0,.91,.139],.221,red);handle.finish();
  const signal=semaphore(root,blade-1,-.18,3.06);
  const loco=rolling(root,true),wagons=r.cars.map((c,i)=>{
    const model=rolling(root,false,i),pile=node(model.root,'Подача к сборному'),load=kit(pile,'Партия');
    if(station.name==='Барфлёр'){
      for(let j=0;j<4;j++)load.box(0,2.81+j*.128,0,5.87,.121,1.65,j%2?sand:rust);
      for(const x of [-2,0,2])load.box(x,3.01,0,.1,.54,1.67,ink);
    }else{
      load.box(0,2.84,0,5.71,.26,1.85,rust);
      for(let j=0;j<11;j++)load.oval(j*.453-2.27,3,.32*Math.sin(j),.98,.61,1.1,'#67433c');
    }
    load.finish();return {c,model,pile};
  });
  loco.link.setEnabled(false);
  const hook=node(root,'Буфера');
  return {r,root,hook,loco:loco.root,update(id,h){
    const open=!r.stop&&(!r.locked||r.dir<0);
    signal(open,h);blades.rotation.y=r.branch?0:-.119;
    lever.rotation.z=r.branch?.74:-.74;
    loco.place(r.x,r.branch);loco.cover.setEnabled(id!=='moysecut');
    loco.read(r.v/4,r.count/2,r.x/82,r.mode);
    const joint=r.nose+(r.count&&!r.contact?-1:1)*spacing/2;
    hook.position.set(joint,0,trackZ(joint,r.branch));
    hook.rotation.y=-Math.atan2(trackZ(joint+2,r.branch)-trackZ(joint-2,r.branch),4);
    for(const {model,c,pile} of wagons){
      pile.setEnabled(!!c.lot);
      model.link.setEnabled(c.coupled);model.cover.setEnabled(c.full);model.place(c.x,c.branch);
    }
  }};
}
