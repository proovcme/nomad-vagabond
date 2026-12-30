import {carrierPose} from './props/airLine.js';
import {poseGroundCrew} from './props/groundCrew.js';
import {fittings} from './props/shipInteriors.js';
import {shipCat} from './content/shipCat.js';
import {weatherName} from './channelAir.js';

const missions=[['boulogne','Булонь'],['dover','Дувр'],['yard','Порт-Авал'],['mine','Рудокоп']];
const pilots=['Ида Левек','Том Белл','Поль Гарнье'];
const deck=18.55,strip=-2.7;
const clamp=t=>Math.max(0,Math.min(1,t));
function smooth(t){const u=clamp(t);return u*u*(3-2*u)}
const pi=Math.PI;
const stations=['На стоянке','Выход на полосу','Разбег','Набор высоты','Патруль','Обратный путь','Заход на посадку','Пробег','К стоянке'];
const times=[0,4,12,20,28,58,87,96,103,124];
export const phaseAt=t=>stations[times.findIndex(n=>t<n)-1]||stations[0];

// Route through the actual weather station. Join the ship at its future
// position, even while the viewer is following a different part of the world.
function weatherFlight(fields,scale,time,station){
  const V=BABYLON.Vector3;
  function end(t,x){
    const p=new V(),a=carrierPose(fields,time+t,p);
    const forward=new V(-Math.cos(a),0,Math.sin(a));
    p.addInPlaceFromFloats(scale*(x*Math.cos(a)+strip*Math.sin(a)),deck*scale,
      scale*(strip*Math.cos(a)-x*Math.sin(a)));
    return [p,forward];
  }
  const [a,out]=end(20,-58),[b,back]=end(96,89);
  const mid=new V(station.x,Math.max(a.y+48,station.y+126),station.z);
  const dx=mid.x-(a.x+b.x)*.5,dz=mid.z-(a.z+b.z)*.5;
  const cross=new V(-dz,0,dx).normalize();
  // Tangents between two turning circles (the four CSC Dubins paths).
  // A station can be directly astern. Give the pilot room to turn in
  // that case instead of folding a spline back through its own tangent.
  const radius=116;
  const sweep=(a,s)=>((a*s)%(2*pi)+2*pi)%(2*pi);
  function leg(p,u,q,v){
    let best;
    const start=Math.atan2(u.z,u.x),end=Math.atan2(v.z,v.x);
    for(const s of [-1,1])for(const f of [-1,1]){
      const x=p.x-s*radius*u.z,z=p.z+s*radius*u.x;
      const X=q.x-f*radius*v.z,Z=q.z+f*radius*v.x;
      const gap=Math.hypot(X-x,Z-z),side=(f-s)*radius;
      if(gap<=Math.abs(side))continue;
      const heading=Math.atan2(Z-z,X-x)-Math.asin(side/gap);
      const first=radius*sweep(heading-start,s),last=radius*sweep(end-heading,f);
      const straight=Math.sqrt(gap*gap-side*side),length=first+straight+last;
      if(best&&best.length<=length)continue;
      best={length,at(d,y,result){
        if(d<=first){
          const a=start+s*d/radius;
          result.set(x+s*radius*Math.sin(a),y,z-s*radius*Math.cos(a));
        }else if(d>=length-last){
          const a=end-f*(length-d)/radius;
          result.set(X+f*radius*Math.sin(a),y,Z-f*radius*Math.cos(a));
        }else result.set(x+s*radius*Math.sin(heading)+(d-first)*Math.cos(heading),y,
          z-s*radius*Math.cos(heading)+(d-first)*Math.sin(heading));
      }};
    }
    return best;
  }
  // Clear the bow before banking and line up with the stern in advance.
  const front=a.add(out.scale(90)),stern=b.subtract(back.scale(154));
  function path(direction){
    const there=leg(front,out,mid,direction),home=leg(mid,direction,stern,back);
    return {there,home,total:there.length+home.length};
  }
  const left=path(cross),right=path(cross.negate());
  const {there,home}=left.total<=right.total?left:right;
  return (age,p)=>{
    if(age<=58){
      const d=(there.length+90)*clamp((age-20)/38);
      const y=a.y+(mid.y-a.y)*smooth(d/330);
      if(d<90)p.set(a.x+d*out.x,y,a.z+d*out.z);
      else there.at(d-90,y,p);
    }else{
      const d=(home.length+154)*clamp((96-age)/38);
      const y=b.y+(mid.y-b.y)*smooth(d/420);
      if(d<154)p.set(b.x-d*back.x,y,b.z-d*back.z);
      else home.at(home.length+154-d,y,p);
    }
  };
}

// All times are port seconds relative to the beginning of the watch.
export function createPatrol(line,life,stops,air){
  const V=BABYLON.Vector3,{ships,wing}=line.carrierGroup,carrier=ships[0];
  const point=new V(),sample={},scale=carrier.scaling.x;
  const watch={count:0,start:null,next:4,waiting:false,returns:0,log:[],route:null,
    get index(){return (this.count-Number(this.start!==null))%3},
    get pilot(){return pilots[this.index]},
    get destination(){return missions[(this.count-Number(this.start!==null))%missions.length][1]},
    get bay(){return wing.bays[this.index]},
    get age(){return this.start===null?0:life.now-this.start+4},
    get phase(){return this.deckClosed?'Палуба закрыта · авария':this.waiting?'Шквал · ждут у ангара':phaseAt(this.age)},
    step(t){
      if(this.deckClosed){
        if(this.start!==null){
          life.event('«Чайка» · палуба закрыта. Патруль передан береговой службе.');
          this.start=this.route=null;this.next=t+18;
        }
        return;
      }
      if(this.start===null&&t>=this.next){
        carrierPose(line.fields,t+life.origin,point);
        point.y+=deck*scale;
        if(air.sample(point,t+life.origin,sample).rain>.55){
          if(!this.waiting)life.event('Авианосец «Чайка» · шквал над палубой. Метеопатруль отложен.');
          this.waiting=true;return;
        }
        this.waiting=false;
        const id=missions[this.count%missions.length][0];
        this.route=weatherFlight(line.fields,scale,t+life.origin-4,stops[id]);
        this.start=t;this.count++;
        life.event('Авианосец «Чайка» · '+this.pilot+' выходит на полосу. Маршрут — '+this.destination+'.');
      }
      if(this.start===null)return;
      const age=t-this.start+4;
      if(age===58){
        this.route(58,point);
        const w=air.sample(point,t+life.origin,sample);
        const report={time:t,place:this.destination,pilot:this.pilot,altitude:Math.round(point.y),
          sky:weatherName(w),speed:w.speed.toFixed(1),wind:Math.round(w.from)%360,temp:Math.round(w.temperature)};
        report.text=report.place+' · '+report.altitude+' м · '+report.sky.toLowerCase()+
          ' · ветер '+report.wind+'°, '+report.speed+' м/с · '+report.temp+' °C';
        this.log.unshift(report);this.log.length=Math.min(8,this.log.length);
        life.event('Метеопатруль · '+report.text);
      }
      if(age===96){
        this.returns++;
        life.event('Авианосец «Чайка» · '+this.pilot+' на палубе. Вахта приняла журнал полёта.');
      }
      if(age===124){this.start=null;this.next=t+18;this.route=null}
    },
  };
  return watch;
}

function taxi(bay,t,p){
  const x=bay.x,z=bay.z;
  if(t<4)p.set(x,deck,z);
  else if(t<12){
    const u=(t-4)/8;
    p.set(x-14*u,deck,z+(strip-z)*smooth(u));
  }else if(t<20){
    const u=(t-12)/8;
    p.set(x-14-14*u-(x+30)*u*u,deck,strip);
  }else if(t<=103){
    const u=clamp((t-96)/7);
    p.set(89-66*(2*u-u*u),deck,strip);
  }else if(t<108){
    const a=pi*(t-103)/5;
    p.set(23-3*Math.sin(a),deck,strip-3+3*Math.cos(a));
  }else if(t<116){
    p.set(23+(x-23)*(t-108)/8,deck,strip-6);
  }else{
    const a=pi*clamp((t-116)/8);
    p.set(x+7*Math.sin(a),deck,strip-6+(z-strip+6)*(1-Math.cos(a))*.5);
  }
}

// Occupants of the three open positions in fleet_biplane.glb. Only the
// current aeroplane needs figures. Keep the small parts out of long shots.
export function cockpitCrew(scene){
  const B=BABYLON,group=new B.TransformNode('Weather observers',scene);
  const brown='#573128',leather='#784131',ink='#182535',cream='#ffdfaf',brass='#e79e3e';
  const coats=fittings(scene,group,'Flying coats');
  const heads=[[-.82,2.60],[.16,2.56],[1.2,2.51]].map(([z,y],i)=>{
    const coat=[leather,'#364b53','#8d522c'][i],skin=['#f0ab73','#c38559','#e7a679'][i];
    coats.oval(0,y+.112,z-.02,.53,.54,.42,coat);
    for(const s of [-1,1]){
      coats.oval(.202*s,y+.16,z-.065,.16,.245,.21,coat);
      coats.bar([.205*s,y+.14,z-.08],[.14*s,y+.054,z-.29],.063,coat,true);
      coats.oval(.14*s,y+.065,z-.29,.127,.13,.143,ink);
    }
    coats.oval(0,y+.284,z-.026,.452,.156,.378,i===1?'#ba3726':cream);
    const head=new B.TransformNode('Observer '+i,scene);
    head.parent=group;head.position.set(0,y+.44,z-.05);
    const f=fittings(scene,head,'Leather helmet '+i);
    f.oval(0,.026,.014,.335,.363,.356,brown);
    f.oval(0,-.045,-.081,.271,.307,.27,skin);
    f.oval(0,.14,-.066,.33,.13,.328,leather);
    f.oval(0,-.057,-.211,.064,.082,.07,skin);
    for(const s of [-1,1]){
      f.oval(s*.155,-.011,0,.074,.2,.17,leather);
      f.oval(s*.175,-.018,0,.059,.131,.126,ink);
      f.oval(s*.076,.012,-.194,.153,.127,.066,brass);
      f.oval(s*.076,.012,-.206,.124,.098,.067,ink);
      f.oval(s*.082,.033,-.237,.057,.024,.016,'#bde3e1');
    }
    f.finish();return head;
  });
  coats.finish();
  return function pose(bay,t,age,close){
    if(group.isEnabled()!==close)group.setEnabled(close);
    if(!close)return;
    if(group.parent!==bay.root)group.parent=bay.root;
    const looking=smooth((age-44)/9)*smooth((71-age)/9);
    heads[0].rotation.y=.14*Math.sin(.82*t);
    heads[1].rotation.y=.45+1.06*looking+.24*Math.sin(t*.53);
    heads[1].rotation.x=-.58*looking;
    heads[2].rotation.y=-.23-.67*Math.sin(t*.37);
    heads[2].rotation.x=-.31*Math.max(0,Math.sin(.73*t));
  };
}

// The observer shares the three aircraft with the gallery model. Its clock
// takes over the wing only in this scene. Camera changes never start a sortie.
export function installPatrol(line,life,stops,air){
  const B=BABYLON,V=B.Vector3,group=line.carrierGroup,carrier=group.ships[0],wing=group.wing;
  const watch=life.patrol=createPatrol(line,life,stops,air);
  wing.observing=true;wing.sortie=null;
  wing.bays.forEach((bay,i)=>{
    bay.z=8.1;bay.x=45+15*i;
    bay.root.position.set(bay.x,deck,bay.z);bay.root.rotation.set(0,pi/2,0);
  });
  const marshal=wing.marshal,crew=cockpitCrew(carrier.getScene());
  marshal.root.position.set(33,deck,9.5);marshal.root.rotation.y=pi/2;
  const locker=fittings(carrier.getScene(),carrier,'Flight log locker');
  locker.box(32,.45+deck,10.64,1.56,.9,.82,'#a14932');
  locker.box(32,.94+deck,10.64,1.62,.12,.87,'#ecca89');
  for(const x of [31.5,32.5])locker.box(x,deck+.48,10.64,.08,.91,.85,'#193644');
  locker.finish();
  const cat=shipCat(carrier,'carrier',32,deck+1.01,10.64);
  cat.body.rotation.y=pi*.83;
  const inv=new B.Matrix(),point=new V(),pre=new V(),post=new V(),p=new V();
  const deckPoint=stops.carrier=new V(),aircraft=new V();
  const position=(t,bay,result)=>{
    if(t<20||t>96||!watch.route)return taxi(bay,t,result);
    watch.route(t,point);
    V.TransformCoordinatesToRef(point,inv,result);
  };
  let prior=null;
  function update(time,camera,space){
    const matrix=carrier.computeWorldMatrix(true);
    V.TransformCoordinatesFromFloatsToRef(0,deck,0,matrix,deckPoint);
    const near=!camera||V.DistanceSquared(camera,deckPoint)<175**2;
    if(cat.body.isEnabled()!==near)cat.body.setEnabled(near);
    if(marshal.root.isEnabled()!==near)marshal.root.setEnabled(near);
    const bay=watch.bay,age=watch.start===null?0:time-watch.start+4;
    if(prior&&prior!==bay){
      prior.root.position.set(prior.x,deck,prior.z);prior.root.rotation.set(0,pi/2,0);
    }
    prior=bay;
    matrix.invertToRef(inv);
    position(age,bay,p);
    const span=age>21&&age<95?.45:.065;
    position(age-span,bay,pre);position(age+span,bay,post);
    bay.root.position.copyFrom(p);
    const dx=post.x-pre.x,dz=post.z-pre.z,dy=post.y-pre.y;
    const bank=age>21&&age<95?Math.atan2((p.z-pre.z)*(post.x-p.x)-(p.x-pre.x)*(post.z-p.z),
      (p.x-pre.x)*(post.x-p.x)+(p.z-pre.z)*(post.z-p.z)):0;
    bay.root.rotation.set(Math.max(-.35,Math.min(.35,Math.atan2(dy,Math.hypot(dx,dz)))),
      Math.hypot(dx,dz)>.0001?Math.atan2(-dx,-dz):pi/2,Math.max(-.43,Math.min(.43,bank*3.1)));
    if(age)for(const prop of bay.props)prop.rotation.z=age*34;
    space?.route(bay.root,11,7,Math.max(0,Math.min(1,(age-21)/8,(94-age)/9)));
    V.TransformCoordinatesToRef(bay.root.position,matrix,aircraft);
    crew(bay,time,age,!camera||V.DistanceSquared(camera,aircraft)<76**2);
    if(near){
      cat.update(time);
      marshal.root.rotation.y=Math.atan2(p.x-33,p.z-9.5);
      poseGroundCrew(marshal,time,0,age>4&&age<20||age>=96&&age<122);
    }
    wing.phase=age===0?'parked':age<20?'taxi':age<87?'patrol':'landing';
  }
  return {watch,carrier,aircraft,deckPoint,update};
}
