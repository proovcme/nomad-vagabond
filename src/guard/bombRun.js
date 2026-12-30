import {buildings,contact,datum,fall,roof} from '../sim/airRaid.js';
import {smooth} from '../rail/dispatch.js';

const bay=6,drop=.96,interval=3;
const coords=p=>({x:p.x,y:p.y,z:p.z});

// Keep the initial interception corridor. On final approach each pilot
// moves onto his own run. The wingman trails, avoiding a crossing collision.
export class BombRun{
  constructor(wave){
    this.wave=wave;this.falling=[];this.impacts=[];this.released=0;
    for(const g of wave.groups){g.hits=0;g.pendingBombs=0}
  }
  approach(b,t,position){
    const g=b.group,p=b.pose,second=b.i%2;
    const u=smooth((t-g.end+49)/38),lag=second*interval*u;
    position(g,t-lag,p,second);
    if(u<=0)return;
    const sn=Math.sin(g.heading),cs=Math.cos(g.heading);
    const target=roof(g.goal,buildings[second]);
    const length=g.speed*g.end-second*32;
    const x=target.x-g.x-sn*length-second*46*cs;
    const z=target.z-g.z-cs*length+second*46*sn;
    p.x+=u*x;p.z+=u*z;
    p.y+=u*Math.max(0,target.y+78-g.y);
    if(u<1){
      const f=(t-g.end+49)/38,rate=6*f*(1-f)/38;
      const speed=g.speed*(1-second*interval*rate);
      p.yaw=Math.PI/2+Math.atan2(sn*speed+x*rate,cs*speed+z*rate);
    }
    if(b.released||g.outcome)return;
    const time=Math.sqrt(2*Math.max(0,p.y-drop-target.y)/9.81);
    const delay=(1-Math.exp(-.044*time))/.044-bay/g.speed;
    if(t<g.end+second*interval-delay)return;
    b.released=true;g.pendingBombs++;this.released++;
    this.falling.push({g,i:b.i,x:p.x-sn*bay,y:p.y-drop,z:p.z-cs*bay,
      vx:sn*g.speed,vy:0,vz:cs*g.speed,wind:this.wave.combat.field.windAt?.(p)||{...this.wave.combat.field.air}});
    this.wave.log(g,g.goal,'Сброс · борт '+(second+1),'raidSite');
  }
  settle(g){
    if(g.outcome||g.pendingBombs||this.wave.combat.planes.some(b=>b.group===g&&!b.down&&!b.exit&&!b.released))return;
    this.wave.finish(g,g.hits>0);
  }
  step(h,t){
    const w=this.wave;
    while(this.impacts.length&&t-this.impacts[0].at>7)this.impacts.shift();
    for(let i=this.falling.length-1;i>=0;i--){
      const q=this.falling[i],from=coords(q);
      fall(q,h,q.wind);
      let best=Infinity,site=null,part=null;
      for(const s of w.stations){
        if(Math.abs(q.x-s.x)>40||Math.abs(q.z-s.z)>40)continue;
        for(const target of buildings){
          const k=contact(from,q,s,target);
          if(k<best){best=k;site=s;part=target}
        }
        const deck=s.y-datum;
        if(from.y>=deck&&q.y<=deck){
          const k=(from.y-deck)/(from.y-q.y),c=Math.cos(s.yaw||0),sn=Math.sin(s.yaw||0);
          const x=from.x+(q.x-from.x)*k-s.x,z=from.z+(q.z-from.z)*k-s.z;
          if(k<best&&Math.abs(x*c-z*sn)<32&&Math.abs(z*c+x*sn)<15.5){best=k;site=s;part=null}
        }
      }
      if(!site&&q.y>q.g.goal.y-datum-75)continue;
      this.falling.splice(i,1);q.g.pendingBombs--;
      if(site){
        const hit={at:t,x:from.x+(q.x-from.x)*best,y:from.y+(q.y-from.y)*best,z:from.z+(q.z-from.z)*best};
        this.impacts.push(hit);
        if(part){
          q.g.hits++;w.s.damage=true;
          site.row.hitBuilding(part.key);
          w.log(q.g,site,part.name+' · прямое попадание',part.key==='works'?'millCut-'+site.row.i:'sectorCut-'+site.row.i);
        }
      }
      if(!part)w.log(q.g,site||q.g.goal,site?'Разрыв на настиле':'Мимо острова','raidSite');
    }
    for(const g of w.groups)if(!g.outcome)this.settle(g);
  }
}
