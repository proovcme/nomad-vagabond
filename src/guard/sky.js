import {raidArt} from './raidArt.js';
import {along,strip} from './strip.js';
import {combatArt,defensiveGun} from './flightArt.js';
import {patrolFighter} from '../props/zveno.js';
import {airframeKit,sides} from '../props/airframeKit.js';
import {node,kit,sand,iron,ink} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {smooth,clamp} from '../rail/dispatch.js';

export function raider(scene){
  const k=airframeKit(scene,'Двухмоторный «Ворон»'),{fixed:g,skin,inside}=k;
  k.oval(g,'sea',0,0,[[0,.18],[1,.74],[2,1.04],[5,1.26],[9,1.1],[14,.63],[17,.35],[18,.09]]);
  k.oval(g,'glass',.21,0,[[-.17,.23],[.25,.67],[1.37,.91]]);
  k.oval(skin,'glass',1.05,0,[[1.9,.05],[2.7,.58],[4,.67],[4.4,.21]]);
  k.pilot(3,.52,0,.72,inside);
  for(const s of sides){
    k.wing(g,'pine',s,[[0,4.2,9.3,.16,.79],[4.1,4.38,8.9,.24,.63],[11.1,5.11,7.83,.87,.39],[13,5.44,7.39,1,.28],[13.62,6,6.83,1.14,.11]],'gold');
    k.wing(g,'sage',s,[[0,14.4,17.92,.17,.28],[4.37,15.2,17.34,.38,.16],[4.99,16,17.11,.41,.13]]);
    k.oval(g,'ink',.11,s*4,[[2.53,.61],[2.9,.8],[5,.77],[7,.48],[8.49,.18]]);
    k.oval(g,'gold',.11,s*4,[[2.46,.63],[2.74,.81],[2.86,.81]]);
    k.screw(2.42,.11,s*4,1.94,3,s);
    for(let i=0;i<6;i++)k.box(g,'glass',5.49+i*.73,.44,s*(1.17-i*.032),.46,.49,.09);
    k.line(g,'linen',[[2.74,1.14,s*.52],[2.98,1.62,s*.33],[4,1.61,s*.43],[4.31,1.14,s*.51]],.033);
  }
  k.wing(g,'pine',1,[[0,14.22,17.92,0,.42],[2.8,15.6,17.69,0,.19],[3.32,16.3,17.36,0,.13]],'gold',true);
  k.line(g,'ink',[[4,1.45,0],[4,2.52,0],[16,2.97,0]],.021);
  const m=k.finish();m.turret=defensiveGun(m);return m;
}
function bursts(root,owned){
  const B=BABYLON,scene=root.getScene(),origin=node(root,'Заградительный огонь');
  const g=kit(origin,'Разрыв'),p=kit(origin,'Искры');
  for(let i=0;i<18;i++){
    const a=7.65*i,x=5*Math.cos(a),y=4*Math.sin(a),z=Math.cos(i*13.9)*4;
    g.oval(x,y,z,6,7,5,i%2?ink:iron);
    p.bar([x,y,z],[x*3,y*3,z*3],.19,sand);
  }
  g.finish();shine(p.finish(),'Раскалённый металл',6,2.2,.53,owned);
  const flash=node(root,'Вспышка'),m=kit(flash,'Ствол');
  m.oval(0,0,0,2.7,2.7,2.7,sand);shine(m.finish(),'Вспышка орудия',7,3,1,owned);
  const line=B.MeshBuilder.CreateLines('Световой след',{points:[B.Vector3.Zero(),new B.Vector3(0,1,0)],updatable:true},scene);
  line.parent=root;line.color.set(1,.79,.27);line.isPickable=false;
  const from=B.Vector3.Zero(),to=B.Vector3.Zero(),v1=B.Vector3.Zero(),v2=B.Vector3.Zero();
  const smoke=Array.from({length:6},(_,i)=>{
    const puff=node(root,'Дым над веткой'),m=kit(puff,'Клубы');
    m.oval(0,0,0,4,5,4,i%2?iron:ink);m.oval(-1,1,1,3,3,3,ink);
    m.finish();puff.setEnabled(false);return puff;
  });
  return s=>{
    for(let i=0;i<smoke.length;i++){
      const p=smoke[i];p.setEnabled(s.repair>0);
      if(!s.repair)continue;
      const a=(i/6+1-s.repair%6/6)%1;
      p.position.set(-154+11*a,1+32*a,5+3*Math.sin(a*7));
      p.scaling.setAll(Math.min(1,s.repair/4)*(.4+2*a)*(1-smooth((a-.7)/.3)));
    }
    const b=s.active?s.bursts.at(-1):null,age=b?s.age-b.at:100;
    flash.setEnabled(age<.32);line.setEnabled(age<1.8);origin.setEnabled(age>=1.8&&age<4.2);
    if(age>=4.2)return;
    const i=s.flight.findIndex(f=>f.turn===null||f.turn>=b.at);
    from.set(-16.7-s.car.x,5,1.4);
    to.set(-154+(i===1?-46:i===2?46:0),s.low?36:116,(s.strike-b.at-1.8)*34+Math.max(i,0)*22);
    flash.position.copyFrom(from);flash.scaling.setAll(Math.max(.01,1-age*3));
    if(age<1.8){
      B.Vector3.LerpToRef(from,to,age/1.8,v1);
      B.Vector3.LerpToRef(from,to,Math.max(0,age-.095)/1.8,v2);
      B.MeshBuilder.CreateLines('След',{points:[v1,v2],instance:line},scene);
    }
    origin.position.copyFrom(to);origin.position.y+=age*1.1;
    origin.scaling.setAll(.03+smooth((age-1.8)/.52)*(1-smooth((age-3.1)/1.1)));
  };
}

export function scramble(root,zveno,views,owned){
  const B=BABYLON,V=B.Vector3,scene=root.getScene(),model=zveno.model;
  const targets=Array.from({length:3},()=>raider(scene)),point={};
  // Dim exhausts remain legible as a pair when the wing itself is a silhouette.
  function exhaust(m){
    m.lights=sides.map(side=>{
      const g=kit(m.root,'Срез выхлопа'),z=side*4;
      g.pipe([2.49,.18,z],[2.22,.18,z],.31,'#ffb27b');
      const light=g.finish();
      shine(light,'Жар патрубка',2.4,.74,.19,owned);
      return light;
    });
    const flare=kit(m.turret,'Огонь турели');
    for(const d of sides)flare.oval(.18*d,0,2.1,.18,.18,.83,sand);
    m.flash=flare.finish();shine(m.flash,'Очередь стрелка',6,1.6,.24,owned);
  }
  targets.forEach(m=>{m.root.parent=root;m.root.setEnabled(false);owned.push(m.mat)});
  const pilots=model.wingmen.map(({p})=>({p,home:p.position.clone(),here:new V(),target:new V()}));
  for(const {p} of pilots)p.metadata={independentVisibility:true};
  views.bombers=[targets[0].root,[7,0,0],[-39,15,51]];
  const fighter=patrolFighter(scene);
  fighter.root.parent=root;fighter.root.setEnabled(false);owned.push(fighter.mat);
  views.nightCab=[fighter.root,[-9,-.08,0],[2.52,1.29,0]];
  views.interceptor=[pilots[0].p,[4,.51,0],[15,5,7]];
  views.wing=[zveno.root,[11,4,0],[-23,13,39]];
  const combat=combatArt(root,fighter,owned),raid=raidArt(root,views,owned);
  const inv=new B.Matrix(),burst=bursts(root,owned);
  const restore=()=>{
    model.detached=false;
    for(const {p,home} of pilots){
      p.parent=model.root;p.position.copyFrom(home);p.rotation.setAll(0);
    }
  };
  return {restore,update(s,id,t){
    const active=s.active,night=s.life.grid.night||s.life.grid.nightTest;
    while(targets.length<s.flight.length){
      const m=raider(scene);m.root.parent=root;owned.push(m.mat);targets.push(m);
    }
    if(!active&&model.detached)restore();
    burst(s);
    for(const [i,m] of targets.entries()){
      const group=s.wave?.groups[i>>1];
      const b=s.wave?.combat?.planes[i];
      const live=active&&i<s.flight.length&&!b?.gone&&(!group?.outcome||b?.exit||s.age-group.turn<18);
      const approaching=!active&&s.distant(i,point,t-s.life.origin);
      m.root.setEnabled(live||approaching);
      if(!live&&!approaching)continue;
      if(live)s.position(i,point);
      m.root.position.set(point.x,point.y,point.z);
      m.root.rotation.set(point.bank,point.yaw,point.pitch??(.025*Math.sin(t+i)));
      m.turret.rotation.set(b?-b.gunPitch:0,b?b.gunYaw-point.yaw:Math.PI/2,0);
      m.turret.setEnabled(!b?.damage.turret);
      if((night||b)&&!m.lights)exhaust(m);
      m.flash?.setEnabled(!b?.down&&s.age<b?.flashUntil);
      m.mat.emissiveColor.set(night?.17:0,night?.14:0,night?.11:0);
      m.tick(t);
      if(m.lights)for(let j=0;j<sides.length;j++){
        const stopped=b?.engineSide===sides[j]||b?.damage.motor>=2;
        m.lights[j].setEnabled(night&&!stopped&&!b?.down);
        if(stopped){
          const elapsed=Math.max(0,s.age-b.stopped),prop=m.props[j];
          prop.rotation.x-=prop.sign*(elapsed-.72*(1-Math.exp(-elapsed/.72)))*(8+.07*j);
        }
      }
    }
    raid(s,targets,id,t);combat(s,id);
    const lead=s.flight.findIndex(f=>f.turn===null);
    const focus=s.wave?.combat?.leader(s.wave.chosen);
    views.bombers[0]=s.wave?targets[focus?.i??s.wave.selected*2].root:active?targets[lead<0?s.flight.length-1:lead].root:zveno.root;
    const a=s.watch.pilot;
    fighter.seat.setEnabled(id!=='nightCab');
    const parked=!a||a.loss&&id==='apron';
    fighter.root.setEnabled(!!a||!!s.field);
    if(parked&&s.field){
      const f=s.field,c=s.service,p=along(f,c.stand,c.offset);
      fighter.root.position.set(p.x,f.y+strip.axle,p.z);
      fighter.root.rotation.set(0,Math.PI/2+(f.heading+c.turn)*Math.PI/180,0);
      fighter.tick(0);
    }
    views.interceptor[0]=a?fighter.root:pilots[0].p;
    fighter.mat.emissiveColor.set(.13,.14,.17);
    if(a&&!parked){
      const yaw=Math.PI/2+a.heading*Math.PI/180;
      fighter.root.position.set(a.x,a.y,a.z);
      fighter.root.rotation.set(a.bank,yaw,-a.pitch);
      fighter.tick(a.landed?0:t);
    }
    if(!active||s.night||s.launch===null)return;
    for(const rotor of model.props)rotor.rotation.x=.45+rotor.sign*t*10;
    const elapsed=s.age-s.launch;
    root.computeWorldMatrix(true).invertToRef(inv);
    const cockpit=model.root.computeWorldMatrix(true),relative=cockpit.multiply(inv);
    for(const [i,pilot] of pilots.entries()){
      const {p,home,here,target}=pilot;
      const age=elapsed-i*.61;
      if(age<0)continue;
      if(!model.detached)model.detached=true;
      p.parent=root;p.setEnabled(true);
      const side=i%2?-1:1;
      V.TransformCoordinatesToRef(home,relative,here);
      const m=targets[i%s.flight.length].root;
      target.copyFrom(m.position);
      target.z+=-32+13*i+22*Math.sin(age*.32+i);
      target.x+=side*(23+i*6);
      target.y+=12+i*4+8*Math.sin(age*.64+i);
      const approach=smooth(age/21),back=s.result?smooth((s.age-s.result-3)/23):0;
      const u=approach*(1-back);
      V.LerpToRef(here,target,u,p.position);
      const fall=clamp(age/2)*Math.exp(-age*.19)*(1-back);
      p.position.y+=fall*(i%2?25:-19)+Math.sin(u*Math.PI)*48;
      p.position.x+=fall*side*15;
      const heading=zveno.root.rotation.y-root.absoluteRotationQuaternion.toEulerAngles().y;
      const change=m.rotation.y-heading;
      p.rotation.set(-side*(fall*.42+Math.sin(u*Math.PI)*.52),heading+Math.atan2(Math.sin(change),Math.cos(change))*u,.028*Math.sin(t+i));
    }
  }};
}
