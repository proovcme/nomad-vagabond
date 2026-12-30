import {buildTowTractor,setWheelTravel} from '../props/groundVehicles.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {node,kit,sand,sea,iron,ink,red,gold,rust} from '../park/eastKit.js';
import {smooth} from './dispatch.js';

export function factoryCart(works,views,watch){
  const tow=buildTowTractor(works,'Сент-Клер · подача на мол',red);
  const driver=buildGroundCrew(tow.root,'Шофёр тягача',2,'driver',{seated:true});
  driver.root.position.set(0,.5,-.74);
  const cart=node(tow.root,'Стекловоз',0,0,-3.63),f=kit(cart,'Подрессоренный козёл');
  f.box(0,.58,0,1.79,.19,2.88,sea);
  f.pipe([0,.42,1.18],[0,.42,2.24],.068,ink);
  for(const z of [-.84,.84]){
    f.pipe([-.84,.38,z],[.84,.38,z],.081,iron);
    for(const s of [-1,1]){
      f.bar([s*.58,.64,z],[0,2.06,z],.052,rust);
      f.pipe([s*.71,.38,z],[s*.94,.38,z],.38,ink);
      f.pipe([s*.93,.38,z],[s*.96,.38,z],.22,gold);
    }
  }
  f.finish();
  const rack=node(cart,'Рама'),glass=kit(rack,'Лобовое стекло','glass');
  for(const s of [-1,1]){
    glass.box(s*.66,1.4,0,.063,1.38,2.44,'#72bfb8');
    for(const y of [.75,2.08])glass.box(s*.66,y,0,.1,.09,2.51,sand);
    for(const z of [-1.21,0,1.21])glass.box(s*.66,1.42,z,.1,1.34,.073,rust);
  }
  glass.finish();
  views.cart=[tow.root,[0,1,-1.69],[7,4.1,1.38]];
  views.cartseat=[tow.root,[0,.6,6],[0,1.82,-.36]];
  return (l,t,id,eye)=>{
    const run=l.truck,now=t-l.life.origin;
    const u=run?smooth(run.loaded?(now-run.start)/(run.arrive-run.start):(run.back-now)/(run.back-run.arrive)):0;
    tow.root.position.set(4.5,.034,14.2+18.1*u);
    l.crossing=!!run&&watch?.blocked(tow.root,tow.root.computeWorldMatrix().getTranslation(),3,2);
    rack.setEnabled(!!run?.loaded);
    const near=id==='cart'||id==='cartseat'||BABYLON.Vector3.DistanceSquared(eye,works.position)<90**2;
    driver.root.setEnabled(near&&id!=='cartseat');
    if(near){setWheelTravel(tow,18.1*u);poseGroundCrew(driver,t,0,false)}
  };
}

export function cargoMarks(routes,picardy,chain){
  const visible=[];
  for(const [key,vehicle] of [...routes.map(r=>[r.key,r.vehicle]),['picardyRail',picardy.vehicle]]){
    const hold=chain.holds[key];
    if(!hold)continue;
    const base=node(vehicle,'Накладная · '+key,-19.1,3.44,0);
    for(const k of ['wood','parts'])for(let i=0;i<4;i++){
      const n=node(base,k,0,Math.floor(i/2)*.44,(i%2-.5)*1.13),g=kit(n,'Груз',k==='wood'?'timber':'plate');
      if(k==='wood'){
        for(let j=0;j<3;j++)g.box(0,.071+j*.139,0,5.63,.127,1.04,j%2?'#b58158':'#e7b578');
        for(const x of [-1.91,1.91])g.box(x,.217,0,.081,.43,1.066,ink);
      }else for(let j=-1;j<=1;j++){
        g.box(j*1.54,.21,0,1.51,.41,1.01,sea);
        g.box(j*1.54,.21,0,.15,.43,1.03,gold);
      }
      g.finish();visible.push({n,k,i,hold,base});
    }
  }
  return {update(){for(const {n,k,i,hold} of visible)if(n.isEnabled(false)!==(i<hold[k]))n.setEnabled(i<hold[k])},
    dispose(){for(const base of new Set(visible.map(q=>q.base)))base.dispose()}};
}
