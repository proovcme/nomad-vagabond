// Coordinates in the moving landing frame. X increases astern, Z to starboard.
// Lengths in metres, velocities in m/s, forces integrated per kilogram.
import {steer,crab} from './autopilot.js';
import {clip,wrap,station,flyWing} from './cloudOcean.js';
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
    brake:false,armed:false,caught:false,elapsed:0,dist:0,impact:0,g:0,attempts:0,failed:'',auto:false,outbound:false,side:0};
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
  r.outbound=false;r.side=0;r.auto=auto;r.phase='join';r.caught=false;r.armed=auto;r.brake=auto;r.elapsed=0;r.failed='';
}
/** @param {Recovery} r @param {string} why */
export function waveOff(r,why){
  r.phase='climb';r.elapsed=0;r.attempts++;r.failed=why;r.caught=false;
}
/** @param {Wing} a @param {Recovery} r @param {Base} b @param {Air} wind @param {number} h
 * @param {number} area @param {number} span @param {boolean} glider */
export function approachPath(a,r,b,wind,h,area,span,glider){
  const f=fields[r.kind],track=relative(a,b,wind,r.gear);
  const deck=r.kind==='deck',strip=r.kind==='strip',x=track.x;
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw),omega=b.omega||0;
  const rho=1.225*Math.exp(-a.y/8500),mass=a.mass+a.payload;
  const head=wind.x*c-wind.z*s,cross=wind.x*s+wind.z*c;
  const level=deck?11:strip?37:17;
  const minimum=Math.sqrt(2*mass*9.81/(rho*area*1.04));
  const targetSpeed=Math.max(minimum,b.speed+(glider?19:f.approach)+head);
  const side=clip(-track.z*.52,-6,6)-omega*x-cross;
  const desired=b.yaw+Math.atan2(side,targetSpeed);
  const delta=wrap(desired-a.yaw);
  if(r.phase==='join'||r.phase==='align'){
    // Build separation astern before turning onto a wind-corrected localizer.
    // The deck continues to overtake us during that turn.
    const extra=deck?80:glider?100:560;
    const entry=f.entry+extra;
    if(!r.side){
      r.side=Math.sign(track.z)||1;
      r.outbound=x<entry;
    }
    const turnSpeed=Math.max(minimum*1.27,glider?24:deck?38:41);
    if(x>entry)r.outbound=false;
    const straight=!r.outbound&&Math.abs(track.z)<100&&Math.abs(delta)<.68;
    if(straight)r.phase='align';
    const target=straight?targetSpeed:turnSpeed;
    const lateral=clip(-track.z*.27,-target*.85,target*.85);
    const inbound=b.yaw+Math.asin(clip((lateral-cross)/target,-.94,.94));
    const course=r.outbound?crab(b.yaw+r.side*(deck?1.12:glider?3.12:2.85),target,wind):inbound;
    const reserve=glider?Math.max(0,(x-f.entry)*.082)+Math.abs(track.z)*.068+(r.outbound?66:0):0;
    steer(a,wind,h,area,span,glider,course,b.y+r.gear+level+reserve,target);
    r.elapsed+=h;
    if(!r.outbound&&x<=f.entry+Math.max(1,track.speed*h)){
      if(Math.abs(track.z)<f.half*.86&&Math.abs(track.slip)<f.side&&Math.abs(track.y-level)<9&&Math.abs(delta)<.33){
        r.phase='final';r.elapsed=0;
      }else if(!glider){waveOff(r,'Не вышли на створ');r.side=0}
    }
    return null;
  }
  const climb=r.phase==='climb';
  const glide=level/(f.entry-f.flare);
  const sink=clip((track.y-glide*(x-f.flare))*1.12+glide*track.speed,.83,strip?6:3.7);
  const demand=climb?6:(b.heave||0)-(track.y<(strip?8:3)?clip(sink*.32,.72,1.42):sink);
  const v=a.climb-wind.y,V=Math.hypot(a.speed,v),q=.5*rho*area*V*V;
  // Feed forward deck curvature and command a coordinated bank. The same
  // force integrator handles stick input, final, flare and missed approach.
  const rate=climb?0:(deck?clip((track.y-.35)/3.6,0,1):1)*clip(delta*1.35+omega*(1+track.speed/targetSpeed),-.24,.24);
  a.rudder=clip(-Math.atan(rate*V/9.81)/1.08,-.58,.58);
  const ay=clip((demand-a.climb)*1.7,-6,5);
  const cl=clip((9.81+ay)*mass*V/(Math.max(1,q*a.speed)*Math.cos(a.bank)),-.6,1.22);
  a.trim=clip(((cl-.31)/4.4-.054)/.27,-1,1);
  const drag=q*(.035+area*cl*cl/(Math.PI*.78*span*span));
  const ax=.7*(Math.hypot(targetSpeed,side)-a.speed)+9.81*v/V;
  a.throttle=glider?0:climb?1:clip((drag/mass+ax)/3.65,0,1);
  flyWing(a,wind,h,area,0,span,glider,x<f.aft?track.y+r.gear:Infinity);
  r.elapsed+=h;
  if(climb){
    if(r.elapsed>3){r.phase=r.auto?'join':'free';r.elapsed=0}
  }else if(x<f.bow+4||r.elapsed>35||track.y<-.6)waveOff(r,'Перелёт');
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
