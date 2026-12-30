import {waterStations} from './waterStation.js';
import {boilerHouse} from './boilerHouse.js';
import {powerhouse} from './generation.js';
import {feeders} from './transmission.js';
import {kit,node,girder,consoleDesk,rail,iron,sand,sea,rust,red,ink,gold} from '../park/eastKit.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {designs} from '../power.js';

function steel(base,name,build){
  const n=node(base,name),g=kit(n,name);
  build(g);g.finish();return n;
}
function pedestal(root){
  const g=kit(root,'Сборная подстанция');
  g.rounded(0,-.52,0,49,1.04,18,iron);
  g.rounded(0,-1.47,0,47,1.02,16,red);
  g.rounded(0,-2.62,0,45,1.35,14,ink);
  for(const s of [-1,1]){
    rail(g,0,0,s*8.62,31);
    g.pipe([0,-3,s*3],[0,-52,s*.11],.132,ink);
    g.pipe([s*14,-2,0],[0,-52,0],.081,iron);
    for(let i=0;i<13;i++)g.box(2.42*(i-6),-1.6,s*8.06,1.54,.56,.27,gold);
    if(s===1)for(const x of [-14,0,14]){
      g.pipe([x,0,0],[x,.34,0],5.02,sea);
      g.hoop(x,.34,0,9.73,.19,gold,'y');
      for(let j=0;j<20;j++){
        const a=j*Math.PI*.1;g.box(x+4.57*Math.sin(a),.38,4.57*Math.cos(a),.16,.11,.25,sand,a);
      }
    }
  }
  g.box(0,1.6,6.11,7.12,3.2,3.9,ink);
  g.box(0,1.7,4.11,7,.2,.24,gold);
  g.box(0,3.32,6.11,7.61,.3,4.18,sea);
  const m=g.finish().material;
  installLiftPropellers(root,[-14,14].map(x=>({x,y:-3.29,offset:12.41,radius:5.21,anchorY:-1,anchorZ:6})),{blade:m,mount:m},{cowled:true});
  const cabin=node(root,'Релейная',0,3.52,6.22);
  const desk=kit(cabin,'Щит'),gauges=consoleDesk(desk,0,0,-.49,['ВЕТЕР','СЕТЬ','ЗАРЯД']);
  for(const s of [-1,1]){
    desk.box(2.49*s,.7,0,1.57,1.36,1.21,sea);
    for(let j=0;j<4;j++)desk.pipe([2.49*s,1.35,-.32+j*.21],[2.49*s,1.49,-.32+j*.21],.081,j%2?red:gold);
  }
  desk.finish();
  const roof=steel(cabin,'Крыша и оконные рамы',f=>{
    f.box(0,3.21,0,7.74,.34,4.35,rust);
    for(let j=-2;j<=2;j++)for(const s of [-1,1])f.box(j*1.78,1.52,s*1.93,.117,3.09,.116,sand);
    f.box(0,.52,-1.91,7.23,1,.14,sea);
  });
  return {cabin,roof,gauges};
}
function machine(base,type){
  const wind=type==='wind',mast=type==='mast',h=mast?24:wind?16:4;
  const root=node(base,designs[type].name,wind?-14:mast?0:14,.36,0);
  const foot=steel(root,'Основание',f=>{
    f.pipe([0,0,0],[0,1.2,0],3.89,ink);
    f.pipe([0,1.2,0],[0,1.36,0],4.03,gold);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;f.box(Math.sin(a)*3.91,.54,Math.cos(a)*3.91,.41,1.08,.22,iron,a);
    }
  });
  const body=steel(root,'Каркас',f=>{
    if(!mast&&!wind){
      for(const s of [-1,1])for(let i=-1;i<=1;i++){
        const x=i*2.08,z=s*1.28;
        f.pipe([x,1.36,z],[x,4.9,z],.966,sea);
        for(let j=0;j<6;j++)f.pipe([x,1.53+j*.61,z],[x,1.65+j*.61,z],1,gold);
        f.oval(x,4.9,z,1.83,.77,1.83,iron);
      }
      return;
    }
    girder(f,0,1.36,0,h-1.36,1.35);
    f.pipe([0,1.36,0],[0,h,0],.68,red);
    for(let j=2;j<h;j+=1.36)f.pipe([0,j,0],[0,j+.33,0],.977,gold);
    for(let j=3;j<h;j+=6)f.hoop(0,j,0,4,.28,sand,'y');
  });
  const head=steel(root,'Головка',f=>{
    if(wind){
      f.pipe([0,h,-2],[0,h,3],1.53,sea);
      f.oval(0,h,-2,3,3,4,iron);
      f.pipe([0,h,2.4],[0,h,2.83],1.62,gold);
    }else if(mast){
      for(let i=0;i<5;i++)f.hoop(0,h+.66*i,0,8-i*.81,.61,i%2?rust:gold,'y');
      f.pipe([0,h-.3,0],[0,h+6.5,0],.39,iron);
      f.oval(0,h+6.9,0,1.82,1.82,1.82,gold);
      for(let s=0;s<8;s++){
        const a=s*Math.PI/4;f.bar([0,h,0],[3.86*Math.cos(a),h,3.86*Math.sin(a)],.155,iron);
      }
    }else{
      for(const z of [-1.28,1.28]){
        f.pipe([-2.28,5.79,z],[2.28,5.79,z],.14,rust);
        for(const x of [-2.08,0,2.08])f.pipe([x,5.22,z],[x,5.78,z],.24,sand);
      }
    }
  });
  let rotor;
  if(wind){
    rotor=steel(head,'Крыльчатка',f=>{
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2,pt=(r,w)=>[r*Math.cos(a)-w*Math.sin(a),r*Math.sin(a)+w*Math.cos(a),.34*w];
        f.bar([0,0,0],pt(10,0),.21,iron);
        for(let i=0;i<6;i++)f.bar(pt(2.5+i*1.34,.73-i*.08),pt(3.83+i*1.34,.65-i*.08),.5,i===5?red:sand);
      }
      f.oval(0,0,0,2.45,2.45,2.92,gold);
    });
    rotor.position.set(0,h,3.7);
  }
  return (progress,t,w,rod)=>{
    for(const [i,n] of [foot,body,head].entries()){
      const u=Math.min(1,progress*3-i);
      n.setEnabled(u>0);
      if(u>0)n.position.y=(1-u)**2*27-(mast&&i===2?3.5*(1-rod):0);
    }
    if(rotor)rotor.rotation.z+=t*Math.min(2.74,w*.23);
  };
}
function arc(root){
  const B=BABYLON,scene=root.getScene(),k=kit(root,'Разряд');
  let seed=107;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
  let p=[0,31.12,0];
  for(let i=1;i<=42;i++){
    const q=[p[0]+rand()*11,31.12+i*4.3,p[2]+rand()*7];
    k.bar(p,q,.53,sand);
    if(i%4===0){
      let a=q;const sign=Math.sign(rand());
      for(let j=0;j<10;j++){
        const b=[a[0]+sign*3+rand()*6,a[1]+rand()*5-1.4,a[2]+rand()*7];
        k.bar(a,b,.12,iron);a=b;
      }
    }
    p=q;
  }
  const mesh=k.finish(),m=mesh.material=new B.StandardMaterial('Плазма',scene);
  mesh.useVertexColors=false;m.disableLighting=true;m.fogEnabled=false;
  m.emissiveColor.set(2.2,4.1,7.2);
  const halo=mesh.clone('Корона',root);
  halo.material=m.clone('Корона');halo.material.alpha=.12;halo.material.disableDepthWrite=true;
  halo.material.alphaMode=B.Engine.ALPHA_ADD;
  const positions=halo.getVerticesData('position'),normals=halo.getVerticesData('normal');
  halo.makeGeometryUnique();
  halo.setVerticesData('position',Array.from(positions,(x,i)=>x+normals[i]*.54));
  return {mesh,halo};
}
export function substations(world,grid,points,views,audio){
  const B=BABYLON,V=B.Vector3,scene=world.scene;
  const root=new B.TransformNode('Энергосеть',scene),rows={};
  for(const n of grid.nodes){
    const base=node(root,n.name);
    base.position.copyFrom(points[n.id]).addInPlaceFromFloats(0,52,0);
    n.location=base.position;
    n.trip=Math.ceil(V.Distance(points.yard,points[n.id])/82);
    const building=pedestal(base),modules={};
    const lamp=steel(base,'Под напряжением',f=>{
      for(const s of [-1,1])for(let j=0;j<9;j++)f.box((j-4)*3.27,-.46,s*9.06,2.96,.29,.12,sand);
    });
    const lit=lamp.getChildMeshes()[0];
    lit.material=new B.StandardMaterial('Индикатор сети',scene);
    rows[n.id]={base,building,modules,lit,plant:powerhouse(base,n)};
  }
  const bolt=arc(root),owned=[bolt.mesh.material,bolt.halo.material];
  for(const n of grid.nodes){
    const row=rows[n.id];row.boiler=boilerHouse(row.base,n,points.rig,owned);
  }
  const flight=node(root,'Служба монтажа');
  function transporter(n){
    const craft=node(flight,'Монтажный буксир'),f=kit(craft,'Силовая рама');
    f.rounded(0,0,0,15,2.11,4.1,sea);f.rounded(3,1.46,0,6,.86,3.52,sand);
    f.rounded(3,2.07,0,5.51,.72,3.13,ink);
    for(const x of [-4,4])f.bar([x,-1,0],[x*.53,-6,0],.092,gold);
    const m=f.finish().material;
    installLiftPropellers(craft,[-4,4].map(x=>({x,y:0,offset:5,radius:3.58,anchorY:.42,anchorZ:1})),{blade:m,mount:m});
    const sling=steel(craft,'Полиспаст',g=>{
      for(const s of [-1,1])g.pipe([2.12*s,-1,0],[2.12*s,-2,0],.066,gold);
    });
    const crate=steel(craft,'Заводская упаковка',g=>{
      g.box(0,-7.22,0,6.14,2.51,3.45,rust);
      for(const x of [-2.28,0,2.28])g.box(x,-7.22,0,.25,2.62,3.52,gold);
    });
    return {craft,crate,sling};
  }
  const hydro=waterStations(grid,rows,views);
  const wires=feeders(root,rows,grid,views);
  let chart,span=0;
  function pickLine(i){span=i;wires.look(i)}
  const keys=['waterworks','waterCut','waterIntake','waterDesk','heat','heatCut','stoker','heatMain','generation','generatorDesk','generatorCut','pylon','span','cradle','power','currents','controlRoom','plantCut','worksFlight'];
  function pointTo(id){
    const {base,building,transport,plant,pylon}=rows[id];
    pickLine(grid.byId[id].links[0].i);
    hydro.pointTo(id);
    const room=rows[id].boiler.room;
    views.heat=[room,[0,6,0],[-21,12,29]];
    views.heatCut=[room,[0,2.52,0],[4.92,5.63,10.34]];
    views.stoker=[rows[id].boiler.post,[0,.82,-.38],[.13,1.63,1.47]];
    views.heatMain=[base,[-11,1.14,-24.14],[-4.8,6.18,-16.97]];
    views.generation=[plant.hall,[0,15,0],[-53,25,78]];
    views.generatorDesk=[plant.rack,[0,.87,-.08],[.06,1.69,1.56]];
    views.generatorCut=[plant.hall,[0,1.54,0],[-3.4,4.47,10.12]];
    views.pylon=[pylon,[0,64,0],[69,89,116]];
    views.currents=[base,[15,114,-23],[111,146,224]];
    views.power=[base,[0,12,0],[39,27,62]];
    views.controlRoom=[building.cabin,[0,1.61,-6],[0,1.7,1.31]];
    views.plantCut=[building.cabin,[0,1.23,-.33],[4,4.32,5.31]];
    views.worksFlight=[transport?.craft||base,[0,-2,0],[13,7,21]];
  }
  pointTo('yard');
  let flash=-1,shownAt=-99,previous=null;
  return {wires,keys,pointTo,rows,root,pickLine,get span(){return span},update(dt,t,selected,current){
    for(const n of grid.nodes){
      const row=rows[n.id],{base,building,modules,lit}=row,job=n.job;
      const focus=current===n.id&&keys.includes(selected);
      building.roof.setEnabled(!(focus&&['plantCut','controlRoom'].includes(selected)));
      const near=focus||V.DistanceSquared(scene.activeCamera.position,base.position)<1100**2;
      if(base.isEnabled(false)!==near)base.setEnabled(near);
      if(near){
        hydro.update(row,n.water,dt,t,focus?selected:'');
        row.plant.update(dt,grid,focus?selected:'');
        row.boiler.update(dt,t,focus?selected:'');
        lit.material.emissiveColor.set(...(n.online?[.24,1.45,1.2]:[1,.07,.02]));
        building.gauges(n.wind/35,n.online?.83:0,n.induction/105);
      }
      const lifted=n.armed||n.store>0||n.lock>0;
      row.rod=Math.min(1,Math.max(0,(row.rod||0)+(lifted?1:-1)*dt*.64));
      if(focus){
        const lift=row.rod;
        views.power[1][1]=12+lift*9;
        views.power[2][2]=62+lift*19;
      }
      for(const type of Object.keys(designs)){
        const active=job?.type===type;
        if(!active&&!n.plant[type]&&!modules[type])continue;
        if(!modules[type]&&near)modules[type]=machine(base,type);
        const progress=active?(job.remove?1-job.age/designs[type].time:(job.age-job.transit)/designs[type].time):Number(!!n.plant[type]);
        if(near)modules[type]?.(progress,dt,n.output?n.wind:0,row.rod);
      }
      if(job){
        if(!row.transport)row.transport=transporter(n);
        const {craft,crate,sling}=row.transport;
        craft.setEnabled(true);
        const age=job.age+(job.paused||job.wait?0:t-grid.life.now);
        const u=Math.max(0,Math.min(1,(job.remove?job.transit+designs[job.type].time-age:age)/Math.max(1,job.transit)));
        V.LerpToRef(rows.yard.base.position,base.position,u,craft.position);
        craft.position.y+=43+Math.sin(Math.PI*u)*87;
        craft.position.x+=job.type==='wind'?-14:job.type==='bank'?14:0;
        crate.setEnabled(u<1);
        const ratio=(job.remove?1-age/designs[job.type].time:(age-job.transit)/designs[job.type].time);
        const part=Math.max(0,Math.min(2,Math.floor(ratio*3)));
        const tip=part===0?1.38:part===1?({wind:16,mast:24,bank:5})[job.type]:({wind:18,mast:27,bank:6})[job.type];
        const reach=43-tip-27*(1-(ratio*3-part))**2;
        sling.setEnabled(u>=1);sling.scaling.y=Math.max(1,reach-5);sling.position.y=sling.scaling.y-5;
        if(!job.transit){crate.setEnabled(false);sling.setEnabled(true)}
        if(focus)views.worksFlight[0]=craft;
      }else if(row.transport){
        row.transport.craft.setEnabled(false);
        if(focus)views.worksFlight[0]=base;
      }
      if(n.lastStrike>flash){
        flash=n.lastStrike;shownAt=t;previous=base;bolt.mesh.position.copyFrom(base.position);
        bolt.halo.position.copyFrom(base.position);
        if(near)audio?.playDistantThunder?.();
      }
    }
    wires.update(t,selected,span);
    if((selected==='currents'||t-shownAt<5.2&&previous)&&!chart)chart=currentMap(root,wires.lines);
    chart?.update(t,selected==='currents'||t-shownAt<5.2);
    const age=t-shownAt;
    for(const b of [bolt.mesh,bolt.halo]){
      b.setEnabled(!!previous&&age<2.4);
      if(previous&&age<2.4)b.visibility=Math.max(.08,1-age*.41);
    }
  },dispose(){
    for(const m of Object.values(rows)){
      m.lit.material.dispose();
      for(const mesh of [...m.building.cabin.getChildMeshes(),...m.plant.rack.getChildMeshes(),...m.boiler.post.getChildMeshes(),...(hydro.post.parent===m.hydro?hydro.post.getChildMeshes():[])]){
        if(mesh.parent?.metadata?.independentVisibility||mesh.parent?.parent?.metadata?.independentVisibility)mesh.material.dispose(false,true);
      }
    }
    chart?.dispose();owned.forEach(m=>m.dispose());root.dispose();
  }};
}

// The dispatch overlay follows the same sagged conductors as the cradles.
function currentMap(parent,lines){
  const B=BABYLON,scene=parent.getScene();
  const layer=node(parent,'Нагрузка межостровных линий'),material=new B.StandardMaterial('Поток',scene);
  material.emissiveColor.set(.3,1,.84);material.disableLighting=true;
  const paths=lines.map(({l,position})=>{
    const tube=B.MeshBuilder.CreateLines('Линия '+(l.i+1),{points:Array.from({length:61},(_,i)=>position(i/60))},scene);
    tube.parent=layer;tube.isPickable=false;
    const beads=Array.from({length:6},()=>{
      const ball=B.MeshBuilder.CreateSphere('Ток',{diameter:2.11,segments:3},scene);
      ball.material=material;ball.parent=layer;ball.isPickable=false;return ball;
    });
    return {tube,position,l,beads};
  });
  return {update(time,on){
    layer.setEnabled(on);if(!on)return;
    for(const {tube,l,beads,position} of paths){
      tube.setEnabled(!l.broken);
      tube.color.set(...(l.broken?[1,.19,.04]:l.open?[.36,.41,.42]:l.flow?[.29,1,.83]:[.42,.62,.72]));
      for(const [i,m] of beads.entries()){
        m.setEnabled(!!l.flow&&!l.broken&&!l.open);
        if(m.isEnabled(false)){
          const u=(i/6+time*.13)%1;
          m.position.copyFrom(position(l.flow<0?1-u:u));
          m.scaling.setAll(.28+Math.abs(l.flow)*.067);
        }
      }
    }
  },dispose(){material.dispose();for(const {tube} of paths)tube.dispose()}};
}
