import {coasterVisitAt} from './content/fairway.js';
// Port seconds. Two caravans enter from beyond the western edge of the
// chart six hours apart. Neither the camera nor opening the ledger runs time.
const voyages=[
  {from:'Азорские сады',goods:'апельсины',escort:'Буревестник',names:['Санта-Мария','Вербена'],note:'Садовники просят вернуть ящики. В прошлом году из них сколотили всю веранду таможни.'},
  {from:'Банки Террановы',goods:'солёная треска',escort:'Скопа',names:['Лабрадор','Северянка'],note:'На промыслах снова спрашивали, вышла ли весна из Дувра. В Дувре её тоже ждут.'},
];
export const pierStops=[-117,-211];
const clamp=u=>Math.max(0,Math.min(1,u));
export function ease(u){u=clamp(u);return u*u*(3-2*u)}

export function convoyPhase(v){
  if(v.warehouse)return 'Пакгауз закрыт · ждём осмотра';
  if(v.hulls?.some(q=>q.disabled))return 'Авария сухогруза · остановка каравана';
  if(v.distress)return 'Задержаны · авария эсминца';
  if(v.waiting)return 'Шквал · ждут на внешнем рейде';
  const p=v.age;
  return p<44?'Западные подходы':p<64?'Траверз острова Уайт':p<102?'К Дувру':p<125?'Встреча с буксиром':
    p<140?'Швартовка':p<156?'Выгружают провизию':p<174?'Принимают обратный груз':p<180?'К отходу':p<204?'Отходят от мола':'К Атлантике';
}

export class AtlanticLine {
  constructor(){
    this.eastbound=[];this.aboard=[];
    this.store=[0,0];this.received=0;this.issued=0;this.shipped=0;
    this.groups=voyages.map((route,i)=>({...route,age:i?220:40,number:i?16:17,
      hulls:[0,1].map(()=>({incoming:i?0:2,outgoing:0})),incoming:i?0:4,outgoing:0,waiting:false}));
  }
  get active(){
    const [a,b]=this.groups;
    // Keep the arrival in shot through cast-off. The other group may
    // be delayed by weather or still outside the chart.
    if(a.age>=204&&b.age>=204)return a.age<b.age?a:b;
    if(a.age>=204)return b.age<10?a:b;
    if(b.age>=204)return a.age<10?b:a;
    return a.age>b.age?a:b;
  }
  get bulletin(){
    const v=this.active;
    return '№ '+v.number+' · '+(v.age>=180?'Дувр → '+v.from+' · почта':v.from+' → Дувр · '+v.goods)+' · '+convoyPhase(v);
  }
  // The ocean mail splits at Dover. The second sack goes east in the
  // coaster, then each port puts its outlying letters on the shift boat.
  pouch(life,id,number){
    const site=life.sites[id];
    (site.pendingMail??=[]).push(number);
    if(id==='dover'||id==='boulogne')(site.forward??=[]).push(number);
  }
  step(life,t){
    for(const [i,v] of this.groups.entries()){
      const other=this.groups[1-i];
      v.warehouse=v.age>=110&&v.age<180&&!!life.civil?.offline.has('wharf');
      if(v.warehouse||v.distress||v.hulls.some(q=>q.disabled)){v.waiting=true;continue}
      // Berth and pilot are shared. Wait clear of the outgoing lane.
      if(!v.age&&other.age<166)continue;
      if(v.age===110&&(life.closed?.('dover',t)||(other.age>110&&other.age<204))){
        if(!v.waiting)life.event('Конвой № '+v.number+' · рейд закрыт. Ждут сигнала из Дувра.');
        v.waiting=true;continue;
      }
      v.waiting=false;
      const p=++v.age;
      if(p===360){
        // The ocean leg is off the chart. The manifest of the next
        // sailing is independent of the cargo landed in the strait.
        v.age=0;v.number+=2;v.incoming=0;v.outgoing=v.landed=0;
        for(const q of v.hulls){
          q.outgoing=0;q.incoming=q.lost?0:Math.min(2,8-this.store[i]-v.incoming);v.incoming+=q.incoming;
        }
      }
      if(p===44)life.event('Маяк Уайта · видим конвой № '+v.number+'. '+v.from+' · '+v.goods+'.');
      if(p===100&&!v.lostEscort)life.event('Эсминец «'+v.escort+'» передал конвой № '+v.number+' рейдовому буксиру и остался у входа в пролив.');
      if(p===203&&!v.lostEscort)life.event('«'+v.escort+'» снова в строю. Конвой № '+v.number+' взял курс на запад.');
      if(p===128){
        life.event('С конвоя № '+v.number+' доставили мешки писем. В Дувре открыли сортировку.');
        this.pouch(life,'dover',v.number);
        this.eastbound.push(v.number);
      }
      if(p===140)life.event('Дувр · «'+v.names.join('» и «')+'» у Западного мола.');
      if(p===156){
        this.store[i]+=v.incoming;this.received+=v.incoming;
        life.event('Таможня Дувра · '+v.goods+' · принято партий '+v.incoming+'.');
        v.landed=v.incoming;v.incoming=0;for(const q of v.hulls)q.incoming=0;
      }
      if(p===159){
        v.outgoing=0;
        for(const q of v.hulls){
          q.outgoing=!q.lost&&life.ledger.spares-v.outgoing>3?1:0;v.outgoing+=q.outgoing;
        }
        life.ledger.spares-=v.outgoing;this.shipped+=v.outgoing;
      }
      if(p===180)life.event('Конвой № '+v.number+' · обратная почта'+(v.outgoing?' и запчасти × '+v.outgoing:'')+' ушли на запад.');
    }
    const time=t+life.origin-(life.coaster?.delay||0);
    const visit=coasterVisitAt(time);
    const age=time-visit.start;
    if(!life.coaster?.disabled&&!visit.port&&age>=11&&age<12&&this.eastbound.length){
      this.aboard=this.eastbound;this.eastbound=[];
    }
    if(!life.coaster?.disabled&&visit.port&&age>=visit.inspection+8&&age<visit.inspection+9&&this.aboard.length){
      for(const number of this.aboard)this.pouch(life,'boulogne',number);
      this.aboard=[];
      life.event('Булонь · почта с запада принята. Дальше письма пойдут на «Фитиле».');
    }
    for(const [id,site] of Object.entries(life.sites)){
      // Wait until the relief has actually reached the work station.
      if(site.pendingMail?.length&&t%90>=33&&t%90<46&&(!site.letter||t-site.letter.time>=18)){
        site.letter={time:t,watch:Math.floor(t/180)%4,number:site.pendingMail.shift()};
        this.reading={id,...site.letter};
      }
    }
    // The customs shed is not the canteen. Release only against demand.
    if(t%15===0&&life.sites.dover.food<9){
      const i=this.store[0]>=this.store[1]?0:1;
      const lots=Math.min(2,this.store[i],life.space('dover','food'));
      if(lots>0){
        this.store[i]-=lots;this.issued+=lots;life.sites.dover.food+=lots;
        life.event('Дувр · в столовую отправлены '+voyages[i].goods+' × '+lots+'.');
      }
    }
  }
}

// Local coordinates of the Dover quay. Time knots include altitude so
// the last descent happens outside the crane span. Use the same path for
// the pilot book, the moving ships and the weather chart.
const knots=[
  [0,5030,295,-2750],[28,3430,240,-1720],[48,2510,205,-1260],
  [70,1560,203,-966],[89,755,178,-1095],[103,186,121,-835],
  [110,10,89,-680],[118,-75,84,-525],[126,-87,51,-352],
  [134,-65,-2,-154],[140,-63,-2,-117],
];
function slope(i,k,points){
  if(i===points.length-1)return 0;
  const a=points[Math.max(0,i-1)],b=points[i+1];
  if(points===knots&&i===knots.length-2&&k===2)return 0;
  return (b[k]-a[k])/(b[0]-a[0]);
}
function path(t,k,points=knots){
  const i=Math.max(0,points.findIndex(b=>b[0]>=t)-1);
  const a=points[i],b=points[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h);
  return a[k]+(b[k]-a[k])*ease(u)+h*u*(1-u)*((1-u)*slope(i,k,points)-u*slope(i+1,k,points));
}
export function convoyPose(age,index,pos){
  const outward=age>180;
  const t=outward?Math.max(0,140-(age-180)*.9):Math.min(140,age);
  const open=ease((128-t)/22),lane=outward?ease((131-t)/20):0;
  const angleT=Math.min(124,t);
  const bearing=Math.atan2(path(angleT+.2,3)-path(angleT,3),path(angleT,1)-path(angleT+.2,1));
  const yaw=Math.PI/2+(bearing-Math.PI/2)*ease((132-t)/8);
  const turn=outward?ease((131-t)/8):0;
  // Fall into line as the ships slow down. The homebound ships keep
  // their relative order while they turn clear of the quay.
  const behind=index*94,across=index*open*48;
  pos.set(path(t,1)+behind*Math.cos(yaw)-across*Math.sin(yaw)-lane*174,
    path(t,2)+index*open*14+lane*64,
    path(t,3)-behind*Math.sin(yaw)-across*Math.cos(yaw));
  return yaw+Math.PI*turn;
}

// The harbour tug takes over at the outer roads. The escort stays aloft
// outside the freight lane until the last ship has turned for the west.
// Positions use the same local quay frame and port clock as the merchants.
const watch=[
  [94,487,185,-1126],[100,231,173,-986],[110,-85,192,-851],
  [123,-390,218,-747],[141,-458,241,-1030],[159,-120,254,-1240],
  [175,144,227,-953],[188,26,169,-543],[195,-156,144,-407],
  [200,-269,129,-459],[204,-299,151,-557],
];
export function escortPosition(age,pos){
  const yaw=convoyPose(age,0,pos),across=age<180?-108:108;
  const x=pos.x-14*Math.cos(yaw)+across*Math.sin(yaw);
  const z=pos.z+14*Math.sin(yaw)+across*Math.cos(yaw);
  const blend=ease((age-94)/6)*ease((204-age)/4);
  if(!blend){pos.set(x,pos.y+24,z);return}
  pos.set(x+(path(age,1,watch)-x)*blend,
    pos.y+24+(path(age,2,watch)-pos.y-24)*blend,
    z+(path(age,3,watch)-z)*blend);
}

export function escortDuty(v){
  if(v.lostEscort)return 'Эсминец потерян · идут без охранения';
  if(v.distress)return 'Авария на борту · конвой ждёт';
  if(v.waiting)return 'Ждёт с конвоем открытия рейда';
  return v.age<94?'Идёт впереди сухогрузов':v.age<110?'Передаёт караван буксиру':
    v.age<180?'Дозор на внешнем рейде':v.age<203?'Встречает караван из Дувра':'Ведёт караван на запад';
}

// Short excerpts for the individual worker camera. The two ocean routes
// carry different news and the next watch receives the next letter.
const letters={
  dover:['Все шесть саженцев живы. Седьмой оказался метлой.','Твой свитер добрался. Капитан носит его поверх мундира.','Горшки привяжи. Прошлый сад ушёл с первым шквалом.','Сын выучился вязать сети. Первая висит в рамке.'],
  mine:['В кармане пальто семечки. Посади их у окна, а не в шахте.','Ждём тебя к зиме. Дома уже пахнет яблоками.','Твои часы идут. Правда, по времени Дувра.','Трески больше не шли. Дядя устроился на промысел.'],
  boulogne:['Вышли рисунок мельницы. Малая думает, что она летает сама.','Хлеб от вас дошёл тёплым. Как вам это удаётся?','Наша лавка теперь выше облаков. Вывеску видно из Дьепа.','Пекарь просит рецепт. Я написал ему одно слово — терпение.'],
  rig:['На первом дереве уже три апельсина. Один оставили тебе.','Папа, я научилась узнавать твою вышку по огням.','Твой цветок зацвёл. Мама говорит, от машинного масла.','Послали шерстяные носки. На этот раз оба левые.'],
};
export function letterText(id,letter){
  return letters[id][(letter.number-17)%4];
}
