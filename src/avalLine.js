// Port seconds. A bundle comes from straightening sound plate recovered from
// two dock jobs. Count it once, from scrap bin to roll stand to the slip.
export const stopTime=24,crossing=36;
const stops=['Булонь','Порт-Авал'];
export class AvalLine {
  constructor(){
    this.detained=false;this.end=0;this.since=0;this.waiting=false;this.trips=0;this.arrival=null;
    this.pressTime=0;this.rolled=0;this.hold=0;this.delivered=0;this.installed=0;
    // Steam from the shared mill boiler. One charge left from the night.
    this.steam=24;
    this.windows=this.glassHold=this.filters=0;this.charge=12;
    this.burn=0;this.heating=false;this.optics=false;this.fired=0;
    this.mill=true;this.yard=true;this.pressing=false;
    this.fitting=0;this.reel=false;this.premiere=null;
    this.parcel=0;this.receipts=[];
  }
  // A personal parcel travels with the actual ferry, outside the stores ledger.
  receipt(life,next,note){
    if(next!==this.parcel+1)return;
    this.parcel=next;this.receipts.push({t:life.now,note});life.event('Ключ на 17 · '+note);
  }
  consign(life){
    this.receipt(life,1,'Сдан на пристань Порт-Авала');
  }
  toggleDeparture(life){
    this.detained=!this.detained;
    life.event('«Чайка» · '+(this.detained?'задержка у ближайшего причала.':'отход разрешён при открытой линии.'));
  }
  fire(life){
    if(this.optics){
      this.optics=false;this.heating=false;
      life.event('Булонь · оптическая заслонка закрыта.');
      return;
    }
    if(!this.burn){
      const site=life.sites.boulogne;
      if(site.fuel<2||this.steam>=48)return;
      site.fuel--;this.charge=this.filters?18:12;
      if(this.filters)this.filters--;
      this.burn=this.charge;this.fired++;
      life.event('Булонь · гиперболоид получил партию топлива. Последнюю оставили мельнице.');
    }
    this.optics=true;
  }
  get stock(){return this.rolled-this.delivered-this.hold}
  get sailing(){return this.end>=2}
  get from(){return this.end%2}
  get destination(){return stops[1-this.from]}
  switchDrive(id,on,life){
    if(!['mill','yard'].includes(id)||this[id]===on)return;
    this[id]=on;
    life.event((id==='mill'?'Булонь · прокатный стан':'Порт-Авал · компрессор стапеля')+(on?' снова включён.':' остановлен механиком.'));
  }
  update(t,life){
    if(this.parcel===3&&life.press.repaired>this.beforeJob)this.receipt(life,4,'Судно принято. Свёрток ждёт обратного рейса');
    this.heating=this.optics&&this.burn>0&&this.steam<48;
    if(this.heating){
      this.steam++;this.burn--;
      if(!this.burn){this.optics=false;life.event('Булонь · запас пара пополнен. Линза остывает.')}
    }
    this.pressing=this.mill&&this.rolled<4&&life.press.repaired>=2*(this.rolled+1)&&life.working('boulogne')&&life.grid?.power('boulogne','works','mill')!==false&&this.steam>0;
    if(this.pressing){
      this.steam--;
      if(++this.pressTime===24){
        this.pressTime=0;this.rolled++;
        life.event('Булонь · вальцы выправили годные листы из дока. Пакет № '+this.rolled+' ждёт парома.');
      }
    }
    let elapsed=t-this.since;
    if(this.sailing&&elapsed>=crossing){
      this.end=1-this.from;life.victuals?.land(this.end);this.since=t;this.trips++;elapsed=0;
      life.sim?.report('ports',this.end?'yard':'boulogne',this.end?'Порт-Авал':'Булонь','«Чайка» · рейс '+this.trips,'Приход',undefined,'ferry');
      if(this.end)this.arrival=t;
      if(!this.end&&this.parcel===2){
        this.beforeJob=life.press.repaired;
        this.receipt(life,3,'Булонь. Передан слесарю в док');
      }
      if(this.end&&this.parcel===5)this.receipt(life,6,'Порт-Авал. Получила мастерская Леклер');
      if(!this.end&&this.glassHold){
        this.filters+=this.glassHold;this.glassHold=0;
        life.event('Булонь · защитные стёкла доставлены. Следующий нагрев даст 18 делений пара.');
      }
      if(this.end&&this.reel){
        this.reel=false;this.premiere=t+24;
        life.event('Механик привёз из Булони последнюю часть фильма. Сеанс у ворот Леклер.');
      }
    }
    if(!this.sailing&&this.end&&life.civil?.offline.has('landing')){
      this.since++;this.blocked=true;
    }else if(!this.sailing){
      this.blocked=false;
      if(elapsed===9&&this.end&&this.hold){
        this.hold=0;this.delivered++;if(!this.fitting)this.fitting=28;
        life.event('Порт-Авал · сошли клепальщики. Пакет № '+this.delivered+' принят у сходни.');
      }
      if(elapsed===12&&!this.end){
        this.hold=Number(this.stock>0);
        if(life.press.serialFinished&&this.premiere===null)this.reel=true;
      }
      if(elapsed>=stopTime){
        const closed=life.closed?.('boulogne',t)||life.closed?.('yard',t);
        if(closed){
          if(!this.waiting)life.event('Паром «Чайка» · шквал на линии. Пассажиры ждут у причала.');
          this.waiting=true;
        }else if(this.detained){
          this.waiting=false;
        }else{
          if(this.end&&this.windows){
            this.windows--;this.glassHold=1;
            life.event('Порт-Авал · «Чайка» забрала стекло для гиперболоида.');
          }
          if(this.end&&this.parcel===1)this.receipt(life,2,'«Чайка» приняла ключ для Булони');
          if(!this.end&&this.parcel===4)this.receipt(life,5,'«Чайка» везёт ключ обратно');
          life.sim?.report('ports',this.end?'yard':'boulogne',this.end?'Порт-Авал':'Булонь','«Чайка» · рейс '+(this.trips+1),'Отход',undefined,'ferry');
          life.victuals?.ferry(this.end);this.waiting=false;this.since=t;this.end+=2;
          if(this.hold||this.reel)life.event('Паром «Чайка» · в Порт-Авал вышли '+(this.hold?'бригада и металл':'киномеханик с лентой')+'.');
        }
      }
    }
    if(this.yard&&(!(life.victuals?.hungry||life.civil?.yardShelter)||t%2===0)&&life.grid?.power('yard','works','yard')!==false&&this.fitting&&!--this.fitting){
      this.installed++;
      if(this.installed<this.delivered)this.fitting=28;
      life.event('Стапель № 2 · обшита секция '+this.installed+' из четырёх.');
    }
  }
  report(t){
    const who=this.hold?'бригада с обшивкой':this.from?'смена с верфи':'пассажиры';
    const route=stops[this.from]+' → '+this.destination;
    const eta=Math.max(0,(this.sailing?crossing:stopTime)-(t-this.since))*2;
    return route+' · '+(this.blocked?'Приёмный склад закрыт':this.waiting?'ждём погоды':this.detained&&!this.sailing?'отход задержан':this.sailing?'в пути, ещё '+eta+' мин':t-this.since<10&&this.trips?'высадка':'отход через '+eta+' мин')+' · '+who+(this.reel?' · кинолента':'')+([2,5].includes(this.parcel)?' · ключ на 17':'');
  }
  // The damaged print can be shown at the garage. Its missing ending must
  // physically arrive before the premiere and subsequent evening shows.
  show(t){
    if(this.premiere!==null&&t>=this.premiere&&t<this.premiere+74)return this.premiere;
    const day=Math.floor(t/720)*720;
    for(const start of [day+36,day+330,day+406]){
      if(t>=start&&t<start+74&&!(this.premiere!==null&&Math.abs(start-this.premiere)<74))return start;
    }
    return null;
  }
}

// Letters go up to the editorial office. Bundles of printed editions come
// back. Stop at the print works until a new number is actually ready.
export class PostRun {
  constructor(){
    this.start=null;this.waiting=false;this.last=0;this.bundle=0;this.atHotel=0;this.read=0;
  }
  switchDrive(id,on,life){
    if(!['mill','yard'].includes(id)||this[id]===on)return;
    this[id]=on;
    life.event((id==='mill'?'Булонь · прокатный стан':'Порт-Авал · компрессор стапеля')+(on?' снова включён.':' остановлен механиком.'));
  }
  update(t,life){
    if(this.start===null&&life.press.number>this.last&&t>=5){
      this.waiting=!!(life.closed?.('tower',t)||life.closed?.('yard',t));
      if(!this.waiting){
        life.victuals?.takeWater();this.bundle=life.press.number;this.start=t;
        life.event('С острова печати вышел «Стриж». На борту «Вестник» по № '+this.bundle+'.');
      }
    }
    if(this.start!==null){
      const age=t-this.start;
      if(age===40){
        life.victuals?.landWater();this.last=this.bundle;this.bundle=0;
        life.event('Почта Порт-Авала приняла «Вестник» № '+this.last+'.');
      }
      if(age===61)this.atHotel=this.last;
      if(age>=88)this.start=null;
    }
    if(t%90===17&&this.atHotel>this.read)this.read=this.atHotel;
  }
  get carrying(){return !!this.bundle}
  report(t){
    if(this.waiting)return 'Шквал · ждёт вылета у типографии';
    if(this.start===null)return 'У типографии · ждёт следующего выпуска';
    const age=t-this.start;
    if(age<36)return 'Башня Татлина → Порт-Авал · «Вестник» № '+this.bundle;
    if(age<52)return 'Порт-Авал · выгрузка газет и приём писем';
    return 'Порт-Авал → башня Татлина · письма в редакцию';
  }
}
