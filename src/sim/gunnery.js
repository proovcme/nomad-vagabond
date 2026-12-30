// @ts-check
/** @typedef {import('./sight.js').Point} Point */
/** @typedef {Point & {yaw:number,bank?:number,pitch?:number}} Pose */
/** @typedef {Point & {vx:number,vy:number,vz:number,time:number,enemy:boolean}} Round */

// Model coordinates: metres aft of the spinner, vertical, starboard.
// Resolve the first intersection in the moving target's own frame.
/** @type {Array<[string,number,number,number,number,number,number]>} */
const raven=[
  ['мотор',5,.1,-4,2.7,1.05,1.08],['мотор',5,.1,4,2.7,1.05,1.08],
  ['стрелок',10,1.3,0,1.15,.85,1],
  ['бак',6.6,.18,0,2.1,.95,3.15],['крыло',6.6,.65,0,2.3,.73,13.65],
  ['хвост',16,1,0,2,2.5,.67],['хвост',16,.25,0,1.6,.41,4.9],
  ['корпус',8.8,.05,0,9,1.14,1.18]
];
/** @type {typeof raven} */
const owl=[
  ['мотор',.5,0,0,.79,.78,.78],['бак',1.45,0,0,.64,.65,.6],
  ['крыло',1.8,-.17,0,1.2,.37,4.55],['хвост',5.3,.32,0,.8,.93,.49],
  ['корпус',2.92,.1,0,2.55,.65,.63]
];
/** @param {Point} start @param {Point} end @param {Point} before @param {Pose} after @param {boolean} fighter */
export function strike(start,end,before,after,fighter){
  const x=start.x-before.x,y=start.y-before.y,z=start.z-before.z;
  const dx=end.x-after.x-x,dy=end.y-after.y-y,dz=end.z-after.z-z;
  if(Math.abs(x)>Math.abs(dx)+21||Math.abs(y)>Math.abs(dy)+21||Math.abs(z)>Math.abs(dz)+21)return null;
  // Inverse of the displayed airframe rotation Y(yaw) X(bank) Z(pitch).
  const c=Math.cos(after.yaw),s=Math.sin(after.yaw);
  const cb=Math.cos(after.bank||0),sb=Math.sin(after.bank||0);
  const cp=Math.cos(after.pitch||0),sp=Math.sin(after.pitch||0);
  const xf=x*c-z*s,zf=x*s+z*c,yf=y*cb+zf*sb;
  const u0=xf*cp+yf*sp,v0=yf*cp-xf*sp,w0=zf*cb-y*sb;
  const tx=dx*c-dz*s,tz=dx*s+dz*c,ty=dy*cb+tz*sb;
  const du=tx*cp+ty*sp,dv=ty*cp-tx*sp,dw=tz*cb-dy*sb;
  let t=Infinity,part='',side=0;
  for(const [name,px,py,pz,rx,ry,rz] of fighter?owl:raven){
    const u=(u0-px)/rx,v=(v0-py)/ry,w=(w0-pz)/rz;
    const a=du/rx,b=dv/ry,d=dw/rz;
    const A=a*a+b*b+d*d,B=u*a+v*b+w*d,C=u*u+v*v+w*w-1,D=B*B-A*C;
    if(D<0||A===0)continue;
    const q=C<=0?0:(-B-Math.sqrt(D))/A;
    if(q>=0&&q<=1&&q<t){part=name;t=q;side=Math.sign(pz)}
  }
  return part?{t,part,side}:null;
}
/** @param {Round} p @param {number} dt */
export function advanceRound(p,dt){
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt-4.905*dt*dt;
  const drag=Math.exp(-.32*dt);
  p.vx*=drag;p.vz*=drag;p.vy=(p.vy-9.81*dt)*drag;p.time+=dt;
}
