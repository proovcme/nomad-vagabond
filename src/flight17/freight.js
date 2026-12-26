import {FreightDrive} from '../freightDrive.js';
import {kit,node,sign,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {gauge} from '../park/eastFinish.js';

export const railViews=['rail','railcab','railcut','orecar'];
export function steamDetail(engine,label){
  const detail=node(engine,'Машинное отделение');
  const f=kit(detail,'Рама, жаровые трубы и водяная рубашка');
  f.box(0,1.31,0,9,.42,2.91,rust);f.box(0,1.56,0,9.1,.12,3,ink);
  for(const s of [-1,1]){
    f.box(-2.97,2.11,1.48*s,2.59,.98,.11,sea);
    for(const x of [-4.18,-1.81]){
      f.box(x,3.04,1.48*s,.095,2.89,.114,sea);
      f.box(x,4.27,0,.076,.29,2.91,sea);
    }
    f.box(.53,1.85,s*1.21,4.76,.42,.49,sea);
    f.pipe([-1.76,2.16,s*1.29],[3.57,2.16,s*1.29],.047,gold);
    f.pipe([4.3,1.26,s*.91],[4.62,1.26,s*.91],.24,'#17242b');
    for(const x of [-2.48,-.45,1.58,3.29]){
      f.hoop(x,.79,s*1.12,1.38,.134,ink,'z');
      f.pipe([x,.79,s*1.06],[x,.79,s*1.187],.198,red);
      for(let j=0;j<6;j++)f.bar([x,.79,s*1.12],[x+.65*Math.sin(j*Math.PI/3),.79+.65*Math.cos(j*Math.PI/3),s*1.12],.052,red);
    }
  }
  f.box(-2.96,4.49,0,2.91,.182,3.23,ink);
  f.box(-4.11,2.13,0,.14,1.09,2.96,sea);
  f.box(-4.17,3.48,0,.121,1.86,.13,sea);
  f.box(-1.73,2.62,0,.23,2.11,1.91,sea);
  for(const x of [-1.6,3.55])f.pipe([x-.13,2.62,0],[x+.13,2.62,0],1.035,iron);
  for(let i=0;i<8;i++)f.hoop(-1.37+i*.67,2.62,0,2.05,.072,sea);
  for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){
    const y=2.04+i*.267,z=j*.239;
    f.pipe([-1.51,y,z],[3.48,y,z],.085,i<2?rust:gold);
  }
  f.pipe([2.81,3.34,0],[2.81,4.56,0],.22,ink);
  f.pipe([2.81,4.47,0],[2.81,4.68,0],.33,iron);
  f.pipe([3.68,2.62,0],[3.93,2.62,0],.97,ink);f.hoop(3.92,2.62,0,1.71,.074,gold);
  f.box(-1.916,2.09,0,.14,.83,1.42,ink);
  f.box(-2.01,2.03,0,.09,.49,.79,'#ee5921');
  for(let j=-3;j<=3;j++)f.box(-2.08,2.02,.108*j,.05,.51,.034,ink);
  const gauges=[];
  for(const s of [-1,1]){
    f.pipe([-1.98,2.22,.71*s],[-1.98,3.51,.71*s],.041,gold);
    f.pipe([-1.98,3.5,.71*s],[-1.98,3.5,.39*s],.041,gold);
    f.hoop(-2.08,2.57,.54*s,.33,.041,red);
    for(const y of [2.28,2.53,2.84,3.06,3.46])f.hoop(-1.98,y,s*.71,.112,.02,rust,'y');
  }
  for(const [z,label,unit] of [[-.45,'УКЛОН','‰'],[0,'ТОРМОЗ','×10 м'],[.46,'СКОРОСТЬ','×5 км/ч']]){
    f.pipe([-1.92,3.14,z],[-2.08,3.14,z],.221,ink);
    f.hoop(-2.083,3.14,z,.434,.022,gold);
    gauges.push(gauge(detail,label,unit,.209,-2.09,3.14,z,Math.PI/2));
  }
  const lever=node(detail,'Регулятор',-2.1,2.44,1.12),k=kit(lever,'Рукоять');
  k.pipe([0,0,0],[0,.49,0],.032,gold);k.oval(0,.52,0,.121,.136,.128,red);k.finish();
  f.pipe([-2.1,2.19,1.12],[-2.1,2.44,1.12],.095,iron);
  for(const s of [-1,1]){
    f.box(-9.9,2.39,s*1.39,9.31,1.74,.061,rust);
    f.box(-19.1,2.07,s*1.39,7.06,1.57,.09,sea);
    f.box(-19.1+s*3.47,2.07,0,.1,1.57,2.72,sea);
  }
  f.box(-9.9,1.45,0,9.3,.28,2.89,ink);
  f.box(-19.1,1.26,0,7.06,.22,2.84,ink);f.finish();
  sign(detail,label,-2.96,2.08,1.551,1.54,.31);
  detail.setEnabled(false);
  return {detail,gauges,lever};
}
export function freightDesk(world,views){
  const traffic=world.channel.traffic,route=traffic.train,p=traffic.life.press;
  const engine=route.vehicle,{detail,gauges,lever}=steamDetail(engine,'PICARDIE    •    03');
  views.railcab=[detail,[3.79,1.74,.49],[-3.66,3.78,1.29]];
  views.railcut=[engine,[0,1.78,0],[2.78,5.63,9.92]];
  views.orecar=[engine,[-18,2.26,0],[-13.55,7.29,9.64]];
  // A loaded GLB replaces the fallback batch asynchronously. Hide only that
  // skin in section view. Preserve wheel, rod, load and collision nodes.
  let hidden=null;
  return {p,route,command(k){
    if(k==='repair')return p.dispatchCrew();
    if(!p.drive){p.drive=new FreightDrive(p,route,world.simTime);p.drive.auto=k==='hold'}
    if(k!=='take')p.drive.command(k);
  },update(id){
    const show=id==='railcut'||id==='railcab';
    if(show||hidden){
      const skin=engine.getChildMeshes(true).find(m=>m.metadata?.channel1938==='Dock engine')||
        engine.getChildMeshes(true).find(m=>m.name==='railwayRollingStock');
      if(show&&skin){skin.isVisible=false;hidden=skin}
      if(!show&&hidden){if(skin)skin.isVisible=true;hidden=null}
      detail.setEnabled(show);
    }
    if(!show)return;
    const phase=p.trainTime(world.simTime)+route.phase;
    const d=p.drive,sign=d?.sign??(Math.floor(phase/p.half)%2?-1:1);
    const u=Math.max(0,phase%p.half-5)/route.run;
    const speed=d?.speed??(p.stopped?0:(route.to-route.from)*Math.PI*Math.sin(u*Math.PI)/(2*route.run));
    const stopping=d?.stopping??speed*speed/(2*(1.57-.076*p.wagon+sign*route.grade*9.81));
    gauges[0]?.(.5+sign*route.grade*10);
    gauges[1]?.(stopping/100);
    gauges[2]?.(speed*3.6/50);
    lever.rotation.z=d?.mode==='power'?-.61:d?.mode==='brake'?.72:0;
    const camera=views.railcab;
    camera[1][0]=sign===1?3.79:-11;
    camera[1][1]=sign===1?1.74:3.26;
    camera[1][2]=sign===1?.49:3.15;
  }};
}
