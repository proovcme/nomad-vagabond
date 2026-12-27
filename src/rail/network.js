import {cargoMarks} from './transfers.js';
import {Logistics,cargo} from './logistics.js';
import {node,kit,sand,gold,iron} from '../park/eastKit.js';
import {alignment,viaduct,placeTrain} from './line.js';
import {NorthLine,printTime,trackName} from './block.js';
import {signalBox,instruments} from './cabin.js';
import {status} from './table.js';
import {autorail} from './stock.js';
import {buildYard} from './yard.js';
import {buildFort,fortNames,fortPlaces} from './forts.js';
import {branches,section} from './branches.js';

const rapid=['express','expresscab','expresscut','salon','platform'];
const local=['localtrain','localcab','localcut'];
const shunt=['shunt','points','coupler','moysecab','moysecut'];
const defence=['fort','fortcut','fortdesk','fortlamp'];
export const networkViews=['railnet','signalbox','boxwindow','crossing',...rapid,...local,...shunt,...defence];
export const firstPerson=['signalbox','boxwindow','cartseat','expresscab','salon','localcab','moysecab','fortdesk','fortlamp'];
export function railNetwork(world,history,views,audio){
  const B=BABYLON,root=new B.TransformNode('Северная железная дорога',world.scene);
  const routes=branches(world,history),path=alignment(world.channel.railways),stations=path.stations;
  const north=new NorthLine(stations),[express,reverseRail]=north.trains,line=viaduct(root,path);
  const cabin=signalBox(stations[2].root),stocks=north.trains.map(d=>autorail(root,d.number));
  let desk,notice='',expiry=0,page='board';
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
  express.guard=chain.guard;reverseRail.guard={food:0};
  reverseRail.onBoard=i=>chain.call(i,reverseRail);
  const cable=world.channel.cableFerry;
  cable.exchange=(...args)=>chain.cable(...args);
  const sectors=[...stocks.map(s=>[s.root,18,1550]),...stations.map(s=>[s.root,98,1650]),...forts.map(f=>[f.root,86,1950])];
  const query=new URLSearchParams(location.search);
  let post=fortNames.findIndex((_,i)=>String(i+1)===query.get('post')),yard=query.get('depot')==='2'?1:0;
  if(post<0)post=0;
  let branch=Math.max(0,routes.findIndex(r=>r.key===query.get('train')));
  function camera(key,parent,aim,eye){
    if(views[key]){views[key][0]=parent;views[key][1]=aim;views[key][2]=eye}
    else views[key]=[parent,aim,eye];
  }
  let train=query.get('rapid')==='39'?1:0;
  const current=()=>north.trains[train];
  if(query.get('view')==='signalbox'&&query.get('duty')==='1')north.action(current(),'shift');
  function cameras(){
    const stock=stocks[train];
    camera('signalbox',cabin,[0,1.52,0],[0,2.01,-2.27]);
    camera('boxwindow',cabin,[11,-2.75,11],[.02,1.86,2.06]);
    camera('crossing',stations[2].root,[0,0,-4.8],[35,19,-4.65]);
    const f=forts[post],y=yards[yard],r=routes[branch];
    camera('railnet',stock.root,[0,-2,0],[44,23,56]);
    camera('express',stock.root,[0,1.66,0],[14,6,20]);
    camera('expresscut',stock.root,[0,1.71,0],[1,6.17,15.77]);
    camera('expresscab',stock.root,[16,-.25,.63],[8.35,2.88,.49]);
    camera('salon',stock.root,[5.8,2.14,0],[-5.48,2.77,.06]);
    camera('platform',express.here.root,[2,1.91,0],[12.7,2.11,-3.6]);
    camera('localtrain',r.vehicle,r.prop?[0,1.7,0]:[-5,1.7,0],r.prop?[14,6,14]:[15,8,24]);
    camera('localcab',r.vehicle,[3,1.74,.49],[-3.66,3.78,1.29]);
    camera('localcut',r.vehicle,[0,1.61,0],[1.6,5.63,r.prop?11.2:10.4]);
    camera('shunt',y.loco,[2,1.76,0],[8,5,11]);
    camera('points',y.root,[41,0,2],[36,42,38]);
    camera('coupler',y.hook,[0,.82,0],[.4,1.46,3.44]);
    camera('moysecab',y.loco,[6,-.15,.53],[-.77,3.32,.4]);
    camera('moysecut',y.loco,[0,1.73,0],[2.81,4.32,6.51]);
    const height=[-1.6,3,-5,-1.5,6,-3][post];
    camera('fort',f.root,[0,height,0],[[25,16,39],[30,18,47],[41,14,61],[34,23,46],[43,31,64],[37,22,51]][post]);
    camera('fortcut',f.root,[0,.89,0],[1.3,5.45,14.65]);
    camera('fortdesk',f.root,[0,-.55,7],[0,1.94,.64]);
    camera('fortlamp',f.post,[0,1,7],[0,2.66,-1.34]);
  }
  cameras();
  const picardy=world.channel.traffic.train;
  const press=world.channel.traffic.life.press,marks=cargoMarks(routes,picardy,chain);
  const byTrain=id=>local.includes(id)?routes[branch].d:rapid.includes(id)?current():shunt.includes(id)?yards[yard].r:null;
  function command(id,key){
    if(key==='rapid-0'||key==='rapid-1'){train=Number(key.slice(-1));cameras();return 'express'}
    if(key==='pick0'||key==='pick1'){
      train=key==='pick1'?1:0;notice='';cameras();return;
    }
    if(id==='signalbox'){
      const d=current();
      notice='';
      if(key==='ride')return 'expresscab';
      if(['board','plan','log'].includes(key)){page=key;return}
      if(['wait','brake','coast','power'].includes(key))return;
      if(!['shift','wire','later','earlier','hold'].includes(key)&&!d.manual)north.action(d,'shift');
      notice=north.action(d,key);expiry=north.now+3;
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
    if(id==='signalbox'){
      const {key,label,note}=status(north,selected),manual=selected.manual;
      const commands=page==='plan'?b('earlier','−5 мин')+b('later','+5 мин'):page==='log'?
        b('wire',north.block(selected).cut?'Соединить':'Разомкнуть')+b('call','Вызов')+b('accept','Согласие')+b('cancel','Отбой'):
        b(key,label)+b('road','Путь '+trackName(selected.nextLane))+b('hold',selected.hold?'Отпустить':'Задержать')+b('cancel','Отмена');
      const info=selected.at?selected.here.name+' · '+printTime(north.due(selected)):selected.target.name;
      return ['Этрета · пост № 3 · поезд '+selected.number,notice||note,
        (manual?'Ручная вахта':'Автовахта')+' · '+info+' · жезл '+north.block(selected).code,
        b('shift',manual?'Сдать пост':'Принять пост')+switchTrain+commands+b('board','Линия')+b('plan','График')+b('log','Телеграф')+
        view('boxwindow','К окну')+view('crossing','Разъезд')+view('expresscab','В кабину')+menu];
    }
    if(id==='crossing'||id==='boxwindow')return ['Этрета · разъезд','№ 38 · '+express.status,'№ 39 · '+reverseRail.status+' · скрещений '+north.crossings,postView+view(id==='crossing'?'boxwindow':'crossing',id==='crossing'?'Из окна':'Разъезд')+switchTrain+view('express','К № '+selected.number)+menu];
    const network=postView+view('express','Экспресс')+switchTrain+view('crossing','Разъезд')+goYard(b,0)+goYard(b,1);
    if(id==='railnet')return ['Северная дорога',stations.map(s=>s.name).join(' → '),
      (stations.at(-1).x-stations[0].x).toFixed(0)+' м · '+(express.total+reverseRail.total)+' пассажиров доставлено · почта '+chain.bags,
      network+view('rail','Дьеп — Булонь')+routes.map((r,i)=>b('train-'+i,r.label)).join('')+view('decauville','Узкоколейка')+view('fort','Форты')];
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
        (d.branch?'II · почта':'I · склад')+' · '+(d.locked?'стрелка занята':'стрелка свободна')+' · вагонов '+d.count+' · почта на складе '+depots[yard].outbox+' / к отправке '+depots[yard].mail,
        b('auto',d.auto?'Взять манёвры':'Автоманёвры')+b('power','↑ Вперёд')+b('brake','↓ Тормоз')+b('reverse','Назад')+b('points',d.branch?'На I':'На II')+
        b('join','Сцепить')+b('split','Отцепить крайний')+b('splitAll','Отцепить все')+b('hold',d.stop?'Открыть сигнал':'Закрыть сигнал')+
        view('points','Стрелка')+view('coupler','Сцепка')+view('moysecab','Кабина')+view('moysecut','Разрез')+view('shunt','Снаружи')+menu];
    }
    const isRapid=rapid.includes(id),link=forts.findIndex(f=>f.station===d.here);
    const signal=d.noPower?' · сеть отключена':d.here.closed?' · закрыто фортом':d.hold?' · красный':'';
    return [isRapid?'Островной экспресс № '+d.number:routes[branch].label,d.status,
      'Тормозной путь '+Math.ceil(d.stopping)+' м'+(d.passenger?' · в салоне '+d.riders+' · вышли '+d.total:'')+
      (isRapid?' · почта '+((d.guard.papers||0)+(d.guard.letters||0))+' · '+(d.at?'отпр. '+printTime(north.due(d)):'жезл '+north.block(d).code):' · '+cargo(routes[branch].hold))+signal,
      b('auto',d.auto?'Взять управление':'Сдать смену')+b('power','↑ Тяга')+b('coast','X Выбег')+b('brake','↓ Тормоз')+
      (d.passenger?b('doors',d.open?'Закрыть двери':'Открыть двери'):'')+b('hold',d.hold?'Открыть сигнал':'Закрыть сигнал')+
      view(isRapid?'expresscab':'localcab','Кабина')+view(isRapid?'expresscut':'localcut','Разрез')+view(isRapid?'express':'localtrain','Снаружи')+
      (isRapid?postView+switchTrain+view('salon','Салон')+view('platform','Перрон'):'')+menu+
      (link<0?'':b('fort-'+link,'К форту'))+(depots.includes(d.here)?goYard(b,depots.indexOf(d.here)):'')];
  }
  return {sectors,command,display,tap:e=>desk?.tap(e),update(dt,id,eye){
    const dark=life.grid?.power('rail')===false;
    const alerts=life.districts?.rows;
    for(const d of north.trains){
      d.alarm=!!alerts?.[2].danger;d.damaged=express.damaged;
      d.noPower=dark;d.frozen=!!life.grid?.byId?.rail?.heat?.cold;
      if(dt)d.grade=(path.at(d.x+6)[1]-path.at(d.x-6)[1])/12;
    }
    for(const {d} of routes)d.noPower=dark;
    for(const {r} of yards){
      if(r.noPower&&!dark)r.notice='';
      r.noPower=dark;
    }
    for(const f of forts)f.dark=life.grid?.power(['rail','rail','dover','mine','boulogne','rig'][f.i])===false;
    for(let left=dt;left>0;left-=.05){
      const h=Math.min(.05,left);
      north.step(h);
      for(const {d} of routes)d.step(h);
      for(const {r} of yards)r.step(h);
    }
    const t=world.simTime,h=dt||1;
    const sign=press.drive?.sign??((press.trainTime(t)+picardy.phase)%(2*press.half)<press.half?1:-1);
    picardy.signals.forEach((show,i)=>show(!dark&&!press.stopped&&!press.cut&&!press.drive?.hold&&sign===(i?-1:1),h));
    for(const [i,r] of routes.entries()){
      r.move(t,h);
      section(r,i===branch&&(id==='localcab'||id==='localcut'),views.localcab);
    }
    marks.update();line(north,t,h);
    for(const [i,d] of north.trains.entries()){
      const stock=stocks[i],selected=train===i&&rapid.includes(id);
      placeTrain(stock.root,path,d.x,12,d);
      stock.update(d,t,selected?id:'',selected||B.Vector3.DistanceSquared(eye,stock.root.position)<145**2);
    }
    if(notice&&north.now>=expiry)notice='';
    if(id==='signalbox'){
      desk??=instruments(cabin,audio);
      desk.draw(north,current(),page,notice);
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
    desk?.dispose();marks.dispose();delete cable.exchange;delete life.logistics;
    shore.root.dispose();west.root.dispose();root.dispose();
  }};
}
