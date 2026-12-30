import {clip} from './cloudOcean.js';
/** @typedef {{x:number,y:number,z:number,r:number}} Ball */
/** @typedef {{id:string,x:number,y:number,z:number,yaw:number,bank:number,pitch:number,len:number,health:number,speed:number,climb:number}} Body */
/** @typedef {{local:Ball[],spheres:Ball[],extent:number}} Shape */
/** @param {number} x @param {number} y @param {number} z @param {number} r */
const sphere=(x,y,z,r)=>({x,y,z,r});
/** Build once. Both the undercarriage and slender wingtips need samples.
 * @param {number} l @param {number} radius @param {number} span @returns {Shape} */
export function shape(l,radius,span=0){
  const local=[],extent=Math.max(l,span)*.55+radius;
  const n=Math.max(2,Math.ceil(l/radius));
  for(let i=0;i<n;i++){
    const u=(i+.5)/n-.5;
    local.push(sphere(l*u,0,0,radius*Math.min(1,1.56-2.25*Math.abs(u))));
  }
  if(span){
    const r=Math.max(.56,span*.033),count=Math.ceil(span*.5/(r*1.35));
    for(let i=1;i<=count;i++)for(const sign of [-1,1]){
      const t=i/count;
      local.push(sphere(l*(span>100?.55*t-.08:-.075),span*.032*t,sign*t*span*.485,r));
    }
  }
  return {local,spheres:local.map(b=>({...b})),extent};
}
/** @param {Shape} hull @param {Body} a */
export function pose(hull,a){
  const c=Math.cos(a.yaw),s=Math.sin(a.yaw),p=Math.sin(a.pitch),q=Math.cos(a.pitch),u=Math.sin(a.bank),v=Math.cos(a.bank);
  for(let i=0;i<hull.local.length;i++){
    const b=hull.local[i],g=hull.spheres[i],x=q*b.x-p*b.y,y=b.x*p+q*b.y,z=b.z*v+y*u;
    g.x=a.x+c*x+s*z;g.y=a.y+y*v-b.z*u;g.z=a.z+c*z-s*x;
  }
}
/** @param {Ball} a @param {Ball} b */
export function contact(a,b){
  const x=a.x-b.x,y=a.y-b.y,z=a.z-b.z,r=a.r+b.r,d2=x*x+y*y+z*z;
  if(d2>=r*r)return;
  const d=Math.sqrt(d2);
  return {x:d?x/d:0,y:d?y/d:1,z:d?z/d:0,depth:r-d};
}
/** @param {Ball} a @param {number} x @param {number} z @param {number} radius @param {number} floor @param {number} top */
export function cylinder(a,x,z,radius,floor,top){
  if(a.y+a.r<floor||a.y-a.r>top)return;
  const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz),depth=a.r+radius-d;
  if(depth<=0)return;
  const cap=top+a.r-a.y,bottom=a.y+a.r-floor;
  if(cap<=depth||bottom<=depth)return {x:0,y:cap<bottom?1:-1,z:0,depth:Math.min(cap,bottom)};
  return {x:d?dx/d:1,y:0,z:d?dz/d:0,depth};
}
/** @param {Body} a @param {{x:number,y:number,z:number,depth:number}} n @param {number} h */
export function bounce(a,n,h){
  const c=Math.cos(a.yaw),s=Math.sin(a.yaw),axis=-n.x*c+n.z*s;
  const closing=Math.max(0,-(a.speed*axis+a.climb*n.y));
  const move=n.depth+.012;
  a.x+=n.x*move;a.y+=n.y*move;a.z+=n.z*move;
  a.speed+=1.13*closing*axis;a.climb+=1.13*closing*n.y;
  a.health=clip(a.health-Math.min(.58,Math.max(0,closing-2.3)**2*.0018),.16,1);
  a.speed*=Math.exp(-h*1.3);
  return closing;
}
