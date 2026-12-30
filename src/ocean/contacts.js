import {bounce,contact,cylinder,shape,pose} from '../sim/oceanContact.js';
import {airborne,rail,wings} from './register.js';
import {strip} from './airfield.js';


function hull(a){
  const radius=({dock:13,covert:17,shed:23,ball:2,phare:1})[a.id]||
    (airborne(a.id)?a.len*.074:Math.min(6.4,a.len*.083));
  return {...shape(a.len,radius,wings[a.id]),radius};
}
function paired(a,b){
  if(a.id==='hook'&&b.id==='covert')return a.y>b.y+16.9;
  if(a.id==='covert'&&b.id==='hook')return paired(b,a);
  if(a.id==='mayo'&&b.id==='mail')return b.y>a.y+3.5;
  if(a.id==='mail'&&b.id==='mayo')return paired(b,a);
  return false;
}
export class Traffic{
  constructor(boats){
    this.boats=boats;
    for(const a of boats){a.hull=hull(a);a.collisionUntil=0}
    this.obstacles=[];this.spans=[];
  }
  // Railway bounds are precomputed in the station's frame. Sources retain
  // their moving roots so a drifting island cannot leave its collider behind.
  locate(world,root){
    this.origin=root.position;this.watch=world.railAirspace?.watch;
    for(const v of world.islands||[]){
      if(v.group&&v.generated)this.obstacles.push({root:v.group,radius:v.radius||120,height:34,bottom:112});
    }
    this.obstacles.push({root:world.channel.yard.root,radius:103,height:58,bottom:118});
    for(const b of world.railAirspace?.spans||[])this.spans.push({...b,x:b.x-root.position.x,z:b.z-root.position.z});
  }
  solid(g){
    let hit=cylinder(g,-262,365,42,-25,159);
    if(hit)return hit;
    if(g.y+g.r>24&&g.y-g.r<44){
      const u=g.x-180,v=g.z-340,d=Math.hypot(u,v)||1;
      if(Math.abs(d-123)<g.r+4){
        hit=cylinder(g,180+123*u/d,340+123*v/d,3.8,24,44);if(hit)return hit;
      }
    }
    if(Math.abs(g.x-strip.x)<460+g.r&&Math.abs(g.z-strip.z)<32+g.r&&g.y<strip.y+g.r&&g.y+g.r>strip.y-13){
      const above=g.y>strip.y-6;
      return {x:0,y:above?1:-1,z:0,depth:above?strip.y+g.r-g.y:g.y+g.r-strip.y+13};
    }
    if(!this.origin)return;
    for(const b of this.obstacles){
      const p=b.root.getAbsolutePosition();
      if(Math.abs(g.x+this.origin.x-p.x)>b.radius+g.r)continue;
      hit=cylinder(g,p.x-this.origin.x,p.z-this.origin.z,b.radius,p.y-b.bottom,p.y+b.height);
      if(hit)return hit;
    }
    for(const b of this.spans){
      if(g.y-g.r>b.top||g.y+g.r<b.top-30)continue;
      const t=Math.max(0,Math.min(1,((g.x-b.x)*b.dx+(g.z-b.z)*b.dz)*b.inv));
      if(Math.abs(g.x-b.x-t*b.dx)>g.r+13)continue;
      hit=cylinder(g,b.x+t*b.dx,b.z+t*b.dz,Math.min(b.radius,13),b.top-30,b.top);
      if(hit)return hit;
    }
  }
  step(s,h){
    if(!h)return;
    if(this.watch&&!(this.nextReport>s.time)){
      this.nextReport=s.time+.2;
      for(const a of this.boats)if(!a.linked){
        const p=this.plot??={};
        p.x=a.x+this.origin.x;p.z=a.z+this.origin.z;p.y=a.y;
        this.watch.track(a,p,a.hull.extent,a.hull.radius+4,3);
      }
    }
    for(const a of this.boats){
      if(rail(a.id)||a.linked||a.towed||!a.manual&&!a.goal)continue;
      const plane=airborne(a.id);
      if(plane&&['taxi','backtrack','roll','launch','park'].includes(a.landing.phase))continue;
      const model=a.hull;
      pose(model,a);
      let normal,other;
      for(const b of this.boats){
        if(a===b||b.linked||paired(a,b))continue;
        if(a.goal==='fuel'&&b.id==='tanker'&&a.y<b.y-2.5)continue;
        const reach=model.extent+b.hull.extent;
        if(Math.abs(a.x-b.x)>reach||Math.abs(a.z-b.z)>reach||Math.abs(a.y-b.y)>reach)continue;
        pose(b.hull,b);
        for(const ga of model.spheres)for(const gb of b.hull.spheres){
          const n=contact(ga,gb);
          if(n&&(!normal||normal.depth<n.depth)){normal=n;other=b}
        }
      }
      for(const g of model.spheres){
        const n=this.solid(g);
        if(n&&(!normal||normal.depth<n.depth)){normal=n;other=null}
      }
      if(!normal)continue;
      const impact=bounce(a,normal,h);
      if(impact>3&&s.time>a.collisionUntil){
        a.collisionUntil=s.time+2;
        if(other)other.health=Math.max(.2,other.health-Math.min(.35,impact**2*.00087));
        if(s.a===a||s.a===other)s.log('Удар · '+(other?.title||'сооружение')+' · '+impact.toFixed(1)+' м/с',true);
      }
    }
  }
}
