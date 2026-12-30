import {Horizon} from './horizon.js';
import {Turnaround,belt} from '../sim/turnaround.js';
import {signed} from '../sim/sight.js';
import {Wave} from './wave.js';
import {ListeningWatch,approach} from './listening.js';
import {plot} from './plot.js';
import {Lookout} from './helicopter.js';
import {Service,clamp,smooth} from '../rail/dispatch.js';

const handoverSeconds=27;

// All times are on the same clock as the chalk train and port weather.
export class Raid{
  constructor(life){
    this.horizon=new Horizon();this.service=new Turnaround();this.lightUntil=0;
    this.life=life;this.fort=life.logistics.forts[2];this.branch=life.logistics.routes.find(q=>q.key==='chalkCoastRail');
    this.wave=null;this.stations=[];this.scout=new Lookout();this.watch=new ListeningWatch(this);this.night=false;
    this.car=new Service([{name:'Депо',x:0},{name:'Батарея',x:154}],{limit:14});
    this.car.auto=false;this.age=-1;this.sequence=0;this.next=424;
    this.contact=null;this.darken=false;this.auto=true;this.rounds=6;this.cool=0;this.repair=0;this.storm=0;
    this.rdf=false;this.dial=-65;this.sense=false;this.leader={};
    this.bursts=[];this.flight=[];this.note='Дежурная смена. Выберите сценарий или дождитесь налёта.';
  }
  get stores(){return this.life.districts?.rows.find(r=>r.n.id==='boulogne')}
  get dim(){return this.horizon.obscure||!!(this.active&&(this.alert||this.darken)&&!this.result)}
  get lights(){return this.stores?.live&&this.service.lamps&&(!this.dim||this.lightUntil>this.life.now)}
  get lineStatus(){
    const crew=this.service;
    if(crew.busy)return crew.status;
    if(this.active&&(!this.wave?.combat?.spectator||this.result)){
      if(this.result)return 'Смена сдаёт пост · '+Math.ceil(handoverSeconds-(this.age-this.result))+' с';
      const a=this.wave?.combat?.a;
      return a&&!a.landed&&!a.loss?'И-16 на задании':'Ждём отбоя';
    }
    return !crew.filled&&!this.life.sites?.boulogne.fuel?'Ждём горючее · «Фитиль»':crew.status;
  }
  serviceStep(dt){
    const c=this.wave?.combat,crew=this.service;
    if(c&&!c.received&&(c.a.loss||c.a.landed)){
      c.received=true;
      const lost=!!c.a.loss;
      crew.receive(c.a.damage.hits,belt-c.ammo,lost,lost?0:c.tie.d,lost?0:c.tie.side);
      crew.turn=lost?0:signed(c.a.heading-this.field.heading);
      this.reportLine(lost?'Выкатить запасной борт':'Осмотр · пробоин '+c.a.damage.hits+' · расход '+c.shots);
    }
    if(!crew.busy)return;
    const before=crew.block;
    crew.step(dt,this.stores,this.life.sites.boulogne);
    if(!crew.busy||crew.block&&before!==crew.block)this.reportLine(crew.status);
  }
  reportLine(text){
    this.life.sim?.report('defence','boulogne','Булонь · И-16',text,'Стоянка',undefined,'apron');
  }
  get active(){return this.age>=0}
  get live(){return this.life.grid.power('dover','guard','guard/dover')}
  get armed(){return !!this.fort.reserve&&!this.fort.dark}
  get eta(){return Math.max(0,Math.ceil(this.strike-this.age))}
  get gate(){return this.low&&this.scout.height<45?13:0}
  get visual(){return this.active&&!this.night&&this.age>=this.gate+4+(this.life.soundingUntil>this.life.now?0:this.storm*6)}
  get echo(){return this.active&&this.live&&this.watch.high}
  get distance(){return Math.abs(this.strike-this.age)*34}
  // Two crossed receiving pairs feed the goniometer. The indicated
  // bearing is local to the array. Only the approaching sector is used.
  get bearing(){
    if(!this.active)return 0;
    const p=this.position(0,this.leader);
    return Math.atan2(p.x+141,p.z-27)*180/Math.PI;
  }
  get residual(){return Math.abs(Math.sin((this.bearing-this.dial)*Math.PI/180))}
  get amplitude(){return this.rdf&&this.sense?this.residual:1}
  get balanced(){return this.sense&&this.echo&&this.residual<.055}
  get ready(){return this.car.x>116&&this.car.speed<.5}
  get repelled(){return this.flight.filter(f=>f.turn!=null).length}
  get load(){return (this.active?5:0)+(this.watch.motor?1:0)+(this.night&&this.watch.channel?1:0)}
  post(message){
    this.note=message;this.life.event('ВНОС · '+message);this.life.meridian.post(this.life.now,'Пост «Иголка»',message);
  }
  start(low,manual,night=false,wave=false){
    if(this.active)return;
    this.rdf=this.sense=false;this.dial=-65;
    const warned=this.horizon.phase==='incoming';
    this.horizon.phase=this.horizon.text='';
    this.darken=warned;
    this.watch.clear();this.night=night;
    this.watch.message='Отметки идут по телефону';
    // A multi-sector sortie uses radio control at any hour. Only the
    // explicitly requested night-watch exercise owns the clock override.
    this.restoreClock=night&&!wave&&!this.life.grid.nightTest;
    if(this.restoreClock)this.life.grid.command('night');
    this.contact=null;this.plots=[];this.age=0;this.low=low;this.sequence++;this.strike=night?100:low?51:72;
    this.tracked=this.known=this.alert=this.damage=false;this.launch=null;this.bursts=[];
    this.auto=!manual;this.flight=Array.from({length:low?2:3},()=>({turn:null}));
    this.post(wave?'Три налёта. «Сова», принять наведение с земли.':night?'Ночная смена. Сверьте Денж и CHL в фильтрационной комнате.':low?'Слышен гул под облачной грядой. У трубы ВНОС двое.':'У берега появилась группа. Снимите отметку дальности.');
  }
  dispatch(){
    const d=this.car;
    if(d.at&&d.index===1)return;
    d.auto=true;d.hold=false;d.wait=6;
  }
  command(k){
    if(k==='runwayLights'){
      this.service.lamps=this.dim?!(this.lightUntil>this.life.now&&this.service.lamps):!this.service.lamps;
      this.lightUntil=this.dim&&this.service.lamps?this.life.now+45:0;
      return;
    }
    if(k==='handPump'){this.service.hand=!this.service.hand;return}
    const battle=this.wave?.combat;
    if(k==='duel'&&battle&&!battle.returning){
      battle.duel=!battle.duel&&!battle.opponent.down;
      this.watch.nextCall=this.age;this.watch.due=null;
      battle.say(battle.duel?'Цель · Ястреб':'Цель · Вороны');return;
    }
    if(battle&&k==='gear'){
      if(!battle.a.ground)battle.a.gear=!battle.a.gear;
      return;
    }
    if(battle&&k==='return'){
      if(battle.returning&&this.wave.open.length){
        battle.returning=false;battle.leg=null;this.watch.nextCall=this.age;
      }else battle.home();
      return;
    }
    if(k.startsWith('observe:')){
      this.siteId=k.slice(8);
      if(battle?.spectator)this.wave.select(this.wave.groups.findIndex(g=>g.goal.row.n.id===this.siteId));
      return;
    }
    if(k.startsWith('civil:')){this.life.civil?.command(k.slice(6));return}
    if(k==='civilRaid'&&this.life.civil?.current.navy?.active)return;
    if((k==='watchRaid'||k==='civilRaid'&&this.life.civil)&&this.field&&!this.active&&this.stations.length){
      this.start(true,true,true,true);
      const plan=k==='civilRaid'?this.life.civil.plan():null;
      this.wave=new Wave(this,this.stations,this.field,plan);
      const c=this.wave.combat;
      c.spectator=true;c.received=true;c.a.landed=true;
      this.siteId=plan?.[0].target||'boulogne';return;
    }
    if(k==='sortie'&&battle?.spectator&&this.active&&!this.result){
      if(this.service.launch(this.life.sites.boulogne))battle.scramble();
      return;
    }
    if(k==='wingRaid'||k==='sortie'){
      if(k==='sortie'&&!this.field)return;
      if(this.active||!this.stations.length)return;
      const depot=k==='sortie'&&this.life.sites?this.life.sites.boulogne:this.life.logistics.airfield;
      if(k==='sortie'){
        if(!this.service.launch(depot)){this.watch.message=this.lineStatus;return}
      }else{
        if(!depot.fuel){this.watch.message='Дувр · нет горючего';return}
        depot.fuel--;
      }
      this.start(true,true,true,true);
      this.siteId='boulogne';this.wave=new Wave(this,this.stations,k==='sortie'?this.field:null);
      return;
    }
    if(this.wave&&k==='nextRaid'){
      this.wave.next();
      if(battle?.spectator)this.siteId=this.wave.chosen.goal.row.n.id;
      return;
    }
    if(this.wave&&k==='takeRaid'){
      const g=this.wave.chosen;
      if(g.pending)this.wave.accept(g.id,g.pending.to.row);
      return;
    }
    if(k==='controls'||k==='repeatCall'){
      const w=this.watch,a=w.pilot;
      if(!a||a.loss||this.result)return;
      if(k==='controls'){a.manual=!a.manual;a.release();if(battle){battle.trigger=false;a.brake=false}if(!a.manual&&!this.wave){a.pitch=0;a.speed=65;a.throttle=.6}}
      else if(this.wave?this.wave.connected:w.link)w.voice++;
      return;
    }
    if(k==='nightRaid'){this.start(true,true,true);return}
    if(['scan','focusEar','hornLeft','hornRight','mergePlot','guide','holdCourse','port10','star10','radioLink'].includes(k)){
      this.watch.command(k);return;
    }
    if(this.night&&['practice','plot','phone','scramble','salvo'].includes(k))return;
    if(k==='practice'){
      if(!this.active)this.start(false,true);
      if(!this.result&&!this.tracked){this.rdf=true;this.auto=false;this.sense=false;this.note='Запомните дальность второго пика. Переведите на пеленг.'}
      return;
    }
    if(this.rdf&&!this.tracked&&this.active&&!this.result){
      if(k==='sense'){this.sense=!this.sense;return}
      if(k==='cw'||k==='ccw'){this.sense=true;this.dial=clamp(this.dial+(k==='cw'?5:-5),-90,90);return}
    }
    if(k==='raid'||k==='low'){this.start(k==='low',true);return}
    if(['engine','rise','hover','land'].includes(k)){this.scout.command(k,this.life.logistics.airfield);return}
    if(k==='auto'){this.auto=!this.auto;if(this.auto)this.rdf=this.sense=false;return}
    if(k==='advance'){this.dispatch();return}
    if(['power','brake','coast'].includes(k)){this.car.command(k);return}
    if(k==='home'&&this.car.at&&this.car.index===1){this.car.auto=true;this.car.wait=6;return}
    if(!this.active||this.result)return;
    if(k==='darken'){this.darken=!this.darken;return}
    if(k==='plot'&&this.echo&&!this.tracked){
      if(this.rdf&&!this.balanced){this.note='Сначала найдите минимум второго пика.';return}
      this.tracked=true;this.contact={distance:this.distance};this.note='Отметка на планшете. Цель подтвердит пост ВНОС.';
    }
    if(k==='plot'&&this.rdf&&this.tracked&&this.sense){
      this.sense=false;
      this.life.sim?.report('defence','dover','Дандженесс · RDF','Пеленг '+this.dial+'° от оси · '+Math.round(this.distance)+' м','Засечка',undefined,'hqBoard');
    }
    if(k==='phone'&&this.visual&&!this.known){
      this.known=true;this.contact={distance:this.distance};this.note=this.low?'Два двухмоторных, ниже мачт. Идут на мост.':'Три двухмоторных без опознавательных знаков. Курс на передатчик.';
    }
    if(k==='alarm'&&(this.tracked||this.known)&&!this.alert){
      this.alert=true;this.branch.d.alarm=true;this.dispatch();
      this.post('Воздушная тревога. Пассажирский у платформы дождётся отбоя. Бронепоезд идёт на позицию.');
    }
    if(k==='scramble'&&this.known&&this.alert&&this.launch===null&&this.eta>=24){
      const stock=this.life.logistics.airfield;
      if(!stock.fuel){this.note='Нет горючего. Дувр ждёт обратный рейс из Булони.';return}
      stock.fuel--;this.launch=this.age;this.post('«Звено» отпускает пятёрку. Ведущий берёт правый борт.');
    }
    if(k==='salvo'&&!this.cool&&this.rounds&&this.ready&&this.armed&&this.alert&&this.known&&this.eta){
      this.rounds--;this.cool=4.2;
      const hit=this.eta<=16;
      this.bursts.push({at:this.age,hit});
      this.note=hit?'Залп. Смотрим за головным.':'Разрывы перед строем. Ждите ближнюю зону.';
    }
  }
  turn(){
    const f=this.flight.find(f=>f.turn===null);
    if(f){f.turn=this.age;this.note='Отвернули '+this.repelled+' из '+this.flight.length+' · мост внизу.'}
  }
  step(dt,storm=0,wind=0){
    this.storm=storm;
    this.horizon.update(this);
    if(this.horizon.phase==='incoming')this.darken=true;
    if(!this.active&&this.life.now>=this.next)this.start(this.sequence%2===1,false);
    for(let left=dt;left>1e-8;left-=.05){
      const h=Math.min(.05,left),d=this.car;
      this.scout.step(h,wind);
      this.serviceStep(h);
      this.cool=Math.max(0,this.cool-h);
      this.repair=Math.max(0,this.repair-h);this.branch.d.damaged=this.repair>0;
      const visits=d.visits;
      d.step(h);
      if(visits!==d.visits)d.auto=false;
      if(d.at&&d.index===0&&this.rounds<4&&this.life.logistics.coast[1].parts){
        this.life.logistics.coast[1].parts--;this.rounds=6;
        this.life.logistics.record('Дандженесс · бронепоезд получил комплект со склада');
      }
      if(this.active)this.age+=h;
      if(this.wave){
        if(!this.result)this.wave.step(h);
        else if(this.wave.combat)this.wave.combat.moor();
        else if(!this.watch.pilot.loss){
          const a=this.watch.pilot;
          a.bank*=Math.exp(-h*2);a.pitch*=Math.exp(-h*2);
          a.x+=a.speed*h*Math.sin(a.heading*Math.PI/180);a.z+=a.speed*h*Math.cos(a.heading*Math.PI/180);
        }
        if(this.result&&this.age-this.result>=handoverSeconds){
          this.wave.clear();this.wave=null;
        }else{
          const fix=this.watch.track;
          plot(this.plots,this.life.now,!this.result&&fix&&this.age-fix.at<7?Math.hypot(fix.x,fix.z):null);
          continue;
        }
      }else this.watch.step(h,wind);
      if(!this.active)continue;
      const heard=this.watch.joined?this.watch.fresh&&!this.result:this.contact&&!this.result&&((this.tracked&&this.echo)||(this.known&&this.visual));
      if(heard)this.contact.distance=this.watch.joined?this.watch.track.z:this.distance;
      plot(this.plots,this.life.now,heard?this.contact.distance:null);
      if(!this.night&&this.auto&&!this.result){
        if(this.age>3)this.command('plot');
        if(this.visual)this.command('phone');
        if(!this.alert)this.command('alarm');
        if(this.age>this.gate+10)this.command('scramble');
        if(this.eta<=13&&this.repelled<this.flight.length)this.command('salvo');
      }
      if(!this.night&&this.launch!==null&&this.eta>0){
        const air=this.age-this.launch;
        if(!this.first&&air>=23){this.first=true;this.turn()}
        if(!this.second&&air>=34&&this.tracked){this.second=true;this.turn()}
      }
      for(const b of this.bursts)if(!b.spent&&this.age-b.at>=1.8){
        if(b.hit&&this.eta>0)this.turn();
        b.spent=true;
      }
      if(!this.result&&(this.age>=this.strike||this.repelled===this.flight.length)){
        this.result=this.age;
        this.damage=this.repelled<this.flight.length;
        if(this.damage){
          this.life.grid.trip(this.life.grid.lines[this.low?0:1]);
          this.repair=this.low?74:25;
          this.post(this.low?'Попали в привод моста. Меловая ветка ждёт путейцев.':'Повреждён фидер Дувра. Вызовите ремонтников в сети.');
        }else this.post('Отбой. Мост цел. Пропускайте состав с консервами.');
        this.branch.d.alarm=false;this.darken=false;
      }
      if(this.result&&this.age-this.result>=handoverSeconds){
        if(this.auto)this.command('home');
        if(this.restoreClock&&this.life.grid.nightTest)this.life.grid.command('night');
        this.night=false;this.watch.clear();
        this.rdf=this.sense=false;this.next=this.life.now+645;this.age=-1;this.result=0;this.first=this.second=false;
      }
    }
  }
  distant(i,out,time=this.life.now){
    const low=this.sequence%2===1;
    if(this.active||!this.horizon.obscure||this.horizon.phase==='heard'||i>=(low?2:3))return false;
    out.x=-154+(i===1?-46:i===2?46:0);
    out.z=((low?51:72)+this.next-time)*34+i*22;
    out.y=(low?36:116)+5*Math.sin(i)+i*9;
    out.yaw=-Math.PI/2;out.bank=0;out.pitch=.025;return true;
  }
  position(i,out){
    if(this.wave)return this.wave.position(i,out);
    const t=this.age,f=this.flight[i],q=f.turn===null?0:Math.max(0,t-f.turn);
    const side=i%2?-1:1,angle=Math.min(Math.PI*.81,q*.25);
    out.x=-154+side*Math.ceil(i/2)*46+side*(136*(1-Math.cos(angle))+34*Math.max(0,q-angle*4)*Math.sin(angle));
    out.z=(this.strike-t+q)*34+i*22-136*Math.sin(angle)-34*Math.max(0,q-angle*4)*Math.cos(angle);
    out.y=(this.low?36:116)+i*9+5*Math.sin(t*.38+i)+Math.min(75,q*5);
    out.yaw=-Math.PI/2+side*angle;
    if(this.night){
      out.x+=approach(out.z);
      out.yaw+=Math.atan((approach(out.z+1)-approach(out.z-1))*.5);
    }
    out.bank=-side*smooth(q/2)*(1-clamp((q-8)/4))*.65;
    return out;
  }
}
