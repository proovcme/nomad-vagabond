// Swept envelopes for scheduled traffic. Routes supply a fresh, uncorrected
// position each frame. Keep speed estimates in that frame to avoid feedback.
const cell=v=>Math.floor(v/320);
const key=(x,z)=>x*65536+z;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export class LaneWatch{
  constructor(){
    this.cells=new Map();this.tracks=new Map();this.now=0;this.next=0;this.serial=0;
  }
  begin(time,routes,islands){
    this.now=time;
    if(this.map!==routes?.terrain){
      this.map=routes?.terrain;this.cells.clear();
      for(const b of this.map||[]){
        for(let x=cell(b.minX);x<=cell(b.maxX);x++)
          for(let z=cell(b.minZ);z<=cell(b.maxZ);z++){
            const id=key(x,z);
            if(!this.cells.has(id))this.cells.set(id,[]);
            this.cells.get(id).push(b);
          }
      }
    }
    this.dynamic=routes?.dynamic;
    this.islands=islands;
    if(time>=this.next){
      this.next=time+1;
      for(const [id,t] of this.tracks)if(time-t.seen>1||id.isDisposed?.())this.tracks.delete(id);
    }
  }
  terrain(p,r,h){
    const run=240+r;
    let floor=p.y;
    const test=b=>{
      if(floor>=b.top+h||p.y+h<b.bottom)return;
      const gap=Math.max(0,b.minX-p.x,p.x-b.maxX,b.minZ-p.z,p.z-b.maxZ)-r;
      if(gap<run)floor=Math.max(floor,p.y+(b.top+h-p.y)*smooth(1-gap/run));
    };
    const reach=run+r;
    for(let i=cell(p.x-reach);i<=cell(p.x+reach);i++)
      for(let j=cell(p.z-reach);j<=cell(p.z+reach);j++){
        const bucket=this.cells.get(key(i,j));
        if(bucket)for(const b of bucket)test(b);
      }
    if(this.dynamic)for(const b of this.dynamic)test(b);
    for(const island of this.islands||[]){
      if(!island.group)continue;
      const b=island.group.getAbsolutePosition(),top=b.y+36+h;
      if(top<=floor||b.y-116>p.y+h)continue;
      const gap=Math.hypot(p.x-b.x,p.z-b.z)-(island.radius||100)-r;
      if(gap<run)floor=Math.max(floor,p.y+(top-p.y)*smooth(1-gap/run));
    }
    return floor;
  }
  ceiling(p,r,h){
    let y=p.y;
    for(const island of this.islands||[]){
      if(!island.group)continue;
      const b=island.group.getAbsolutePosition(),bottom=b.y-116-h;
      const gap=Math.hypot(p.x-b.x,p.z-b.z)-(island.radius||100)-r;
      if(gap<160&&bottom<y)y=Math.min(y,p.y+(bottom-p.y)*smooth(1-gap/160));
    }
    return y;
  }
  // Estimate the time to closest approach in the relative horizontal frame.
  // Lower priority traffic gives way. Keep a fixed order for equal sizes.
  conflict(t,horizon=7){
    let ceiling=-Infinity;
    for(const [id,b] of this.tracks){
      if(id===t.skip||b===t||this.now-b.seen>.65||b.priority<t.priority||b.priority===t.priority&&t.n<b.n)continue;
      const x=b.x-t.x,z=b.z-t.z,u=b.vx-t.vx,v=b.vz-t.vz;
      const limit=t.r+b.r+4;
      if(Math.abs(x)>limit+horizon*Math.abs(u)||Math.abs(z)>limit+horizon*Math.abs(v))continue;
      const dt=Math.max(0,Math.min(horizon,-(u*x+v*z)/(u*u+v*v||1)));
      if((x+u*dt)**2+(z+v*dt)**2>limit*limit)continue;
      const y=b.y+b.offset+b.vy*dt;
      if(Math.abs(t.y+t.vy*dt-y)>t.h+b.h+10)continue;
      ceiling=Math.max(ceiling,y+t.h+b.h+7);
    }
    return ceiling;
  }
  track(id,p,r,h,priority){
    let t=this.tracks.get(id);
    if(!t){
      t={n:++this.serial,r,h,priority,x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,offset:0,at:this.now,next:0};
      this.tracks.set(id,t);
    }
    t.seen=this.now;
    const dt=this.now-t.at;
    if(dt>=.12){
      const k=dt>.65?0:1/dt;
      t.vx=(p.x-t.x)*k;t.vz=(p.z-t.z)*k;t.vy=(p.y-t.y)*k;
      t.x=p.x;t.y=p.y;t.z=p.z;t.at=this.now;
    }
    return t;
  }
  // Test along the actual railway curve, including the approaching nose.
  railLimit(id,path){
    const old=this.tracks.get(id);
    if(old&&this.now<old.next)return old.barrier;
    const [x,y,z]=path.running(id.x);
    const t=this.track(id,{x,y,z},9,5,4);
    t.next=this.now+.22;
    t.barrier=Infinity;t.rail=true;
    const reach=Math.min(id.remaining,Math.max(32,id.stopping+id.speed*2+18));
    for(const b of this.tracks.values()){
      if(b.rail||this.now-b.seen>.5||Math.abs(b.x-x)>reach+b.r||Math.abs(b.z-z)>reach+b.r)continue;
      for(let d=0;d<=reach;d+=5){
        const [u,v,w]=path.running(id.x+d*id.dir);
        if(Math.abs(b.y+b.offset-v)>b.h+4||Math.hypot(u-b.x,w-b.z)>b.r+5)continue;
        t.barrier=Math.min(t.barrier,Math.max(0,d-b.r-12));break;
      }
    }
    return t.barrier;
  }
  // The earthbound vehicle must wait at the crossing. It may never climb.
  blocked(id,p,r,h){
    const t=this.track(id,p,r,h,0);
    if(t.next>this.now)return t.wait;
    t.next=this.now+.15;t.wait=this.conflict(t,2)>-Infinity;
    return t.wait;
  }
  route(root,space,r,h,gate=1,priority=1,deep=false){
    if(!gate){this.tracks.delete(root);return}
    const p=root.position;
    let pos=p;
    if(root.parent){
      this.point??=new BABYLON.Vector3();
      pos=this.point;
      BABYLON.Vector3.TransformCoordinatesToRef(p,root.parent.computeWorldMatrix(),pos);
    }
    const t=this.track(root,pos,r,h,priority);
    if(t.next<=this.now){
      const y=pos.y;
      if(!deep)space.guide(pos,root.rotation.y,'traffic',r,h);
      const safe=deep?this.ceiling(pos,r,h):this.terrain(pos,r,h);
      pos.y=y;
      const crossing=this.conflict(t);
      if(!deep&&crossing>y){t.yield=crossing;t.until=this.now+1.6}
      t.target=Math.max(safe,t.until>this.now?t.yield:-Infinity)-y;
      t.next=this.now+.14;
    }
    const dt=t.last==null?Infinity:this.now-t.last;t.last=this.now;
    const delta=t.target*gate-t.offset;
    t.offset+=Math.max(-dt*12,Math.min(dt*17,delta));
    if(gate<1)t.offset=Math.min(t.offset,gate*Math.max(0,t.target+8));
    p.y+=t.offset;
  }
}
