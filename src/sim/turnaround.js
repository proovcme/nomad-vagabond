// @ts-check
// The same stores supply the battery and the flight line. One industrial
// batch is issued at the start of a job and remains with the crew on a trip.
/** @typedef {{live:boolean,bins:number[]}} Stores */
/** @typedef {{fuel:number}} Depot */
/** @typedef {'inspect'|'repair'|'reserve'|'arm'|'pump'|'clear'} Job */
const clips=0,kit=3;
export const belt=480;
export class Turnaround{
  constructor(){
    /** @type {{job:Job,label:string,seconds:number}[]} */
    this.queue=[];
    this.left=0;this.issued=false;this.filled=false;
    this.lamps=true;this.hand=false;this.block='';this.completed=0;
    this.trip=0;this.turn=0;this.stand=0;this.offset=0;
  }
  get busy(){return !!this.queue.length}
  get pumping(){return this.queue[0]?.job==='pump'}
  get pumpLoad(){return (this.pumping&&this.issued&&!this.hand?2:0)}
  get status(){
    if(!this.busy)return 'Борт готов';
    return this.block||this.queue[0].label+' · '+Math.ceil(this.left*(this.pumping&&this.hand?3:1))+' с';
  }
  /** @param {Depot} depot */
  launch(depot){
    if(this.busy||(!this.filled&&!depot.fuel))return false;
    if(!this.filled)depot.fuel--;
    this.filled=false;
    return true;
  }
  /** @param {number} hits @param {number} spent @param {boolean} lost
   * @param {number} stand @param {number} offset */
  receive(hits,spent,lost,stand,offset){
    if(this.busy)return;
    this.stand=stand;this.offset=offset;
    this.trip=5+Math.abs(104-stand)/9;
    this.queue.push({job:'inspect',label:'Выезд смены',seconds:this.trip});
    if(lost||hits)this.queue.push(lost?{job:'reserve',label:'Подготовка запасного И-16',seconds:42}:
      {job:'repair',label:'Ремонт · пробоин '+hits,seconds:6+hits*4});
    if(lost||spent)this.queue.push({job:'arm',label:'Набивка лент',seconds:4+Math.ceil((lost?belt:spent)/40)});
    this.queue.push({job:'pump',label:'Заправка',seconds:9},{job:'clear',label:'Убрать колодки',seconds:this.trip});
    this.left=this.queue[0].seconds;
  }
  /** @param {number} dt @param {Stores|undefined} store @param {Depot} depot */
  step(dt,store,depot){
    while(dt>0&&this.busy){
      const job=this.queue[0].job;
      this.block='';
      if(job==='pump'&&!this.hand&&!store?.live){this.block='Нет тока · включите ручной насос';return}
      if(!this.issued){
        if(job==='pump'){
          if(!depot.fuel){this.block='Ждём горючее · «Фитиль»';return}
          depot.fuel--;
        }
        if(job==='arm'||job==='repair'||job==='reserve'){
          const i=job==='arm'?clips:kit;
          if(!store?.bins?.[i]){this.block=i===clips?'Ждём арсенал · обоймы':'Ждём мастерские · ремкомплект';return}
          store.bins[i]--;
        }
        this.issued=true;
      }
      const rate=this.pumping&&this.hand?1/3:1;
      const used=Math.min(this.left,dt*rate);
      this.left-=used;dt-=used/rate;
      if(this.left>1e-8)return;
      if(job==='pump')this.filled=true;
      this.queue.shift();this.left=this.queue[0]?.seconds||0;
      this.issued=false;
      if(!this.busy)this.completed++;
    }
  }
}
