import {LaneWatch} from './traffic.js';
// Sweep the full hull, including overhang at the bow and tail. The
// reserved strip includes maximum island drift and the train loading
// gauge. Its rising approaches give automatic traffic time to climb.
const hulls={
  supply:[-32,32,14,18,true],
  airship:[-72,72,21,32,false],
  akron:[-12,252,31,42,false],
  dreadnought:[-38,38,19,25,true]
};
export class RailAirspace{
  constructor(railways=[]){
    this.spans=[];this.watch=new LaneWatch();
    for(const r of railways)this.line(r.line,r.length,Math.max(0,r.length*r.grade)+16);
  }
  horizon({trains,staticTracks}){
    for(const {line} of trains.concat(staticTracks)){
      const scale=line.scaling.x;
      this.line(line,160*scale,19*scale);
    }
  }
  reserve(x,y,z,X,Y,Z,radius=44){
    const dx=X-x,dz=Z-z;
    this.spans.push({x,z,dx,dz,top:Math.max(y,Y)+6,radius,inv:1/(dx*dx+dz*dz||1)});
  }
  line(root,length,head){
    const {x,y,z}=root.position,a=root.rotation.y;
    this.reserve(x,y+head,z,x+length*Math.cos(a),y+head,z-length*Math.sin(a));
  }
  extend(path,chain,forts){
    const start=this.spans.length;
    let a=path.at(0);
    for(let i=24;i<path.length+24;i+=24){
      const b=path.at(Math.min(i,path.length));
      this.reserve(a[0],a[1]+18,a[2],b[0],b[1]+18,b[2],56);
      a=b;
    }
    const t=chain.traction;
    this.line(t.line,t.length,17);
    for(const d of chain.trials)this.line(d.bridge,d.length+24,14);
    for(const f of forts)this.mast(f.root,66,108);
    for(const w of t.towers)if(!w.high)this.mast(w.root,88,79);
    this.mast(t.high.root,348,192);
    return ()=>{this.spans.length=start};
  }
  mast(root,height,radius){
    const {x,y,z}=root.computeWorldMatrix(true).getTranslation();
    this.reserve(x,y+height,z,x,y+height,z,radius);
  }
  crossing(a,b,r,h){
    const ux=b.x-a.x,uz=b.z-a.z;
    for(const span of this.spans){
      const bottom=span.dx||span.dz?span.top-32:span.top-span.radius*2.4;
      if(Math.min(a.y,b.y)>span.top+h||Math.max(a.y,b.y)<bottom-h)continue;
      const radius=span.radius+r;
      if(Math.abs(a.x-span.x)>radius+Math.abs(ux)+Math.abs(span.dx)||
          Math.abs(a.z-span.z)>radius+Math.abs(uz)+Math.abs(span.dz))continue;
      const count=Math.ceil(Math.hypot(ux,uz)/Math.max(1,radius))||1;
      for(let i=0;i<=count;i++){
        const x=a.x-span.x+ux*i/count,z=a.z-span.z+uz*i/count;
        const t=Math.max(0,Math.min(1,(x*span.dx+z*span.dz)*span.inv));
        if((x-t*span.dx)**2+(z-t*span.dz)**2<radius*radius)return span;
      }
    }
  }
  route(root,r,h,gate,priority,deep){
    this.watch.route(root,this,r,h,gate,priority,deep);
  }
  guide(p,yaw,id,r=12,h=10){
    const [aft,bow,width,keel,axisZ]=hulls[id]||[0,0,r,h,false];
    const ux=axisZ?Math.sin(yaw):Math.cos(yaw),uz=axisZ?Math.cos(yaw):-Math.sin(yaw);
    let floor=p.y;
    for(const b of this.spans){
      const rise=b.top+keel-floor;
      if(rise<=0)continue;
      const radius=b.radius+width+9;
      const run=b.radius>150?630:b.radius>70?390:290;
      const approach=run+radius;
      const reach=approach+Math.max(-aft,bow);
      const x=p.x-b.x,z=p.z-b.z;
      if(Math.abs(x)>reach+Math.abs(b.dx)||Math.abs(z)>reach+Math.abs(b.dz))continue;
      // Samples <= 16 m apart. Extra 9 m covers the unsampled intervals.
      let min=approach*approach;
      for(let d=aft;d<bow+16;d+=16){
        const q=Math.min(d,bow),a=x+q*ux,c=z+q*uz;
        const t=Math.max(0,Math.min(1,(a*b.dx+c*b.dz)*b.inv));
        const dx=a-t*b.dx,dz=c-t*b.dz;
        min=Math.min(min,dx*dx+dz*dz);
      }
      const u=Math.max(0,Math.min(1,(approach-Math.sqrt(min))/run));
      // Attain the full clearance *before* entering the swept volume.
      const ceiling=b.top+keel;
      if(u>0)floor=Math.max(floor,(ceiling+150)*u*u*(3-2*u)-150);
    }
    const lift=floor-p.y;p.y=floor;
    return lift;
  }
}
