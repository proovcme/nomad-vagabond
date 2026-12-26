import {Crossing} from './crossing.js';
import {assembly} from './rig.js';
export const channels=['meridian','receiver','radioCut','radioDesk','hawser','signalTower'];
const action=(k,s,on=false,off=false)=>'<button data-watch="'+k+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+s+'</button>';
export function nightWatch(world,life,views,audio){
  let scene,r,round=0,auto=false,old='',lit=false;
  const station=life.logistics.stations[4],m=life.meridian;
  function start(){
    if(!scene)scene=assembly(world,station,views);
    r=new Crossing(round++);scene.root.setEnabled(true);
    m.post(life.now,'Булонь · ночная вахта','Три трубы, борт без номера. Отбивает позывной светом. Слышите нас на 411?');
    life.event('Булонь · над линией показался «Меридиан».');
  }
  function command(k){
    if(k==='again'){start();return}
    const before=r.phase;
    r.command(k);
    if(k==='dot'||k==='dash')audio?.playPing?.(k==='dot'?.13:.84);
    if(before!==r.phase){
      if(r.phase==='aim')audio?.playRadioSquelch?.();
      if(r.phase==='shot')audio?.playFlarePop?.();
      if(r.phase==='gone'){
        const press=k==='press';
        m.recipient=k;
        const line=press?'Экстренный выпуск. В нижнем порту нашли сегодняшний номер. С пометками читателей.':
          'Моро попросил у портье ключ от двенадцатого. Изнутри уже повернули второй.';
        life.event(line);m.post(life.now,press?'Редакция':'Портье «Атласа»',line);
        if(press)life.press.print('meridian');
        audio?.playDock?.(true);
      }
    }
  }
  function update(dt,active){
    if(!r&&life.now>=360&&!auto){auto=true;start()}
    if(!r)return 0;
    if(r.out>=25&&!active){scene.root.setEnabled(false);return 0}
    const wind=world.air.sample(scene.root.position,world.simTime);
    const before=r.phase;
    const power=life.grid.power('rail');
    life.haul=r.phase==='haul'&&r.drive!==0;
    if(!power)r.drive=0;
    if(r.out<25)r.step(dt,wind.x*.96-wind.z*.28);
    if(before!==r.phase&&active)audio?.playDock?.(r.phase==='haul');
    if(r.flash&&!lit&&active&&r.phase==='call')audio?.playPing?.(.43);
    lit=r.flash;
    if(active&&r.phase==='haul'&&r.drive&&dt)audio?.playWinchTick?.(r.strain*.007);
    const near=BABYLON.Vector3.DistanceSquared(scene.root.position,world.scene.activeCamera.position)<1350**2;
    const show=!!active||near&&r.out<19;
    if(show!==scene.root.isEnabled(false))scene.root.setEnabled(show);
    if(show)scene.update(r,active);
    return active?Math.max(0,1-r.out/22):0;
  }
  function panel(id,watch){
    const p=r.phase,go=(key,label)=>'<button data-view="'+key+'" aria-pressed="'+(key===id)+'">'+label+'</button>';
    let status,note,ctl;
    if(p==='call'){
      status='Повторите вспышки · '+(r.tape||'слушаю…');
      note=(r.note||'Ответ')+'　'+r.reply.padEnd(4,'_').split('').join(' ');
      ctl=action('dot','· Короткий')+action('dash','— Длинный')+action('clear','Сброс');
    }else if(p==='aim'||p==='shot'){
      status=p==='shot'?'Линь в полёте':!r.ready?'Лайнер выходит на траверз':r.window?'В створе · огонь!':r.note+' · ждите створ или цельтесь '+(r.error>0?'вправо':'влево');
      note='Упреждение '+r.aim+' м　 Снос '+r.drift.toFixed(1)+' м　 Ошибка '+Math.abs(r.error).toFixed(1)+' м';
      ctl=action('left','← 2 м')+action('fire','Огонь',r.window,p==='shot'||!r.ready)+action('right','2 м →');
    }else if(p==='haul'){
      status=!life.grid.power('rail')?'Нет тока · включите Северную дорогу':r.strain>100?'Перегрузка · тормозите!':'Выбирайте трос · предел 100 %';
      note='Осталось '+Math.ceil(140*r.remaining)+' м　 Тяга '+Math.round(r.strain)+' %　 Надрыв '+Math.round(100*r.damage)+' %';
      ctl=action('slow','Малый',r.drive===.68)+action('fast','Полный',r.drive>1)+action('brake','Тормоз',!r.drive)+action('slack','Травить',r.drive<0);
    }else if(p==='letter'){
      status='«Папа, отведи часы на восемь минут. Постучи в № 12. Только не говори газетчикам».';
      note='Подпись Лизы Моро. На штемпеле завтрашнее число.';
      ctl=action('father','Отцу')+action('press','В редакцию');
    }else{
      status=r.choice==='press'?'«Вестник» напечатал письмо':'Отец у двери номера 12';
      note='Лайнер уходит · выстрелов '+r.tries+' · обрывов '+r.breaks;
      ctl=(r.choice==='press'?action('paper','Читать'):go('hotel','В «Атлас»'))+action('again','Новый вызов');
    }
    const html=ctl+go('meridian','Лайнер')+go('receiver','Прицел')+go('signalTower','Вышка')+go('hawser','Почта')+go('radioCut','Разрез')+go('radioDesk','За ключ')+'<button data-grid="board">Сеть</button>';
    if(old!==html||!watch.querySelector('[data-watch]')){watch.innerHTML=html;old=html}
    return ['Нулевая вахта · 411 кГц',status,note];
  }
  return {enter(){if(!r)start()},update,panel,command,dispose(){scene?.dispose();world.skyMat?.setFloat('uCurtain',0)}};
}
