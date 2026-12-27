import {TrimStation,distribute,travel} from '../sim/trim.js';
import {trainPosition} from '../sim/shuttle.js';
import {gross} from './brakes.js';
import {clamp} from './dispatch.js';

const links={cotentinRail:0,seineRail:1,normandyRail:2,picardyRail:3,chalkCoastRail:5};
const tonnes=d=>d.mass??39+.08*d.riders;
const wagonLoads=hold=>hold?hold.wood*4+hold.parts*3:0;
const section=(d,i)=>(d.x-d.stops[i].x)/(d.stops[i+1].x-d.stops[i].x);

// Each pair of bearings takes the reactions of the live load. Sidings
// remain on the scale after uncoupling. A free deck carries its own mass.
export function weigh(chain,routes,yards,ore,stations,clock=chain.life.origin+chain.life.now){
  const n=chain.north,f=n.ferry;
  for(const s of stations)s.tons=0;
  const span=(i,u,t)=>distribute(stations[i],stations[i+1],u,t);
  for(const d of n.trains.concat(n.freights)){
    const i=Math.min(d.index,d.index+d.dir);
    if(f.carried===d){
      if(f.locked)stations[3+f.port].tons+=tonnes(d);
    }else if(d.at||i===3)stations[d.at?d.index:d.x<=f.ends[0]?3:4].tons+=tonnes(d);
    else span(i,section(d,i),tonnes(d));
  }
  for(const w of n.goods.wagons)if(w.station!=null)stations[w.station].tons+=gross(w);
  for(const {key,d} of routes){
    const i=links[key];
    if(i!=null)span(i,section(d,0),(d.passenger?39:58)+.08*d.riders+wagonLoads(chain.holds[key]));
  }
  for(const [j,{r}] of yards.entries()){
    stations[j?3:1].tons+=12;
    for(const c of r.cars)stations[j?3:1].tons+=5+(c.full?c.lot==='wood'?4:1:0);
  }
  for(const d of chain.trials)span(d.a,d.x/d.length,(d.mag?18:9)+d.bags*.025);
  const {train,oil}=chain.traction;
  span(3,train.x/train.length,25+.076*train.riders);
  span(3,oil.x/oil.length,52+oil.cargo.diesel*.00084+oil.cargo.petrol*.00074+oil.fuel*.00084);
  const life=chain.life,press=life.press;
  const x=press.drive?.x??trainPosition(press.trainTime(clock),ore.phase,ore.timetable);
  span(3,(x-ore.from)/(ore.to-ore.from),61+press.wagon*12+wagonLoads(chain.holds.picardyRail));
}

export function stability(chain,routes,yards,ore){
  const n=chain.north,life=chain.life,store=chain.depot.store;
  ore.timetable={start:ore.from,distance:ore.to-ore.from,run:ore.run};
  const names=[...n.stops.map(s=>s.name),'Бичи-Хед','Дандженесс'];
  const posts=names.map((name,i)=>Object.assign(new TrimStation(),{name,i,notice:''}));
  const trims=chain.trim={posts,selected:3,draw:0,pull:0,auto:true,stroke:0,shear:0,
    get post(){return posts[this.selected]},
    command(key){
      const p=this.post;
      switch(key){
        case 'previous':case 'next':this.selected=(p.i+posts.length+(key==='next'?1:-1))%posts.length;break;
        case 'isolate':p.hold=!p.hold;break;
        case 'pump':p.pump=!p.pump;break;
        case 'trim':p.auto=!p.auto;p.setting=p.ram;break;
        case 'plus':case 'minus':p.jack(key==='plus'?.05:-.05);break;
        case 'winch':this.auto=!this.auto;break;
        case 'wind':case 'pay':if(!life.grid.power('rail','rail','stability'))return;this.auto=false;this.pull=clamp(this.pull+(key==='wind'?.2:-.2));break;
        case 'first':case 'second':{
          const d=p.drives[Number(key==='second')];d.running=!d.running;break;
        }
      }
    },
    step(h,moor,clock){
      weigh(chain,routes,yards,ore,posts,clock);
      const power=life.grid?.power('rail','rail','stability')!==false;
      const prev=trims.pull;
      if(power&&this.auto)this.pull+=clamp(.65-this.pull,-h*.13,h*.13);
      this.draw=power?(prev!==this.pull?3:this.pull>0?1:0):0;
      for(const p of posts){
        p.step(h,power,store);this.draw+=p.draw;
      }
      const x=baseX-moor[0],z=baseZ-moor[2];
      this.stroke=Math.hypot(x,z)-ore.length;
      this.shear=(baseX*moor[2]-baseZ*moor[0])/ore.length;
      const excess=Math.max(Math.abs(this.stroke)/travel,Math.abs(this.shear)/21);
      const joint=excess>=1?'Предел хода компенсатора':'';
      for(const p of posts){
        const note=p.reason||(p.i===3?joint:'');
        if(note===p.notice)continue;
        p.notice=note;
        life.sim?.report('rail','rail',p.name,note||'Путь вновь открыт','Устойчивость',undefined,'balance-'+p.i);
      }
      const impose=(d,i,mass,high=false)=>{
        const a=posts[i],b=posts[i+1];
        const diff=Math.abs(a.level-b.level);
        const restriction=a.reason||b.reason||(i===3?joint:'');
        const target=d.dir>0?b:a;
        const overload=d.at&&target.tons+mass>target.capacity;
        const fraction=i===3?excess:0;
        d.pathFault=restriction|| (overload?'Превышена нагрузка · '+target.name:'');
        d.pathLimit=d.pathFault?0:diff>.23||fraction>.82?5:diff>.12||fraction>.62?10:Infinity;
        // Already committed traffic must leave the deck clear, even
        // after withdrawal of the next departure authority.
        if(high&&n.ferry.carried===d)d.pathLimit=5;
      };
      for(const d of n.trains.concat(n.freights))impose(d,Math.min(d.index,d.index+d.dir),tonnes(d),true);
      for(const {d,key} of routes)if(links[key]!=null)impose(d,links[key],0);
      for(const d of chain.trials)impose(d,d.a,0);
      for(const d of [chain.traction.train,chain.traction.oil,life.press])impose(d,3,0);
    }
  };
  const baseX=ore.length*Math.cos(ore.line.rotation.y),baseZ=-ore.length*Math.sin(ore.line.rotation.y);
  return trims;
}
