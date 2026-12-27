import {Laboratory,bands,buoys} from './plant.js';
import {station} from './station.js';

const cameras={tesla:'Башня',tilt:'Биплан',tiltCut:'Срез крыла',tiltSeat:'В кресле',teslaCoil:'Купол',teslaTurbine:'Турбина · разрез',teslaDesk:'Щит',
  bennie:'Вагон Бенни',bennieCut:'Разрез вагона',bennieSeat:'У окна',
  teleboat:'Катер',teleCut:'Разрез катера',teleEye:'Радиопост',pool:'Трасса'};
const has=k=>Object.hasOwn(cameras,k);
const button=(k,label,on=false,off=false)=>'<button data-tesla="'+k+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+label+'</button>';
const view=k=>'<button data-view="'+k+'">'+cameras[k]+'</button>';
export function tesla(world,life,views,audio){
  const B=BABYLON,base=new B.TransformNode('Ворденклиф',world.scene),owned=[];
  const lab=life.tesla=new Laboratory(life),a=lab.boat;
  base.position.copyFrom(life.grid.byId.rig.location).addInPlaceFromFloats(-150,0,175);
  let frame,old='';
  function command(k){
    if(k==='night')life.grid.command('night');
    else lab.command(k);
    if(k==='contact'&&lab.air)audio?.playDistantThunder?.();
    if(k==='steam')audio?.playDock?.(true);
  }
  function panel(id,watch){
    const radio=id.startsWith('tele')||id==='pool',rail=id.startsWith('bennie');
    const stock=life.sites.rig.fuel;
    const fire=button('steam',lab.fuel?(lab.running?'Закрыть пар':'Дать пар'):lab.cargo?(lab.ordered?'Отменить пуск':'Пуск по прибытии'):'Вызвать вагон',lab.running,!lab.fuel&&!lab.cargo&&(stock<=1||lab.car<1));
    let title,status,note,html;
    if(id.startsWith('tilt')){
      const b=lab.stand;
      title='Геликоптероплан · испытательные весы';
      status='Нос '+Math.round(b.angle)+'° → '+b.target+'° · вверх '+Math.round(b.vertical)+' Н · вперёд '+Math.round(b.horizontal)+' Н';
      note=life.grid.power('rig','works','tesla')?'Опыт по патенту Теслы 1928 года. Кресло подвешено на цапфах. Стендовый привод 8 кВт.':'Нет питания со Стального острова';
      html=button('motor',b.on?'Стоп':'Запустить винт',b.on)+button('noseDown','Нос −15°',false,b.target===0)+button('noseUp','Нос +15°',false,b.target===90)+
        ['tilt','tiltCut','tiltSeat','tesla'].map(view).join('');
    }else if(radio){
      const [x,z]=buoys[a.index],angle=Math.atan2(x-a.x,z-a.z)-a.yaw;
      const bearing=Math.round(Math.atan2(Math.sin(angle),Math.cos(angle))*180/Math.PI);
      title='Телеавтомат · '+(a.auto?'автопилот':'радиокоманды');
      status='Ход '+a.speed.toFixed(1)+' м/с · руль '+Math.round(a.rudder*35)+'° · буй № '+(a.index+1)+' · '+Math.round(Math.hypot(x-a.x,z-a.z))+' м '+(bearing>0?'↱':'↰')+Math.abs(bearing)+'°';
      note=a.relay?'Три ретранслятора · приём 32 кВт вместо 24 кВт':'Ведите катер к янтарному огню. Зажгите все три за 48 с. Задержка команд 0,32 с.';
      html=button('pilot',a.auto?'Взять управление':'Автопилот',a.auto)+button('left','Лево')+button('straight','Прямо')+button('right','Право')+
        button('ahead','Вперёд')+button('stop','Стоп')+button('reverse','Назад')+['pool','teleboat','teleCut','teleEye','tesla'].map(view).join('');
    }else{
      const noPower=lab.drive&&!life.grid.power('rig','works','tesla');
      const delivery=noPower?'Линия обесточена · включите Стальной остров':lab.cargo?'Вагон в пути · до котельной '+Math.round(lab.car*198)+' м':lab.car<1?'Порожняк идёт за следующей бочкой':'Вагон у склада';
      title=rail?'Бенни · подвесной экспресс':'Тесла · Ворденклиф';
      status=rail?delivery+' · склад '+stock+' б.':lab.node.name+' · настройка '+lab.dial+' / '+bands[lab.target]+' · заряд '+lab.charge+'/480 · нагрев '+lab.heat+'% · сеть +'+life.grid.balance.wireless+' кВт';
      note=rail?'Подвесная дорога · питание от промысла, 4 кВт. В резерве остаётся одна бочка.':
        lab.trip?'Защита · остывание '+lab.trip+' с':lab.node.off||lab.node.lock?'Приёмник отключён. Выберите другой район.':
        lab.cargo?delivery:!lab.fuel&&lab.charge<80?(stock<=1?'Стальной остров · остался неприкосновенный запас':'Вызовите вагон с топливом. После разгрузки турбина запустится сама.'):
        !lab.tuned?'Совместите деления кнопками − и +. Промах греет катушку.':
        'Резонанс · котёл '+Math.ceil(lab.fuel/9.6)+'% · '+(lab.charge<80?'для разряда нужен заряд 80':'сеть получит '+Math.round(40*lab.efficiency)+' кВт');
      html=fire+(rail?['bennie','bennieCut','bennieSeat','tesla','teslaTurbine'].map(view).join(''):
        button('next','Район')+button('minus','−',false,lab.dial===1)+button('plus','+',false,lab.dial===8)+
        button('contact',lab.air?'Отключить':'Разряд',lab.air,!lab.air&&(lab.charge<80||lab.trip>0))+
        button('night','Ночь',life.grid.nightTest)+['tesla','teslaCoil','teslaTurbine','teslaDesk','bennie','teleboat','tilt'].map(view).join(''));
    }
    if(old!==html||!watch.querySelector('[data-tesla]'))watch.innerHTML=old=html;
    return [title,status,note];
  }
  function update(dt,id){
    const eye=world.scene.activeCamera.position,here=has(id);
    lab.frame(dt,world.air.sample(base.position,world.simTime).x||0);
    const visible=here||B.Vector3.DistanceSquared(eye,base.position)<1350**2;
    if(base.isEnabled(false)!==visible)base.setEnabled(visible);
    if(!visible)return;
    frame??=station(base,views,owned);frame(lab,here?id:'');
  }
  return {base,has,command,panel,update,dispose(){owned.forEach(x=>x.dispose());base.dispose();delete life.tesla}};
}
