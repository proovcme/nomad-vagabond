import {Patrol,inSight} from '../sim/sortie.js';
import {azimuth,agrees,shadow,signed} from '../sim/sight.js';
import {clamp,smooth} from '../rail/dispatch.js';

export const aerial={x:-280,y:26,z:85},receiver={x:-141,y:65,z:10},mirror={x:-185,y:7,z:74};
export const approach=z=>274*smooth((z-1660)/970);
export const course=n=>String((Math.round(n)+360)%360).padStart(3,'0')+'°';
const rad=Math.PI/180;
const labels={chl:'CHL',ear:'Денж',high:'CH'};
const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);

// One coastal track. Only the sensors see the formation. The filter uses
// timestamped reports and the controller can only see the released track.
export class ListeningWatch{
  constructor(raid){
    this.raid=raid;this.islands=[];this.angle=350;this.motor=true;this.horn=0;this.follow=true;
    this.channel=true;this.voice=0;this.clear();
  }
  clear(){
    this.history=[];this.pending=[];this.reports={};this.sent={};
    this.fix=this.sound=this.track=this.pilot=null;
    this.highShade=this.shade='';this.level=0;this.delay=0;this.joined=false;this.radio='';
    this.pair='';this.guide=false;this.nextCall=0;this.due=null;this.high=false;this.sample=-1;
    this.lastScan=-Infinity;this.message='Дежурство · запустите ночной рейд';
  }
  get wire(){
    const l=this.raid.life;
    return l.districts?.rows?.find(r=>r.n.id==='dover')?.wired??!l.sim?.disconnected?.has('dover');
  }
  get fresh(){return this.track&&this.raid.age-this.track.at<10}
  get link(){return this.raid.live&&this.channel}
  get busy(){return this.raid.active&&!this.raid.result}
  log(from,body,to,type='Донесение'){
    this.raid.life.sim?.report('defence','dover',from,body,type,undefined,to);
  }
  send(q){
    const t=this.raid.age;
    if(!this.wire||t-(this.sent[q.source]??-10)<2)return;
    this.pending.push({...q,due:t+(q.source==='ear'?1.5:.7)});
    this.pending.sort((a,b)=>a.due-b.due);
    this.sent[q.source]=t;
  }
  deliver(){
    const s=this.raid;
    while(this.pending.length&&this.pending[0].due<=s.age){
      const q=this.pending.shift();
      if(!this.wire)continue;
      if(!this.reports[q.source])this.log(labels[q.source],course(q.bearing)+' · '+(q.source==='ear'?'гул моторов':Math.round(q.distance)+' м'),'filterRoom');
      this.reports[q.source]=q;
      if(this.joined&&q.source!=='ear'&&(!this.track||this.track.at<q.at)){
        const before=this.track;
        this.track=q;
        if(before&&q.at-before.at>.3)q.vx=clamp((q.x-before.x)/(q.at-before.at),-16,16);
      }
    }
    const {ear,high,chl}=this.reports;
    const valid=q=>q&&s.age-q.due<10;
    this.pair='';
    if(!valid(chl)&&!valid(high))return;
    if(valid(chl)&&valid(high)&&Math.abs(high.x-chl.x)<110&&Math.abs(high.z-chl.z+(high.at-chl.at)*34)<60)this.pair='CHL + CH';
    else if(valid(ear)&&agrees(valid(chl)?chl:high,ear,mirror,34))this.pair=(valid(chl)?'CHL':'CH')+' + Денж';
  }
  merge(){
    const s=this.raid;
    if(!this.wire||!s.live){this.message='Нет связи с берегом';return}
    if(!this.pair){this.message='Нужны два согласованных доклада';return}
    if(this.joined)return;
    const {chl,high}=this.reports;
    this.track=!high||chl?.at>high.at?chl:high;
    this.joined=true;s.tracked=true;s.contact={distance:this.track.z};
    this.message='H'+s.sequence+' · вызовите дозор';
    this.log('Фильтр Дувра',this.pair+' · единая трасса H'+s.sequence,'vectorDesk','Фильтр');
    if(s.night)s.command('alarm');
  }
  command(k){
    const s=this.raid;
    if(k==='scan'){this.motor=!this.motor;return}
    if(k==='focusEar'){this.follow=!this.follow;return}
    if(k==='hornLeft'||k==='hornRight'){
      this.follow=false;this.horn=clamp(this.horn+(k==='hornLeft'?-2:2),-40,40);return;
    }
    if(k==='radioLink'){this.channel=!this.channel;if(!this.channel)this.due=null;else this.nextCall=s.age;return}
    if(!this.busy)return;
    if(k==='mergePlot')this.merge();
    if(k==='guide'&&s.night){
      if(!this.joined||!this.fresh){this.message='Сначала свести свежие доклады';return}
      if(!this.link){this.message='Включите передатчик';return}
      if(!this.pilot){
        const depot=s.life.logistics.airfield;
        if(!depot.fuel){this.message='Дувр · нет топлива';return}
        depot.fuel--;s.launch=s.age;
        this.pilot=new Patrol();
      }
      this.guide=true;this.nextCall=s.age;this.message='Дувр вызывает «Сову»';
    }
    if(k==='holdCourse'){this.guide=false;this.due=null}
    if((k==='port10'||k==='star10')&&this.pilot&&!this.guide&&this.link){
      const heading=(this.due?.heading??this.pilot.order)+(k==='star10'?10:-10);
      this.due={time:s.age+.85,heading:signed(heading)};
    }
  }
  observe(t,p,h,wind){
    const s=this.raid;
    this.shade=shadow(aerial,p,this.islands);
    this.highShade=shadow(receiver,p,this.islands);
    const d=range(aerial,p),b=azimuth(aerial,p);
    if(this.motor&&s.live&&d<3700&&!this.shade&&Math.abs(signed(b-this.angle))<4&&t-this.lastScan>1){
      this.lastScan=t;
      this.fix={source:'chl',at:t,bearing:b,distance:d,x:p.x,z:p.z};
    }
    if(s.live&&this.fix&&t-this.fix.at<.5)this.send(this.fix);
    this.high=s.live&&!this.highShade&&p.z>receiver.z&&t>=1&&
      (!s.low||Math.atan2(Math.abs(p.y-receiver.y),p.z-receiver.z)>1.78*rad);
    if(this.high)this.send({source:'high',at:t,bearing:azimuth(receiver,p),distance:range(receiver,p),x:p.x,z:p.z});
    // A wavefront carries the bearing when emitted. Even an unpowered
    // listener can hear a motor, but the telephone may be out.
    if(t>=this.sample){
      this.sample=t+.1;
      const distance=range(mirror,p),delay=distance/Math.max(300,342+wind);
      this.history.push({at:t,arrival:t+delay,distance,bearing:azimuth(mirror,p),delay});
    }
    while(this.history.length&&this.history[0].arrival<=t)this.sound=this.history.shift();
    const q=this.sound;
    if(!q||t-q.arrival>.5){this.level=0;return}
    this.delay=q.delay;
    if(this.follow)this.horn+=clamp(q.bearing-this.horn,-8*h,8*h);
    this.level=clamp(1.15-q.distance/5000)*Math.exp(-(((q.bearing-this.horn)/5)**2))*(1-s.storm*.63);
    if(this.level>.23)this.send({source:'ear',at:q.at,bearing:this.horn,distance:null});
  }
  vector(h,p){
    const s=this.raid,t=s.age,a=this.pilot;
    if(!a)return;
    if(this.link&&this.guide&&this.fresh&&t>=this.nextCall){
      const track=this.track,goal={x:track.x,z:track.z};
      const dx=track.x-a.x,dz=track.z-a.z,vx=track.vx||0;
      const v=65**2-34**2-vx**2,dot=dx*vx-dz*34;
      const lead=t-track.at+(dot+Math.sqrt(dot**2+v*(dx**2+dz**2)))/v;
      goal.z-=lead*34;goal.x+=Math.min(lead,11)*vx;
      this.due={time:t+.85,heading:Math.round(azimuth(a,goal))};this.nextCall=t+4;
    }
    if(this.due&&t>=this.due.time){
      if(this.link){
        a.order=this.due.heading;a.calls++;
        this.radio='Сова, курс '+course(a.order)+'. Высота сорок.';this.voice++;
        this.message=this.radio;
        if(a.calls===1)this.log('Дувр · эфир',this.radio,'vectorDesk');
      }
      this.due=null;
    }
    if(a.manual){
      a.fly(h,this.islands);
      if(a.loss){this.radio=this.message=a.loss;return}
    }else{
    const turn=clamp(signed(a.order-a.heading),-14*h,14*h);
    a.heading+=turn;a.bank+=(turn/h*.052-a.bank)*h*3;
    a.x+=65*h*Math.sin(a.heading*rad);a.z+=65*h*Math.cos(a.heading*rad);
    const nearRock=this.islands.some(b=>Math.hypot((a.x-b.x)/(b.rx+75),(a.z-b.z)/(b.rz+85))<1);
    a.y+=clamp((!a.calls?106:nearRock?68:40)-a.y,-10*h,10*h);
    }
    if(a.manual?inSight(a,p,this.islands):a.calls&&range(a,p)<117&&Math.abs(a.y-p.y)<22){
      this.radio='Сова. Вижу обоих. Отворачивают.';this.voice++;
      this.log('Сова · борт',this.radio,'interceptor');
      for(const f of s.flight)if(f.turn==null)s.turn();
    }
  }
  step(h,wind){
    const s=this.raid;
    if(s.live&&this.motor)this.angle=(this.angle+60*h)%360;
    if(this.pilot&&s.result){
      const a=this.pilot;
      a.heading+=clamp(signed(-45-a.heading),-6*h,6*h);
      a.x+=65*h*Math.sin(a.heading*rad);a.z+=65*h*Math.cos(a.heading*rad);
      a.y+=h*5;a.bank*=Math.exp(-h);return;
    }
    if(!this.busy)return;
    const i=s.flight.findIndex(f=>f.turn==null);
    if(i<0)return;
    const p=s.position(i,s.leader);
    this.observe(s.age,p,h,wind);this.deliver();
    if(s.night&&s.auto){
      if(!this.joined&&this.pair)this.merge();
      if(this.joined&&!this.pilot)this.command('guide');
    }
    if(s.night)this.vector(h,p);
  }
}
