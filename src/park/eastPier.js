import {eastRecords,eastNames} from '../content/eastRecords.js';
import {EastLine} from './eastLine.js';
import {node} from './eastKit.js';
import {eastWorks} from './eastWorks.js';
import {eastPower} from './eastPower.js';
import {mailStation,mirrors,seaBase} from './eastAir.js';

const modes={outer:'Снаружи',cut:'Разрез',first:'От первого лица',shop:'В цех',ground:'У стоек',pilot:'В кабину',hold:'Машинный зал'};
function command(id,s){
  if(id==='denge')return s.listen?'Снять наушники':'Слушать';
  if(id==='aerostat')return s.ascending?'Спуск':'Подъём';
  if(id==='terminal')return '';
  const choice={westfalen:['Задержать старт','Дать старт'],pickup:['Убрать крюк','Опустить крюк'],
    turbine:['Тормоз','Отпустить тормоз'],gas:['Закрыть газ','Открыть газ']}[id]||['Стоп','Пуск'];
  return choice[+s.stopped.has(id)];
}
function report(id,s){
  const off=s.stopped.has(id),v=s.wal;
  switch(id){
    case 'westfalen':return (v<4?'Подъём с борта':v<8?'Поворот стрелы':v<10?'Спуск на тележку':v<=13?(off?'Замок закрыт':'Подготовка'):v<15?'Старт':v<34?'На маршруте':'Возврат')+' · пусков '+s.launched+' · почта '+s.loaded;
    case 'denge':return 'Пеленг '+s.bearing+'° · '+(s.listen?'сигнал '+Math.round(s.signal*100)+' %':'найдите мотор в наушниках');
    case 'nieder':return (off?'Стоп':s.waiting?'Ждём прокат с «Репера»':s.lift===16?'Ждём кран':s.lift<16?'Подъём':s.lift>=32?'Загрузка':'Спуск')+' · '+s.height.toFixed(1)+' / 36 м';
    case 'cable':return off?'Тормоз включён':s.hook?'Перенос шасси':s.crane?'Возврат к клети':'Ждём баржу';
    case 'lingotto':return (off?'Стоп':s.test?'На треке':s.batches?'Ждём энергию':'Ждём шасси')+' · на складе '+s.batches+' · испытано '+s.cars;
    case 'pickup':case 'terminal':return (s.picked?'Мешок на борту':!s.bag?'Ждём акт завода':s.stopped.has('pickup')?'Крюк убран':'До подхвата '+Math.ceil((34-s.post)%28)+' с')+' · снято '+s.letters;
    case 'gas':return (off?'Вентиль закрыт':'Резерв завода')+' · газ '+s.gas+' / 6 · батарея '+s.battery.toFixed(1);
    case 'aerostat':return 'Трос '+Math.round(s.alt)+' / 160 м · '+(s.alt===160?'предел подъёма':s.alt===0?'на площадке':s.ascending?'подъём':'спуск');
    case 'turbine':return 'Ветер '+s.wind.toFixed(1)+' м/с · '+Math.round(s.rpm)+' об/мин · батарея '+s.battery.toFixed(1);
  }
}
export function eastPier(world,audio){
  const {yard,traffic:{life}}=world.channel,root=node(yard.root,'Восточный мол',211,0,9);
  root.metadata={independentVisibility:true};
  const rows={},s=life.east=new EastLine();
  s.supply=life.logistics;
  const updates=[...eastWorks(root,rows),eastPower(root,rows),mailStation(root,rows),mirrors(root,rows),seaBase(root,rows)];
  const views=Object.fromEntries(Object.entries(rows).map(([k,row])=>[k,row.views.outer]));
  const instruments=root.getDescendants(false,n=>n.metadata?.independentVisibility).map(dial=>[dial,1,18]);
  const wind={},notify=message=>life.event(message);
  let current='',mode='outer',osc,gain;
  function listen(){
    if(!s.listen||!audio?.ctx||osc)return;
    const c=audio.ctx;
    osc=c.createOscillator();osc.type='sawtooth';
    const filter=c.createBiquadFilter();filter.frequency.value=270;
    gain=c.createGain();gain.gain.value=0;
    osc.connect(filter).connect(gain).connect(audio.masterGain);osc.start();
  }
  function stop(){
    if(osc){osc.stop();osc.disconnect();gain.disconnect();osc=gain=null}
    s.listen=false;
  }
  function set(key,next='outer'){
    if(current){
      rows[current].cover.setEnabled(true);
      views[current]=rows[current].views.outer;
      if(key!==current)stop();
    }
    current=rows[key]?key:'';
    mode=next;
    if(current){
      const row=rows[key];
      views[key]=row.views[next];
      row.cover.setEnabled(next!=='cut'&&!(key==='turbine'&&next==='first'));
    }
  }
  const shortcuts=Object.entries(eastNames).map(([key,title])=>'<button data-view="'+key+'">'+title+'</button>').join('');
  return {root,views,set,shortcuts,instruments,
    get inside(){return !!current&&!['outer','cut','ground'].includes(mode)},
    controls(){
      const cmd=command(current,s),source=eastRecords[current];
      return Object.keys(rows[current].views).map(k=>'<button data-east="'+k+'" aria-pressed="'+(k===mode)+'">'+modes[k]+'</button>').join('')+
        (cmd?'<button data-east="run">'+cmd+'</button>':'')+
        (current==='denge'?'<input aria-label="Пеленг микрофона" type="range" min="-90" max="90" value="'+s.bearing+'" data-az>':'')+
        '<a href="'+source[4]+'" target="_blank" rel="noopener">'+source[2]+' ↗</a>'+
        shortcuts+'<button data-view="industry">Все здания</button>';
    },
    tune(value){s.bearing=value},
    action(key,button){
      if(key!=='run'){set(current,key);return}
      s.toggle(current);
      if(current==='denge'){
        if(s.listen){audio?.init();listen()}else stop();
      }
      button.textContent=command(current,s);
    },
    describe(){return [eastRecords[current][1],report(current,s),eastRecords[current][6]]},
    frame(dt,free){
      const at=rows.turbine.root.computeWorldMatrix(true).getTranslation();
      world.air.sample(at,world.simTime,wind);
      s.update(dt,wind.speed,notify);
      for(const draw of updates)draw(s);
      if(osc){
        const t=audio.ctx.currentTime;
        gain.gain.setTargetAtTime(free||!dt?0:s.signal*.32,t,.05);
        osc.frequency.setTargetAtTime(82+Math.sin(s.phase)*6,t,.08);
      }
    },
    dispose(){stop();root.dispose(false,true)}
  };
}
