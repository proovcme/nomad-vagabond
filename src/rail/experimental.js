import {node,kit,rail,sign,iron,ink,sand,sea,gold,red,rust} from '../park/eastKit.js';
import {Trial} from './trials.js';
import {trialCar} from './trialStock.js';

const bus=['micheline','michcab','michcut','pneurail'],magnet=['kemper','kempcab','kempcut','kempmagnet'];
export const trials=[...bus,...magnet];
function highLine(parent,chain,mag){
  const stops=chain.stations.slice(+mag,2+Number(mag));
  const [a,b]=stops,dx=b.px-a.px,dz=b.pz-a.pz,len=Math.hypot(dx,dz);
  const x=dz/len*(mag?54:33),z=-dx/len*(mag?54:33);
  const top=Math.max(a.py,b.py)+(mag?25:11);
  const line=node(parent,mag?'Опытная подвесная дорога':'Почтовый путь',a.px+x,top,a.pz+z);
  line.rotation.y=-Math.atan2(dz,dx);
  const count=Math.ceil(len/72),span=len/count;
  for(let i=0;i<count;i++){
    const f=kit(line,'Пролёт '+i),u=i*span;
    if(mag){
      for(const s of [-1,1]){
        f.box(u+span/2,5.46,s*.55,span,.16,.89,iron);
        f.box(u+span/2,5.94,s*.36,span,.87,.15,ink);
        f.box(u+span/2,6.42,s*.53,span,.14,.87,gold);
      }
      f.box(u+span/2,6.72,0,span,.61,.84,sea);
      for(let j=0;j<12;j++){
        const w=u+j*span/12;
        f.bar([w,6.97,0],[w+span/24,8.35,0],.084,red);
        f.bar([w+span/24,8.35,0],[w+span/12,6.97,0],.084,red);
      }
      f.box(u+span/2,8.42,0,span,.18,.27,ink);
    }else{
      f.box(u+span/2,-.53,0,span,.36,3.55,iron);
      for(const s of [-1,1]){
        f.box(u+span/2,-.077,s,span,.154,.156,'#b3b0a4');
        for(const y of [-.61,-2.69])f.box(u+span/2,y,s*1.76,span,.22,.21,sea);
        for(let j=0;j<16;j++)f.bar([u+j*span/16,j%2?-.62:-2.68,s*1.76],[u+(j+1)*span/16,j%2?-2.68:-.62,s*1.76],.096,rust);
      }
      for(let j=0;j<80;j++)f.box(u+(j+.5)*span/80,-.248,0,.24,.191,3.44,'#604633');
    }
    const p=u+span/2;
    if(mag){
      f.bar([p,7,0],[p,7,-4.4],.23,iron);
      f.bar([p,7,-4],[p,-3,-4],.27,iron);
      f.bar([p,7,-1.7],[p,4.4,-4],.14,red);
    }
    const base=mag?-4:0;
    f.oval(p,-4.1,base,6.23,3.17,4.1,sea);
    f.hoop(p,-4.2,base,4.27,.14,gold,'y');
    f.finish();
  }
  for(const [i,s] of stops.entries()){
    const X=i?len-12:12,offset=1.04,f=kit(line,'Переход и посадочная площадка','quay');
    f.box(X,offset-.26,-3.36,26,.42,3.58,iron);
    f.box(X,offset-.02,-1.79,26,.086,.32,gold);
    f.box(X,4.2,-3.89,21,.19,3.74,sea);
    for(const j of [-9,-3,3,9])f.box(X+j,2.1,-4.7,.18,4.2,.19,iron);
    sign(line,s.label,X,3.48,-4.52,4.79,.76);
    const h=top-s.py+offset-.47;
    // Reach the existing passenger platform in its own local frame.
    const delta=line.rotation.y-s.yaw;
    const run=Math.hypot(x,z)-5*Math.cos(delta);
    const landing=len*i+5*Math.sin(delta);
    f.box(X,offset-h*.5,-4,2.17,h,2.12,sea);
    for(let j=0;j<h;j+=1.2)f.box(X,offset-j,-2.924,1.86,.091,.11,sand);
    for(const y of [-.16,.91]){
      for(const d of [-1,1])f.bar([X+d,offset-h+y,-4],[landing+d,offset-h+y,run],y>0?.046:.13,y>0?gold:ink);
    }
    const n=Math.ceil((run+4)/.84);
    for(let j=0;j<n;j++){
      const u=(j+.5)/n,l=X+(landing-X)*u,z=-4+(run+4)*u;
      f.box(l,offset-h-.092,z,2.7,.18,(run+4)/n,iron);
      if(j%3===0)for(const d of [-1,1])f.box(l+d,offset-h+.45,z,.072,.91,.072,gold);
    }
    if(!mag)rail(f,X,offset,-5.07,21);
    f.finish();
  }
  return {line,len};
}
function service(parent,chain,mag){
  const {line,len}=highLine(parent,chain,mag);
  const d=new Trial(mag,len-24,chain),car=trialCar(line,mag);
  const ids=mag?magnet:bus;
  const cab=node(car.root,'Ходовой пост');
  return {ids,d,car,cameras(camera){
    camera(ids[0],car.root,[0,mag?2.84:1.22,0],[12,mag?-.88:4.71,15]);
    camera(ids[1],cab,[10,1.29,0],[4.88,2.8,0]);
    camera(ids[3],car.root,mag?[4.23,4.89,.52]:[4.55,.47,.97],mag?[4.81,4.17,4.25]:[5.46,.62,4.61]);
    camera(ids[2],car.root,[0,mag?2.65:1.57,0],[1.3,mag?4.21:4.67,14.4]);
  },update(id,t,eye){
    cab.rotation.y=d.dir<0?Math.PI:0;
    car.root.position.set(d.x+12,mag?(10-d.gap)*.001:0,0);
    const near=ids.includes(id)||BABYLON.Vector3.DistanceSquared(eye,car.root.getAbsolutePosition())<138**2;
    car.update(d,t,id===ids[2]||id===ids[3],near);
  },panel(b,v){
    const from=chain.stations[d.idx],to=chain.stations[d.idx+d.dir];
    const title=(mag?'Кемпер':'Мишелина')+' · '+from.name+' → '+to.name;
    const info=mag?'Зазор '+d.gap.toFixed(1)+' / '+d.setGap+' мм · '+Math.round(d.current)+' А · '+d.load+' кВт':
      'Шины '+d.pressure.toFixed(1)+' бар · '+d.fuel.toFixed(2)+' л · '+d.flow+' л/ч';
    const state=d.lock||(d.braking?'Тормоз':d.mode==='power'?'Тяга':'Выбег');
    const spec=mag?b('field',d.field?'Снять поле':'Подхват')+b('closer','−1 мм')+b('farther','+1 мм'):
      b('pump',d.pump?'Стоп насос':'Подкачать')+b('vent','−0,5 бар');
    return [title,state+' · '+Math.round(d.speed*3.6)+' км/ч · до платформы '+Math.ceil(d.remaining)+' м',
      info+' · почта '+d.bags+' · доставлено '+d.sent,
      b('auto',d.auto?'Взять управление':'Автоведение')+b('power','↑ Тяга')+b('coast','X Выбег')+b('brake','↓ Тормоз')+
      (d.at?b('doors',d.open?'Закрыть двери':'Открыть двери'):'')+spec+
      v(ids[0],'Снаружи')+v(ids[1],'Кабина')+v(ids[2],'Разрез')+v(ids[3],mag?'Катушки':'Колёса')+v(mag?bus[0]:magnet[0],mag?'Мишелина':'Кемпер')+v('railnet','Все поезда')];
  }};
}
export function experimental(parent,chain){
  const cars=[service(parent,chain,false),service(parent,chain,true)];
  const select=id=>cars.find(c=>c.ids.includes(id));
  chain.trials=cars.map(c=>c.d);
  chain.trials.forEach((d,i)=>{d.bridge=cars[i].car.root.parent});chain.petrol=1;
  return {select,sectors:cars.map(c=>[c.car.root,17,1450]),cameras(camera){for(const car of cars)car.cameras(camera)},
    step(h,dark,w){
      for(const {d,car} of cars){
        const a=car.root.parent.rotation.y;
        d.step(h,dark,w.x*Math.cos(a)-w.z*Math.sin(a));
      }
    },
    update(id,t,eye){for(const c of cars)c.update(id,t,eye)}
  };
}
