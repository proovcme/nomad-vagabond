import {PowerGrid,designs} from '../power.js';
import {substations} from './plants.js';
const button=(k,label,on=false,off=false)=>'<button data-grid="'+k+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+label+'</button>';
const view=(id,title)=>'<button data-view="'+id+'">'+title+' ↗</button>';
function diagram(grid,current){
  const n=grid.byId[current];
  const legend=grid.lines.map(l=>{
    const {x,y}=l.a,{x:X,y:Y}=l.b;
    const dx=X-x,dy=Y-y,u=l.flow<0?-1:1;
    const tone=l.broken?'broken':l.open?'open':l.flow?'live':'';
    return '<g class="'+tone+'"><path d="M'+x+' '+y+' L'+X+' '+Y+'"/>'+
      (l.flow&&!l.broken?'<path class="current" d="'+(u===1?'M'+x+' '+y+' L'+X+' '+Y:'M'+X+' '+Y+' L'+x+' '+y)+'"/>':'')+
      '<g transform="translate('+(x+dx/2)+' '+(y+dy/2)+')"><rect x="-32" y="-13" width="64" height="26" rx="13"/><text y="5">'+
      (l.broken?'× '+l.broken:l.open?'—':(l.flow?(dy===0?u>0?'→':'←':u>0?'↓':'↑'):'·')+' '+Math.abs(l.flow))+'</text></g></g>';
  }).join('');
  const totals=k=>grid.nodes.reduce((v,p)=>v+p[k],0);
  return '<div class="watt-head"><b>Объединённая сеть</b> <span>Выработка '+totals('output')+' кВт　 Запрос '+totals('demand')+' кВт　 Без тока '+grid.nodes.filter(n=>!n.online).length+'</span></div>'+
    '<div class="watt-layout"><div><div class="bus"><svg viewBox="0 0 772 384" aria-hidden="true">'+legend+'</svg>'+
    grid.nodes.map(q=>'<button class="bus-node '+(q.online?'':'broken')+'" style="left:'+100*q.x/772+'%;top:'+100*q.y/384+'%" data-grid="pick-'+q.id+'" aria-pressed="'+(q===n)+'">'+
      '<b>'+(q.priority?'◆ ':'')+q.name+'</b><span>'+(!q.online?'БЕЗ ТОКА':q.output+' / '+q.demand+' кВт')+'</span><i style="width:'+Math.round(q.battery/q.limit*100)+'%"></i></button>').join('')+
    '</div><p>Выработка / запрос в кВт. Полоска показывает резерв. Выберите район и переключите его линии.</p>'+
    '<div class="switches">'+button('auto','Автозапуск',grid.auto)+button('start',grid.diesel?'Дизель · '+grid.diesel+' с':'Дизель −1 бочка',!!grid.diesel,!!grid.diesel)+
    button('reset','Штатная схема')+button('drill',grid.blackout?'Устойчивость '+grid.stable+' / 20 с':'Авария · лёд',!!grid.blackout,!!grid.blackout)+'</div></div>'+
    '<div class="bus-info"><h3>'+n.name+'</h3><p>'+n.work+'</p><p>Ветер '+n.wind.toFixed(1)+' м/с · резерв '+Math.round(n.battery/n.limit*100)+' % · '+(n.charge>0?'+':'')+n.charge+' кВт</p>'+
    '<div class="switches">'+button('priority-'+n.id,'Приоритет',n.priority)+button('isolate-'+n.id,n.off?'Дать ток':'Снять нагрузку',n.off)+'</div>'+
    '<h4>Линии · ток / предел</h4>'+n.links.map(l=>{
      const dest=l.a===n?l.b:l.a;
      return '<div class="line-switch"><span>№ '+(l.i+1)+'　'+dest.name+'</span>'+
        (l.broken?button('mend-'+l.i,(grid.repair===l?'В работе':'Бригада −1')+' · '+l.broken,grid.repair===l,!!grid.repair):
        button('line-'+l.i,(l.open?'Замкнуть':Math.abs(l.flow)+' / '+l.capacity+'　Разомкнуть'),l.open))+'</div>';
    }).join('')+'<p>Дувр · комплектов '+grid.life.ledger.kits+'　 Булонь · бочек '+grid.life.sites.boulogne.fuel+'</p>'+
    '<div class="switches">'+view('power','Стройка')+view(n.view,'К месту')+view('meridian','411 кГц')+'</div></div></div>'+
    '<div class="grid-news">'+grid.notice+'</div>';
}
export function switchboard(world,life,views,host,audio){
  const B=BABYLON,V=B.Vector3,at=(root,x,z)=>V.TransformCoordinates(new V(x,0,z),root.computeWorldMatrix(true));
  const {rig,dredger}=world.channel.industry,[a,b]=world.airLine.quays;
  const points={dover:at(a.root,-11,-13),boulogne:at(b.root,-12,14),mine:at(dredger.group,4,0),
    rig:at(rig.group,2,2),yard:at(world.channel.yard.root,-78,-8),rail:at(life.logistics.stations[2].root,-10,-6)};
  const grid=life.grid=new PowerGrid(life,(id,t)=>world.air.sample(points[id],life.origin+t));
  const sites=substations(world,grid,points,views,audio);
  let current='yard',selectedSlot='mast',prev='',last=-1;
  const box=host.querySelector('.switchboard'),book=host.querySelector('#obsLedger');
  function open(on){
    const button=host.querySelector('#obsPower');
    button.setAttribute('aria-pressed',String(on));
    button.textContent=on?'Закрыть':'Сеть';
    book.classList.toggle('show-board',on);box.hidden=!on;
    if(on){book.scrollTop=0;box.innerHTML=diagram(grid,current)}
  }
  function command(k){
    if(k.startsWith('pick-')){current=k.slice(5);sites.pointTo(current)}
    else if(k.startsWith('plan-'))selectedSlot=k.slice(5);
    else if(k==='storm'){
      world.air.bringFront(points[current],world.simTime);world.weather.strokeOrigin=world.simTime;
    }else grid.command(k);
    if(!box.hidden)box.innerHTML=diagram(grid,current);
    prev='';
  }
  function panel(id,watch){
    const n=grid.byId[current],j=n.job,s=life.renewal.store,type=selectedSlot,d=designs[type];
    const over=n.induction,armed=n.armed,sec=j&&designs[j.type].time;
    const stage=j&&(j.remove?(j.age<sec?'Разборка':'Возврат'):j.age<j.transit?'Доставка':(['Опора','Каркас','Монтаж'][Math.floor((j.age-j.transit)*3/sec)]||'Приёмка'));
    const title=n.name+' · '+(n.online?'под током':'без тока');
    const status=j?(j.paused?'Пауза':j.wait?'Шквал · ждём окна':stage)+' · '+designs[j.type].name+' · ещё '+(j.transit+sec-j.age)+' с':
      type==='mast'&&n.plant.mast?(n.lock?'Защита · '+n.lock+' с':n.store?'В сеть до 48 кВт · остаток '+Math.ceil(n.store/48)+' с':armed?
      'Заряд '+over+' % · разрядите при 50–100 %':n.storm>.56?'Фронт над мачтой · замкните контур':'Ждите грозы или подведите фронт'):
      n.plant[type]?d.name+' · '+d.info:d.name+' · нужно '+d.steel+' проката и '+d.parts+' узел · '+(d.time+n.trip)+' с';
    const note='На молу · прокат '+s.steel+' / узлы '+s.parts+'　 Ветер '+n.wind.toFixed(1)+' м/с · '+n.output+' кВт · запас '+Math.round(n.battery/n.limit*100)+' %';
    const controls=button('board','Сеть')+
      Object.keys(designs).map(k=>button('plan-'+k,designs[k].name+(n.plant[k]?' ✓':''),type===k)).join('')+
      (j?button('pause-'+n.id,j.paused?'Продолжить':'Стоп')+view('worksFlight','Буксир'):
      !n.plant[type]?button(type+'-'+n.id,'Строить',true,s.steel<d.steel||s.parts<d.parts):
      (type==='mast'?button('storm','Гроза')+button('arm-'+n.id,armed?'Снять':'Поднять',armed,!!(n.lock||n.store))+button('release-'+n.id,'Разряд',over>=50,over<50):'')+
      button('remove-'+n.id+'-'+type,'Разобрать',false,type==='mast'&&!!(armed||n.lock||n.store)))+
      view('currents','Токи')+view('power','Снаружи')+view('plantCut','Разрез')+view('controlRoom','За щит');
    if(prev!==controls||!watch.querySelector('[data-grid]')){watch.innerHTML=controls;prev=controls}
    return [title,status,note];
  }
  return {grid,open,command,panel,has:id=>sites.keys.includes(id),
    update(dt,id){
      if(!box.hidden&&last!==life.now&&!box.matches(':active')){last=life.now;box.innerHTML=diagram(grid,current)}
      sites.update(dt,world.simTime-life.origin,id,current);
    },dispose(){sites.dispose();delete life.grid}};
}
