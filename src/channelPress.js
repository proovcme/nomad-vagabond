import {mealPrice,portTime} from './channelLife.js';

// The freight engine is steam powered. A signal failure holds it at the
// next terminal. Both the scene and the cargo ledger use this train clock.
export class ChannelPress {
  constructor(life,route){
    this.life=life;
    this.half=route.run+5;
    this.phase=route.phase+life.origin;
    this.issues=[];this.pending=[];
    this.number=0;
    this.serialFinished=false;
    this.nextColumn=0;
    this.stock=2;
    // The first morning train has already left the pit. Unaccepted
    // consignments stay in the wagon on the way back to Dieppe.
    this.wagon=Math.floor(this.phase/this.half)%2?0:4;
    this.pit=1;
    this.hoist=0;
    this.mined=0;
    this.backlog=0;
    this.repaired=0;
    this.inspections=0;
    this.lostTime=0;
    this.missing=false;
    this.cut=false;
    this.terminal=null;this.repairDue=null;
    this.print('morning');
  }
  get stopped(){return this.terminal!==null}
  trainTime(time){
    return this.terminal===null?time-this.lostTime:this.terminal+this.life.origin;
  }
  get orePrice(){return 9-Math.min(this.stock,5)+Math.min(3,this.backlog)+(this.stopped?3:0)}
  print(kind){
    const l=this.life;
    const quotes=[this.orePrice,mealPrice(l.sites.dover),mealPrice(l.sites.boulogne)];
    const previous=this.pending.at(-1)?.quotes||this.issues[0]?.quotes||quotes;
    // The cinema story runs once. A later shortage must not rewind the serial.
    const episode=kind==='midnight'||kind==='gold'||kind==='jonah'||kind==='atlas'||kind==='meridian'||this.serialFinished?null:kind==='morning'?(this.number===0?'ticket':null):kind;
    if(kind==='repair')this.serialFinished=true;
    this.pending.push({
      number:++this.number,kind,mail:kind==='midnight'?l.meridian.mail:null,deal:kind==='gold'?l.sun.done:null,postcard:kind==='jonah'?l.fair.tale:null,time:l.now,day:portTime(l.now).day,
      convoy:l.atlantic?.bulletin,letter:l.atlantic?.active.note,
      episode,leclerc:l.aval?.parcel===6&&!this.keyPrinted,water:{...l.water},
      signal:l.meridian.latest,patrol:l.patrol?.log[0],
      column:kind==='missing'?null:this.nextColumn++,
      quotes,previous,stock:this.stock,backlog:this.backlog,repaired:this.repaired,
      missing:this.missing,cut:this.cut,stopped:this.stopped,
      dispatches:l.history.slice(0,5),kits:l.ledger.kits,
      storm:!!l.closed?.('rig',l.now),
    });
    if(l.aval?.parcel===6)this.keyPrinted=true;
    if(this.pending.length>24)this.pending.shift();
    this.runPress();
    if(this.pending.length===1)l.event('Булонь · нет тока в типографии. Набор оставили на станке.');
  }
  runPress(){
    if(!this.pending.length||this.life.grid?.power('boulogne','works','press')===false)return;
    for(const issue of this.pending)this.issues.unshift(issue);
    this.pending.length=0;
    this.issues.length=Math.min(24,this.issues.length);
  }
  dispatchCrew(){
    if(!this.stopped||this.repairDue!==null||!this.life.ledger.kits)return;
    this.life.ledger.kits--;
    this.repairDue=this.life.now+24;
    this.life.event('Дьеп · аварийная бригада взяла ремкомплект и выехала к сигналам.');
  }
  loadOre(){
    this.life.logistics?.freight('picardyRail',0);
    const lots=Math.min(this.pit,(this.relief?6:4)-this.wagon);
    this.wagon+=lots;this.pit-=lots;
    if(lots)this.life.event('Дьеп · из рудного бункера на поезд передано партий — '+lots+'.');
  }
  unloadOre(){
    this.life.logistics?.freight('picardyRail',1);
    const lots=Math.min(this.wagon,6-this.stock);
    this.wagon-=lots;
    this.stock+=lots;
    if(lots)this.life.event('Пикардийская линия · руды для дока в Булони +'+lots+'.');
  }
  update(t){
    this.runPress();
    if(!this.drive&&!this.stopped&&this.life.grid?.power('rail')===false){
      const phase=(this.trainTime(t+this.life.origin)-this.life.origin+this.phase)%this.half;
      if(phase>=4&&phase<5)this.lostTime++;
    }
    this.drive?.advanceTo(t+this.life.origin);
    const {life}=this,ledger=life.ledger;
    const time=this.trainTime(t+life.origin)-life.origin;
    const leg=Math.floor((time+this.phase)/this.half);
    if(this.pit<6&&life.grid?.power('mine','works','pit')!==false&&++this.hoist===54){
      this.hoist=0;this.pit++;this.mined++;
      if(this.pit===6)life.event('Дьеп · бункер полон. Подъёмник ждёт товарного.');
    }
    const dwell=time+this.phase-leg*this.half;
    if(!this.drive&&!this.stopped&&leg%2===0&&dwell>=2&&dwell<3){
      this.loadOre();
    }
    let extra;
    if(t===90){
      this.missing=true;
      life.event('Дьеп · инженер Вера Ланская не приняла дежурство.');
      extra='missing';
    }
    if(t%90===0&&this.missing&&!this.relief){
      this.inspections++;
      if(this.inspections===2){
        this.cut=true;
        life.event('Дьеп · питание сигналов отключено. Поезду предписано остановиться на ближайшей станции.');
        extra='cut';
      }
    }
    if(!this.drive&&!this.stopped&&leg>Math.floor((time-1+this.phase)/this.half)){
      if(leg%2){
        this.unloadOre();
      }
      if(this.cut){
        this.terminal=leg*this.half-this.phase;
        life.event('Товарный поезд остался у платформы. Станция '+(leg%2?'Булонь.':'Дьеп.'));
        extra='held';
      }
    }
    if(this.cut&&(this.repairDue!==null?t>=this.repairDue:t>=810&&ledger.kits)){
      if(this.repairDue===null)ledger.kits--;
      this.repairDue=null;
      this.relief=true;
      this.cut=false;
      if(this.stopped)this.lostTime=t-this.terminal;
      this.terminal=null;
      life.event('Бригада замены получила ремкомплект. Сигналы снова работают.');
      extra='open';
    }
    if(t%90===0){
      this.backlog++;
      const dock=life.logistics?.dock||ledger;
      const count=life.grid?.power('boulogne','works','dock')===false?0:Math.min(this.backlog,this.stock,dock.kits,2);
      if(count){
        this.backlog-=count;
        this.stock-=count;
        dock.kits-=count;
        this.repaired+=count;
        life.event('Булонь · завершён ремонт в доке. Сдано судов за вахту — '+count+'.');
      }
      if(!this.stock&&this.backlog&&!this.shortage){
        this.shortage=true;
        life.event('Булонь · док переносит сдачу судов. Нет руды.');
        extra='dock';
      }else if(this.shortage&&count){
        this.shortage=false;
        life.event('В Булони снова сдают суда из ремонта.');
        extra='repair';
      }
    }
    life.aval.update(t,life);
    life.meridian.update(t,life);
    if(t%720===0)this.print('morning');
    if(extra)this.print(extra);
    life.post.update(t,life);
  }
}
