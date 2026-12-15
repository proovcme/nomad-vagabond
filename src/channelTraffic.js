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

export function startChannelLife(world){
  const B=BABYLON,V=B.Vector3,scene=world.scene,line=world.airLine;
  if(!line||!world.channel?.industry||line.ledger.life)return;
  const life=line.ledger.life=new ChannelLife(line.ledger,world.simTime);
  const {rig,dredger}=world.channel.industry;
  const local=(root,x,y,z)=>V.TransformCoordinates(new V(x,y,z),root.computeWorldMatrix(true));
  const [west,east]=line.quays.map(q=>q.root);
  const stops={
    dover:local(west,-77,4,36),boulogne:local(east,-77,4,-36),
    mine:local(dredger.group,-4,2,34),rig:local(rig.group,0,3,33),
  };
  // The harbourmaster evaluates the weather at the actual departure quay.
  life.closed=(id,t)=>world.air?.sample(stops[id],life.origin+t).rain>.55;
  const well=world.channel.tower.well;
  const intake=local(well.root,0,10,0);
  life.cloudAtWell=t=>world.air.sample(intake,life.origin+t).cloud;
  life.water.collecting=life.cloudAtWell(0)>.4;
  const train=world.channel.railways.find(r=>r.name==='picardyRail');
  if(train)life.press=new ChannelPress(life,train);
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
      return {crew,paper,mug,id,root,x,y,z,end,watch,name,title,alongX:i>1};
    }));
  newsprint.dispose();
  const smooth=u=>u*u*(3-2*u);
  const machineTimes={rig:world.simTime,mine:world.simTime};
  function update(time,dt,camera){
    const t=time-life.origin;
    well.show(life.water.volume);
    for(const v of life.vessels){
      const leg=tenderPosition(v,t),a=stops[leg.a],b=stops[leg.b];
      const u=leg.u,boat=v.boat;
      // Lift vertically beyond the quay, then cross the high traffic lane.
      V.LerpToRef(a,b,smooth(Math.max(0,Math.min(1,(u-.18)/.64))),boat.position);
      boat.position.y=u<.18?a.y+(v.ceiling-a.y)*smooth(u/.18):
        u>.82?b.y+(v.ceiling-b.y)*smooth((1-u)/.18):v.ceiling;
      const start=stops[v.from],finish=stops[v.to];
      const yaw=Math.atan2(finish.z-start.z,start.x-finish.x);
      boat.rotation.y=yaw+(leg.outward?0:Math.PI)+Math.PI*(smooth(Math.min(1,leg.elapsed/8))-1);
      if(v.rotors&&u>0&&dt){
        const w=world.air.sample(boat.position,time);
        const cross=w.x*Math.sin(boat.rotation.y)+w.z*Math.cos(boat.rotation.y);
        for(const hub of v.rotors)hub.rotation.y+=dt*cross*.68;
      }
      boat.liftDrive.power=u===0 ? .34 : .88;
      v.packages.forEach((box,k)=>{
        const enabled=k<(v.hold?.lots||0);
        if(box.isEnabled()!==enabled)box.setEnabled(enabled);
        if(enabled)box.material=materials.get(v.hold.kind==='food'?'ivory':v.id==='fuel'?'red':'blue');
      });
    }
    for(const person of people){
      const {crew,id,root,x,y,z,end,alongX,watch}=person;
      const near=!camera||V.DistanceSquared(camera,root.getAbsolutePosition())<360**2;
      if(crew.root.isEnabled()!==near)crew.root.setEnabled(near);
      const shift=(t+720-180*watch)%720;
      const site=life.sites[id];
      const length=Math.abs(end-(alongX?x:z));
      const phase=shift%90,active=shift<180;
      // Each relief has its own resting place. A separate passing lane keeps
      // the worker on duty clear of the readers and the crane uprights.
      const offset=watch*length*.18;
      const commute=Math.min(31,(length-offset)/1.18);
      const u=active?Math.max(0,Math.min(1,phase/commute,(77-phase)/commute)):0;
      const idle=phase-watch*4;
      const stroll=Math.max(0,Math.min(1,idle/6,(36-idle)/6));
      const distance=active?offset+u*(length-offset):offset+stroll*length*.105;
      const walking=active?u>0&&u<1:stroll>0&&stroll<1;
      const onSite=active&&u===1;
      const work=onSite&&life.working(id)&&!life.reason(id);
      const reading=!active&&!walking&&idle>=36;
      const task={mine:'Проверяет ковши',rig:'Обходит насосную',dover:'Принимает груз',boulogne:'Проверяет силосы'};
      person.activity=!active?(reading?'Читает газету':walking?'На прогулке':'Смотрит на рейд'):
        site.breakTime?(site.fed?'Обеденный перерыв':site.food<site.rations?'Столовая закрыта':'Не хватило жетонов'):
        walking?(phase>45?'Возвращается на перерыв':'Идёт на рабочее место'):
        work?task[id]:life.reason(id)||'Перерыв';
      const lane=active ? .9*Math.min(1,u*10,(1-u)*10):0;
      crew.root.position.set(x+(alongX?distance:lane),y,z+(alongX?lane:distance));
      const forward=alongX?Math.PI/2:0;
      const lookout=alongX?Math.PI:-Math.PI/2;
      crew.root.rotation.y=walking?forward+((active?phase>45:idle>24)?Math.PI:0):
        onSite?forward:lookout+(reading?-.5:.3);
      if(near){
        const holding=reading||work;
        person.paper.setEnabled(holding);
        const lunch=active&&site.breakTime&&site.fed;
        person.mug.setEnabled(lunch);
        const pose={travel:distance};
        if(lunch){
          const sip=smooth(Math.max(0,Math.sin((phase-77)*1.12)));
          person.mug.position.set(.19-.14*sip,1.14+.39*sip,.35-.15*sip);
          person.mug.rotation.x=-sip*.48;
          pose.right=local(person.mug,.055,0,0);
          pose.lookDown=.17-.23*sip;
        }
        if(holding){
          person.paper.scaling.x=work ? .72 : 1;
          const m=person.paper.computeWorldMatrix(true);
          pose.left=V.TransformCoordinates(new V(-.21,-.055,0),m);
          pose.right=V.TransformCoordinates(new V(.21,-.055,0),m);
          pose.lookDown=.42;
        }
        poseGroundCrew(crew,time,walking?1:0,work,pose);
      }
    }
    for(const [id,site] of [['rig',rig],['mine',dredger]]){
      if(life.working(id)&&!life.sites[id].reason)machineTimes[id]+=dt;
      site.update(machineTimes[id]);
    }
  }
  world.channel.traffic={life,people,stops,train,update};
  update(world.simTime,0,scene.activeCamera?.position);
}
