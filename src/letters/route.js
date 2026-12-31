import {gate,clamp} from '../refit/passage.js';
import {deck} from '../content/cruiserHull.js';
import {centre} from '../quays/plan.js';
import {sites,halt} from './case.js';
// A siding suspended at the cold edge of the lower cloud current.
// Keep this survey out of the four factories' freight simulation.
export function siding(){
 const x=411,y=-92,z=-3690,end=67;
 const surface=(u,v)=>Math.abs(u-gate)<5.6&&v>=end-.4&&v<end+26?y+deck:null;
 return {id:halt,name:'Разъезд Ноль',x,y,z,end,face:1,angle:0,station:true,
  ox:x+gate,oy:y+deck,oz:z+end+15,radius:118,depth:54,
  box:{x:gate,y:y+deck,z:end+24.3},surface,
  blocked:(u,v)=>Math.abs(u-gate)>4.78||v>end+23.45,
  ground:(u,v)=>Math.abs(u-x-gate)<107&&Math.abs(v-z-end-18)<21?y+deck:null};
}
export function admit(p){
 if(p.sea!=='north'||!p.docket.connected||p.ports.some(a=>a.id===halt))return;
 p.ports.push(siding());
}
export function nearStand(b){
 return b.port&&sites[b.port.id]&&b.onBridge&&Math.hypot(b.x-gate-3.1,b.z-centre(b.port)-4.96)<2.78;
}
export function findStand(b,dt){
 const dz=centre(b.port)+2.62-b.z,dx=gate+3.1-b.x;
 const turning=Math.abs(dz)<.05&&Math.abs(dx)<.06;
 const u=Math.abs(dz)>.05?clamp(gate-b.x,-.4,.4):dx;
 const v=Math.abs(dz)>.05?dz:0;
 const diff=(turning?Math.PI/2:Math.atan2(v,u))-b.yaw;
 const angle=Math.atan2(Math.sin(diff),Math.cos(diff));
 b.yaw+=clamp(angle,-dt*4,dt*4);
 b.pitch+=(-.03-b.pitch)*Math.min(1,dt*8);
 if(turning){if(Math.abs(angle)<.03)b.errand=0;return}
 const f=Math.min(1,dt*5.2/Math.hypot(u,v));
 b.move(u*f,v*f,{});
}
