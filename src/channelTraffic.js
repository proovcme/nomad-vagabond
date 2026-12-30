import {landingWays} from './props/landingWays.js';
import {skyWatch} from './props/channelSkyWatch.js';
import {buildAtlanticWharf} from './props/atlanticWharf.js';
import {channelFleet} from './channelFleet.js';
import {installPatrol} from './channelPatrol.js';
import {dieppePit} from './props/dieppePit.js';
import {buildHomes,walkToWork,watchAt} from './props/channelHomes.js';
import {avalFerry,newsLaunch} from './props/avalFerry.js';
import {fittings} from './props/shipInteriors.js';
import {ChannelPress} from './channelPress.js';
import {ChannelLife,tenderPosition} from './channelLife.js';
import {buildGrainTender} from './props/harbourShips.js';
import {finishes} from './props/islandStations.js';
import {buildGroundCrew,poseGroundCrew} from './props/groundCrew.js';

// The two wind rotors of the Buckau inspired this conversion of a port launch.
function mountRotors(scene,boat){
  return [[-4.1,1.42],[4.24,1.74]].map(([x,y])=>{
    const hub=new BABYLON.TransformNode('Flettner rotor',scene);
    hub.parent=boat;
    hub.position.set(x,y,0);
    const f=fittings(scene,hub,'Rotor sail');
    f.pipe([0,0,0],[0,.36,0],.68,'#142d40');
    f.pipe([0,.33,0],[0,6,0],.56,'#ffe6b4');
    f.box(0,2.73,.55,.13,4.76,.045,'#b52e21');
    for(const h of [.4,5.25,5.88])f.pipe([0,h-.14,0],[0,h+.14,0],.59,'#b52e21');
    f.pipe([0,6,0],[0,6.12,0],.85,'#19364b');
    f.pipe([0,6.11,0],[0,6.2,0],.72,'#e99e33');
    f.finish();
    return hub;
  });
}

import {oilPier} from './park/oilPier.js';
import {BunkerRun} from './park/bunker.js';
export function startChannelLife(world){
  const B=BABYLON,V=B.Vector3,scene=world.scene,line=world.airLine;
  if(!line||!world.channel?.industry||line.ledger.life)return;
  const life=line.ledger.life=new ChannelLife(line.ledger,world.simTime);
  life.bunker=new BunkerRun();
  const {rig,dredger}=world.channel.industry;
  const local=(root,x,y,z)=>V.TransformCoordinates(new V(x,y,z),root.computeWorldMatrix(true));
  const [west,east]=line.quays.map(q=>q.root);
  const pier=oilPier(east,life);
  const ferry=avalFerry(world.channel,east,life.aval);
  const news=newsLaunch(world.channel,life.post);
  const stops={tower:news.anchors[0],yard:ferry.at[1]};
  // The harbourmaster evaluates the weather at the actual departure quay.
  life.closed=(id,t)=>world.air?.sample(stops[id],life.origin+t).rain>.55;
  const well=world.channel.tower.well;
  const intake=local(well.root,0,10,0);
  life.cloudAtWell=t=>world.air.sample(intake,life.origin+t).cloud;
  life.water.collecting=life.cloudAtWell(0)>.4;
  const train=world.channel.railways.find(r=>r.name==='picardyRail');
  const materials=finishes(scene);
  for(const [i,v] of life.vessels.entries()){
    const boat=v.boat=buildGrainTender(scene,materials);
    boat.name='Supply '+v.name;
    boat.scaling.setAll(1.33);
    if(v.id==='fuel')v.rotors=mountRotors(scene,boat);
    v.packages=Array.from({length:5},(_,k)=>{
      const crate=B.MeshBuilder.CreateBox(boat.name+' load '+k,{width:.72,height:.76,depth:.81},scene);
      crate.position.set(-1.68+.88*k,1.79,-.49);
      crate.parent=boat;crate.isPickable=false;
      return crate;
    });
    v.ceiling=214+i*39;
  }
  // Marked paths on the quay and outside the works. Each route is a pair
  // of work stations and a muster point at the near end for meals.
  const paths=[
    ['dover',west,-45.74,0,-23,23,'porter','Докер',['Артур','Гарри','Джеймс','Джордж']],
    ['boulogne',east,-45.74,0,-26,24,'dispatch','Мельник',['Луи','Марсель','Рене','Анри']],
    ['mine',dredger.group,-24,0,-7.21,-6,'mechanic','Механик',['Ян','Карл','Виктор','Рудольф']],
    ['rig',rig.group,-36,0,-13.55,25,'fuel','Нефтяник',['Эмиль','Жюль','Феликс','Леон']],
  ];
  const homes=Object.fromEntries(paths.map(([id,root])=>[id,buildHomes(root,id)]));
  for(const [id,h] of Object.entries(homes)){
    stops[id]=h.berth;
    h.lines=landingWays(h.root,-8.8,-1.09,-Math.PI/2,5.4,2.49,4.23,1.96,-.09);
  }
  const patrol=installPatrol(line,life,stops,world.air);
  const fleet=channelFleet(world,life,stops);
  const atlantic=buildAtlanticWharf(world,life,stops,materials);
  const sky=skyWatch(world,life,stops,homes);
  if(train)life.press=new ChannelPress(life,train);
  const pit=train&&dieppePit(train,life.press);
  for(const v of life.vessels){
    v.relief=['porter','mechanic'].map((role,i)=>buildGroundCrew(homes[v.from].root,'Relief '+v.name+i,i,role));
  }
  const columns=[];
  for(let col=0;col<3;col++)for(let row=0;row<8;row++){
    const rule=B.MeshBuilder.CreateBox('Print',{width:row===7 ? .072 : .114,height:.009,depth:.016},scene);
    rule.position.set(-.138+.138*col,.038-.024*row,0);
    columns.push(rule);
  }
  const newsprint=B.Mesh.MergeMeshes(columns,true);
  const people=paths.flatMap(([id,root,x,y,z,end,duty,title,names],i)=>
    names.map((name,watch)=>{
      const crew=buildGroundCrew(root,'Watch '+name,watch,duty);
      const paper=B.MeshBuilder.CreateBox(name+' · bulletin',{width:.46,height:.34,depth:.012},scene);
      paper.material=materials.get('ivory');paper.parent=crew.root;paper.isPickable=false;
      paper.position.set(0,1.24,.42);paper.rotation.x=.52;
      const titleStrip=B.MeshBuilder.CreateBox(name+' · masthead',{width:.405,height:.055,depth:.016},scene);
      titleStrip.parent=paper;titleStrip.position.y=.095;titleStrip.material=materials.get('red');titleStrip.isPickable=false;
      const ink=newsprint.clone('Ink '+name);
      ink.parent=paper;ink.material=materials.get('blue');ink.isPickable=false;
      const mug=B.MeshBuilder.CreateCylinder('Tin mug',{height:.114,diameter:.102,tessellation:12},scene);
      mug.parent=crew.root;mug.material=materials.get('ivory');mug.isPickable=false;
      const tea=B.MeshBuilder.CreateCylinder('Tea',{diameter:.09,height:.004,tessellation:12},scene);
      tea.parent=mug;tea.position.y=.057;tea.material=materials.get('timber');tea.isPickable=false;
      const home=homes[id],path=walkToWork(home,watch,x,z,end);
      return {crew,paper,mug,id,root,home,path,watch,name,title,alongX:i>1};
    }));
  newsprint.dispose();
  const smooth=u=>u*u*(3-2*u);
  // Filter the local crosswind and updraft with each hull's roll period.
  // Leave the flight deck level for landings and damp the last metres to port.
  const wind={},axes=new V();
  function rock(ship,t,dt,period,free=1){
    if(!ship.isEnabled()||!dt)return;
    const m=ship.computeWorldMatrix(true);
    m.getTranslationToRef(axes);
    world.air.sample(axes,t,wind);
    const cross=wind.x*m.m[8]+wind.z*m.m[10];
    const blend=1-Math.exp(-dt/period);
    const k=free/(1+period);
    const roll=k*(cross*.009+wind.turbulence*.116*Math.sin(t*1.8/period+axes.x*.026));
    const pitch=k*(wind.y*.024+wind.turbulence*.065*Math.sin(t*1.2/period+axes.z*.033));
    ship.rotation.x+=blend*(roll-ship.rotation.x);
    ship.rotation.z+=blend*(pitch-ship.rotation.z);
  }
  const machineTimes={rig:world.simTime,mine:world.simTime};
  function update(time,dt,camera){
    const t=time-life.origin;
    pier.update(t);
    patrol.update(t,camera,world.railAirspace);
    fleet.update(t,camera);
    atlantic.update(t,camera);
    sky.update(t,camera);
    pit?.update(t);
    ferry.update(t,camera);news.update(t);
    const space=world.railAirspace;
    for(const ship of [news.boat,ferry.boat])space?.route(ship,19,12,smooth(Math.max(0,Math.min(1,(ship.position.y-190)/85))));
    rock(fleet.colossus,time,dt,3.8);
    for(const ship of atlantic.escorts)rock(ship,time,dt,1.9);
    for(const ship of atlantic.vessels)rock(ship,time,dt,ship.liftDrive ? .59 : 1.55,
      smooth(Math.min(1,Math.max(0,(ship.position.y-4)/45))));
    rock(atlantic.tug,time,dt,.81,Math.min(1,Math.max(0,(atlantic.tug.position.y-2)/30)));
    well.show(life.water.volume);
    for(const v of life.vessels){
      const leg=tenderPosition(v,t),a=stops[leg.a],b=stops[leg.b];
      const u=leg.u,boat=v.boat;
      // Lift vertically beyond the quay, then cross the high traffic lane.
      if(!v.disabled)V.LerpToRef(a,b,smooth(Math.max(0,Math.min(1,(u-.18)/.64))),boat.position);
      if(!v.disabled)boat.position.y=u<.18?a.y+(v.ceiling-a.y)*smooth(u/.18):
        u>.82?b.y+(v.ceiling-b.y)*smooth((1-u)/.18):v.ceiling;
      // Turn only above the roofs. At either end the same rail gate
      // lines up with the after deck. A held tender stays alongside.
      const quay=homes[leg.a],dest=homes[leg.b];
      const yaw=Math.atan2(b.z-a.z,a.x-b.x);
      const turn=(from,to,f)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*smooth(Math.max(0,Math.min(1,f)));
      if(!v.disabled)boat.rotation.y=u<.5?turn(quay.yaw,yaw,(u-.1)/.18):turn(yaw,dest.yaw,(u-.72)/.18);
      if(!v.disabled)space?.route(boat,16,12,smooth(Math.max(0,Math.min(1,(Math.min(u,1-u)-.09)/.09))));
      const elapsed=leg.elapsed;
      dest.lines(false);quay.lines(!v.disabled&&(elapsed<7.5||!!v.waiting));
      dest.ramp.rotation.z=-Math.PI/2;
      quay.ramp.rotation.z=-Math.PI/2*(1-smooth(Math.max(0,Math.min(1,elapsed*2,(8-elapsed)*2))));
      const walking=!v.disabled&&elapsed>.5&&elapsed<7.5&&!v.waiting&&(!camera||V.DistanceSquared(camera,a)<110**2);
      v.relief.forEach((visitor,i)=>{
        if(visitor.root.isEnabled()!==walking)visitor.root.setEnabled(walking);
        if(!walking)return;
        if(visitor.root.parent!==quay.root)visitor.root.parent=quay.root;
        const travel=(elapsed-.5)*1.32,d=i?9.24-travel:travel;
        const lane=i?.36:-.36;
        visitor.root.position.set(Math.min(-6+lane,-12.63+d+lane),.06,3.04+lane-Math.max(0,d-6.63));
        visitor.root.rotation.y=(d<6.63?Math.PI/2:Math.PI)+(i?Math.PI:0);
        poseGroundCrew(visitor,time,1,false,{travel});
      });
      if(v.rotors&&u>0&&dt){
        const w=world.air.sample(boat.position,time);
        const cross=w.x*Math.sin(boat.rotation.y)+w.z*Math.cos(boat.rotation.y);
        for(const hub of v.rotors)hub.rotation.y+=dt*cross*.68;
      }
      if(!v.disabled)rock(boat,time,dt,.57,smooth(Math.min(1,Math.min(u,1-u)*7)));
      boat.liftDrive.power=!v.disabled&&u===0 ? 0 : .88;
      v.packages.forEach((box,k)=>{
        const enabled=k<(v.hold?.lots||0);
        if(box.isEnabled()!==enabled)box.setEnabled(enabled);
        if(enabled)box.material=materials.get(v.hold.kind==='food'?'ivory':v.id==='fuel'?'red':'blue');
      });
    }
    for(const [id,home] of Object.entries(homes)){
      const s=life.sites[id];
      home.update(s.breakTime?s.fed:s.food>=s.rations);
    }
    for(const person of people){
      const {crew,id,root,home,watch,path,alongX}=person;
      const site=life.sites[id];
      const {age,phase,active,inside,asleep,reading,moving,reverse,distance,atWork}=watchAt(path,watch,t);
      const near=!site.evacuated&&!inside&&(!camera||V.DistanceSquared(camera,root.getAbsolutePosition())<175**2);
      if(crew.root.isEnabled()!==near)crew.root.setEnabled(near);
      const window=home.windows[watch],lit=!asleep&&!active&&age<720-path.length/path.speed&&
        (!life.grid||life.grid.byId[id].lit.home>watch/4&&life.grid.local?.connected(id)!==false);
      if(window.isEnabled()!==lit)window.setEnabled(lit);
      person.inside=inside;person.asleep=asleep;
      const letter=site.letter;
      person.letter=atWork&&letter?.watch===watch&&t-letter.time<18?letter:null;
      const work=atWork&&life.working(id)&&!life.reason(id);
      const task={mine:'Проверяет ковши',rig:'Обходит насосную',dover:'Принимает груз',boulogne:'Проверяет силосы'};
      person.activity=!active?(asleep?'Спит после смены':inside?'Дома':reading?'Читает на галерее':
        moving?(reverse?'Возвращается домой':age>600?'Идёт на смену':'Вышел на галерею'):'Дышит воздухом'):
        site.breakTime?(site.fed?'Обеденный перерыв':site.food<site.rations?'Столовая закрыта':'Не хватило жетонов'):
        moving?(reverse?'Идёт в столовую':'Идёт на рабочее место'):
        work?task[id]:life.reason(id)||'Перерыв';
      if(site.evacuated)person.activity='В укрытии';
      else if(person.letter)person.activity='Читает письмо с запада';
      const pos=path.at(distance,reverse);
      // The relief passes the returning watch on the open side of the walk.
      const lane=!active&&age>600?Math.min(.62,Math.max(0,distance-path.canteen),path.length-distance):0;
      crew.root.position.set(pos.x+(alongX?0:lane),.02,pos.z+(alongX?lane:0));
      crew.root.rotation.y=site.breakTime&&active?(alongX?0:-Math.PI/2):pos.yaw;
      if(near){
        const holding=reading||work||!!person.letter;
        if(holding){
          person.paper.material=materials.get(person.letter?'ochre':'ivory');
          person.paper.rotation.x=person.letter?.58+.08*Math.sin(2*t):.52;
        }
        person.paper.setEnabled(holding);
        const lunch=active&&site.breakTime&&site.fed;
        person.mug.setEnabled(lunch);
        const pose={travel:reverse?-distance:distance};
        if(lunch){
          const sip=smooth(Math.max(0,Math.sin((phase-77)*1.12)));
          person.mug.position.set(.19-.14*sip,1.14+.39*sip,.35-.15*sip);
          person.mug.rotation.x=-sip*.48;
          pose.right=local(person.mug,.055,0,0);
          pose.lookDown=.17-.23*sip;
        }
        if(holding){
          person.paper.scaling.x=person.letter?.88:work?.72:1;
          const m=person.paper.computeWorldMatrix(true);
          pose.left=V.TransformCoordinates(new V(-.21,-.055,0),m);
          pose.right=V.TransformCoordinates(new V(.21,-.055,0),m);
          pose.lookDown=.42;
        }
        poseGroundCrew(crew,time,moving?1:0,work,pose);
      }
    }
    for(const [id,site] of [['rig',rig],['mine',dredger]]){
      if(life.working(id)&&!life.sites[id].reason)machineTimes[id]+=dt;
      site.update(machineTimes[id],time);
    }
  }
  function jog(id){
    if(!life.sites[id]?.stopped||!Object.hasOwn(machineTimes,id))return;
    // Maintenance inching is separate from the production shift.
    machineTimes[id]+=id==='rig'?Math.PI/12/1.46:.5/3.4;
    (id==='rig'?rig:dredger).update(machineTimes[id],world.simTime);
  }
  world.channel.traffic={life,pier,machineTimes,jog,people,homes,pit,patrol,fleet,atlantic,sky,stops,train,update,ferry,news};
  update(world.simTime,0,scene.activeCamera?.position);
}
