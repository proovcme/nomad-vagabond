import {TrainRegister} from './register.js';
// North line: four paired electric instruments. One key out per section.
// Times are seconds on the Channel clock (one real second at 1× = two minutes).
import {section,exchange,advanceCircuit,circuitFault,ring,communications,maintenance} from './circuit.js';
import {Service} from './dispatch.js';

export const trackName=i=>i?'II':'I';
export function printTime(t){
  const m=480+Math.floor(t*2+1e-6);
  return [Math.floor(m/60)%24,m%60].map(n=>String(n).padStart(2,'0')).join(':');
}
const plan=[[8,59,155,223,308],[308,244,155,86,8]];

export const phaseName={idle:'Нет запроса',calling:'Вызов…',offered:'Вызов принят',accepted:'Путь согласован',
  issued:'Жезл у машиниста',clear:'Семафор открыт',running:'На перегоне',arrived:'Сдать жезл'};

function makeTrain(stops,i){
  const d=new Service(stops,{passenger:true,limit:28});
  d.index=i?4:0;d.dir=i?-1:1;d.x=d.here.x;
  Object.assign(d,{number:38+i,lane:0,nextLane:i,manual:false,phase:'idle',age:0,section:null,
    planned:plan[i][d.index],shift:0,leg:0,delay:0,authority:false});
  return d;
}
export class NorthLine {
  constructor(stops){
    this.leg=300;this.timetable=plan;
    this.stops=stops;this.trains=[makeTrain(stops,0),makeTrain(stops,1)];
    this.sections=stops.slice(1).map((_,i)=>section(i));
    this.sounds=[];this.trace=[];this.now=0;this.journal=[];this.serial=0;this.crossings=0;
    this.register=new TrainRegister(this);
    for(const t of this.trains)this.register.enter(t,'стоит');
    this.points=stops.map(()=>[0,0]); // west and east end of each passing loop
  }
  block(d){return d.section||this.sections[Math.min(d.index,d.index+d.dir)]}
  due(d){return d.planned+d.shift}
  plan(i,start){
    const row=this.timetable[(i+start/this.leg)%2];
    return row.map((at,i)=>({i,at:start+at})).sort((a,b)=>a.at-b.at);
  }
  schedule(d){
    const from=d.at?d.index:d.index+d.dir;
    const dir=from===0?1:from===4?-1:d.dir;
    const round=d.leg+Number(!d.at&&dir!==d.dir);
    return this.timetable[dir===1?0:1].map((at,i)=>({i,at:round*this.leg+at+(d.at&&i===from?d.shift:0)}))
      .filter(s=>(s.i-from)*dir>=0).sort((a,b)=>dir*(a.i-b.i));
  }
  record(d,text,from=d.index,to=from){
    this.journal.unshift({time:this.now,number:d.number,from,to,text});
    this.journal.length=Math.min(36,this.journal.length);this.serial++;
  }
  occupied(d,lane){
    const other=this.trains[d.number===38?1:0];
    const dest=d.index+d.dir;
    return other.at&&other.index===dest&&other.lane===lane||
      !other.at&&other.index===dest&&Math.abs(other.x-other.here.x)<93&&other.lane===lane||
      other.section&&other.phase!=='arrived'&&other.index+other.dir===dest&&other.nextLane===lane;
  }
  unavailable(d){
    if(this.outages?.has('nord/'+d.index)||this.outages?.has('nord/'+(d.index+d.dir)))return 'Станция закрыта';
    if(this.block(d).closure)return this.block(d).closure.name;
    if(d.pathFault)return d.pathFault;
    if(d.tank?.blocked)return 'Экипировка';
    const b=this.block(d);
    if(d.noPower)return 'Нет тока';
    if(!d.pilot){
      if(circuitFault(b))return circuitFault(b);
      if(b.relay)return 'Отказ электрозамка';
    }
    if(b.owner&&b.owner!==d)return 'Перегон занят № '+b.owner.number;
    if(this.occupied(d,d.nextLane))return 'Путь '+trackName(d.nextLane)+' занят';
    return '';
  }
  reason(d){
    if(this.block(d).closure)return this.block(d).closure.name;
    if(this.block(d).jam&&!d.pilot)return 'Заклинило крыло';
    if(d.frozen)return 'Холодное депо';
    if(d.alarm)return 'Воздушная тревога';
    if(d.damaged)return 'Повреждён мост';
    if(d.here.closed)return 'Запрет форта';
    if(d.hold)return 'Задержан';
    if(!d.boarded||d.open||d.doors)return 'Посадка';
    if(this.due(d)>this.now+.00001)return 'По графику в '+printTime(this.due(d));
    return '';
  }
  set(d,phase){d.phase=phase;d.age=0;d.authority=false}
  lock(d){
    this.points[d.index+d.dir][d.dir===1?0:1]=d.nextLane;
    this.points[d.index][d.dir===1?1:0]=d.lane;
  }
  station(d,key,at){
    if(at!==d.index&&at!==d.index+d.dir)return 'Чужой пост';
    if(['hook','crank','speak','dot','dash','letter','erase','send'].includes(key))return communications(this,d,key,at);
    if(['wire','jam','relay','inspect','isolate','splice','free','reset','pilot'].includes(key))return maintenance(this,d,key,at);
    const receiving=['road','accept','tend','throw','bolt'].includes(key);
    if(at!==d.index+(receiving?d.dir:0))return receiving?'Рычаг соседнего поста':'Только на станции отправления';
    return this.action(d,key);
  }
  action(d,key){
    const b=this.block(d),a=d.index,z=a+d.dir;
    if(key==='shift'){
      d.manual=!d.manual;if(!d.manual){d.tended=false;d.bolted=false}
      this.record(d,d.manual?'Пост принят':'Автовахта');
      return '';
    }
    if(key==='wire')return maintenance(this,d,key,a);
    if(!d.at)return 'Жезл в поезде до полной остановки';
    if(key==='hold'){d.command('hold');this.record(d,d.hold?'Задержан':'Задержка снята');return ''}
    if(key==='later'||key==='earlier'){
      d.shift=Math.max(8-d.planned,Math.min(180,d.shift+(key==='later'?2.5:-2.5)));
      this.record(d,'Новое отправление '+printTime(this.due(d)));return '';
    }
    if(key==='return'&&d.phase==='arrived'){
      if(!d.pilot&&(circuitFault(b)||b.relay||d.noPower)&&!d.inserted){
        d.inserted=true;this.record(d,'Жезл вставлен · нет подтверждения');return 'Восстановите цепь жезловых аппаратов';
      }
      if(!d.pilot&&(circuitFault(b)||b.relay||d.noPower))return 'Нет подтверждения';
      if(!d.pilot)ring(this,d,'2-1');
      d.inserted=false;
      this.record(d,'Прибыл полностью · '+b.code+(d.pilot?' · приказ погашен':' сдан'),a,b.id===a?a+1:a-1);
      b.owner=null;d.section=null;d.pilot=false;this.set(d,'idle');return '';
    }
    if(key==='cancel'&&d.phase!=='arrived'&&d.phase!=='idle'){
      if(!d.pilot&&d.section&&(circuitFault(b)||d.noPower||b.relay))return 'Нет связи';
      if(!d.pilot)ring(this,d,'3-5');
      d.pilot=false;d.tended=false;d.bolted=false;
      if(d.section){b.owner=null;d.section=null}
      this.set(d,'idle');this.record(d,'Отмена · путь закрыт',a,z);return '';
    }
    if(['tend','throw','bolt'].includes(key)){
      if(!['idle','calling','offered'].includes(d.phase))return 'Маршрут заперт';
      if(key==='tend'){d.tended=!d.tended;return ''}
      if(d.phase!=='offered'||d.age<1)return 'Стрелочник идёт к переводу';
      if(this.unavailable(d))return this.unavailable(d);
      d.tended=true;
      if(key==='throw'){
        if(d.bolted)return 'Снимите замок';
        this.points[z][d.dir===1?0:1]=d.nextLane;
      }else{
        if(this.points[z][d.dir===1?0:1]!==d.nextLane)return 'Переведите остряки';
        d.bolted=!d.bolted;
      }
      return '';
    }
    if(key==='road'){
      if(d.bolted)return 'Снимите замок';
      if(d.phase==='arrived')return 'Сдайте жезл '+b.code;
      if(!z||z===4)return 'На конечной один путь';
      if(!['idle','calling','offered'].includes(d.phase))return 'Маршрут заперт · сначала отмените';
      d.nextLane=1-d.nextLane;
      this.record(d,'Приём на '+trackName(d.nextLane),z,a);return '';
    }
    if(d.phase==='arrived')return 'Сдайте жезл '+b.code;
    if(key==='signal'&&d.phase==='clear'){
      this.set(d,'issued');this.record(d,'Выходной закрыт');return '';
    }
    const denied=this.unavailable(d);
    if(denied)return denied;
    if(key==='call'&&d.phase==='idle'){
      ring(this,d,'1');this.set(d,'calling');this.record(d,'Примете № '+d.number+'?',a,z);
    }else if(key==='accept'&&d.phase==='offered'){
      if(d.age<1)return 'Стрелочник идёт к переводу';
      if(d.tended&&!d.bolted)return 'Заприте стрелку';
      // Recheck the receiving berth on acceptance, not just at the bell.
      b.owner=d;d.section=b;this.set(d,'accepted');
      this.lock(d);d.bolted=false;d.tended=false;
      ring(this,d,'3-1',b.phone?.connected?'Принимаю на '+(d.nextLane?'второй':'первый')+' путь':'');
      this.record(d,'Принимаю на '+trackName(d.nextLane),z,a);
    }else if(key==='issue'&&d.phase==='accepted'){
      this.set(d,'issued');this.record(d,(d.pilot?'Приказ подписан · ':'Выдан жезл ')+b.code,a,z);
    }else if(key==='signal'&&d.phase==='issued'){
      if(this.reason(d))return this.reason(d);
      this.set(d,'clear');d.authority=true;this.record(d,d.pilot?'По приказу · выходной закрыт':'Выходной открыт',a,z);
    }else return 'Порядок: вызов, согласие, жезл, сигнал';
    return '';
  }
  tick(d,h){
    d.age+=h;
    if(d.at){
      const b=this.block(d);
      if(d.phase==='calling'&&!circuitFault(b)&&!d.noPower&&d.age>=1){
        ring(this,d,'1 3-1');this.set(d,'offered');this.record(d,'Слышу вас',d.index+d.dir,d.index);
      }
      if(d.phase==='offered'&&!d.tended&&d.age>=(d.manual?3:1.05))this.action(d,'accept');
      if(!d.manual){
        if(['idle','calling','offered'].includes(d.phase)){
            d.nextLane=Number(d.dir<0&&d.index>1);
            if(this.occupied(d,d.nextLane)&&d.index+d.dir>0&&d.index+d.dir<4)d.nextLane=1-d.nextLane;
        }
        if(d.phase==='arrived'&&d.age>=.65)this.action(d,'return');
        else if(d.phase==='idle'&&d.wait>.35&&this.due(d)-this.now<7&&!d.hold)this.action(d,'call');
        else if(d.phase==='accepted'&&d.age>=.66)this.action(d,'issue');
        else if(d.phase==='issued'&&!this.reason(d))this.action(d,'signal');
      }
      d.authority=d.phase==='clear'&&!this.reason(d)&&!this.unavailable(d);
      if(!d.authority&&d.phase==='clear')this.set(d,'issued');
    }
    const at=d.at;
    const exit=d.lane&&Math.abs(d.x-d.here.x)<86;
    const approach=d.nextLane&&d.remaining<86;
    d.limit=exit||approach?12:d.nextLane?Math.min(28,Math.sqrt(144+2*d.decel*(d.remaining-86))):28;
    if(d.pilot)d.limit=Math.min(10,d.limit);
    d.step(h);
    if(at&&!d.at){
      d.delay=Math.max(0,this.now-this.due(d));d.shift=0;
      if(!d.pilot)ring(this,d,'2');
      d.section.phone=null;this.set(d,'running');
      this.register.enter(d,'отпр.');
      this.record(d,'Отправлен · '+d.section.code,d.index,d.index+d.dir);
    }else if(!at&&d.at){
      d.lane=d.nextLane;
      if(d.index===0||d.index===4)d.leg++;
      d.planned=this.leg*d.leg+this.timetable[d.dir===1?0:1][d.index];
      d.nextLane=Number(d.dir<0&&d.index>1);
      this.register.enter(d,'приб.');
      this.set(d,'arrived');this.record(d,'Прибыл на '+trackName(d.lane));
      if(this.trains.some(q=>d!==q&&q.at&&q.index===d.index)){
        this.crossings++;this.record(d,'Скрещение № 38 / 39');
      }
    }
  }
  step(h){
    this.now+=h;this.ferry?.update(h);
    for(const b of this.sections)advanceCircuit(this,b,h);
    for(const d of this.trains)this.tick(d,h);
    if(this.freights)for(const g of this.freights)g.advance(h);
    exchange(this);
    this.register.advance();
    if(!this.trace.length||this.now-this.trace.at(-1).time>=1){
      this.trace.push({time:this.now,x:this.trains.map(d=>d.x),goods:this.freights?.map(g=>g.x)});
      if(this.trace.length>this.leg+30)this.trace.shift();
    }
  }
  green(index,lane,dir){
    return this.trains.some(d=>!this.block(d).closure&&!d.pathFault&&!d.pilot&&d.index===index&&d.lane===lane&&d.dir===dir&&
      (d.at?d.authority&&!this.reason(d)&&!this.unavailable(d):Math.abs(d.x-d.here.x)<34));
  }
}
