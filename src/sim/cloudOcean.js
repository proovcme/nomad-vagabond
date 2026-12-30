// Port-Aval test range. SI. Heading 0 points along -X. Height is measured
// from the archipelago datum, not from the moving condensation front.
/** @param {number} v @param {number} lo @param {number} hi */
export const clip=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
/** @param {number} v */
export const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
/** @typedef {{x:number,y:number,z:number}} Point */
/** @typedef {Point & {yaw:number,speed:number}} Track */
/** @typedef {{x:number,y:number,z:number,storm:number}} Air */
/** @param {Point} a @param {Point} b */
export const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
/** @param {Point} a @param {Point} b */
export const bearing=(a,b)=>Math.atan2(b.z-a.z,a.x-b.x);
/** @param {Track} a @param {number} x @param {number} y @param {number} z */
export function station(a,x,y,z){
  return {x:a.x+x*Math.cos(a.yaw)+z*Math.sin(a.yaw),y:a.y+y,z:a.z-x*Math.sin(a.yaw)+z*Math.cos(a.yaw),yaw:a.yaw,speed:a.speed};
}
/** @param {Track} p @param {number} mass @param {number} cruise */
export function hullState(p,mass,cruise){
  return {...p,mass,cruise,payload:0,ballast:0,throttle:0,rudder:0,turn:0,climb:0,bank:0,
    pitch:0,rpm:0,charge:100,health:1,lamp:false,blows:2,trim:0,stress:0};
}
/** @typedef {ReturnType<typeof hullState>} Hull */
/** @param {Hull} a @param {Air} w @param {number} h @param {number} top @param {boolean} diving */
export function navigate(a,w,h,top,diving){
  const mass=a.mass+a.payload+a.ballast,ratio=a.mass/mass;
  const depth=Math.max(0,top-a.y),shear=1+depth/180;
  const live=a.charge>0?a.health:0;
  a.rpm+=(a.throttle*live-a.rpm)*(1-Math.exp(-h*.68));
  const cross=w.x*Math.sin(a.yaw)+w.z*Math.cos(a.yaw);
  a.turn+=(a.rudder*(.12+Math.abs(a.speed)*.011)*ratio-a.turn)*h*1.35;
  a.yaw=wrap(a.yaw+a.turn*h);
  const drag=a.speed*(Math.abs(a.speed)+3);
  a.speed+=h*ratio*(a.rpm*a.cruise*(a.cruise+3)-drag*shear)*.014;
  // Condensate tanks and reversible lift screws. Residual displacement
  // increases in the denser lower layer. Trim sets blade pitch.
  const buoyancy=9.81*((a.mass*(1+depth*.00065)-mass)/mass);
  const lift=live*a.trim*(diving?4.8:3.4)*ratio;
  a.climb+=h*(buoyancy+lift+.18*w.y-.36*a.climb-.017*a.climb*Math.abs(a.climb));
  a.y+=h*a.climb;
  if(a.y< -340||a.y>175){a.y=clip(a.y,-340,175);a.climb=0}
  const drift=.07*shear*(1+.6*w.storm);
  a.x+=h*(-Math.cos(a.yaw)*a.speed+w.x*drift);
  a.z+=h*(Math.sin(a.yaw)*a.speed+w.z*drift);
  a.bank=clip(-a.turn*a.speed/16+.003*cross,-.35,.35);
  a.pitch=clip(-.018*a.climb,-.2,.2);
  a.stress=Math.max(0,depth-143)*.0004+Math.max(0,Math.abs(a.climb)-8)*.003;
  a.health=clip(a.health-h*a.stress,.26,1);
  a.charge=Math.max(0,a.charge-h*(.022+.18*Math.abs(a.rpm)**3+.12*a.trim*a.trim+(a.lamp?.19:0)));
  if(!a.charge)a.lamp=false;
}
/** @param {Hull} a @param {Point} p @param {number} top @param {Air} w */
export function pilot(a,p,top,w){
  const d=range(a,p),delta=wrap(bearing(a,p)-a.yaw);
  a.rudder=d<5?0:clip(delta*2.7-a.turn*1.8,-1,1);
  const goal=Math.min(a.cruise,Math.max(0,(d-7)*.32))*Math.max(0,Math.cos(delta));
  a.throttle=clip((goal-a.speed)*.38+goal*(goal+3)/(a.cruise*(a.cruise+3)),-.6,1);
  const load=(a.payload+a.ballast)/a.mass;
  a.trim=clip((p.y-a.y)*.075-a.climb*.29+2.35*(load-Math.max(0,top-a.y)*.00065)-.04*w.y,-1,1);
}
/** @param {Hull} a @param {Air} w @param {number} h @param {number} wing @param {number} pull */
export function flyWing(a,w,h,wing,pull){
  const mass=a.mass+a.payload;
  const rho=1.225*Math.exp(-a.y/8500),q=.5*rho*a.speed*a.speed*wing;
  a.bank+=(a.rudder*1.08-a.bank)*(1-Math.exp(-h*2.1));
  const gamma=Math.atan2(a.climb-w.y,Math.max(1,a.speed));
  const alpha=.054+a.trim*.27;
  const stall=clip((alpha-.22)/.12,0,1);
  const cl=clip(.31+4.4*alpha,-.85,1.3)*(1-.65*stall);
  const drag=q*(.038+.062*cl*cl+.25*stall);
  const thrust=a.charge>0?a.throttle*mass*3.35*a.health:0;
  a.speed=clip(a.speed+h*((thrust+pull-drag)/mass-9.81*Math.sin(gamma)),3,117);
  a.climb=clip(a.climb+h*(q*cl*Math.cos(a.bank)/mass-9.81-.48*(a.climb-w.y)),-36,25);
  a.yaw=wrap(a.yaw-h*q*cl*Math.sin(a.bank)/mass/Math.max(a.speed,8));
  a.pitch=-gamma-alpha;
  a.x+=h*(w.x-a.speed*Math.cos(a.yaw));a.z+=h*(w.z+a.speed*Math.sin(a.yaw));a.y+=h*a.climb;
  a.charge=Math.max(0,a.charge-h*thrust/mass*.16);
  a.stress=stall;
}
/** @param {Hull} a @param {Track} b @param {Air} w */
export function approach(a,b,w){
  const vx=b.speed*Math.cos(b.yaw)-a.speed*Math.cos(a.yaw)+w.x;
  const vz=a.speed*Math.sin(a.yaw)-b.speed*Math.sin(b.yaw)+w.z;
  const angle=b.speed<1?0:Math.abs(wrap(a.yaw-b.yaw)),speed=Math.hypot(vx,vz);
  const distance=range(a,b),height=Math.abs(a.y-b.y);
  return {distance,height,speed,angle,ready:distance<13&&height<2.8&&speed<7&&angle<.47&&Math.abs(a.climb)<2.9&&Math.abs(a.bank)<.28};
}
/** @param {number} length @param {number} out @param {number} separationRate */
export const tension=(length,out,separationRate)=>length<=out?0:Math.max(0,850*(length-out)+190*separationRate);
