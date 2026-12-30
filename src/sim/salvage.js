// @ts-check
// A lighter takes custody one lift at a time. Only the receiving quay can
// discharge it. The tug and repair cradle belong to the port, not the ship.
/** @typedef {{count:()=>number,take:()=>void,discard:()=>void,land:()=>boolean}} Manifest */
/** @typedef {{store:{steel:number,parts:number,fuel:number},ready:()=>string,occupied?:Salvage}} Dock */
export class Salvage {
  /** @param {import('./damageControl.js').DamageControl} ship @param {Manifest} cargo @param {Dock} dock @param {number} crossing */
  constructor(ship,cargo,dock,crossing){
    this.ship=ship;this.cargo=cargo;this.dock=dock;this.crossing=crossing;
    this.phase='idle';this.reason='';this.progress=this.crane=this.approach=this.delivery=0;
    this.loaded=this.saved=this.lost=this.work=0;this.transfer=this.tow=false;
  }
  begin(){
    if(this.phase!=='idle'&&this.phase!=='done')return;
    this.phase='distress';this.reason='';this.progress=this.crane=this.approach=this.delivery=0;
    this.loaded=this.saved=this.lost=this.work=0;this.transfer=this.tow=false;
  }
  /** @param {string} key */
  order(key){
    if(this.phase!=='distress')return;
    if(key==='tow'&&!this.tow){this.tow=true;this.ship.report('Запрошен буксир с ремонтного мола')}
    if(key==='transfer'&&!this.transfer&&this.cargo.count()){
      this.transfer=true;this.ship.report('Вызван грузовой лихтер');
    }
  }
  get alongside(){return this.transfer&&!this.delivery&&!!this.cargo.count()&&!this.ship.lost}
  get status(){
    if(this.reason)return this.reason;
    if(this.phase==='tow')return 'На буксире · '+Math.floor(100*this.progress)+' %';
    if(this.phase==='dock')return 'Мол · дефектация';
    if(this.phase==='work')return 'Мол · ремонт '+Math.ceil(this.work)+' с';
    if(this.phase==='return')return this.progress?'Возврат на линию':'Ждём приёмки груза';
    if(this.phase==='done')return 'В строю';
    if(this.phase==='lost')return 'Под облаками';
    if(this.alongside)return this.ship.age<6?'Лихтер в пути':'Перегрузка';
    if(this.tow)return this.approach<1?'Буксир в пути':'Трос подан';
    return 'Нужен буксир';
  }
  /** @param {number} dt @param {number} heat */
  step(dt,heat){
    const n=this.ship,d=this.dock,c=this.cargo;
    this.reason='';
    if(this.loaded&&this.delivery){
      this.delivery=Math.min(1,this.delivery+dt/18);
      if(this.delivery===1&&c.land()){
        this.saved+=this.loaded;this.loaded=0;
        n.report('Лихтер сдал груз · партий '+this.saved);
      }
    }
    if(n.lost){
      if(this.phase!=='lost'){
        this.phase='lost';this.lost=c.count();c.discard();
        if(this.loaded)this.delivery=.001;
        if(d.occupied===this)delete d.occupied;
        n.report('Потеряно партий '+this.lost+' · снято '+(this.saved+this.loaded));
      }
      return;
    }
    if(this.phase==='distress'){
      if(n.auto&&n.age>=2){this.order('transfer');this.order('tow')}
      if(this.tow&&(!d.occupied||d.occupied===this)){
        d.occupied=this;
        this.approach=Math.min(1,this.approach+dt/10);
        if(this.approach===1)n.assist=.48;
      }
      if(this.alongside){
        if(n.age<6)return;
        if(heat>55){this.reason='Лихтер ждёт тушения';return}
        this.crane+=dt/3;
        if(this.crane>=1){
          this.crane-=1;c.take();this.loaded++;n.unloaded+=.026;
          if(!c.count()){this.delivery=.001;n.report('Лихтер отошёл · партий '+this.loaded)}
        }
        return;
      }
      if(!this.tow)return;
      if(d.occupied!==this){this.reason='Мол занят · очередь';return}
      if(this.approach<1||heat||!n.stable||n.pending)return;
      if(c.count()){this.reason='Сначала снять груз';return}
      if(!d.store.fuel){this.reason='Буксир ждёт топливо';return}
      d.store.fuel--;this.phase='tow';n.report('Взяты на буксир · курс на Порт-Авал');
    }
    if(heat||n.pending||!n.stable)return;
    if(this.phase==='tow'){
      this.progress=Math.min(1,this.progress+dt/this.crossing);
      if(this.progress===1){this.phase='dock';n.assist=1;n.report('Ошвартованы у ремонтного мола')}
    }else if(this.phase==='dock'||this.phase==='work'){
      this.reason=d.ready();
      if(this.reason)return;
      if(this.phase==='dock'){
        if(d.store.steel<2||!d.store.parts){this.reason='Мол ждёт сталь ×2 и детали ×1';return}
        d.store.steel-=2;d.store.parts--;this.work=24+6*n.damage;this.phase='work';
        n.report('Со склада мола · сталь ×2, детали ×1');
      }
      this.work=Math.max(0,this.work-dt);
      if(!this.work){
        for(const s of n.shafts)s.health=1;
        n.assist=0;n.boost=false;this.phase='return';n.report('Ходовые испытания · выход с мола');
      }
    }else if(this.phase==='return'){
      this.progress=Math.max(0,this.progress-dt*1.6/this.crossing);
      if(!this.progress&&!this.loaded){this.phase='done';delete d.occupied}
    }
  }
}
