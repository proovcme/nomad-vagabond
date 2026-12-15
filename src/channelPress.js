import {mealPrice,portTime} from './channelLife.js';

// The freight engine is steam powered. A signal failure holds it at the
// next terminal. Both the scene and the cargo ledger use this train clock.
export class ChannelPress {
  constructor(life,route){
    this.life=life;
    this.half=route.run+5;
    this.phase=route.phase+life.origin;
    this.issues=[];
    this.number=0;
    this.serialFinished=false;
    this.nextColumn=0;
    this.stock=2;
    this.backlog=0;
    this.repaired=0;
    this.inspections=0;
    this.lostTime=0;
    this.missing=false;
    this.cut=false;
    this.terminal=null;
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
    const previous=this.issues[0]?.quotes||quotes;
    // The cinema story runs once. A later shortage must not rewind the serial.
    const episode=this.serialFinished?null:kind==='morning'?(this.number===0?'ticket':null):kind;
    if(kind==='repair')this.serialFinished=true;
    this.issues.unshift({
      number:++this.number,kind,time:l.now,day:portTime(l.now).day,
      episode,water:{...l.water},
      column:kind==='missing'?null:this.nextColumn++,
      quotes,previous,stock:this.stock,backlog:this.backlog,repaired:this.repaired,
      missing:this.missing,cut:this.cut,stopped:this.stopped,
      dispatches:l.history.slice(0,5),kits:l.ledger.kits,
      storm:!!l.closed?.('rig',l.now),
    });
    this.issues.length=Math.min(24,this.issues.length);
  }
  update(t){
    const {life}=this,ledger=life.ledger;
    const time=this.trainTime(t+life.origin)-life.origin;
    const leg=Math.floor((time+this.phase)/this.half);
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
    if(!this.stopped&&leg>Math.floor((time-1+this.phase)/this.half)){
      if(leg%2){
        // After reopening, the company adds two wagons to clear the queue.
        const lots=Math.min(this.relief?6:4,6-this.stock);
        this.stock+=lots;
        if(lots)life.event('Пикардийская линия · руды для дока в Булони +'+lots+'.');
      }
      if(this.cut){
        this.terminal=leg*this.half-this.phase;
        life.event('Товарный поезд остался у платформы. Станция '+(leg%2?'Булонь.':'Дьеп.'));
        extra='held';
      }
    }
    if(this.cut&&t>=810&&ledger.kits){
      ledger.kits--;
      this.relief=true;
      this.cut=false;
      if(this.stopped)this.lostTime=t-this.terminal;
      this.terminal=null;
      life.event('Бригада замены получила ремкомплект. Сигналы снова работают.');
      extra='open';
    }
    if(t%90===0){
      this.backlog++;
      const count=Math.min(this.backlog,this.stock,ledger.kits,2);
      if(count){
        this.backlog-=count;
        this.stock-=count;
        ledger.kits-=count;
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
    if(t%720===0)this.print('morning');
    if(extra)this.print(extra);
  }
}
