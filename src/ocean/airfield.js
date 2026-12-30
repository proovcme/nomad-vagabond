import {register,wings} from './register.js';
import {clip,station} from '../sim/cloudOcean.js';
import {recovery,fields,relative,circuit,approachPath,touchdown,rollout,waveOff} from '../sim/landing.js';

export const strip={x:70,y:104,z:-438,yaw:0,speed:0};
export const phases={join:'К четвёртому',align:'Выход на створ',final:'Глиссада',roll:'Пробег',climb:'Второй круг',taxi:'Руление',park:'На стоянке',backtrack:'Буксировка к старту',launch:'Разбег'};
// Wheel contact measured from the fuselage axis. Float carriers use
// beaching dollies under their twin pontoons on the high station.
export const wheelHeight={mail:2.86,mayo:4.48,geddes:13.6,tug:1.88,sail:1.35,tanker:2.54};
export function equip(a){
  a.landing=recovery(a.id==='hook'?'deck':a.id==='besson'?'float':'strip',wheelHeight[a.id]);
}
export function base(s,a){
  const r=a.landing;
  if(r.kind==='deck'){
    const c=s.fleet.covert;
    return {x:c.x,z:c.z,speed:c.speed,yaw:c.yaw,y:c.y+17.49,omega:c.manual?c.turn:a.goal==='land'?0:c.speed/585,heave:c.climb};
  }
  if(r.kind==='float'){
    const b=s.home,w=s.wind;
    // Land into the prevailing current. Keep the final track parallel to the
    // crane approach once committed, even if the wind veers during the flare.
    if(r.phase==='join'&&!r.elapsed||r.heading===undefined)r.heading=Math.hypot(w.x,w.z)>1?Math.atan2(-w.z,w.x):b.yaw;
    return {...b,yaw:r.heading,heave:b.heave||0};
  }
  if(r.reverse===undefined)r.reverse=s.wind.x<0;
  return r.reverse?{...strip,yaw:Math.PI}:strip;
}
export function clearance(s,a){
  const b=base(s,a),r=a.landing,f=fields[r.kind];
  const q=relative(a,b,s.wind,r.gear);
  return Math.abs(q.z)<f.half&&q.x>f.bow&&q.x<f.aft?Math.max(.5,q.y+r.gear):Infinity;
}
export function order(s,a,k){
  const r=a.landing;
  if(!r)return false;
  if(k==='brake'){r.brake=!r.brake;return true}
  if(k==='hook'){r.armed=!r.armed;return true}
  if(k==='go'){
    if(r.phase==='taxi')return true;
    if(!a.linked&&!a.towed&&['join','align','final','roll'].includes(r.phase)){waveOff(r,'Уход по команде');a.goal=null;r.auto=false}
    return true;
  }
  if(r.phase==='park'){
    if(k==='more'||k==='work'){
      const sign=r.reverse?-1:1;
      const rotation=Math.sqrt(2*(a.mass+a.payload)*9.81*Math.exp(a.y/8500)/(1.225*register[a.id][5]*1.08));
      const run=(rotation-sign*s.wind.x)**2/(5.1*a.health);
      r.phase=run>r.run+fields.strip.aft-18?'backtrack':'launch';
      r.brake=false;a.throttle=r.phase==='launch'&&a.id!=='sail'?1:0;
    }
    return true;
  }
  if(r.phase==='roll'&&['left','right'].includes(k)){
    r.auto=false;a.rudder=clip(a.rudder+(k==='left'?.2:-.2),-1,1);return true;
  }
  if(['roll','taxi','launch','backtrack'].includes(r.phase))return true;
  if(k==='land'||k==='home'&&r.kind!=='strip'){
    if(a.linked||a.towed){s.log('Сначала отделитесь от носителя');return true}
    if(r.kind==='strip'&&s.boats.some(b=>b!==a&&b.landing?.kind==='strip'&&b.landing.phase!=='free')){
      s.log('Полоса занята · дождитесь освобождения');return true;
    }
    if(a.id==='tug'&&s.fleet.sail.towed){
      const sail=s.fleet.sail;
      sail.towed=false;sail.manual=true;sail.rudder=0;sail.trim=-.32;
      s.log('Трос сброшен перед заходом');
    }
    if(r.kind==='deck')s.fleet.covert.open=true;
    if(r.kind==='strip')r.reverse=s.wind.x<0;
    a.manual=false;a.goal='land';circuit(r);return true;
  }
  if(['more','less','left','right','up','down','stop','fuel','route','home'].includes(k)){
    r.auto=false;r.phase='free';r.failed='';
  }
  return false;
}
export function handleLanding(s,a,h){
  const r=a.landing;
  if(!r||r.phase==='free')return false;
  const b=base(s,a),f=fields[r.kind],w=s.wind;
  if(r.phase==='park')return true;
  if(r.phase==='backtrack'){
    r.run=Math.min(f.aft-42,r.run+h*8);
    Object.assign(a,station(b,r.run,r.gear-r.compression,r.cross));
    if(r.run>=f.aft-42){r.phase='launch';a.throttle=a.id==='sail'?0:1}
    return true;
  }
  if(r.phase==='launch'){
    const v=a.speed,sign=r.reverse?-1:1;
    const winch=a.id==='sail';
    const rho=1.225*Math.exp(-b.y/8500);
    const rotation=Math.sqrt(2*(a.mass+a.payload)*9.81/(rho*register[a.id][5]*1.08));
    const airspeed=v+sign*w.x;
    a.speed+=h*((winch?3.9:3.25)*a.health-.00053*v*v);a.x-=sign*h*v;
    if(winch&&airspeed>rotation){
      a.climb=Math.min(9,a.climb+4*h);a.y+=h*a.climb;
      a.pitch=-Math.atan2(a.climb,v);
    }
    if(!winch)a.charge=Math.max(0,a.charge-.29*h);
    if(winch?a.y>b.y+60:airspeed>rotation){
      r.phase='free';a.speed=airspeed;a.climb=winch?8:4;
      a.trim=clip((1.1*(rotation/airspeed)**2-.548)/1.188,-.32,.56);
      a.manual=true;a.y+=.2;
    }else if(sign*(a.x-strip.x)<-f.aft){r.auto=false;waveOff(r,'Короткая полоса')}
    return true;
  }
  if(r.phase==='taxi'){
    r.elapsed+=h;
    const x=r.kind==='deck'?6:0;
    r.run+=clip(x-r.run,-h*4,h*4);r.cross+=clip(-r.cross,-h*2,h*2);
    const p=station(b,r.run,r.gear-r.compression,r.cross);
    Object.assign(a,p);
    if(r.elapsed>.85&&Math.abs(x-r.run)<.02&&Math.abs(r.cross)<.02){
      r.phase='free';r.armed=false;a.linked=true;a.goal=null;a.manual=false;a.climb=a.throttle=a.bank=a.pitch=0;
      if(a.id==='besson')s.launch=false;
      s.log('Принят на борт · '+a.title,true);
    }
    return true;
  }
  if(r.phase==='roll'){
    rollout(a,r,b,w,h);a.turn=b.omega||0;
    if(r.phase==='park'){a.speed=a.climb=a.throttle=0;a.goal=null;a.manual=false;s.log('Посадка · пробег '+Math.round(r.dist)+' м',true)}
    return true;
  }
  const phase=r.phase,prev=r.clearance??a.y-b.y-r.gear;
  approachPath(a,r,b,w,h,register[a.id][5],wings[a.id],a.id==='sail');

  // A heaving surface can cross the wheels between world frames.
  r.clearance=r.phase==='final'?a.y-b.y-r.gear:null;
  if(phase==='final'&&r.phase==='final'){
    if(r.kind==='deck'&&s.fleet.covert.level<.99)waveOff(r,'Лифт не поднят');
    else touchdown(a,r,b,w,prev);
  }
  if(r.phase==='free'){a.manual=true;a.goal=null}
  return true;
}
export function manualContact(s,a,prev){
  const r=a.landing,b=base(s,a);
  if(prev>=b.y+r.gear&&a.y<=b.y+r.gear){
    if(r.kind==='deck'&&s.fleet.covert.level<.99&&Math.abs(a.x-b.x)<52&&Math.abs(a.z-b.z)<52){
      waveOff(r,'Лифт не поднят');return;
    }
    touchdown(a,r,b,s.wind,prev-b.y-r.gear);
  }
}
export function landingNote(s,a){
  const r=a.landing;
  if(!r||r.phase==='free')return '';
  const n=Math.round,stage=phases[r.phase];
  if(r.phase==='climb')return r.failed+' · '+stage;
  if(r.phase==='park'&&a.id==='sail')return 'Стоянка · E — старт с лебёдки';
  if(r.phase==='park')return 'Стоянка · разбег по команде «+ ход»';
  if(r.phase==='roll'||r.phase==='taxi')return stage+' '+n(r.dist)+' м · '+(r.caught?'трос · ':'')+r.g.toFixed(1)+' g · '+n(r.forward*3.6)+' км/ч';
  const q=relative(a,base(s,a),s.wind,r.gear);
  return stage+' · вдоль '+n(q.x)+' м · снос '+q.z.toFixed(1)+' · высота '+n(q.y)+' · снижение '+q.sink.toFixed(1)+' м/с';
}
