import {clamp} from './dispatch.js';

// A rail-second is a second of vehicle dynamics (not a minute on the
// accelerated station clock). Usable energy of each rotating set in kJ.
export class Converter {
  constructor(id){
    this.id=id;this.on=true;this.bus=true;this.trip=false;
    this.capacity=2100;this.energy=1600;this.request=0;this.amps=0;this.volts=0;
    this.motor=0;this.heat=0;this.drawn=0;this.sent=0;this.loss=0;
  }
  get live(){return this.on&&this.bus&&!this.trip&&this.energy>12}
  step(h,online,input,need,distance){
    this.bus=online;
    // The grid grants the preceding request. Never charge a disconnected set.
    const inputKW=online&&this.on&&!this.trip?input:0;
    const charged=Math.min(this.capacity-this.energy,inputKW*.91*h);
    this.energy+=charged;this.drawn+=inputKW*h;this.loss+=inputKW*h-charged;
    // Field weakening and the rotary set limit the available line power.
    const kw=this.live?Math.min(149,this.energy/h,need,22+this.energy*.073):0;
    const r=.26+.00046*distance;
    this.amps=kw*1000/1500;
    this.volts=this.live?1500-this.amps*r:0;
    this.motor=this.volts*this.amps/1000;
    this.sent+=this.motor*h;this.loss+=(kw-this.motor)*h;
    this.energy=Math.max(0,this.energy-kw*h);
    this.heat=clamp(this.heat+h*((this.amps/100)**2-.14-this.heat*.55)*.05,0,1);
    if(this.heat>=1)this.trip=true;
    this.request=this.on&&!this.trip?Math.min(32,Math.ceil(Math.max(0,this.capacity-this.energy)/.91)):0;
  }
}

export class Suburban {
  constructor(length){
    this.length=length;this.x=0;this.dir=1;this.speed=0;this.at=true;this.dwell=0;
    this.stations=[new Converter('rail'),new Converter('boulogne')];
    this.tie=false;this.panto=1;this.raise=true;this.main=true;this.notch=4;
    this.manual=false;this.mode='coast';this.doors=1;this.open=true;
    this.riders=22;this.total=0;this.calls=0;this.taken=false;
    this.volts=0;this.amps=0;this.braking=true;this.warning='';
  }
  get contact(){return this.x+9}
  get section(){return Number(this.contact>=this.length/2)}
  get remaining(){return this.dir===1?this.length-this.x:this.x}
  get tractive(){return this.raise&&this.panto>.999&&this.main&&this.volts>1100}
  command(k){
    this.warning='';
    if(k==='auto'){this.manual=!this.manual;return}
    if(k==='wire'){this.raise=!this.raise;this.main=false;return}
    if(k==='main'){
      if(!this.main&&(this.panto<.999||!this.raise||!this.volts)){this.warning='Сначала поднимите токоприёмник и проверьте сеть';return}
      this.main=!this.main;return;
    }
    if(k==='tie'){this.tie=!this.tie;return}
    if(k==='west'||k==='east'){
      const s=this.stations[Number(k==='east')];
      if(s.trip){
        if(s.heat>.45){this.warning='Защита · ждите охлаждения';return}
        s.trip=false;s.on=true;
      }else s.on=!s.on;
      return;
    }
    if(k==='doors'&&this.at){this.manual=true;this.mode='brake';this.open=!this.open}
    if(['power','brake','coast'].includes(k)){
      this.manual=true;this.mode=k;
      if(k==='power'&&this.at)this.open=false;
    }
    if(k==='more'||k==='less')this.notch=clamp(this.notch+(k==='more'?1:-1),1,4);
  }
  step(h,grid,gradient=0){
    this.panto=clamp(this.panto+(this.raise?.74:-1.1)*h);
    if(this.at){
      this.dwell+=h;
      if(!this.manual)this.open=this.dwell<6;
      if(!this.taken&&this.doors>.9&&this.dwell>2){
        if(this.calls)this.total+=this.riders;
        this.riders=19+(this.calls*11)%34;this.taken=true;
      }
    }
    this.doors=clamp(this.doors+(this.open?1:-1)*1.25*h);
    if(!this.manual)this.mode=this.at&&this.dwell<7?'brake':this.speed<19?'power':'coast';
    const west=this.stations[0],east=this.stations[1];
    const brake=this.remaining<=this.speed**2/2.1+.13*this.speed;
    const enable=!this.pathFault&&this.main&&this.panto>=.999&&!this.open&&!this.doors&&!brake;
    const pull=enable&&this.speed<(this.pathLimit??Infinity)&&this.mode==='power';
    const request=enable?(pull?Math.min(32*this.notch+5,9+7*this.notch*Math.max(1,this.speed)):3):0;
    for(const s of this.stations)s.bus=grid?.power(s.id,'rail','traction/'+s.id)!==false;
    let active=this.stations[this.section];
    if(!active.live&&this.tie)active=this.stations[1-this.section];
    for(const s of this.stations){
      const input=grid?.byId[s.id].traction??s.request;
      s.step(h,s.bus,input,s===active?request:0,Math.abs((s===west?0:this.length)-this.contact));
    }
    this.source=active===west?0:1;
    this.volts=this.panto>=.999?active.volts:0;this.amps=active.amps;
    this.braking=!!this.pathFault||this.speed>(this.pathLimit??Infinity)||brake||this.mode==='brake'||this.doors>0||this.open||this.speed>20;
    const mass=25+.076*this.riders;
    const drive=pull&&this.tractive?Math.min(.85,Math.max(0,active.motor-4)*.84/(mass*Math.max(3,this.speed))):0;
    if(!this.speed&&!drive)this.braking=true;
    const a=this.braking?-1.05:drive-.026-.00019*this.speed**2-9.81*gradient*this.dir;
    const v=Math.max(0,this.speed+a*h),ds=(v+this.speed)*.5*h;
    if(ds>0)this.at=false;
    this.x+=ds*this.dir;this.speed=v;
    if(this.remaining<.02||brake&&!v&&this.remaining<.2){
      this.x=this.dir>0?this.length:0;this.dir*=-1;this.speed=0;this.at=true;
      this.calls++;this.dwell=0;this.taken=false;this.open=true;this.mode='brake';
    }
    if(this.volts&&this.raise)this.warning='';
  }
  get status(){
    if(this.pathFault)return this.pathFault;
    if(this.warning)return this.warning;
    if(!this.raise||this.panto<1)return this.raise?'Подъём токоприёмника':'Пантограф опущен';
    if(!this.volts)return 'Нет напряжения · проверьте фидер';
    if(!this.main)return 'Включите главный выключатель';
    return this.doors?'Посадка':this.braking?'Тормоз':this.mode==='power'?'Тяга · '+this.notch:'Выбег';
  }
}

// Dedicated reversible fuel working. Loading and unloading are metered;
// the two reservoirs remain on the train until the receiving pump runs.
export class OilTrain {
  constructor(depot,length){
    this.depot=depot;this.length=length;this.x=length;this.speed=0;this.dir=-1;
    this.phase='load';this.wait=0;this.shipped=0;this.braked=false;this.pump=true;
    this.keys=['diesel','petrol'];this.cargo={diesel:0,petrol:0};
    this.target={diesel:400,petrol:240};this.fuel=96;this.spent=0;
    this.reserved={diesel:0,petrol:0};this.trips=0;this.ordered=false;
  }
  get total(){return this.cargo.diesel+this.cargo.petrol}
  get port(){return this.x===this.length}
  get node(){return this.port?'boulogne':'rail'}
  get distance(){return this.dir<0?this.x:this.length-this.x}
  command(k){
    if(k==='hold')this.braked=!this.braked;
    if(k==='pump')this.pump=!this.pump;
    if(k==='order')this.ordered=true;
  }
  step(h,grid){
    const c=this.depot.chain,city=c.life.sites.boulogne,store=this.depot.store;
    this.power=grid?.power(this.node,'rail','traction/'+this.node)!==false;
    this.pumping=false;
    if(this.phase==='run'){
      const stop=this.pathFault||this.speed>(this.pathLimit??Infinity)||this.braked||!this.fuel||this.speed**2/1.76+.08*this.speed>=this.distance;
      const v=Math.max(0,Math.min(14,this.speed+h*(stop?-.88:.74-.00025*this.total)));
      const dx=(v+this.speed)*.5*h;
      const use=Math.min(this.fuel,dx*.0023);
      this.spent+=use;this.fuel-=use;
      this.x+=this.dir*dx;this.speed=v;
      if(this.distance<.02||!v&&this.distance<.15){
        this.x=this.dir<0?0:this.length;this.speed=0;this.wait=0;
        this.phase=this.dir<0?'unload':'load';
      }
      return;
    }
    if(!this.power||this.braked||!this.pump)return;
    this.wait+=h;
    if(this.wait<2)return;
    if(this.phase==='load'){
      for(const k of this.keys){
        if(!this.reserved[k]&&!this.cargo[k]&&(this.ordered||store[k]<=this.target[k]-200)&&city.fuel>1){
          city.fuel--;this.reserved[k]=200;c.record('Булонь · отбор 200 л · '+(k==='diesel'?'солярка':'бензин'));
        }
        if(this.reserved[k]){
          const n=Math.min(28*h,this.reserved[k]);this.reserved[k]-=n;
          this.cargo[k]+=n;this.pumping=true;return;
        }
      }
      if(!this.total||this.fuel<this.length*.0023)return;
      this.ordered=false;this.dir=-1;
    }else{
      for(const k of this.keys)if(this.cargo[k]){
        const n=Math.min(32*h,this.cargo[k]);this.cargo[k]-=n;
        store[k]+=n;this.shipped+=n;this.pumping=true;return;
      }
      if(this.fuel<20){
        const litres=Math.min(96-this.fuel,store.diesel);
        this.fuel+=litres;store.diesel-=litres;
      }
      if(this.fuel<2*this.length*.0023)return;
      this.dir=1;this.trips++;
      c.record('Дьеп · цистерны слиты · рейс '+this.trips);
    }
    if(!this.pathFault)this.phase='run';
  }
}
