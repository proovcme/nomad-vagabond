import {Patrol} from '../sim/sortie.js';
import {azimuth,signed,shadow} from '../sim/sight.js';
import {strike} from '../sim/gunnery.js';
import {clamp} from '../rail/dispatch.js';

const rad=Math.PI/180,unit=v=>clamp(v,-1,1);
const range=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
export class Escort{
  constructor(group,i,damage){
    this.group=group;this.i=i;this.escort=true;this.damage=damage;
    this.mode='прикрытие';this.ammo=160;this.shots=0;this.next=0;
    this.pose={};this.last={};this.side=i%2?-1:1;
    const a=this.a=new Patrol(),u=group.heading;
    Object.assign(a,{heading:u/rad,damage,speed:62,throttle:.56,manual:false,
      x:group.x+Math.sin(u)*120+Math.cos(u)*175*this.side,
      z:group.z+Math.cos(u)*120-Math.sin(u)*175*this.side,y:group.y+72});
    this.sync();Object.assign(this.last,this.pose);
  }
  sync(){
    const a=this.a;
    Object.assign(this.pose,{x:a.x,y:a.y,z:a.z,bank:a.bank,yaw:Math.PI/2+a.heading*rad,pitch:-a.pitch});
  }
  fly(c,h,t){
    const a=this.a,p=c.a,g=this.group,leader=c.leader(g),w=c.wave.w;
    if(this.gone)return;
    Object.assign(this.last,this.pose);
    if(this.down){
      const dt=t-this.down;
      this.pose.x+=Math.sin(a.heading*rad)*a.speed*h;
      this.pose.z+=Math.cos(a.heading*rad)*a.speed*h;
      this.pose.y=a.y-4.905*dt*dt;this.pose.bank+=2*h;this.pose.pitch=Math.min(1.35,dt*.39);
      this.gone=this.pose.y< -38;return;
    }
    const home=leader?.pose||g.actual;
    const r=range(a,p),d=range(a,home),track=p.heading*rad,wind=c.field.air;
    const mayFight=!g.outcome&&leader&&this.ammo&&a.fuel>28&&!a.damage.motor&&a.damage.hits<3;
    const contact=mayFight&&!p.ground&&!p.loss&&r<(this.engaged?1150:800)&&range(p,home)<1250&&
      d<1350&&!shadow(a,p,w.islands);
    if(contact&&!this.engaged)c.wave.log(g,g.goal,'Ястреб вышел на перехват','airCover');
    this.engaged=!!contact;
    let heading,height,throttle;
    if(!mayFight){
      this.mode='отход';heading=g.heading/rad+180;height=g.y+96;throttle=.75;
    }else if(!contact){
      // Fly alternating legs across the slower formation instead of hovering
      // at bomber speed. The rally point moves with the surviving aircraft.
      this.mode='прикрытие';
      const u=g.heading,offset=this.side*(Math.sin(t*.16+this.i)*185);
      heading=azimuth(a,{x:home.x+Math.sin(u)*255+Math.cos(u)*offset,z:home.z+Math.cos(u)*255-Math.sin(u)*offset});
      height=home.y+63;throttle=d>450?.87:.42;
    }else{
      const look=Math.min(4.5,r/(r<340?505:185));
      const aim={x:p.x+Math.sin(track)*p.speed*look,z:p.z+Math.cos(track)*p.speed*look};
      heading=azimuth(a,aim);height=p.y+p.climb*look;throttle=r>280?.96:.61;
      if(r<72&&!(t<this.breakUntil)){this.breakUntil=t+3.1;this.escape=a.heading+this.side*52}
      if(t<this.breakUntil){this.mode='горка';heading=this.escape;height=a.y+48;throttle=1}
      else{
        this.mode='атака';
        const pitch=Math.atan2(height-a.y+4.905*look*look,r);
        if(t>=this.next&&r<345&&Math.abs(signed(heading-a.heading))<3.6&&Math.abs(pitch-a.pitch)<.057&&
          !c.planes.some(b=>!b.down&&strike(a,aim3(aim,height),b.pose,b.pose,false))){
          const sn=Math.sin(a.heading*rad),cs=Math.cos(a.heading*rad);
          const dir={x:sn*Math.cos(a.pitch),y:Math.sin(a.pitch),z:cs*Math.cos(a.pitch)};
          const v={x:sn*a.speed+(wind?.x||0),y:a.climb,z:cs*a.speed+(wind?.z||0)};
          for(const side of [-1,1])c.shot({x:a.x+.48*side*cs,y:a.y+.16,z:a.z-.48*side*sn},dir,515,v,true);
          this.shots+=2;this.ammo-=2;c.incoming+=2;
          this.flashUntil=t+.06;this.next=t+(this.shots%10?.105:1.55);
        }
      }
    }
    a.controls.roll=unit(signed(heading-a.heading)/21-.35*a.bank);
    a.controls.pitch=unit((height-a.y)/(contact?Math.max(28,r*.29):48));
    a.controls.power=unit(4*(throttle-a.throttle));
    a.fly(h,w.islands,wind);this.sync();
    if(a.loss==='Вне района патруля'){this.gone=true;this.mode='ушёл';return}
    if(a.loss){this.down=t;c.wave.log(g,g.goal,'Ястреб · '+a.loss,'airCover')}
  }
}
function aim3(p,y){return {x:p.x,y,z:p.z}}
