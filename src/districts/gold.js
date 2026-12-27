import {clamp} from '../rail/dispatch.js';
export const endings={
  rolling:['Роллинг покупает ночь','Роллинг оплатил шесть бочек для резервного дизеля. Мелким шрифтом внизу договора оказалось расписание восходов. По воскресеньям солнце теперь встаёт только по подписке.'],
  zoe:['«Аризона» уходит без золота','Зоя отдала наборщику координаты пласта. К утру каждый мальчишка на молу знал, где копать. Роллинг выкупил весь тираж, кроме одного экземпляра. Он висит в уборной у механиков.'],
  town:['Город возвращает себе утро','Шельга передал привод зеркала дежурным сменам. Гарин потребовал вернуть хотя бы рукоятку. Вечером с неё сняли слепок, и теперь в каждой котельной есть своя.']
};
export class SecondSun{
  constructor(life){
    this.life=life;this.target='dover';this.angle=0;this.order=0;
    this.open=false;this.cover=0;this.heat=0;this.cool=true;this.fuse=0;
    this.depth=0;this.done='';this.contract=false;this.motor=false;
  }
  get locked(){return Math.abs(this.order-this.angle)<.012&&this.cover>.95}
  get mine(){return this.target==='gold'}
  get lighting(){
    if(!this.locked||this.mine||!this.life.grid.night||this.life.grid.byId[this.target].masked)return '';
    return this.target;
  }
  get drilling(){return this.motor&&this.mine&&this.locked&&!this.fuse&&this.life.grid.power('yard','works','gold')&&this.depth<100}
  draw(id){return id!=='yard'?0:(this.motor?8:0)+(Math.abs(this.order-this.angle)>.012?2:0)}
  point(id){
    if(id==='gold'&&this.done==='town')return;
    this.target=id;this.order=id==='gold'?1:(this.life.grid.nodes.findIndex(n=>n.id===id))*.15;
    this.open=true;if(id!=='gold')this.motor=false;
  }
  command(k){
    if(k==='contract')this.contract=true;
    if(k==='shutter')this.open=!this.open;
    if(k==='gold')this.point('gold');
    if(k==='motor'&&this.contract&&!this.fuse&&this.depth<100&&this.mine)this.motor=!this.motor;
    if(k==='cool')this.cool=!this.cool;
    if(!this.done&&this.depth===100&&Object.hasOwn(endings,k)){
      this.done=k;
      if(k==='rolling')this.life.sites.boulogne.fuel+=6;
      if(k==='zoe')this.life.renewal.store.parts+=4;
      if(k==='town'){this.point('dover');this.life.grid.byId.dover.priority=true}
      this.life.press.print('gold');
      this.life.event(endings[k][0]);
    }
  }
  step(dt){
    const powered=this.life.grid.power('yard','works','gold');
    if(powered){
      this.angle+=clamp(this.order-this.angle,-dt*.13,dt*.13);
      this.cover=clamp(this.cover+(this.open?dt:-dt)*.56);
    }
    const running=this.drilling;
    this.fuse=Math.max(0,this.fuse-dt);
    this.heat=clamp(this.heat+dt*((running?.083:0)-(this.cool&&powered?.056:.009)));
    if(this.heat>=1){this.fuse=9;this.motor=false}
    if(running)this.depth=Math.min(100,this.depth+dt*4);
    if(this.depth===100)this.motor=false;
  }
  get message(){
    if(this.done)return endings[this.done][0]+' · читайте экстренный выпуск';
    if(this.depth===100)return 'Зоя просит координаты. Роллинг даёт 6 бочек. Шельга требует вернуть свет Дувру.';
    if(!this.contract)return 'Гарин · За полминуты здесь рождается золото. Вы бы видели, как медленно его считают банкиры.';
    if(!this.life.grid.power('yard','works','gold'))return 'Привод без тока · Порт-Авал';
    if(!this.mine)return 'Роллинг предлагает купить весь пласт. Переведите зеркало на остров.';
    if(!this.open)return 'Откройте створки зеркала';
    if(!this.locked)return 'Зеркало идёт на золотую шахту';
    if(this.fuse)return 'Сработала защита · охлаждение '+Math.ceil(this.fuse)+' с';
    if(!this.motor)return 'Совместили метки. Запускайте гиперболоид.';
    return this.depth<50?'Шельга · Почему из шахты поднимают кабель, а не породу?':'Зоя · На жиле оттиснут номер моей каюты на «Аризоне».';
  }
}
