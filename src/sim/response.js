// @ts-check
// One tick is two minutes on the port clock. Water is measured in litres.
/** @typedef {{bar:number,tower:number,out:number}} Hydrant */
/** @typedef {{id:string,water:Hydrant,wind:number,rain:number,kit:()=>boolean}} District */
/** @typedef {'home'|'factory'|'ship'|'bridge'|'rail'|'line'|'works'|'command'} Kind */
/** @typedef {{id:string,kind:Kind,name:string,area:District,people:number,salvage?:import('./salvage.js').Salvage,navy?:import('./damageControl.js').DamageControl,external?:()=>boolean,close:(closed:boolean)=>void}} Address */
/** @typedef {{area:District,tank:number,travel:number,returning:number,call:Incident|null}} Engine */
const time={home:48,factory:62,ship:38,bridge:64,rail:34,line:0,works:0,command:0};
const tank=420;
export class Incident{
  /** @param {Address} site */
  constructor(site){
    this.site=site;this.age=0;this.heat=0;this.water=0;
    this.hit=false;this.blocked=false;this.sheltered=0;this.allClear=false;
    this.duration=0;this.left=0;this.spray=0;this.burn=0;
    /** @type {Engine[]} */
    this.engines=[];
  }
  get ready(){return this.engines.some(e=>!e.travel)}
  get stage(){
    if(!this.hit)return this.allClear?'Возвращение':'Воздушная тревога';
    if(this.heat)return this.spray?'Тушение':this.ready?'Нет воды':this.engines.length?'Расчёт в пути':'Ждём расчёт';
    if(this.site.salvage&&this.blocked)return this.site.salvage.status;
    if(this.left)return 'Ремонт · '+Math.ceil(this.left)+' с';
    if(this.blocked)return this.site.external?'Восстановление':'Нужен ремкомплект';
    return 'Возвращение';
  }
}
export class Response{
  /** @param {District[]} areas @param {(job:Incident,text:string)=>void} report */
  constructor(areas,report){
    this.report=report;
    /** @type {Map<string,Incident>} */
    this.calls=new Map();
    /** @type {Engine[]} */
    this.teams=areas.map(area=>({area,tank:0,call:null,travel:0,returning:0}));
    this.auto=true;this.used=0;this.restored=0;
  }
  /** @param {Address} site */
  warn(site){
    let j=this.calls.get(site.id);
    if(!j){j=new Incident(site);this.calls.set(site.id,j);this.report(j,'К укрытиям')}
    return j;
  }
  /** @param {Address} site */
  strike(site){
    const j=this.calls.get(site.id)||new Incident(site);
    this.calls.set(site.id,j);
    if(!j.blocked){site.close(true);j.blocked=true}
    j.age=0;j.hit=true;j.allClear=false;j.left=0;
    if(site.kind!=='line'){
      j.heat=Math.min(100,j.heat+({ship:65,bridge:36,rail:20,factory:70,home:54,works:40,command:30}[site.kind]));

    }
    this.report(j,j.heat?'Попадание · пожар':'Обрыв провода');
    return j;
  }
  /** @param {Incident} j */
  dispatch(j){
    if(!j.heat||j.engines.length>=2)return false;
    const a=j.site,w=a.area.water;
    const main=a.kind!=='ship'&&a.kind!=='bridge'&&w.bar&&w.tower>800;
    const free=this.teams.filter(e=>!e.call&&!e.returning&&(main||e.tank>=tank*.8));
    const e=free.find(e=>e.area===j.site.area)||free[0];
    if(!e)return false;
    e.call=j;e.travel=e.area===j.site.area?5:12;j.engines.push(e);
    this.report(j,j.engines.length===1?'Расчёт выехал':'Помощь соседнего поста');
    return true;
  }
  /** @param {Engine} e @param {number} h */
  fill(e,h){
    const w=e.area.water;
    if(!w.bar)return;
    const n=Math.min(64*h,tank-e.tank,Math.max(0,w.tower-800));
    e.tank+=n;w.tower-=n;w.out+=n;
  }
  /** @param {number} h */
  step(h){
    for(const e of this.teams){
      if(e.call)e.travel=Math.max(0,e.travel-h);
      else if(e.returning)e.returning=Math.max(0,e.returning-h);
      else if(e.tank<tank)this.fill(e,h);
    }
    for(const [id,j] of this.calls){
      const a=j.site,area=a.area;
      j.age+=h;j.spray=0;
      if(j.allClear){
        j.sheltered=Math.max(0,j.sheltered-h*Math.max(1,a.people/12));
        if(!j.sheltered)this.calls.delete(id);
        continue;
      }
      j.sheltered=Math.min(a.people,j.sheltered+h*Math.max(1,a.people/16));
      if(!j.hit)continue;
      if(a.navy){
        a.navy.step(h,j.heat);
        a.salvage?.step(h,j.heat);
        if(a.navy.lost){
          for(const e of j.engines){e.call=null;e.returning=6}
          j.engines.length=0;j.heat=0;
          if(!a.navy.pending&&!a.salvage?.loaded)this.calls.delete(id);
          continue;
        }
      }
      if(j.heat){
        if(this.auto&&!j.engines.length)this.dispatch(j);
        const w=area.water;
        for(const e of j.engines)if(!e.travel){
          const fromMain=a.kind!=='ship'&&a.kind!=='bridge'&&w.bar?Math.min(Math.max(0,w.tower-800),h*28*w.bar):0;
          const fromTank=Math.min(e.tank,Math.max(0,30*h-fromMain));
          w.tower-=fromMain;w.out+=fromMain;e.tank-=fromTank;
          j.spray+=fromMain+fromTank;
        }
        j.water+=j.spray;this.used+=j.spray;
        j.burn+=h*j.heat/100;
        j.heat=Math.max(0,Math.min(100,j.heat+h*(.6+Math.min(20,area.wind)*.068-area.rain*1.6)-j.spray*.17));
        if(j.heat){
          if(j.ready&&!j.spray){
            for(const e of j.engines.slice())if(!e.travel&&!e.tank){
              j.engines.splice(j.engines.indexOf(e),1);e.call=null;e.returning=6;
            }
            if(this.auto)this.dispatch(j);
          }
          continue;
        }
        for(const e of j.engines){e.call=null;e.returning=6}
        j.engines.length=0;this.report(j,'Пожар потушен');
      }
      if(a.navy&&(!a.navy.stable||a.navy.pending))continue;
      if(a.salvage){if(a.salvage.phase!=='done')continue}
      else if(a.external){if(a.external())continue}
      else{
        if(!j.left){
          if(!area.kit())continue;
          j.left=j.duration=time[a.kind]+Math.min(35,Math.floor(j.burn*.6));
          this.report(j,'Выдан ремкомплект');
        }
        j.left=Math.max(0,j.left-h);
        if(j.left)continue;
      }
      j.blocked=false;j.allClear=true;a.navy?.restore();a.close(false);this.restored++;
      this.report(j,'Открыто после осмотра');
    }
  }
}
