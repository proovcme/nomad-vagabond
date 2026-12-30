import {clip,range} from '../sim/cloudOcean.js';
import {airborne} from './register.js';

// Sample the intended track, including trolley and wing clearance. A separate
// contact pass still handles late course changes and manual manoeuvres.
function obstruction(traffic,a,p,distance,patrol){
  const flight=airborne(a.id)||a.id==='covert';
  const speed=Math.max(Math.abs(a.speed),a.cruise*.68);
  const reach=Math.min(distance-7,speed*6+a.len*.55);
  const radius=a.hull.radius;
  const g={x:a.x,y:a.y,z:a.z,r:Math.max(3,radius)+2};
  const dx=(p.x-a.x)/distance,dz=(p.z-a.z)/distance;
  const slope=clip((p.y-a.y)/distance,flight?-.36:-.52,flight?.36:.52);
  const horizon=flight?8:5;
  for(let u=6;u<reach;u+=Math.min(11,g.r*1.35)){
    const t=Math.max(0,u-a.len*.36)/speed;
    g.x=a.x+dx*u;g.z=a.z+dz*u;g.y=a.y+slope*u;
    const solid=traffic.solid(g);
    if(solid){
      if(Math.abs(solid.y)>.9||patrol)return {y:g.y+(solid.y<0?-1:1)*(solid.depth+g.r+16)};
      const across=(dx*solid.z-dz*solid.x)<0?-1:1;
      const clearance=58+a.len*.55;
      return {x:g.x+dx*16-across*dz*clearance,y:g.y,z:g.z+dz*16+across*dx*clearance,yaw:a.yaw,speed:0};
    }
    for(const b of traffic.boats){
      if(a===b||b.linked||b.towed||Math.abs(g.y-b.y)>b.hull.extent+g.r+30)continue;
      if(a.goal==='fuel'&&b.id==='tanker'||a.goal==='home'&&['mayo','tug'].includes(b.id))continue;
      const x=g.x-b.x+t*Math.cos(b.yaw)*b.speed,z=g.z-b.z-t*Math.sin(b.yaw)*b.speed;
      if(Math.abs(x)>b.hull.extent+g.r||Math.abs(z)>b.hull.extent+g.r)continue;
      const c=Math.cos(b.yaw),s=Math.sin(b.yaw),along=x*c-z*s,side=x*s+z*c;
      const height=b.id==='covert'?20:b.id==='shed'?26:Math.min(14,b.len*.1)+2;
      if(Math.abs(along)>b.len*.53+g.r||Math.abs(side)>height+g.r)continue;
      const y=b.y+clip(t,0,horizon)*b.climb;
      if(Math.abs(g.y-y)>height+g.r)continue;
      const sign=a.y>=y?1:-1;
      return {y:y+sign*(height+g.r+9),name:b.title};
    }
  }
}
// Re-use the decision between lookout sweeps. Hold a chosen detour until
// abeam rather than alternately steering left and right on successive frames.
export function avoid(traffic,a,p,now,patrol=false){
  if(a.checkAt>now&&a.scanGoal===a.goal)return a.detour||p;
  if(a.scanGoal!==a.goal)a.detour=null;
  a.scanGoal=a.goal;a.checkAt=now+.25;
  if(a.detour&&a.holdTo>now&&range(a,a.detour)>16)return a.detour;
  const d=range(a,p);
  const hit=d>18&&obstruction(traffic,a,p,d,patrol);
  a.detour=null;
  if(!hit)return p;
  if(hit.x!==undefined){
    a.detour=hit;a.holdTo=now+5;
  }else{
    a.detour={x:p.x,y:hit.y,z:p.z,yaw:p.yaw,speed:p.speed};
    a.holdTo=now+.9;
  }
  return a.detour;
}
