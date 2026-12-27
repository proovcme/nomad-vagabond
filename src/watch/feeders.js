import {printTime} from '../rail/block.js';
import {connections} from './streets.js';
import {dispatchRoom,inspection} from './dispatchRoom.js';

export const feederViews=['quarter','lowStation','serviceBox','powerDesk'];
export function feeders(world,grid,sites,views,host){
  const owned=[],net=grid.local;
  const desk=dispatchRoom(sites.rows.yard.base,owned,views),detail=inspection(sites.root,owned);
  const map=connections(world,grid,views,owned);
  let b,h,prev='',screen='',last,revision=-1;
  function pick(block,house=block.homes[0]){
    if(b)b.shell.setEnabled(true);
    b=block;h=house;
    const [x,y,z]=b.center,d=b.span;
    views.quarter=b.serial<=2?[b.root,[0,8,z-2],[-29,11,z+19]]:[b.root,[x,y,z-2],[x-d*.21,y+d*.21,z+d*.68]];
    views.lowStation=[b.pole,[0,3.8,.22],[3.3,5.3,6.6]];
    views.serviceBox=[h.root,[h.drop,1.48,.33],[h.drop+.23,1.69,1.4]];
    detail.cut.parent=b.pole;detail.door.parent=h.root;detail.door.position.set(h.drop,1.47,.36);
    prev='';
  }
  function command(k){
    if(k==='local-alarm'&&net.log[0])pick(net.log[0].b,net.log[0].home);
    if(k.startsWith('local-trip-')||k.startsWith('local-house-')){
      net.command(k.startsWith('local-house-')?h:b,k.split('-')[2]);
      grid.office?.tick(false,true);
    }
    prev='';
  }
  const jump=(id,text)=>'<button data-view="'+id+'">'+text+'</button>';
  const op=(key,text)=>'<button data-grid="local-'+key+'">'+text+'</button>';
  const option=(q,title)=>'<option value="'+q.serial+'" '+(q===b?'selected':'')+'>'+title+'</option>';
  function panel(id,watch){
    const individual=id==='serviceBox',q=individual?h:b,key=individual?'house-':'trip-';
    const sig=[id,b.serial,h.id,q.blown,q.closed,q.fault,net.blocks.length,net.log.length,grid.nightTest].join();
    if(prev!==sig||!watch.querySelector('[data-feeder]')){
      const blocks=grid.nodes.map(n=>'<optgroup label="'+n.name+'">'+n.blocks.map(q=>option(q,q.serial+' · '+q.title)).join('')+'</optgroup>').join('');
      const inputs='<select data-input aria-label="Ввод">'+b.homes.map((q,i)=>'<option value="'+i+'" '+(q===h?'selected':'')+'>'+q.title+'</option>').join('')+'</select>';
      watch.innerHTML='<select data-feeder aria-label="Подстанция">'+blocks+'</select>'+
        ((individual||id==='powerDesk')&&b.homes.length>1?inputs:'')+op(key+'switch',q.closed?'Разомкнуть':'Включить')+
        (q.blown||q.fault?op(key+'repair','Ремонт и замена'):op(key+'fault',individual?'КЗ в доме':'Авария ТП'))+
        (h.id.startsWith('pump/')?jump('waterworks','Водокачка'):'')+jump('quarter','Квартал')+jump('serviceBox','Щиток')+jump('lowStation','ТП в разрезе')+jump('powerDesk','Диспетчерская')+
        (net.log.length?op('alarm','К вызову'):'')+'<button data-grid="board">Сеть</button>';
      prev=sig;
    }
    const status=q.blown||q.fault?(q.blown?'Перегорела вставка':'Повреждена изоляция')+(q.closed?' · разомкните':' · нужна замена'):!q.closed?'Рубильник открыт':!q.volts?'Без питания':'Под током';
    const readings=q.volts.toFixed(0)+' В · '+q.amps.toFixed(1)+' А · '+q.kw.toFixed(2)+' кВт';
    const dark=b.homes.filter(r=>!r.volts).length;
    if(id==='powerDesk'){
      const copy=grid.office?.plates.get(b.n.id),report=copy?.value.blocks.find(f=>f.serial===b.serial);
      return ['Энергодиспетчер · Порт-Авал',
        report?b.n.name+' · '+(grid.office.route(2,b.n.id).fault||'Донесение')+' · '+printTime(copy.time)+' · '+(report.volts?'Под током':'Без питания')+' · '+Math.round(report.volts)+' В · '+report.amps.toFixed(1)+' А':'Ожидание вызова',
        grid.office?.notices[0]?.msg||'Схемы → Журнал · запросить сводку или передать приказ'];
    }
    return [individual?h.title:'ТП '+b.serial+' · '+b.title,
      status+' · '+readings,
      individual?(h.industrial?'Три фазы':'Фаза '+['А','В','С'][h.phase])+' · '+h.limit+' А · '+h.energy.toFixed(2)+' кВт·ч · '+b.title:
      b.n.name+' · 6,3 / 0,38 кВ · без тока '+dark+' из '+b.homes.length+' · '+b.limit+' А'];
  }
  const change=({target})=>{
    if(target.hasAttribute('data-feeder'))pick(net.blocks[Number(target.value)-1]);
    if(target.hasAttribute('data-input'))pick(b,b.homes[Number(target.value)]);
  };
  host.addEventListener('change',change);
  function refresh(){
    grid.solve(grid.life.now,false);revision=-1;
  }
  return {
    install(args){map.install({...args,sites});pick(net.blocks[0]);refresh()},
    port(city,rows){map.port(city,rows);refresh()},
    command,panel,
    address(id){const home=net.address(id);if(home)pick(home.b,home)},
    get district(){return b.n.id},
    tap(e){
      const hit=desk.tap(e,grid,b);
      if(hit)pick(...hit);
    },
    update(id){
      if(!b)return;
      if(last!==b||screen!==id){
        b.shell.setEnabled(id!=='lowStation');detail.cut.setEnabled(id==='lowStation');detail.door.setEnabled(id==='serviceBox');
        desk.lamp.setEnabled(id==='powerDesk');
        detail.focus(id,b);
        last=b;screen=id;
      }
      if(id==='serviceBox')detail.update(h);
      if(id==='powerDesk')desk.draw(grid,b,h);
      if(revision===grid.version)return;
      revision=grid.version;
      for(const block of net.blocks){
        block.lights.setEnabled(block.volts>0&&block.n.lit.street>0);
        for(const home of block.homes)home.windows.setEnabled(home.lit>0);
      }
    },
    dispose(){
      host.removeEventListener('change',change);
      detail.cut.dispose();detail.door.dispose();map.dispose();owned.forEach(x=>x.dispose());
    }
  };
}
