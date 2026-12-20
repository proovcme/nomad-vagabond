import {Tow,Asymmetric,Plate,PostFlight} from './operations.js';
import {buildModel} from './models.js';

export const routes={
  tow:{
    title:'Шмель',plate:'04',type:'Выбрать слабину',create:Tow,
    stations:{
      tow:['Сцепка','«Светляк» остался без хода. Кормой подойдите к его носу.',[18,.33,0],[33,19,-37]],
      towCut:['Разрез','Кормовая лебёдка. При выборке троса оба колеса вращаются навстречу друг другу.',[6.1,1.77,.91],[6.21,1.88,1.82]],
      roller:['Лебёдка','Ленточный тормоз удерживает барабан. При рывке он допускает проскальзывание.',[6.28,1.66,0],[8.65,3.54,-3.56]],
      bow:['Кнехт','Следите за провисанием. Слабый трос не передаёт тягу.',[-6,1.78,0],[-9.64,4.32,-5.31]],
      bay:['Люлька','Остановите катер между стойками. Буксир должен пройти дальше.',[-15,0,0],[-20,18,-29]]
    },
    actions:{back:'Задний',stop:'Стоп',pass:'Подать конец',heave:'Выбрать',hold:'Тормоз',pay:'Травить',ahead:'Малый',full:'Полный',secure:'Закрепить'},
    enabled:(a,k)=>k==='pass'?a.canPass:k==='secure'?a.inBay:['hold','pay','heave','ahead','full'].includes(k)?a.attached:k!=='back'||a.gap>3,
    active:a=>[['back','stop','ahead','full'][a.gear+1],a.attached&&['heave','hold','pay'][a.haul+1]],
    source:'Flying Phantom · MAIB, с. 31',url:'https://assets.publishing.service.gov.uk/media/547c7010ed915d4c0d000073/FlyingPhantom.pdf#page=31',
    basis:'Британский отчёт описывает барабан буксирной лебёдки и ленточный тормоз, который держит нагрузку и при перегрузке допускает отдачу конца.',
    fiction:'Поздний технический аналог. На «Шмеле» выбран предел 22 кН. Движение ограничено осью ремонтного причала. Инерция катера и растяжение троса считаются отдельно.'
  },
  single:{
    title:'Один мотор',plate:'05',type:'Аварийный рейс',create:Asymmetric,
    stations:{
      run:['За кормой','Левый винт разворачивает паром вправо. Ведите его между огнями.',[0,1.5,0],[29,11,5]],
      singleCut:['Разрез','Снят борт парома. Маховик дизеля вращается и после отключения одного из двух маршевых моторов.',[0,.13,0],[3,1.25,18.7]],
      motors:['Движители','Сравните обороты и угол отклонения рулевых перьев.',[9.95,-1.34,0],[16.4,.15,3.54]],
      pilot:['Рубка','Крайний правый прибор повторяет положение руля.',[-6.73,4.14,1],[-4.53,4.54,1.21],true],
      course:['Створ','Жёлтая вывеска отмечает остановку. Учитывайте выбег после команды «Стоп».',[-54,0,0],[-55,71,-56]]
    },
    actions:{cut:'Отключить правый',port:'Руль влево',centre:'Прямо',starboard:'Вправо',ahead:'Полный',slow:'Малый',stop:'Стоп'},
    enabled:(a,k)=>k==='cut'?!a.isolated:['ahead','slow'].includes(k)?a.isolated:true,
    active:a=>[a.isolated&&'cut',a.power===1?'ahead':a.power?'slow':'stop',a.trim<0?'port':a.trim?'starboard':'centre'],
    source:'FAA · Flying Light Twins Safely',url:'https://www.faasafety.gov/files/notices/2015/Nov/FAA_P-8740-66.pdf#page=4',
    basis:'У двухмоторного самолёта потеря тяги с одной стороны вызывает рыскание. Пилот парирует его рулём направления.',
    fiction:'У учебной «Чайки» два пера в струе маршевых винтов. Для тренировки заданы плечо тяги, реакция руля и торможение. Высоту держит автоматика. Бокового ветра нет.'
  },
  crane:{
    title:'Кран',plate:'06',type:'Последний лист',create:Plate,
    stations:{
      stand:['Стапель','Команды действуют до остановки. Поднимите обшивку и перенесите её на правую тележку.',[0,2,0],[.5,3.6,8.7]],
      craneCut:['Разрез','Движение барабана связано с длиной подвески. Дайте подъём и проследите за парой шестерён.',[.09,3.59,.77],[.18,3.54,1.44]],
      rigging:['Подвеска','При разгоне груз отстаёт от крюковой тележки. При торможении уходит вперёд.',[-1.88,1.3,0],[-2.8,2.4,4.14]],
      seat:['Ложемент','Дождитесь затухания качания, затем опустите лист.',[2,1.13,0],[3.26,2.9,3.77]]
    },
    actions:{sling:'Зацепить',up:'Поднять',left:'Влево',stop:'Тормоз',right:'Вправо',down:'Опустить',unhook:'Отдать стропы'},
    enabled:(a,k)=>k==='sling'?!a.hooked:k==='unhook'?a.hoist.landed:a.hooked&&!a.hoist.landed,
    active:a=>[a.travel<0?'left':a.travel?'right':'stop',a.lift>0?'up':a.lift?'down':''],
    source:'Science Museum Group · мостовой кран',url:'https://collection.sciencemuseumgroup.org.uk/objects/co52618',
    basis:'Музей хранит модель трёхмоторного электрического мостового крана грузоподъёмностью пять тонн, выполненную в масштабе 1:12.',
    fiction:'На верфи задействованы только тележка и подъём. Мост закреплён. Подвеска моделируется как маятник переменной длины. Грузоподъёмность музейного образца на эту машину не переносится.'
  },
  post:{
    title:'Авиапочта',plate:'07',type:'Почта до тумана',create:PostFlight,
    stations:{
      tail:['За самолётом','Отрыв на 17 м/с. Второй пилот проведёт круг. Перед посадкой выпустите гак.',[0,2,-2],[0,6.6,17]],
      postCut:['Разрез','Видны рабочие места трёх членов экипажа и поворотная ось посадочного гака.',[0,2.1,0],[9.74,2.91,.82]],
      wing:['Крыло','На круге можно ускорить время. На заходе верните 1× и проверьте снижение.',[0,1,0],[16,5.5,8]],
      trap:['Посадка','После касания гак вытягивает трос финишёра.',[54,2,-2.7],[73,14,-38]],
      parcel:['Почта','После остановки передайте красную сумку вахтенному.',[0,1.24,.46],[4,2.4,-3.93]]
    },
    actions:{send:'Старт',rotate:'Отрыв',hook:'Выпустить гак',up:'Снижение −',down:'Снижение +',mail:'Передать почту'},
    enabled:(a,k)=>k==='send'?a.phase==='ready':k==='rotate'?a.phase==='roll'&&a.v>=17:k==='mail'?a.phase==='park':k==='hook'?!a.hook:['turn','climb','final'].includes(a.phase),
    active:a=>[a.hook&&'hook'],
    source:'Boeing F2B-1 · архив ВМС США',url:'https://www.history.navy.mil/content/history/nhhc/our-collections/photography/numerical-list-of-images/nhhc-series/nh-series/NH-71000/NH-71024.html',
    basis:'На архивном фото видны ранние приспособления для задержания самолёта при посадке. В 1929 году с лайнера Bremen отправляли самолёт с экспресс-почтой.',
    extra:['ICAO · авиапочта с кораблей','https://www.icao.int/sites/default/files/postalhistory/aviation_history_the_catapult_mail.htm'],
    fiction:'Связали почтовый рейс с посадкой на воздушный авианосец. Использован биплан метеопатруля с хвостовым гаком. Круг и курс автоматические, скорости учебные. Отрабатываем разбег, снижение, зацеп и передачу сумки.'
  }
};

export function exercises(world){
  const cards={};
  let current=null,hiddenPatrol=null;
  function show(id){
    if(hiddenPatrol){hiddenPatrol.setEnabled(true);hiddenPatrol=null}
    if(current)current.model.root.setEnabled(current.id==='crane'&&current.run.done);
    current=null;
    if(!Object.hasOwn(routes,id))return;
    current=cards[id]??={id,model:buildModel(id,world),run:new routes[id].create()};
    current.model.root.setEnabled(true);
  }
  return {show,cards,
    get run(){return current?.run},
    root(spot){return current?.model.views[spot]},
    restart(){current.run=new routes[current.id].create();current.run.started=true},
    frame(dt,spot){
      if(!current)return;
      const {model,run}=current;
      if(current.id==='post'){
        // Reserve the visual deck while training. Keep the weather watch's
        // route and reports running on the civilian clock.
        const watch=world.channel.traffic.patrol.watch;
        const mask=watch.start!==null&&(watch.age<=22||watch.age>=86)?watch.bay.root:null;
        if(mask!==hiddenPatrol){
          hiddenPatrol?.setEnabled(true);mask?.setEnabled(false);hiddenPatrol=mask;
        }
      }
      const last=run.time;
      run.advance(dt);
      model.render(run,run.time-last,spot);
    },
    dispose(){hiddenPatrol?.setEnabled(true);for(const c of Object.values(cards))c.model.root.dispose()}
  };
}
