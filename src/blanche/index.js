import {bridge} from './bridge.js';
import {Street,degrees} from './street.js';

const cameras={blanche:'Бульвар',blCable:'Канатка',blSeat:'В кабине',blancheSide:'Подвески',blancheAxle:'Ось',blancheWalk:'Пешеходы',blancheTram:'Трамвай',blancheCab:'Водитель',blancheCut:'Разрез вагона',bee:'Шмель',beeCab:'Рубка',beeCut:'Машины буксира',blancheMill:'Мельница',rouge:'Канкан',wings:'Кулисы',soloist:'У рампы',rougeCut:'Зал в разрезе'};
const has=k=>Object.hasOwn(cameras,k);
const club=k=>['rouge','wings','soloist','rougeCut','blancheMill'].includes(k);
const button=(k,label,on=false,off=false)=>'<button data-blanche="'+k+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+label+'</button>';
const view=k=>'<button data-view="'+k+'">'+cameras[k]+'</button>';
export function boulevard(world,life,views,audio){
  const B=BABYLON,V=B.Vector3,base=new B.TransformNode('Бульвар Бланш',world.scene),owned=[];
  const s=life.blanche=new Street(life);
  base.position.copyFrom(life.grid.byId.dover.location).addInPlaceFromFloats(-315,74,189);
  let frame,html='',track,music=false,playing=false;
  function command(k){
    if(k==='band'){
      if(!track){
        track=new Audio('assets/audio/blanche.mp3');track.volume=.56;track.loop=true;
        track.onerror=()=>{music=false};
      }
      music=!music;
      if(music){track.currentTime=s.show;track.play().catch(()=>{music=false})}
      else track.pause();
    }else if(k==='power')life.grid.command('isolate-dover');
    else{
      s.command(k);
      if(k==='fault')audio?.playFlarePop?.();
      if(k==='hook'||k==='pin')audio?.playDock?.(true);
    }
  }
  function panel(id,watch){
    const hall=club(id),ride=id.startsWith('blancheC')||id==='blancheTram',tug=id.startsWith('bee');
    const go=button('west','← 4 м',false,s.target<=-56)+button('east','4 м →',false,s.target>=56)+button('coast','Выбег',s.coasting)+button('brake','Тормоз');
    const spare=life.ledger.spares;
    const target=Math.round(s.target);
    let title='Бульвар Бланш',info='Дувр · трамвай № 7 · '+(s.auto?'по расписанию':'ручное управление'),hint='Из Дувра — по канатке. По мосту — трамваем. Вечером в «Мулен Руж» канкан.';
    let controls=button('fault',s.returnTrip?'«Шмель» на базу':'Обрыв подвески',false,s.returnTrip);
    if(ride||!s.auto)controls+=go+button('auto','Расписание',s.auto);
    if(hall){
      title='Мулен Руж · канкан';
      info=s.running?'Шесть солисток · «Галоп над проливом»':'Антракт';
      hint='Крылья вращает ветер. Рампа и привод сцены питаются от Дувра.';
      controls=button('band',music?'Тише':'Оркестр ♫',music,!s.showOn)+button('house',s.running?'Антракт':'Занавес')+view('rouge')+view('soloist')+view('wings')+view('rougeCut')+view('blancheMill')+view('blanche');
    }else if(tug){
      title='Спасательный буксир «Шмель»';
      info=s.returnTrip?'Возвращается к складу':s.bolt?'Муфта на борту':'Дувр · склад у причала';
      hint='Мастерские Дувра · руда с Рудокопа и мука из Булони · запчастей '+spare;
    }
    const meter='Вагон '+s.tram.toFixed(1)+' м → '+target+' м · '+(Math.round(s.velocity*10)/10).toFixed(1)+' м/с · ветер '+s.wind.toFixed(1)+' м/с';
    if(id==='blCable'||id==='blSeat'){
      title='Канатная дорога · Дувр — Бланш';
      controls=button('hold',s.hold?'Пустить':'Затормозить',s.hold)+view('blSeat')+view('blCable')+controls;
      info=s.hold?'Стоп · привод на тормозе':s.cable%26<3?'Посадка':s.cable<26?'Спуск к подстанции':'Подъём к театру';
      hint='Две кабины на одном тросе · раскачивание '+degrees(s.sway).toFixed(1)+'° · привод из сети Дувра';
    }else if(ride||!s.auto)hint=meter;
    if(s.damage){
      title='Крен '+degrees(s.angle).toFixed(1)+'° · трос '+Math.round(s.tension)+' кН';
      controls=s.clutch?button('busy','Ремонт',false,true):go;
      if(!s.bolt){
        controls=button('call','Буксир · −1 деталь',false,!spare)+controls;
        info=spare?'Сломана муфта. Вызовите «Шмеля» со склада Дувра.':'Склад пуст. Дувр ждёт руду и муку. Проверьте экономику.';
      }else if(!s.locked)info='Буксир из Дувра · до подхода '+Math.ceil((1-s.tug)*12)+' с';
      else if(s.clutch)info='Стопор вошёл · меняют муфту · '+Math.ceil(6-s.repair)+' с';
      else{
        controls=button('hook',s.pull?'Отдать трос':'Поднять край',!!s.pull)+controls+button('pin','Стопор',s.ready,!s.ready);
        info=!s.pull?'Дайте тягу буксиру и сместите вагон влево.':s.ready?'Вставьте стопор, пока улица в створе.':s.coasting?'Вагон катится под уклон. Затормозите.':
          'Подведите вагон к отметке '+4*Math.round(s.balance/4)+' м · допуск ±1,6° · ждите затухания качки';
      }
      hint=meter+' · в укрытии '+s.safe+'/8';
    }else if(s.repairs&&!hall&&!tug&&!ride)info='Линия открыта · заменено муфт '+s.repairs+' · рейсов '+s.visits;
    if(!s.live){
      info='Дувр без тока · пружинный тормоз держит вагон.';
      controls=(life.grid.byId.dover.off?button('power','Подключить Дувр'):'<button data-view="generation">Генераторы</button>')+controls;
    }
    if(!hall||s.damage)controls+=['blanche','blancheSide','blancheAxle','blancheWalk','blCable','blancheTram','blancheCab','blancheCut','bee','beeCab','beeCut','blancheMill','rouge'].map(view).join('');
    if(html!==controls||!watch.querySelector('[data-blanche]'))watch.innerHTML=html=controls;
    return [title,info,hint];
  }
  function update(dt,id){
    const eye=world.scene.activeCamera.position,here=has(id);
    const weather=world.air.sample(base.position,world.simTime);
    s.step(dt,weather.z||0);
    if(track){
      track.muted=!!audio?.muted;
      const play=club(id)&&music&&s.showOn&&dt>0;
      if(play&&!playing){track.currentTime=s.show;track.play().catch(()=>{music=false})}
      if(!play&&!track.paused)track.pause();
      playing=play;
      if(play&&!track.paused)s.show=track.currentTime;
    }
    const visible=here||V.DistanceSquared(eye,base.position)<1390**2;
    if(base.isEnabled(false)!==visible)base.setEnabled(visible);
    if(!visible)return;
    frame??=bridge(base,views,owned);frame(s,here?id:'',eye,s.show);
  }
  return {base,has,command,panel,update,dispose(){track?.pause();owned.forEach(x=>x.dispose());base.dispose();delete life.blanche}};
}
