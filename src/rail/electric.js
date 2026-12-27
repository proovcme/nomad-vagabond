import {nightService} from './night.js';
import {honnef,highViews} from './honnef.js';
import {node} from '../park/eastKit.js';
import {Suburban,OilTrain} from './traction.js';
import {windStation,convertingHouse} from './powerWorks.js';
import {twoCar,delivery,trackway} from './contact.js';

const passenger=['electric','emucab','emucut','pantograph'];
const freight=['oiltrain','oilcab','oilcut','pour'];
const works=['substation','subcut','subdesk'];
export const electricViews=[...passenger,...freight,...works,...highViews,'windfleet'];

export function traction(parent,chain){
  const stops=chain.stations.slice(3),[a,b]=stops;
  const line=node(parent,'Эстакада Пикардии');
  const length=Math.hypot(b.px-a.px,b.pz-a.pz);
  const x0=64*(b.pz-a.pz)/length,z0=-64*(b.px-a.px)/length;
  const height=Math.max(a.py,b.py)+16;
  const west=a.py,east=b.py;
  function align(){
    const dx=b.px-a.px,dz=b.pz-a.pz,dy=(b.py-east)-(a.py-west);
    line.position.set(a.px+x0,height+(a.py-west),a.pz+z0);
    line.rotation.y=-Math.atan2(dz,dx);
    line.rotation.z=Math.atan2(dy,Math.hypot(dx,dz));
    line.scaling.x=Math.hypot(dx,dy,dz)/length;
  }
  align();
  const train=new Suburban(length-54),oil=new OilTrain(chain.depot,length-54);
  trackway(line,length,stops);
  const emu=twoCar(line,train),supply=delivery(line,oil);
  const houses=stops.map((s,i)=>convertingHouse(line,i?length-27:27,train.stations[i],s.label));
  const towers=stops.map((s,i)=>windStation(line,i?length-93:93,train.stations[i].id,'ВЭС-100 · '+s.name));
  const owned=[],high=honnef(line,length*.48,owned);
  const lighting=nightService(line,length,emu,train,owned);
  chain.traction={line,length,train,oil,houses,high,towers:[...high.sets,...towers]};
  let post=0,selected=0,register;
  const machines=()=>chain.life.grid?.machines||towers;
  function cameras(camera){
    register=camera;high.cameras(camera);
    camera('electric',emu.root,[0,1.88,0],[32,12,-32]);
    camera('emucab',emu.cab,[27.3,.06,0],[19.71,2.88,0]);
    camera('emucut',emu.root,[10.1,1.96,0],[10,3.8,5.06]);
    camera('pantograph',emu.root,[9,5.04,0],[10.78,6.8,4.57]);
    camera('oiltrain',supply.root,[3,1.74,0],[21,5,5.65]);
    camera('oilcut',supply.loco,[0,1.68,0],[2.5,4.11,7.3]);
    camera('oilcab',supply.loco,[6,-.15,0],[-.77,3.32,0]);
    camera('pour',supply.root,[0,3,-1],[3,8.35,10.94]);
    const q=houses[post];
    camera('substation',q.root,[0,3,0],[17,9,21]);
    camera('subcut',q.root,[0,1.3,-1],[4.4,6.41,12.11]);
    camera('subdesk',q.rack,[0,.86,-.12],[.08,1.69,1.63]);
    const m=machines()[selected]||towers[0];
    camera('windfleet',m.root,[0,m.high?0:m.large?23:14,0],m.high?[77,45,218]:m.large?[48,34,56]:[17,20,24]);
  }
  function command(id,key){
    if(highViews.includes(id)){
      const bus=chain.life.grid.byId.rail;
      if(key==='gridtie')bus.crownOpen=!bus.crownOpen;
      high.command(key);cameras(register);chain.life.grid.solve(chain.life.now,false);return;
    }
    if(key==='nextplant'){post=1-post;cameras(register);return}
    const wind=machines();
    if(key==='turbine'||key==='backwind'){
      selected=(selected+wind.length+(key==='turbine'?1:-1))%wind.length;
      cameras(register);return;
    }
    if(key==='windbrake'){chain.life.grid.command('machine-'+selected);return}
    if(freight.includes(id))oil.command(key);
    else train.command(key);
  }
  function display(id,b,v){
    const grid=chain.life.grid;
    const sub=v('substation','Подстанции'),main=v('electric','Электричка'),tank=v('oiltrain','Цистерны');
    const wind=v('windfleet','Ветряки'),menu=v('railnet','Все поезда');
    const feeders=b('west','Дьеп · '+(train.stations[0].on?'вкл':'выкл'))+b('east','Булонь · '+(train.stations[1].on?'вкл':'выкл'))+
      b('tie',train.tie?'Разомкнуть связь':'Соединить секции');
    if(highViews.includes(id))return high.display(b,v,grid);
    if(id==='windfleet'){
      const m=machines()[selected],n=grid?.byId[m.id];
      return [m.name+' · '+(selected+1)+' / '+machines().length,
        (m.storm?'Штормовая защита':m.brake?'Тормоз':n?.brake?'Остановлена ВЭС':m.kw?'На шинах':'Штиль')+' · '+m.kw.toFixed(1)+' / '+m.rated+' кВт',
        'Ветер '+m.speed.toFixed(1)+' м/с · '+m.rpm.toFixed(1)+' об/мин · '+m.kwh.toFixed(1)+' кВт·ч · '+n?.name,
        b('backwind','Назад')+b('turbine','Следующая')+b('windbrake',m.brake?'Отпустить':'Тормоз')+v('honnef','Башня 270 м')+v('generation','Машинный зал')+sub+main+menu];
    }
    if(works.includes(id)){
      const s=train.stations[post];
      return ['ТП '+(post+1)+' · '+stops[post].name,
        (s.trip?'Защита':!s.on?'Фидер отключён':!s.bus?'Нет питания':'Преобразователь')+' · '+Math.round(s.volts)+' В · '+s.amps.toFixed(1)+' А',
        'Сеть '+(grid?.byId[s.id].traction||0)+' кВт · в провод '+Math.round(s.motor)+' кВт · маховик '+Math.round(s.energy/s.capacity*100)+'%',
        b('nextplant','Другая ТП')+feeders+v('subdesk','К щиту')+v('subcut','Разрез')+sub+wind+main+tank];
    }
    if(freight.includes(id)){
      const status=oil.pathFault||(oil.braked?'Задержан':oil.phase==='run'?(oil.dir>0?'В Булонь':'В Дьеп')+' · '+Math.ceil(oil.distance)+' м':
        !oil.power?'Нет тока':!oil.pump?'Насос отключён':oil.phase==='unload'?'Слив в Дьепе':oil.pumping?'Налив в Булони':'Ожидание заявки или бочки');
      const stock=chain.depot.store;
      return ['Наливной № 82 · '+Math.round(oil.speed*3.6)+' км/ч',status+' · № 811 '+Math.round(oil.cargo.diesel)+' л · № 812 '+Math.round(oil.cargo.petrol)+' л',
        'Склад · солярка '+Math.floor(stock.diesel)+' л · бензин '+Math.floor(stock.petrol)+' л · выдано '+Math.round(oil.shipped)+' л',
        b('hold',oil.braked?'Отпустить':'Задержать')+b('pump',oil.pump?'Стоп насос':'Включить насос')+b('order',oil.ordered?'Заявка принята':'Заказать рейс')+
        tank+v('oilcab','Кабина')+v('oilcut','Разрез')+v('pour','Налив')+main+sub+menu];
    }
    const d=train;
    return ['NORD Z · '+(d.dir>0?'Дьеп → Булонь':'Булонь → Дьеп'),d.status+' · '+Math.round(d.speed*3.6)+' км/ч · '+Math.ceil(d.remaining)+' м',
      'Секция '+(d.section+1)+' · '+Math.round(d.volts)+' В · '+Math.round(d.amps)+' А · в салоне '+d.riders+' · доставлено '+d.total,
      b('auto',d.manual?'Автоведение':'Взять управление')+b('power','↑ Тяга')+b('coast','X Выбег')+b('brake','↓ Тормоз')+
      b('less','−')+b('more','+')+b('wire',d.raise?'Опустить':'Поднять')+b('main',d.main?'Выбить ГВ':'Включить ГВ')+
      (d.at?b('doors',d.open?'Закрыть двери':'Открыть двери'):'')+main+v('emucab','Кабина')+v('emucut','Разрез')+v('pantograph','Токоприёмник')+sub+tank+menu];
  }
  return {cameras,display,command,dispose(){owned.forEach(m=>m.dispose())},sectors:[[high.root,370,4750],[emu.root,34,1550],[supply.root,22,1450]],
    step(h){train.step(h,chain.life.grid,line.rotation.z);oil.step(h,chain.life.grid)},
    update(id,t,h,eye,air){
      lighting(chain.life.grid,id);
      align();high.update(h,id,chain.life.grid);
      if(id==='windfleet')cameras(register);
      emu.update(id,t,passenger.includes(id)||BABYLON.Vector3.DistanceSquared(eye,emu.root.getAbsolutePosition())<145**2);
      supply.update(id);
      for(const [i,s] of houses.entries())s.update(h,post===i&&(id==='subcut'||id==='subdesk'));
      for(const m of towers)m.animate(h,air.sample(m.root.getAbsolutePosition(),t));
    }};
}
