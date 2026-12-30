import {fortSector} from '../districts/network.js';
import {traction,electricViews} from './electric.js';
import {experimental,trials} from './experimental.js';
import {servicing} from './serviceCart.js';
import {attachDepot} from './refuel.js';
import {FreightDrive} from '../freightDrive.js';
import {cabControls,cabViews} from './equipment.js';
import {stability} from './stability.js';
import {stabilityPost,trimViews} from './stabilityPost.js';
import {moorings} from './drift.js';
import {Crossing,crossingGeometry} from './crossing.js';
import {flyingBac,ferryPanel,ferryViews} from './skyFerry.js';
import {goodsFleet,feederOrder,localNotice} from './goods.js';
import {goodsStock} from './goodsStock.js';
import {goodsViews,goodsPanel} from './goodsPanel.js';
import {cargoMarks} from './transfers.js';
import {Logistics,cargo} from './logistics.js';
import {node,kit,sand,gold,iron} from '../park/eastKit.js';
import {alignment,viaduct,placeTrain} from './line.js';
import {NorthLine,printTime,trackName} from './block.js';
import {signalBox,instruments} from './cabin.js';
import {status} from './table.js';
import {fieldPosts} from './posts.js';
import {maintenance,patch} from './circuit.js';
import {listen} from './telephone.js';
import {dutyViews,farEnd,workplace} from './duty.js';
import {autorail} from './stock.js';
import {buildYard} from './yard.js';
import {buildFort,fortNames,fortPlaces} from './forts.js';
import {branches,section} from './branches.js';

const rapid=['express','expresscab','expresscut','salon','platform'];
const local=['localtrain','localcab','localcut'];
const shunt=['shunt','points','coupler','moysecab','moysecut'];
const defence=['fort','fortcut','fortdesk','fortlamp'];
export const networkViews=[...trimViews,...electricViews,...trials,...ferryViews,...goodsViews,...dutyViews,'railnet','signalbox','boxwindow','crossing',...rapid,...local,...shunt,...defence];
export const firstPerson=['trimDesk','trimScope','emucab','oilcab','subdesk','michcab','kempcab','skyhelm','skylock','goodspilot','goodscab','goodsdeck','goodsbook',...dutyViews,'signalbox','boxwindow','cartseat','expresscab','salon','localcab','moysecab','fortdesk','fortlamp'];
export function railNetwork(world,history,views,audio){
  const B=BABYLON,root=new B.TransformNode('Северная железная дорога',world.scene);
  const routes=branches(world,history),path=alignment(world.channel.railways),stations=path.stations;
  const north=new NorthLine(stations),[express,reverseRail]=north.trains,ferry=new Crossing(north);
  const geometry=crossingGeometry(path,ferry),line=viaduct(root,path),bac=flyingBac(root,path,geometry,ferry);
  const cabin=signalBox(stations[2].root),stocks=north.trains.map(d=>autorail(root,d.number));
  const posts=fieldPosts(root,north,path,cabin,stocks);
  let repair,desk,notice='',expiry=0,page='board';
  const depots=[stations[1],stations[3]],yards=depots.map(buildYard);
  const life=world.channel.traffic.life,chain=life.logistics=new Logistics(life);
  const chalk=routes.find(item=>item.key==='chalkCoastRail'),shore=chalk.d.stops[1];
  shore.root=node(chalk.r.line,shore.name,shore.x,shore.x*chalk.r.grade+1.02,0);
  const valley=routes.find(item=>item.key==='valleyGoodsLine'),west=valley.d.stops[0];
  west.root=node(valley.r.line,west.name,west.x,18,0);
  const passage=node(west.root,'Переход к форту',0,0,-5);
  const stairs=kit(passage,'Марши и площадка');
  for(let j=0;j<64;j++){
    const y=-16.59+j*.26,z=-j*.42;
    stairs.box(0,y-.12,z,3.1,.24,.46,iron);
    for(const s of [-1,1])stairs.box(1.48*s,y+.43,z,.064,.91,.068,sand);
  }
  for(const s of [-1,1])stairs.bar([1.48*s,-15.7,0],[1.48*s,.79,-26.46],.061,gold);
  stairs.finish();
  const forts=[stations[1],stations[3],shore,stations[0],stations[4],west].map((s,i)=>buildFort(s.root,i,s));
  chain.attach(stations,forts,express,routes,yards);
  chain.north=north;
  const fleet=goodsFleet(north,chain),freight=goodsStock(root,path,fleet);
  const trainMeshes=d=>d.passenger?stocks[north.trains.indexOf(d)].root.getChildMeshes():freight.meshes(d);
  for(const g of fleet)g.ferry=ferry;
  let goods=north.goods,leaf='sheet';
  routes.forEach(feederOrder);
  express.guard=chain.guard;reverseRail.guard={food:0};
  reverseRail.onBoard=i=>chain.call(i,reverseRail);
  const cable=world.channel.cableFerry;
  cable.exchange=(...args)=>chain.cable(...args);
  const test=experimental(path.westRoot,chain);
  const drift=moorings(world,path,ferry);
  ferry.depot=life.sites.boulogne;
  const sectors=[...test.sectors,[bac.deck,55,1950],...stocks.map(s=>[s.root,18,1550]),...stations.map(s=>[s.root,239,1650]),...forts.map(f=>[f.root,86,1950])];
  const query=new URLSearchParams(location.search);
  if(ferryViews.includes(query.get('view'))&&query.get('duty')==='1')ferry.manual=true;
  if(query.get('yard')==='manual')for(const y of yards)y.r.booked=null;
  let post=fortNames.findIndex((_,i)=>String(i+1)===query.get('post')),yard=query.get('depot')==='2'?1:0;
  if(post<0)post=0;
  let branch=Math.max(0,routes.findIndex(r=>r.key===query.get('train')));
  function camera(key,parent,aim,eye){
    if(views[key]){views[key][0]=parent;views[key][1]=aim;views[key][2]=eye}
    else views[key]=[parent,aim,eye];
  }
  if(goodsViews.includes(query.get('view'))){
    goods=fleet.find(g=>g.number===Number(query.get('freight')))||goods;
    if(query.get('turn')==='manual')goods.takeTurn=true;
    if(query.get('marshal')==='1')goods.crew=false;
    if(query.get('traffic')==='1')leaf='traffic';
  }
  north.selectedGoods=goods;
  let train=query.get('rapid')==='39'?1:0;
  const current=()=>north.trains[train];
  if(!trials.includes(query.get('view'))&&!ferryViews.includes(query.get('view'))&&networkViews.includes(query.get('view'))&&query.get('duty')==='1')north.action(current(),'shift');
  function cameras(){
    station.cameras(camera);
    test.cameras(camera);electric.cameras(camera);
    const stock=stocks[train];
    posts.cameras(camera,current());
    camera('goodsbook',cabin,[0,1.52,0],[0,2.01,-2.27]);
    camera('goods',freight.pivot,[0,1.55,0],[14,9,21]);
    camera('goodspilot',freight.pilot,[6,-.15,0],[-.77,3.32,0]);
    camera('goodscab',freight.engines[goods.slot].root,[6,-.15,0],[-.77,3.32,0]);
    camera('goodscut',freight.engines[goods.slot].root,[0,1.82,0],[2.26,3.54,6.6]);
    camera('goodsdeck',freight.joint,[0,1.25,1.8],[1.9,1.96,-3.26]);
    camera('signalbox',cabin,[0,1.52,0],[0,2.01,-2.27]);
    camera('boxwindow',cabin,[11,-2.75,11],[.02,1.86,2.06]);
    camera('crossing',stations[2].root,[0,0,-4.8],[35,19,-4.65]);
    const f=forts[post],y=yards[yard],r=routes[branch];
    camera('skyrail',bac.deck,[0,0,0],[53,30,62]);
    camera('skycut',bac.deck,[17,-3.42,4],[21,-2.36,13]);
    camera('skyhelm',bac.cabin,[0,-.73,6],[0,1.71,-.51]);
    camera('skylock',bac.deck,[37,-1,0],[27,1.66,3]);
    camera('railnet',stock.root,[0,-2,0],[44,23,56]);
    camera('express',stock.root,[0,1.66,0],[14,6,20]);
    camera('expresscut',stock.root,[0,1.71,0],[1,6.17,15.77]);
    camera('expresscab',stock.root,[16,-.25,0],[8.35,2.88,0]);
    camera('salon',stock.root,[5.8,2.14,0],[-5.48,2.77,.06]);
    camera('platform',express.here.root,[2,1.91,0],[12.7,2.11,-3.6]);
    camera('localtrain',r.vehicle,r.prop?[0,1.7,0]:[-5,1.7,0],r.prop?[14,6,14]:[15,8,24]);
    camera('localcab',r.vehicle,[3,1.74,.49],[-3.66,3.78,1.29]);
    camera('localcut',r.vehicle,[0,1.61,0],[1.6,5.63,r.prop?11.2:10.4]);
    camera('shunt',y.loco,[2,1.76,0],[8,5,11]);
    camera('points',y.root,[41,0,2],[36,42,38]);
    camera('coupler',y.hook,[0,.82,0],[.4,1.46,3.44]);
    camera('moysecab',y.loco,[6,-.15,0],[-.77,3.32,0]);
    camera('moysecut',y.loco,[0,1.73,0],[2.81,4.32,6.51]);
    const height=[-1.6,3,-5,-1.5,6,-3][post];
    camera('fort',f.root,[0,height,0],[[25,16,39],[30,18,47],[41,14,61],[34,23,46],[43,31,64],[37,22,51]][post]);
    camera('fortcut',f.root,[0,.89,0],[1.3,5.45,14.65]);
    camera('fortdesk',f.root,[0,-.55,7],[0,1.94,.64]);
    camera('fortlamp',f.post,[0,1,7],[0,2.66,-1.34]);
  }
  const picardy=world.channel.traffic.train;
  const press=world.channel.traffic.life.press,marks=cargoMarks(routes,picardy,chain);
  const fuel=attachDepot(chain,fleet,yards,routes,picardy,chain.trials[0]);
  const electric=traction(root,chain);
  const trims=stability(chain,routes,yards,picardy);
  const clearFlight=world.railAirspace?.extend(path,chain,forts);
  const controls=cabControls(world.scene);
  const station=stabilityPost(root,chain,picardy);
  sectors.push(...station.sectors);
  sectors.push(...electric.sectors);cameras();
  const carts=[...north.trains.map((d,i)=>servicing(d.tank,stocks[i].root)),
    ...fleet.map(g=>servicing(g.tank,freight.engines[g.slot].root)),
    ...yards.map(y=>servicing(y.r.tank,y.loco)),...routes.map(r=>servicing(r.d.tank,r.vehicle)),
    servicing(chain.trials[0].tank,test.select('micheline').car.root),servicing(press.tank,picardy.vehicle)];
  const byTrain=id=>local.includes(id)?routes[branch].d:rapid.includes(id)?current():shunt.includes(id)?yards[yard].r:null;
  function getTank(id){
    if(['rail','railcab','railcut','orecar'].includes(id))return press.tank;
    if(trials.includes(id))return test.select(id).d.tank;
    if(goodsViews.includes(id)&&id!=='goodsbook')return goods.tank;
    return byTrain(id)?.tank;
  }
  function command(id,key){
    if(key.startsWith('balance-')){trims.selected=Number(key.slice(8));return 'trimDesk'}
    if(trimViews.includes(id)){
      if(trimViews.includes(key))return key;
      trims.command(key);return;
    }
    if(/^wire-[0-3]$/.test(key)){
      repair=north.sections[Number(key.at(-1))];posts.repairCamera(camera,repair);
      return 'linesman';
    }
    if(key==='drive')return 'driver';
    if(electricViews.includes(id))return electric.command(id,key);
    const tank=getTank(id);
    if(tank){
      if(key==='supply'){tank.manual=!tank.manual;return}
      if(key==='topup'){tank.auto=!tank.auto;return}
      if(key.startsWith('fill-')){
        tank.request(key.slice(5));
        if(tank===press.tank&&tank.busy&&!press.drive){
          press.drive=new FreightDrive(press,picardy,world.simTime);press.drive.auto=true;
        }
        return;
      }
    }
    if(trials.includes(id))return test.select(id).d.command(key);
    if(ferryViews.includes(id)){
      if(key==='driver'){
        const d=ferry.train||ferry.block.owner;
        if(!d)return;
        if(d.passenger){train=north.trains.indexOf(d);cameras();return 'expresscab'}
        north.selectedGoods=goods=d;cameras();return 'goodscab';
      }
      ferry.command(key);return;
    }
    if(/^(freight|board|ride)-[012]$/.test(key)){
      north.selectedGoods=goods=fleet[Number(key.at(-1))];cameras();
      if(key.startsWith('ride-'))return 'goods';
      if(key.startsWith('board-')){leaf='traffic';return 'goodsbook'}
      return;
    }
    if(/^(priority|stop)-[012]$/.test(key)){
      fleet[Number(key.at(-1))].command(key.startsWith('stop')?'hold':'priority');
      north.serial++;return;
    }
    if(goodsViews.includes(key))return key;
    if(goodsViews.includes(id)&&!key.startsWith('train-')){
      if(['rail','decauville','nightTrain'].includes(key))return key;
      if(['sheet','times','events','connections','traffic'].includes(key)){leaf=key;return}
      goods.command(key);return;
    }
    if(key==='rapid-0'||key==='rapid-1'){train=Number(key.slice(-1));cameras();return 'express'}
    if(key==='pick0'||key==='pick1'){
      train=key==='pick1'?1:0;notice='';cameras();return;
    }
    if(id==='signalbox'||dutyViews.includes(id)){
      const d=current();
      notice='';
      if(key==='ride')return 'expresscab';
      if(['board','plan','log'].includes(key)){page=key;return}
      if(['wait','brake','coast','power'].includes(key))return;
      if(dutyViews.includes(key))return key;
      if(id==='linesman'){
        if(key==='nextline'){
          repair=north.sections[((repair||north.block(d)).id+1)%north.sections.length];
          posts.repairCamera(camera,repair);
          return;
        }
        if(!d.manual&&(repair||north.block(d))===north.block(d))north.action(d,'shift');
        notice=maintenance(north,d,key,d.index,repair||north.block(d));
        expiry=north.now+2;
        return;
      }
      if(id==='signalbox'){
        if(/^plug[0-4]$/.test(key)){patch(north,d,Number(key.at(-1)));return}
        if(key==='hang'){north.extension=null;return}
        if(!['shift','later','earlier','hold'].includes(key))return;
        notice=north.action(d,key);
      }else{
        if(!d.manual&&key!=='shift')north.action(d,'shift');
        if(key==='issue'&&d.phase==='arrived')key='return';
        notice=north.station(d,key,d.index+(farEnd(id)&&d.phase!=='arrived'?d.dir:0));
        if(!notice&&['throw','send','accept','crank','pilot','speak'].includes(key)){
          notice=({throw:'Остряки переведены',send:'Принято · '+north.block(d).last,
            accept:'Путь согласован',crank:'Идёт вызов',pilot:'Приказ у проводника',speak:'Запрос передан'})[key];
        }
      }
      expiry=north.now+(key==='crank'?.75:2.5);
      return;
    }
    if(key.startsWith('fort-')){post=Number(key.slice(5));cameras();return 'fort'}
    if(key.startsWith('train-')){branch=Number(key.slice(6));cameras();return 'localtrain'}
    if(key.startsWith('yard-')){yard=Number(key.slice(5));cameras();return 'shunt'}
    if(defence.includes(id)){
      const f=forts[post];
      if(key==='signal')f.station.closed=!f.station.closed;
      if(key==='lamp')f.light=!f.light;
      if(key==='sweep')f.sweep=!f.sweep;
      if(key==='left'||key==='right'){f.sweep=false;f.turn+=(key==='left'?1:-1)*.26}
      if(key==='moor')f.moored=!f.moored;
    }else{
      const d=byTrain(id);
      if(d&&rapid.includes(id)&&key==='power'&&!d.manual&&d.phase==='issued')north.action(d,'signal');
      d?.command(key);
    }
  }
  const goYard=(b,i)=>b('yard-'+i,'Манёвры · '+depots[i].name);
  function display(id,button,view){
    const b=(k,v)=>button('rr-'+k,v),menu=view('railnet','Все поезда');
    const postView=view('signalbox','Диспетчерская'),switchTrain=b('pick'+(1-train),'К № '+(train?38:39));
    const selected=current();
    if(trimViews.includes(id))return station.panel(id,b,view);
    if(electricViews.includes(id))return electric.display(id,b,view);
    if(trials.includes(id))return test.select(id).panel(b,view);
    if(ferryViews.includes(id))return ferryPanel(ferry,b,view);
    if(goodsViews.includes(id))return goodsPanel(goods,id,leaf,b,view);
    if(dutyViews.includes(id))return workplace(north,selected,id,notice,b,view,repair);
    if(id==='signalbox'){
      const {note}=status(north,selected),manual=selected.manual;
      const commands=page==='plan'?b('earlier','−5 мин')+b('later','+5 мин'):b('hold',selected.hold?'Отпустить':'Задержать');
      const info=selected.at?selected.here.name+' · '+printTime(north.due(selected)):selected.target.name;
      return ['Диспетчер · Этрета · поезд '+selected.number,notice||north.extension?.reply||note,
        (manual?'Ручная вахта':'Автовахта')+' · '+info+' · участок '+north.block(selected).code,
        b('shift',manual?'Сдать пост':'Принять пост')+switchTrain+commands+(north.extension?b('hang','Отбой'):'')+b('board','Линия')+b('plan','График')+b('log','Журнал')+b('board-'+goods.slot,'Товарные')+
        view('stationdesk','Пост · '+selected.here.name)+view('linesman','Обходчик')+
        view('balance','Устойчивость')+view('skyrail','Паром D')+view('boxwindow','К окну')+view('crossing','Разъезд')+view('expresscab','В кабину')+menu];
    }
    if(id==='crossing'||id==='boxwindow')return ['Этрета · разъезд','№ 38 · '+express.status,'№ 39 · '+reverseRail.status+' · скрещений '+north.crossings,postView+view(id==='crossing'?'boxwindow':'crossing',id==='crossing'?'Из окна':'Разъезд')+switchTrain+view('express','К № '+selected.number)+menu];
    const network=view('balance','Устойчивость')+view('electric','Электричка')+view('oiltrain','Цистерны')+view('substation','Тяговая сеть')+view('micheline','Мишелина')+view('kemper','Кемпер')+view('skyrail','Летучий паром')+view('goods','Товарный № '+goods.number)+b('board-'+goods.slot,'Движение грузовых')+postView+view('stationdesk','Дежурный')+view('express','Экспресс')+switchTrain+view('crossing','Разъезд')+goYard(b,0)+goYard(b,1);
    if(id==='railnet')return ['Северная дорога',stations.map(s=>s.name).join(' → '),
      (stations.at(-1).x-stations[0].x).toFixed(0)+' м · '+(express.total+reverseRail.total)+' пассажиров доставлено · почта '+chain.bags,
      b('drive','Управлять поездом')+network+view('rail','Дьеп — Булонь')+'<details class="branch-list"><summary>Местные поезда</summary>'+routes.map((r,i)=>b('train-'+i,r.label)).join('')+'</details>'+view('decauville','Узкоколейка')+view('fort','Форты')];
    if(defence.includes(id)){
      const f=forts[post],s=f.station;
      const route=post===2?chalk:post===5?valley:null;
      const atPost=north.trains.find(d=>d.at&&d.here===s)||selected;
      const patrol=f.moored?(f.age?'Возвращение':'Трап опущен'):'Патруль · '+Math.round(f.root.position.y)+' м над причалом';
      return [fortNames[post],(f.flying?patrol:fortPlaces[post])+' · '+(f.dark?'Нет питания':!f.reserve?'Нет снабжения':f.light?f.sweep?'Поиск':'Луч зафиксирован':'Прожектор погашен'),
        s.name+' · запас '+f.reserve+'/4'+(f.waiting?' · на причале '+f.waiting:'')+' · '+(s.closed?'Отправление запрещено':'Перегон открыт')+' · '+(route?.d?.status||'№ '+atPost.number+' · '+atPost.status),
        b('signal',s.closed?'Открыть перегон':'Закрыть перегон')+b('lamp',f.light?'Погасить':'Зажечь')+
        b('sweep',f.sweep?'Стоп поиск':'Автопоиск')+b('left','Луч ↶')+b('right','Луч ↷')+(f.flying?b('moor',f.moored?'В дозор':'К причалу'):'')+
        view('fort','Снаружи')+view('fortcut','Разрез')+view('fortdesk','Пост связи')+view('fortlamp','У прожектора')+
        (route?b('train-'+routes.indexOf(route),'К поезду'):view('express','Экспресс')+postView)+
        fortNames.map((name,i)=>i===post?'':b('fort-'+i,name)).join('')];
    }
    const d=byTrain(id);
    if(shunt.includes(id)){
      return ['Moyse · '+depots[yard].name,d.status,
        (d.branch?'II · почта':'I · склад')+' · '+(d.locked?'стрелка занята':'стрелка свободна')+' · вагонов '+d.count+' · '+d.industry+' на III '+d.ready+' / в подаче '+d.pending+' · почта '+depots[yard].mail,
        b('auto',d.auto?'Взять манёвры':'Автоманёвры')+b('power','↑ Вперёд')+b('brake','↓ Тормоз')+b('reverse','Назад')+b('points',d.branch?'На I':'На II')+
        b('join','Сцепить')+b('split','Отцепить крайний')+b('splitAll','Отцепить все')+b('hold',d.stop?'Открыть сигнал':'Закрыть сигнал')+
        view('points','Стрелка')+view('coupler','Сцепка')+view('moysecab','Кабина')+view('moysecut','Разрез')+view('shunt','Снаружи')+view('goods','Товарный')+menu];
    }
    const isRapid=rapid.includes(id),link=forts.findIndex(f=>f.station===d.here);
    const signal=d.noPower?' · сеть отключена':d.here.closed?' · закрыто фортом':d.hold?' · красный':'';
    return [isRapid?'Островной экспресс № '+d.number:routes[branch].label,isRapid?d.status:localNotice(d),
      'Тормозной путь '+Math.ceil(d.stopping)+' м'+(d.passenger?' · в салоне '+d.riders+' · вышли '+d.total:'')+
      (isRapid?' · почта '+((d.guard.papers||0)+(d.guard.letters||0))+' · '+(d.at?'отпр. '+printTime(north.due(d)):(d.pilot?'приказ ':'жезл ')+north.block(d).code):' · '+cargo(routes[branch].hold))+signal,
      (isRapid?b('drive','Управлять поездом'):'')+b('auto',d.auto?'Взять управление':'Сдать смену')+b('power','↑ Тяга')+b('coast','X Выбег')+b('brake','↓ Тормоз')+
      (d.passenger?b('doors',d.open?'Закрыть двери':'Открыть двери'):'')+b('hold',d.hold?'Открыть сигнал':'Закрыть сигнал')+
      view(isRapid?'expresscab':'localcab','Кабина')+view(isRapid?'expresscut':'localcut','Разрез')+view(isRapid?'express':'localtrain','Снаружи')+
      (isRapid?(d.section?.id===3?view('skyrail','Паром D'):'')+postView+view('stationdesk',d.pilot?'К приказу':'К жезлу')+switchTrain+view('salon','Салон')+view('platform','Перрон'):'')+menu+
      (link<0?'':b('fort-'+link,'К форту'))+(depots.includes(d.here)?goYard(b,depots.indexOf(d.here)):'')];
  }
  let sectionStamp='';
  return {path,north,current,get post(){return post},sectors,command,display,getTank,tap:(e,id)=>cabViews.includes(id)?controls.tap?.(e):id==='trimDesk'?station.tap?.(e):id==='signalbox'||id==='goodsbook'?desk?.tap(e):posts.tap(e),update(dt,id,eye){
    const dark=life.grid?.power('rail')===false;
    north.outages=life.civil?.offline;
    drift.load();
    const alerts=life.districts?.rows;
    const wind=world.air.sample(bac.deck.position,world.simTime);
    ferry.cross=wind.x*Math.sin(geometry.frame.yaw)+wind.z*Math.cos(geometry.frame.yaw);
    ferry.lift=wind.y;ferry.dark=dark;
    for(const d of [...north.trains,...fleet]){
      d.obstruction=world.railAirspace?.watch.railLimit(d,path);
      d.alarm=!!alerts?.[2].danger;d.damaged=express.damaged;
      d.noPower=dark||life.grid?.local?.connected('nord/'+d.index)===false;d.frozen=!!life.grid?.byId?.rail?.heat?.cold;
      if(dt)d.grade=ferry.carried===d&&ferry.flying?0:(path.running(d.x+6)[1]-path.running(d.x-6)[1])/12;
    }
    for(const {d} of routes)d.noPower=dark;
    for(const {r} of yards){
      if(r.noPower&&!dark)r.notice='';
      r.noPower=dark;
    }
    for(const f of forts)f.dark=!!f.damaged||life.grid?.power(fortSector[f.i],'guard')===false;
    for(let left=dt;left>0;left-=.05){
      const h=Math.min(.05,left);
      fuel.step(h,world.simTime-left+h);electric.step(h);
      trims.step(h,ferry.drift,world.simTime-left+h);
      if((press.tank.blocked||press.pathLimit<Infinity)&&!press.drive){
        press.drive=new FreightDrive(press,picardy,world.simTime);press.drive.auto=true;
      }
      drift.step(h,trims);north.step(h);test.step(h,dark,wind);
      for(const {d} of routes)d.step(h);
      for(const {r} of yards)r.step(h);
    }
    drift.apply(trims);station.update(id,dt);
    const cabDriver=id==='goodscab'?goods:id==='oilcab'?chain.traction.oil:id==='emucab'?chain.traction.train:
      trials.includes(id)?test.select(id).d:byTrain(id);
    controls.show?.(id,views[id]?.[0],cabDriver,dt);
    const t=world.simTime,h=dt||1;
    const sign=press.drive?.sign??((press.trainTime(t)+picardy.phase)%(2*press.half)<press.half?1:-1);
    picardy.signals.forEach((show,i)=>show(!press.pathFault&&!dark&&!press.stopped&&!press.cut&&!press.drive?.hold&&sign===(i?-1:1),h));
    for(const [i,r] of routes.entries()){
      r.move(t,h);
      section(r,i===branch&&(id==='localcab'||id==='localcut'),views.localcab);
    }
    for(const update of carts)update();
    electric.update(id,t,dt,eye,world.air);test.update(id,t,eye);marks.update();line(north,t,h);
    const eyeGoods=views.goods[2];
    const turn=goods.task?.key==='turn',working=goods.yard;
    eyeGoods[0]=turn?13:working?16:6+goods.count*2.7;
    eyeGoods[1]=turn?16:working?19:7+goods.count*1.6;
    eyeGoods[2]=turn?-23:working?-25:-10-goods.count*2.35;
    views.goods[1][2]=0;
    const deckLit=!!life.grid?.night&&!dark&&!life.grid?.byId?.rail?.masked;
    bac.update(id,dt,deckLit,trainMeshes,life.grid?.byId?.rail?.lit?.shop??0);
    const side=(ferry.flying||ferry.phase==='lock'?ferry.to:ferry.port)?1:-1;
    views.skylock[1][0]=side*37;views.skylock[2][0]=side*27;
    freight.update(id,h,goods);
    const driving=views.goodscab;
    const facing=goods.turn?.facing??goods.side;
    const coupling=turn||goods.at&&!goods.yard&&goods.train.includes(goods.chosen);
    views.goodsdeck[1]=coupling?[0,.69,.19]:[0,1.25,1.8];
    views.goodsdeck[2]=coupling?[.06,1.53,.61]:[1.9,1.96,-3.26];
    driving[1][0]=facing*6;driving[2][0]=facing*-.77;
    for(const [i,d] of north.trains.entries()){
      const stock=stocks[i],selected=train===i&&rapid.includes(id);
      placeTrain(stock.root,path,d.x,12,d);
      stock.update(d,t,selected?id:'',selected||B.Vector3.DistanceSquared(eye,stock.root.position)<145**2);
    }
    const active=current(),tag=[train,active.index,active.dir,north.block(active).id,active.phase==='arrived'].join('/');
    if(sectionStamp!==tag){posts.cameras(camera,active);sectionStamp=tag}
    if(id==='linesman'){
      repair??=north.block(active);
      posts.repairCamera(camera,repair);
    }else if(repair){
      repair=null;posts.repairCamera(camera,north.block(active));
    }
    listen(audio,north.sounds,goodsViews.includes(id)?goods.number:active.number,dutyViews.includes(id)||goodsViews.includes(id)||id==='signalbox');
    posts.update(id,active,eye);
    if(notice&&north.now>=expiry)notice='';
    if(id==='signalbox'||id==='goodsbook'){
      desk??=instruments(cabin);
      desk.draw(north,current(),id==='goodsbook'?leaf:page,notice);
    }
    const cab=views.expresscab,d=current();
    cab[1][0]=d.dir*16;cab[2][0]=d.dir*8.35;
    views.platform[0]=d.at?d.here.root:d.target.root;
    views.platform[1][2]=(d.at?d.lane:d.nextLane)?-9.6:0;
    views.platform[2][2]=(d.at?d.lane:d.nextLane)?-6.3:-3.6;
    const reverse=yards[yard].r.dir<0;
    views.moysecab[1][0]=reverse?-6:6;
    views.moysecab[1][1]=reverse?1.64:-.15;
    views.moysecab[2][0]=reverse?.28:-.77;
    for(const [i,y] of yards.entries())y.update(i===yard?id:'',h);
    for(const f of forts)f.update(dt,t,id,f.i===post&&defence.includes(id),eye);
  },dispose(){
    for(const r of routes){
      section(r,false);r.cab?.detail.dispose();r.poles?.dispose();
      if(r.r)delete r.r.dispatched;
    }
    for(const cart of carts)cart.dispose();
    clearFlight?.();controls.dispose?.();delete press.pathLimit;delete press.pathFault;station.dispose();electric.dispose();delete press.tank;drift.dispose();posts.dispose();desk?.dispose();marks.dispose();delete cable.exchange;delete life.logistics;
    shore.root.dispose();west.root.dispose();root.dispose();
  }};
}
