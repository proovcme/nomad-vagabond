import {orders,watchAt} from './duty.js';
import {sample,setPressure} from './capsule.js';
import {steer,crab} from '../sim/autopilot.js';
import {avoid} from './lookout.js';
import {Traffic} from './contacts.js';
import {equip,order,handleLanding,manualContact,clearance} from './airfield.js';
import {clip,wrap,bearing,range,station,hullState,navigate,pilot,flyWing,approach,tension} from '../sim/cloudOcean.js';
import {register,dive,airborne,rail,wings} from './register.js';

const point=(x,y,z,yaw=0,speed=0)=>({x,y,z,yaw,speed});
export const pi=Math.PI;
export const cradle={hook:'covert',mail:'mayo',sail:'tug',besson:'surcouf'};
const lanes={mayo:[535,212],covert:[585,178],tanker:[600,310],tug:[485,255],geddes:[740,412]};
export const trackCentre=point(180,42,340),tower=point(-262,6,365),hangar=point(-216,79,-78);
const quay=point(0,-54,0);
const rescueBoat=id=>id==='diver'||id==='rescue';
export class Expedition{
  constructor(life){
    this.life=life;this.fleet={};this.time=0;this.notice='';this.until=0;
    this.background={x:0,y:0,z:0,storm:0};this.top=-135;this.home=point(-520,-112,-480);
    this.wreck=point(-293,-213,36);this.whale=point(-191,-231,198);
    this.mines=[point(-154,-137,-66)];this.fix=false;this.crew=12;this.saved=0;
    this.tags=0;this.patients=0;this.repaired=false;this.survey=false;
    const berths={diver:[54,-63,31],rescue:[-8,-81,112],hospital:[-105,-44,93],dock:[0,-54,0],
      runner:[-121,-156,176],miner:[-60,-120,-65],sweep:[22,-104,-80],ramp:[112,-51,-47],
      liner:[150,-24,96],whale:[-26,-160,231],fitter:[-92,-28,8]};
    for(const [id,[title,len,m,speed]] of Object.entries(register)){
      const a=this.fleet[id]={...hullState(point(...(berths[id]||[0,0,0])),m,speed),id,title,len,
        sector:0,answer:0,accepted:0,goal:null,linked:!!cradle[id],travel:0,open:false,level:0,load:0,manual:false,leg:0,trimLoad:0,transfer:0,rollRate:0};
      if(airborne(id))equip(a);
      if(lanes[id]){a.speed=speed;a.throttle=.72;this.orbit(a,0)}
      if(rail(id))this.railStep(a,0);
    }
    const f=this.fleet;
    f.runner.payload=2400;f.ramp.payload=4600;f.tanker.payload=1800;f.mayo.payload=f.mail.mass;
    f.geddes.payload=24000;f.miner.load=4;f.diver.yaw=bearing(f.diver,this.wreck);
    f.sail.linked=false;f.sail.towed=true;f.sail.out=45;
    Object.assign(f.sail,this.pad('sail'));
    this.boats=Object.values(f);
    this.dependents=Object.keys(cradle).map(id=>f[id]);
    this.traffic=new Traffic(this.boats);
    this.select('diver');
    this.step(0);
  }
  get wind(){return this.simBoat?.air||this.a?.air||this.background}
  get power(){return this.life.grid.power('yard','works','repair')!==false&&!this.life.closed?.('yard',this.life.now)}
  get store(){return this.life.renewal.store}
  select(id){
    if(this.id!==id)this.fleet[id].capsule=null;
    this.id=id;this.a=this.fleet[id];this.until=0;
  }
  log(msg,report=false){
    this.notice=msg;this.until=this.time+4;
    if(report){this.life.event('Глубинная служба · '+msg);this.life.meridian?.post(this.life.now,'Нижний рейд',msg)}
  }
  orbit(a,h){
    const [r,y]=lanes[a.id];
    if(h&&airborne(a.id)){
      const hold=a.id==='tanker'?a.open:a.id==='mayo'?this.fleet.mail.goal==='home':a.id==='tug'&&this.fleet.sail.goal==='home';
      if(hold){
        a.steady??=a.yaw;
        steer(a,this.wind,h,register[a.id][5],wings[a.id],false,a.steady,y,a.cruise);
      }else{
        a.steady=null;
        this.circle(a,0,0,r,y,a.cruise,h);
      }
      return;
    }
    a.leg+=a.speed*h/r;
    const u=a.leg+y;
    Object.assign(a,point((a.cx||0)-r*Math.sin(u),a.alt??y,(a.cz||0)-r*Math.cos(u),wrap(u),a.speed));
    if(this.traffic&&h){
      if(!(a.checkAt>this.time)){
        const lead=u+6*a.speed/r;
        avoid(this.traffic,a,point((a.cx||0)-r*Math.sin(lead),a.alt??y,(a.cz||0)-r*Math.cos(lead)),this.time,true);
      }
      const dy=(a.detour?a.detour.y-a.y:0)-(a.offset||0);
      a.offset=(a.offset||0)+clip(dy,-6*h,6*h);
      a.y+=a.offset;
    }
    a.turn=a.speed/r;
    a.bank=a.id==='covert'?0:-Math.atan(a.speed*a.speed/(9.81*r));
  }
  pad(id){
    const f=this.fleet;
    if(id==='besson')return this.home;
    if(id==='mail')return station(f.mayo,-1,4.8,0);
    if(id==='sail')return station(f.tug,55,-4,0);
    if(id==='hook')return station(f.covert,6,12.98+6*f.covert.level,0);
    if(id==='fuel')return station(f.tanker,17,-4,0);
    return station(f.covert,6,18.98,0);
  }
  railStep(a,h){
    const car=a.id==='phare',shed=a.id==='shed';
    const dir=wrap(Math.atan2(this.wind.z,-this.wind.x)+pi);
    if(shed){
      Object.assign(a,{x:hangar.x,y:hangar.y,z:hangar.z});
      a.error=wrap(dir-a.yaw);
      const drive=this.power&&!a.level?(a.manual?a.rudder:clip(a.error*3,-1,1)):0;
      a.turn+=h*(drive*.12-.9*a.turn);
      a.yaw=wrap(a.yaw+a.turn*h);a.speed=a.turn*52;
      if(this.power)a.level=clip(a.level+h*(a.open?1:-1)*.18,0,1);
      return;
    }
    const slope=car?.083:0,r=car?38:123;
    const drive=car||this.power;
    const force=drive?a.throttle*(car?3:2.1):0;
    const drag=a.speed*Math.abs(a.speed)*(car?.01:.0011);
    a.speed=clip(a.speed+h*(force-drag-(car?Math.sign(a.speed)*slope*9.81:0)),-8,47);
    if(a.open||!drive||car&&Math.abs(a.speed)<.1&&!a.throttle)a.speed-=clip(a.speed,-4*h,4*h);
    a.travel+=h*a.speed;
    if(car&&(a.travel<0||a.travel>=r*12*pi)){a.travel=clip(a.travel,0,r*12*pi);a.speed=0}
    const u=a.travel/r,c=car?tower:trackCentre;
    a.x=c.x-r*Math.sin(u);a.z=c.z-r*Math.cos(u);a.y=c.y+a.travel*slope;
    a.yaw=wrap(u);a.pitch=car?-Math.atan(slope):0;a.bank=-Math.atan(a.speed*a.speed/(r*9.81));
  }
  get target(){
    const a=this.a,f=this.fleet;
    if(a.load&&rescueBoat(a.id))return station(f.hospital,0,0,a.id==='rescue'?21:-21);
    switch(a.id){
      case 'diver':case 'rescue':return this.wreck;
      case 'whale':return this.whale;
      case 'sweep':return this.mines[0]||quay;
      case 'fitter':return station(f.dock,-33,6,-24);
      case 'ramp':return station(f.dock,26,6,-25);
      case 'liner':return station(f.dock,0,15,51);
      default:return station(f.dock,0,6,25);
    }
  }
  get radio(){
    const a=this.a,p=this.wreck,b=this.fleet.dock;
    const distance=Math.hypot(range(a,p),p.y-a.y);
    const strength=1/(1+(distance/650)**2)*(1-.47*this.wind.storm);
    const u=bearing(a,p),v=bearing(b,p);
    const cross=Math.sin(v-u);
    if(Math.abs(cross)<.03||!this.power||strength<.14)return {strength,u};
    const along=((b.z-a.z)*Math.cos(v)+(b.x-a.x)*Math.sin(v))/-cross;
    return {strength,u,fix:station({...a,yaw:u},-along,p.y-a.y,0)};
  }
  get near(){
    const a=this.a,p=this.target;
    return range(a,p)<30&&Math.abs(a.y-p.y)<15&&Math.abs(a.climb)<4&&Math.abs(a.speed)<6;
  }
  get action(){
    const a=this.a;
    if(a.landing?.phase==='park')return a.id==='sail'?'Лебёдка':'Разбег';
    if(['diver','rescue'].includes(a.id))return !this.fix?'Пеленг':a.load?'Передать людей':'Поднять людей';
    if(a.id==='besson')return a.linked?(this.ready?'Взлететь':'Выпуск Besson'):'Снимок';
    if(a.id==='mail'&&!a.linked)return 'К носителю';
    if(a.id==='mayo'&&!this.fleet.mail.linked)return 'Вызвать Mercury';
    if(a.id==='hook'&&!a.linked)return a.landing.armed?'Убрать гак':'Выпустить гак';
    if(a.id==='sail'&&!a.towed)return 'Подхват';
    if(a.id==='runner')return a.payload?'Сдать груз':'Погрузить';
    if(a.id==='geddes')return a.payload?'Выгрузить':'Вернуть груз';
    return register[a.id][4];
  }
  work(){
    const a=this.a,f=this.fleet,s=this.store;
    const slow=()=>this.log('Подведите борт ближе и сбросьте ход до 5 м/с');
    switch(a.id){
      case 'rescue':case 'diver':
        if(!this.fix){
          const q=this.radio;
          if(!q.fix)return this.log(!this.power?'Вторая рамка без тока · нужна авиаразведка':'Слабая засечка. Смените курс или вызовите Besson.');
          this.fix=true;
          return this.log('«Ландыш» · 12 живых · пересечение пеленгов в '+Math.round(range(a,q.fix))+' м',true);
        }
        if(!this.near)return slow();
        if(a.load){
          this.patients+=a.load;a.load=0;a.payload=0;
          // The receiving crew takes a line. Release the old pilot order
          // and extinguish the search light once the stretchers are off.
          a.goal=null;a.manual=false;a.lamp=false;a.detour=null;
          a.speed=a.climb=a.throttle=a.rpm=a.trim=a.turn=a.rudder=0;
          a.answer=a.sector=a.accepted=0;
          return this.log('Люди на «Сестре». Перейдите в госпиталь.',true);
        }
        if(!this.crew)return this.log('Шлюпки пусты. На передатчике по-прежнему тёплые лампы.');
        if(!a.lamp)return this.log('Включите прожектор, шлюпок не видно');
        a.lifted=this.time;a.load=Math.min(a.id==='diver'?6:12,this.crew);this.crew-=a.load;a.payload=a.load*85;
        return this.log('Поднято '+a.load+' · держите курс к «Сестре»',true);
      case 'hospital':
        if(!this.patients)return this.log('Санитары ждут шлюпку с «Ландыша»');
        if(!this.life.sites.dover.food)return this.log('Нужен провиант из Дувра');
        this.life.sites.dover.food--;this.saved+=this.patients;this.patients=0;
        return this.log(this.saved===12?'Все спасены. «Ландыш» снова зовёт. Теперь из-под Дувра.':'В лазарете '+this.saved+' · выдано питание',true);
      case 'runner':
        if(!this.near)return slow();
        if(!this.power)return this.log('На молу нет тока');
        if(a.payload){s.fuel+=2;a.payload=0;this.life.logistics.record('Нижний рейд · две партии топлива на мол');return this.log('Сданы две партии топлива',true)}
        if(s.fuel<2)return this.log('Нет двух партий топлива');
        s.fuel-=2;a.payload=2400;return this.log('Две партии в трюме');
      case 'dock':{
        const b=Object.values(f).find(v=>v!==a&&!rail(v.id)&&!airborne(v.id)&&range(v,a)<58&&Math.abs(v.y-a.y)<25&&(v.health<.999||v.charge<85||v.blows<2));
        if(!b)return this.log('Жду аварийный борт в радиусе 58 м');
        if(!this.power||!s.parts)return this.log('Нужны ток и узлы с мола');
        s.parts--;b.health=1;b.charge=100;b.blows=2;a.open=true;return this.log('Док выпустил '+b.title,true);
      }
      case 'miner':
        if(!a.load)return this.log('Магазин пуст');
        this.mines.push(station(a,a.len*.6,-2,0));a.load--;return this.log('Мина за кормой · осталось '+a.load);
      case 'sweep':a.open=!a.open;return;
      case 'ramp':
        if(!this.near)return slow();
        if(a.payload){a.payload=0;a.open=true;s.parts++;return this.log('Тягач на причале · узел передан мастерской',true)}
        return this.log('Транспорт пуст');
      case 'liner':
        if(!this.near)return slow();
        if(!a.load&&!this.life.sites.dover.food)return this.log('Гости ждут провизию');
        if(!a.load)this.life.sites.dover.food--;
        a.load=a.load?0:32;a.payload=a.load*80;return this.log(a.load?'32 пассажира. Буфет открыт.':'Пассажиры сошли');
      case 'fitter':
        if(!this.near)return slow();
        if(this.repaired)return this.log('Винт исправен');
        if(!s.parts||!this.power)return this.log('Нужны ток и запасная лопасть');
        s.parts--;this.repaired=true;f.dock.health=1;return this.log('Опорный винт дока снова в строю',true);
      case 'whale':
        if(range(a,this.whale)>64||Math.abs(a.y-this.whale.y)>35)return this.log('Подведите судно к стаду на 60 м');
        if(this.tags)return this.log('Передатчик уже работает');
        this.tags++;return this.log('Метка № 1 · киты уходят против ветра',true);
      case 'ball':case 'phare':a.open=!a.open;if(a.open)a.throttle=0;return;
      case 'shed':
        if(!a.open&&(Math.abs(a.error)>.09||Math.abs(a.turn)>.02))return this.log('Совместите ворота с ветром и остановите поворот');
        a.open=!a.open;return;
      case 'covert':a.open=!a.open;return;
      case 'tanker':a.open=!a.open;return;
      case 'geddes':a.payload=a.payload?0:24000;return;
      case 'mayo':case 'mail':
        if(!f.mail.linked){f.mail.goal='home';return this.log('Mercury идёт на сближение')}
        if(f.mayo.speed<40)return this.log('Для разделения наберите 40 м/с');
        f.mayo.payload=0;this.select('mail');this.release(f.mail);return;
      case 'besson':
        if(a.linked){
          if(!this.ready){this.launch=true;return this.log('«Сюркуф» всплывает и выдаёт самолёт')}
          this.release(a);return;
        }
        if(range(a,this.wreck)>260||a.y<this.wreck.y||a.y>100)return this.log('Снимайте над сигналом ниже 100 м');
        this.survey=this.fix=true;return this.log('На снимке шлюпки. Передал координаты лодке.',true);
      case 'hook':
        if(a.linked){if(f.covert.level<.99)return this.log('Сперва поднимите лифт Коверта');this.release(a);return}
        return order(this,a,'hook');
      case 'tug':case 'sail':
        if(f.sail.towed){f.sail.towed=false;f.sail.manual=true;return this.log('Планер отцеплен')}
        return this.capture(f.sail);
    }
  }
  release(a){
    a.linked=false;a.manual=true;a.throttle=.6;a.climb=3;a.speed=Math.max(a.speed,35);a.trim=clip((2*a.mass*9.81/(1.225*a.speed*a.speed*register[a.id][5])-.548)/1.188,-.45,.55);a.y+=1;
    this.log('Свободный полёт · для возврата дайте заход');
  }
  capture(a){
    if(a.id==='hook'||a.id==='besson')return;
    if(!approach(a,this.pad(a.id),this.wind).ready)return this.log('Не совпали курс, скорость или высота');
    if(a.id==='sail'){a.towed=true;a.prev=undefined}
    else a.linked=true;
    a.goal=null;a.manual=false;a.climb=a.throttle=0;a.bank=0;a.trim=0;a.rudder=0;
    if(a.id==='mail')this.fleet.mayo.payload=a.mass;
    this.log('Принят на борт · '+a.title,true);
  }
  command(k){
    const a=this.a,id=a.id,plane=airborne(id);
    this.until=0;
    if(plane&&['baro','baro+','baro-'].includes(k)){setPressure(a,this.wind,k);return}
    if(plane&&k==='hold'&&!a.linked&&!a.towed&&a.landing.phase==='free'){
      if(a.goal==='hold'){a.goal=null;a.manual=true;return}
      a.manual=false;a.goal='hold';a.course=a.yaw;a.levelOff=a.y;a.setSpeed=a.speed;a.servo=0;
      return;
    }
    if(a.goal==='hold'&&['port','starboard','higher','lower','fast','slow'].includes(k)){
      if(k==='port'||k==='starboard')a.course=wrap(a.course+(k==='port'?-1:1)*pi/18);
      if(k==='higher'||k==='lower')a.levelOff=clip(a.levelOff+(k==='higher'?25:-25),-310,1200);
      if(k==='fast'||k==='slow')a.setSpeed=clip(a.setSpeed+(k==='fast'?5:-5),20,a.cruise*1.35);
      return;
    }
    if(order(this,a,k))return;
    if(k==='work')return this.work();
    if(k==='lamp'){if(rail(id)||plane||id==='covert')return;a.lamp=a.charge>0&&!a.lamp;return}
    if(k==='home'||k==='route'||k==='fuel'){
      if(a.linked||a.towed)return this.log('Сначала отделитесь от носителя');
      if(k==='home'&&id==='dock')return;
      if(k==='fuel'&&!this.fleet.tanker.open)return this.log('Сначала выпустите рукав на «Водолее»');
      if(!plane&&id!=='covert'&&k==='route'&&!this.fix&&['diver','rescue'].includes(id))return this.log('Сначала возьмите пеленг');
      a.manual=false;a.goal=k==='home'&&!plane?station(this.fleet.dock,0,6,25):k==='route'&&!plane?this.target:k;
      return;
    }
    if(k==='blow'){
      if(!a.blows)return this.log('Баллоны пусты · в док');
      a.blows--;a.ballast=-.14*a.mass;a.trim=1;a.manual=true;a.goal=null;a.charge=Math.max(9,a.charge);return;
    }
    if(a.linked||a.towed)return this.log('Сначала отделитесь от носителя');
    if(id==='geddes'&&k==='balance'){a.transfer=a.payload?0:1;return}
    a.goal=null;a.manual=true;
    if(k==='stop'){a.rudder=a.throttle=a.trim=0;if(rail(id)&&id!=='shed')a.open=true;return}
    if(k==='auto'){
      if(id==='covert'){
        // Keep the new centre of the watch circle after a manual diversion.
        const [radius,y]=lanes.covert;
        a.leg=a.yaw-y;a.cx=a.x+radius*Math.sin(a.yaw);a.cz=a.z+radius*Math.cos(a.yaw);
        a.alt=a.y;a.speed=a.cruise;a.bank=a.pitch=a.climb=0;
      }
      a.manual=false;return;
    }
    const sign=['left','down','less'].includes(k)?-1:1;
    if(k==='more'||k==='less'){
      if(rail(id))a.open=false;
      a.throttle=clip(a.throttle+.2*sign,plane?0:-.6,1);
    }else if(k==='left'||k==='right')a.rudder=clip(a.rudder+sign*(plane?-.25:.25),-1,1);
    else if(k==='fill'||k==='empty')a.ballast=clip(a.ballast+(k==='fill'?1:-1)*.05*a.mass,-.18*a.mass,.24*a.mass);
    else if(k==='up'||k==='down')a.trim=clip(a.trim+sign*.2,-1,1);
  }
  circle(a,x,z,r,y,speed,h){
    const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);
    const course=Math.atan2(dx,dz)+Math.atan2(d-r,r*.27);
    const w=this.wind,heading=crab(course,speed,w);
    const v=speed*Math.cos(heading-course)-w.x*Math.cos(course)+w.z*Math.sin(course);
    const ahead=station({...a,yaw:course},-v*6,y-a.y,0);
    const dest=avoid(this.traffic,a,ahead,this.time,true);
    steer(a,w,h,register[a.id][5],wings[a.id],false,heading,dest.y,speed,v*v/(r*speed));
  }
  guide(a,b,h){
    const w=this.wind,area=register[a.id][5],span=wings[a.id];
    const dest=avoid(this.traffic,a,b,this.time);
    const host=a.goal==='fuel'?this.fleet.tanker:a.goal==='home'?this.fleet[cradle[a.id]]:null;
    let heading=crab(bearing(a,dest),a.cruise,w),speed=a.cruise,lead=0;
    if(host&&dest===b){
      // Pursue a moving station in its air mass. A host on a banked
      // orbit rolls out before contact and holds straight while pumping.
      const k=Math.min(.34,21/Math.max(1,range(a,b)));
      const vx=-b.speed*Math.cos(b.yaw)+(b.x-a.x)*k;
      const vz=b.speed*Math.sin(b.yaw)+(b.z-a.z)*k;
      heading=Math.atan2(vz,-vx);speed=Math.hypot(vx,vz);lead=host.turn;
    }
    steer(a,w,h,area,span,a.id==='sail',heading,dest.y,speed,lead);
  }
  flight(a,h){
    const f=this.fleet,id=a.id;
    if(a.linked){
      Object.assign(a,this.pad(id));a.pitch=a.bank=0;
      if(id==='mail'){
        const m=f.mayo;
        Object.assign(a,station(m,-1,4.8*Math.cos(m.bank),4.8*Math.sin(m.bank)));
        a.bank=m.bank;a.pitch=m.pitch;
      }
      return;
    }
    if(a.towed){
      const tug=f.tug,p=this.pad('sail');
      const length=Math.hypot(tug.x-a.x,tug.y-a.y,tug.z-a.z)-10;
      const pull=tension(length,a.out,(length-(a.prev??length))/Math.max(h,.001));
      a.prev=length;a.pull=pull;
      if(pull>12000){a.towed=false;a.manual=true;this.log('Обрыв буксирного троса');return}
      const angle=wrap(bearing(a,tug)-a.yaw);
      a.rudder=clip(-angle*3,-1,1);
      a.trim=clip((p.y-a.y)*.1-a.climb*.24-.29,-.9,.8);
      a.throttle=0;
      flyWing(a,this.wind,h,register[id][5],pull,wings[id],true);return;
    }
    if(handleLanding(this,a,h))return;
    if(a.goal==='hold'&&a.charge){
      const look=station({...a,yaw:a.course},-a.speed*7,a.levelOff-a.y,0);
      const safe=avoid(this.traffic,a,look,this.time,true);
      const prev=a.y;
      steer(a,this.wind,h,register[id][5],wings[id],id==='sail',crab(a.course,a.setSpeed,this.wind),safe.y,a.setSpeed);
      manualContact(this,a,prev);return;
    }
    if(a.goal==='circle'&&a.charge){
      this.circle(a,this.wreck.x,this.wreck.z,168,-68,37,h);
      return;
    }
    if(a.goal&&a.charge){
      const b=a.goal==='route'?{...this.wreck,y:-68,speed:30}:this.pad(a.goal==='fuel'?'fuel':id);
      this.guide(a,b,h);
      const q=approach(a,b,this.wind);
      if(a.goal==='route'){
        if(q.distance<200&&q.height<75){
          a.goal='circle';a.manual=false;a.leg=bearing(this.wreck,a);this.log('Вижу шлюпки · снимайте!');
        }
      }else if(a.goal==='fuel'){
        if(!f.tanker.open||!f.tanker.payload||a.charge>=99){a.goal=null;a.manual=true;return}
        if(q.ready){
          const kg=Math.min(h*16,f.tanker.payload);f.tanker.payload-=kg;a.charge=Math.min(100,a.charge+kg*.5);
        }
      }else if(q.ready)this.capture(a);
    }else if(!a.manual&&lanes[id])this.orbit(a,h);
    else{
      if(id==='sail')a.throttle=0;
      const prev=a.y;
      flyWing(a,this.wind,h,register[id][5],0,wings[id],id==='sail',clearance(this,a));
      manualContact(this,a,prev);

      if(a.y< -337){
        a.health=.4;a.charge=15;
        if(id==='hook'||id==='besson')order(this,a,'land');
        else if(cradle[id])a.goal='home';
        else{a.manual=false;a.goal=null;a.speed=a.cruise;a.climb=0}
        this.log('Ниже границы · аварийная эвакуация');
      }
    }
  }
  step(h){
    this.time+=h;
    const minute=Math.floor((this.life.now??this.time)*2);
    if(this.minute!==minute){
      this.minute=minute;this.duty=watchAt(minute/2);
    }
    const f=this.fleet,w=this.background;
    this.wreck.x+=h*w.x*.037;this.wreck.z+=h*w.z*.037;
    this.whale.x=-203+84*Math.cos(this.time*.042);this.whale.z=193+67*Math.sin(this.time*.042);
    this.whale.yaw=pi/2-this.time*.042;this.whale.y=-226+16*Math.sin(this.time*.1);
    for(const a of this.boats){
      this.simBoat=a;
      const w=this.wind,top=a.top??this.top;
      if(a.landing){
        if(a.linked||a.landing.phase==='park')a.sortie=null;
        else a.sortie??=this.duty.team;
      }
      if(rail(a.id)){
        if(a.id==='shed'||a.speed||a.throttle)this.railStep(a,h);
      }
      else if(airborne(a.id)&&!cradle[a.id]){
        this.flight(a,h);
        if(a.id==='geddes'){
          // Lateral moment from the unloaded wing. Pumps move the trim
          // mass over time, including while the helmsman holds the circle.
          const offset=(1-a.payload/24000)-a.trimLoad;
          a.trimLoad+=clip(a.transfer-a.trimLoad,-h*.19,h*.19);
          a.rollRate+=h*(1.45*offset-1.6*a.rollRate);
          a.bank+=a.rollRate*h;
        }
      }
      else if(a.id==='covert'){
        a.level=clip(a.level+h*(a.open?1:-1)*.25,0,1);
        if(!a.manual&&f.hook.goal==='land'){
          // Steady the deck on the recovery heading. Rebase the patrol circle
          // continuously so resuming the watch never teleports the carrier.
          a.turn=0;a.x-=Math.cos(a.yaw)*h*a.speed;a.z+=Math.sin(a.yaw)*h*a.speed;
          a.cx=a.x+lanes.covert[0]*Math.sin(a.yaw);a.cz=a.z+lanes.covert[0]*Math.cos(a.yaw);
        }else if(!a.manual)this.orbit(a,h);
        else navigate(a,w,h,top,false,orders(a,h,this.duty));
      }else if(!airborne(a.id)){
        if(a.goal)pilot(a,avoid(this.traffic,a,a.goal,this.time),top,w);
        if(a.manual||a.goal){
          navigate(a,w,h,top,dive(a.id),orders(a,h,this.duty));
          if(a.goal&&range(a,a.goal)<15&&Math.abs(a.y-a.goal.y)<5&&Math.abs(a.speed)<2){
            a.goal=null;a.manual=false;a.speed=a.climb=a.rudder=a.throttle=a.trim=a.turn=a.bank=a.pitch=0;
          }
        }
        if(a.id==='dock'&&!this.repaired)a.health=.74;
        if(a.lamp&&!a.manual&&!a.goal){a.charge=Math.max(0,a.charge-.19*h);if(!a.charge)a.lamp=false}
        if(rescueBoat(a.id)||a.id==='runner'||a.id==='sweep'){
          for(let i=this.mines.length-1;i>=0;i--){
            const m=this.mines[i],clear=a.id==='sweep'&&a.open;
            if(range(a,m)<(clear?32:10)&&Math.abs(a.y-m.y)<(clear?22:7)){
              this.mines.splice(i,1);
              if(!clear)a.health*=.51;
              this.log(clear?'Трал поднял мину':'Удар по корпусу · в док',true);
            }
          }
        }
      }
    }
    for(const a of this.dependents){this.simBoat=a;this.flight(a,h)}
    this.simBoat=null;
    this.traffic.step(this,h);
    if(airborne(this.id)&&h)sample(this.a,this.wind,h);
  }
  update(dt){
    const n=Math.ceil(dt*30);
    for(let i=0;i<n;i++)this.step(dt/n);
  }
}
