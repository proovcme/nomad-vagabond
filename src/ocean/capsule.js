import {clip} from '../sim/cloudOcean.js';
export const pressure=(y,qnh)=>qnh*(1-y/44330)**5.255;
export const altitude=(p,setting)=>44330*(1-(p/setting)**(1/5.255));
export const qnh=w=>1013.25-19*(w.storm||0);
export function setPressure(a,w,k){
  if(k==='baro')a.setting=Math.round(qnh(w)*10)/10;
  else a.setting=clip((a.setting??1013.25)+(k==='baro+'?1:-1),930,1060);
}
// Static capsule, calibrated leak and pitot tube. Adjusting the subscale
// moves the altimeter hands without a spurious pulse on the climb indicator.
export function sample(a,w,h){
  const p=pressure(a.y,qnh(w));
  const ground=a.linked||['park','roll','launch','backtrack','taxi'].includes(a.landing.phase);
  const u=ground?a.speed+w.x*Math.cos(a.yaw)-w.z*Math.sin(a.yaw):a.speed;
  const impact=.6125*(p/1013.25)/(1-a.y/44330)*(Math.max(0,u)**2+(a.climb-w.y)**2);
  const c=a.capsule??={p,leak:p,impact};
  c.p+=(p-c.p)*(1-Math.exp(-h/.23));
  c.leak+=(c.p-c.leak)*(1-Math.exp(-h/4));
  c.impact+=(impact-c.impact)*(1-Math.exp(-h/.36));
  return c;
}
