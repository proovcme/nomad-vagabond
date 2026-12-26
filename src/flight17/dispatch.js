export const clamp=x=>Math.max(0,Math.min(1,x));
export const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
export const staff=['Морель / Бек','Л. Вебер','Руа / Кент','Коль / Фишер','Миронов / Рудин','Белов / Савин','Л. Орр','Нил / Кларк'];
const speeds=[43,25,54,57,38,35,23,31];
export class Flight {
  constructor(i){
    this.crew=staff[i];this.nominal=this.speed=speeds[i];this.power=.78;
    this.wear=this.ice=this.lag=this.drop=this.roll=this.swing=this.spin=this.phase=this.elapsed=0;
    this.heater=false;this.passes=0;this.wind={};this.log=[];
  }
  record(event){
    this.log.unshift(event);this.log.length=Math.min(5,this.log.length);
  }
  advance(h,w,cold,wake,airborne=true){
    this.ice=clamp(this.ice+h*((cold&&!this.heater?.062*(.28+w.cloud+w.rain):-.014)-(this.heater?.15:0)));
    const target=this.nominal*(.16+.84*this.power/.78)*(1-.29*this.ice-.12*this.wear);
    this.speed+=((airborne?target:0)-this.speed)*(1-Math.exp(-h*.73));
    const limit=this.nominal*(.51+.27*this.ice);
    this.stall=airborne&&this.speed<limit;
    const load=airborne?clamp(.65+w.y*.08+Math.abs(wake)*.4):0;
    const fall=this.stall?58:airborne?this.ice*13:0;
    this.drop+=(fall-this.drop)*(1-Math.exp(-h*.7));
    this.roll+=((airborne?wake*1.52+(this.stall?.42:.006)*Math.sin(this.elapsed*3)+w.z*.006:0)-this.roll)*(1-Math.exp(-h*2.7));
    this.flex=load*.048;
    this.lag+=h*(.09*w.x+.12*w.y+(this.speed-target)*.049-4.1*this.swing-1.08*this.lag);
    this.swing+=h*this.lag;
    this.swing=Math.max(-.49,Math.min(.49,this.swing));
    if(airborne){
      this.elapsed+=h;
      this.wear=clamp(this.wear+h*this.power**2*(1+w.turbulence)*.00083);
      this.spin+=h*(6+this.power*20);
    }
  }
}

const sequence=[
  ['ready',0,'Ангар · готов к выкатке'],['tow',7,'Тягач выводит борт 12'],['service',9,'Капот открыт · проверка свечей и полотна'],
  ['fuel',7,'Заправка и погрузка почты'],['start',5,'Прогрев двигателя'],['hold',0,'Диспетчер ждёт свободную полосу'],
  ['roll',5,'Разбег'],['out',23,'Снижение к нижней полосе'],['load',7,'Приём носилок'],
  ['return',24,'Возвращение в Дувр'],['land',6,'Пробег и торможение'],['park',6,'Тягач возвращает машину']
];
export class AirWatch {
  constructor(){
    this.clock=this.index=this.t=this.runs=this.block=this.rescued=this.accepted=0;
    this.next=32;this.fuel=3;this.reserve=1;this.stage='idle';this.message='';
    this.age=0;this.band=90;this.photo=false;this.busy=false;
  }
  get phase(){return sequence[this.index][0]}
  get u(){return clamp(this.t/(sequence[this.index][1]||1))}
  get status(){return this.phase==='fuel'&&!this.fuel?'Ждём автоцистерну из Булони':sequence[this.index][2]}
  get flying(){return ['out','return'].includes(this.phase)}
  get runway(){return this.block>0||['roll','land'].includes(this.phase)}
  get window(){return this.stage==='scan'&&this.age>=7&&this.age%18>=7&&this.age%18<=13}
  change(stage){this.stage=stage;this.age=0;this.message=''}
  command(action,life){
    if(action==='dispatch'&&!this.index){this.index=1;this.t=0}
    if(action==='close'&&!this.block&&!['roll','land'].includes(this.phase)){
      this.block=37;life.event('Дувр · аварийная посадка, полоса закрыта на 37 с.');
    }
    if(action==='begin'&&['idle','done'].includes(this.stage)){
      this.rescued=0;this.band=90;this.photo=false;this.change('radio');
    }
    if(this.stage==='radio'){
      if(action==='left'||action==='right')this.band=(this.band+(action==='left'?345:15))%360;
      if(action==='fix'){
        if(this.band===135)this.change('scan');
        else this.message='Слышен только маяк. Уходите от его пеленга на три деления к югу.';
      }
    }else if(this.stage==='scan'&&action==='expose'){
      if(this.window){this.photo=true;this.change('dive')}
      else this.message='На плёнке один туман. Дождитесь просвета.';
    }else if(this.stage==='dive'&&action==='ping'){
      if(this.depth>=28&&this.age>=13)this.change('call');
      else this.message='Слишком далеко от обломков. Нужна глубина 28 м.';
    }else if(this.stage==='call'&&action==='evacuate'){
      this.change('rescue');
      if(!this.index){this.index=1;this.t=0}
    }else if(this.stage==='rope'&&action==='tow'){
      this.change('towing');
    }else if(this.stage==='inspect'){
      if(action==='ice')this.change('done');
      if(action==='motor')this.message='Обе магистрали целы. Осмотрите переднюю кромку крыла.';
    }
  }
  advance(h,life,closed,plane){
    this.clock+=h;this.age+=h;
    this.block=Math.max(0,this.block-h);
    if(this.stage==='towing'&&this.age>=30){
      this.change('inspect');life.event('Борт 17 · обломки у ремонтного мола.');
    }
    if(!this.index){
      if(this.stage!=='rescue'&&this.clock<this.next)return;
      this.index=1;this.t=0;
    }
    if(this.phase==='fuel'&&!this.fuel){
      const stock=life.logistics?.airfield||life.sites.boulogne;
      if(stock.fuel<1){
        if(!this.reserve||this.stage!=='rescue')return;
        this.reserve--;this.fuel++;life.event('Вскрыт аварийный запас санитарной авиации.');
      }else{
        stock.fuel--;this.fuel=3;
      life.event('Санитарная служба · получена бочка из Булони.');
      }
    }
    if(this.phase==='hold'&&(closed||this.block>0||this.busy))return;
    if(this.phase==='return'&&this.t>=23&&(closed||this.block>0||this.busy))return;
    this.t+=h;
    if(this.t<sequence[this.index][1])return;
    switch(this.phase){
      case 'service':
        if(plane.wear>.22&&life.ledger.spares>0){life.ledger.spares--;plane.wear=0;plane.record('Замена свечей')}
        break;
      case 'fuel':this.fuel--;this.accepted++;break;
      case 'load':if(this.stage==='rescue')this.rescued=1;break;
      case 'land':
        if(this.rescued===1){
          this.rescued=2;this.change('rope');
          life.event('Борт 12 · радист рейса 17 передан врачу. Остальные дошли до маяка.');
        }
        this.runs++;plane.record('Дувр · посадка № '+this.runs);break;
      case 'park':this.next=this.clock+40;break;
    }
    this.index=(this.index+1)%sequence.length;this.t=0;
  }
}
