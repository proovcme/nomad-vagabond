import {factoryCart} from '../rail/transfers.js';
import {freightDesk} from './freight.js';
import {opticalShop} from './optics.js';
import {quarry} from './quarry.js';
import {personnel} from './personnel.js';
import {Flight,AirWatch,ease} from './dispatch.js';
import {flights} from './fleet.js';
import {apron,lowerStation} from './scenes.js';
import {glassworks} from './glass.js';
import {cloudTop} from '../park/cloudDeck.js';
import {kit,ink,iron,gold} from '../park/eastKit.js';

export function routes(world,air,own,views,ships,courier,scout){
  const B=BABYLON,V=B.Vector3,scene=world.scene,life=world.channel.traffic.life;
  const root=name=>own(new B.TransformNode(name,scene));
  const local=(node,x,y,z)=>V.TransformCoordinates(new V(x,y,z),node.computeWorldMatrix(true));
  const watch=new AirWatch(),field=world.airLine.fields.services[0].root;
  const base=root('Дувр · санитарный перрон');base.position.copyFrom(local(field,0,0,0));base.rotation.y=field.rotation.y;
  const ramp=apron(base),works=root('Сент-Клер'),yard=world.channel.yard.root;
  works.position.copyFrom(local(yard,-111,0,-46));works.rotation.y=yard.rotation.y;
  const transfer=factoryCart(works,views,world.railAirspace?.watch);
  const hr=personnel(works),factory=glassworks(works),lower=root('Нижний пост');
  lower.position.copyFrom(local(yard,-534,0,282));lower.position.y=-186;
  life.glassRun=factory.run;factory.run.team=hr.team;
  const freight=freightDesk(world,views);
  const optics=opticalShop(works,factory.run,life.aval,views);
  const sands=quarry(works,factory.run,views);
  const {wreck,tug}=lowerStation(lower);
  const relief=root('Аварийная посадка · северная полоса');
  works.casings=[factory.building,factory.shell];
  const emergency=air.c30.model.root.clone('Почтовый автожир',relief);
  const blades=emergency.getChildTransformNodes().filter(n=>n.name.endsWith('Rotor head'));
  const frost=kit(air.pby.root,'Иней на передней кромке');
  for(const s of [-1,1]){
    frost.bar([5.46,4.29,0],[5.46,4.6,6*s],.078,'#daf6ff');
    frost.bar([5.46,4.6,6*s],[6.17,4.68,11.27*s],.078,'#daf6ff');
    frost.bar([6.17,4.68,11.27*s],[6.85,4.73,15.2*s],.074,'#daf6ff');
  }
  const ice=frost.finish();
  for(const n of [wreck,tug]){
    n.setParent(null);own(n);
  }
  const berth=local(yard,-165,5,-12),start=local(lower,-15,0,-10);
  const dockYaw=Math.atan2(berth.z-start.z,start.x-berth.x);
  const rail=root('Катапульта «Шквала»'),r=kit(rail,'Салазки');
  for(const z of [-1,1]){
    r.box(6,0,z,23,.32,.32,iron);
    for(let i=0;i<8;i++)r.bar([i*3-5,0,z],[i*3-2,-1,z],.086,gold);
    r.box(6,-1,z,23,.21,.23,ink);
  }
  r.pipe([6,-4,0],[6,.13,0],.95,iron);r.finish();
  Object.assign(views,{jacqueline:[hr.office,[-.06,1.34,0],[.64,1.66,4.19]],aerodrome:[base,[29,2.1,0],[6,9,-19]],mechanic:[ramp.mechanic.root,[0,1.14,0],[2.25,1.64,2.41]],
    flight17:[base,[26,2,0],[13,3.8,-7]],lower:[lower,[0,1,0],[-37,18,-65]],
    inspection17:[wreck,[0,1.35,0],[-5,4,11.4]],recovery:[tug,[9,0,0],[1,8,24]],glass:[works,[0,6,0],[27,16,30]],
    furnace:[works,[.1,3.8,0],[6,5.6,12.7]],glassfloor:[works,[0,3.4,0],[4.3,1.68,5.6]],
    glasscut:[works,[0,6.6,0],[.8,6.4,14.4]],glasshead:[works,[0,9.3,.14],[4.1,11.55,-2.36]]});
  const list=flights.map((v,i)=>{
    const a=air[v.id],s=a.state=new Flight(i);
    s.phase=i*1.63%(2*Math.PI);s.record(v.place);s.speed=i===1?0:s.nominal;
    return a;
  });
  const a=local(base,4,.02,0),b=local(lower,30,0,0),wind={},tmp=new V(),home=new V();
  const heading=Math.atan2(b.z-a.z,a.x-b.x);
  const turn=(from,to,n)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*ease(n);
  const setLocal=(p,x,y,z)=>V.TransformCoordinatesFromFloatsToRef(x,y,z,base.getWorldMatrix(),p);
  const sub=ships.surcouf,entry=new V(),inverse=new B.Matrix(),carrier=world.airLine.carrierGroup.ships[0];
  let activeDive=false,departure=0;
  function ground(dt){
    const t=watch.clock,p=watch.phase,u=watch.u,q=ease(u),{root,model,state:s}=air.storch;
    const pos=root.position;
    let yaw=base.rotation.y,pitch=0;
    if(p==='out'||p==='return'){
      const out=p==='out',v=out?u:1-u;
      V.LerpToRef(a,b,ease(v),pos);
      pos.y+=Math.sin(Math.PI*v)*68;
      yaw=turn(out?yaw:Math.PI,out?heading:heading+Math.PI,u*6);
      yaw=turn(yaw,out?0:base.rotation.y+Math.PI,(u-.82)/.18);
      pitch=out?.16:-.12;
    }else if(p==='load'){
      pos.copyFrom(b);yaw=Math.PI*q;
    }else{
      const x=p==='tow'?37-q*13:p==='roll'?24-20*u*u:p==='land'?4+20*(1-(1-u)**2):p==='park'?24+q*13:p==='ready'?37:24;
      setLocal(pos,x,.035,0);
      if(p==='land')yaw+=Math.PI*(1-ease((u-.61)/.39));
    }
    if(current==='storch'&&!watch.flying){
      const cut=model.inside.isEnabled(false);
      views.storch[2]=cut?[4.95,2.4,-5.7]:[-6.3,4.35,-8.6];
    }else if(!model.inside.isEnabled(false))views.storch[2]=air.storch.eye;
    const compression=p==='land'?.118*Math.max(0,Math.sin(u*19))*Math.exp(-u*4):watch.flying?0:.046;
    pos.y-=compression;
    root.rotation.set(watch.flying?s.roll:0,yaw,-pitch);
    for(const leg of model.wheels)leg.scaling.y=1-compression/1.74;
    model.hood.rotation.x=p==='service'?1.32*Math.sin(Math.PI*u)**.45:0;
    model.patient.setEnabled(watch.rescued===1);
    const rpm=p==='start'?u:p==='hold'?.72:p==='land'?1-u:p==='roll'?1:0;
    if(!watch.flying)s.spin+=dt*24*rpm;
    model.props[0].rotation.x=s.spin;
    model.root.position.y=.008*Math.sin(t*46)*rpm;
    ramp.update(watch,['flight17','aerodrome','mechanic','storch'].includes(current));
  }
  let current='';
  function frame(dt,selected){
    current=selected;
    const w=watch;
    hr.update(dt,watch.clock,selected==='jacqueline'||V.DistanceSquared(works.position,scene.activeCamera.position)<44**2);
    if(selected==='jacqueline'){
      // Switch to the portrait of the current applicant at the counter.
      const pick=hr.team.pick,close=hr.team.portrait;
      const at=hr.crew[pick].root.position,camera=views.jacqueline;
      camera[1][0]=close?at.x:-.06;camera[1][1]=close?1.38:1.34;camera[1][2]=close?at.z:0;
      camera[2][0]=close?at.x+(pick?-.72:.28):.64;
      camera[2][2]=close?at.z+1.93:4.19;
    }
    if(life.logistics)transfer(life.logistics,world.simTime,selected,scene.activeCamera.position);
    freight.update(selected);
    const powered=life.grid?.power('yard','works','glass')!==false;
    factory.run.powered=powered;
    optics.update(powered?dt:0,selected);
    sands.update(powered?dt:0,selected);
    factory.update(powered?dt:0);factory.shell.setEnabled(!['jacqueline','glasscut','glassfloor','glasshead','furnace'].includes(selected));
    ramp.shell.setEnabled(selected!=='mechanic'&&selected!=='storch');
    world.air.sample(field.position,world.simTime,wind);
    const closed=wind.rain>.57;
    w.busy=['landing','roll','taxi'].includes(courier.twin.phase);
    const n=Math.max(1,Math.ceil(dt*24)),h=dt/n;
    for(let i=0;i<n;i++)w.advance(h,life,closed,air.storch.state);
    courier.fieldClosed=w.runway||closed;

    const t=w.clock;
    relief.setEnabled(w.block>0);
    if(w.block){
      const u=ease((37-w.block)/8);
      setLocal(relief.position,0,.03+17*(1-u)**2,54*u-56);
      relief.rotation.y=base.rotation.y+Math.PI/2;
      for(const blade of blades)blade.rotation.y=u*41;
    }
    ice.isVisible=air.pby.state.ice>.12&&air.pby.model.root.isEnabled(false)&&!air.pby.model.inside.isEnabled(false);
    const pulling=['towing','inspect','done'].includes(w.stage);
    const q=w.stage==='towing'?ease(w.age/30):pulling?1:0;
    V.LerpToRef(start,berth,q,wreck.position);
    wreck.position.y+=Math.sin(q*Math.PI)*88;
    wreck.rotation.y=dockYaw;
    tug.rotation.y=dockYaw;
    tug.position.copyFrom(wreck.position).addInPlaceFromFloats(-17*Math.cos(dockYaw),1,17*Math.sin(dockYaw));
    tug.setEnabled(pulling||w.stage==='rope');wreck.setEnabled(!['idle','radio'].includes(w.stage));
    if(w.stage==='dive'){
      if(!activeDive)entry.copyFrom(sub.root.position);
      activeDive=true;w.depth=sub.run.depth;
      sub.run.order=sub.run.level>0?'recover':'dive';
      tmp.copyFrom(lower.position).addInPlaceFromFloats(0,0,66);
      V.LerpToRef(entry,tmp,ease(w.age/13),sub.root.position);
      sub.top=cloudTop(sub.root.position,world.simTime,scene.metadata.graphicsQuality==='low');
      sub.root.position.y=sub.top+5.5-sub.run.depth;sub.root.rotation.y=0;
    }else activeDive=false;
    V.TransformCoordinatesFromFloatsToRef(72,10,0,scout.computeWorldMatrix(true),rail.position);rail.rotation.y=scout.rotation.y;
    carrier.computeWorldMatrix().invertToRef(inverse);
    for(const [i,plane] of list.entries()){
      const {v,root,model,state:s}=plane,id=v.id,pos=root.position;
      const radius=354+i*71,near=selected===id||V.DistanceSquared(scene.activeCamera.position,pos)<420**2;
      if(near||t>=s.nextWind||!s.nextWind){
        world.air.sample(pos,world.simTime,s.wind);s.nextWind=t+.55;
      }
      const cold=s.cloudTest||s.wind.temperature<1&&s.wind.cloud>.44;
      V.TransformCoordinatesToRef(pos,inverse,tmp);
      const wake=tmp.x>70&&tmp.x<258&&Math.abs(tmp.z)<36&&Math.abs(tmp.y)<31?Math.sin(tmp.z*.103)*(1-i*.031):0;
      const launched=id!=='walrus'||s.catapult;
      for(let j=0;j<n;j++){
        s.advance(h,s.wind,cold,wake,id==='storch'?w.flying:launched);
        s.phase+=h*s.speed/radius;
        if(s.phase>Math.PI*2){s.phase-=Math.PI*2;s.record('Круг № '+(++s.passes))}
      }
      if(id==='storch'){ground(dt);continue}
      const angle=s.phase;
      pos.set(works.position.x-radius*Math.sin(angle),works.position.y+100+i*37-s.drop,works.position.z-radius*Math.cos(angle));
      root.rotation.set(s.roll-Math.atan(s.speed*s.speed/(9.81*radius)),angle,s.stall?.23:0);
      if(id==='pby'&&w.stage==='scan'){
        const theta=(w.age-10)*Math.PI/9;
        tmp.copyFrom(lower.position).addInPlaceFromFloats(-114*Math.sin(theta),21-s.drop*.32,114*(1-Math.cos(theta)));
        V.LerpToRef(pos,tmp,ease(w.age/6),pos);root.rotation.y=theta;
      }else if(id==='bv141'&&s.survey){
        pos.copyFrom(lower.position).addInPlaceFromFloats(-122*Math.sin(angle*5),27,122*(1-Math.cos(angle*5)));
        root.rotation.y=angle*5;
      }else if(id==='do26'&&s.explore){
        pos.y-=ease((t-s.explore)/12)*448;
      }else if(id==='walrus'){
        const age=s.catapult?t-departure:0;
        V.TransformCoordinatesFromFloatsToRef(8-17*Math.min(1,age/2)**2,.23,0,rail.computeWorldMatrix(true),home);
        if(age>2){
          const d=(age-2)*24;
          home.addInPlaceFromFloats(-Math.cos(rail.rotation.y)*d,5*(age-2),Math.sin(rail.rotation.y)*d);
        }
        const u=ease((age-5)/25);
        V.LerpToRef(home,pos,u,pos);root.rotation.y=turn(rail.rotation.y,angle,u);
        root.rotation.x*=u;
      }else if(id==='c30'){
        const endpoint=s.escort?carrier:scout;
        const u=s.phase*8.6;
        V.TransformCoordinatesFromFloatsToRef(105*Math.sin(u),21-s.drop*.22,39+74*Math.cos(u),endpoint.computeWorldMatrix(),pos);
        if(s.transfer)V.LerpToRef(s.transfer,pos,ease((t-s.departure)/24),pos);
        root.rotation.y=endpoint.rotation.y+u+Math.PI;
      }
      const gate=id==='walrus'?(s.catapult?ease((t-departure-5)/25):0):1;
      world.railAirspace?.route(root,Math.max(v.length,v.span*.55),8,gate,1,pos.y< -40);
      if(near){
        model.tick(t);
        if(model.sling){model.sling.rotation.z=s.swing;model.sling.rotation.x=s.roll*.52}
        for(const [j,prop] of model.props.entries())prop.rotation.x=(s.spin+.07*j)*prop.sign;
        if(model.flex)for(const l of model.flex)l.rotation.x=(l===model.flex[0]?1:-1)*s.flex;
        model.root.position.y=.012*Math.sin(44*t)*s.power;
      }
    }
  }
  function command(id,key){
    if(id==='jacqueline')return hr.command(key,watch.clock);
    if(key==='cart-hold'){life.logistics.truckHold=!life.logistics.truckHold;return}
    if(key.startsWith('rail-'))return freight.command(key.slice(5));
    if(/^(opt|sand|glass)-/.test(key)&&life.grid?.power('yard','works','glass')===false)return;
    if(key.startsWith('opt-'))return optics.run.command(key.slice(4));
    if(key.startsWith('sand-'))return sands.run.command(key.slice(5));
    if(key.startsWith('glass-')){
      const before=factory.run.sent;factory.run.command(key.slice(6),life);
      if(factory.run.sent>before)air.storch.state.record('Отгружено стекло № '+factory.run.sent);
      return;
    }
    const s=air[id]?.state;
    if(s){
      if(key==='power')s.power=s.power>.5?.14:.94;
      if(key==='cold')s.cloudTest=!s.cloudTest;
      if(key==='heat')s.heater=!s.heater;
      if(key==='catapult'){s.catapult=!s.catapult;departure=watch.clock}
      if(key==='survey')s.survey=!s.survey;
      if(key==='explore')s.explore=s.explore?0:watch.clock+.001;
      if(key==='escort'){s.transfer=air.c30.root.position.clone();s.departure=watch.clock;s.escort=!s.escort}
    }
    watch.command(key,life);
  }
  return {watch,factory,sands,optics,freight,hr,command,frame};
}
