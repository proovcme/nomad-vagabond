// Port-Aval, double cage winding engine. SI units with a speed governor.
// The second cage carries passengers and is the first cage's counterweight.
export const drop=486;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export class LowerLine{
  constructor(life){
    this.life=life;
    this.x=this.speed=this.order=this.sway=this.swing=0;
    this.tension=0;this.trip=0;this.dwell=0;this.regular=false;this.visits=0;
    this.pin=false;this.delta=0;this.on=false;this.lit=false;this.heat=0;this.fuse=0;
    this.pressure=0;this.dance=0;this.phone=0;this.tube=0;this.music=false;
    this.basket=0;this.bottles=0;this.fruit=4;this.served=0;this.last=1;this.apples=0;
    this.travellers=0;this.arrivals=0;this.message='Поднимите трубку. С двенадцатого столика звонят уже три года.';
  }
  get closed(){return !!this.life.civil?.offline.has('below/club')}
  get bottom(){return this.x===drop}
  get upper(){return this.x===0}
  get power(){return this.life.grid.power('yard','works','lower')}
  get load(){return (this.order?6:0)+(this.on?7:0)+(this.lit?2:0)}
  get mass(){return 2600+this.travellers*75+this.basket*180+this.bottles*110}
  get align(){return this.delta===-8}
  get stop(){return this.speed**2/9.6}
  post(from,text){
    const l=this.life;
    l.meridian.post(l.now,from,text);l.event(from+' · '+text);
  }
  command(k){
    if(k==='call'&&!this.phone){
      this.phone=1;
      this.message='Гарин. Дайте мне восемь минут вашей жизни. Придётся, правда, отдать их вчера. Закажите у меня фокус.';
    }
    if(k==='tube'&&this.phone===1){
      this.phone=2;this.tube=4;
      this.message='Пневмопочта · Гарин отправил зеркальце на сцену.';
    }
    if(this.pin&&!this.lit&&(k==='back'||k==='ahead'))this.delta=clamp(this.delta+(k==='back'?-2:2),-12,12);
    if(k==='ray'&&this.pin&&!this.fuse&&!this.lit)this.on=!this.on;
    if(k==='keys')this.music=!this.music;
    if(k==='line'&&this.lit){this.regular=!this.regular;this.dwell=0}
    if(k==='down'||k==='up'||k==='brake'){
      this.regular=false;this.dwell=0;
      this.order=k==='down'&&!this.bottom?1:k==='up'&&!this.upper?-1:0;
    }
  }
  depart(){
    const wine=this.life.victuals.wine;
    if(this.travellers||this.basket||this.bottles)return;
    this.travellers=this.lit&&!this.closed?Math.min(6,2+this.visits%5):0;
    if(this.upper&&this.lit&&!this.closed&&wine.cafe&&!this.bottles){
      wine.cafe--;this.bottles=1;
    }
    if(this.bottom&&this.lit&&!this.basket){
      this.basket=Math.max(0,Math.min(this.fruit,2,6-this.life.victuals.pantry));this.fruit-=this.basket;
    }
  }
  dock(){
    const v=this.life.victuals;
    this.speed=this.order=0;this.dwell=0;
    if(this.bottom){
      this.visits++;this.arrivals+=this.travellers;
      if(this.bottles){this.served++;this.bottles=0}
      if(this.visits===1)this.post('Лифтёр','Этаж минус первый. Гостиница «Атлас», зимний сад, кабаре. На обратном пути билеты проверяют за вчера.');
    }else if(this.basket){
      v.pantry+=this.basket;this.apples+=this.basket;this.basket=0;
      this.life.logistics.record('Яблоки из нижнего сада · в столовую верфи');
    }
    this.travellers=0;
  }
  step(dt,wind){
    const powered=this.power;
    for(let left=dt;left>1e-8;left-=1/30){
      const h=Math.min(left,1/30);
      if(this.tube>0&&(this.tube=Math.max(0,this.tube-h))===0){
        this.pin=true;this.phone=3;
        this.message='На оправе выгравировано «АТЛАС · № 12». Крутите часы назад. Зеркало даст зайчика прямо на циферблат.';
      }
      this.fuse=Math.max(0,this.fuse-h);
      this.trip=Math.max(0,this.trip-h);
      const firing=this.on&&powered;
      this.heat=clamp(this.heat+h*(firing?10:-12),0,100);
      this.pressure+=(Number(powered)-this.pressure)*(1-Math.exp(-h*1.6));
      this.dance+=h*this.pressure;
      if(this.heat>=100){
        this.fuse=5;this.on=false;this.message='Гарин. Купол цел? Отлично. Про абажур я сам объясню. Дайте стеклу остыть.';
      }
      this.focus=firing&&this.align?(this.focus||0)+h:0;
      if(!this.lit&&this.focus>=2){
        this.on=false;this.lit=true;this.message='В саду зажёгся свет. Запускайте рейсы. Вверх яблоки, вниз вино и публика.';
        this.post('Кабаре «Минус первый»','Гарин зажёг нижний город. Портье узнал свой почерк в журнале. Первая запись датирована следующим четвергом.');
        this.life.press.print('atlas');
      }
      if(this.regular&&!this.order&&(this.upper||this.bottom)){
        this.dwell+=h;
        if(this.dwell>=5)this.order=this.upper?1:-1;
      }
      if(this.regular&&!this.order&&!this.upper&&!this.bottom)this.order=this.last||1;
      const motor=powered&&!this.trip?this.order:0;
      if(motor&&(this.upper||this.bottom)&&!this.speed)this.depart();
      const direction=Math.sign(this.speed)||motor,remaining=direction>0?drop-this.x:this.x;
      let target=motor*19;
      if(remaining<6&&motor===direction)target=direction*1.7;
      else if(this.regular&&motor)target=motor*Math.min(19,Math.sqrt(Math.max(.64,7.2*remaining)));
      if(!this.regular&&remaining<=this.stop+2&&Math.abs(this.speed)>3.4&&!this.trip&&motor===direction){
        this.trip=4;target=0;
      }
      const a=clamp((target-this.speed)/h,-4.8,4.8);
      this.tension=this.mass*(9.81-a)/1000;
      this.speed+=a*h;
      if(Math.abs(this.speed)<.00001)this.speed=0;
      const was=this.x;
      this.x=clamp(this.x+this.speed*h,0,drop);
      if(this.x!==was&&(this.upper||this.bottom)){this.last=this.bottom?-1:1;this.dock()}
      const suspension=Math.min(75,6+this.x),gust=wind*Math.abs(wind)*.00165;
      this.swing+=(gust-this.sway*9.81/suspension-this.swing*.48)*h;
      this.sway+=this.swing*h;
    }
  }
}
