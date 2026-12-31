import {Refit} from './watch.js';
import {repairs,variants} from './voyages.js';

// Coordinates are in the same frame as the hangar, companionway and flight deck.
export const sites={
 radio:[6,-7,0,'Радиорубка'], stores:[-22,-7,0,'Багаж · вагон 6'], shaft:[-11,-7,0,'Средние валы'],
 pump:[12,-7,0,'Масляный пост'], tools:[20,-7,0,'Инструментальная'], lathe:[-32,-7,0,'Мастерская'],
 chart:[-15,7,1,'Пеленгатор'], signal:[-26,7,1,'Сигнальный мостик'], truss:[15,7,1,'Ферма № 4'],
 hatch:[-10.8,7,1,'Лебёдка'], post:[-35,7,1,'Почтовый сход']
};
export const endings={
 hand:'Алиса слышит детский голос. «Папа, ты забыл мой башмак в шестом вагоне». Она снимает наушники. Голос её собственный.',
 radio:'За батареей рации лежал билет до Кале. Компостер пробил завтрашнее число. Рация молчит.',
 cart:'Дрезина останется здесь. Вещи со станции увезём мы. На борту заработал станок. Два синих халата так и висят без дела.',
 switch:'Цистерна на втором пути. Письма ушли без нас. Токарь подписался за себя. Два халата попросил не убирать.',
 fly:'Встретили почтовый на обратном курсе. В ангаре с крыла капает вода. Из винта выбит кусок размером с детский башмак.',
 moor:'Дотянули на растяжках до рассвета. Лётчик пришёл на завтрак. Боцман уступил ему тарелку, рыбу оставил себе.',
 beam:'Луч остыл. В стекольном посёлке лопнули все формы. Синяя полоса на ферме светится даже сквозь краску.',
 rivets:'В цехе снова варят стекло. Вера прошла молотком оба ряда. Полётная палуба открыта. У каждого десятого удара было эхо снизу.',
 stack:'По верхней трубе пошёл воздух. Горелки ожили. Госпиталю вернули канистры. Врач отказался вычеркнуть из акта слово «дышит».',
 seal:'Насосная держит давление. Цистерну задержали на анализ. Госпиталь просит вернуть хотя бы пустую тару.',
 open:'Паром привёл одного пассажира. Он отдал нам письмо и спросил, успеет ли на поезд. На обороте наш вчерашний почерк.',
 close:'Створ погашен. В будке под замком мешок, опись короткая. «Шестой вагон. Одна пара детской обуви». Внутри стучит только один башмак.'
};
const pair=['Нос','Мидель','Корма'];
const job=(site,text,...actions)=>({site,text,actions});
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
export class Work{
 constructor(id,log={},draft,old){
  this.id=id;this.log=log;this.r=new Refit(id==='refit'?old:null);
  this.stage=0;this.part='';this.result='';this.note='';this.value=0;this.heat=32;this.load=0;this.lift=0;this.clock=0;
  if(id==='refit'&&this.r.choice)this.stage=this.r.bushed?4:1;
  if(draft?.id===id&&Number.isInteger(draft.stage)&&draft.stage>=0&&draft.stage<=6){
   for(const k of ['stage','value','load','lift','heat','clock'])if(Number.isFinite(draft[k]))this[k]=draft[k];
   if(typeof draft.part==='string')this.part=draft.part;
   this.puller=draft.puller===true;
   if(variants[id]?.includes(draft.branch))this.branch=draft.branch;
   if(id==='refit'&&draft.motor){
    this.r=new Refit(JSON.stringify(draft.motor));
    this.r.charge=clamp(Number(draft.motor.charge)||0,0,1);
   }
  }
  if(id!=='refit'){
   Object.assign(this.r,{done:true,bushed:true,diesel:true,lashed:false,height:38,pull:1.04});
   this.r.rotors.forEach(v=>v.rpm=.94);
  }
 }
 save(){
  const {id,stage,part,value,branch,load,lift,heat,clock,r}=this;
  return {id,stage,part,value,branch,load,lift,heat,clock,puller:this.puller,motor:{...JSON.parse(r.save()),charge:r.charge}};
 }
 get next(){return repairs[repairs.indexOf(this.id)+1]||'dover'}
 finish(result){
  this.result=result;this.part='';this.log[this.id]=result;
 }
 step(dt){
  if(this.result)return;
  this.clock+=dt;
  if(this.id==='refit'){
   this.r.step(dt);
   if(this.r.done)this.finish(this.r.choice);
  }
  if(this.id==='earlycall'&&this.stage===2){
   this.heat+=dt*2;
   if(this.heat>=96){this.stage=1;this.heat=32;this.note='Тепловая защита сняла свет. Пилот ушёл на круг. Вновь дайте огни.'}
  }
  if(this.id==='sunforge'&&this.branch==='beam'&&this.clock>240){
   this.stage=1;this.branch=null;this.value=5;this.note='Луч погас. Цех вышел на связь.';
  }
  if(this.id==='friday'&&this.stage>=1&&this.stage<=3){
   this.lift+=(this.load-this.lift)*(1-Math.exp(-dt*1.7));
   this.r.height=38+this.lift*1.8;
   this.r.rotors.forEach(v=>v.rpm=.88+this.load*.025);
  }
 }
 get azimuth(){return 30+Math.round(4*Math.sin(this.clock*.63))}
 get target(){return [0,2,4,1][this.stage]}
 // The puller can be found before opening the numbered crate.
 findTool(){
  if(this.id!=='refit'||this.r.bushed||this.puller||this.stage>=2)return false;
  this.puller=true;this.part='Съёмник';return true;
 }
 task(){
  const {r,stage:s,value:v}=this;
  if(this.result)return job(null,endings[this.result],['next',this.next==='dover'?'К белым скалам →':'Продолжить рейс →']);
  switch(this.id){
   case 'refit':
    if(!r.choice)return job('radio','Вера нашла пусковой мотор. У Алисы последняя батарея. Заберём её или сохраним связь?',['hand','Взяться за динамо'],['radio','Снять батарею']);
    if(r.fuel<=0)return job('stores','У катера осталась одна бочка соляра. До Дувра потащим его на буксире.',['barrel','Подключить бочку']);
    if(r.charge<.99&&!r.diesel)return job('radio','Крутите рукоять. «На третьем обороте даю вам отпуск. На четвёртом отзываю». Заряд '+Math.round(r.charge*100)+' %.',['crank','Оборот динамо']);
    if(!r.bushed&&s===1)return job('stores','Вера помнит две втулки в багаже из Кале. Ищите ящик с латунной шестёркой.',['case','Вскрыть ящик № 6']);
    if(!r.bushed&&s===2)return job('tools','На втулках заводской номер «Бродяги». Корабль списали девять лет назад. Возьмите съёмник.',['puller','Взять съёмник']);
    if(!r.bushed)return job('shaft','Разведите лапы съёмника на муфте. Снимите обоймы и запрессуйте обе втулки.',['fit',['Снять обоймы','Запрессовать левую','Запрессовать правую'][v]]);
    if(!r.primed)return job('pump','Вера держит конец трубки над ведром. Качайте, пока не уйдут пузырьки.',['line','Качок · '+v+' / 3']);
    if(!r.diesel)return job('pump','В магистрали чистый соляр. Сначала дизель, затем масло.',['start','Пуск дизеля']);
    return job('pump',!r.pump?'Дайте смазку. Муфтам нужно 2,4 атм.':!r.lashed?'Держите тягу до высоты 38 м.':r.pull>1?'Концы натянулись. Дайте отбой береговой партии.':'Вводите по паре. Ждите 150 об/мин перед следующим пуском.',
     ['pump',r.pump?'Стоп насоса':'Маслонасос'],...pair.map((n,i)=>['pair'+i,n+' · '+Math.round(r.rotors[2*i].rpm*180)]),...(r.lashed&&r.pull>1?[['release','Отдать концы']]:[]));
   case 'signatures':
    if(!s)return job('radio','Жаклин требует три подписи. «За двоих я уже расписался в четырнадцатом». Токарь просит питание. Снять привод дрезины или перевести цистерну и взять ток с тепловоза?',['cart','Разобрать дрезину'],['switch','Перевести стрелку']);
    if(s===1)return job('tools',this.branch==='cart'?'Дрезину разобрали. В ящике у кормовой переборки ищите ремень и шкив.':'Почтовый тронулся. Найдите кабель, пока тепловоз на втором пути.',['get','Забрать комплект']);
    return job('lathe','Оправка бьёт на '+(Math.abs(v-3)*.2).toFixed(1)+' мм. Подведите кулачок к нулю перед расточкой.',['minus','Назад'],['plus','Подать'],['cut','Расточить']);
   case 'earlycall':
    if(!s&&this.log.refit==='radio')return job('stores','Без батареи рация молчит. В почте лежит запасная рамка «Нереиды».',['get','Взять рамку']);
    if(s<2)return job('chart','Первый пеленг 042°. Маяк дал его на семь минут раньше, чем подняли антенну. Почтовый просит включить посадочные огни.',['light','Дать огни']);
    if(s===2)return job('signal','Второй пеленг 048°. Шкала '+(40+v)+'°. Возьмите средний курс и погасите огни или остановите машину до рассвета.',['minus','−1°'],['plus','+1°'],['fly','Встречать'],['moor','Встать на растяжки']);
    return job('pump','Свет полосы забрал ток у охлаждения. На растяжках можно остановить правый дизель.',['stop','Остановить дизель']);
   case 'sunforge':
    if(!s)return job('chart','Три следа на скале. Угол между крайними меняется с дрейфом. Снимите отсчёт по средней риске.',['read','Снять отсчёт']);
    if(s===1)return job('signal','Башня отдаст луч на четыре минуты. В цехе останутся горячие формы. Азимут '+this.azimuth+'°, зеркало '+(25+v)+'°. Поймайте совпадение или вызовите смену.',['minus','−1°'],['plus','+1°'],['beam','Замкнуть луч'],['rivets','Предупредить цех']);
    if(s===2)return job('tools','Формы вынесли. Луч занят. Понадобятся пневмомолоток и две обоймы заклёпок.',['get','Взять молоток']);
    return job('truss',this.branch==='beam'?'Отведите сползающее пятно от растяжек и ведите его по трещине.':'Держите молоток нормально к стенке фермы. Два ряда по три точки.',['join',this.branch==='beam'?'Провести шов · '+v+'/3':'Расклепать · '+v+'/6']);
   case 'matches':
    if(!s)return job('stores','Канистры под одной пломбой. Заберите обе. На двух островах погасли горелки.',['get','Взять пробы']);
    if(s===1)return job('hatch','Опустите пробоотборник под облака. У врача внизу даже спички не горят.',['low','Стравить 90 м']);
    if(s===2)return job('chart','Внизу 1019 мб. Обе лампы погасли. Поменяйте канистры местами и проверьте на верхнем посту.',['high','Поменять канистры']);
    if(s===3)return job('tools','1008 мб. Наверху горят обе. Госпиталь ждёт соляр. Забрать секции трубы или задержать партию и герметизировать пост?',['stack','Взять секции'],['seal','Взять уплотнения']);
    return job(this.branch==='stack'?'truss':'pump',this.branch==='stack'?'Соберите высокий заборник для нижнего хода.':'Поставьте уплотнения и опрессуйте насосную.',['fit','Затянуть фланец · '+v+'/3']);
   case 'friday':
    if(!s)return job('radio','Лоция следующего года. Картограф нанёс сюда почтовую станцию. Промерьте три створа на опорных винтах.',['get','Взять лоцию']);
    if(s<4)return job('signal','Створ '+s+' / 3. Метка '+(38+1.8*this.target).toFixed(1)+' м. Сейчас '+(38+1.8*this.lift).toFixed(1)+' м. Дождитесь затухания качки.',['minus','− тяга'],['plus','+ тяга'],['mark','Промер']);
    return job('post','Промеры совпали до сантиметра. На кальке отпечаталась вмятина нашего планшета. Снизу слышно, как кто-то ровняет щебень.',['open','Открыть створ'],['close','Запереть мешок']);
  }
 }
 act(k,near){
  const task=this.task();
  if(!near||this.result||!task.actions.some(a=>a[0]===k))return false;
  this.note='';
  const r=this.r;
  if(this.id==='refit'){
   if(k==='case'){this.part=this.puller?'Две втулки и съёмник':'Две втулки';this.stage=this.puller?3:2}
   else if(k==='puller'){this.puller=true;this.part+=' и съёмник';this.stage=3}
   else if(k==='fit'){if(++this.value===3){r.act('bush');this.part='';this.value=0;this.stage=4}}
   else if(k==='line'){if(++this.value===3)r.act(k)}
   else {r.act(k);if(k==='radio'||k==='hand')this.stage=1}
  }else if(k==='plus'||k==='minus'){
   const key=this.id==='friday'?'load':'value';
   this[key]=clamp(this[key]+(k==='plus'?1:-1),0,key==='load'?5:10);
  }else if(k==='get'){
   this.part=({signatures:this.branch==='cart'?'Ремень и шкив':'Силовой кабель',earlycall:'Рамка «Нереиды»',sunforge:'Пневмомолоток',matches:'Две канистры',friday:'Лоция'})[this.id];
   this.stage++;
  }else if(k==='cut'){
   if(this.value===3)this.finish(this.branch);else this.note='Пошла дробь. Снимите биение до нуля.'
  }else if(k==='light'){this.stage=2;this.part='';this.note='Насосы встали. Следите за температурой!'}
  else if(k==='fly'){if(this.value===5)this.finish(k);else this.note='Пилот не видит борт. Возьмите середину между пеленгами.'}
  else if(k==='stop')this.finish('moor');
  else if(k==='read'){this.stage=1;this.value=5;this.part='Калька · 26–34°'}
  else if(k==='beam'){
   if(25+this.value!==this.azimuth){this.note='Пятно ушло. Дождитесь совпадения.';return true}
   this.branch=k;this.stage=3;this.clock=0;this.value=0;this.part='Ключ башни';
  }else if(k==='join'||k==='fit'){
   if(++this.value===(this.branch==='rivets'?6:3))this.finish(this.branch)
  }else if(k==='mark'){
   if(Math.abs(this.target-this.lift)<.09&&this.load===this.target)this.stage++;
   else this.note='Визир качнулся. Удержите метку.'
  }else if(k==='open'||k==='close')this.finish(k);
  else{
   if(variants[this.id].includes(k))this.branch=k;
   if(k==='stack'||k==='seal')this.part=k==='stack'?'Секции трубы':'Уплотнения';
   this.value=0;this.stage++;
  }
  return true;
 }
}
