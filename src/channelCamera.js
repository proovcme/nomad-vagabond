import {cabViews} from './rail/equipment.js';
import {firstPerson} from './rail/network.js';

export const railDesks=Object.freeze(['trimDesk','signalbox','goodsbook','stationdesk','magneto','receivebox']);

// Bind scene objects once. Orbit and selection are the only inputs needed per frame.
export function channelCamera({world,camera,focus,service,views,renewal,factory,seat,east,park,escort,ocean,cruiser,fleet,shore}){
  const V=BABYLON.Vector3,line=world.airLine,{traffic,tower}=world.channel;
  const {life,atlantic,homes,patrol}=traffic,{carriage,balloon}=traffic.fleet,{halls}=traffic.pier;
  let sight=0;
  return function track(selected,room,person,survey,courierGround,pierCut,zoom,azimuth,elevation){
    camera.upVector.set(0,1,0);
    if(selected!=='nightCab')sight=0;
    const incident=service.ops.watch;
    if(selected==='pby'&&incident.stage==='scan'&&incident.age>=6&&!seat.active&&!service.open){
      const o=service.air.pby.root.position;
      focus.copyFrom(views.lower[0].position);focus.y+=1;
      camera.position.copyFrom(o).addInPlaceFromFloats(1,-2.8,-3.3);
      camera.fov=1.17;camera.setTarget(focus);return;
    }
    if(courierGround)return service.courier.trackStation(camera,focus,azimuth,elevation,zoom);
    if(renewal.views[selected])return renewal.track(camera,focus,azimuth,elevation,zoom);
    if(selected==='factory')return factory.track(camera,focus,azimuth,elevation,zoom);
    if(seat.active)return seat.track(camera,focus,azimuth,elevation,zoom);
    let aim,offset;
    if(selected==='escort'){
      // Keep following the departure after the harbour switches its
      // attention to the next arrival. Cut before the map boundary.
      if(!escort.route||escort.route.age>=324||escort.route.age<=6)escort.route=life.atlantic.active;
      views.escort[0]=atlantic.escorts[life.atlantic.groups.indexOf(escort.route)];
    }
    if(selected==='packet')views.packet[0]=atlantic.packet;
    if(selected==='survey'){
      aim=survey.target.clone();
      offset=new V(-200,140,165);
    }else if(selected==='winch'||selected==='balloon'){
      // Cut from the hangar to an overhead shot as the balloon clears
      // the hatch. Keep the line of sight inside the well until then.
      const lift=carriage.computeWorldMatrix(true),h=carriage.position.y;
      const up=selected==='balloon'?Math.min(1,(balloon.position.y-1.15)/12):0;
      const clear=Math.max(0,Math.min(1,(h-7.6)/2.6));
      const view=selected==='winch'?carriage:balloon;
      aim=V.TransformCoordinates(new V(.22,selected==='winch'?1.94:.87+up*.86,0),view.computeWorldMatrix(true));
      offset=V.TransformNormal(h<5.53?new V(1.7,.45,7.86):
        new V(.42+2.6*clear+up*2,7.62-4.34*clear+up*3,.65+5.9*clear+up*3),lift);
    }else if(selected==='cockpit'){
      const matrix=patrol.watch.bay.root.computeWorldMatrix(true);
      aim=V.TransformCoordinates(new V(0,2.92,.17),matrix);
      offset=V.TransformNormal(new V(-4.52,1.52,1.33),matrix);
    }else if(selected==='patrol'){
      const plane=patrol.watch.bay.root,matrix=plane.computeWorldMatrix(true);
      aim=patrol.aircraft.clone();aim.y+=1.3;
      offset=V.TransformNormal(new V(-12,6.6,17),matrix);
    }else if(homes[selected]&&room===-1){
      const home=homes[selected],matrix=home.root.computeWorldMatrix(true);
      aim=V.TransformCoordinates(new V(0,home.marine?3.8:6.5,1.3),matrix);
      offset=V.TransformNormal(home.marine?new V(19,7,20):new V(10,8,31),matrix);
    }else if(person){
      const matrix=person.root.computeWorldMatrix(true);
      const at=person.crew.root.position.add(new V(0,person.inside?3.68:1.08,0));
      aim=V.TransformCoordinates(at,matrix);
      offset=V.TransformNormal(V.FromArray(person.inside?(person.alongX?[10,1,1.9]:[-1.9,1,10]):person.alongX?[2.65,2.1,-3.85]:[-3.4,1.58,2.85]),matrix);
    }else if(selected==='rail'){
      const m=traffic.train.vehicle.computeWorldMatrix(true);
      aim=V.TransformCoordinates(new V(-4,2,0),m);
      offset=V.TransformNormal(new V(16,8,24),m);
    }else if(views[selected]||east.views[selected]){
      const [root,at,from]=east.views[selected]||views[selected],m=(park.target||root).computeWorldMatrix(true);
      const h=halls[pierCut]?.h;
      const target=h?[0,h+1,0]:park.view?.[2]||at,eye=h?[3,h+20,7]:park.view?.[3]||from;
      aim=V.TransformCoordinates(V.FromArray(target),m);
      offset=V.TransformCoordinates(V.FromArray(eye),m).subtract(aim);
    }else{
      const tender=life.vessels.find(v=>v.id===selected);
      const boat=tender?.boat||(selected==='feeder'?line.planes[1].root:line.harbourShips[0]);
      aim=boat.position.clone();
      if(selected==='fuel')aim.y+=3;
      offset=selected==='coaster'?new V(64,39,73):tender?new V(18,10,20):new V(23,11,23);
    }
    const a=azimuth+Math.atan2(offset.z,offset.x);
    const b=Math.max(-.55,Math.min(1.48,elevation+Math.asin(offset.y/offset.length())));
    const aspect=world.scene.getEngine().getAspectRatio(camera);
    // The well stands between the lower trusses. Fit its width on portrait
    // displays without pushing the camera behind the opposite truss.
    const wellView=selected==='tower'&&tower.views[room]===tower.well;
    const width=east.views[selected]?1.12:selected==='birds'?.98:ocean[selected]?1.03:cruiser[selected]?(selected==='cruiser'?1.04:selected==='boatswain'?.49:.62):fleet[selected]?(selected==='patrol'?.76:selected==='duty'||selected==='cockpit'?.67:1.04):wellView ? .56 : person ? .84 : selected==='tower'&&!room ? .78 : ['town','hotel','cafe','post','homes'].includes(selected) ? .52 : shore[selected]?1.04:1.38;
    if((selected==='ocean'&&views.ocean[3])||['waterDesk','powerDesk','serviceBox','tiltSeat','bennieSeat','teleEye','teslaDesk','blSeat','beeCab','blancheCab','cityCab','sixSeat','goldCab','gunSeat','lampSeat','millCab','trainCab','gondola','mailDeck','stoker','generatorDesk','fwCab','heliCab','mbvCab','chlDesk','earDesk','filterRoom','vectorDesk','nightCab','radar','plotRoom','vnos','liftCab','garin','stage','controlRoom','radioDesk','receiver','maltDesk','fishCab','wineDesk'].includes(selected)||firstPerson.includes(selected)||park.enclosed||east.inside||selected==='glassfloor'||selected==='glasshead'||selected==='railcab'||selected==='opticalseat'||selected==='shovelcab'||selected==='sandwinch'){
      camera.position.copyFrom(aim).addInPlace(offset);
      camera.fov=Math.max(.56,Math.min(1.53,(selected==='trimDesk'?1.26:railDesks.includes(selected)?1.0:east.inside?1.31:1.16)*zoom));
      if(selected==='ocean'&&aspect<1)camera.fov=Math.min(2.42,2*Math.atan(.73/aspect)*zoom);
      if(cabViews.includes(selected)){
        const halfWidth=.80/Math.min(1.34,aspect);
        camera.fov=Math.max(.56,Math.min(2.27,2*Math.atan(halfWidth)*zoom));
      }
      if(['chlDesk','earDesk','filterRoom','vectorDesk'].includes(selected))camera.fov=Math.max(.56,Math.min(2.27,2*Math.atan(Math.max(.50,.83/aspect))*zoom));
      if(selected==='radar')camera.fov=Math.max(.56,Math.min(2.2,2*Math.atan(Math.max(.525,.78/aspect))*zoom));
      if(selected==='nightCab'){
        const c=life.raid?.wave?.combat;
        const held=c?.sighting&&!c.a.loss&&!c.a.ground;
        // Tighten by focal length. The ring and target keep their angular ratio.
        const ms=Math.min(60,camera.getEngine().getDeltaTime());
        sight+=(Number(!!held)-sight)*(1-Math.exp(-ms/75));
        const wide=Math.min(2.24,2*Math.atan(Math.max(.76,.80/aspect))*zoom);
        camera.fov=2*Math.atan(Math.tan(wide/2)/(1+1.6*sight));
      }
      if(selected==='trimScope')camera.fov=Math.max(.086,.23*zoom);
      if(selected==='trimDesk'&&aspect<1.38){
        camera.fov=Math.max(.73,Math.min(2.24,2*Math.atan(1.01/aspect)*zoom));
      }else if((selected==='powerDesk'||selected==='serviceBox'||railDesks.includes(selected))&&aspect<1.38){
        camera.fov=Math.min(1.46,zoom*(selected==='powerDesk'?1.43:aspect<.8?1.24:1.12));
        camera.position.addInPlace(offset.scale(Math.min(1.04,Math.max(0,.95/aspect-1))));
      }
      aim.copyFrom(camera.position).addInPlaceFromFloats(-Math.cos(b)*Math.cos(a),-Math.sin(b),-Math.cos(b)*Math.sin(a));
      if(selected==='ocean'){
        // Keep the eye on the moving deck. Apply head angles in its local
        // basis so a bank or a pitching hull cannot push the eye outside.
        const [mount,to,from]=views.ocean,m=mount.computeWorldMatrix();
        const head=azimuth+Math.atan2(from[2]-to[2],from[0]-to[0]);
        const pitch=Math.max(-1.39,Math.min(1.39,elevation+Math.atan2(from[1]-to[1],Math.hypot(from[0]-to[0],from[2]-to[2]))));
        aim.set(-Math.cos(head)*Math.cos(pitch),-Math.sin(pitch),-Math.sin(head)*Math.cos(pitch));
        V.TransformNormalToRef(aim,m,aim);aim.normalize().addInPlace(camera.position);
        V.TransformNormalToRef(V.Up(),m,camera.upVector);camera.upVector.normalize();
      }
      if(selected==='nightCab'&&sight>.0001){
        const m=views.nightCab[0].computeWorldMatrix(true).m;
        const eye=camera.position;
        aim.x+=(eye.x-m[0]-aim.x)*sight;
        aim.y+=(eye.y-m[1]-aim.y)*sight;
        aim.z+=(eye.z-m[2]-aim.z)*sight;
      }
      focus.copyFrom(aim);camera.setTarget(aim);
      if(selected==='nightCab'){
        const m=views.nightCab[0].computeWorldMatrix(true);
        V.TransformNormalToRef(V.Up(),m,camera.upVector);camera.upVector.normalize();
      }
      world.updateShadowFocus?.(aim);return;
    }
    const r=offset.length()*zoom*(selected==='wheelhouse'?1.1:Math.max(person?1.06:1.13,width/aspect));
    camera.fov=selected==='wheelhouse'?1.12:.81;
    camera.position.copyFrom(aim).addInPlaceFromFloats(r*Math.cos(b)*Math.cos(a),r*Math.sin(b),r*Math.cos(b)*Math.sin(a));
    const diver=service.ships[selected];
    if(diver?.top!==undefined&&!diver.overhead&&diver.run.depth>0){
      const cover=Math.min(1,diver.run.depth/19);
      camera.position.y+=(Math.min(camera.position.y,aim.y+6)-camera.position.y)*cover;
    }
    if(diver?.overhead&&!park.active)camera.position.y=diver.top+88;
    focus.copyFrom(aim);
    if(selected==='survey')camera.position.y=Math.max(138,camera.position.y);
    aim.y-=r*.04;
    camera.setTarget(aim);
    world.updateShadowFocus?.(aim);
  };
}
