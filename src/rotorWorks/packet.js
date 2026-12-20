import {kit,node,sign,rail,consoleDesk,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';
import {handwheel} from './instruments.js';
import {batch} from './architecture.js';
const sides=[-1,1];
export function wheelhouse(ship,cover,actions){
  const f=kit(ship,'«Шпиндель» · обшивка и палубные устройства'),c=kit(cover,'Крыша и такелаж');
  const lamps=batch(ship,'Ходовые огни','lamp');
  for(const s of sides){
    for(const y of [-.61,-2.81])f.box(0,y,5.04*s,23.06,.134,.15,y< -1?sand:gold);
    for(let i=0;i<12;i++){
      const x=-10.89+1.98*i,z=s*5.13;
      f.hoop(x,-.97,z,.51,.074,gold,'z');
      f.pipe([x,-.97,z],[x,-.97,z+s*.015],.215,ink);
    }
    for(const x of [-10.2,9.25]){
      for(const d of [-.35,.35]){
        f.pipe([x+d,0,3.98*s],[x+d,.59,3.98*s],.15,ink);
        f.pipe([x+d,.56,3.98*s],[x+d,.63,3.98*s],.2,gold);
      }
      for(let j=0;j<4;j++)f.hoop(x,.07+j*.1,s*3.94,1.21,.084,'#c09b61','y');
    }
    for(const x of [-11,11]){
      for(const d of sides){
        f.bar([x+2.03*d,-1.34,4*s],[x,-.58,8*s],.19,iron);
        f.bar([x+1.86*d,-2.61,4.82*s],[x+2.42*d,-.73,6.42*s],.13,sea);
      }
      f.pipe([x,-1.46,8*s],[x,-.46,8*s],.38,iron);
      f.oval(x,-.46,8*s,.66,.5,.66,red);
    }
    for(const x of [-13,-9]){
      f.box(x,.45,0,.15,.9,5.6,sand);
      for(let j=-2;j<=2;j++)f.box(x,1.71,j*1.35,.13,1.85,.108,ink);
      f.box(x,2.52,0,.25,.35,5.65,sea);
      f.box(x,.94,0,.26,.09,5.73,rust);
    }
    f.box(-11,.44,s*2.7,4.16,.88,.14,sand);
    f.box(-11,.93,s*2.7,4.24,.11,.21,rust);
    f.box(-11,2.49,s*2.7,4.27,.33,.23,ink);
    for(const d of [-1.57,-.56,.56,1.57])f.box(-11+d,1.61,s*2.7,.076,1.5,.1,sea);
    for(const x of [-13.1,-8.92]){
      f.box(x,1.33,s*2.71,.19,2.66,.25,sea);
      lamps.oval(x,2.93,s*2.76,.28,.3,.28,sand);
    }
    for(let j=0;j<6;j++)f.box(11,1.84+j*.18,2*s,.96,.08,1.09,j%2?red:ink);
    f.pipe([12,3.92,s*2],[12,4.28,s*2],.54,ink);
    f.hoop(12,4.24,s*2,1.03,.095,sand,'y');
    for(let i=0;i<7;i++)f.box(12,3.43-i*.35,s*2+.48,.53,.058,.24,iron);
  }
  c.box(-11,2.69,0,4.66,.18,6.16,sea);
  c.box(-11,2.82,0,4.71,.088,6.23,sand);
  c.pipe([-11,2.92,-1.75],[-11,8.61,-1.75],.096,iron);
  for(const y of [5.4,6.7])c.box(-11,y,-1.75,4.12,.117,.18,ink);
  for(const s of sides){
    c.pipe([-13.03,5.42,-1.75],[-11,8.49,-1.75],.026,ink);
    c.pipe([-11,7.88,-1.75],[-11+2*s,2.88,2.47],.021,iron);
  }
  c.oval(-11,8.67,-1.75,.28,.34,.28,gold);
  c.box(-11,4.61,.12,2.6,.24,.14,iron);
  c.pipe([-11,2.82,.12],[-11,4.67,.12],.132,rust);
  for(let i=0;i<3;i++)c.oval(-11,3.43+i*.31,.12,1.51,.19,1.51,sea);
  for(const s of sides){
    f.pipe([14*s,0,0],[14*s,.86,0],.67,iron);
    f.hoop(14*s,.77,0,1.38,.13,gold,'y');
    for(let j=0;j<9;j++)f.hoop(14*s,.92+j*.078,0,1.01,.074,rust,'y');
  }
  f.finish();lamps.finish();c.finish();
  const post=node(ship,'Штурманская стойка',-11,0,1.97);post.rotation.y=Math.PI;
  const panel=kit(post,'Курс и тяга'),read=consoleDesk(panel,0,0,0,['ПУТЬ','ХОД','ТЯГА']);
  panel.pipe([0,.81,.21],[0,.81,.64],.12,brass);
  handwheel(panel,0,.81,.65,.32,rust);
  for(const s of sides){
    panel.box(s*1.37,.46,.03,.69,.9,.72,iron);
    panel.box(s*1.37,.92,.03,.73,.11,.78,rust);
    panel.box(s*1.37,.987,.03,.6,.018,.39,sand,.17);
    for(let i=0;i<2;i++)panel.box(s*1.37,1,.04+.06*i,.31,.009,.017,ink,.17);
  }
  panel.finish();
  sign(post,'ШПИНДЕЛЬ    •    ПОРТ-АВАЛ',0,2.46,-.57,3.17,.256);
  sign(ship,'ШПИНДЕЛЬ',-11,.51,2.8,3.12,.51);
  actions.push(s=>read(s.phase===8?s.progress:0,s.speed,s.speed*.62+.31));
}
const brass='#e3b456';
export function receivingCrane(berth,draw){
  const f=kit(berth,'Двухконсольный кран приёмки');
  for(const x of [-12.4,12.4]){
    for(const z of [-5,5]){
      f.box(x,8,z,.56,16,.55,sea);
      f.box(x,.39,z,1.7,.78,1.7,ink);
      f.bar([x,8,z],[x,15,-18.96],.265,iron);
      f.bar([x,7,z],[x,13,-z],.15,ink);
      f.box(x,13,z,.91,1,.85,gold);
    }
    f.box(x,15,-7,1,.87,27,sea);
    f.box(x,16.2,-7,.41,.42,27,gold);
    for(let j=0;j<18;j++)f.bar([x,15,-20+j*1.5],[x,16.2,-18.5+j*1.5],.12,ink);
  }
  f.box(0,15,4,25,.89,1,iron);rail(f,0,15.46,4,25);
  f.finish();
  const hook=node(berth,'Лебёдка приёмки'),cross=kit(hook,'Ходовая балка');
  cross.box(0,15.89,0,26,.76,1.52,red);
  for(const x of [-5,5]){
    cross.pipe([x-1,16.52,0],[x+1,16.52,0],.61,iron);
    for(let j=0;j<7;j++)cross.hoop(x-.54+j*.18,16.52,0,1.24,.1,ink);
  }
  cross.finish();
  const cable=node(hook,'Захваты',0,15.54,0),b=kit(cable,'Тросы приёмки');
  for(const x of [-5,5])for(const d of sides)b.pipe([x,0,d*.47],[x,-9.41,d*2.34],.059,ink);
  b.finish();
  draw.push(s=>{
    hook.position.z=-19+19*s.unload;
    cable.scaling.y=1-(s.lift+.85*Math.sin(s.exchange*Math.PI))/9.41;
  });
}
