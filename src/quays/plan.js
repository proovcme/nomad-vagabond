import {gate,clamp} from '../refit/passage.js';
import {deck} from '../content/cruiserHull.js';

export const front=4.8,bar=5.35,span=5.5;
export const roleFor=x=>x<0?'shop':'pub';
export function centre(a){
 if(a.arcadeZ!=null)return a.arcadeZ;
 // Survey the lip before extending the old pier. Neither end may overlap
 // the approach mast or put the floor below a tilted cliff.
 let z=a.end-13;
 for(;z>47;z-=2){
  let clear=true;
  for(let u=-13;u<=13&&clear;u+=2)for(let k=-6;k<=6;k+=2){
   const h=a.surface(gate+u,z+k);
   if(h!=null&&h>a.y+deck-.18){clear=false;break}
  }
  if(clear)break;
 }
 return a.arcadeZ=Math.max(47,z);
}
export function walkable(x,z){
 const u=Math.abs(x),v=Math.abs(z),d=u-front;
 if(v>span-.26)return u<=1.75;
 if(d<-.36)return true;
 if(d<=.42)return v<.99;
 if(d>=bar-.75||v>4.49)return false;
 if(d<1.53&&v>1.3)return false;
 if(v>2.05&&d<4.22)return false;
 return true;
}
export function onSquare(b){
 return b.port&&!b.port.station&&b.high&&Math.abs(b.z-centre(b.port))<=span;
}
export function approach(b,dt){
 const dx=b.errand*8.55+gate-b.x,dz=centre(b.port)-b.z;
 const u=Math.abs(dz)>.045?clamp(gate-b.x,-.4,.4):dx;
 const v=Math.abs(dz)>.045?dz:0;
 const d=Math.hypot(u,v),angle=Math.atan2(v,u)-b.yaw;
 b.yaw+=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-4*dt,4*dt);
 b.pitch+=(-.07-b.pitch)*Math.min(1,dt*6);
 if(!v&&d<.06){b.errand=0;return}
 const f=Math.min(1,dt*5.2/d);
 b.move(u*f,v*f,{});
}
