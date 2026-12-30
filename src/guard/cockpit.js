import {windReport} from './strip.js';
import {instruments} from '../props/engraved.js';
import {shine} from '../under/town.js';
import {node,kit,sand,gold,iron,ink} from '../park/eastKit.js';
import {course} from './listening.js';
import {signed} from '../sim/sight.js';

const axes={KeyZ:'sight',ShiftLeft:'fine',ShiftRight:'fine',KeyF:'shoot',KeyB:'brake',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyQ:'less',KeyE:'more'};
const commands={KeyX:'duel',KeyO:'runwayLights',KeyT:'nextRaid',KeyP:'controls',KeyR:'repeatCall',KeyL:'radioLink',KeyG:'gear',KeyH:'return',Enter:'sortie'};
const held=new Set(Object.values(axes));

export function flightInput(s,command){
  const down=new Map(),controller=new AbortController(),signal=controller.signal;
  function refresh(){
    const a=s.watch.pilot;
    const keys=new Set(down.values());
    if(s.wave?.combat)s.wave.combat.sighting=keys.has('sight');
    if(!a?.manual)return;
    const gain=keys.has('fine')?.22:1;
    a.controls.roll=gain*(keys.has('right')-keys.has('left'));
    a.controls.pitch=gain*(keys.has('up')-keys.has('down'));
    if(s.wave?.combat){s.wave.combat.trigger=keys.has('shoot');a.brake=keys.has('brake')}
    a.controls.power=keys.has('more')-keys.has('less');
  }
  function release(key){down.delete(key);refresh()}
  function reset(){down.clear();refresh();s.watch.pilot?.release()}
  window.addEventListener('keyup',e=>release(e.code),{signal,capture:true});
  window.addEventListener('blur',reset,{signal});
  document.addEventListener('visibilitychange',reset,{signal});
  return {
    key(e){
      if(!axes[e.code]&&!commands[e.code])return false;
      if(e.repeat)return true;
      if(axes[e.code]){down.set(e.code,axes[e.code]);refresh()}
      else command(commands[e.code]);
      return true;
    },
    press(id,action){
      if(!held.has(action))return false;
      down.set(id,action);refresh();return true;
    },
    release,reset,dispose(){reset();controller.abort()}
  };
}

const ivory='#ffe7ab',green='#aee5c6',amber='#ffba58',red='#ff8467';
function draw(c,s){
  const w=s.watch,a=w.pilot,wave=s.wave;
  c.fillStyle='#182a2d';c.fillRect(0,0,1440,390);
  c.textAlign='center';c.textBaseline='middle';
  function print(x,y,str,n,color=ivory,max=1340){
    c.fillStyle=color;c.font='bold '+n+'px Georgia';c.fillText(str,x,y,max);
  }
  const line=(x,y,u,v,col,width=3)=>{
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  };
  const rect=(x,y,width,height,col)=>{c.fillStyle=col;c.fillRect(x,y,width,height)};
  const dial=(x,name,value,max,readout,order)=>{
    c.save();c.translate(x,213);
    const circle=(r,col)=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=col;c.fill()};
    circle(129,'#89643a');circle(124,'#495657');circle(118,'#091616');
    const angle=n=>-2.37+4.74*n/max;
    for(let i=0;i<=40;i++){
      const u=angle(max*i/40),h=i%5?101:89;
      line(Math.sin(u)*h,-Math.cos(u)*h,Math.sin(u)*110,-Math.cos(u)*110,i%5?'#90b7a3':ivory,i%5?2:5);
    }
    const pointer=(v,r,start,col,width)=>line(Math.sin(angle(v))*start,-Math.cos(angle(v))*start,Math.sin(angle(v))*r,-Math.cos(angle(v))*r,col,width);
    if(order!=null)pointer(order,115,87,amber,12);
    pointer(value,88,-13,green,5);circle(9,ivory);
    print(0,-37,name,23,ivory);print(0,43,readout,35,green);
    c.restore();
  };
  rect(12,9,1416,64,'#051415');
  if(!a){
    print(720,42,s.active?'Вызовите дозор с пульта наведения':s.horizon.text||'И–16    /    «СОВА»    ·    '+windReport(s.field),36);
    print(720,136,'←   →    крен       ↑   ↓    высота       Q   E    газ',46,green);
    print(720,219,'Z прицел    F огонь    X эскорт    G шасси    H домой    P экипаж',39);
    print(720,312,s.active?'Идёт налёт · к пульту':s.lineStatus!=='Борт готов'?s.lineStatus:'Enter   ·   Боевой вылет из Булони',42,amber);
    return;
  }
  const g=wave?.chosen,connected=wave?wave.connected:w.link;
  const fresh=wave?g.fix&&s.age-g.fix.at<7:w.fresh;
  const cbt=wave?.combat,home=cbt?.returning;
  const valid=(home&&cbt.leg)||cbt?.hunting||connected&&fresh&&a.calls&&(!wave||a.assigned===g.id);
  const title=s.result?s.note:cbt?.report||a.loss||(a.stall?'СВАЛИВАНИЕ · ГАЗ, ОПУСТИТЕ НОС':!w.channel?'РАДИО ВЫКЛЮЧЕНО':!connected?'КП НЕ ОТВЕЧАЕТ':!fresh?'НЕТ НОВОЙ ЗАСЕЧКИ · ДЕРЖАТЬ КУРС':w.radio||'Сова, ждите наведения');
  print(720,42,home&&cbt.leg&&!a.ground&&!a.loss&&s.age>=cbt.until?
    'Булонь · '+cbt.leg+' · '+course(a.order)+' · '+Math.round(a.height)+' м · бок. '+Math.round(cbt.side)+' м':title,39,s.result||valid?ivory:red);
  const speed=a.ground&&a.speed?a.ias:a.speed;
  dial(148,'КМ/Ч',speed*3.6,400,Math.round(speed*3.6));
  dial(1292,'МЕТРЫ',a.y,500,Math.round(a.y),valid?a.height:null);
  rect(300,94,840,115,'#071818');
  const courseNow=signed(a.heading);
  for(let i=-45;i<=45;i++){
    const n=Math.floor(courseNow)+i,x=720+(n-courseNow)*8.8;
    if(n%5===0)line(x,170,x,n%10?189:203,ivory);
    if(n%10===0)print(x,134,course(n).slice(0,3),28,green);
  }
  line(720,165,720,211,red,7);
  const turn=signed(a.order-courseNow);
  if(valid){
    const x=720+Math.max(-394,Math.min(394,turn*8.8));
    line(x-11,183,x,201,amber,6);line(x,201,x+11,183,amber,6);
  }
  print(446,252,course(courseNow),53,green);
  print(859,253,!valid?'—':Math.abs(turn)<3?'ПРЯМО':(turn<0?'ВЛЕВО  ':'ВПРАВО  ')+Math.round(Math.abs(turn))+'°',39,amber);
  print(717,311,'ГАЗ  '+Math.round(a.throttle*100)+'%     •     '+(a.manual?'РУЧНОЕ':'ЭКИПАЖ')+'     •     '+(cbt&&(a.ground||home)?s.lights?'O · ОГНИ ВКЛ':'O · ДАТЬ ОГНИ':cbt&&!valid?'БУЛОНЬ':valid?'ΔH  '+Math.round(a.height-a.y)+' м':'ТОПЛ. '+Math.ceil(a.fuel)+' с'),29);
  if(cbt){
    const d=a.damage;
    const fault=[d.motor?'МОТОР':'',d.tank?'ТЕЧЬ':'',d.wing?'КРЫЛО':'',d.tail?'РУЛИ':''].filter(Boolean).join(' ');
    print(720,359,'БК '+cbt.ammo+'  •  '+(cbt.jammed?'ПЕРЕГРЕВ':Math.round(cbt.heat*100)+'% НАГРЕВ')+'  •  '+(a.gear?'ШАССИ ↓':'ШАССИ ↑')+'  •  '+(fault||cbt.tally.toUpperCase()),28,fault||cbt.jammed?red:green,938);
    if(valid&&a.range!=null)print(112,370,'≈ '+a.range+' м',25,amber,206);
    print(1327,370,'ТОПЛ. '+Math.ceil(a.fuel)+' с',24,green,208);
    return;
  }
  if(wave&&valid&&a.range!=null){
    print(115,370,'≈ '+a.range+' м',27,amber,215);
    print(1327,370,'ТОПЛ. '+Math.ceil(a.fuel)+' с',24,green,208);
  }
  print(720,367,a.manual?'← →  КРЕН     ↑ ↓  ВЫСОТА     Q E  ГАЗ     T  ЦЕЛЬ     R  ПОВТОР     P  СДАТЬ':'P   ВЗЯТЬ УПРАВЛЕНИЕ',25,green);
}

export function cockpit(base,views,owned,s){
  const B=BABYLON,scene=base.getScene();
  const cab=node(base,'Лобовое стекло И-16',1.72,.985,0);
  cab.rotation.y=Math.PI/2;
  const g=kit(cab,'Приборная доска');
  g.box(0,-.045,0,1.22,.439,.09,ink);
  for(const d of [-1,1]){
    g.bar([d*.57,.13,0],[d*.39,.56,-.1],.031,iron);
    g.bar([d*.39,.56,-.1],[0,.67,-.12],.028,iron);
    g.bar([d*.55,.125,0],[d*.51,.125,1.07],.033,sand);
    g.bar([d*.54,.13,0],[d*.4,.56,-.08],.009,gold);
    for(let i=0;i<7;i++)g.oval(d*.582,.126-i*.055,.05,.016,.016,.013,gold);
  }
  g.finish();
  const pick=instruments(cab),keys=[],row=pick.plate('Ручка и сектор газа',0,-.193,.052,1.12,.104,keys);
  owned.push(pick);
  const plate=B.MeshBuilder.CreatePlane('Приборы И-16',{width:1.12,height:.299},scene);
  plate.parent=cab;plate.rotation.y=Math.PI;plate.position.set(0,.015,.05);
  const m=shine(plate,'Свет шкал',0,0,0,owned);
  const tex=m.emissiveTexture=new B.DynamicTexture('Компас и высотомер',{width:1440,height:390},scene,false);
  owned.push(tex);
  tex.level=1.48;
  const c=tex.getContext();c.setTransform(-1,0,0,1,1440,0);
  let prev='';
  return {tap:pick.tap,update(id,t){
    cab.setEnabled(id==='nightCab');
    if(id!=='nightCab')return;
    const a=s.watch.pilot;
    const stamp=[Math.floor(t*15),s.watch.radio,a?.manual,s.active,s.result,s.watch.channel,s.lights,s.service.busy].join();
    if(prev===stamp)return;
    prev=stamp;
    const desk=['vectorDesk','К ПУЛЬТУ'];
    const actions=!a?s.active?[desk,['filterRoom','ФИЛЬТР']]:[['sortie','В БОЙ · ВПП'],['wingRaid','УЧЕНИЯ'],['apron','СТОЯНКА'],desk]:
      s.wave?.combat?.spectator&&!s.result?[['sortie','ВЗЛЁТ'],['raidSite','НА ЗЕМЛЮ'],desk]:
      s.result||a.loss||a.landed?[['apron','СТОЯНКА'],desk,['filterRoom','ФИЛЬТР']]:
      !a.manual?[['controls','ЗА ШТУРВАЛ'],...(s.wave?.combat?[['duel',s.wave.combat.hunting?'ВОРОНЫ':'ЭСКОРТ'],['airCover','ЯСТРЕБ'],['raidSite','ЦЕЛЬ']]:[['repeatCall','ПОВТОР']]),desk]:
      s.wave?.combat?[['left','←'],['right','→'],['up','↑'],['down','↓'],['less','−'],['more','+'],
        a.ground?['brake','ТОРМ.']:['shoot','ОГОНЬ'],['gear','ШАССИ'],['return','ДОМ'],['nextRaid','ЦЕЛЬ'],['controls','СДАТЬ'],s.wave.combat.hunting?['duel','ВОРОН']:['duel','ЭСКОРТ']]:
      [['left','←'],['right','→'],['up','↑'],['down','↓'],['less','− ГАЗ'],['more','+ ГАЗ'],s.wave?['nextRaid','ЦЕЛЬ']:['repeatCall','ПОВТОР'],['controls','СДАТЬ'],desk];
    keys.splice(0,keys.length,...actions.map(a=>a[0]));
    row(actions.map(a=>a[1]));
    draw(c,s);tex.update();
  }};
}
