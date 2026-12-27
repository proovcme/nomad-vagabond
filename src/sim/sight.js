// @ts-check
/** @typedef {{x:number,y:number,z:number}} Point */
/** @typedef {Point & {name:string,rx:number,ry:number,rz:number,yaw:number}} Rock */
/** @typedef {{source:string,at:number,bearing:number,x:number,z:number}} Fix */
/** The whole segment in the local unit sphere of each moving island.
 * @param {Point} a @param {Point} b @param {Rock[]} islands */
export function shadow(a,b,islands){
  let nearest=1,name='';
  for(const p of islands){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    const x=((a.x-p.x)*c-(a.z-p.z)*s)/p.rx,z=((a.x-p.x)*s+(a.z-p.z)*c)/p.rz,y=(a.y-p.y)/p.ry;
    const dx=((b.x-a.x)*c-(b.z-a.z)*s)/p.rx,dz=((b.x-a.x)*s+(b.z-a.z)*c)/p.rz,dy=(b.y-a.y)/p.ry;
    const u=dx*dx+dy*dy+dz*dz,v=x*dx+y*dy+z*dz;
    const det=v*v-u*(x*x+y*y+z*z-1);
    if(u===0||det<0)continue;
    const root=Math.sqrt(det),entry=(-v-root)/u;
    if(entry<nearest&&root>v){nearest=entry;name=p.name}
  }
  return name;
}
/** Bearing from station zero, clockwise in the local plotting grid.
 * @param {Pick<Point,'x'|'z'>} a @param {Pick<Point,'x'|'z'>} b */
export function azimuth(a,b){return Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI}
/** @param {number} n */
export function signed(n){return (n%360+540)%360-180}
/** A mirror has no range. Compare its old bearing with a radar return
 * projected back to the emission time, never to the time of receipt.
 * @param {Fix} fix @param {Pick<Fix,'at'|'bearing'|'source'>} report @param {Point} mirror @param {number} speed */
export function agrees(fix,report,mirror,speed){
  return report.source!==fix.source&&Math.abs(report.at-fix.at)<16&&
    Math.abs(signed(azimuth(mirror,{x:fix.x,z:fix.z+(fix.at-report.at)*speed})-report.bearing))<7;
}
