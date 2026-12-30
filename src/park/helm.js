import {clamp} from '../rail/dispatch.js';
const ease=(v,t,h,k)=>v+(t-v)*(1-Math.exp(-h*k));
const degrees=180/Math.PI;
const step=.04;
export class Helm{
  constructor(plane,length,nominal,heading,position){
    this.plane=plane;this.length=length;this.cruise=nominal;this.heading=heading;
    this.x=position.x;this.y=position.y;this.z=position.z;
    this.rpm=this.throttle=.7;this.speed=nominal;this.stick=this.trim=this.pitch=this.bank=this.vy=this.rudder=0;
    this.motor=true;this.flaps=false;this.cooling=true;this.temp=70;this.stall=this.hot=false;
    this.spin=0;this.pilot=null;this.scan=0;this.clearance=0;
  }
  command(k){
    if(k==='pilot'){
      this.pilot=this.pilot||!this.motor?null:{course:this.heading,alt:this.y,speed:this.cruise};
      return;
    }
    if(this.pilot){
      if(k==='left'||k==='right')this.pilot.course+=(k==='left'?-1:1)*Math.PI/18;
      else if(k==='up'||k==='down')this.pilot.alt+=k==='up'?25:-25;
      else if(k==='more'||k==='less')this.pilot.speed=clamp(this.pilot.speed+(k==='more'?1:-1)*this.cruise*.05,this.cruise*.75,this.cruise*1.12);
      else if(k==='level'||k==='ignition')this.pilot=null;
      else if(k!=='cooling'&&k!=='flaps')return;
      if(this.pilot&&!['cooling','flaps'].includes(k))return;
    }
    if(k==='ignition'&&(!this.hot||this.temp<85)){this.hot=false;this.motor=!this.motor}
    if(k==='cooling')this.cooling=!this.cooling;
    if(k==='flaps'&&this.plane)this.flaps=!this.flaps;
    if(k==='more'||k==='less')this.throttle=clamp(this.throttle+(k==='more'?.1:-.1),this.plane?0:-.5,1);
    if(k==='left'||k==='right')this.stick=clamp(this.stick+(k==='right'?.2:-.2),-1,1);
    if(k==='up'||k==='down')this.trim=clamp(this.trim+(k==='up'?.16:-.16),-1,1);
    if(k==='level')this.trim=this.stick=0;
  }
  // The controller drives the same stick, engine and trim as a human.
  // The displayed hull can be far from its scheduled traffic position.
  direct(h,wind,space,id){
    const p=this.pilot;
    if(!this.motor){this.pilot=null;return}
    const deep=['submarine','surcouf'].includes(id)&&p.alt<0;
    this.scan-=h;
    if(this.scan<=0||this.plan!==p){
      this.scan=.18;this.plan=p;this.clearance=p.alt;
      if(space?.watch){
        const q=this.probe??={};
        const width=this.length*.58,margin=this.plane?8:16;
        const t=space.watch.track(this,this,width,margin,2);
        t.skip=this.unit;
        if(!deep)this.clearance=Math.max(p.alt,space.watch.conflict(t));
        for(let i=0;i<4;i++){
          const ahead=i*this.speed*2.1;
          q.x=this.x-ahead*Math.cos(p.course);q.z=this.z+ahead*Math.sin(p.course);q.y=p.alt;
          if(deep)this.clearance=Math.min(this.clearance,space.watch.ceiling(q,width,margin));
          else{
            space.guide(q,p.course,id,width,margin);
            this.clearance=Math.max(this.clearance,space.watch.terrain(q,width,margin));
          }
        }
      }
    }
    const target=this.clearance;
    this.guarding=Math.abs(target-p.alt)>.5;
    const cross=wind.x*Math.sin(p.course)+wind.z*Math.cos(p.course);
    const angle=p.course-this.heading-Math.asin(clamp(.24*cross/Math.max(1,this.speed),-.7,.7));
    const delta=Math.atan2(Math.sin(angle),Math.cos(angle));
    this.stick=clamp(delta*(this.plane?2.45:3)-this.rudder*.34,-1,1);
    const err=(p.speed-this.speed)/this.cruise;
    const drag=this.plane?1+(this.flaps?.46:0)+.29*(1/Math.cos(this.bank)-1):1;
    this.throttle=clamp(.7*drag*(p.speed/this.cruise)**(this.plane?2:1)+err*1.42+(this.plane?1.46*this.pitch:0),0,1);
    const vy=(target-this.y)*.31-this.vy*.5-.28*wind.y;
    this.trim=clamp(this.plane?Math.min(vy/Math.max(1,this.speed*.31),(this.speed/this.cruise-.72)*3):vy/4.2,-1,1);
  }
  advance(dt,wind,space,id){
    this.guarding=false;
    const l=this.length,flying=this.plane;
    for(let rem=dt;rem>1e-8;rem-=step){
      const h=Math.min(step,rem);
      if(this.pilot)this.direct(h,wind,space,id);
      this.rpm=ease(this.rpm,this.motor?this.throttle:0,h,1/(.64+l*.019));
      this.spin+=this.rpm*h*34;
      this.temp+=h*(this.rpm**2*5-(this.temp-18)*(this.cooling?.076:.012));
      if(this.temp>114){this.hot=true;this.motor=false}
      this.rudder=ease(this.rudder,this.stick,h,1/(.32+l*.01));
      const v=this.speed/this.cruise;
      if(flying){
        this.bank=ease(this.bank,this.rudder*.86,h,2.4);
        const load=1/Math.cos(this.bank);
        this.stall=v<(this.flaps?.46:.58)*Math.sqrt(load);
        this.pitch=ease(this.pitch,this.stall?-.43:this.trim*.31,h,1.24);
        const drag=(1+(this.flaps?.46:0)+.29*(load-1))*v*v;
        this.speed=clamp(this.speed+h*((this.rpm/.7-drag)*3.9-9.81*Math.sin(this.pitch)),0,this.cruise*1.67);
        this.heading+=9.81*Math.tan(this.bank)/Math.max(7,this.speed)*h;
        this.vy=ease(this.vy,this.speed*Math.sin(this.pitch)-(this.stall?6:0),h,1.47);
      }else{
        this.speed+=h*(this.rpm*Math.abs(this.rpm)/.49-v*Math.abs(v))*Math.min(1.7,66/l);
        this.heading+=h*this.rudder*this.speed/Math.max(13,l*1.72);
        this.bank=ease(this.bank,this.rudder*v*.082,h,.86);
        this.vy=ease(this.vy,this.trim*4.2,h,1.18);
        this.pitch=ease(this.pitch,this.vy*.012,h,.87);
      }
      const horizontal=this.speed*Math.cos(this.pitch);
      this.x+=h*(-Math.cos(this.heading)*horizontal+wind.x*.24);
      this.z+=h*(Math.sin(this.heading)*horizontal+wind.z*.24);
      this.y+=h*(this.vy+wind.y*.28);
      if(space&&this.motor&&!this.pilot){
        const before=this.y;
        if(!['submarine','surcouf'].includes(id))space.guide(this,this.heading,id,l*.58,flying?7:15);
        const deep=['submarine','surcouf'].includes(id)&&this.y<0;
        if(deep){
          const ceiling=space.watch?.ceiling(this,l*.58,16)??before;
          if(ceiling<before){this.guarding=true;this.vy=Math.min(0,this.vy);this.y=Math.max(ceiling,before-5*h)}
          continue;
        }
        this.y=space.watch?.terrain(this,l*.58,flying?7:15)??this.y;
        if(this.y===before)continue;
        const safe=this.y;
        this.y=before+Math.min(safe-before,h*(flying?11:5));
        this.guarding=true;this.vy=Math.max(0,this.vy);
      }
    }
  }
  get status(){
    const alarm=this.hot?'Перегрев':this.stall?'Срыв':!this.motor?'Мотор выключен':this.plane?'Полёт':'Ход';
    const p=this.pilot;
    const target=p?'Автомат '+Math.round(((p.course*degrees-90)%360+360)%360)+'° / '+Math.round(p.alt)+' м / '+Math.round(p.speed*3.6)+' км/ч · ':'';
    return target+(this.guarding?'Обход препятствия':alarm)+' · '+Math.round(this.speed*3.6)+' км/ч · курс '+Math.round(((this.heading*degrees-90)%360+360)%360)+'° · высота '+Math.round(this.y)+' м · '+this.vy.toFixed(1)+' м/с';
  }
  get instruments(){
    return 'Газ '+Math.round(this.throttle*100)+' % · '+Math.round(this.rpm*(this.plane?2400:840))+' об/мин · '+Math.round(this.temp)+' °C · '+(this.plane?'крен '+Math.round(this.bank*degrees):'руль '+Math.round(this.rudder*35))+'° · '+(this.plane?'тангаж ':'дифферент ')+Math.round(this.pitch*degrees)+'°';
  }
}

// Free trials borrow the displayed hull only between simulation and draw.
// Restore its scheduled transform before any cargo, traffic or AI step.
export function helmTrials(world,service,renewal){
  const B=BABYLON,wind={},pos=new B.Vector3(),rot=new B.Vector3(),coords=new B.Vector3();
  let active='',unit,model,saved=false,parent,quaternion,helm;
  function restore(){
    if(!saved)return;
    unit.parent=parent;unit.position.copyFrom(pos);unit.rotationQuaternion=quaternion;
    unit.rotation.copyFrom(rot);unit.computeWorldMatrix(true);saved=false;
  }
  function stop(){restore();active=''}
  function take(id){
    stop();
    const a=service.air[id];
    unit=(renewal.views[id]||service.views[id])?.[0];
    if(!unit)return;
    model=a?.model;
    unit.computeWorldMatrix(true);
    const heading=unit.absoluteRotationQuaternion.toEulerAngles().y;
    const plane=!!a&&id!=='akron';
    const length=a?.v.length||({tug:26,scout:170,destroyer:100,airship:128,tanker:78,submarine:66,surcouf:110,supply:54,grain_tender:16}[id]||38);
    const speed=a?.speed||a?.state?.speed||service.ships[id]?.run.speed;
    helm=new Helm(plane,length,Math.max(plane?20:5,speed||(plane?42:11)),heading,unit.getAbsolutePosition());
    active=id;helm.unit=unit;
  }
  function frame(dt){
    if(!active)return;
    parent=unit.parent;quaternion=unit.rotationQuaternion;
    pos.copyFrom(unit.position);rot.copyFrom(unit.rotation);saved=true;
    coords.set(helm.x,helm.y,helm.z);
    world.air.sample(coords,world.simTime,wind);helm.advance(dt,wind,world.railAirspace,active);
    unit.parent=null;unit.rotationQuaternion=null;
    unit.position.set(helm.x,helm.y,helm.z);
    unit.rotation.set(-helm.bank,helm.heading,-helm.pitch);
    if(model?.props)for(const p of model.props)p.rotation.x=helm.spin*(p.sign||1);
    unit.computeWorldMatrix(true);
  }
  function buttons(){
    const b=(k,t,on=false)=>'<button data-helm="'+k+'" aria-pressed="'+on+'">'+t+'</button>';
    if(!active)return b('take','Взять управление');
    return b('leave','Экипажу')+b('pilot',helm.pilot?'Вручную':'Автопилот',!!helm.pilot)+b('ignition',helm.motor?'Заглушить':'Пуск',helm.motor)+b('less','Газ −')+b('more','Газ +')+
      b('left','Влево')+b('right','Вправо')+b('up','Набор')+b('down','Снижение')+b('level',helm.pilot?'Снять автомат':'Ровно')+
      b('cooling','Охлаждение',helm.cooling)+(helm.plane?b('flaps','Закрылки',helm.flaps):'');
  }
  return {restore,frame,buttons,stop,get active(){return active},get instruments(){return helm.instruments},get status(){return helm.status},
    command(id,k){if(k==='take')take(id);else if(k==='leave')stop();else if(active)helm.command(k)},
    key(code){
      const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyW:'more',KeyS:'less',KeyX:'level'}[code];
      if(active&&k){helm.command(k);return true}
      return false;
    }};
}
