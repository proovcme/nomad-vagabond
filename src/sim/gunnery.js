// @ts-check
/** @typedef {import('./sight.js').Point} Point */
/** @typedef {Point & {yaw:number}} Pose */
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
  const c=Math.cos(after.yaw),s=Math.sin(after.yaw);
  const x=start.x-before.x,y=start.y-before.y,z=start.z-before.z;
  const dx=end.x-after.x-x,dy=end.y-after.y-y,dz=end.z-after.z-z;
  if(Math.abs(x)>Math.abs(dx)+21||Math.abs(y)>Math.abs(dy)+5||Math.abs(z)>Math.abs(dz)+21)return null;
  let t=Infinity,part='';
  for(const [name,px,py,pz,rx,ry,rz] of fighter?owl:raven){
    const u=(x*c-z*s-px)/rx,v=(y-py)/ry,w=(x*s+z*c-pz)/rz;
    const a=(dx*c-dz*s)/rx,b=dy/ry,d=(dx*s+dz*c)/rz;
    const A=a*a+b*b+d*d,B=u*a+v*b+w*d,C=u*u+v*v+w*w-1,D=B*B-A*C;
    if(D<0||A===0)continue;
    const q=C<=0?0:(-B-Math.sqrt(D))/A;
    if(q>=0&&q<=1&&q<t){part=name;t=q}
  }
  return part?{t,part}:null;
}
/** @param {Round} p @param {number} dt */
export function advanceRound(p,dt){
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt-4.905*dt*dt;
  const drag=Math.exp(-.32*dt);
  p.vx*=drag;p.vz*=drag;p.vy=(p.vy-9.81*dt)*drag;p.time+=dt;
}
