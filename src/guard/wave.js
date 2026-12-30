import {Combat} from './combat.js';
import {along} from './strip.js';
import {Patrol,intercept,inSight} from '../sim/sortie.js';
import {azimuth,signed,shadow} from '../sim/sight.js';
import {aerial,course} from './listening.js';
import {clamp} from '../rail/dispatch.js';

// Local plotting grid. The three pairs fly to independent installations.
// Bearings, sector boundaries and the radio orders use the same coordinates.
const routes=[
  {from:[-1370,2650],target:'dover',level:155,speed:32},
  {from:[2950,430],target:'yard',level:198,speed:26},
  {from:[-3180,-2270],target:'boulogne',level:245,speed:25}
];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const rad=Math.PI/180;
function point(g,t,out,wing=false){
  const u=Math.min(g.end,t,g.turn??Infinity),away=Math.max(0,t-u),q=Math.min(away*.21,2.7);
  const side=wing?-1:1,angle=g.heading+q*side;
  const ahead=g.speed*(u+Math.sin(q)/.21)-Number(wing)*32;
  const across=side*g.speed*(1-Math.cos(q))/.21+Number(wing)*46;
  const run=Math.max(0,away-q/.21)*g.speed;
  out.x=g.x+ahead*Math.sin(g.heading)+across*Math.cos(g.heading)+run*Math.sin(angle);
  out.z=g.z+ahead*Math.cos(g.heading)-across*Math.sin(g.heading)+run*Math.cos(angle);
  out.y=g.y+Number(wing)*8+Math.min(110,away*5);
  out.yaw=Math.PI/2+angle;out.bank=q>0&&q<2.7?side*.51:0;
  return out;
}

export class Wave{
  constructor(s,stations,field,plan){
    this.s=s;this.w=s.watch;this.stations=stations;this.selected=0;
    const pattern=plan||(field?[
      {from:[0,0],target:'boulogne',level:110,speed:30},routes[1],
      {from:[-2320,2840],target:'dover',level:162,speed:24}
    ]:routes);
    this.groups=pattern.map(({from:[x,z],target,level:y,speed,asset,aim,end},i)=>{
      const runway=field&&!i&&!asset;
      if(runway)({x,z}=along(field,2750));
      const goal=stations.find(b=>b.row.n.id===target);
      const number=++s.life.districts.serial;
      return {id:'H'+number,x,z,y,speed,goal,asset,aim,heading:azimuth({x,z},aim||(runway?field:goal))*rad,
        end:end??distance({x,z},runway?field:goal)/speed,actual:{},fix:null,owner:null,pending:null,history:[],
        last:-20,scan:-20,next:0,turn:null,outcome:'',handoffs:0};
    });
    this.events=[];this.stamp=0;
    const a=this.w.pilot=new Patrol();
    a.manual=true;a.heading=-20;a.height=a.y;a.order=a.heading;
    this.w.guide=true;this.w.joined=true;
    s.launch=0;s.flight=Array.from({length:6},()=>({turn:null}));
    s.strike=Math.max(...this.groups.map(g=>g.end));
    if(field)this.combat=new Combat(this,field);
    this.w.message='Сова, берег на связи. Ждите курса.';
    for(const b of stations)b.row.incoming=[];
  }
  get chosen(){return this.groups[this.selected]}
  get controller(){return this.chosen.owner?.row.n.name||'Поиск'}
  get open(){return this.groups.filter(g=>!g.outcome)}
  get connected(){return !!(this.w.channel&&this.chosen.owner?.row.wired)}
  get status(){return this.groups.map(g=>g.id+' '+(g.outcome||g.owner?.row.n.name||'…')).join(' · ')}
  get brief(){return this.groups.filter(g=>g.outcome==='отбой').length+' из '+this.groups.length+' отражено'}
  position(i,out){if(this.combat)return Object.assign(out,this.combat.planes[i].pose);return point(this.groups[i>>1],this.s.age,out,i%2)}
  log(g,b,body,view='vectorDesk'){
    this.events.push({time:this.s.age,id:g.id,body,sector:b.row.n.id});
    this.s.life.sim?.report('defence',b.row.n.id,b.row.n.name,g.id+' · '+body,'Группа',undefined,view);
  }
  select(i){
    const g=this.groups[i];
    if(!g||g.outcome)return;
    if(this.combat)this.combat.duel=false;
    this.selected=i;this.w.due=null;this.w.nextCall=this.s.age;
    this.w.pilot.assigned=null;
    this.w.radio='Запрошена '+g.id;this.w.message=this.w.radio;
  }
  next(){
    for(let i=1;i<=this.groups.length;i++){
      const n=(this.selected+i)%this.groups.length;
      if(!this.groups[n].outcome){this.select(n);return}
    }
  }
  handoff(g,to){
    const old=g.owner;
    if(!to.row.wired||!g.fix||this.s.age-g.fix.at>5)return;
    g.owner=to;g.pending=null;
    this.log(g,to,old?'Принято от КП «'+old.row.n.name+'»':'Сопровождение начато');
    if(old)g.handoffs++;
    this.stamp=0;
    if(g===this.chosen){
      this.w.due=null;this.w.nextCall=this.s.age;
      if(old&&this.connected){this.w.radio=g.id+' · Ведёт '+to.row.n.name;this.w.voice++}
    }
  }
  accept(id,row){
    const g=this.groups.find(q=>q.id===id);
    if(!g?.pending||g.pending.to.row!==row||g.outcome)return;
    this.handoff(g,g.pending.to);
  }
  observe(g,t){
    const {w,s}=this,p=g.actual;
    const b=azimuth(aerial,p),d=distance(aerial,p),block=shadow(aerial,p,w.islands);
    if(g===this.chosen)w.shade=block;
    if(w.motor&&s.live&&w.wire&&d<3700&&!block&&Math.abs(signed(b-w.angle))<4&&t-g.scan>1){
      g.scan=t;g.blip={at:t,x:p.x,z:p.z,bearing:b,distance:d,source:'chl'};
    }
    if(t<g.next)return;
    g.next=t+.5;
    // The local post can see around an obstacle masking the coastal set.
    const visible=this.stations.filter(r=>r.row.wired&&distance(r,p)<3650&&!shadow(r,p,w.islands))
      .sort((a,b)=>distance(a,p)-distance(b,p));
    if(!visible.length)g.pending=null;
    if(!visible.length&&t-g.scan>.55)return;
    if(t-g.last>=1.45||t-g.scan<.55&&g.last<g.scan){
      const prev=g.fix,dt=prev?t-prev.at:0;
      const fix={x:p.x,z:p.z,y:p.y,at:t,source:t-g.scan<.55?'CHL':visible[0].row.n.name,
        vx:dt?(p.x-prev.x)/dt:0,vz:dt?(p.z-prev.z)/dt:0};
      g.fix=fix;g.last=t;g.history.push(fix);if(g.history.length>4)g.history.shift();
    }
    const nearest=visible[0];
    if(!nearest)return;
    if(!g.owner){this.handoff(g,nearest);return}
    const old=g.owner;
    if(nearest===old||visible.includes(old)&&distance(old,p)-distance(nearest,p)<65){
      g.pending=null;return;
    }
    if(g.pending?.to!==nearest){
      g.pending={to:nearest,since:t};
      this.log(g,old,'Передача на КП «'+nearest.row.n.name+'»','sectors-'+nearest.row.i);
    }
    if(t-g.pending.since>=2&&nearest.row.auto&&!nearest.row.manualFilter)this.handoff(g,nearest);
  }
  vector(h,t){
    const {s,w}=this,a=w.pilot,g=this.chosen;
    if(a.loss||a.landed)return;
    if(this.combat?.returning||this.combat?.hunting)return;
    const valid=g.fix&&t-g.fix.at<7&&this.connected;
    if(!valid){w.due=null;a.assigned=null}
    if(valid&&w.guide&&t>=w.nextCall&&g.history.length>=2){
      w.due={...intercept(a,g.fix,t,this.combat?.field.air),time:t+.85};w.nextCall=t+3.75;
    }
    if(w.due&&t>=w.due.time){
      const q=w.due;a.order=q.heading;a.height=q.height;a.calls++;a.assigned=g.id;a.range=q.range;
      w.radio=this.controller+', '+g.id+'. Курс '+course(a.order)+', высота '+a.height+'.';
      w.message=w.radio;w.voice++;w.due=null;
    }
    if(this.combat)return;
    if(!a.manual){
      a.controls.roll=clamp(signed(a.order-a.heading)/19,-1,1);
      a.controls.pitch=clamp((a.height-a.y)/29,-1,1);a.controls.power=0;
    }
    a.fly(h,w.islands);
    if(a.loss){w.message=w.radio=a.loss;w.voice++;w.due=null;return}
    for(const group of this.open){
      if(inSight(a,group.actual,w.islands)){
        this.finish(group,false);
        if(w.channel) {w.message=w.radio='Сова. Вижу '+group.id+'. Группа отвернула.';w.voice++}
      }
    }
  }
  finish(g,leak){
    const {s}=this;
    g.pending=null;g.turn=s.age;g.outcome=leak?'прорыв':'отбой';
    const index=this.groups.indexOf(g)*2;
    if(!leak)s.flight[index].turn=s.flight[index+1].turn=s.age;
    else if(!this.combat){
      const r=g.goal.row;
      r.damage=Math.max(r.damage,64);
      const line=r.n.links.find(l=>!l.open&&!l.broken);
      if(line)s.life.grid.trip(line);
      s.damage=true;
    }
    this.log(g,g.goal,leak?this.combat?'Прорыв · попаданий '+g.hits:'Прорыв · повреждён цех':'Отбой · район цел');
    if(g===this.chosen)this.next();
  }
  step(h){
    const {s,w}=this,t=s.age;
    if(w.motor&&s.live)w.angle=(w.angle+60*h)%360;
    this.combat?.setBodies(t,point);
    this.combat?.bombs.step(h,t);
    for(const g of this.groups)if(!g.outcome){
      if(!this.combat)point(g,t,g.actual);
      if(!this.combat&&t>=g.end)this.finish(g,true);
      else this.observe(g,t);
    }
    if(t>=this.stamp){
      this.stamp=t+.2;
      for(const b of this.stations)b.row.incoming=this.open.filter(g=>g.owner===b||g.pending?.to===b);
    }
    if(!this.open.length){
      if(this.combat){
        this.combat.step(h,t);
        s.branch.d.alarm=false;s.darken=false;
        if(!w.pilot.landed&&!w.pilot.loss)return;
      }
      s.result=t;w.pilot.release();s.branch.d.alarm=false;s.darken=false;this.clear();
      s.post(this.combat?this.combat.report+' · '+this.brief:'Смена завершена · '+this.brief);return;
    }
    const g=this.chosen;
    w.fix=g.blip;w.track=g.fix;w.lastScan=g.scan;
    if(g.fix&&g.owner){
      s.tracked=true;s.contact={distance:distance(g.fix,aerial)};
      if(!s.alert)s.command('alarm');
    }
    this.vector(h,t);this.combat?.step(h,t);
  }
  clear(){for(const b of this.stations)b.row.incoming=[]}
}
