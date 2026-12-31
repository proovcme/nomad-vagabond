// A game-scale weather field. X/Z are world metres, Y is chart altitude.
// Analytical sampling lets a paused camera, flight and a 16x clock see the
// same front without stepping a fluid grid or accumulating integration error.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const bell=x=>Math.exp(-x*x);
export const spacing=9200;
const wrap=x=>x-spacing*Math.floor(x/spacing+.5);

export class ChannelAir {
  constructor(islands,origin,eastX,eastZ,seed=''){
    this.origin=origin;
    this.eastX=eastX;this.eastZ=eastZ;
    this.islands=islands;
    let h=17;
    for(const c of seed)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
    this.phase=h%628*.01;
  }
  static fromWorld(world){
    const [ex,minusEz]=world.northern?[1,0]:world.channel.toChart(1,0);
    const islands=world.islands.filter(i=>i.group&&i.generated?.geometry).map(i=>{
      const g=i.generated.geometry,root=i.group,angle=root.rotation.y;
      return {name:i.name,outline:g.top.positions,segments:g.segments,p:root.position,rx:g.radiusX,rz:g.radiusZ,depth:g.depth||96,
        top:i.topY||4,c:Math.cos(angle),s:Math.sin(angle)};
    });
    return new ChannelAir(islands,world.northern?world.northOrigin:world.industrialIsland.group.position,ex,-minusEz,world.seedStr);
  }
  chart(p){
    const x=p.x-this.origin.x,z=p.z-this.origin.z;
    return [x*this.eastX+z*this.eastZ,z*this.eastX-x*this.eastZ];
  }
  point(e,n,y){
    return {x:this.origin.x+this.eastX*e-this.eastZ*n,y,z:this.origin.z+this.eastZ*e+this.eastX*n};
  }
  front(t,n){
    return -1710+(this.frontOffset||0)+t*11.5+105*Math.sin(n*.0028+t*.009+this.phase);
  }
  // Observer weather control moves the entire front. Ports, pilots and
  // cloud layers continue to sample it independently at their own positions.
  bringFront(p,t){
    const [e,n]=this.chart(p);
    this.frontOffset=(this.frontOffset||0)+e-this.front(t,n)-86;
  }
  sample(p,t,out={}){
    const [e,n]=this.chart(p),h=p.y;
    const distance=wrap(e-this.front(t,n));
    const cloud=bell(distance/430),squall=bell(distance/229);
    const wave=Math.sin(n*.005+this.phase+t*.033);
    const gust=bell(distance/198)*(.66+.22*Math.sin(t*1.14+n*.017)+.12*Math.sin(t*2.7-e*.05));
    const base=gust*17+5.1+1.25*wave+8.8*squall+clamp(h/280,-.6,2.1);
    const angle=.13+.33*Math.sin(.019*t+this.phase+n*.002)+.38*cloud+.34*gust*Math.sin(t*.68+n*.014);
    const dx=Math.cos(angle)*this.eastX-Math.sin(angle)*this.eastZ;
    const dz=Math.cos(angle)*this.eastZ+Math.sin(angle)*this.eastX;
    let shelter=0,up=0,wake=0,side=0;
    for(const i of this.islands){
      const x=p.x-i.p.x,z=p.z-i.p.z,y=h-i.p.y-i.top;
      if(Math.abs(y)>360||Math.abs(x)>950||Math.abs(z)>950)continue;
      // Along-wind and cross-wind supports of each rotated island footprint.
      const u=dx*i.c-dz*i.s,v=dx*i.s+dz*i.c;
      const length=Math.hypot(i.rx*u,i.rz*v),width=Math.hypot(i.rz*u,i.rx*v);
      const a=(x*dx+z*dz)/length,b=(z*dx-x*dz)/width;
      const liftBand=bell(b*1.22)*bell((y-14)/(68+.38*i.depth));
      const lee=bell((a-1.42)/.88)*liftBand;
      const crest=bell((a+1.04)/.5)*liftBand;
      const edge=bell(a*.86)*bell((Math.abs(b)-.97)/.44)*bell(y/135);
      shelter+=.53*lee-.14*edge;
      up+=.53*crest-.32*lee;
      side+=.32*edge*b;
      wake+=lee;
    }
    const eddy=Math.sin(e*.035+n*.009-t*1.27)*Math.cos(n*.043+t*.63+h*.021);
    const rough=clamp(.065+.78*wake+.36*squall+.53*gust,0,1);
    const speed=base*clamp(1-shelter,.35,1.3)+rough*2.7*eddy;
    const cross=base*side+rough*2.6*Math.sin(t*.89+n*.065);
    out.x=speed*dx-cross*dz;
    out.z=speed*dz+cross*dx;
    out.y=clamp(gust*5*eddy+base*up+rough*3.1*eddy+1.4*bell((distance-225)/120)-1.2*squall,-6,7);
    out.speed=Math.hypot(out.x,out.z);
    out.from=(Math.atan2(-out.x*this.eastX-out.z*this.eastZ,out.x*this.eastZ-out.z*this.eastX)*180/Math.PI+360)%360;
    out.turbulence=rough;
    out.cloud=cloud;
    out.distance=distance;
    out.storm=bell(distance/290);
    out.gust=gust;
    out.rain=clamp((squall-.25)*1.5,0,1)*clamp((920-h)/135,0,1);
    out.temperature=12+4.4*Math.cos((t-180)*Math.PI/360)-h*.008-4*cloud;
    out.pressure=1014*Math.exp(-h/8250)-13*cloud;
    out.density=out.pressure*100/(287*(out.temperature+273.15));
    out.lift=base*up;
    return out;
  }
}
export function weatherName(w){
  if(w.rain>.78&&w.storm>.7)return 'Гроза';
  if(w.rain>.55)return 'Шквал';
  if(w.rain>.08)return 'Дождь';
  if(w.turbulence>.38)return 'Вихри';
  if(w.lift>1)return 'Подъём';
  if(w.lift<-.9)return 'Нисходящий поток';
  return w.cloud>.4?'Облачно':'Ясно';
}
export function windText(w){
  const arrow=w.y>.15?'↑':w.y<-.15?'↓':'↔';
  return Math.round(w.from)%360+'° · '+w.speed.toFixed(1)+' м/с · '+arrow+' '+Math.abs(w.y).toFixed(1);
}
