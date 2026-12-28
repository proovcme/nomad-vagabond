import {signed,azimuth} from '../sim/sight.js';
import {clamp} from '../rail/dispatch.js';
const rad=Math.PI/180;
export const strip={offset:-158,half:165,width:14,axle:1.55};
export function along(field,d,cross=0){
  const angle=field.heading*rad;
  return {x:field.x+d*Math.sin(angle)+cross*Math.cos(angle),z:field.z+d*Math.cos(angle)-cross*Math.sin(angle)};
}
export function approach(a,field){
  const s=Math.sin(field.heading*rad),c=Math.cos(field.heading*rad),x=a.x-field.x,z=a.z-field.z;
  return {d:x*s+z*c,side:x*c-z*s,agl:a.y-field.y-strip.axle};
}
export function park(a,f){
  Object.assign(a,along(f,12-strip.half),{heading:f.heading,speed:0,throttle:0,gear:true,ground:true,
    y:f.y+strip.axle,brake:false,fuel:370,landed:false,airborne:false});
}
export function roll(a,f,dt){
  const u=a.controls;
  a.y=f.y+strip.axle;
  a.throttle=clamp(a.throttle+u.power*.52*dt,0,1);
  a.speed=Math.max(0,a.speed+(a.throttle*5.45-.48-.018*a.speed-(a.brake?8:0))*dt);
  a.heading=signed(a.heading+u.roll*Math.min(9,a.speed)*dt);
  a.pitch=a.bank=a.climb=0;
  a.fuel=Math.max(0,a.fuel-dt*(.22+a.throttle));
  a.x+=Math.sin(a.heading*rad)*a.speed*dt;a.z+=Math.cos(a.heading*rad)*a.speed*dt;
  const {d,side}=approach(a,f);
  if(Math.abs(d)>strip.half||Math.abs(side)>strip.width-2)a.loss='Выкат за край полосы';
  else if(a.speed>=37&&u.pitch>0){
    a.ground=false;a.airborne=true;a.pitch=.13;a.y+=.16;
  }else if(a.airborne&&a.speed<.2){a.landed=true;a.speed=0;a.throttle=0}
}
export function touchdown(a,f,prev){
  const {d,side,agl}=approach(a,f);
  if(Math.abs(side)>strip.width||Math.abs(d)>strip.half||agl>0)return;
  const angle=Math.abs(signed(a.heading-f.heading));
  if(prev.y<f.y||!a.gear)a.loss=a.gear?'Столкновение с настилом':'Посадка без шасси';
  else if(a.climb< -5||Math.abs(a.bank)>.22||a.speed>48||Math.min(angle,180-angle)>14)
    a.loss='Жёсткая посадка';
  else{
    a.ground=true;a.y=f.y+strip.axle;a.pitch=a.bank=0;a.stall=false;
  }
}
// Fly a circuit south of the field and turn onto the reciprocal heading.
// The same cues are used by the relief pilot. The flight never snaps to a waypoint.
export function landingOrder(a,f,leg){
  const {side,d}=approach(a,f);
  if(!leg)leg=d>975&&Math.abs(side)<540?'заход':'круг';
  if(leg==='круг'&&d>1500)leg='заход';
  if(leg==='заход'&&d<1250&&d>700&&Math.abs(side)<175&&Math.abs(signed(a.heading-f.heading-180))<39)leg='прямая';
  if(leg==='прямая'&&d< -35)leg='круг';
  if(leg==='заход'&&d<660)leg='круг';
  const base=f.y+strip.axle;
  const target=leg==='круг'?along(f,1850,440):leg==='заход'?along(f,900):along(f,d-150);
  const heading=azimuth(a,target);
  const height=base+(leg==='прямая'?Math.max(-3,(d-203)*.061):leg==='заход'?58:98);
  return {leg,heading,height,range:Math.round(Math.hypot(target.x-a.x,target.z-a.z)),side,d};
}
