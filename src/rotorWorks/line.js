// Port seconds. Two consecutive consignments supply a port/starboard pair.
// Factory time may accelerate independently of a pedestrian and a handwheel.
export const orders=[32,28,26];
export const jobs=['Лесной двор','Кузница','Сборка','Балансировка','Разгон','Проба под нагрузкой','Выбег','К погрузке','На барже'];
export const duration=[12,10,9,7,9,12,10,12,38];
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
export class RotorLine{
  constructor(report=()=>{}){
    this.report=report;
    this.drive=0;this.time=0;this.phase=0;this.age=0;this.serial=1;
    this.wood=8;this.hubs=2;this.sent=0;this.returns=0;
    this.auto=true;this.hold=false;this.running=true;
    this.rpm=0;this.turn=0;this.trim=0;this.passed=false;
    this.message='Заказ № 1 · средняя пара «Бродяги»';
  }
  get size(){return orders[Math.floor((this.serial-1)/2)%3]}
  get error(){return [2,-1,-2,1][(this.serial-1)%4]-this.trim}
  get progress(){return Math.min(1,this.age/duration[this.phase])}
  // One clock for the vessel, winch, consignment and acceptance ledger.
  get crossing(){return this.phase===8?this.progress:0}
  get leg(){return clamp(Math.min(this.crossing,1-this.crossing)/.32)}
  get distance(){return ease(this.leg)}
  get speed(){return 4*this.leg*(1-this.leg)}
  get transfer(){return clamp((Math.min(this.crossing,1-this.crossing)-.32)/.14)}
  get exchange(){return ease(clamp((this.crossing-.46)/.08))}
  get unload(){return ease(clamp((this.transfer-.23)/.54))}
  get lift(){return 5.32*ease(clamp(Math.min(this.transfer,1-this.transfer)/.23))}
  get step(){return jobs[this.phase]}
  get prompt(){
    if(this.supply?.rotorWaiting)return this.supply.rotorWaiting;
    if(this.phase===8){
      if(this.leg===1)return this.progress<.5?'Кран верфи снимает комплект':'Грузим лес и металл';
      return this.progress<.5?'Баржа идёт к верфи':'Обратный рейс с сырьём';
    }
    if(this.phase===6)return this.passed?'Проба пройдена · выбег':'Проба прервана · выбег';
    if(!this.running)return 'Линия остановлена';
    if(this.phase===3&&this.auto)return this.error?'Смена балансирует лопасть':'Баланс в норме';
    if(this.phase===3&&this.error)return 'Сместите груз на '+(this.error>0?'+':'')+this.error+' дел.';
    if(this.phase===3&&!this.auto)return 'Стрелка на нуле · разрешите пуск';
    if(this.phase===7&&this.hold&&this.progress===1)return 'Баржа задержана у причала';
    return this.step+' · '+Math.floor(100*this.progress)+' %';
  }
  tell(text){this.message=text;this.report('Винтовые заводы · '+text)}
  next(){
    this.age=0;this.phase++;
    if(this.phase===1){this.wood-=4;this.supply?.cutTimber?.(this.serial)}
    if(this.phase===2)this.hubs--;
    if(this.phase===3)this.tell('№ '+this.serial+' · проверьте баланс перед пуском');
    if(this.phase===4)this.tell('Сирена · стенд закрыт, идёт разгон');
    if(this.phase===6){this.passed=true;this.tell('Проба пройдена · снимаем нагрузку')}
    if(this.phase===8){this.tell('№ '+this.serial+' · комплект на пути в Порт-Авал')}
    if(this.phase===9){
      this.supply?.receiveReturn();
      this.serial++;this.phase=0;
      this.wood+=4;this.hubs++;this.returns++;this.passed=false;this.trim=0;
      this.tell('Получены лес, металл и возвратная втулка');
    }
  }
  command(key){
    switch(key){
      case 'auto':this.auto=!this.auto;break;
      case 'power':this.running=!this.running;if(!this.running&&this.phase===5)this.age=0;break;
      case 'hold':this.hold=!this.hold;break;
      case 'less':case 'more':
        if(this.phase===3){this.auto=false;this.trim=Math.max(-3,Math.min(3,this.trim+(key==='more'?1:-1)))}
        break;
      case 'start':
        if(this.phase===3&&this.running&&!this.error)this.next();
        else if(this.phase===3)this.tell('Блокировка · проверьте баланс и привод');
        break;
      case 'brake':
        if(this.phase===4||this.phase===5){
          this.phase=6;this.age=0;this.passed=false;this.auto=false;
          this.tell('Проба прервана · после выбега верните винт на весы');
        }
        break;
    }
  }
  advance(dt){
    while(dt>1e-8){
      const h=Math.min(.1,dt);dt-=h;
      const moving=this.running||this.phase===8||this.phase===6;
      this.time+=h;
      if(this.running)this.drive+=h;
      const target=this.running&&(this.phase===4||this.phase===5)?84:0;
      this.rpm+=Math.sign(target-this.rpm)*Math.min(Math.abs(target-this.rpm),h*(target?10:9));
      this.turn=(this.turn+this.rpm*h*Math.PI/30)%(Math.PI*2);
      if(!moving)continue;
      if(this.phase===3&&!this.auto)continue;
      if(this.phase===7&&this.hold&&this.progress===1)continue;
      if(this.phase===5&&this.rpm<84){this.age=0;continue}
      this.age+=h;
      if(this.phase===8&&this.progress>=.5&&this.sent<this.serial){
        this.sent++;this.supply?.acceptRotor();this.tell('Верфь приняла комплект № '+this.sent);
      }
      if(this.phase===8&&this.progress>=.5&&this.supply&&!this.supply.raw&&!this.supply.takeReturn()){
        this.age=duration[8]*.5;break;
      }
      if(this.phase===3&&this.auto&&this.progress>=.65)this.trim+=this.error;
      if(this.progress<1)continue;
      if(this.phase===4&&this.rpm<84)continue;
      if(this.phase===6&&!this.passed){this.phase=3;this.age=0;continue}
      if(this.phase===7&&this.hold)continue;
      this.next();
    }
  }
}
