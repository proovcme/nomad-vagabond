const cap=x=>Math.max(0,Math.min(1,x));
const transit={taxi:[10,5],roll:[38,4],cruise:[55,29],landing:[22,8]};

export class SkyhookRun{
  constructor(){
    this.phase='idle';this.time=0;this.armed=false;this.cable=0;
    this.bag=false;this.delivered=0;this.mark='Готов к вылету';this.drift=0;
  }
  command(key){
    if(key==='request'&&['idle','done','missed'].includes(this.phase)){
      this.phase='queued';this.time=0;this.armed=false;this.drift=0;this.mark='Ожидает разрешения';
    }
    if(key==='hook'&&(this.phase==='queued'||this.phase==='pickup'))this.armed=!this.armed;
  }
  advance(h,wind,life){
    if(this.phase==='queued'){
      this.mark=wind.blocked?'Шквал у мачты · ждём окна':life.ledger.millParts<=2?'Булонь ждёт запчасти':'Снижаемся к мачте';
      if(wind.blocked||life.ledger.millParts<=2)return;
      this.phase='pickup';this.time=0;
    }
    const before=this.time;this.time+=h;
    const extended=this.phase==='pickup'&&this.armed&&this.time<13.65;
    this.cable+=(Number(extended)-this.cable)*(1-Math.exp(-h*(extended?3.5:1.55)));
    if(this.phase==='pickup'&&before<12&&this.time>=12){
      if(this.cable>.75&&!wind.blocked&&Math.abs(wind.cross)<14&&life.ledger.millParts>2){
        life.ledger.millParts--;this.bag=true;this.mark='Мешок на крюке · выбираем трос';
        life.event('Stinson · подхвачен мешок с запчастями в Булони.');
      }else this.mark='Захват не состоялся · пакет остался в Булони';
    }
    if(this.phase==='pickup'&&this.time>=16){
      this.phase=this.bag?'crossing':'missed';
      if(this.bag)this.mark='Ремкомплект на борту · курс на Порт-Авал';
    }
    if(this.phase==='crossing'&&this.time>=38){
      this.phase='drop';this.drift=0;this.mark='Мешок на парашюте';
    }
    if(this.phase==='drop'){
      this.drift+=wind.delivery*h*.12;
      if(this.time>=46){
        this.phase='done';this.bag=false;
        if(Math.abs(this.drift)>9){this.mark='Мешок унесло за мол';life.event('Stinson · мешок снесло за ремонтный мол.');return}
        life.renewal.store.parts++;this.delivered++;this.mark='Мешок принят ремонтным молом';
        life.event('Ремонтный мол · получен авиаремкомплект.');
      }
    }
  }
  get status(){
    return this.phase==='pickup'&&this.time<12?'До мачты '+Math.ceil(12-this.time)+' с · '+(this.armed?'крюк выпущен':'выпустите крюк'):this.mark;
  }
}

export class TwinRun{
  constructor(){
    this.side=0;this.phase='park';this.u=0;this.left=0;this.right=0;
    this.speed=0;this.yaw=0;this.bank=0;this.slip=0;this.cut=false;this.runs=0;
    this.a=0;this.b=0;this.diverted=false;this.diversions=0;
  }
  command(key){
    if(key==='dispatch'&&this.phase==='park'){this.diverted=false;this.phase='wait'}
    if(key==='engine'&&this.phase==='cruise')this.cut=!this.cut;
  }
  advance(h,wind){
    if(this.phase==='wait'&&!wind.closed)this.phase='taxi';
    const powered=!['wait','park'].includes(this.phase);
    const target=powered?(this.phase==='taxi'?.73:.97):0;
    this.left+=(Number(!this.cut)*target-this.left)*(1-Math.exp(-h*1.65));
    this.right+=(target-this.right)*(1-Math.exp(-h*1.65));
    this.a+=h*this.left*28;this.b+=h*this.right*28;
    const airborne=this.phase==='cruise',asym=this.right-this.left;
    this.yaw+=(asym*.22*(airborne?1:0)-this.yaw)*(1-Math.exp(-h*1.2));
    this.bank+=((airborne?wind.cross*.009-asym*.24:0)-this.bank)*(1-Math.exp(-h*2.15));
    this.slip+=((airborne?wind.cross*.48+asym*7.7:0)-this.slip)*(1-Math.exp(-h*.77));
    if(airborne&&this.side===1&&wind.doverClosed&&this.u>.52){
      // Reverse the same corridor without resetting distance or height.
      this.side=0;this.u=1-this.u;this.diverted=true;this.diversions++;
    }
    const leg=transit[this.phase];
    if(!leg)return;
    const [normal,duration]=leg;
    const targetSpeed=this.phase==='cruise'?24+normal*(this.left+this.right)*.29:normal*Math.min(1,(this.left+this.right)*.73);
    this.speed+=(targetSpeed-this.speed)*(1-Math.exp(-h*.55));
    this.u=cap(this.u+h/duration*(this.phase==='cruise'?this.speed/55:1));
    if(this.u<1)return;
    this.u=0;
    if(this.phase==='taxi')this.phase='roll';
    else if(this.phase==='roll')this.phase='cruise';
    else if(this.phase==='cruise'){this.phase='landing';this.cut=false}
    else {this.phase='park';this.side=1-this.side;this.runs++;this.speed=0}
  }
  get status(){
    if(this.diverted&&this.phase==='cruise')return 'Дувр закрыт · возвращаемся в Булонь';
    return {park:'У пассажирского терминала',wait:'Вылет отложен · ждём разрешения',taxi:'Руление',
      roll:'Разбег и отрыв',cruise:this.cut?'Учебный полёт · левый мотор убран':'На линии Дувр ⇄ Булонь',landing:'Заход и торможение'}[this.phase];
  }
}
