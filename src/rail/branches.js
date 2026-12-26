import {kit,node,engine,red,sea,sand,iron,ink,gold,rust} from '../park/eastKit.js';
import {steamDetail} from '../flight17/freight.js';
import {propellerTrainHeading} from '../props/railwayTraffic.js';
import {stops as calaisStops} from '../calais/train.js';
import {instruments,axleSet} from './stock.js';
import {Service} from './dispatch.js';
import {semaphore} from './line.js';

const branchNames={
  valleyGoodsLine:['Долина','Товарная'],ridgePassengerLine:['Гребень','Панорама'],signalInspectionLine:['Пост № 1','Пост № 2']
};
function local(r,t){
  const key=r.name||r.line.name,prop=!!r.airscrew;
  const passenger=['chalkCoastRail','ridgePassengerLine'].includes(key);
  const names=r.stationNames||branchNames[key],grade=r.grade||0;
  const stops=names.map((name,i)=>({name,x:i?r.to??132:r.from??27}));
  const d=new Service(stops,{passenger,grade,limit:prop?13:r.name?11:7});
  d.take(t,r.phase??(prop?32:passenger?43:19),r.run??30);
  d.turntable=prop;
  const poles=r.signals?null:node(r.line,'Выходные семафоры');
  const signals=r.signals||stops.map(({x},i)=>semaphore(poles,x+(i?-12:12),.55,3.2,i?-1:1));
  r.dispatched=true;
  return {r,d,key,prop,vehicle:r.vehicle,label:prop?'Аэровагон':names.join(' — '),poles,move(t,h){
    r.update(t,d.x,d);
    if(prop){
      const yaw=propellerTrainHeading((d.dir===1?0:35)+(d.at?Math.min(d.wait,5):10),0);
      r.vehicle.rotation.y=yaw;
      r.turntables[0].rotation.y=d.at&&!d.index?yaw:0;
      r.turntables[1].rotation.y=d.at&&d.index?yaw:Math.PI;
    }
    const ok=!d.blocked&&(!d.at||(!prop||d.wait>=5)&&(!passenger||d.boarded&&!d.open&&!d.doors));
    signals[0](ok&&d.dir>0,h);signals[1](ok&&d.dir<0,h);
  }};
}
export function branches(world,history){
  const routes=[...world.channel.railways.filter(r=>r.name!=='picardyRail'),...world.horizonRail.trains].map(r=>local(r,world.simTime));
  if(history?.train){
    const d=new Service([0,...calaisStops].map((x,i)=>({x,name:['Кале','Западный пост','Мост','Восточный пост'][i]})),{passenger:true});
    d.index=d.stops.length-1;d.dir=-1;d.x=d.here.x;
    routes.push({d,key:'calais',vehicle:history.train,label:'Кале · первый поезд',move(){
      history.train.position.x=d.x;
      history.signals.forEach((s,i)=>s.rotation.z=d.at&&i+1===d.index&&(d.blocked||d.open||d.doors||!d.boarded)?0:1.12);
    }});
  }
  return routes;
}

// Build a section on demand, anchored to the original axles. Outside views
// still use the authored rolling stock including its asynchronously loaded GLB.
function motorSection({vehicle,prop,key}){
  const detail=node(vehicle,'Салон и машинный отсек'),f=kit(detail,'Стойки и диваны');
  const cars=prop?[0]:key==='calais'?[-14,0,14]:[-11.65,0],L=prop?6.73:key==='calais'?6.85:5.4;
  const reads=[],wheels=[];
  for(const x of cars){
    f.box(x,.97,0,2*L,.23,2.77,ink);
    f.box(x,1.14,0,2*L,.096,2.8,rust);
    f.box(x,1.61,-1.34,2*L,.93,.14,red);
    f.box(x,2.15,-1.34,2*L,.17,.13,gold);
    f.box(x,3.24,-1.34,2*L,.26,.17,sand);
    for(let i=0;i<=10;i++)f.box(x+L*(i/5-1),2.65,-1.34,.091,1.14,.095,sand);
    for(const z of [-1,1])for(let i=-2;i<=2;i++){
      if(prop&&i<0)continue;
      f.box(x+i*1.26,1.55,z*.87,.87,.24,.89,sea);
      f.box(x+i*1.26-.42,1.97,z*.87,.146,.93,.9,iron);
    }
    for(const dir of [-1,1]){
      const end=x+dir*L;
      f.box(end,1.58,0,.113,.84,2.79,red);
      f.box(end,3.23,0,.117,.19,2.79,sand);
      for(const z of [-1.34,0,1.34])f.box(end,2.59,z,.073,1.29,.073,sand);
      if((dir>0?x===cars.at(-1):!prop&&x===cars[0]))reads.push(instruments(detail,end-.54*dir,1.19,0,dir));
    }
    wheels.push(axleSet(detail,[x-L+1.86,x+L-1.86]));
  }
  if(prop){
    engine(f,-3.93,1.17,0,3.26);f.pipe([-5.34,2.46,0],[-8,2.46,0],.22,iron);
  }
  f.finish();
  return {detail,update(d,view){
    const sign=prop?1:d.dir,end=sign>0?cars.at(-1)+L:cars[0]-L;
    view[2]=[end-sign*1.95,2.89,.43];view[1]=[end+sign*5,-.05,.53];
    for(const read of reads)read(d.speed/d.limit,d.stopping/110,d.remaining/1200,d.mode);
    for(const spin of wheels)spin(d.x);
  }};
}
function steamSection({vehicle}){
  const {detail,gauges,lever}=steamDetail(vehicle,'NORD    •    FRET');
  return {detail,update(d,view){
    gauges[0]?.(.5+d.grade*d.dir*10);gauges[1]?.(d.stopping/100);gauges[2]?.(d.speed/d.limit);
    lever.rotation.z=d.mode==='power'?-.61:d.mode==='brake'?.72:0;
    view[1]=d.dir>0?[3.79,1.74,.49]:[-11,3.26,3.15];view[2]=[-3.66,3.78,1.29];
  }};
}
export function section(route,show,view){
  if(!show&&!route.showing)return;
  if(!route.cab)route.cab=(route.d.passenger||route.prop?motorSection:steamSection)(route);
  if(show!==route.showing)route.cab.detail.setEnabled(show);
  route.showing=show;
  for(const m of route.vehicle.getChildMeshes(true)){
    if(['Coast railcar','Dock engine'].includes(m.metadata?.channel1938)||['inspectionRollingStock','railwayRollingStock','Autorail'].includes(m.name))m.isVisible=!show;
  }
  if(show)route.cab.update(route.d,view);
}
