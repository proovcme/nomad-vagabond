// Port seconds. 20 m³ of trimming oil stays aboard. Commercial lots of
// 20 m³ are booked against the receiving store until the hose disconnects.
export class BunkerRun {
  constructor(){
    this.end='rig';this.since=0;this.departed=null;
    this.lots=0;this.delivered=0;this.waiting=false;this.detained=false;
    this.crossing=58;
  }
  get underway(){return this.departed!==null}
  get volume(){return 20+this.lots*20}
  get report(){
    const out=this.end==='rig';
    const where=out?'промысел':'Булонь';
    return (this.underway?'Курс на '+(out?'Булонь':'промысел'):
      this.detained?'Задержан · '+where:this.waiting?'Шквал · '+where:
      out?this.lots?'Налив':'У нефтяного причала':this.lots?'Слив':'У мельницы')+
      ' · груз '+this.lots+' · сдано '+this.delivered;
  }
  step(life,t){
    const from=this.end,rig=life.sites.rig;
    if(this.underway){
      if(t-this.departed<this.crossing)return;
      this.since=t;this.departed=null;this.end=from==='rig'?'boulogne':'rig';
      return;
    }
    const age=t-this.since;
    if(age<3)return;
    if(from==='boulogne'&&this.lots&&age%3===0){
      life.sites.boulogne.fuel++;
      this.delivered++;this.lots--;
      if(!this.lots)life.event('«Мазут» · слив окончен. В Булони '+life.sites.boulogne.fuel+' партий топлива.');
    }
    if(from==='rig'&&age%3===0&&this.lots<3&&rig.fuel>1&&life.space('boulogne','fuel')>0){
      this.lots++;rig.fuel--;
    }
    if(age<12||this.detained||(from==='rig'?!this.lots:this.lots))return;
    if(life.closed?.(from,t)){
      if(!this.waiting)life.event('«Мазут» · порт закрыт. Ветер рвёт швартовы.');
      this.waiting=true;return;
    }
    this.waiting=false;this.departed=t;
    life.event(from==='rig'?'«Мазут» · в Булонь отправлено '+this.lots+' партий топлива.':'«Мазут» · порожняком на Стальной остров.');
  }
}
