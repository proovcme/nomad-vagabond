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
  const {head,cross}=windAxes(f,a.heading),wet=f.wet||0;
  // Wheels measure ground speed. Rotation depends on airflow over the wing.
  const drag=.018*Math.max(0,a.speed+head);
  a.speed=Math.max(0,a.speed+(a.throttle*5.45-.48-drag-(a.brake?8*(1-.41*wet):0))*dt);
  a.ias=Math.max(0,a.speed+head);
  a.heading=signed(a.heading+u.roll*Math.min(9,a.speed)*dt);
  a.pitch=a.bank=a.climb=0;
  a.fuel=Math.max(0,a.fuel-dt*(.22+a.throttle));
  const sideSlip=cross*Math.min(1,a.speed/37)*(.022+.058*wet);
  const sn=Math.sin(a.heading*rad),cs=Math.cos(a.heading*rad);
  a.x+=(sn*a.speed+cs*sideSlip)*dt;a.z+=(cs*a.speed-sn*sideSlip)*dt;
  const {d,side}=approach(a,f);
  if(Math.abs(d)>strip.half||Math.abs(side)>strip.width-2)a.loss='Выкат за край полосы';
  else if(a.ias>=37&&u.pitch>0){
    a.speed=a.ias;
    a.ground=false;a.airborne=true;a.pitch=.13;a.y+=.16;
  }else if(a.airborne&&a.speed<.2){a.landed=true;a.speed=0;a.throttle=0}
}
export function touchdown(a,f,prev){
  const {d,side,agl}=approach(a,f);
  if(Math.abs(side)>strip.width||Math.abs(d)>strip.half||agl>0)return;
  const angle=Math.abs(signed(a.heading-f.heading));
  const track=f.heading+(angle>90?180:0),{head,cross}=windAxes(f,track,f.air);
  const yaw=(a.heading-track)*rad;
  const forward=a.speed*Math.cos(yaw)-head,drift=a.speed*Math.sin(yaw)+cross;
  // Judge alignment by ground track. The nose may be pointed into wind.
  const skew=Math.abs(Math.atan2(drift,forward)/rad);
  if(prev.y<f.y||!a.gear)a.loss=a.gear?'Столкновение с настилом':'Посадка без шасси';
  else if(a.climb< -5||Math.abs(a.bank)>.22||a.speed>48||skew>14||Math.min(angle,180-angle)>29)
    a.loss='Жёсткая посадка';
  else{
    // Tyres bring the aircraft onto the runway axis after the crab.
    a.ias=a.speed;a.speed=forward;
    a.heading=signed(track);
    a.ground=true;a.y=f.y+strip.axle;a.pitch=a.bank=0;a.stall=false;
  }
}
// Fly a circuit south of the field and turn onto the reciprocal heading.
// The same cues are used by the relief pilot. The flight never snaps to a waypoint.
export function landingOrder(a,f,leg){
  const {side,d}=approach(a,f);
  if(!leg)leg=d>975&&Math.abs(side)<540?'заход':'круг';
  if(leg==='круг'&&d>2120)leg='заход';
  if(leg==='заход'&&d<1250&&d>700&&Math.abs(side)<175&&Math.abs(signed(a.heading-f.heading-180))<39)leg='прямая';
  if(leg==='прямая'&&d< -35)leg='круг';
  if(leg==='заход'&&d<850)leg='круг';
  const base=f.y+strip.axle;
  const target=leg==='круг'?along(f,2460,660):leg==='заход'?along(f,d-380):along(f,d-150);
  const course=azimuth(a,target);
  // Intercept the centreline using wind at the aeroplane. A moving
  // squall may already have cleared the aerodrome a kilometre ahead.
  const cross=windAxes(f,course,f.air).cross;
  const heading=signed(course-Math.asin(clamp(cross/Math.max(32,a.speed),-.65,.65))/rad);
  const height=base+(leg==='прямая'?Math.max(-3,(d-203)*.061):leg==='заход'?58:98);
  return {leg,heading,height,range:Math.round(Math.hypot(target.x-a.x,target.z-a.z)),side,d};
}

// Wind is a velocity towards +x/+z in the same chart as the fighter.
export function windAxes(f,heading=f.heading,w=f.wind){
  const u=heading*rad;
  if(!w)return {head:0,cross:0};
  return {head:-w.x*Math.sin(u)-w.z*Math.cos(u),cross:w.x*Math.cos(u)-w.z*Math.sin(u)};
}
export function windReport(f){
  const {head,cross}=windAxes(f);
  return (head>=0?'Встречный ':'Попутный ')+Math.abs(head).toFixed(1)+' · снос '+(cross<0?'← ':'→ ')+Math.abs(cross).toFixed(1)+' м/с'+(f.wet>.18?' · мокро':'');
}
