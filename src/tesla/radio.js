import {kit,node,consoleDesk,sign,hull,iron,ink,sand,sea,red,gold} from '../park/eastKit.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {shine} from '../under/town.js';
import {buoys} from './plant.js';

export function radio(base,views,owned){
  const boat=node(base,'Телеавтомат'),body=node(boat,'Киль'),skin=node(body,'Борта');
  body.rotation.y=-Math.PI/2;
  const g=kit(body,'Приёмник и приводы'),k=kit(skin,'Обшивка катера');
  hull(k,[[-5,0,.24,.31],[-4,.03,.87,1.3],[-1,0,1.15,1.68],[2,0,1.06,1.43],[4,.3,.69,.79],[5.3,.74,.08,.04]],sea);
  k.rounded(-.35,.86,0,9,.21,2.38,sand);
  for(const s of [-1,1]){
    k.pipe([-4,.57,s*1.15],[1.84,.5,s*1.41],.075,gold);
    k.pipe([1.84,.5,s*1.41],[5.23,.75,0],.075,gold);
    g.pipe([-3,.91,s*.91],[2,.91,s*.91],.074,iron);
    g.pipe([-.4,1.35,s*.48],[-.4,3.8,s*.48],.04,gold);
    g.oval(-.4,3.83,s*.48,.18,.18,.18,sand);
    g.pipe([-.4,3.83,s*.48],[2.5,1.18,0],.012,ink);
    g.pipe([-.4,3.83,s*.48],[-3.4,1.18,0],.012,ink);
  }
  g.rounded(0,-.47,0,8,.35,1.67,red);
  g.rounded(-.6,1.15,0,4,.63,1.22,ink);
  for(let i=0;i<6;i++){
    g.box(-2.87+i*.54,.17,0,.49,.98,1.4,i%2?gold:ink);
    g.pipe([-2.88+i*.54,.54,0],[-2.88+i*.54,.78,0],.09,red);
  }
  g.pipe([.7,.1,0],[3,.1,0],.53,iron);
  for(let i=0;i<8;i++)g.hoop(.8+i*.23,.1,0,1.1,.16,gold);
  g.pipe([-5.43,-.29,0],[-3,-.29,0],.08,gold);
  const fin=node(body,'Перо руля',-5.45,-.29),f=kit(fin,'Руль');
  f.box(-.38,0,0,.8,1.25,.1,red);f.finish();
  const mat=g.finish().material;k.finish();
  installLiftPropellers(body,[-2.6,2.6].map(x=>({x,y:-.54,offset:3.18,radius:1.55,anchorY:-.31,anchorZ:.76})),{blade:mat,mount:mat},{cowled:true});
  const signal=kit(body,'Отбой');
  signal.oval(-2,1.6,0,.43,.48,.43,sand);
  const light=shine(signal.finish(),'Ответ приёмника',1,1,1,owned);
  const lights=buoys.map(([x,z],i)=>{
    const buoy=node(base,'Репер',x,6,z),f=kit(buoy,'Зонд'),l=kit(buoy,'Маячный огонь');
    f.oval(0,-4,0,4.2,5.6,4.2,red);f.hoop(0,-4,0,4.32,.27,sand,'y');
    f.pipe([0,-3,0],[0,2,0],.4,ink);f.hoop(0,0,0,9,.35,iron,'y');
    for(let j=0;j<4;j++)f.pipe([0,-2,0],[4.5*Math.sin(j*Math.PI/2),0,4.5*Math.cos(j*Math.PI/2)],.071,sea);
    f.finish();l.hoop(0,.27,0,9,.28,sand,'y');l.oval(0,2,0,1.73,2,1.73,sand);
    sign(buoy,'0'+(i+1),0,-4,2.2,2,1.6);
    return shine(l.finish(),'Ретранслятор',1,1,1,owned);
  });
  const post=node(base,'Командный пост',17,0,12);post.rotation.y=Math.PI;
  const h=kit(post,'Кодовый ключ');
  h.box(0,1.44,0,6,2.84,5,sea);h.box(0,5.85,0,6,.22,5,red);
  for(const s of [-1,1])for(const x of [-2.7,2.7])h.box(x,4.39,2.18*s,.25,3,.25,gold);
  const meters=consoleDesk(h,0,2.9,0,['РУЛЬ','ХОД','КУРС']);h.finish();
  views.pool=[base,[0,4,48],[2,96,98]];
  views.teleboat=[body,[0,.64,0],[-12,6,15]];
  views.teleCut=[body,[0,.44,0],[4,2.7,12]];
  views.teleEye=[post,[0,3.98,-.23],[0,4.76,1.88]];
  return (s,id)=>{
    const a=s.boat;
    boat.position.set(a.x,6+.27*Math.sin(s.age*1.2),a.z);
    boat.rotation.set(.004*a.speed,a.yaw,-a.rudder*a.speed*.019);
    fin.rotation.y=-.58*a.rudder;skin.setEnabled(id!=='teleCut');
    light.emissiveColor.setAll(a.order?5:.28);
    meters(.5+.5*a.rudder,Math.abs(a.speed)/9,((a.yaw/(Math.PI*2))%1+1)%1);
    lights.forEach((m,i)=>{
      if(a.lamps[i])m.emissiveColor.set(.09,3,.92);
      else if(i===a.index)m.emissiveColor.set(3+Math.sin(7*s.age),1.25,.06);
      else m.emissiveColor.set(.16,.18,.25);
    });
  };
}
