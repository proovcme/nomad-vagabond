// Coordinates in the moving landing frame. X increases astern, Z to starboard.
// Lengths in metres, velocities in m/s, forces integrated per kilogram.
import {clip,wrap,station} from './cloudOcean.js';
/** @typedef {import('./cloudOcean.js').Hull} Wing */
/** @typedef {import('./cloudOcean.js').Track & {omega?:number, heave?:number}} Base */
/** @typedef {import('./cloudOcean.js').Air} Air */
export const fields={
  deck:{aft:50,bow:-50,half:8.6,gear:1.52,entry:92,flare:27,approach:12,sink:3.5,bank:.22,side:3.3,impact:6},
  float:{aft:200,bow:-155,half:34,gear:1.63,entry:206,flare:84,approach:29,sink:2.9,bank:.19,side:4.7,impact:5.5},
  strip:{aft:460,bow:-460,half:32,gear:1.35,entry:670,flare:370,approach:42,sink:3.7,bank:.18,side:4,impact:6.5}
};
/** @typedef {keyof typeof fields} Site */
/** @param {Site} kind */
export function recovery(kind,gear=fields[kind].gear){
  return {kind,gear,phase:'free',run:0,cross:0,forward:0,slip:0,compression:0,normal:0,vertical:0,roll:0,
    brake:false,armed:false,caught:false,elapsed:0,dist:0,impact:0,g:0,attempts:0,failed:'',auto:false};
}
/** @typedef {ReturnType<typeof recovery>} Recovery */
/** @param {Wing} a @param {Base} b @param {Air} w @param {number} gear */
export function relative(a,b,w,gear){
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw),dx=a.x-b.x,dz=a.z-b.z;
  const x=dx*c-dz*s,z=dx*s+dz*c,y=a.y-b.y-gear;
  const angle=wrap(a.yaw-b.yaw),omega=b.omega||0;
  const speed=a.speed*Math.cos(angle)-w.x*c+w.z*s-b.speed+omega*z;
  const slip=a.speed*Math.sin(angle)+w.x*s+w.z*c+omega*x;
  return {x,z,y,angle,speed,slip,sink:(b.heave||0)-a.climb};
}
/** @param {Recovery} r @param {boolean} auto */
export function circuit(r,auto=true){
  r.auto=auto;r.phase='join';r.caught=false;r.armed=auto;r.brake=auto;r.elapsed=0;r.failed='';
}
/** @param {Recovery} r @param {string} why */
export function waveOff(r,why){
  r.phase='climb';r.elapsed=0;r.attempts++;r.failed=why;r.caught=false;
}
/** @param {Wing} a @param {Recovery} r @param {Base} b @param {Air} wind @param {number} h */
export function approachPath(a,r,b,wind,h){
  const f=fields[r.kind],track=relative(a,b,wind,r.gear);
  const x=track.x,level=r.kind==='deck'?11:r.kind==='strip'?37:17;
  const target=station(b,f.entry,r.gear+level,0);
  if(r.phase==='climb'){
    a.climb+=clip(7-a.climb,-6*h,6*h);
    a.speed=Math.min(88,a.speed+h*3);
    a.x+=h*(wind.x-a.speed*Math.cos(a.yaw));a.z+=h*(wind.z+a.speed*Math.sin(a.yaw));a.y+=h*a.climb;
    a.pitch=-.13;a.bank*=Math.exp(-2*h);
    r.elapsed+=h;
    if(r.elapsed>3){r.phase=r.auto?'join':'free';r.elapsed=0}
    return null;
  }
  if(r.phase==='join'){
    // Lead a turning deck. Hold a clear altitude until behind the stern.
    const omega=b.omega||0;
    target.y+=clip((Math.abs(track.z)+Math.abs(x-f.entry)-55)*.17,0,42);
    const side=omega*f.entry;
    target.speed=Math.hypot(b.speed,side);
    target.yaw=b.yaw-Math.atan2(side,b.speed);
    if(Math.abs(x-f.entry)<19&&Math.abs(track.z)<10&&Math.abs(track.y-level)<6&&Math.abs(track.slip)<6){
      r.phase='final';r.elapsed=0;
    }
    return target;
  }
  // Controlled descent, then round out. Velocity commands are resolved into
  // airspeed and crab angle. The contact gate below is shared with manual flight.
  const forward=f.approach,side=clip(-track.z*.87,-7,7)-(b.omega||0)*x;
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw);
  const u=b.speed+forward+wind.x*c-wind.z*s,v=side-wind.x*s-wind.z*c;
  const desired=b.yaw+Math.atan2(v,u);
  const delta=wrap(desired-a.yaw);
  a.yaw=wrap(a.yaw+clip(delta,-h*.85,h*.85));
  a.bank+=h*3*(clip(-delta*.56,-.52,.52)-a.bank);
  a.speed+=clip((Math.abs(delta)>.48?Math.min(12,a.speed):Math.hypot(u,v))-a.speed,-h*9,h*6);
  const glide=level/Math.max(1,f.entry-f.flare);
  const agl=glide*(x-f.flare);
  const sink=clip((track.y-agl)*1.3+glide*track.speed,.78,r.kind==='strip'?5.9:3.6);
  const demand=Math.abs(delta)>.48||track.speed<0||agl>track.y+1?0:track.y<2.1?clip(sink*.54,.76,1.56):sink;
  a.climb+=clip((b.heave||0)-demand-a.climb,-h*5,h*6);
  a.pitch+=h*2*((track.y<3?-.073:.033)-a.pitch);
  a.x+=h*(wind.x-a.speed*Math.cos(a.yaw));a.z+=h*(wind.z+a.speed*Math.sin(a.yaw));a.y+=a.climb*h;
  a.charge=Math.max(0,a.charge-.19*h);
  r.elapsed+=h;
  if(x<f.bow+4||r.elapsed>35||track.y<-.6)waveOff(r,'Перелёт');
  return null;
}
/** @param {Wing} a @param {Recovery} r @param {Base} b @param {Air} w @param {number} previousHeight */
export function touchdown(a,r,b,w,previousHeight){
  const f=fields[r.kind],q=relative(a,b,w,r.gear);
  if(previousHeight<0||q.y>0||q.sink<0||q.x>f.aft||q.x<f.bow||Math.abs(q.z)>f.half)return false;
  const deck=r.kind==='deck',floating=r.kind==='float';
  const limit=deck?25:floating?46:72;
  const hard=q.sink>f.sink||Math.abs(a.bank)>f.bank||Math.abs(q.slip)>f.side;
  const severe=q.sink>f.impact||Math.abs(a.bank)>.49||q.speed>limit*1.35;
  r.impact=q.sink;r.g=1+q.sink*q.sink/(2*9.81*(floating?.58:.29));
  if(hard||q.speed>limit||q.speed<0||Math.abs(q.angle)>(floating?.8:.52)){
    a.health=clip(a.health-(severe?.42:.09),.18,1);
    a.y=b.y+r.gear+.04;a.climb=clip(.39*q.sink,1,6);
    waveOff(r,severe?'Повреждение опор':'Козление');
    return false;
  }
  r.phase='roll';r.elapsed=0;r.run=q.x;r.cross=q.z;r.forward=q.speed;r.slip=q.slip;
  r.vertical=q.sink;r.compression=0;r.dist=0;r.caught=false;
  return true;
}
/** @param {Wing} a @param {Recovery} r @param {Base} b @param {Air} w @param {number} h */
export function rollout(a,r,b,w,h){
  const deck=r.kind==='deck',water=r.kind==='float',f=fields[r.kind],v=r.forward;
  r.elapsed+=h;
  // Spring and damper, residual lift, lateral tyre grip and speed-dependent
  // spray drag. An arresting wire engages only as the hook crosses its station.
  const weight=9.81*(1-clip(v*v/(f.approach*f.approach)*.49,0,.8));
  r.normal=Math.max(0,(water?34:99)*r.compression+(water?8:13)*r.vertical);
  r.vertical+=(weight-r.normal)*h;
  r.compression=clip(r.compression+r.vertical*h,0,water?.66:.36);
  const lateral=w.x*Math.sin(b.yaw)+w.z*Math.cos(b.yaw);
  r.slip+=h*(.045*lateral-(water?1.7:4.5)*r.slip+(r.auto?-.87*r.cross:a.rudder*v*.2));
  r.cross+=r.slip*h;
  const before=r.run;
  r.run-=v*h;r.dist+=v*h;
  if(deck&&r.armed&&Math.abs(r.cross)<6.8){
    for(const x of [18,13,8,3])if(before>=x&&r.run<=x)r.caught=true;
  }
  const brake=water?.014*v*v+.57:Math.min(16,r.normal)*(r.brake?.37:.027)+.0011*v*v;
  r.forward=Math.max(0,v-h*(brake+(r.caught?6.4:0)));
  a.bank*=Math.exp(-h*4);a.pitch*=Math.exp(-h*3);
  const p=station(b,r.run,r.gear-r.compression,r.cross);
  a.x=p.x;a.y=p.y;a.z=p.z;a.yaw=wrap(a.yaw+wrap(b.yaw-a.yaw)*Math.min(1,h*4));
  a.speed=b.speed+r.forward;a.climb=(b.heave||0)-r.vertical;
  if(r.run<f.bow+3||Math.abs(r.cross)>f.half-.5){
    a.health=clip(a.health-.14,.18,1);waveOff(r,'Выкат');return;
  }
  if(r.forward<.13){
    r.phase=r.kind==='strip'?'park':'taxi';r.elapsed=0;r.forward=0;
  }
}
