// Service craft of the Channel. All coordinates in metres, bow towards -X.
// Numbers describe the fictional machines, not their reference ships.
export const craft={
  surcouf:{
    title:'Сюркуф',name:'Подводный крейсер «Сюркуф»',plate:'11',length:110,centre:4.7,
    source:'Aéronautique navale · Surcouf',url:'https://aeronavale.org/wp-content/uploads/2024/11/Porte-aeronefs.pdf#page=37',
    basis:'Французский подводный крейсер длиной 110 м. Два 203-мм орудия в одной башне перед рубкой. В цилиндрическом ангаре за рубкой перевозили разведчик Besson MB.411.',
    fiction:'Реконструкция для облачного слоя. Створки, тележка, раскрытие консолей, привод крана и внутреннее расположение постов схематичны. Выдача самолёта ускорена.',
    caption:'Кормовой расчёт готовит гидросамолёт к разведке. Для выпуска разведчика крейсер всплывёт сам. Перед погружением верните самолёт в ангар.',
    order:'Разведчик за борт',actions:{dive:'Скрыться',surface:'Всплыть',deploy:'Выдать самолёт',hold:'Стоп',recover:'Убрать'},
    rooms:[
      ['Ангар',10,6.6,17,7,'За рубкой хранится двухместный разведчик. Нажмите «Выдать самолёт». Только когда тележка выйдет за порог, расправятся консоли.'],
      ['Кран',27,6.36,28,15,'Стрела поднимает разведчик с тележки и выносит его за правый борт. Возврат идёт в обратном порядке.'],
      ['Башня',-11,6.81,17,8,'Перед рубкой установлена спаренная башня главного калибра. Под ней проходит шахта в нижние отсеки.'],
      ['Центральный пост',0,.12,7,5,'Вахтенный следит за выдачей разведчика. Стрелка показывает направление работы привода.'],
      ['Дизели',23,-.33,17,7,'Два ряда цилиндров, сборный коллектор и передача к кормовым электромашинам.']
    ]
  },
  tanker:{
    title:'Танкер',name:'Танкер «Мазут»',plate:'08',length:78,centre:4,
    source:'MARAD · Mission Santa Ynez',url:'https://www.maritime.dot.gov/sites/marad.dot.gov/files/docs/outreach/history/vessels-maritime-administration/971/missionsantaynezhaersurvey.pdf#page=8',
    basis:'У океанского танкера взяли разделение грузовой зоны и кормовых машин, переходный мостик и трубопроводы. Американский T2 — более поздний аналог.',
    fiction:'Воздушный бункеровщик перекачивает масло между носовой и кормовой группами. Четыре танка по 40 м³. В рейсе на борту остаются 20 м³ для дифферентовки. На промысле принимают ещё до трёх партий по 20 м³. Автоматика держит высоту, перемещение масла меняет дифферент.',
    caption:'Бункеровщик верфи. Янтарное масло под настилом выдаёт перекос груза. Перекачайте его к корме и поймайте ровный киль.',
    order:'Перекачка',actions:{fore:'В нос',hold:'Закрыть',aft:'В корму'},
    rooms:[
      ['Танки',0,0,49,12,'В двух носовых танках избыток масла. Насос забирает поровну из каждой цистерны одной группы и отдаёт другой.'],
      ['Насосная',0,-.52,6,4.7,'Эмиль у перепускного вентиля. После закрытия задвижки ротор по инерции докачивает остаток.'],
      ['Машины',26,.1,12,6.6,'Дизельная установка в корме отделена от груза переборкой. Маршевый винт и насос имеют раздельные приводы.']
    ]
  },
  airship:{
    title:'Дирижабль',name:'Дирижабль «Почтальон»',plate:'09',length:128,centre:-2,
    source:'Airship Heritage Trust · R100',url:'https://airshipsonline.com/wp-content/uploads/2025/09/No.-10.-Airship-Heritage-News_June-2023.pdf#page=8',
    basis:'У британского R100 шесть двигателей стояли парами в трёх гондолах. Каждый вращал свой винт. В отчёте об испытаниях описана проверка заднего хода.',
    fiction:'Наш почтовый корабль заметно короче. Оболочка скрывает десять отдельных газовых баллонов. Кормовые моторы тянут назад при реверсе. Высота и курс на почтовом круге автоматические.',
    caption:'Почтовый дирижабль идёт по верхнему кругу. Для торможения остановите передние винты и дайте задний ход кормовыми.',
    order:'Затормозить до 1 м/с',actions:{push:'Все вперёд',hold:'Стоп',reverse:'Реверс'},
    rooms:[
      ['Каркас',-4,0,49,26,'Между кольцевыми шпангоутами подвешены отдельные газовые баллоны. По килевому проходу можно добраться от рубки до моторов.'],
      ['Моторы',7,-11,15,7,'У каждого двигателя свой вал. При реверсе передний мотор останавливается, задний сначала гасит обороты.'],
      ['Рубка',-32,-12.1,10,5,'Адель даёт команду в машинные гондолы. Стрелка телеграфа повторяет приказ, винты выходят на режим с задержкой.']
    ]
  },
  submarine:{
    title:'Подлодка',name:'Подлодка «Линь»',plate:'10',length:54,centre:1.55,
    source:'The Fleet Type Submarine · отсеки',url:'https://maritime.org/doc/fleetsub/chap3.php',
    basis:'По американскому учебному руководству послевоенного издания показаны центральный пост, батарейный отсек, цистерны и кормовая электрическая машина.',
    fiction:'Вместо погружения в воду лодка ныряет в облака. Конденсат из сборников служит балластом, помпы его сбрасывают. С глубиной растёт подъёмная сила. Предельная глубина учебного спуска 65 м.',
    caption:'Разведчик нижней кромки облаков. Примите балласт и удержите лодку у отметки 30 м. Учитывайте инерцию погружения.',
    order:'Держать 30 м',actions:{fill:'Принять',hold:'Закрыть',blow:'Осушить'},
    rooms:[
      ['Балласт',-14,-.46,15,5.5,'В голубых цистернах виден запас конденсата. Между ними и центральным постом стоят батареи.'],
      ['Центральный пост',-.4,.13,7.3,4.7,'Леон у клапанной коробки. Перископ уходит вниз при погружении.'],
      ['Электромотор',13.7,-.52,11,5.6,'Тяговый мотор получает ток от батарей. Вал проходит через кормовую переборку.']
    ]
  }
};

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const number=x=>x.toFixed(1).replace('.',',');
export class Watch{
  constructor(id){
    this.id=id;
    this.time=this.flow=this.depth=this.vertical=this.pitch=this.rate=this.angle=this.spin=this.aux=0;
    this.speed=id==='airship'?13:id==='tanker'?5:8;
    this.order=id==='airship'?'push':'hold';
    this.volume=80;
    this.level=id==='tanker'?.81:.37;
    if(id==='surcouf')this.level=0;
    this.front=this.rear=1;
    this.dwell=0;this.done=false;
  }
  get stage(){return this.level===0?'Ангар закрыт':this.level<.13?'Створки':this.level<.48?'Выкатка':this.level<.64?'Сборка крыльев':this.level<.76?'Подъём':this.level<.91?'Разворот':this.level<1?'Спуск':'Разведчик за бортом'}
  get status(){
    if(this.id==='surcouf')return (this.depth>.01?'В облаках · '+number(this.depth)+' м · ':'')+this.stage+' · '+Math.round(this.level*100)+' % · Besson MB.411';
    if(this.id==='tanker')return 'Нос '+number(this.level*this.volume)+' · корма '+number(this.volume*(1-this.level))+' м³ · дифферент '+number(this.pitch*180/Math.PI)+'°';
    if(this.id==='airship')return number(this.speed)+' м/с · передние '+Math.round(this.front*840)+' · задние '+Math.round(this.rear*840)+' об/мин';
    return 'Глубина '+number(this.depth)+' м · '+(this.vertical<0?'↑ ':'↓ ')+number(Math.abs(this.vertical))+' м/с · балласт '+number(this.level*10)+' т';
  }
  get hint(){
    if(this.id==='surcouf'&&this.order==='dive')return this.level>0?'Сначала уберите разведчик':this.depth>=40?'Под облачным покровом':'Погружаемся';
    if(this.id==='surcouf'&&this.depth>.01)return this.order==='hold'?'Скрытый ход':'Всплываем';
    if(this.id==='surcouf')return this.level===1?'Разведчик готов. Можно вернуть на борт':this.done&&this.level===0?'Самолёт в ангаре':this.order==='recover'?'Возвращаем разведчик':'Выдайте гидросамолёт из ангара';
    if(this.done)return ({tanker:'Киль выровнен. Можно принимать рукав.',airship:'Ход погашен. Почта в срок.',submarine:'Горизонт удержан. Зонд пишет температуру.'})[this.id];
    if(this.id==='tanker')return Math.abs(this.level-.5)<.055?'Закройте вентиль, дайте корпусу успокоиться':this.level>.5?'Гоните в корму до '+number(this.volume/2)+' м³':'Верните часть масла в нос';
    if(this.id==='airship')return this.speed>2?'Дайте реверс':this.speed< -1?'Дайте ход вперёд':'Стоп. Удержите малую скорость';
    return this.level>.66?'Сбросьте лишний балласт':this.level<.58?'Примите до 6,2 т':'Закройте клапан и дождитесь равновесия';
  }
  advance(dt){
    const steps=Math.ceil(dt*30);
    for(let i=0;i<steps;i++)this.step(dt/steps);
  }
  step(h){
    this.time+=h;
    const cmd=this.order;
    if(this.id==='surcouf'){
      const rise=cmd==='deploy'||cmd==='surface';
      const sink=cmd==='dive'&&this.level===0&&Math.abs(this.flow)<.001;
      this.vertical+=((sink?3.6:rise?-4.5:0)-this.vertical)*(1-Math.exp(-h*1.6));
      this.depth=clamp(this.depth+this.vertical*h,0,40);
      if(this.depth===0||this.depth===40)this.vertical=0;
      this.pitch=.012*this.vertical;
      const drive=cmd==='deploy'&&this.depth===0?1:cmd==='recover'?-1:0;
      this.flow+=(drive-this.flow)*(1-Math.exp(-h*7));
      this.level=clamp(this.level+h*this.flow/19,0,1);
      if(this.level===0||this.level===1)this.flow=0;
      if(this.level===1)this.done=true;
      this.speed=5*(1-Math.min(1,this.level/.12));
      this.spin+=h*this.speed;this.angle+=h*this.speed;
      return;
    }
    let ok;
    if(this.id==='airship'){
      const follow=1-Math.exp(-h/1.28);
      this.front+=((cmd==='push'?1:0)-this.front)*follow;
      this.rear+=((cmd==='push'?1:cmd==='reverse'?-1:0)-this.rear)*follow;
      const thrust=this.front**2+this.rear*Math.abs(this.rear);
      this.speed+=h*(thrust-2*this.speed*Math.abs(this.speed)/169);
      this.spin+=h*28*Math.PI*this.front;this.aux+=h*28*Math.PI*this.rear;
      ok=Math.abs(this.speed)<1&&Math.abs(this.rear)<.1;
    }else{
      const oil=this.id==='tanker';
      const demand=cmd==='hold'?0:(cmd==='fore'||cmd==='fill'?1:-1);
      this.flow+=(demand-this.flow)*(1-Math.exp(-h*3.1));
      this.level=clamp(this.level+h*this.flow*(oil?.044:.056),0,1);
      if(this.level===0&&this.flow<0||this.level===1&&this.flow>0)this.flow=0;
      this.aux+=h*this.flow*9;
      if(!this.moored)this.spin+=h*8;
      if(oil){
        this.rate+=h*(2.5*((this.level-.5)*.135*this.volume/80-this.pitch)-1.8*this.rate);
        this.pitch+=this.rate*h;
        ok=Math.abs(this.pitch)<.005&&Math.abs(this.level-.5)<.032;
      }else{
        this.vertical+=h*((this.level-.38)*16-.128*this.depth-.58*this.vertical-.035*this.vertical*Math.abs(this.vertical));
        this.depth=clamp(this.depth+this.vertical*h,0,65);
        if(this.depth===0||this.depth===65)this.vertical=0;
        this.pitch=.021*this.vertical;
        ok=Math.abs(this.depth-30)<2.5&&Math.abs(this.vertical)<.6;
      }
    }
    this.angle+=h*this.speed;
    this.dwell=ok&&cmd==='hold'?this.dwell+h:0;
    if(this.dwell>=2)this.done=true;
  }
}
