// @ts-check
/** @typedef {import('./sight.js').Point} Point */
/** @typedef {Point & {yaw?:number}} Station */
/** @typedef {'works'|'command'} Building */
/** @typedef {{key:Building,name:string,x:number,z:number,halfX:number,halfZ:number,height:number}} Footprint */
/** @typedef {Point & {vx:number,vy:number,vz:number}} Falling */

// The plot reference is 33 m above the sector deck. Keep the footprints
// available even when Babylon hasn't needed to build the distant district.
/** @type {Footprint[]} */
export const buildings=[
  {key:'works',name:'Цех',x:13,z:-6,halfX:6.3,halfZ:3.805,height:5.72},
  {key:'command',name:'КП',x:-7,z:-6,halfX:7,halfZ:4.5,height:6.46}
];
export const datum=33;
/** @param {Station} site @param {Footprint} part */
export function roof(site,part){
  const c=Math.cos(site.yaw||0),s=Math.sin(site.yaw||0);
  return {x:site.x+c*part.x+s*part.z,z:site.z-s*part.x+c*part.z,y:site.y-datum+part.height};
}

/** @param {Falling} body @param {number} dt @param {Point|undefined} air */
export function fall(body,dt,air){
  const drag=.044,decay=Math.exp(-drag*dt),travel=(1-decay)/drag;
  const x=air?.x||0,z=air?.z||0;
  body.x+=x*dt+(body.vx-x)*travel;body.vx=x+(body.vx-x)*decay;
  body.z+=z*dt+(body.vz-z)*travel;body.vz=z+(body.vz-z)*decay;
  body.y+=(body.vy-4.905*dt)*dt;body.vy-=9.81*dt;
}

// Segment vs the whole rotated building, including gables and side walls.
/** @param {Point} a @param {Point} b @param {Station} site @param {Footprint} part */
export function contact(a,b,site,part){
  const c=Math.cos(site.yaw||0),s=Math.sin(site.yaw||0);
  const x=a.x-site.x,z=a.z-site.z,dx=b.x-a.x,dz=b.z-a.z;
  let enter=0,exit=1;
  for(const [p,v,r] of [
    [x*c-z*s-part.x,dx*c-dz*s,part.halfX],
    [a.y-site.y+datum-part.height/2,b.y-a.y,part.height/2],
    [x*s+z*c-part.z,dx*s+dz*c,part.halfZ]
  ]){
    if(Math.abs(v)<1e-8){if(Math.abs(p)>r)return Infinity;continue}
    const l=(-r-p)/v,h=(r-p)/v;
    enter=Math.max(enter,Math.min(l,h));exit=Math.min(exit,Math.max(l,h));
    if(enter>exit)return Infinity;
  }
  return enter;
}
