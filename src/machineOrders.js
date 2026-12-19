// One order per exhibit. Travel, linkage position and chain travel are read
// from the live scene. The player can leave a running order to inspect another.
import {pumpPose} from './machineMotion.js';
export const orders={
  ferry:{name:'Опоздавшая смена',result:'Смена на другом берегу.'},
  mine:{name:'Перед осмотром лотка',result:'Лоток свободен. Ковши снова идут.'},
  rig:{name:'Верхняя метка',result:'Ход проверен. Насос снова качает.'}
};
export class MachineOrders {
  constructor(){this.jobs={}}
  start(id){this.jobs[id]={done:false,step:0}}
  update({life,machineTimes},now){
    const f=life.aval,j=this.jobs.ferry;
    if(j&&!j.done){
      if(j.step===0){
        j.hint=f.detained?(f.sailing?'Дождитесь швартовки.':'Держите паром до конца посадки.'):'Задержите паром у причала. Дождитесь конца посадки.';
        if(f.detained&&!f.sailing&&life.now-f.since>=24){j.step=1;j.trips=f.trips}
      }
      if(j.step===1){
        j.hint=f.sailing?'Доставьте смену на другой берег.':f.detained?'Все на борту. Разрешите отход.':f.waiting?'Шквал. Ждите разрешения на вылет.':'Разрешение получено.';
        j.done=f.trips>j.trips;
      }
    }
    for(const id of ['mine','rig']){
      const job=this.jobs[id];
      if(!job||job.done)continue;
      const t=machineTimes[id],stopped=life.sites[id].stopped;
      if(job.step===0){
        if(id==='mine'){
          if(!stopped||job.last!==t)job.since=null;
          job.last=t;
          if(stopped)job.since??=now;
          const left=stopped?Math.max(0,5-(now-job.since)):5;
          job.hint=stopped?'Дайте породе сойти с лотка. Осталось '+Math.ceil(left)+' с.':'Остановите ковши на пять секунд. Дождитесь очистки лотка.';
          if(!left)job.step=1;
        }else{
          job.hint=stopped?'Ниже метки. Доверните кривошип до 5,50 м.':'Остановите привод, когда подвеска достигнет 5,50 м.';
          if(stopped&&pumpPose(t*1.46).height>=5.5)job.step=1;
        }
        if(job.step===1)job.mark=t;
      }
      if(job.step===1){
        if(stopped){
          job.mark=t;
          if(id==='rig'&&pumpPose(t*1.46).height<5.5)job.step=0;
        }
        job.hint=stopped?'Можно включать привод.':life.sites[id].reason||(!life.working(id)?'Дождитесь конца перерыва.':id==='rig'?'Дождитесь полного оборота.':'Пропустите первый ковш.');
        job.done=!stopped&&t-job.mark>=(id==='rig'?2*Math.PI/1.46:1);
      }
    }
    for(const [id,job] of Object.entries(this.jobs))if(job.done)job.hint='✓ '+orders[id].result;
  }
}
