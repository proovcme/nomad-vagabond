import {sheets,desks as labels} from '../sim/core.js';
import {printTime} from '../rail/block.js';
import {via} from '../rail/register.js';
import {portOrder} from './portRegister.js';
import {industrialLedger} from './industrialLedger.js';
import {fortSector} from '../districts/network.js';

export const desks=sheets.map(key=>labels[key]);
const keys=['plants','routes','guard','ports','signals','defence'];
const civil={glass:'yard',sand:'yard',cart:'yard',rotor:'yard',wood:'rail',grain:'boulogne',pit:'boulogne',picardy:'boulogne',rig:'rig'};
const strip=s=>String(s||'').replace(/<br>/g,' · ').replace(/<[^>]*>/g,'');
const digit=s=>Number(s.at(-1));
export const day=t=>1+Math.floor((480+2*t)/1440);
const names=['А. Леруа','М. Обри','Ж. Мартен'];
export const penFor=name=>Math.max(0,names.indexOf(name));
function place(l,r){
  const k=r.key;
  if(/^post\d/.test(k))return fortSector[digit(k)];
  if(/^(shop|lorry|aa|sector)\d/.test(k))return l.districts.rows[digit(k)].n.id;
  return civil[k]||l.grid.nodes.find(n=>n.name===(r.place||r.start))?.id||'dover';
}
export function localCopy(n,grid){
  const w=n.water,h=n.heat;
  return {id:n.id,name:n.name,x:n.x,y:n.y,work:n.work,online:n.online,demand:n.demand,output:n.output,
    battery:n.battery,limit:n.limit,brake:n.brake,water:{...w,level:w.level,bar:w.bar},
    heat:{...h},pump: grid.power(n.id,'city','pump/'+n.id),
    blocks:n.blocks.map(b=>({serial:b.serial,blown:b.blown,volts:b.volts,amps:b.amps,
      homes:b.homes.map(q=>({id:q.id,volts:q.volts,amps:q.amps,kw:q.kw,blown:q.blown}))}))};
}
function summary(i,n){
  if(i===0)return 'Башня '+Math.round(n.water.tower)+' л · '+n.water.bar.toFixed(2)+' бар · '+(n.water.burst?'Прорыв':n.water.main?'Магистраль открыта':'Перекрыто');
  if(i===1)return 'Подача '+Math.round(n.heat.supply)+'° · обратка '+Math.round(n.heat.back)+'° · '+(n.heat.running?'циркуляция есть':'циркуляции нет');
  return 'Выработка '+Math.round(n.output)+' · заявка '+Math.round(n.demand)+' кВт · '+(n.online?'шины под током':'нет напряжения');
}
function reportText(r){
  return [r.reason?.why,r.status||r.cycle,r.manifest||r.output].filter(Boolean).map(strip).join(' · ');
}

// Times are expressed in the same accelerated port seconds as the railway.
// Only the receiving clerk's copy is exposed to the book. Never retain a
// mutable bunker, district, ship or train reference in that copy.
export class Office{
  constructor(life,north){
    this.life=life;this.north=north;this.grid=life.grid;this.grid.office=this;
    this.lines=life.sim.disconnected;this.journal=[];this.serial=0;this.version=0;this.pending=null;
    this.files=new Map();this.plates=new Map();this.history=new Map();this.feeds=[];this.cables=[];this.notices=[];this.shift=0;this.last=-1;
    this.inbox=[];this.north.register.sim=life.sim;
    life.sim.subscribe(e=>{
      if(e.kind==='report')this.file(sheets.indexOf(e.desk),e.district,e.from,e.body,e.type,e.station,e.time,e.view);
    });this.raw=null;this.notice='';this.operator=names[0];this.north.register.clerk=this.operator;
    this.log('Вахта','Принят журнал. Сверены часы.');
  }
  get now(){return this.north.now}
  log(from,body,type='Запись',time=this.now){
    const row={n:++this.serial,from,body,type,time,at:this.now,by:this.operator};
    if(['Донесение','Группа','Фильтр'].includes(type))row.desk=9;
    if(type==='Телефон')row.desk=2;
    if(type==='Сводка')row.desk=desks.findIndex(d=>from.startsWith(d+' · '));
    this.journal.unshift(row);if(this.journal.length>96)this.journal.pop();this.version++;
    return row;
  }
  file(i,id,from,body,type,station,time=this.now,view){
    this.inbox.push({i,id,from,body,type,time,station,view});
    if(this.inbox.length>128)this.inbox.shift();
  }
  receive(){
    for(let i=0;i<this.inbox.length;){
      const f=this.inbox[i];
      if(this.now-f.time<.6||this.route(0,f.id).fault||
        (f.station!=null&&via(this.north,f.station))){i++;continue}
      const e=this.log(f.from,f.body,f.type,f.time);e.desk=f.i;e.area=f.id;e.view=f.view;
      this.inbox.splice(i,1);
    }
  }
  route(i,key,r){
    const l=this.life,n=this.north;
    const id=i<3?key:i===3||/^(phone|wire|express|freight)\d/.test(key)?'rail':key==='wireless'?'yard':place(l,r);
    const node=this.grid.byId[id];
    let fault=this.lines.has(id)?'Штепсель вынут':!node.online&&node.battery<=0?'Нет питания на узле':'';
    if(i===3)fault=via(n,n.trains[digit(key)].index)||fault;
    if(/^phone\d/.test(key))fault=via(n,digit(key))||fault;
    if(/^(freight|express)\d/.test(key)){
      const train=(key.startsWith('express')?n.trains:n.freights)[digit(key)];
      fault=via(n,train.index)||fault;
    }
    if(/^(aa|sector)\d/.test(key)&&!l.districts.rows[digit(key)].connected)fault='КП не отвечает';
    if(/^post\d/.test(key)&&l.logistics.forts[digit(key)].dark)fault='Форт не отвечает';
    return {id,name:node.name,fault};
  }
  tick(ledger=false,force=false){
    const tick=Math.floor(this.now*2);
    if(force||this.last!==tick){
      this.last=tick;
      for(const node of this.grid.nodes){
        const id=node.id,old=this.plates.get(id);
        const wire=this.route(0,id);
        const alarm=[node.water.burst,node.water.main,node.heat.running,node.online,node.brake].join();
        const latest=this.grid.local.log[0];
        const changed=latest&&latest.b.n===node&&old?.lastFault!==latest;
        if(!wire.fault&&changed){
          this.notices.unshift({...latest,time:this.now});this.notices.length=Math.min(8,this.notices.length);
          this.log('ТП '+latest.b.serial,latest.msg,'Телефон').area=id;
        }
        if(!wire.fault&&(!old||force||changed||old.alarm!==alarm||this.now-old.time>=5)){
          const value=localCopy(node,this.grid);
          this.plates.set(id,{value,time:this.now,alarm,lastFault:changed?latest:old?.lastFault});
          const series=this.history.get(id)||[];
          if(!series.length||this.now-series.at(-1).time>=1){
            series.push({time:this.now,values:[[value.water.tower/1000,value.water.raw/1000],[value.heat.supply,value.heat.back],[value.output,value.demand]]});
            if(series.length>60)series.shift();
            this.history.set(id,series);
          }
          if(old&&old.alarm!==alarm){
            const q=old.value;
            const update=[q.water.burst!==value.water.burst||q.water.main!==value.water.main,
              q.heat.running!==value.heat.running,q.online!==value.online||q.brake!==value.brake];
            update.forEach((v,i)=>{if(v)this.log(desks[i]+' · '+node.name,summary(i,value),'Сводка').area=id});
          }
        }
      }
      for(const l of this.grid.lines){
        const prev=this.cables[l.i];
        if(!prev||(!this.lines.has(l.a.id)||!this.lines.has(l.b.id))&&
          (force||this.now-prev.time>=5||prev.open!==l.open||prev.broken!==!!l.broken)){
          this.cables[l.i]={a:l.a,b:l.b,i:l.i,flow:l.flow,open:l.open,broken:!!l.broken,time:this.now};
        }
      }
      for(const r of this.life.districts.rows){
        if(this.lines.has(r.n.id))continue;
        const prior=this.feeds[r.i];
        if(!prior||force||this.now-prior.time>=3||r.stock!==prior.stock){
          this.feeds[r.i]={state:r.state,stock:r.stock,time:this.now};
        }
      }
      this.receive();
      this.advance();
    }
    if(ledger&&(force||this.readAt!==tick)){
      this.readAt=tick;
      this.raw=industrialLedger(this.life,this.north);
      this.received={};
      for(const [j,group] of keys.entries()){
        this.received[group]=this.raw[group].map(row=>{
          const k=row.key,prior=this.files.get(k),wire=this.route(j+4,k,row);
          // The exchange, receiver and local sector telephone are instruments.
          // Their own circuit lamps and received messages need no second call.
          const local=j===4||j===5&&!wire.fault;
          const changed=prior?.value.reason?.why!==row.reason?.why||row.held!==prior?.value.held;
          if(local||(!wire.fault&&(force||!prior||changed||this.now-prior.time>=3))){
            const copy={...row,shipments:row.shipments?.slice()};
            if(j===1&&copy.position!=null)copy.position=Math.round(copy.position*4)/4;
            if(j===1&&/^(freight|express)\d/.test(k)){
              const train=(k.startsWith('express')?this.north.trains:this.north.freights)[digit(k)];
              const m=this.north.register.location(train);
              copy.position=m?.enroute ? .5 : 0;
              if(m?.enroute)copy.status=printTime(m.time)+' · отправлен, ждут прибытия';
            }
            this.files.set(k,{time:this.now,value:copy});
          }
          return this.files.get(k)?.value||{...row,inputs:[],output:'—',status:'Донесений нет',cycle:'—',manifest:'',position:null,reason:null,wagons:[],actions:[],shipments:[]};
        });
      }
    }
    return this.received;
  }
  select(i,key){
    const r=i===3?null:i>=4?this.files.get(key)?.value:null;
    const route=this.route(i,key,r||{key});
    const post=i<3?this.plates.get(key):i===3?{time:this.north.register.location(this.north.trains[digit(key)])?.time}:this.files.get(key);
    const m=i===3?this.north.register.location(this.north.trains[digit(key)]):null;
    const source=i<3?desks[i]+' · '+route.name:i===3?'Экспресс № '+this.north.trains[digit(key)].number:r?.title||route.name;
    return {i,key,source,view:i===3?'rapid-'+digit(key):r?.view,...route,time:post?.time,body:i<3&&post?summary(i,post.value):i===3?(m?this.north.stops[m.i].name+(m.enroute?' · отправлен':' · на станции'):'Ждём донесения'):reportText(r||{})};
  }
  stamp(row,p){
    row.desk=p.i;row.area=p.id;row.view=p.view;
  }
  pull(id){
    if(this.lines.has(id))this.lines.delete(id);else this.lines.add(id);
    if(this.pending?.p.id===id&&this.lines.has(id))this.cancel('Линия разъединена');
    this.log(this.grid.byId[id].name,this.lines.has(id)?'Разъединено на коммутаторе':'Линия вновь подключена','Связь');
    this.tick(true,true);
  }
  propose(p){
    const {i,key}=p,l=this.life,n=this.grid.byId[p.id];
    const change=(title,read,run)=>({title,read,run,value:read()});
    if(p.fault)return null;
    if(i===0)return change(n.water.main?'Закрыть задвижку':'Открыть задвижку',()=>n.water.main,()=>n.water.command('valve',this.grid,n));
    if(i===1)return change(n.heat.pump?'Остановить циркуляционный насос':'Пустить циркуляционный насос',()=>n.heat.pump,()=>this.grid.command('pump-'+n.id));
    if(i===2)return change(n.brake?'Снять тормоз ВЭС':'Затормозить ВЭС',()=>n.brake,()=>this.grid.command('rotor-'+n.id));
    if(i===3||/^(express|freight)\d/.test(key)){
      const d=(key.startsWith('freight')?this.north.freights:this.north.trains)[digit(key)];
      if(!d.at)return null;
      const number=d.number,index=d.index;
      return change(d.hold?'Снять задержку':'Задержать отправление',()=>d.at&&d.number===number&&d.index===index?d.hold:null,()=>this.north.action(d,'hold'));
    }
    if(/^shop\d/.test(key)){
      const s=l.districts.rows[digit(key)];
      return change(s.power?'Остановить станок':'Включить станок',()=>s.power,()=>s.command('power'));
    }
    const berth=this.raw?.ports.find(q=>q.key===key||q.order===key);
    if(berth?.order)return change(berth.held?'Разрешить отход':'Задержать у причала',()=>{
      const k=berth.order;
      return k==='ferry'?l.aval.detained:k==='tanker'?l.bunker.detained:k==='reper'?l.renewal.voyage.hold:l.vessels.find(v=>v.id===k).detained;
    },()=>portOrder(l,berth.order));
    if(/^(aa|sector)\d/.test(key)){
      const s=l.districts.rows[digit(key)];
      return change(s.auto?'Местное управление':'Передать дежурной смене',()=>s.auto,()=>s.command('duty'));
    }
    return null;
  }
  event(stage){
    const a=this.pending;
    if(a?.cmd)this.life.sim.emit({kind:'order',stage,source:a.p.source,number:a.no,text:a.text});
  }
  send(p,order=false){
    if(this.pending||p.fault)return false;
    const cmd=order?this.propose(p):null;
    if(order&&!cmd)return false;
    const text=cmd?.title||'Дать сводку';
    const note=this.log(p.source,text,order?'Приказ':'Запрос');
    this.stamp(note,p);this.pending={p,cmd,text,no:note.n,since:this.now,stage:'Вызов',due:this.now+1};this.notice='';this.event('sent');
    return true;
  }
  cancel(reason='Отменено дежурным'){
    const a=this.pending;if(!a)return;
    this.event('cancelled');this.notice='№ '+a.no+' · '+reason;this.stamp(this.log(a.p.source,this.notice,'Снят'),a.p);
    this.pending=null;
  }
  confirm(){
    const a=this.pending;if(a?.stage!=='Повтор')return;
    if(this.select(a.p.i,a.p.key).fault)return this.cancel('Обрыв при повторе');
    this.event('confirmed');a.stage='Передан';a.due=this.now+.75;
    this.stamp(this.log(a.p.source,'№ '+a.no+' · повтор верен','Подписан'),a.p);
  }
  advance(){
    const a=this.pending;if(!a)return;
    if(this.now-a.since>15)return this.cancel('Срок вызова истёк');
    const p=this.select(a.p.i,a.p.key);
    if(p.fault)return this.cancel(p.fault);
    if(a.stage==='Повтор'||this.now<a.due)return;
    const label='№ '+a.no+' · ';
    if(!a.cmd){
      this.pending=null;this.tick(true,true);
      const q=this.select(p.i,p.key);
      this.notice=label+q.body;this.stamp(this.log(q.source,this.notice,'Принято',q.time??this.now),p);return;
    }
    if(a.cmd.read()!==a.cmd.value)return this.cancel('Обстановка изменилась');
    if(a.stage==='Вызов'){
      a.stage='Повтор';this.stamp(this.log(p.source,label+a.text,'Повтор'),p);return;
    }
    a.cmd.run();
    if(a.cmd.read()===a.cmd.value)return this.cancel('Не исполнено');
    this.event('executed');this.pending=null;this.notice=label+a.text+' · исполнено';
    this.stamp(this.log(p.source,this.notice,'Квитанция'),p);this.tick(true,true);
  }
  relieve(){
    if(this.pending)return;
    const old=this.operator;
    this.shift++;this.operator=names[this.shift%names.length];this.north.register.clerk=this.operator;
    const faults=[...this.lines].map(k=>this.grid.byId[k].name);
    this.log('Смена',old+' сдал · '+this.operator+' принял · '+(faults.length?'без связи '+faults.join(', '):'проверить линии')+' · жезлов вне аппарата '+this.north.sections.filter(b=>b.owner).length,'Подпись');
  }
}
