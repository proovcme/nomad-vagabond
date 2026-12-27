import {LiftPlant} from './propulsion.js';
import {clamp,smooth} from './dispatch.js';

export const deckHalf=32;
export const ports=['Дьеп','Булонь'];
const stages={idle:'У причала',board:'Заход на палубу',secure:'Закрепить колёса',cast:'Отдать замки',
  ready:'Готов к перелёту',fly:'Перелёт',trim:'Совместить рельсы',lock:'Проверить замки',clear:'Снять башмаки',exit:'Сход с палубы'};

// Train position uses the line's chainage even in flight. Wheel odometers
// subtract movement made by the deck. D remains occupied until normal return.
export class Crossing {
  constructor(line){
    this.line=line;this.block=line.sections[3];
    const mid=(line.stops[3].x+line.stops[4].x)/2;
    this.ends=[mid-144,mid+144];
    this.x=this.ends[1];this.port=1;this.to=1;
    this.side=0;this.height=0;this.speed=0;this.cross=0;this.lift=0;this.heave=0;this.sway=0;
    this.phase='idle';this.locked=true;this.secured=false;this.manual=false;
    this.paused=false;this.dark=false;this.trips=0;this.empty=0;this.age=0;
    this.plant=new LiftPlant();this.span=288;this.drift=[0,0,0];
    this.motors=[true,true,true,true];this.message='';this.train=null;this.carried=null;
    // Six through workings per freight cycle. Each reserves a distinct
    // ferry slot between the two passenger crossings on D.
    line.leg=390;
    line.timetable=[[8,59,194,278,398],[398,329,246,119,8]];
    this.orders=[
      [[55,137,345,510,900],[2395,1697,1510,1120,900]],
      [[1000,1309,1460,1680,2460],[1000,849,525,264,120]],
      [[55,328,661,1290,2070],[2535,2370,2308,2224,2070]]
    ];
    line.ferry=this;
    for(const t of [...line.trains,...(line.freights||[])])t.ferry=this;
  }
  get online(){return this.motors.filter(Boolean).length}
  get demand(){return 2.12+this.mass*.011+Math.min(.44,.02*Math.abs(this.cross))}
  get reserve(){return this.port?44:19}
  get capacity(){return this.plant.capacity(this.motors)}
  get mass(){return this.carried?(this.carried.mass??39+.08*this.carried.riders):0}
  get aligned(){return Math.abs(this.height)<.025&&Math.abs(this.side)<.025}
  get flying(){return ['fly','trim','ready'].includes(this.phase)}
  get status(){
    if(this.dark)return 'Нет тока · аварийная подвеска';
    if(this.message)return this.message;
    if(this.locked&&this.plant.fuel<this.reserve)return 'Запас ниже рейсового · ждём «Фитиль» в Булони';
    if(this.paused)return 'Висение · удержание точки';
    if(this.phase==='trim')return 'Стык · '+Math.round(this.height*100)+' см по высоте · '+Math.round(this.side*100)+' см вбок';
    if(this.phase==='fly')return (this.carried?'С поездом':'Порожняком')+' → '+ports[this.to]+' · '+Math.ceil(Math.abs(this.ends[this.to]-this.x)*this.span/288)+' м';
    if(this.phase==='cast'&&this.capacity<this.demand)return 'Мало тяги · проверьте винты и обороты';
    return stages[this.phase]+' · '+ports[this.port];
  }
  set(phase){
    this.phase=phase;this.age=0;this.message='';
    if(this.train&&['secure','fly','exit'].includes(phase))
      this.line.record(this.train,'Паром № 4 · '+stages[phase]+' → '+ports[this.to],3+this.port,3+this.to);
  }
  command(k){
    this.message='';
    if(k==='watch'){
      this.manual=!this.manual;this.paused=false;
      if(!this.manual){this.motors.fill(true);this.plant.full()}
      return;
    }
    if(!this.manual||this.dark)return;
    const p=this.phase;
    if(/^motor[0-3]$/.test(k)){
      const i=Number(k.at(-1));
      if(!this.locked||!['idle','board','secure','cast'].includes(p))return;
      if(this.motors[i]&&this.online===3){this.message='Оставьте три двигателя';this.expires=this.line.now+2;return}
      this.motors[i]=!this.motors[i];return;
    }
    const plant=this.plant;
    if(k==='bunker'){
      this.message=plant.bunker(this)?'Принято 200 л':'Нужна бочка в Булони и место в баке';
      this.expires=this.line.now+3;return;
    }
    if(k==='screw'){plant.selected=(plant.selected+1)%4;return}
    if(k==='raise'||k==='ease'){
      const r=plant.screws[plant.selected];
      r.limit=clamp(Math.round(r.limit*20)+(k==='raise'?1:-1),9,20)/20;return;
    }
    if(k==='cast'&&plant.fuel<this.reserve)return;
    if(k==='cast'&&this.capacity<this.demand){
      this.message='Мало тяги · проверьте винты и обороты';this.expires=this.line.now+3;return;
    }
    if(p==='fly'&&['power','brake','hover'].includes(k)){
      this.paused=k==='hover'?!this.paused:k==='brake';return;
    }
    if(p==='trim'){
      if(k==='centre'){this.servo=true;return}
      if(k==='up'||k==='down'||k==='left'||k==='right'){
        const field=['up','down'].includes(k)?'height':'side';
        this.servo=false;
        this[field]=clamp(this[field]+(['up','right'].includes(k)?.05:-.05),-3,3);
        return;
      }
    }
    if(k==='shoes'&&p==='secure'){this.secured=true;this.set('cast')}
    else if(k==='cast'&&p==='cast'&&this.secured){this.locked=false;this.set('ready')}
    else if(k==='power'&&p==='ready')this.launch();
    else if(k==='dock'&&p==='trim'&&this.aligned)this.dock();
    else if(k==='release'&&p==='clear'&&this.locked){this.secured=false;this.set('exit')}
    else {this.message=k==='dock'?'Замки не вошли · совместите рельсы':'Блокировка · '+stages[p];this.expires=this.line.now+1.6}
  }
  launch(){
    this.locked=false;this.speed=0;this.elapsed=0;this.paused=false;
    this.wind=this.cross;this.updraft=this.lift;
    this.duration=this.span/288*(16+.045*this.mass+.18*Math.abs(this.cross))*4/this.online;
    this.set('fly');
  }
  dock(){
    this.side=this.height=0;this.locked=true;this.port=this.to;
    this.set('lock');
  }
  update(h){
    if(this.message&&this.line.now>=this.expires)this.message='';
    // Local excursions of the two moored landing stages relative to the
    // permanent way. The weather changes the equilibrium, not the position.
    const response=1-Math.exp(-h/3);
    this.heave+=(.73*Math.sin(this.line.now*.13)+clamp(this.lift*.2,-.33,.33)-this.heave)*response;
    this.sway+=(.63*Math.cos(this.line.now*.094)+clamp(this.cross*.055,-.42,.42)-this.sway)*response;
    this.plant.step(this,h);
    if(this.dark||this.paused||(this.locked&&this.plant.fuel<this.reserve))return;
    this.age+=h;
    const d=this.block.owner;
    if(this.phase==='idle'&&d&&!d.at&&this.approaching(d)){
      this.train=d;this.to=d.dir===1?0:1;
      if(this.port!==this.to){this.plant.full();this.launch()}
      else this.set('board');
    }
    const automatic=!this.manual||!this.carried;
    switch(this.phase){
      case 'secure':if(automatic&&this.age>=1.2){this.secured=true;this.set('cast')}break;
      case 'cast':if(automatic&&this.capacity>=this.demand&&this.age>=.9){this.locked=false;this.set('ready')}break;
      case 'ready':if(automatic&&this.age>=.8)this.launch();break;
      case 'fly':{
        this.elapsed+=h*this.plant.rate;
        const u=Math.min(1,this.elapsed/this.duration),t=smooth(u),arch=4*t*(1-t);
        const old=this.x;
        this.x=this.ends[this.port]+(this.ends[this.to]-this.ends[this.port])*t;
        this.speed=(this.x-old)/h;
        this.wind+=(this.cross-this.wind)*(1-Math.exp(-h/2));
        this.updraft+=(this.lift-this.updraft)*(1-Math.exp(-h/2));
        this.side=clamp(this.wind,-20,20)*(.54*arch+.07*t);
        this.height=(10+clamp(this.updraft,-3,3)-.021*this.mass)*arch+(.5*this.updraft-.004*this.mass)*t;
        if(this.carried){this.carried.x=this.x;this.carried.carriage+=this.x-old}
        if(u===1){
          this.speed=0;this.servo=false;
          this.side=Math.round(this.side*20)/20;this.height=Math.round(this.height*20)/20;
          this.set('trim');
        }
        break;
      }
      case 'trim':
        if(automatic||this.servo){
          for(const k of ['height','side'])this[k]-=clamp(this[k],-.62*h,.62*h);
          if(this.aligned&&automatic)this.dock();
        }
        break;
      case 'lock':
        if(this.age>=1.1){
          if(this.carried)this.set('clear');
          else {this.empty++;this.set('board')}
        }
        break;
      case 'clear':if(automatic&&this.age>=.9){this.secured=false;this.set('exit')}break;
      case 'exit':
        if(Math.abs(this.train.x-this.x)>deckHalf+25){
          this.trips++;this.train=this.carried=null;this.set('idle');
        }
        break;
    }
  }
  // Always protect the open end. Neither a manual traction order nor an
  // express priority can move an axle across a missing linkspan.
  approaching(d){return (this.ends[d.dir===1?0:1]-d.x)*d.dir>=0}
  protect(d){
    if(this.block.owner!==d||d.at)return Infinity;
    if(this.train!==d&&!this.approaching(d)||this.train===d&&this.phase==='exit')return Infinity;
    if(this.carried===d)return 0;
    const board=this.train===d&&this.phase==='board'&&this.locked&&!this.dark;
    const end=this.ends[d.dir===1?0:1];
    return Math.max(0,(end-d.x)*d.dir-(board?0:deckHalf+29));
  }
  stop(d){
    d.speed=0;
    if(this.train===d&&this.phase==='board'&&this.locked&&!this.dark&&Math.abs(d.x-this.x)<.31){
      d.x=this.x;this.carried=d;this.to=1-this.port;this.set('secure');
    }
  }
}

// The articulated linkspans follow the two floating landing stages. Bind
// each abutment to the permanent way. Use rigid transforms for all vehicles.
export const apron=48;
export function crossingGeometry(path,f){
  const [a,b]=f.ends;
  const banks=path.banks=[a-deckHalf,b+deckHalf];
  path.gap=[banks[0]-apron,banks[1]+apron];
  const ramps=path.gap.map((x,i)=>{
    const dir=i?-1:1;
    const p=path.at(x),q=path.at(x+dir*apron);
    const bearing=Math.atan2(dir*(q[2]-p[2]),dir*(q[0]-p[0]));
    return {p,q,dir,bearing,x};
  });
  const point=(o,d)=>o.p.map((v,j)=>v+o.axis[j]*d);
  const frame={};
  function update(){
    for(const r of ramps){
      if(r.dir===1){r.p=path.at(r.x);r.q=path.at(r.x+apron)}
      const {p,q,dir,bearing}=r;
      const dx=(q[0]-p[0])*dir-f.sway*Math.sin(bearing);
      const dz=(q[2]-p[2])*dir+f.sway*Math.cos(bearing);
      const dy=(q[1]-p[1])*dir+f.heave;
      r.yaw=-Math.atan2(dz,dx);
      r.pitch=Math.atan2(dy,Math.hypot(dx,dz));
      const l=Math.hypot(dx,dy,dz);
      r.axis=[dx/l,dy/l,dz/l];
      r.center=point(r,dir*(apron+deckHalf));
    }
    const [w,e]=ramps,t=(f.x-a)/(b-a),arch=4*t*(1-t);
    f.span=Math.hypot(...e.center.map((v,j)=>v-w.center[j]));
    const delta=e.yaw-w.yaw;
    const yaw=w.yaw+t*Math.atan2(Math.sin(delta),Math.cos(delta)),pitch=w.pitch+(e.pitch-w.pitch)*t+arch*f.plant.pitch;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const z=f.side+arch*(14+45*f.plant.list);
    const p=w.center.map((n,j)=>n+(e.center[j]-n)*t);
    p[0]+=s*z;p[2]+=c*z;p[1]+=f.height-arch*f.plant.sink;
    frame.list=path.list=arch*f.plant.list;frame.p=p;frame.yaw=yaw;frame.pitch=pitch;
    frame.axis=[c*Math.cos(pitch),Math.sin(pitch),-s*Math.cos(pitch)];
  }
  update();
  path.running=x=>{
    if(x<=path.gap[0]||x>=path.gap[1])return path.at(x);
    if(x<=banks[0])return point(ramps[0],x-ramps[0].x);
    if(x>=banks[1])return point(ramps[1],x-ramps[1].x);
    return point(frame,x-f.x);
  };
  return {banks,ramps,frame,update};
}
