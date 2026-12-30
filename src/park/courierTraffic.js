import {SkyhookRun,TwinRun} from './airDispatch.js';
import {kit,ink,iron,red,sand,gold,sea,sign} from './eastKit.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const toggle=(node,on)=>{if(node.isEnabled(false)!==on)node.setEnabled(on)};
export function courierTraffic(world,air,own){
  const B=BABYLON,V=B.Vector3,scene=world.scene,line=world.airLine,life=world.channel.traffic.life;
  const local=(root,x,y,z)=>V.TransformCoordinates(new V(x,y,z),root.computeWorldMatrix(true));
  const source=local(line.quays[1].root,-109,0,108.7);
  const target=local(world.channel.yard.root,-134.6,0,-1);
  const axis=target.subtract(source);axis.y=0;axis.normalize();
  const across=new V(-axis.z,0,axis.x),heading=Math.atan2(axis.z,-axis.x);
  const root=label=>own(new B.TransformNode(label,scene));
  const mast=root('Почтовый подхват · Булонь');
  mast.position.copyFrom(source);mast.rotation.y=heading;
  const rig=kit(mast,'Мачты и растяжки','plate');
  for(const z of [-3.65,3.65]){
    rig.box(0,.15,z,2.1,.3,1.63,iron);
    rig.pipe([0,.27,z],[0,6.1,z],.085,sea);
    for(let i=0;i<5;i++)rig.pipe([0,1.14*i+.7,z],[0,1.14*i+1.27,z],.089,i%2?sand:red);
    rig.bar([-1.69,.2,z],[0,5.46,z],.023,iron);
    rig.bar([1.69,.2,z],[0,5.46,z],.023,iron);
  }
  rig.box(0,.12,0,3.8,.24,7.5,'#9b7958');rig.finish();
  sign(mast,'АВИАПОЧТА / ПОДХВАТ',1.18,1.62,3.81,2.64,.38);
  const catcher=new B.TransformNode('Трос между мачтами',scene);catcher.parent=mast;
  const cable=kit(catcher,'Мешок на растяжке');
  cable.bar([0,5.94,-3.65],[0,5.6,0],.024,sand);
  cable.bar([0,5.6,0],[0,5.94,3.65],.024,sand);
  cable.rounded(0,5.39,0,.62,.56,.47,red);
  cable.hoop(0,5.66,0,.29,.059,gold,'z');cable.finish();

  const apron=root('Грузовой круг Порт-Авала');apron.position.copyFrom(target);apron.rotation.y=heading;
  const pad=kit(apron,'Посадочная отметка');
  pad.hoop(0,.009,0,13,.138,sand,'y');
  for(const x of [-2.26,2.26])pad.box(x,.018,0,1.15,.027,6.18,red,.41);
  pad.box(0,.03,0,3.9,.036,.74,sand,.41);pad.finish();

  const parcel=root('Почтовый парашют');
  const box=kit(parcel,'Канва, маркировка и шнуры');
  box.rounded(0,.28,0,.79,.51,.64,red);
  box.box(0,.29,0,.82,.16,.66,sand);
  box.box(0,.539,0,.169,.028,.618,iron);box.finish();
  const canopy=new B.TransformNode('Купол',scene);canopy.parent=parcel;
  const cloth=kit(canopy,'Полотнища купола','canvas'),strips=8;
  const vertex=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
  for(let i=0;i<strips;i++){
    const a=2*Math.PI*i/strips,b=2*Math.PI*(i+1)/strips;
    cloth.bar(vertex(a,1.72,3.08),[0,.62,0],.015,iron);
    const positions=[[0,4.0,0],vertex(a,1.38,3.72),vertex(b,1.38,3.72),vertex(a,1.72,3.08),vertex(b,1.72,3.08)].flat();
    const indices=[0,2,1,1,2,4,1,4,3],normals=[];
    B.VertexData.ComputeNormals(positions,indices,normals);
    cloth.shape({positions,normals,indices},0,0,0,i%2?sand:red);
  }
  cloth.finish().material.backFaceCulling=false;
  toggle(parcel,false);

  const mail=new SkyhookRun(),twin=new TwinRun();
  const release=30;
  const windA={},windB={},windR={},sample={blocked:false,cross:0,delivery:0},conditions={closed:false,cross:0};
  const sourceRunways=line.fields.services.map(s=>s.root),fieldAxis=line.fields.axis;
  const airPos=new V(),a=new V(),b=new V(),entry=new V();
  const stand=(r,x,y,z,out)=>V.TransformCoordinatesFromFloatsToRef(x,y,z,r.computeWorldMatrix(),out);
  let visualTime=0,previous='idle',nextDeparture=70;
  function mailFlight(dt){
    if(life.renewal&&dt>0){
      world.air.sample(source,world.simTime,windA);
      world.air.sample(target,world.simTime,windB);
      sample.blocked=windA.rain>.57;
      sample.cross=windA.x*across.x+windA.z*across.z;
      sample.delivery=windB.x*across.x+windB.z*across.z;
      // Keep package accounting separate from frame frequency.
      const slices=Math.max(1,Math.ceil(dt*20));
      for(let i=0;i<slices;i++)mail.advance(dt/slices,sample,life);
    }
    const {root,model}=air.reliant,t=mail.time;
    const route=['pickup','crossing','drop'].includes(mail.phase);
    if(!['pickup','crossing','drop'].includes(previous)&&route)entry.copyFrom(root.position);
    previous=mail.phase;
    let pitch=0,bank=0,yaw=heading;
    if(route&&t<=16){
      root.position.copyFrom(source).addInPlaceFromFloats(axis.x*((t-12)*31+7),0,axis.z*((t-12)*31+7));
      const height=t<12?16+134*(1-smooth(t/12)):16+58*smooth((t-12)/4);
      root.position.y+=height;
      if(t<3)V.LerpToRef(entry,root.position,smooth(t/3),root.position);
      pitch=t<12?-.112*Math.sin(Math.PI*t/12):.13*Math.sin(Math.PI*(t-12)/4);
    }else if(route&&t<38){
      a.copyFrom(source).addInPlaceFromFloats(axis.x*131,74,axis.z*131);
      b.copyFrom(target).addInPlaceFromFloats(-axis.x*release,42,-axis.z*release);
      const u=clamp((t-16)/22);
      V.LerpToRef(a,b,u,root.position);
      root.position.y+=143*Math.sin(u*Math.PI)**1.37;
      pitch=.09*Math.cos(u*Math.PI);
    }else if(route){
      root.position.copyFrom(target).addInPlaceFromFloats(axis.x*((t-38)*36-release),42,axis.z*((t-38)*36-release));
      root.position.y+=6*smooth((t-38)/6);
    }else{
      const from=mail.phase==='done'?target:source,arc=(visualTime*.107+.83);
      root.position.copyFrom(from).addInPlaceFromFloats(235*Math.sin(arc),mail.phase==='done'?91:123,235*Math.cos(arc));
      yaw=-arc;bank=.22;
    }
    root.rotation.set(bank+sample.cross*.008,yaw,-pitch);
    world.railAirspace?.route(root,12,6,route?smooth(Math.min(t-16,38-t)/6):1);
    model.flight(visualTime*2.36,mail.cable,sample.cross*.016,mail.bag&&t<16);
    toggle(catcher,life.ledger.millParts>2&&!(route&&t>=12&&mail.bag));
    const drop=mail.phase==='drop';
    const onGround=mail.phase==='done'&&mail.mark==='Мешок принят ремонтным молом';
    toggle(parcel,drop||onGround);
    toggle(canopy,drop);
    if(drop||onGround){
      const q=onGround?1:clamp((t-38)/8);
      const lag=onGround?0:release*Math.exp(-8*q/.84);
      parcel.position.copyFrom(target).addInPlaceFromFloats(across.x*mail.drift-axis.x*lag,41.5*(1-q)**1.14+.015,across.z*mail.drift-axis.z*lag);
      canopy.scaling.setAll(Math.max(.04,smooth(q*7)));
      canopy.rotation.x=sample.delivery*.026+Math.sin(visualTime*4)*.03;
    }
  }
  function passengerFlight(dt){
    const from=sourceRunways[twin.side];
    const {root,model}=air.rapide;
    if(dt>0){
      if(twin.phase==='park'&&visualTime>=nextDeparture)twin.command('dispatch');
      const wasParked=twin.phase==='park';
      world.air.sample(from.position,world.simTime,windR);
      const lateral=windR.x*fieldAxis.z-windR.z*fieldAxis.x;
      conditions.doverClosed=api.fieldClosed;
      conditions.closed=api.fieldClosed&&!twin.side||windR.rain>.53||Math.abs(lateral)>15;
      conditions.cross=lateral;
      const slices=Math.max(1,Math.ceil(dt*18));
      const freight=life.logistics;
      for(let i=0;i<slices;i++){
        const was=twin.phase;
        twin.advance(dt/slices,conditions);
        if(!freight||was===twin.phase)continue;
        if(twin.phase==='taxi'&&twin.side===1){
          freight.postBag=Math.min(3,freight.registry);freight.registry-=freight.postBag;
        }
        if(twin.phase==='park'&&freight.postBag){
          if(twin.side)freight.registry+=freight.postBag;
          else{
            freight.airMail+=freight.postBag;
            life.event('Dragon Rapide · в Дувр доставлена железнодорожная почта × '+freight.postBag);
          }
          freight.postBag=0;
        }
      }
      if(!wasParked&&twin.phase==='park')nextDeparture=visualTime+36;
    }
    const u=twin.u,s=twin.side?-1:1,start=sourceRunways[twin.side],end=sourceRunways[1-twin.side];
    const apron=twin.side?7.4:-7.4;
    let pitch=0;
    if(twin.phase==='cruise'){
      stand(start,0,21,53*s,a);stand(end,0,21,-53*s,b);
      V.LerpToRef(a,b,u,airPos);
      airPos.y+=109*Math.sin(Math.PI*u);
      airPos.x+=fieldAxis.z*twin.slip;airPos.z-=fieldAxis.x*twin.slip;
      pitch=.105*Math.cos(Math.PI*u);
    }else if(twin.phase==='landing'){
      const taxi=smooth((u-.79)/.21);
      stand(end,-apron*taxi,21*(1-smooth(u/.46))+.017,(-53+84*(1-(1-u)**1.57))*s,airPos);
      pitch=-.07*Math.sin(Math.PI*clamp(u*2.14));
    }else if(twin.phase==='roll'){
      stand(start,0,21*smooth((u-.78)/.22)+.017,(-32+85*u*u)*s,airPos);
      pitch=.15*smooth((u-.7)/.3);
    }else if(twin.phase==='taxi'){
      stand(start,apron*(1-smooth(u)),.017,(-31-1.0*smooth(u))*s,airPos);
    }else stand(start,apron,.017,-31*s,airPos);
    const dx=fieldAxis.x*s,dz=fieldAxis.z*s;
    root.position.copyFrom(airPos);
    // Airframe origin is the nose. Anchor the runway track under the main gear.
    root.position.x+=dx*2.3;root.position.z+=dz*2.3;
    root.rotation.set(twin.bank,Math.atan2(dz,-dx)+twin.yaw,-pitch);
    if(twin.phase==='cruise')world.railAirspace?.route(root,13,7,smooth(Math.min(u,1-u)*7));
    model.flight(twin.a,twin.b);
  }
  function frame(dt){
    if(!dt&&visualTime>0)return;
    visualTime+=dt;mailFlight(dt);passengerFlight(dt);
  }
  function trackStation(camera,focus,az,el,zoom){
    const landing=['crossing','drop','done'].includes(mail.phase);
    const targetPoint=landing?target:source;
    const theta=Math.atan2(across.z,across.x)+2.36+az;
    const lift=Math.max(-.1,Math.min(1.3,.47+el));
    const radius=(landing?93:48)*Math.max(.54,Math.min(1.75,zoom));
    focus.copyFrom(targetPoint);focus.y+=landing?9.5:10;
    camera.position.set(focus.x+radius*Math.cos(theta)*Math.cos(lift),focus.y+radius*Math.sin(lift),
      focus.z+radius*Math.sin(theta)*Math.cos(lift));
    camera.fov=.86;camera.setTarget(focus);world.updateShadowFocus?.(focus);
  }
  const isCourier=id=>id==='reliant'||id==='rapide';
  function controls(id){
    if(id==='reliant')return '<button data-flight-order="request">Заказать вылет</button><button data-flight-order="hook">Выпустить крюк</button><button data-flight-station>С земли</button><button data-view="repair">Ремонтный мол</button>';
    if(id==='rapide')return '<button data-flight-order="dispatch">Разрешить вылет</button><button data-flight-order="engine">Убрать левый мотор</button>';
    return '';
  }
  function report(id,host){
    if(id==='reliant'){
      const send=host.querySelector('[data-flight-order=request]'),hook=host.querySelector('[data-flight-order=hook]');
      send.disabled=!['idle','done','missed'].includes(mail.phase);
      hook.disabled=!['queued','pickup'].includes(mail.phase)||mail.time>=12&&mail.phase==='pickup';
      hook.textContent=mail.armed?'Убрать крюк':'Выпустить крюк';
      return [mail.status,'Доставлено ремкомплектов '+mail.delivered];
    }
    const send=host.querySelector('[data-flight-order=dispatch]'),engine=host.querySelector('[data-flight-order=engine]');
    send.disabled=twin.phase!=='park';engine.disabled=twin.phase!=='cruise';
    engine.textContent=twin.cut?'Дать тягу левому':'Убрать тягу слева';
    return [twin.status,'Почта '+(life.logistics?.postBag||0)+' · моторы '+Math.round(twin.left*100)+' / '+Math.round(twin.right*100)+' % · рейсов '+twin.runs+' · уходов '+twin.diversions];
  }
  const api={twin,mail,fieldClosed:false,frame,trackStation,controls,report,isCourier,command:(id,order)=>(id==='reliant'?mail:twin).command(order)};
  return api;
}
