import {LowerLine,drop} from './line.js';
import {lowerTown} from './town.js';
import {cabaret} from './club.js';
import {node} from '../park/eastKit.js';

const club=['cabaret','stage','balcony','garin','optics'];
const keys=['descent','liftCut','liftCab','atlasBelow','orchard',...club];
export function underPort(world,views,life,audio){
  const s=life.lower=new LowerLine(life),owned=[];
  const base=node(world.channel.yard.root,'Дорога под облаками',-52,0,-102);
  base.rotation.y=Math.PI/2;
  base.metadata={independentVisibility:true};
  const town=lowerTown(base,views,owned);
  s.blocks=town.blocks;s.core=town.core;
  let hall,track,old='',prev=0;
  const has=id=>keys.includes(id);
  function open(id){
    if(club.includes(id)&&!track){
      track=new Audio('assets/audio/minus-first.mp3');
      track.loop=true;track.volume=.44;
      track.onerror=()=>{s.music=false;s.message='Оркестр не слышно. Проверьте загрузку записи.'};
    }
    if(club.includes(id)&&!hall)hall=cabaret(town.core,views,owned);
  }
  function command(k){
    s.command(k);
    if(k==='keys'){
      if(s.music)track.play().catch(()=>{s.music=false});
      else track.pause();
    }else if(k==='call'||k==='tube')audio?.playPing?.(.43);
    else if(k==='ray')audio?.playFlarePop?.();
  }
  const b=(k,title,on=false,off=false)=>'<button data-deep="'+k+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+title+'</button>';
  const v=(id,title)=>'<button data-view="'+id+'">'+title+'</button>';
  function panel(id,watch){
    const show=club.includes(id),p=s.power;
    const nav=v('rouge','Мулен Руж')+v('cabaret','Кабаре')+v('descent','Лифт')+v('atlasBelow','Город')+v('orchard','Сад');
    const order=s.phone===0?b('call','Ответить № 12',true):s.phone===1?b('tube','Заказать фокус',true):s.tube?b('wait','Идёт почта',false,true):s.lit?
      b('line',s.regular?'Остановить рейсы':'Открыть линию',s.regular):
      b('back','−2 мин')+b('ahead','+2 мин')+b('ray',s.on?'Погасить':'Луч',s.on,!!s.fuse);
    const html=(show?order+b('keys',s.music?'Тише':'Оркестр ♫',s.music)+v('garin','Гарин')+v('goldIsland','Золотой остров')+v('stage','У сцены')+
      v('optics','Зеркало')+v('balcony','Разрез')+(s.lit?v('canteen','Кафе'):''):
      b('down','Вниз',s.order===1,s.bottom)+b('brake','Тормоз',!s.order)+b('up','Вверх',s.order===-1,s.upper)+
      (s.lit?b('line','Рейсы',s.regular):'')+v('liftCab','В кабину')+v('liftCut','Разрез'))+nav;
    if(html!==old||!watch.querySelector('[data-deep]')){watch.innerHTML=old=html}
    const status=!p?'Нет тока · проверьте Порт-Авал':s.trip?'Ловитель · '+Math.ceil(s.trip)+' с, затем малый ход':s.bottom?'Зимний сад · нижняя посадка':s.upper?'Порт-Авал · верхняя посадка':
      'До площадки '+Math.round(s.speed<0||!s.speed&&s.x<drop/2?s.x:drop-s.x)+' м · тормозной путь '+Math.ceil(s.stop)+' м';
    const receipt='Яблоки наверху '+s.apples+' · вино в зале '+s.served+' · гостей '+s.arrivals;
    if(show&&s.closed)return ['Кабаре · закрыто','Идёт эвакуация зала','Дождитесь отбоя'];
    if(!show)return ['Этаж −1 · '+Math.round(s.x)+' м',status,
      s.lit&&(s.upper||s.bottom||id==='orchard')?receipt:Math.abs(s.speed).toFixed(1)+' м/с · трос '+Math.round(s.tension)+' кН · снос '+s.sway.toFixed(1)+' м · груз '+(s.basket?'яблоки':s.bottles?'вино':'нет')];
    return [id==='garin'?'Пётр Петрович Гарин':'Кабаре «Минус первый»',!p?status:s.message,
      s.lit?receipt:s.pin?'Часы '+(s.delta>0?'+':'')+s.delta+' мин · нагрев '+Math.ceil(s.heat)+' %'+(s.fuse?' · остывает':s.align?' · держите луч 2 с':' · сверьтесь с часами Моро'):
      'Столик № 12 · '+(s.tube?'патрон в трубе':'вход со стороны сада')];
  }
  const point=new BABYLON.Vector3(),wind={};
  return {has,open,command,panel,update(dt,id){
    const show=club.includes(id),eye=world.scene.activeCamera.position;
    point.copyFrom(base.getAbsolutePosition());point.y-=s.x;
    const weather=world.air.sample(point,world.simTime,wind);
    s.step(dt,weather.x);
    const near=has(id)||id==='civil'&&life.civil.current.subterranean||eye.y<-185&&BABYLON.Vector3.DistanceSquared(eye,town.city.getAbsolutePosition())<560**2;
    if(town.city.isEnabled(false)!==near)town.city.setEnabled(near);
    if(near||s.speed||id==='yard'||Math.abs(s.sway)>.002||prev!==s.x)town.update(s,id);
    if(hall){
      const live=!s.closed&&(show||near&&BABYLON.Vector3.DistanceSquared(eye,hall.root.getAbsolutePosition())<90**2);
      hall.root.setEnabled(live);
      if(live)hall.update(s,world.simTime,id);
    }
    if(track){
      track.muted=!!audio?.muted;
      const play=show&&!s.closed&&s.music&&s.power&&dt>0;
      if(play&&track.paused)track.play().catch(()=>{s.music=false});
      if(!play&&!track.paused)track.pause();
    }
    if(s.speed&&has(id)&&dt&&s.x!==prev)audio?.playWinchTick?.(Math.abs(s.speed)*.022);
    prev=s.x;
  },dispose(){track?.pause();base.dispose();owned.forEach(m=>m.dispose());delete life.lower}};
}
