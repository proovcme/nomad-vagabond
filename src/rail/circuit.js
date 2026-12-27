import {circuitFault} from './telephoneLine.js';
export {circuitFault};
// The railway's two-wire circuit is separate from the traction supply.
// All delays are on the simulation clock, including replies outside the camera.
const alphabet={'.':'Е','-':'Т','.-':'А','-.':'Н','..':'И','...':'С','---':'О','.-.':'Р','-.-':'К','.--.':'П','-..':'Д','--':'М','.-..':'Л','--.':'Г','..-':'У','....':'Х','-...':'Б','.--':'В','-..-':'Ь','--..':'З','-.-.':'Ц','---.':'Ч','----':'Ш','--.-':'Щ','..-.':'Ф','..--':'Ю','.-.-':'Я','-.--':'Ы','..-..':'Э','.--.-':'Ъ','....-':'4','...--':'3','---..':'8','----.':'9'};
export function section(i){
  return {id:i,code:'ABCD'[i],owner:null,cut:false,relay:false,jam:false,isolated:false,
    charge:1,phone:null,telegraph:'',letter:'',last:'',test:false};
}
export function ring(n,d,code,voice=''){
  const b=n.block(d);
  if(circuitFault(b))return;
  n.sounds.push({code,voice,train:d.number,section:b.id});
  if(n.sounds.length>12)n.sounds.shift();
}
export function advanceCircuit(n,b,h){
  b.charge=Math.max(0,Math.min(1,b.charge+(n.trains[0].noPower?-h/90:h/30)));
  const p=b.phone;
  if(!p)return;
  if(circuitFault(b)||n.block(p.train)!==b||!p.train.at||p.train.phase==='arrived'){b.phone=null;return}
  if(p.due&&n.now>=p.due){
    p.due=0;p.connected=true;
    const voice=n.stops[p.to].name+' слушает';
    n.record(p.train,voice,p.to,p.from);ring(n,p.train,'1',voice);
  }
}
export function communications(n,d,k,at){
  const b=n.block(d),a=d.index,z=a+d.dir,p=b.phone;
  const fault=circuitFault(b);
  if(!d.at||d.phase==='arrived')return 'Сначала завершите рейс';
  if(k==='hook'){
    if(fault)return fault;
    if(p&&p.from!==at)return 'Линия занята';
    b.phone=p?null:{from:at,to:at===a?z:a,train:d,connected:false};
    return '';
  }
  if(fault)return fault;
  if(k==='crank'){
    if(!p||p.from!==at)return 'Снимите трубку';
    if(p.connected||p.due)return 'Вызов уже сделан';
    p.due=n.now+1;ring(n,d,'1');return '';
  }
  if(k==='speak'){
    if(!p?.connected||p.from!==a||at!==a)return 'Вызовите соседний пост со станции отправления';
    return n.action(d,'call');
  }
  if(k==='erase'){b.letter='';b.telegraph='';return ''}
  if(k==='dot'||k==='dash'){
    if(b.letter.length>=5)return 'Закончите букву';
    const mark=k==='dot'?'.':'-';
    b.letter+=mark;ring(n,d,mark);return '';
  }
  if(k==='letter'||k==='send'){
    if(b.letter){
      const letter=alphabet[b.letter];
      if(!letter)return 'Неизвестный знак';
      if(b.telegraph.length>=18)return 'Лента заполнена';
      b.telegraph+=letter;b.letter='';
    }
    if(k==='letter')return '';
    if(!b.telegraph)return 'Лента пуста';
    const to=at===a?z:a;
    b.last=b.telegraph;b.telegraph='';
    n.register?.sim?.report('signals','rail',n.stops[at].name,'На '+n.stops[to].name+' · '+b.last,'Телеграф',to,'wire-'+b.id);
    n.record(d,'Морзе · '+b.last,at,to);
    if(b.last==='СТОП'&&!d.hold)n.action(d,'hold');
    if(b.last==='ХОД'&&d.hold)n.action(d,'hold');
    n.record(d,'Принято · '+b.last,to,at);ring(n,d,'-.-');
    return '';
  }
  return 'Неизвестный ключ';
}

// Pilot working replaces both instruments for ONE journey. Neither end can
// change the mode while a token, a pilot order or a route is outstanding.
export function maintenance(n,d,k,at,b=n.block(d)){
  const a=d.index,z=a+d.dir;
  if(k==='wire'||k==='relay'||k==='jam'){
    const part=k==='wire'?'cut':k;
    if(b[part])return 'Сначала осмотрите линию';
    b[part]=true;b.test=false;
    if(b.cut){b.phone=null;b.letter=''}
    n.record(d,{wire:'Обрыв провода',relay:'Отказ электрозамка',jam:'Заклинило крыло'}[k],b.id,b.id+1);
    return '';
  }
  if(k==='inspect'){
    b.test=true;
    n.record(d,'Осмотр · '+(circuitFault(b)||'цепь цела')+(b.relay?' · замок':'')+(b.jam?' · крыло':''),b.id);
    return '';
  }
  if(k==='isolate'){
    if(!b.test)return 'Сначала осмотрите линию';
    if(b.isolated&&b.cut)return 'Сначала срастите провод';
    b.isolated=!b.isolated;b.phone=null;
    n.record(d,b.isolated?'Цепь отключена':'Цепь замкнута',b.id);return '';
  }
  if(k==='splice'||k==='reset'||k==='free'){
    if(!b.test)return 'Сначала осмотрите линию';
    if(k!=='free'&&!b.isolated)return 'Отключите цепь';
    if(k==='free'&&b.owner&&!b.owner.at)return 'Дождитесь прибытия';
    if(k==='splice')b.cut=false;
    if(k==='reset')b.relay=false;
    if(k==='free')b.jam=false;
    n.record(d,{splice:'Провод сращён',reset:'Замок заменён',free:'Крыло освобождено'}[k],b.id);return '';
  }
  if(k==='pilot'){
    if(b!==n.block(d)||!b.test||!b.isolated)return 'Осмотрите и отключите цепь';
    if(!d.at||d.phase!=='idle'||b.owner||n.occupied(d,d.nextLane))return 'Нужен свободный перегон и путь';
    if(at!==z)return 'Подпись принимающего поста';
    b.owner=d;d.section=b;d.pilot=true;
    n.lock(d);n.set(d,'accepted');n.record(d,'Проводник · подпись приёма',z,a);
    return '';
  }
  return 'Неизвестная операция';
}

// The dispatcher at Étretat patches through the sections between the room
// and the requested station. A local extension needs no outside line.
export function patch(n,d,to){
  if(n.extension?.to===to){n.extension=null;return ''}
  n.extension={to,d,due:n.now+1,reply:'Вызов · '+n.stops[to].name};
  ring(n,d,'1');
  return '';
}
export function exchange(n){
  const e=n.extension;
  if(!e)return;
  for(let i=Math.min(2,e.to);i<Math.max(2,e.to);i++){
    const b=n.sections[i];
    if(circuitFault(b)||b.phone){
      e.reply=b.code+' · '+(circuitFault(b)||'Линия занята');e.due=0;return;
    }
  }
  if(!e.due||n.now<e.due)return;
  const s=n.stops[e.to],trains=n.trains.filter(t=>t.here===s&&t.at);
  const words=s.closed?'Запрет форта':trains.length?'У платформы № '+trains.map(t=>t.number).join(' и '):'Платформа свободна';
  e.due=0;e.reply=s.name+' · '+words;
  n.record(e.d,words,e.to,2);
  n.register?.sim?.report('signals','rail',s.name,words,'Телефон',e.to,'magneto-'+e.to);
  n.sounds.push({train:e.d.number,code:'1',voice:s.name+' слушает. '+words});
}
