// North shore shoals reproduce between casts. The deck winch, cold store
// and transfer to the chalk branch all run on the port clock.
export class Fishery{
  constructor(){
    this.phase='port';this.age=0;this.depth=0;this.order=0;
    this.auto=true;this.hold=0;this.landed=0;this.catch=0;this.stock=3;
    this.tins=0;this.school=12;this.spoiled=0;this.atSea=0;this.target=17;
  }
  get status(){
    return {port:'Бичи-Хед · причал',out:'К промысловой банке',fish:'Косяк под килем',haul:'Подъём сети',back:'К консервному цеху'}[this.phase];
  }
  command(k){
    if(k==='fleet')this.auto=!this.auto;
    if(k==='sail'&&this.phase==='port'&&!this.hold){this.phase='out';this.age=0}
    if(k==='deeper'||k==='higher'){this.auto=false;this.order=Math.max(0,Math.min(38,this.order+(k==='deeper'?4:-4)))}
    if(k==='raise'&&this.phase==='fish'){this.phase='haul';this.age=0}
  }
  step(t,life){
    const c=life.logistics.coast[0],power=life.grid.power('dover','works','fish');
    this.age++;
    this.target=Math.round(18+7*Math.sin(t*.078)+5*Math.cos(t*.112));
    if(t%18===0&&this.school<18)this.school++;
    if(power&&this.stock&&c.parts&&c.fish<=3&&t%15===0){
      this.stock--;c.parts--;c.fish+=3;this.tins+=3;
      life.logistics.record('Бичи-Хед · три ящика консервов к поезду');
    }
    if(this.stock&&!power&&t%45===0){this.stock--;this.spoiled++}
    if(this.phase==='port'){
      if(this.hold&&power&&this.stock<5){
        this.hold--;this.landed++;this.stock++;
        life.logistics.record('«Зяблик» · рыба на льду');
      }
      if(this.auto&&this.age>=10&&this.stock<=3&&this.school>=5)this.command('sail');
    }else if(this.phase==='out'){
      this.atSea=Math.min(1,this.age/28);
      if(this.age>=28){this.phase='fish';this.age=0}
    }else if(this.phase==='fish'){
      if(this.auto)this.order=this.target;
      this.depth+=Math.max(-3,Math.min(3,this.order-this.depth));
      if(Math.abs(this.depth-this.target)<=3&&this.school&&this.age%4===0){
        this.school--;this.hold++;this.catch++;
      }
      if(this.hold>=3||this.auto&&this.age>=28)this.command('raise');
    }else if(this.phase==='haul'){
      this.depth=Math.max(0,this.depth-3);
      if(!this.depth){this.phase='back';this.age=0}
    }else{
      this.atSea=Math.max(0,1-this.age/28);
      if(!this.atSea){this.phase='port';this.age=0}
    }
  }
}
export class Vineyard{
  constructor(){
    this.fruit=6;this.vat=0;this.wait=false;this.cellar=0;this.total=0;this.cafe=0;
    this.freight=0;this.pier=0;this.dieppe=0;this.picardy=0;this.boat=0;
    this.served=0;this.open=0;this.harvest=0;
  }
  get status(){
    return this.wait?'Пресс остановлен':this.vat?this.vat<16?'Прессование':this.vat<62?'Брожение':'Выдержка в дубе':
      this.cellar>=6?'Погреб полон · ждём поезд':this.fruit<3?'Созревает следующий участок':'Приём винограда';
  }
  step(t,life){
    if(t%56===0&&this.fruit<12){this.fruit++;this.harvest++}
    if(this.open)this.open--;
    if(!this.open&&t%180===161&&this.cafe)this.serve();
    if(this.wait||!life.grid.power('rail'))return;
    if(!this.vat){
      if(this.fruit<3||this.cellar>=6)return;
      this.fruit-=3;
    }
    if(++this.vat>=96){
      this.vat=0;this.cellar+=2;this.total+=2;
      life.logistics.record('Этрета · два ящика сухого к товарному');
    }
  }
  serve(){
    if(!this.cafe||this.open)return;
    this.cafe--;this.served++;this.open=48;
  }
  rail(key,i){
    if(key==='normandyRail'){
      if(!i){const n=Math.min(2-this.freight,this.cellar);this.cellar-=n;this.freight+=n}
      else{const n=Math.min(this.freight,6-this.dieppe);this.dieppe+=n;this.freight-=n}
    }
    if(key==='picardyRail'){
      if(!i){const n=Math.min(2-this.picardy,this.dieppe);this.dieppe-=n;this.picardy+=n}
      else{const n=Math.min(this.picardy,6-this.pier);this.pier+=n;this.picardy-=n}
    }
  }
  sail(){
    this.boat=Math.min(2,this.pier,6-this.cafe);this.pier-=this.boat;
  }
  land(){this.cafe+=this.boat;this.boat=0}
}
