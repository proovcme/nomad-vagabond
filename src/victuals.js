import {Fishery,Vineyard} from './watch/coast.js';
// Port lots. The numbered casks belong to the brewery, even when they are
// empty on a cafe terrace. Harvest here means releasing a mature strip
// from the farm granary. Fields do not grow a new crop in fifty seconds.
export class Victuals{
  constructor(life){
    this.life=life;this.fish=new Fishery();this.wine=new Vineyard();
    this.farm=6;this.crop=0;this.delivered=0;this.trailer=0;this.trip=0;this.stop=false;
    this.water=4;this.byPost=0;this.quay=0;this.returnWater=0;
    this.empty=6;this.stock=0;this.aboard=0;this.cellar=0;this.used=0;this.returns=0;
    this.brew=0;this.batch=0;this.policy='normal';this.poured=0;
    this.bread=0;this.pantry=1;this.meals=0;this.missed=0;
    this.baked={dover:0,boulogne:0};this.wheat=0;this.onTap=0;
  }
  get casks(){return this.empty+this.stock+this.aboard+this.cellar+this.used+this.returns+(this.brew?2:0)}
  get reason(){
    const life=this.life;
    if(this.policy==='bread'&&!this.brew)return 'Всё зерно идёт в хлеб';
    if(life.grid?.power('boulogne','works','brewery')===false)return 'Нет тока в Булони';
    if(this.brew)return '';
    if(this.empty<2)return 'Ждём пустые бочки из кафе';
    if(!this.water)return 'Цистерна пуста · ждём воду';
    if(life.ledger.grain<(this.policy==='ale'?1:4))return 'Ждём зерно с фермы';
    if(life.aval.steam<5)return 'Котлу нужен пар';
    return '';
  }
  get stage(){
    return this.reason||(this.brew?['Солодовня','Варка сусла','Брожение','Розлив'][Math.floor((this.brew-1)/12)]+' · '+this.brew+' / 48 с':'Готовы принять зерно');
  }
  report(text){this.life.event(text);this.life.logistics?.record(text)}
  harvest(){
    const amount=Math.min(3,12-this.farm);
    this.farm+=amount;this.crop+=amount;
  }
  takeWater(){
    const well=this.life.water;
    this.byPost=Math.max(0,Math.min(3,well.volume-4,6-this.quay));
    well.volume-=this.byPost;
  }
  landWater(){this.quay+=this.byPost;this.byPost=0}
  ferry(from){
    if(!from){
      this.wine.sail();
      const city=this.life.sites.boulogne;
      this.aboard=Math.min(2,this.stock,4-this.cellar);this.stock-=this.aboard;
      this.bread=Math.max(0,Math.min(2,city.food-4,4-this.pantry));city.food-=this.bread;
      if(this.aboard||this.bread)this.report('«Чайка» · на верфь хлеб × '+this.bread+', пиво × '+this.aboard);
    }else{
      this.returns=this.used;this.used=0;
      this.returnWater=Math.min(this.quay,6-this.water);this.quay-=this.returnWater;
    }
  }
  land(from){
    if(from){
      this.wine.land();
      this.pantry+=this.bread;this.bread=0;
      if(this.aboard)this.report('«Синяя птица» · получено бочек '+this.aboard);
      this.cellar+=this.aboard;this.aboard=0;
    }else{
      this.empty+=this.returns;this.returns=0;
      this.water+=this.returnWater;this.returnWater=0;
    }
  }
  serve(){
    if(!this.cellar||this.onTap)return;
    this.cellar--;this.used++;this.poured++;this.onTap=37;
    this.report('«Синяя птица» · открыли бочку. Прораб велел считать её тарой.');
  }
  step(t){
    const l=this.life,m=l.ledger;
    if(!this.water&&!this.returnWater&&!this.quay&&!this.byPost&&t%15===0&&
        l.grid?.byId?.boulogne?.water?.reserve()){
      this.water++;this.report('Пивоварня · кубометр из водонапорной башни');
    }
    this.fish.step(t,l);this.wine.step(t,l);
    if(this.onTap)this.onTap--;
    if(!this.stop&&!this.crossing){
      if(!this.trip&&!this.trailer){
        this.trailer=Math.min(3,this.farm);this.farm-=this.trailer;
      }
      if(this.trip!==25||!this.trailer||!l.civil?.offline.has('silos')&&l.grid?.power('boulogne','works','brewery')!==false){
        if(this.trip===25){
          const n=Math.min(12-m.grain,this.trailer);
          this.trailer-=n;m.grain+=n;this.delivered+=n;
          if(n)l.logistics?.record('Элеватор Булони · принято зерна '+n);
        }
        if(this.trip!==25||!this.trailer)this.trip=(this.trip+1)%50;
      }
    }
    if(!this.reason){
      if(!this.brew){
        this.water--;m.grain--;l.aval.steam-=4;this.empty-=2;
      }
      if(++this.brew>48){
        this.stock+=2;this.batch++;this.brew=0;
        this.report('Пивоварня · две бочки ржаного к парому');
      }
    }
    if(t%90===77){
      this.hungry=!this.pantry;
      if(this.pantry){this.pantry--;this.meals++}
      else{this.missed++;this.report('На верфи пропустили обед. Компрессор работает в полсмены.')}
      this.serve();
    }
  }
}
