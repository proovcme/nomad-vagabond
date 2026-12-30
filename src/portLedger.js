import { FAIRWAY } from './content/fairway.js';

// Quantities are standard freight lots. All clocks use simulation seconds.
export class PortLedger {
  constructor(){
    this.grain=4;this.flour=1;this.millParts=4;
    this.portFlour=2;this.spares=3;this.kits=1;this.airshipKits=1;
    this.cargo={kind:'spares',lots:2}; // First service is already inbound from the west.
    this.shipCargo={kind:null,lots:0};
    this.nextHarvest=34;this.nextMilling=18;this.nextShift=55;
    this.lastDelivery=FAIRWAY.ports[0]+' · партия запчастей отправлена на мельницу.';
  }
  update(time){
    while(Math.min(this.nextHarvest,this.nextMilling,this.nextShift)<=time){
      const tick=Math.min(this.nextHarvest,this.nextMilling,this.nextShift);
      this.life?.update(tick);
      if(tick===this.nextHarvest){if(this.life?.victuals)this.life.victuals.harvest();else this.grain=Math.min(12,this.grain+2);this.nextHarvest+=50;}
      if(tick===this.nextMilling){
        if(this.grain>=2 && this.millParts>0 && this.flour<=6 && (!this.life||this.life.shift('boulogne'))){
          this.grain-=2;if(this.life?.victuals)this.life.victuals.wheat+=2;this.flour+=2;this.millParts--;
        }
        this.nextMilling+=36;
      }
      if(tick===this.nextShift){
        if(this.portFlour>0 && (this.kits<4 || this.spares<8) && (!this.life||this.life.shift('dover'))){
          this.portFlour--;this.kits=Math.min(4,this.kits+1);this.spares=Math.min(8,this.spares+2);
        }
        this.nextShift+=48;
      }
    }
    this.life?.update(time);
  }
  unload(east,hold='cargo'){
    if(hold==='cargo'&&this.life?.civil?.offline.has(east?'terminal/boulogne':'terminal/dover'))return;
    this.life?.logistics?.land(east,hold);
    const {kind,lots}=this[hold];
    if(!lots)return;
    if(east && kind==='spares')this.millParts+=lots;
    else if(!east && kind==='flour')this.portFlour+=lots;
    else return;
    this.lastDelivery=east?'Мельница получила запчасти, партий — '+lots+'.':'Мука для рабочих доставлена, партий — '+lots+'.';
    this.life?.event((hold==='cargo'?'«Ласточка»':'Сухогруз')+' → '+(east?'Булонь · запчасти':'Дувр · мука')+' +'+lots);
    this.life?.sim?.report('freight',east?'boulogne':'dover',east?'Булонь':'Дувр',
      (hold==='cargo'?'Борт 36 · «Ласточка»':'Сухогруз')+' · '+this.describeHold(this[hold]),'Приёмка',undefined,hold==='cargo'?'feeder':'coaster');
    this[hold]={kind:null,lots:0};
  }
  load(east,hold='cargo'){
    if(hold==='cargo'&&this.life?.civil?.offline.has(east?'terminal/boulogne':'terminal/dover'))return;
    this.life?.logistics?.embark(east,hold);
    if(this[hold].lots)return;
    const other=this[hold==='cargo'?'shipCargo':'cargo'];
    const kind=east?'flour':'spares',room=10-(east?this.portFlour:this.millParts)-(other.kind===kind?other.lots:0);
    const lighter=this.life?.coaster?.lighter;
    const reserved=lighter?.kind===kind?lighter.lots:0;
    const lots=Math.max(0,Math.min(this[kind],hold==='cargo'?4:6,room-reserved));
    this[kind]-=lots;this[hold]={kind,lots};
    this.life?.sim?.report('freight',east?'boulogne':'dover',east?'Булонь':'Дувр',
      (hold==='cargo'?'Борт 36 · «Ласточка»':'Сухогруз')+' · '+this.describeHold(this[hold]),'Погрузка',undefined,hold==='cargo'?'feeder':'coaster');
  }
  loadAirship(){const lots=Math.min(2-this.airshipKits,this.kits);this.kits-=lots;this.airshipKits+=lots;}
  issueKit(){if(!this.airshipKits)return false;this.airshipKits--;return true;}
  get manifest(){return this.describeHold(this.cargo);}
  describeHold(hold){
    return hold.lots?(hold.kind==='flour'?'мука на запад':'запчасти на восток')+' · '+hold.lots+' п.':'без груза';
  }
}
