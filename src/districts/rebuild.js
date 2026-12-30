import {buildings} from '../sim/airRaid.js';
const label=key=>buildings.find(b=>b.key===key).name;

// Each wreck belongs to the sector, not to the sortie or the visible mesh.
export class Rebuild{
  constructor(row){this.row=row;this.works=null;this.command=null}
  hit(key){
    const r=this.row;
    this[key]={age:0,left:0,duration:key==='works'?42:32};
    if(key==='works')r.job=0;
    else r.lamp=false;
    r.last=label(key)+' разрушен';
    r.net.log(r,r.last);
  }
  begin(key){
    const r=this.row,job=this[key];
    if(!job||job.left||job.fire||!r.bins[3])return;
    r.bins[3]--;job.left=job.duration;
    r.net.log(r,label(key)+' · выдан ремкомплект');
  }
  describe(key){
    const job=this[key];
    if(!job)return '';
    if(job.fire)return label(key)+' · пожар';
    return label(key)+(job.left?' · восстановление '+Math.ceil(job.left)+' с':this.row.bins[3]?' · завалы':' · нужен ремкомплект');
  }
  step(h){
    for(const key of ['works','command']){
      const job=this[key];
      if(!job)continue;
      job.age+=h;
      if(job.fire)continue;
      if(!job.left){
        if(job.age>=18&&this.row.autoMill)this.begin(key);
        continue;
      }
      job.left-=h;
      if(job.left<=0){
        this[key]=null;
        this.row.last=label(key)+' восстановлен';
        this.row.net.log(this.row,this.row.last);
      }
    }
  }
}
