import {Escort} from './escort.js';
import {BombRun} from './bombRun.js';
import {abortDelay,breakAway,withdraw,evade} from '../sim/formation.js';
import {belt} from '../sim/turnaround.js';
import {advanceRound,strike} from '../sim/gunnery.js';
import {signed,azimuth,shadow} from '../sim/sight.js';
import {clamp} from '../rail/dispatch.js';
import {approach,along,strip,park,roll,landingOrder,touchdown} from './strip.js';
import {course} from './listening.js';

const rad=Math.PI/180,unit=x=>clamp(x,-1,1);
const attacking=b=>!b.down&&!b.exit;
const xyz=({x,y,z})=>({x,y,z});
const airframe=()=>({hits:0,motor:0,tank:0,wing:0,tail:0,turret:0});
function damage(body,part){
  body.hits++;
  if(part==='мотор')body.motor++;
  if(part==='бак')body.tank++;
  if(part==='крыло')body.wing++;
  if(part==='хвост')body.tail++;
  if(part==='стрелок')body.turret++;
}
function moveInto(a,q){
  a.controls.roll=unit(signed(q.heading-a.heading)/21);
  a.controls.pitch=unit((q.height-a.y)/23);
}
export class Combat{
  constructor(wave,field){
    this.wave=wave;this.field=field;this.a=wave.w.pilot;
    this.a.damage=airframe();park(this.a,field);
    this.ammo=belt;this.heat=0;this.next=0;this.trigger=false;this.jammed=false;
    this.rounds=[];this.impacts=[];this.returning=false;this.down=0;this.lastCall=0;
    this.sighting=false;this.diverted=0;this.shots=0;this.incoming=0;this.hits=0;this.seed=451;
    this.planes=wave.s.flight.map((_,i)=>({i,group:wave.groups[i>>1],pose:{},last:{},damage:airframe(),
      abortAt:Infinity,engineSide:0,ammo:125,gun:0,track:0,burst:0,gunYaw:0,gunPitch:0}));
    this.cover=wave.groups.map((g,i)=>new Escort(g,i,airframe()));
    this.aircraft=this.planes.concat(this.cover);
    this.duel=false;this.fighters=0;
    this.bombs=new BombRun(wave);
    this.notice='';this.until=0;
  }
  random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296-.5}
  say(text){this.notice=text;this.until=this.wave.s.age+1.6}
  scramble(){
    this.spectator=false;this.received=false;this.duel=false;this.trigger=false;
    this.a.release();this.a.manual=true;park(this.a,this.field);
    this.wave.select(this.wave.selected);
  }
  get report(){
    if(this.spectator){
      const s=this.wave.s;
      if(s.result||!this.wave.open.length)return 'Наблюдение с земли';
      return s.lineStatus==='Борт готов'?'Enter · Взлететь по тревоге':s.lineStatus;
    }
    const a=this.a;
    return a.loss|| (a.landed?'Булонь · на стоянке':a.ground?(a.airborne?'Пробег · Q малый газ, B тормоза':
      a.ias>=37?'Отрыв · держите ↑':a.throttle<.98?'Разбег · держите E до полного газа':'На 135 км/ч потяните ↑'):
      this.wave.s.age<this.until?this.notice:this.returning?'Булонь · '+this.leg:this.combatCall);
  }
  home(){
    if(!this.a.airborne||this.a.ground)return;
    this.duel=false;this.returning=true;this.wave.w.due=null;this.lastCall=0;
  }
  get opponent(){return this.cover[this.wave.selected]}
  get hunting(){return this.duel&&!this.returning&&!this.opponent.down&&!this.opponent.gone&&!this.wave.chosen.outcome}
  get combatCall(){
    if(!this.hunting)return '';
    const p=this.opponent.pose,a=this.a;
    const clock=(Math.round(signed(azimuth(a,p)-a.heading)/30)+12)%12||12;
    return 'Ястреб · '+clock+' ч · '+Math.round(a.range)+' м · '+(p.y>a.y?'выше ':'ниже ')+Math.round(Math.abs(p.y-a.y))+' м';
  }
  get tally(){return 'сбито '+this.down+(this.diverted?' · отвернули '+this.diverted:'')}
  leader(group){return this.planes.find(b=>b.group===group&&attacking(b))}
  leave(b,t){
    const g=b.group;
    const survivor=this.leader(g);
    if(survivor){
      if(g.end-t>15)survivor.evadeAt=t+.8;
      // Do not infer the wingman's velocity from a fix of the leader.
      if(!(b.i%2)){
        g.fix=g.blip=null;g.history.length=0;g.last=g.scan=-20;g.next=t;
        if(g===this.wave.chosen){this.wave.w.due=null;this.wave.w.nextCall=t}
        this.wave.log(g,g.goal,'Ведомый продолжает заход');
      }
    }else this.bombs.settle(g);
  }
  setBodies(t,position){
    for(const b of this.planes){
      const p=b.pose;
      Object.assign(b.last,p);
      if(b.down){
        const dt=t-b.down,start=b.fall;
        p.x=start.x+Math.sin(start.yaw-Math.PI/2)*dt*25;
        p.z=start.z+Math.cos(start.yaw-Math.PI/2)*dt*25;
        p.y=start.y-3*dt*dt;p.bank=dt*1.6;p.pitch=Math.min(1.2,dt*.27);
        b.gone=p.y< -45;continue;
      }
      if(!b.exit&&!b.group.outcome&&t>=b.abortAt){
        // The wingman is offset to the right of track. Break outwards.
        b.exit=breakAway(b.group.speed,b.i%2?1:-1,b.abortAt);
        this.diverted++;
        this.wave.s.flight[b.i].turn=t;
        this.wave.log(b.group,b.group.goal,'Борт '+(b.i%2+1)+' вышел из боя · '+b.fault);
        this.say(b.group.id+' / '+(b.i%2+1)+' отвернул · '+b.fault);
        this.leave(b,t);
      }
      if(b.exit){withdraw(p,b.exit,b.damage,t);continue}
      this.bombs.approach(b,t,position);
      if(b.evadeAt&&!b.group.outcome)evade(p,b.group.speed,b.i%2?1:-1,t-b.evadeAt);
      if(b.last.x===undefined)Object.assign(b.last,p);
    }
    for(const g of this.wave.open){
      const lead=this.leader(g);
      if(lead)Object.assign(g.actual,lead.pose);
    }
  }
  separate(t){
    const a=this.a,wind=this.field.air;
    // Predict closest approach to each live aircraft, including the wingman.
    // Keep the stick back until clear, even after the ground station retargets.
    if(t<this.breakUntil)return true;
    for(const b of this.aircraft){
      if(b.down||b.gone||!b.exit&&b.group.outcome)continue;
      const p=b.pose,x=p.x-a.x,z=p.z-a.z;
      if(x*x+z*z>155**2)continue;
      const v=b.a?.speed??b.exit?.speed??b.group.speed,theta=p.yaw-Math.PI/2;
      const dx=v*Math.sin(theta)-a.speed*Math.sin(a.heading*rad)-(wind?.x||0);
      const dz=v*Math.cos(theta)-a.speed*Math.cos(a.heading*rad)-(wind?.z||0);
      const dt=-(x*dx+z*dz)/(dx*dx+dz*dz||1);
      if(dt<=0||dt>1.3||Math.hypot(x+dx*dt,z+dz*dt,p.y-a.y-a.climb*dt)>12)continue;
      this.breakUntil=t+dt+.35;this.say('Расходимся · вверх');return true;
    }
    return false;
  }
  guide(t){
    const a=this.a,w=this.wave.w;
    if(a.ground){
      if(!a.manual){
        a.brake=a.airborne;a.controls.power=a.airborne?-1:1;
        a.controls.roll=0;a.controls.pitch=a.airborne?0:1;
      }
      return;
    }
    if(this.hunting){
      const enemy=this.opponent.a;
      a.range=Math.hypot(enemy.x-a.x,enemy.z-a.z,enemy.y-a.y);
      const lead=Math.min(4,a.range/170),u=enemy.heading*rad;
      a.order=azimuth(a,{x:enemy.x+Math.sin(u)*enemy.speed*lead,z:enemy.z+Math.cos(u)*enemy.speed*lead});
      a.height=enemy.y+enemy.climb*lead;
    }
    if(!a.manual&&t<this.diveUntil&&a.y>this.field.y+58&&this.leg!=='прямая'){
      // Break down through the lower blind arc, never pull into the pair.
      a.controls.power=1;a.controls.pitch=-.8;a.controls.roll=0;this.trigger=false;return;
    }
    if(this.returning){
      const f=this.field,q=landingOrder(a,f,this.leg);
      this.leg=q.leg;this.side=q.side;
      a.order=q.heading;a.height=q.height;a.range=q.range;
      if(t>=this.lastCall&&w.channel){
        w.radio='Булонь, '+q.leg+'. Курс '+course(q.heading)+', высота '+Math.round(q.height)+'.';
        w.voice++;this.lastCall=t+5;
      }
      if(!a.manual){
        moveInto(a,q);a.gear=q.leg!=='круг';
        a.controls.power=unit(((q.leg==='прямая'?41:54)-a.speed)/9+((q.leg==='прямая'?.24:.46)-a.throttle)*2);
        this.trigger=false;
      }
    }else if(!a.manual){
      a.gear=false;moveInto(a,{heading:a.order,height:a.height});
      a.controls.power=unit((.76-a.throttle)*5);
      const b=this.hunting?this.opponent:this.leader(this.wave.chosen);
      this.trigger=false;
      if(this.separate(t)){a.controls.pitch=1;a.controls.roll=0;return}
      if(!b||!b.escort&&(!this.wave.connected||a.assigned!==b.group.id))return;
      const p=b.pose,r=Math.hypot(p.x-a.x,p.z-a.z);
      if(r<515&&!shadow(a,p,w.islands)){
        const theta=p.yaw-Math.PI/2,travel=b.escort?b.a.speed*r/535-2:b.group.speed*(r/535)-6;
        const wind=b.escort?null:this.field.air;
        const aim={x:p.x+Math.sin(theta)*travel-(wind?.x||0)*r/535,z:p.z+Math.cos(theta)*travel-(wind?.z||0)*r/535};
        const err=signed(azimuth(a,aim)-a.heading);
        const pitch=Math.atan2(p.y+(b.a?.climb||0)*r/535+.000018*r*r-a.y-.5,r);
        a.controls.roll=unit(err/10-a.bank*.72);
        a.controls.pitch=unit(pitch/.29);
        this.trigger=r<430&&Math.abs(err)<4&&Math.abs(pitch-a.pitch)<.025;
      }
    }
  }
  shot(o,dir,speed,vel,enemy){
    const spread=enemy?.052:.007;
    this.rounds.push({...o,vx:vel.x+speed*(dir.x+this.random()*spread),
      vy:vel.y+speed*(dir.y+this.random()*spread),vz:vel.z+speed*(dir.z+this.random()*spread),enemy,time:0});
  }
  fire(t,h){
    const a=this.a;
    this.heat=Math.max(0,this.heat-h*.19);
    if(this.heat<.35)this.jammed=false;
    if(this.jammed||!this.ammo||!this.trigger||t<this.next)return;
    this.next=t+.08;this.ammo-=2;this.shots+=2;this.heat+=.041;
    if(this.heat>=1){this.jammed=true;this.say('Стволы перегреты')}
    const ang=a.heading*rad,s=Math.sin(ang),c=Math.cos(ang);
    const dir={x:s*Math.cos(a.pitch),y:Math.sin(a.pitch),z:c*Math.cos(a.pitch)};
    const wind=this.field.air;
    const vel={x:dir.x*a.speed+(wind?.x||0),y:a.climb,z:dir.z*a.speed+(wind?.z||0)};
    for(const d of [-1,1])this.shot({x:a.x+d*.39*c,y:a.y+.47,z:a.z-d*.39*s},{...dir,y:dir.y+.003},530,vel,false);
  }
  gunner(b,t,h){
    if(b.down||b.group.outcome&&!b.exit||b.damage.turret||!b.ammo)return;
    const speed=b.exit?.speed??b.group.speed;
    const a=this.a,p=b.pose,u=p.yaw-Math.PI/2,s=Math.sin(u),c=Math.cos(u);
    const o={x:p.x-10*s,y:p.y+1.5,z:p.z-10*c};
    const r=Math.hypot(o.x-a.x,o.y-a.y,o.z-a.z);
    if(r>390){b.track=0;return}
    const dt=r/430,wind=this.field.air;
    const x=a.x-o.x+dt*(a.speed*Math.sin(a.heading*rad)+(wind?.x||0)-speed*s);
    const y=a.y-o.y+dt*(a.climb+4.9*dt),z=a.z-o.z+dt*(a.speed*Math.cos(a.heading*rad)+(wind?.z||0)-speed*c);
    const yaw=Math.atan2(x,z),pitch=Math.atan2(y,Math.hypot(x,z));
    const turn=signed((yaw-b.gunYaw)/rad)*rad;
    b.gunYaw+=clamp(turn,-h*2.7,h*2.7);b.gunPitch=clamp(pitch,-.25,1.22);
    const blind=Math.cos(yaw-u)>.36||pitch<-.25||pitch>1.22;
    if(blind||Math.abs(turn)>.15||shadow(o,a,this.wave.w.islands)){b.track=0;return}
    b.track+=h;
    if(b.track<.42||t<b.gun)return;
    // Check friendly masking only on a firing opportunity, not per frame.
    const mate=this.planes[b.i^1];
    if(!mate.down&&strike(o,{x:o.x+x,y:o.y+y,z:o.z+z},mate.pose,mate.pose,false)){
      b.track=0;return;
    }
    if(!a.manual&&a.damage.hits&&t>=(this.diveUntil??-10)+3&&a.y>this.field.y+72&&this.leg!=='прямая'){
      this.diveUntil=t+1.7;
      this.say('Стрелок · ухожу под брюхо');
    }
    b.flashUntil=t+.065;
    b.gun=t+(++b.burst%6?.12:1.55);b.ammo--;this.incoming++;
    const len=Math.hypot(x,y,z)||1;
    this.shot(o,{x:x/len,y:y/len,z:z/len},430,{x:s*speed,y:0,z:c*speed},true);
  }
  impact(b,part,t,side=0){
    damage(b.damage,part);
    const d=b.damage,a=this.a;
    if(b===a){
      this.say('Попадание · '+part);
      if(d.hits>=8||d.motor>=3||d.tank>=3||d.wing>=4||d.tail>=3)a.loss='И-16 потерян · '+part;
      else if(!a.manual&&!this.returning&&(d.hits>=3||d.motor>=2||d.tank>=2||d.tail>=2||d.wing>=2)){
        this.home();
        // Keep the wheels up if a damaged wing still needs a steep turn.
        if(Math.abs(signed(a.heading-this.field.heading-180))>60)this.leg='круг';
        this.say('Сова повреждена · экипаж уходит домой');
      }
      return;
    }
    if(b.escort){
      this.hits++;this.say('Ястреб · '+part);
      if(d.hits>=4||d.motor>=2||d.tank>=2||d.wing>=2||d.tail>=2){
        b.down=t;this.down++;this.fighters++;
        if(this.opponent===b)this.duel=false;
        this.say('Сбит · Ястреб '+b.group.id);
        this.wave.log(b.group,b.group.goal,'Сбит истребитель сопровождения','airCover');
      }
      return;
    }
    if(part==='мотор'){
      // Repeated strikes on the stopped engine do not disable its twin.
      if(b.engineSide&&side===b.engineSide)d.motor--;
      else {b.engineSide=side;b.stopped=t}
    }
    this.hits++;
    const fault=part==='стрелок'?'турель замолчала':part==='мотор'&&side?(side>0?'правый мотор':'левый мотор'):part;
    this.say('Ворон · '+fault);
    const abortAt=t+abortDelay(d);
    if(abortAt<b.abortAt){b.abortAt=abortAt;b.fault=fault}
    if(d.hits<5&&d.motor<2&&d.tank<2&&d.wing<3&&d.tail<2)return;
    this.down++;b.down=t;b.fall={...b.pose};this.say('Сбит · '+b.group.id+' / '+(b.i%2+1));
    this.wave.log(b.group,b.group.goal,'Сбит борт '+(b.i%2+1)+' · '+part);
    if(b.exit)this.diverted--;else this.leave(b,t);
  }
  ballistics(t,h,prev){
    const a=this.a;
    this.impacts=this.impacts.filter(q=>t-q.at<.23);
    for(let i=this.rounds.length-1;i>=0;i--){
      const p=this.rounds[i],start=xyz(p);
      advanceRound(p,h);
      let hit=null,victim=null;
      if(p.enemy){hit=strike(start,p,prev,a,true);victim=a}
      else for(const b of this.aircraft){
        if(b.down||b.gone||!b.exit&&b.group.outcome)continue;
        const q=strike(start,p,b.last,b.pose,!!b.escort);
        if(q&&(!hit||q.t<hit.t)){hit=q;victim=b}
      }
      const end=hit?{x:start.x+(p.x-start.x)*hit.t,y:start.y+(p.y-start.y)*hit.t,z:start.z+(p.z-start.z)*hit.t}:p;
      const blocked=shadow(start,end,this.wave.w.islands);
      if(hit&&!blocked){this.impacts.push({...end,at:t});this.impact(victim,hit.part,t,hit.side)}
      if(blocked||hit||p.time>1.65)this.rounds.splice(i,1);
    }
  }
  moor(){
    const a=this.a;
    if(!a.ground||a.loss)return;
    const f=this.field;
    if(this.tie){
      Object.assign(a,along(f,this.tie.d,this.tie.side));
      a.y=f.y+strip.axle;
    }
  }
  step(h,t){
    const a=this.a,prev=xyz(a);
    this.moor();
    for(const e of this.cover)e.fly(this,h,t);
    if(a.loss||a.landed)return;
    if(!a.airborne&&!this.wave.open.length){a.loss='Вылет не состоялся';return}
    if(!this.returning&&(!this.wave.open.length||!this.ammo||a.fuel<85))this.home();
    this.guide(t);
    if(a.ground)roll(a,this.field,h);
    else{
      a.fly(h,this.wave.w.islands,this.field.air);
      touchdown(a,this.field,prev);
    }
    this.tie=a.ground?approach(a,this.field):null;
    a.yaw=Math.PI/2+a.heading*rad;
    if(!a.ground&&!a.loss){
      this.fire(t,h);
      for(const e of this.cover)if(!e.down&&!e.gone&&Math.hypot(e.pose.x-a.x,e.pose.y-a.y,e.pose.z-a.z)<6)a.loss='Столкновение с «Ястребом»';
      for(const b of this.planes){
        if(!b.down&&(!b.group.outcome||b.exit)&&Math.hypot(a.x-b.pose.x,a.y-b.pose.y,a.z-b.pose.z)<7)a.loss='Столкновение с «Вороном»';
        this.gunner(b,t,h);
      }
    }
    this.ballistics(t,h,prev);
    if(!a.fuel&&!a.airborne)a.loss='Горючее израсходовано';
    if(a.loss||a.landed){
      this.rounds.length=this.impacts.length=0;
      this.wave.w.radio=this.report;this.wave.w.voice++;
      this.wave.log(this.wave.chosen,this.wave.chosen.goal,this.report);
    }
  }
}
