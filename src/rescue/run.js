// Local east/north metres in the western passage. Angles increase to starboard.
export const slot='nomad.fourth.v1';
export const origin=[-2060,-1320,155];
export const home={x:0,z:0,r:38,name:'Вахта'};
export const marks=[
  {x:244,z:-141,r:14,code:'.'},
  {x:500,z:-50,r:14,code:'..'},
  {x:451,z:246,r:14,code:'...'}
];
export const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const bearing=(a,b)=>wrap(Math.atan2(b.z-a.z,b.x-a.x)-a.yaw);
export function pulse(code,time){
  let t=time%4.8;
  for(const s of code){
    const len=s==='.'?.31:1.04;
    if(t<len)return true;
    t-=len+.26;
    if(t<0)return false;
  }
  return false;
}
function clear(p,q,r=q.r){
  const d=range(p,q);
  if(d>=r)return;
  const x=d?(p.x-q.x)/d:1,z=d?(p.z-q.z)/d:0;
  p.x=q.x+r*x;p.z=q.z+r*z;
  const v=Math.min(0,x*p.vx+z*p.vz);
  p.vx-=x*v;p.vz-=z*v;
}
export class Run {
  tug={x:16,z:38,yaw:0,vx:0,vz:0};
  boat={x:326,z:49,yaw:2.86,vx:0,vz:0,code:'-.-',r:18};
  phase='search';
  reply='';
  time=0;
  turn=0;
  get speed(){return Math.hypot(this.tug.vx,this.tug.vz)}
  get near(){return range(this.tug,this.boat)<48}
  get berth(){
    if(this.phase!=='tow'||this.speed>4)return null;
    for(const port of [home,marks[2]]){
      if(range(this.tug,port)<68&&range(this.boat,port)<90)return port;
    }
    return null;
  }
  signal(s){
    if(this.phase!=='search'||!this.near)return;
    this.reply+=s;
    if(this.reply.length===3){
      if(this.reply==='.-.')this.phase='alongside';
      else{this.reply='';return false}
    }
    return true;
  }
  act(){
    if(this.phase==='alongside'&&this.near&&this.speed<5){
      this.phase='tow';
      this.line=range(this.tug,this.boat);
    }else if(this.berth){
      this.result=this.berth===home?'dock':'light';
      this.phase='done';
    }
  }
  advance(dt,helm,thrust,brake,wind,currents){
    if(this.phase==='done')return;
    const a=this.tug,b=this.boat,tow=this.phase==='tow';
    // Substeps keep slack take-up and collision limits stable on slow frames.
    const steps=Math.ceil(dt*60),h=dt/steps;
    for(let i=0;i<steps;i++){
      this.time+=h;
      const v=thrust*(tow?17:28),response=1-Math.exp(-h*(brake?3.7:tow?.61:.91));
      this.turn+=(helm*(tow?.78:1.11)-this.turn)*(1-Math.exp(-h*6));
      a.yaw=wrap(a.yaw+this.turn*h);
      const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
      a.vx+=((brake?0:c*v+wind.x*.31)-a.vx)*response;
      a.vz+=((brake?0:s*v+wind.z*.31)-a.vz)*response;
      a.x+=a.vx*h;a.z+=a.vz*h;
      for(const [key,low,high] of [['x',-156,710],['z',-316,368]]){
        if(a[key]<low||a[key]>high){
          a[key]=Math.max(low,Math.min(high,a[key]));a['v'+key]=0;
        }
      }
      for(const mark of marks)clear(a,mark);
      clear(a,home);
      if(tow){
        this.line+=(30-this.line)*h*.9;
        // Tension acts only when the tow is stretched. Resist lateral slip.
        const d=range(a,b)||1,dx=(a.x-b.x)/d,dz=(a.z-b.z)/d;
        const out=(a.vx-b.vx)*dx+(a.vz-b.vz)*dz;
        const pull=d>this.line?Math.max(0,7*(d-this.line)+4*out):0;
        b.vx+=h*(pull*dx+.09*currents.x-.49*b.vx);
        b.vz+=h*(pull*dz+.09*currents.z-.49*b.vz);
        a.vx-=h*pull*dx*.24;a.vz-=h*pull*dz*.24;
        b.yaw+=wrap(Math.atan2(dz,dx)-b.yaw)*h*1.6;
      }else{
        // A fouled drogue still holds her in a wide circle.
        b.vx+=h*(.58*currents.x-.14*(b.x-326)-.66*b.vx);
        b.vz+=h*(.75*currents.z-.14*(b.z-49)-.66*b.vz);
        b.yaw=2.86-.28*Math.sin(this.time*.23);
      }
      b.x+=h*b.vx;b.z+=h*b.vz;
      for(const mark of marks)clear(b,mark);
      clear(b,home);
      if(tow)clear(b,a,18);else clear(a,b);
    }
  }
}
