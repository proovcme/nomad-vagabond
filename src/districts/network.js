import {Rebuild} from './rebuild.js';
import {plot} from '../guard/plot.js';
import {clamp,smooth} from '../rail/dispatch.js';

// A batch is reserved on entry to a machine. Each truckload has exactly
// one owner, including during loss of power at its destination.
export const fortSector=['rail','rail','dover','mine','boulogne','rig'];

// Reports follow the patrol itinerary and the escort's actual outer-roads
// watch. Neither can leave its assignment to replace a fighter or a gun.
function observer(r){
  const l=r.net.life,watch=l.patrol,escort=l.atlantic?.active;
  if(!r.wired)return null;
  if(watch&&watch.destination===r.n.name&&watch.age>=40&&watch.age<78)
    return {name:'Патруль · '+watch.pilot,naval:true};
  if(!r.i&&escort&&!escort.waiting&&escort.age>=110&&escort.age<180)
    return {name:'Эсминец «'+escort.escort+'»',naval:true};
  const f=l.logistics.forts?.find((f,i)=>fortSector[i]===r.n.id&&f.reserve&&!f.dark&&(!f.flying||f.age>1));
  return f?{name:f.root.name}:null;
}
export const works=[
  ['Сборочный арсенал','обоймы','гильзы + ящики',4,13],
  ['Литейная','заготовки','руда',3,17],
  ['Тарный цех','ящики','лес',4,12],
  ['Ремонтные мастерские','ремкомплекты','узлы',3,20],
  ['Вытяжной пресс','гильзы','заготовки',3,15],
  ['Наливная станция','цистерны','мазут',3,18]
];
export const needs=[[2,4],[],[],[],[1],[]];
export const material=[null,'ore','wood','parts',null,'fuel'];
const ease=(a,b,h,k)=>a+(b-a)*(1-Math.exp(-h*k));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const rad=Math.PI/180;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const approach=(a,b,h)=>a+clamp(b-a,-h,h);
export class NightTrain{
  constructor(net){
    this.net=net;this.at=this.to=5;this.speed=this.x=this.gear=0;this.length=0;
    this.auto=true;this.latched=true;this.breaker=false;this.fuel=140;this.rpm=0;this.trip=0;
    this.brake=false;this.motor=false;this.load=0;this.note='Выберите район и вызовите состав';
  }
  get moving(){return this.at!==this.to}
  get left(){return this.length-this.x}
  get station(){return this.net.rows[this.at]}
  get ready(){return !this.moving&&this.latched&&this.motor&&this.fuel>0&&this.rpm>.9&&!this.station.n.off}
  send(to){
    if(this.moving||to===this.at||!this.fuel||this.breaker)return;
    this.to=to;this.latched=false;this.motor=true;this.brake=false;this.x=0;this.gear=0;
    this.length=Math.max(50,dist(this.station.p,this.net.rows[to].p));this.note='Отправление';
  }
  command(k){
    if(k==='driver'){this.auto=!this.auto;this.gear=0;this.brake=false}
    if(k==='thrust'||k==='idle'||k==='brake'){
      this.auto=false;this.brake=k==='brake';this.gear=k==='thrust'?Math.min(4,this.gear+1):0;
    }
    if(k==='contact'&&this.ready){this.breaker=!this.breaker;this.auto=false}
    if(k==='diesel'&&this.fuel&&!this.breaker){this.motor=!this.motor;this.auto=false}
    if(k==='couple'&&!this.moving&&!this.breaker){this.latched=!this.latched;this.auto=false}
    if(k==='refuel'&&this.latched&&this.station.bins[5]&&this.fuel<=160){
      this.station.bins[5]--;this.fuel+=80;
    }
  }
  step(h){
    if(this.auto&&this.moving){
      this.motor=true;
      this.brake=this.left>5&&this.speed*this.speed/26>this.left-3;
      this.gear=this.brake?0:this.left<12?1:4;
    }
    if(!this.fuel)this.motor=false;
    this.rpm=ease(this.rpm,Number(this.motor),h,1.3);
    if(this.moving){
      const limit=Math.sqrt(Math.max(0,30*this.left));
      const target=Math.min(this.motor?this.rpm*this.gear*23:0,limit);
      this.speed=approach(this.speed,this.brake?0:target,h*(this.brake?15:target>this.speed?7:limit<this.speed?16:2));
      this.x+=h*this.speed;
      if(this.left<.15){
        this.speed=0;this.x=this.length;this.at=this.to;this.gear=0;this.brake=false;
        this.latched=this.auto;this.note=this.auto?'Сцепка закрыта':'Замкните сцепку';
      }
    }
    if(this.auto&&!this.moving&&this.latched&&this.motor&&this.ready)this.breaker=true;
    if(!this.ready)this.breaker=false;
    this.load=this.breaker?44:0;
    if(this.motor)this.fuel=Math.max(0,this.fuel-h*(this.breaker?1:this.moving ? .18 : .06));
    if(this.moving&&this.fuel===0){
      this.motor=false;this.auto=true;
      // Tow to the destination on the emergency line.
      this.x=Math.min(this.length,this.x+h*8);
    }
  }
}
export class Sector{
  constructor(net,n,i,p){
    this.net=net;this.n=n;this.i=i;this.p=p;this.bins=Array(6).fill(0);
    this.stock=2;this.made=0;this.job=0;this.autoMill=true;this.power=true;this.feed=true;
    this.oil=true;this.speed=0;this.heat=22;this.trip=false;this.rotation=0;this.wear=0;
    this.rebuild=new Rebuild(this);
    this.ammo=6;this.cool=0;this.shots=0;this.damage=0;this.online=true;this.auto=true;
    this.cable=12;this.winch=0;this.rate=0;this.drift=0;this.wind=0;this.tension=0;
    this.lamp=false;this.tracking=true;this.yaw=this.bearing=0;this.tilt=this.elevation=.48;
    this.incoming=[];this.manualFilter=false;this.raid=null;this.last='На дежурстве';this.flash=0;this.reloading=0;this.black=false;
    this.bins[3]=1;this.bins[5]=1;this.bins[0]=1;
    this.point={x:0,y:0,z:0};
  }
  get live(){return this.n.online&&!this.n.off&&this.n.breakers?.guard!==false&&this.net.life.grid?.local?.connected('guard/'+this.n.id)!==false}
  get industrial(){return this.n.online&&!this.n.off&&this.n.breakers?.works!==false&&this.net.life.grid?.local?.connected('press/'+this.n.id)!==false}
  hitBuilding(key){
    this.rebuild.hit(key);
    this.net.life.civil?.strike(this.n.id+'/'+key);
  }
  get light(){return !this.rebuild.command&&this.lamp&&this.live&&!this.damage}
  get cold(){return this.n.heat.cold}
  get press(){return !this.rebuild.works&&this.industrial&&!this.damage&&!this.trip&&this.power&&!this.cold&&(!!this.job||!this.autoMill)}
  get draw(){return (this.press?4:0)+(this.lamp?2:0)+(Math.abs(this.rate)>.1?2:0)+(this.raid?2:0)}
  get connected(){return !this.rebuild.command&&this.online&&this.live&&!this.damage}
  get danger(){return !!this.raid&&!this.raid.result}
  get alert(){return this.danger&&this.raid.reported}
  get wired(){return this.connected&&!this.net.life.sim?.disconnected.has(this.n.id)}
  get relayed(){return this.alert&&this.raid.filter>=1&&this.wired}
  get aligned(){return Math.abs(wrap(this.bearing-this.yaw))<.055&&Math.abs(this.elevation-this.tilt)<.055}
  get source(){
    const l=this.net.life;
    return [null,l.sites.mine,l.logistics.line[4],l.renewal.store,null,l.sites.rig][this.i];
  }
  get canMake(){
    const key=material[this.i];
    return key?this.source[key]>1:needs[this.i].every(i=>this.bins[i]>0);
  }
  get state(){
    if(this.rebuild.works)return this.rebuild.describe('works');
    return !this.industrial?'Без тока':this.damage?'Повреждён':this.cold?'Холодный цех':this.trip?'Перегрев':!this.power?'Отключён':
      this.job?'В работе '+Math.floor(100*this.job/works[this.i][4])+' %':this.stock>=4?'Склад полон':!this.canMake?'Ждём сырьё':'Готов';
  }
  start(){
    if(this.rebuild.works||!this.canMake||this.job||this.stock>=4||!this.industrial||this.cold||this.trip||this.damage||!this.power)return;
    const key=material[this.i];
    if(key)this.source[key]--;
    else for(const i of needs[this.i])this.bins[i]--;
    if(key==='wood')this.net.life.logistics.timber?.pass(this.source,null,1,this.source.wood,'Тарный цех');
    this.job=.001;
  }
  service(){
    for(const key of ['works','command'])if(this.rebuild[key]&&!this.rebuild[key].left)return this.rebuild.begin(key);
    if(!this.bins[3]||(!this.damage&&!this.trip&&!this.wear)||this.speed>.15)return;
    this.bins[3]--;this.damage=0;this.wear=0;this.trip=false;this.heat=26;
  }
  mill(h){
    this.rebuild.step(h);
    if(this.autoMill&&this.stock<2)this.start();
    this.speed=ease(this.speed,Number(this.press),h,this.press?1.5:.94);
    this.rotation+=this.speed*h*7;
    this.heat+=h*(this.speed*(this.oil?1.1:7.5)-(this.heat-21)*.049);
    if(this.heat>103){this.trip=true;this.power=false}
    if(this.job&&this.feed&&this.press){
      this.job+=h*this.speed;
      if(this.job>=works[this.i][4]){
        const count=works[this.i][3];this.job=0;this.stock+=count;this.made+=count;this.wear++;
        this.net.log(this,works[this.i][1]+' на склад × '+count);
        this.net.life.sim?.report('industry',this.n.id,works[this.i][0],works[this.i][1]+' × '+count,'Выработка',undefined,'millCab-'+this.i);
      }
    }
    if(this.damage){this.damage=Math.max(0,this.damage-h);if(this.damage&&this.autoMill&&this.speed<.1&&this.damage<48)this.service()}
  }
  launch(low=false){
    if(this.raid)return;
    this.raid={number:++this.net.serial,plots:[],slips:[],low,t:0,eta:low?52:68,count:low?2:3,turned:0,reported:false,relay:null,result:'',exit:0,screen:false,pending:0};
    this.last='На дежурстве';
  }
  command(k){
    if(k==='raid'||k==='low')this.launch(k==='low');
    if(k==='duty')this.auto=!this.auto;
    if(k==='link')this.online=!this.online;
    if(k.startsWith('receive:'))this.net.life.raid?.wave?.accept(k.slice(8),this);
    if(k==='filter')this.manualFilter=!this.manualFilter;
    if(k==='verify'&&this.alert&&this.wired&&this.raid.slips.length>1&&!this.raid.verified){
      this.raid.verified=true;
      this.net.life.sim?.report('defence',this.n.id,this.n.name,'H'+this.raid.number+' · сведения сопоставлены','Фильтр',undefined,'sectors-'+this.i);
    }
    if(k==='lamp'){this.auto=false;this.lamp=!this.lamp}
    if(k==='follow'){this.auto=false;this.tracking=!this.tracking}
    if(['left','right','up','down'].includes(k)){
      this.auto=this.tracking=false;
      this.yaw+=((k==='right')-(k==='left'))*rad*3;
      this.tilt=clamp(this.tilt+((k==='up')-(k==='down'))*rad*3,.02,1.48);
    }
    if(['pay','stop','haul'].includes(k)){this.auto=false;this.winch=(k==='pay')-(k==='haul')}
    if(k==='report'&&this.danger&&this.raid.t>=3&&this.live&&!this.raid.reported)this.report('Местный пост');
    if(k==='fire')this.fire();
    if(k==='reload'&&this.bins[0]&&this.ammo<=3&&!this.reloading){this.reloading=4;this.bins[0]--}
    if(k==='machine'){this.autoMill=!this.autoMill;if(this.autoMill)this.oil=this.feed=this.power=true}
    if(['power','feed','oil'].includes(k)){this.autoMill=false;this[k]=!this[k]}
    if(k==='batch'){this.autoMill=false;this.start()}
    if(k==='fix')this.service();
  }
  report(name,naval=false){
    const a=this.raid;
    a.reported=true;a.reporter=name;a.received=this.net.life.now;a.filter=0;
    this.last=a.low?'Низкая группа под облаками':'Группа на подступах';
    if(naval)a.naval=name+' · донесение принято, КП 0'+(this.i+1);
  }
  sighting(a,name){
    if(a.slips.some(q=>q.name===name))return;
    const time=this.net.life.now;
    a.slips.push({name,time,range:Math.round((26*a.eta+34)/50)*50});
    this.net.life.sim?.report('defence',this.n.id,name,'КП 0'+(this.i+1)+' · H'+a.number+' · '+a.slips.at(-1).range+' м','Донесение',undefined,'sectors-'+this.i);
  }
  transmit(a){
    a.sent=true;
    const name=a.reporter;
    this.sighting(a,name);
    const note=name+' · донесение принято, КП 0'+(this.i+1);
    this.net.log(this,note);
    this.net.life.meridian?.post(this.net.life.now,name,'КП 0'+(this.i+1)+' · '+this.n.name+' · '+(a.low?'группа под облаками':'группа на подходе'));
  }
  fire(){
    if(!this.danger||!this.live||this.damage||this.cool||!this.ammo||this.reloading)return;
    const a=this.raid;
    this.ammo--;this.cool=4.4;this.flash=.62;this.shots++;
    if(!a.reported||!this.aligned||a.eta>21){this.last='Разрыв в стороне';return}
    if(!this.light&&(this.net.dark||this.n.storm>.55)){this.last='Потеряли цель в темноте';return}
    a.pending=1.2;this.last='Залп';
  }
  step(h){
    this.mill(h);
    this.cool=Math.max(0,this.cool-h);this.flash=Math.max(0,this.flash-h);
    if(this.reloading&&this.live&&(this.reloading=Math.max(0,this.reloading-h))===0)this.ammo+=3;
    const a=this.raid;
    if(this.auto){
      this.lamp=this.danger||this.incoming.length>0;this.tracking=true;
      this.winch=this.danger&&this.wind<19?1:-1;
      if(this.ammo<=3)this.command('reload');
    }
    const surge=this.wind>22;
    const order=this.live&&!this.damage?(surge?-1:this.winch):0;
    this.rate=ease(this.rate,order*4,h,2.1);
    this.cable=clamp(this.cable+h*this.rate,12,105);
    if(this.cable===12&&this.rate<0||this.cable===105&&this.rate>0)this.rate=0;
    this.drift=ease(this.drift,clamp(this.wind*.027,0,.72),h,.72);
    this.tension=3+this.wind*this.wind*.019+Math.abs(this.rate)*.21;
    if(!a){
      if(this.live&&this.tracking&&this.lamp){
        this.yaw=Math.sin(this.net.now*.29)*1.13;
        this.tilt=.48+.24*Math.sin(this.net.now*.17);
      }
      return;
    }
    a.t+=h;
    if(a.result){if((a.exit+=h)>13)this.raid=null;return}
    a.eta=Math.max(0,a.eta-h);
    const guard=this.net.life.raid;
    const radar=this.connected&&this.net.rows[0].connected&&guard?.live&&guard?.armed;
    const warning=a.low?(radar&&guard.scout.height>=45?4:10):radar?2:4;
    if(this.auto&&this.live&&!this.damage&&!a.reported&&a.t>=1){
      const witness=observer(this);
      if(witness&&a.t>=(witness.naval?1:3))this.report(witness.name,witness.naval);
      else if(a.t>=warning)this.report(warning===2||a.low&&warning===4?'Chain Home':'Местный пост');
    }
    if(a.reported){
      if(this.wired){
        if(!a.sent)this.transmit(a);
        if(a.t>=4&&radar&&(!a.low||guard.scout.height>=45))this.sighting(a,'Chain Home');
        if(a.t>=(a.low?10:4))this.sighting(a,'Местный пост');
        if(a.t>=(a.low?15:7))this.sighting(a,'ВНОС · '+this.n.name);
        if(!this.manualFilter||a.verified)a.filter+=h;
        if(a.filter>=1&&!a.announced){
          a.announced=true;
          this.net.life.sim?.report('defence',this.n.id,this.n.name,'H'+a.number+' · принято сектором','Группа',undefined,'sectors-'+this.i);
        }
      }
      plot(a.plots,this.net.life.now,this.relayed?26*a.eta+34:null);
    }
    if(this.relayed&&!a.relay){
      const buddy=this.net.rows.find(r=>r!==this&&r.wired&&!r.danger&&r.auto);
      if(buddy){a.relay=buddy;this.net.log(this,'Передано на КП · '+buddy.n.name)}
    }
    if(a.relay&&(!this.wired||!a.relay.wired||a.relay.danger))a.relay=null;
    this.point.x=42*Math.sin(a.t*.062);this.point.y=a.low?35:119;this.point.z=26*a.eta+34;
    this.bearing=Math.atan2(this.point.x+14,this.point.z-8);
    this.elevation=Math.atan2(this.point.y-4,Math.hypot(this.point.x+14,this.point.z-8));
    if(this.live&&this.tracking&&a.reported){
      this.yaw+=clamp(wrap(this.bearing-this.yaw),-h*.87,h*.87);
      this.tilt=approach(this.tilt,this.elevation,.55*h);
    }
    if(a.turned<a.count&&a.low&&!a.screen&&a.eta<26&&this.cable*Math.cos(this.drift)>60){
      a.screen=true;a.turned++;this.last='Тросы вынудили ведущего отвернуть';
    }
    if(a.turned<a.count&&!a.help&&a.eta<32&&a.relay&&!a.relay.danger&&a.relay.ammo>=2&&!a.relay.cool){
      a.help=true;a.relay.ammo-=2;a.relay.cool=5;a.relay.flash=.62;a.relay.shots++;
      a.turned++;this.last=a.relay.n.name+' прикрыл фланг';this.net.log(this,this.last);
    }
    if(this.auto&&a.eta<=19&&a.turned<a.count&&a.reported&&this.aligned&&!a.pending)this.fire();
    if(a.pending&&(a.pending=Math.max(0,a.pending-h))===0&&a.eta>0&&a.turned<a.count)a.turned++;
    if(a.turned>=a.count||!a.eta){
      const leak=a.turned<a.count;
      if(leak){
        if(this.net.life.civil)this.hitBuilding('works');
        else this.damage=64;
        const line=this.n.links.find(l=>!l.open&&!l.broken);
        if(line)this.net.life.grid.trip(line);
      }
      a.result=leak?'Прорыв · повреждён цех':'Отбой · район цел';
      this.last=a.result;this.net.log(this,a.result);
    }
  }
}
export class DistrictNetwork{
  constructor(life,positions){
    this.life=life;this.now=0;this.dark=false;this.next=240;this.wave=0;this.serial=0;
    this.rows=life.grid.nodes.map((n,i)=>new Sector(this,n,i,positions[i]));
    this.train=new NightTrain(this);
    this.trips=[];this.dispatch=true;
  }
  log(r,msg){this.life.logistics.record(r.n.name+' · '+msg)}
  get alerts(){return this.rows.reduce((sum,r)=>sum+Number(r.relayed||r.incoming.length>0),0)}
  get count(){return this.rows.filter(r=>r.danger).length}
  send(i,target){
    const from=this.rows[i],to=this.rows[target];
    if(!from.stock||!from.industrial||from.rebuild.works||from.damage||to.bins[i]>=3||this.trips.some(t=>t.from===from))return;
    from.stock--;this.trips.push({from,to,left:0,time:5+dist(from.p,to.p)/96});
    this.log(from,works[i][1]+' → '+to.n.name);
    this.life.sim?.report('freight',from.n.id,from.n.name,'Курьер № '+(i+1)+' · '+works[i][1]+' → '+to.n.name,'Отправка',undefined,'delivery-'+i);
  }
  routes(){
    for(const r of this.rows){
      // A damaged repair shop can still use kits already in its yard.
      if(r.i===3&&r.rebuild.works&&!r.bins[3]&&r.stock){r.stock--;r.bins[3]++}
      for(const i of [...needs[r.i],0,3,5]){
        if(!r.bins[i]&&(i!==5||this.train.at===r.i))this.send(i,r.i);
      }
    }
  }
  attack(){
    if(this.count)return;
    const i=this.wave++%6;
    for(const k of [0,2,4])this.rows[(i+k)%6].launch(k===2);
    this.next=this.now+505;
  }
  step(dt){
    if(this.now>=this.next&&!this.count)this.attack();
    for(let left=dt;left>1e-8;left-=.08){
      const h=Math.min(left,.08);this.now+=h;
      const train=this.train;
      const coastal=this.life.raid;
      // The coast can draw one loaded clip from the Dover arsenal when
      // its railway magazine is empty. The same crate cannot go to a fort.
      const west=this.rows[0];
      if(coastal?.active&&coastal.alert&&!coastal.result&&coastal.rounds===0&&west.connected&&west.bins[0]){
        west.bins[0]--;coastal.rounds+=3;
        this.log(west,'Дандженесс · три залпа со склада арсенала');
      }
      train.step(h);
      for(const r of this.rows){
        r.n.mobile=train.station===r?train.load:0;
        r.wind=r.n.wind;r.step(h);r.n.press=r.press?4:0;r.n.defence=r.draw-r.n.press;
        if(r.n.id==='boulogne'&&coastal?.service)r.n.defence+=coastal.service.pumpLoad+Number(!!coastal.lights);
      }
      for(let i=this.trips.length-1;i>=0;i--){
        const t=this.trips[i];t.left+=h;
        if(t.left<t.time||!t.to.industrial)continue;
        this.life.sim?.report(t.from.i===0?'military':'industry',t.to.n.id,t.to.n.name,'Курьер № '+(t.from.i+1)+' · '+works[t.from.i][1],'Приёмка');
        t.to.bins[t.from.i]++;t.from.lastDelivery={to:t.to.i,time:this.life.now};this.log(t.to,'Приняли · '+works[t.from.i][1]);
        this.trips.splice(i,1);
      }
      if(this.dispatch&&Math.floor(this.now)!==Math.floor(this.now-h))this.routes();
    }
  }
}
