import {bank} from './bank.js';
import {vineyard} from './vines.js';
import {Victuals} from '../victuals.js';
import {portRoad} from '../props/millFields.js';
import {kit,node,rail,iron,sand,sea,rust,red,ink,gold} from '../park/eastKit.js';
import {setWheelTravel} from '../props/groundVehicles.js';
import {plaque} from '../props/shipInteriors.js';

function delivery(farm,stock,views,life,watch){
  const vehicle=farm.fieldTractor,root=vehicle.root;
  const road=[[44,-13.36],[36,-14.35],[30,-15],[27,-13],...portRoad];
  let length=0;
  const legs=road.slice(1).map(([x,z],i)=>{
    const [a,b]=road[i],size=Math.hypot(x-a,z-b);
    length+=size;
    return {start:length-size,end:length,a,b,dx:(x-a)/size,dz:(z-b)/size};
  });
  const point=s=>{
    const leg=legs.find(l=>s<l.end)||legs.at(-1),d=s-leg.start;
    const x=leg.a+d*leg.dx,z=leg.b+d*leg.dz;
    return [x,farm.getTopHeightLocal(x,z),z];
  };
  const cart=node(farm.group,'Мучной обоз'),f=kit(cart,'Телега');
  f.box(0,.69,0,1.76,.18,2.52,rust);
  for(const s of [-1,1]){
    f.box(.84*s,1.05,0,.085,.58,2.52,sea);
    for(const z of [-.76,.76]){
      f.pipe([s*.78,.41,z],[s*.99,.41,z],.41,ink);
      f.pipe([s*.99,.41,z],[s*1.03,.41,z],.22,gold);
    }
    f.bar([.74*s,.58,.94],[0,.51,2.35],.063,iron);
  }
  f.finish();
  const sacks=[0,1,2].map(i=>{
    const load=node(cart,'Зерно'),g=kit(load,'Рогожа','canvas');
    for(let j=0;j<2;j++){
      g.oval(.36-j*.72,1.31,(i-1)*.76,.68,1.19,.73,sand);
      g.oval(.36-j*.72,1.89,(i-1)*.76,.32,.18,.26,gold);
    }
    g.finish();return load;
  });
  function place(n,d){
    const p=point(d),a=point(d-1.11),b=point(d+1.11);
    n.position.set(...p);n.rotation.set(Math.atan2(a[1]-b[1],2.22),Math.atan2(b[0]-a[0],b[2]-a[2]),0);
  }
  farm.farmRoute=time=>{
    const u=stock.trip+(stock.stop||stock.crossing||stock.trip===25&&stock.trailer?0:time-life.origin-life.now);
    const d=length*(1-Math.cos(u*Math.PI/25))*.5;
    place(root,d);setWheelTravel(vehicle,d);
    stock.crossing=watch?.blocked(root,root.computeWorldMatrix().getTranslation(),3,2);
    place(cart,d-3.68);
    sacks.forEach((s,i)=>s.setEnabled(i<stock.trailer));
  };
  views.harvest=[root,[0,1,-1.34],[7.2,3.8,4.1]];
  return ()=>{delete farm.farmRoute;cart.dispose()};
}
function casks(root,x,y,z,count){
  return Array.from({length:count},(_,i)=>{
    const barrel=node(root,'Бочка № '+(i+1),x+(i%3)*.84,y,z-Math.floor(i/3)*.84);
    const f=kit(barrel,'Дуб','timber');
    f.oval(0,.49,0,.83,1.18,.83,rust);
    f.pipe([0,.01,0],[0,.96,0],.347,sand);
    for(const a of [.13,.38,.72,.91])f.pipe([0,a,0],[0,a+.054,0],a===.13||a===.91?.369:.426,ink);
    f.pipe([0,.975,0],[0,1.014,0],.13,gold);f.finish();
    return barrel;
  });
}
function hall(base){
  const wall=node(base,'Лицевой фасад'),brick=kit(wall,'Пилоны','quay');
  const f=kit(base,'Варочный цех'),wood=kit(base,'Дубовые помосты','timber');
  wood.box(0,.074,0,8.57,.14,11.44,sand);
  f.box(0,3.67,-5.63,8.6,7.26,.27,rust);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const z=5.32-i*2.69;
      brick.box(4.18*s,3.58,z,.35,7.16,.52,rust);
      brick.bar([4.18*s,7.1,z],[0,9.42,z],.19,iron);
      if(i!==4){
        brick.box(4.18*s,1.28,z-1.36,.27,2.55,2.31,red);
        brick.box(4.18*s,4.6,z-1.36,.12,3.93,2.31,'#255867');
        for(let j=-1;j<=1;j++)brick.box(4.26*s,4.6,z-1.36+.59*j,.084,3.94,.075,gold);
        for(let j=0;j<3;j++)brick.box(4.26*s,3.61+j,z-1.36,.086,.093,2.24,gold);
      }
    }
    for(let i=0;i<18;i++)brick.box(s*(4.42-i*.25),7.07+i*.143,0,.26,.24,11.92,sea);
    brick.box(2.94*s,3.52,5.49,2.58,7.03,.27,rust);
    brick.box(1.63*s,2.08,5.69,.2,4.16,.26,sand);
    f.pipe([s*3.79,.16,-5.05],[s*3.79,11.86,-5.05],.43,red);
    for(let j=0;j<5;j++)f.pipe([s*3.79,9+j*.63,-5.05],[s*3.79,9.22+j*.63,-5.05],.456,sand);
    wood.box(2.42*s,1.18,-4.59,3.42,.15,1.52,sand);
    rail(f,s*2.4,1.21,-3.84,3.44);
  }
  brick.box(0,5.68,5.48,3.31,2.72,.26,red);
  brick.box(0,7.24,5.48,8.63,.37,.31,sand);
  brick.box(0,7.92,5.48,5.32,1.13,.22,rust);
  brick.box(0,8.68,5.48,2.6,.41,.22,rust);
  const title='BRASSERIE';plaque(base.getScene(),wall,title,title,[0,5.72,5.67],0,6.64,1.66,ink);
  for(let i=0;i<7;i++)wood.box(0,.21+i*.149,-2.16-i*.43,1.34,.14,.437,rust);
  for(let i=0;i<3;i++){
    const x=i===2?-2.36:i===0?-2.31:2.31,z=i===2?2.16:-1.84;
    const c=i===2?iron:'#d78342';
    f.pipe([x,.11,z],[x,.57,z],1.45,ink);
    f.pipe([x,.56,z],[x,2.76,z],1.29,c);
    f.oval(x,2.64,z,2.6,1.66,2.6,c);
    for(const y of [.64,1.16,2.44,2.72])f.pipe([x,y,z],[x,y+.058,z],1.332,gold);
    f.pipe([x,3.26,z],[x,5.42,z],.258,c);
    f.pipe([x,5.38,z],[x,5.38,-5.58],.243,c);
    f.pipe([x,1.62,z+1.24],[x,1.62,z+1.72],.115,iron);
    f.hoop(x,1.62,z+1.74,.44,.049,red,'z');
    for(const t of [-1,1])f.bar([x-.161,1.62+t*.161,z+1.74],[x+.161,1.62-t*.161,z+1.74],.021,red);
    for(let j=0;j<8;j++)f.box(x-.61,1.22+j*.123,z+1.22,.13,.04,.055,sand);
  }
  f.pipe([-3.51,5.37,-5.22],[3.57,5.37,-5.22],.32,iron);
  f.box(2.52,.62,3.83,2.92,.94,.18,ink);
  f.box(2.46,1.13,3.83,3.19,.18,.67,sand);
  wood.finish();f.finish();brick.finish();
  return wall;
}
export function provision(world,views,life){
  const stocks=life.victuals=new Victuals(life),{yard,traffic}=world.channel;
  const base=node(traffic.ferry.mill,'Булонь · солодовня',-4.81,0,-15.31);
  const detach=delivery(world.forestIsland,stocks,views,life,world.railAirspace?.watch),wall=hall(base);
  const barrels=casks(base,1.53,.16,2.85,6);
  const boat=casks(traffic.ferry.boat,2.6,.11,-1.64,2),terrace=casks(yard.root,7.18,.79,35,4);
  const food=node(yard.root,'Ланч',10.82,1.68,31.95),f=kit(food,'Поднос');
  f.pipe([0,0,.31],[0,.026,.31],.207,sand);
  for(let i=0;i<3;i++)f.oval(.061*(i-1),.072,.31,.11,.095,.2,rust);
  f.finish();
  const pint=node(yard.root,'Пенная кружка',10.73,1.68,31.67),m=kit(pint,'Пена');
  m.pipe([0,0,0],[0,.279,0],.116,gold);m.hoop(.13,.14,0,.156,.025,sand,'z');
  m.oval(0,.28,0,.246,.094,.246,'#fffae7');m.finish();
  views.brewery=[base,[0,3.7,0],[-12.12,9.24,17.48]];
  views.maltCut=[base,[0,2.16,0],[-7.6,8.48,10.48]];
  views.maltDesk=[base,[0,2.31,-3],[0,1.84,3.6]];
  views.canteen=[yard.root,[11,1.86,31.93],[11.28,2.59,30.38]];
  const shoal=bank(world,life,views),winery=vineyard(life,views,yard.root);
  const fi=['fish','fishCab','fishCut','shoal','cannery'],vi=['vines','wineDesk','pressCut'];
  const keys=[...fi,...vi,'harvest','brewery','maltCut','maltDesk','canteen'];
  const b=(id,label,on=false)=>'<button data-food="'+id+'" aria-pressed="'+on+'">'+label+'</button>';
  const v=(id,label)=>'<button data-view="'+id+'">'+label+'</button>';
  function command(k){
    stocks.fish.command(k);
    if(k==='crush')stocks.wine.wait=!stocks.wine.wait;
    if(k==='bottle')stocks.wine.serve();
    if(k==='stop')stocks.stop=!stocks.stop;
    if(k==='tap')stocks.serve();
    if(['normal','bread','ale'].includes(k))stocks.policy=k;
  }
  function panel(id,watch){
    const s=stocks,l=life.ledger;
    const f=s.fish,w=s.wine;
    const nav=v('harvest','Поля')+v('brewery','Пиво')+v('fish','Рыба')+v('vines','Вино')+v('canteen','Кафе');
    const html=nav+(fi.includes(id)?b('fleet',f.auto?'Взять промысел':'Автолов',f.auto)+
      (f.phase==='port'?b('sail','На банку'):'')+b('deeper','Глубже')+b('higher','Выше')+b('raise','Выбрать сеть')+
      v('shoal','Косяк')+v('fishCut','Разрез')+v('fishCab','Рубка')+v('cannery','Цех'):
      vi.includes(id)?b('crush',w.wait?'Пуск':'Стоп пресс',w.wait)+v('pressCut','Разрез')+v('wineDesk','К прессу')+v('rail','Дьеп')+v('ferry','Паром'):
      id==='canteen'?b('tap','Открыть бочку')+b('bottle','Вино на стол')+v('ferry','Паром')+v('cafe','Моро'):
      b('stop',s.stop?'Пустить трактор':'Стоп трактор',s.stop)+
      b('bread','Всё на хлеб',s.policy==='bread')+b('normal','Хлеб первым',s.policy==='normal')+b('ale','Пиво первым',s.policy==='ale')+
      v('maltCut','Снять крышу')+v('maltDesk','В цех')+v('ferry','Паром'));
    if(watch.dataset.menu!==html||!watch.querySelector('[data-food]')){watch.innerHTML=html;watch.dataset.menu=html}
    if(fi.includes(id))return ['Сейнер «Зяблик»',f.status+' · сеть '+f.depth+' м / косяк '+f.target+' м',
      'Улов '+f.hold+'/3 · на льду '+f.stock+' · выпущено консервов '+f.tins+' · испорчено '+f.spoiled];
    if(vi.includes(id))return ['Этрета · сухое',w.status+' · виноград '+w.fruit+' · погреб '+w.cellar,
      'На линии '+w.freight+' · Дьеп '+w.dieppe+' · в вагоне '+w.picardy+' · Булонь '+w.pier+' · паром '+w.boat+' · кафе '+w.cafe];
    if(id==='harvest')return ['Булонь · поле',s.crossing?'Уступаем дорогу':s.stop?'Подача остановлена':s.trip===25&&s.trailer?'Разгрузка · ждём тока или места':s.trailer?'Везём зерно к элеватору':'Возврат за зерном',
      'В амбаре '+s.farm+' · на телеге '+s.trailer+' · в элеваторе '+l.grain+' · мука '+l.flour+' · хлеб '+life.sites.boulogne.food];
    if(id==='canteen')return ['«Синяя птица»',s.onTap?'Открыта бочка № '+s.poured:s.cellar?'Привезли ржаное · можно разливать':'Ждём «Чайку» из Булони',
      'Хлеб '+s.pantry+' · сухое '+w.cafe+' · пиво '+s.cellar+' · пустых '+s.used+' · обедов '+s.meals+' · пропустили '+s.missed];
    return ['Булонь · ржаное',s.stage,'Зерно '+l.grain+' · вода '+s.water+' · пар '+life.aval.steam+' · бочки '+s.stock+' · на «Чайке» '+s.aboard+' · в кафе '+s.cellar];
  }
  return {command,panel,has:id=>keys.includes(id),update(id){
    shoal.update(id,world.simTime);winery.update(id);
    wall.setEnabled(id!=='maltCut');
    for(const [array,num] of [[barrels,stocks.stock],[boat,stocks.aboard+stocks.returns],[terrace,stocks.cellar+stocks.used]]){
      for(let i=0;i<array.length;i++)array[i].setEnabled(i<num);
    }
    food.setEnabled(stocks.pantry>0);pint.setEnabled(stocks.onTap>0);
  },dispose(){
    wall.getChildMeshes().find(m=>m.name==='BRASSERIE')?.material.dispose(false,true);
    shoal.dispose();winery.dispose();detach();base.dispose();pint.dispose();food.dispose();for(const barrel of [...boat,...terrace])barrel.dispose();delete life.victuals;
  }};
}
