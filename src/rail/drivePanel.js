import {printTime,phaseName} from './block.js';

// Driver and signalman are different jobs. Only the conductor's door
// commands are assisted. NorthLine still owns the staff, timetable and signal.
export class CabShift {
  constructor(north,d){
    this.line=north;this.d=d;this.pending=false;
    if(d.auto)d.command('auto');
    this.step();
  }
  handle(action){
    const d=this.d;
    this.pending=d.at&&action==='power';
    if(!this.pending)d.command(action);
    this.step();
  }
  step(){
    const d=this.d;
    if(!d.at){this.pending=false;return}
    if(d.open===d.boarded)d.command('doors');
    if(this.pending&&d.boarded&&!d.open&&!d.doors&&d.authority&&!d.blocked){
      d.command('power');this.pending=false;
    }
  }
  get hint(){
    const d=this.d,n=this.line;
    if(n.block(d).closure)return n.block(d).closure.name;
    if(d.pathFault)return d.pathFault+' · служба устойчивости';
    if(!d.at){
      if(d.ferry?.train===d&&d.ferry.protect(d)<.5)return d.status;
      if(d.tank?.blocked)return 'Нет тяги · откройте «Все команды» для экипировки';
      if(d.speed<.15)return 'Поезд остановлен. Нажмите «Тяга»';
      if(d.remaining<d.stopping+Math.max(28,d.speed*2))return 'Подход к платформе · тормозите';
      return d.mode==='brake'?'Торможение · «Тяга» для разгона':d.mode==='coast'?'Выбег · поезд катится по инерции':'Тяга включена · «Выбег» снимает тягу';
    }
    const reason=n.reason(d)||n.unavailable(d);
    if(reason&&reason!=='Посадка'&&!reason.startsWith('По графику')){
      return reason+(d.hold||d.manual||d.here.closed?' · откройте «Все команды»':' · ждём разрешения');
    }
    if(!this.pending)return 'Нажмите «Отправиться» · бригада закроет двери';
    if(!d.boarded)return 'Идёт посадка · отправимся по сигналу';
    if(d.doors||d.open)return 'Закрываем двери · отправимся по сигналу';
    if(d.manual&&!d.authority)return 'Ручной пост · «Все команды» → «Диспетчерская»';
    if(n.now<n.due(d))return 'По расписанию в '+printTime(n.due(d))+' · осталось '+Math.ceil(n.due(d)-n.now)+' с';
    return (phaseName[d.phase]||'Ждём разрешения')+' · ждём открытия семафора';
  }
}

export function driverPanel(host,network,{select,speed,horn,exit,plans}){
  const panel=document.createElement('div');
  panel.className='train-driver';panel.hidden=true;
  panel.innerHTML=`
    <div class="cab-top">
      <button data-drive="exit">‹ Меню</button>
      <strong></strong>
      <button data-drive="plans">Схемы</button>
      <button data-drive="camera">Снаружи</button>
      <button data-drive="pause">Пауза</button>
    </div>
    <div class="cab-console">
      <div class="cab-readout">
        <div class="cab-speed"><b>0</b> км/ч</div>
        <div class="cab-info"><strong></strong><span role="status"></span></div>
      </div>
      <div class="cab-handles">
        <button data-drive="power"><kbd>↑</kbd><span>Отправиться</span></button>
        <button data-drive="coast"><kbd>X</kbd>Выбег</button>
        <button data-drive="brake"><kbd>↓</kbd>Тормоз</button>
        <button data-drive="horn"><kbd>V</kbd>Гудок</button>
      </div>
      <div class="cab-links">
        <button data-drive="detail">Все команды</button>
        <button data-drive="world">Сдать смену</button>
      </div>
    </div>`;
  host.append(panel);
  const el=s=>panel.querySelector(s),btn=k=>el('[data-drive="'+k+'"]');
  const label=(e,v)=>{if(e.textContent!==v)e.textContent=v};
  let shift=null,outer=false,paused=false;
  function show(){
    const {d,hint}=shift;
    label(el('.cab-top strong'),'Экспресс № '+d.number);
    label(el('.cab-speed b'),String(Math.round(d.speed*3.6)));
    label(el('.cab-info strong'),d.here.name+' → '+d.target.name+' · '+Math.ceil(d.remaining)+' м');
    label(el('.cab-info span'),paused?'Пауза · нажмите «Продолжить»':hint);
    label(btn('power').querySelector('span'),d.at?shift.pending?'Ждём сигнал':'Отправиться':'Тяга');
    label(btn('camera'),outer?'В кабину':'Снаружи');
    label(btn('pause'),paused?'Продолжить':'Пауза');
    for(const k of ['power','coast','brake']){
      const on=String(shift.pending?k==='power':d.mode===k&&(!d.at||k!=='coast'));
      if(btn(k).getAttribute('aria-pressed')!==on)btn(k).setAttribute('aria-pressed',on);
    }
  }
  function leave(relief){
    if(relief&&!shift.d.auto)shift.d.command('auto');
    shift=null;panel.hidden=true;host.classList.remove('driving-train');
  }
  function act(k){
    if(k==='plans'){plans();return}
    if(k==='exit'){leave(true);exit();return}
    if(k==='world'||k==='detail'){
      leave(k==='world');select(k==='world'?'railnet':'expresscab');return;
    }
    if(k==='camera'){
      outer=!outer;select(outer?'express':'expresscab');
    }else if(k==='pause'){paused=!paused;speed(paused?0:1)}
    else if(k==='horn')horn();
    else{
      if(paused){paused=false;speed(1)}
      shift.handle(k);
    }
    show();
  }
  return {
    get active(){return !!shift},
    enter(){
      outer=paused=false;speed(1);
      shift=new CabShift(network.north,network.current());
      host.classList.add('driving-train');panel.hidden=false;
      show();btn('power').focus({preventScroll:true});
    },
    release(){leave(true)},act,step(){shift?.step()},read(){if(shift)show()},
    key(e){
      const k={ArrowUp:'power',ArrowDown:'brake',KeyX:'coast',KeyV:'horn',Space:'pause',Escape:'world'}[e.code];
      e.stopImmediatePropagation();
      if(k){e.preventDefault();if(!e.repeat)act(k)}
    }
  };
}
