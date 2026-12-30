// Port seconds. 20 m³ of trimming oil stays aboard. Commercial lots of
// 20 m³ are booked against the receiving store until the hose disconnects.
export class BunkerRun {
  constructor(){
    this.end='rig';this.since=0;this.departed=null;
    this.lots=0;this.delivered=0;this.waiting=false;this.detained=false;
    this.crossing=58;
    this.pump=100;this.service=false;this.repairEnds=null;
  }
  get underway(){return this.departed!==null}
  get volume(){return 20+this.lots*20}
  get report(){
    if(this.disabled)return 'Авария · груз '+this.lots+' · ждём спасателей';
    const out=this.end==='rig';
    const where=out?'промысел':'Булонь';
    const pump=this.repairEnds!==null?' · ремонт насоса':this.pump===0?' · насос отказал':this.pump<65?' · насос изношен':'';
    return (this.underway?'Курс на '+(out?'Булонь':'промысел'):
      this.detained?'Задержан · '+where:this.waiting?'Шквал · '+where:
      out?this.lots?'Налив':'У нефтяного причала':this.lots?'Слив':'У мельницы')+
      ' · груз '+this.lots+' · сдано '+this.delivered+pump;
  }
  step(life,t){
    if(this.disabled){
      if(this.underway)this.departed++;
      else this.since++;
      if(this.repairEnds!==null)this.repairEnds++;
      return;
    }
    const from=this.end,rig=life.sites.rig;
    if(this.underway){
      if(t-this.departed<this.crossing)return;
      this.since=t;this.departed=null;this.end=from==='rig'?'boulogne':'rig';
      return;
    }
    const age=t-this.since;
    if(age<3)return;
    if(from==='boulogne'&&(this.repairEnds!==null||this.pump<1||this.service)){
      if(this.repairEnds===null&&life.ledger.millParts>2){
        life.ledger.millParts--;
        this.repairEnds=t+19;
        life.event('«Мазут» · сняли насос, ставят новый подшипник.');
      }
      if(this.repairEnds!==null&&t>=this.repairEnds){
        this.pump=100;this.service=false;this.repairEnds=null;
        life.event('«Мазут» · испытан насос наливной магистрали.');
      }
      return;
    }
    const transfer=age%(this.pump<60?6:3)===0;
    const wear=()=>{
      const previous=this.pump;
      this.pump=Math.max(0,previous-1.6);
      if(this.pump===0)life.event('«Мазут» · заклинило насос. Требуется обслуживание в Булони.');
      else if(previous>=60&&this.pump<60)life.event('«Мазут» · перегревается насос. Перекачка замедлена.');
    };
    if(from==='boulogne'&&this.lots&&transfer){
      life.sites.boulogne.fuel++;
      this.delivered++;this.lots--;wear();
      if(!this.lots)life.event('«Мазут» · слив окончен. В Булони '+life.sites.boulogne.fuel+' партий топлива.');
    }
    if(from==='rig'&&transfer&&this.pump>0&&this.lots<3&&rig.fuel>1&&life.space('boulogne','fuel')>0){
      this.lots++;rig.fuel--;wear();
    }
    if(age<12||this.detained||(from==='rig'?!this.lots&&this.pump>0&&!this.service:this.lots))return;
    if(life.closed?.(from,t)){
      if(!this.waiting)life.event('«Мазут» · порт закрыт. Ветер рвёт швартовы.');
      this.waiting=true;return;
    }
    this.waiting=false;this.departed=t;
    life.event(from==='rig'?'«Мазут» · в Булонь отправлено '+this.lots+' партий топлива.':'«Мазут» · порожняком на Стальной остров.');
  }
}
