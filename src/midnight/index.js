import {Midnight,time,ease,endings} from './run.js';
import {city} from './city.js';

const cameras={midnight:'Весь город',cityEngine:'Паровоз',cityCab:'Машинист',cityRoof:'Крыши',cityClock:'Часы Моро',cityGlobe:'Планетарий',cityDock:'Сцепка',sixFlight:'Вагон № 6',sixSeat:'Из окна',sixCut:'Разрез'};
const button=(k,label,off=false)=>'<button data-midnight="'+k+'" '+(off?'disabled':'')+'>'+label+'</button>';
const drive=s=>button('slower','Ход −',s.regulator<=8)+button('faster','Ход +',s.regulator>=26);
export function midnight(world,life,views,audio){
  const B=BABYLON,V=B.Vector3,root=new B.TransformNode('Город на ходу',world.scene),owned=[];
  const home=world.channel.yard.root,s=life.midnight=new Midnight();
  home.computeWorldMatrix(true);
  const centre=home.getAbsolutePosition().clone().addInPlaceFromFloats(0,249,-980);
  const position=new V(),start=new V(),end=new V();
  let model,last='',yaw=0;
  const has=id=>Object.hasOwn(cameras,id);
  function command(k){
    if(k==='night'){life.grid.command('night');return}
    const was=s.route;
    s.command(k);
    if(k==='ring'){
      audio?.playPing?.(s.signal?.94:.18);
      life.meridian.post(life.now,'411 кГц · Моро',s.signal?'Вижу, как над городом взошло маленькое солнце. Шестой, подходим.':'Папины часы опять спешат на восемь минут.');
    }
    if(!was&&s.route){
      const lower=s.route==='radio';
      start.copyFrom(model.shuttle.position);yaw=model.shuttle.rotation.y;
      const target=lower?views.atlasBelow[0]:home;
      V.TransformCoordinatesToRef(lower?new V(0,50,5):new V(-8,34,32),target.computeWorldMatrix(true),end);
      audio?.playDock?.(false);
    }
  }
  function panel(id,watch){
    let title='«Полночь» · город на ходу',info,hint,body='';
    if(!s.signal){
      title+=' · '+time(s.minute)+' · '+s.regulator+' м/с';
      info=s.checked?'Тишина. Лиза на 411 кГц · «Папины часы опять спешат на восемь минут».':'Билет № 6 · Булонь 22:48, в пути 37 мин. На обороте штамп Кале. Последняя цифра смыта — 23:1…';
      hint='Выставьте время Кале. Звонок вызывает радистку. '+(id==='cityClock'?'Минутная стрелка — длинная.':'Часы висят над воротами вокзала.');
      body=button('back','−1 мин',s.minute===5)+button('forward','+1 мин',s.minute===45)+button('ring','Дать звонок');
    }else if(!s.docked){
      title='Приём на ходу · '+s.speed.toFixed(1)+' м/с';
      info=s.clutch?'Захват · '+Math.floor(s.capture*100)+' % · держите ход':s.ready?'Ход совпал · включите захват':'Вагон № 6 идёт 14 м/с. Сравняйте ход и включите захват.';
      hint='Регулятор '+s.regulator+' м/с · разница '+Math.abs(s.speed-14).toFixed(1)+' м/с · допуск 0,4 м/с';
      body=button('clutch','Захват',!s.ready||s.clutch);
    }else if(!s.route){
      title='Вагон № 6 · почта на Кале';
      info='В сумке полбилета для Анри Моро. На 411 кГц Лиза просит передать ей отцовские часы.';
      hint='У проводника остался один рейс. Кому отправить вагон?';
      body=button('hotel','К отцу · «Атлас», № 12')+button('radio','К Лизе · под облака');
    }else{
      title=s.arrived?endings[s.route][0]:'Почтовый № 6 · '+Math.round(s.flight*100)+' %';
      info=s.arrived?endings[s.route][1]:s.route==='hotel'?'Порт-Авал, встречайте на крыше «Атласа».':'Уходим под облака. Слышите меня, Лиза?';
      hint=s.arrived?'Срочный выпуск портовой газеты · 411 кГц':'Останьтесь в вагоне до прибытия.';
      if(s.arrived)body='<button data-watch="paper">Газета</button>';
    }
    const nav=Object.entries(cameras).map(([k,label])=>'<button data-view="'+k+'" aria-pressed="'+(k===id)+'">'+label+'</button>').join('');
    const html=body+drive(s)+nav+button('night',life.grid.nightTest?'Вернуть время':'Пробная ночь');
    if(last!==html||!watch.querySelector('[data-midnight]'))watch.innerHTML=last=html;
    return [title,info,hint];
  }
  function place(p,u){
    p.set(centre.x+1420*Math.sin(u),centre.y+13*Math.sin(u*2),centre.z+1420*Math.cos(u));
  }
  function update(dt,id){
    const focus=has(id),arrived=s.arrived,docked=s.docked;
    s.step(dt);
    if(focus&&!docked&&s.docked)audio?.playDock?.(true);
    if(!arrived&&s.arrived){
      life.meridian.mail=s.route;
      life.meridian.post(life.now,'411 кГц · Моро',endings[s.route][1]);
      life.event(endings[s.route][0]);life.press.print('midnight');
      if(focus)audio?.playPing?.(.98);
    }
    const angle=s.distance/1420;
    place(position,angle);
    const eye=world.scene.activeCamera.position;
    const visible=focus||V.DistanceSquared(eye,position)<1820**2||!!s.route&&V.DistanceSquared(eye,end)<890**2;
    if(root.isEnabled(false)!==!!visible)root.setEnabled(!!visible);
    if(!visible)return;
    model??=city(root,views,owned);
    model.cars.forEach((car,i)=>{
      const u=angle+(2-i)*107/1420;
      place(car.position,u);car.rotation.y=u;car.rotation.z=.018*Math.cos(u*2);
    });
    const pod=model.shuttle;
    if(!s.route){
      const free=1-ease(s.capture),slide=ease((s.capture-.32)/.68);
      const x=free*(Math.sin(s.age*.32)*6+(14-s.speed)*3);
      const y=1.5+free*(4+.96*Math.sin(s.age)),z=51-46*slide;
      V.TransformCoordinatesToRef(new V(x,y,z),model.cars[2].computeWorldMatrix(true),pod.position);
      pod.rotation.copyFrom(model.cars[2].rotation);
    }else{
      // Clear the platform laterally before descending outside the shipyard.
      const u=ease((s.flight-.21)/.65),lift=ease(s.flight/.2)*(1-u);
      const along=Math.min(s.flight*18,3.6)*14*(1-u);
      V.LerpToRef(start,end,u,pod.position);
      pod.position.addInPlaceFromFloats(Math.sin(yaw)*105*lift+Math.cos(yaw)*along,0,Math.cos(yaw)*105*lift-Math.sin(yaw)*along);
      pod.position.y=start.y+23*ease((s.flight-.08)/.14)*(1-u)+(end.y-start.y)*ease((s.flight-.51)/.49);
      pod.rotation.set(0,yaw+Math.atan2(-Math.sin(yaw),Math.cos(yaw))*u,0);
    }
    model.update(s,focus?id:'',dt);
  }
  return {has,command,panel,update,dispose(){root.dispose();owned.forEach(m=>m.dispose())}};
}
