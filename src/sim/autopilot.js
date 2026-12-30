// PI energy control, coordinated turns and wind triangle. The only outputs
// to the flight model are control deflections and engine demand.
import {clip,wrap,flyWing} from './cloudOcean.js';
/** @typedef {import('./cloudOcean.js').Hull} Wing */
/** @typedef {import('./cloudOcean.js').Air} Air */
/** @param {Wing} a @param {number} area */
export function safeSpeed(a,area){
  return Math.sqrt(2*(a.mass+a.payload)*9.81*Math.exp(a.y/8500)/(1.225*area*1.04));
}
/** @param {number} course @param {number} speed @param {Air} w */
export function crab(course,speed,w){
  return course-Math.asin(clip((w.x*Math.sin(course)+w.z*Math.cos(course))/Math.max(1,speed),-.76,.76));
}
/** @param {Wing} a @param {Air} w @param {number} h @param {number} area @param {number} span
 * @param {boolean} glider @param {number} heading @param {number} altitude @param {number} demand */
export function steer(a,w,h,area,span,glider,heading,altitude,demand,lead=0){
  const u=Math.max(1,a.speed),v=a.climb-w.y,V=Math.hypot(u,v);
  const mass=a.mass+a.payload,q=.6125*Math.exp(-a.y/8500)*area*V*V;
  const min=safeSpeed(a,area),error=wrap(heading-a.yaw);
  const limit=Math.min(.99,Math.acos(clip(.92*(min/u)**2,0,1)));
  const bank=clip(-Math.atan((error*.81+lead)*u/9.81),-limit,limit);
  const speed=Math.max(demand,min/Math.sqrt(Math.cos(bank)));
  const climb=glider?clip(Math.min((altitude-a.y)*.28-1.1,(u-speed)*1.1-1),-8,4):
    clip(Math.min((altitude-a.y)*.36,(u-min)*1.8+1.6),-14,10);
  const ay=clip((climb-a.climb)*1.38,-7,6);
  const cl=clip(((9.81+ay)*mass*V/(Math.max(1,q*u)*Math.cos(a.bank)))-a.rpm*mass*3.65*Math.sin(a.alpha)/q,-.44,1.235);
  const drag=q*(.035+area*cl*cl/(Math.PI*.78*span*span));
  const ax=(speed-u)*.55+9.81*v/V;
  const power=3.65*a.health*Math.min(1,a.cruise/V);
  a.servo=clip(a.servo+h*clip(speed-u,-3,3)*.035,-.34,.34);
  a.throttle=glider?0:clip((drag/mass+ax+a.servo)/Math.max(.1,power),0,1);
  a.rudder=bank/1.08;
  a.trim=clip((cl-.5476)/1.188,-1,1);
  flyWing(a,w,h,area,0,span,glider);
}
