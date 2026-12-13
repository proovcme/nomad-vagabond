import {buildPlant} from './cruiserPlant.js';
import {loadFlight} from '../props/fleetFittings.js';
import {shipCat} from './shipCat.js';
import {tanks,bank,watch} from './shipService.js';
import {buildReciprocating,beltDrive} from './fleetMachinery.js';
import {fittings,plaque} from '../props/shipInteriors.js';

// Exhibit layouts in the local coordinates of each game hull. All furniture
// and machinery is modelled in depth behind the longitudinal plane.
const layouts={
  carrier:[
    [-95,89,12.12,18.05,'hangar'],[-88,-45,3.8,11.86,'crew'],[-45,17,3.8,11.86,'shop'],[17,83,3.8,11.86,'crew'],
    [-79,-38,-9.6,3.8,'tank'],[-38,-9,-11.72,3.8,'boiler'],[-9,20,-11.72,3.8,'motor'],[20,47,-10.65,3.8,'boiler'],[47,74,-10.65,3.8,'motor']],
  colossus:[
    [-107,-45,-.08,7.88,'crew'],[-45,-2,-.08,7.88,'shop'],[-2,44,-.08,7.88,'crew'],[44,85,-.08,5.9,'stores'],
    [-93,-56,-11.53,-.08,'tank'],[-56,-22,-13.7,-.08,'stores'],[-22,2,-13.7,-.08,'boiler'],[2,26,-13.7,-.08,'motor'],[26,46,-11.72,-.08,'boiler'],[46,66,-11.72,-.08,'motor'],[66,83,-8.7,-.08,'bank']],
  destroyer:[[-49,-15,-.88,5.42,'crew'],[-42,-29,-4.58,-.88,'tank'],[-29,-15,-4.58,-.88,'bank'],[-15,0,-4.96,2.96,'boiler'],[0,15,-4.96,2.96,'motor'],[15,32,-4.82,2.96,'dynamo'],[32,45,-3.96,2.96,'crew']],
  torpedo_boat:[[-26,-10,-1.92,2.64,'crew'],[-10,3,-2.91,2.34,'boiler'],[3,16,-2.91,2.34,'motor'],[16,22,-2.21,2.34,'tank'],[22,27,-2.21,2.34,'bank']],
  coaster:[[-18,-9,-2.5,1.52,'crew'],[-9,9,-3.73,1.52,'hold'],[9,17,-3.54,1.52,'motor'],[17,21,-1.82,2.46,'tank']],
  tug:[[-7,-3.2,-1.45,1.54,'crew'],[-6.43,-3.21,-2.89,-1.45,'tank'],[-3.2,3.2,-2.74,1.54,'motor'],[3.2,7,-1.85,1.54,'winch']],
  grain_tender:[[-4.7,-1.32,-.99,.99,'tank'],[-1.32,2.31,-1.1,.99,'motor'],[2.31,5.4,-.79,.99,'hold']]
};
const names={bank:'Батареи',winch:'Лебёдка',dynamo:'Динамо',hangar:'Ангар',crew:'Кубрики',shop:'Мастерская',tank:'Цистерны',motor:'Машины',boiler:'Котельная',stores:'Запасы',hold:'Трюм'};
const ink='#152e3f',teal='#285467',steel='#5b8392',cream='#ffe8b7',gold='#eaa13e',wood='#b6633c',red='#b83b25';

export function sectionFor(key,parent){
  const scene=parent.getScene(),root=new BABYLON.TransformNode('Longitudinal section '+key,scene);
  root.parent=parent;
  const k=fittings(scene,root,'Exposed rooms '+key),{box,bar,pipe,hoop}=k;
  const motions=[],plants=[],entries=[];
  const state={power:true,speed:1,flows:false};
  const rooms=layouts[key];
  const drive=parent.shafts;
  let tank,cat,clock=0,deckMesh;
  const crew=[];
  const {stations,bowRake}=parent.sectionLines;
  // Follow the same stem rake, rising keel and deck breaks as the exterior.
  const B=BABYLON,V=B.Vector3;
  const crown=stations.map(({x,yTop})=>new V(x,yTop,-2.61));
  const keel=stations.map(({x,yKeel},i)=>new V(x+(i?0:bowRake),yKeel,-2.61));
  const path=(rows,color)=>{
    const skin=B.MeshBuilder.CreateRibbon('Section lining',{pathArray:rows,sideOrientation:B.Mesh.DOUBLESIDE},scene);
    skin.parent=root;
    const paint=new B.StandardMaterial('Section paint',scene);
    paint.diffuseColor=B.Color3.FromHexString(color).toLinearSpace();
    paint.specularColor.setAll(.02);
    skin.material=paint;
  };
  path([crown,keel],teal);
  for(const edge of [crown,keel]){
    const face=edge.map(p=>new V(p.x,p.y,-.014));
    path([edge,face],key==='tug'?wood:ink);
    for(let i=1;i<face.length;i++)pipe(face[i-1].asArray(),face[i].asArray(),key==='grain_tender'?.034:.11,edge===keel?red:cream);
  }
  for(const x of [0,crown.length-1]){
    path([[crown[x],keel[x]],[crown[x],keel[x]].map(p=>new V(p.x,p.y,-.017))],ink);
  }
  const ends=key==='carrier'?[-103,98]:[stations[0].x+1,stations.at(-1).x-1];
  if(key==='carrier'){
    box(-2.5,15.08,-9.6,200,6.11,.26,teal);
    deckMesh=parent.getChildMeshes().find(m=>m.material?.name==='carrierFlightDeckPaint');
    for(const [a,b] of [[-104,-53.65],[-42.35,98.25]]){
      box((a+b)/2,18.32,-4.78,b-a,.46,9.49,cream);
      box((a+b)/2,18.37,-.13,b-a,.24,.21,ink);
    }

  }
  // Alternate web frames in the tapered spaces outside the living decks.
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    for(let x=Math.max(ends[0],a.x+(i===1?bowRake:0))+.5;x<Math.min(ends[1],b.x);x+=2.32){
      const t=(x-a.x)/(b.x-a.x);
      const lo=a.yKeel*(1-t)+b.yKeel*t+.15,hi=a.yTop*(1-t)+b.yTop*t-.15;
      if(hi>lo)box(x,(hi+lo)/2,-2.48,.112,hi-lo,.149,steel);
    }
  }
  // The cut passes through the hull and the hangar, below the bridge.
  // Never apply a scene-wide plane to open-backed deck structures.
  const saved=new Map(),cut=new B.Plane(0,0,1,0);
  function reveal(){
    if(deckMesh)deckMesh.setEnabled(false);
    for(const {axle,side} of drive.shafts){
      axle.parent.setEnabled(side<0);
      if(side<0)axle.parent.position.z=.036;
    }
    for(const m of parent.getChildMeshes()){
      if(m.isDescendantOf(root)||!m.material||/Power shaft|Screw blade|Cast bronze|Bearing pedestals/.test(m.name))continue;
      m.computeWorldMatrix(true);
      const box=m.getBoundingInfo().boundingBox;
      const low=box.minimumWorld.y;
      const trim=/sheer and scuttles|HangarSide|ArmorStrake/.test(m.name);
      const limit={carrier:18.51,colossus:7.95,destroyer:3.26,torpedo_boat:2.59,coaster:1.55,tug:1.53,grain_tender:1.05};
      const below=low<parent.position.y+parent.scaling.y*limit[key]||/fender|cradle|carrierFlightDeck/i.test(m.name);
      if((key==='carrier'&&/Superstructure/.test(m.name))||(['carrier','colossus','destroyer','torpedo_boat'].includes(key)&&/deck fittings/.test(m.name)))continue;
      if(!below&&/deck fittings/.test(m.name)&&['tug','grain_tender'].includes(key)){
        m.material.clipPlane=cut;
        saved.set(m.material,[null,m.material.backFaceCulling]);
      }
      if(!m.material.subMaterials&&!trim&&!below)continue;
      for(const paint of m.material.subMaterials||[m.material]){
        if(!paint||saved.has(paint))continue;
        saved.set(paint,[paint.clipPlane,paint.backFaceCulling]);
        paint.clipPlane=cut;paint.backFaceCulling=false;
      }
    }
  }
  function restore(){
    for(const [paint,[plane,back]] of saved){paint.clipPlane=plane;paint.backFaceCulling=back}
    saved.clear();
    if(deckMesh)deckMesh.setEnabled(true);
    for(const {axle,side} of drive.shafts){
      axle.parent.setEnabled(true);axle.parent.position.z=side*drive.offset;
    }
  }
  // Double bottom, inspection covers and stringers follow the rising keel.
  const pitch=Math.min(3.21,(ends[1]-ends[0])/27);
  for(let i=1;i<keel.length;i++){
    const a=keel[i-1],b=keel[i];
    const pos=(t,h,z)=>[a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+h,z];
    bar(pos(0,pitch*.23,-.242*pitch),pos(1,pitch*.23,-.242*pitch),.183*pitch,steel);
    bar(pos(0,pitch*.42,-.11*pitch),pos(1,pitch*.42,-.11*pitch),.036*pitch,gold);
    const n=Math.ceil((b.x-a.x)/pitch);
    for(let j=0;j<n;j++){
      const v=pos((j+.5)/n,.21*pitch,-.047*pitch);
      box(...v,.61*(b.x-a.x)/n,.18*pitch,.061*pitch,ink);
    }
  }
  for(const [a,b,y,roof,type] of rooms){
    const x=(a+b)/2,w=b-a,h=roof-y,u=Math.min(1,h/4),z=-u;
    const floor=y+.18*u;
    const machinery=type==='motor'||type==='boiler';
    entries.push({name:names[type],type,x,y:y+h/2,w,h});
    if(type!=='hangar')box(x,y+h/2,-2.32*u,w-.08*u,h-.1*u,.125*u,ink);
    box(x,y+.087*u,-1.21*u,w-.04*u,.174*u,2.36*u,steel);
    if(type!=='hangar')box(x,roof-.085*u,-1.27*u,w-.07*u,.159*u,2.33*u,cream);
    box(a+.105*u,y+h/2,-1.28*u,.19*u,h-.072*u,2.46*u,gold);
    if(type!=='hangar')for(let i=a+1.7*u;i<b-.15*u;i+=1.72*u){
      box(i,y+h/2,-2.07*u,.098*u,h-.37*u,.27*u,teal);
      bar([i,roof-1.11*u,-2.01*u],[i,roof-.19*u,-.82*u],.06*u,steel);
    }
    pipe([a+.24*u,roof-.45*u,-1.49*u],[b-.11*u,roof-.45*u,-1.49*u],.074*u,gold);
    if((type==='crew'&&w>7)||type==='hangar'){
      const left=type==='hangar'?-20:a+.9;
      const right=type==='hangar'?-3:Math.min(b-.88,left+8);
      crew.push(watch(root,left,right,floor,-.046,type==='hangar'?'marshal':'mechanic',w%7));
    }
    if(type==='crew'||type==='shop'){
      // Group cabins around a companionway instead of repeating an unbroken row.
      const shaft=w<6?b-.54*u:a+w*.54;
      for(const side of [-1,1])bar([shaft+side*.37*u,floor,-.24*u],[shaft+side*.37*u,roof-.19*u,-.24*u],.047*u,gold);
      for(let j=floor+.17*u;j<roof-.19*u;j+=.32*u)box(shaft,j,-.24*u,.81*u,.073*u,.14*u,steel);
      const rows=Math.max(1,Math.floor(h/2.56)),dy=h/rows;
      for(let j=0;j<rows;j++){
        const level=floor+j*dy;
        if(j)box(x,level-.079,z,w-.19,.138,1.92,steel);
        for(let l=a+.58;l<b-2.27;l+=2.98){
          if(w>=6&&Math.abs(l+1-shaft)<1.43)continue;
          box(l+.03,level+dy*.43,-1.11,.1,dy*.83,1.79,steel);
          box(l+1.29,level+dy*.856,-1.08,.81,.065,.37,cream);
          if((Math.floor((l-a)/3)+j)%4===1){
            k.rounded(l+1.32,level+.76,-1.03,1.71,.12,.87,wood);
            pipe([l+1.32,level,-1],[l+1.32,level+.74,-1],.09,steel);
            for(const s of [-1,1]){
              box(l+1.32+s*.88,level+.46,-1,.49,.136,.66,cream);
              box(l+1.32+s*.88,level+.22,-1,.25,.44,.49,teal);
            }
            hoop(l+1.22,level+1.47,-1.89,.62,.107,gold,'z');
            continue;
          }
          for(let m=0;m<(dy<2.1?1:2);m++){
            const Y=level+.45+m*.84;
            box(l+1,Y,z,2.08,.126,.94,wood);
            if(type==='crew'){
              box(l+1,Y+.17,z,2,.19,.88,cream);
              box(l+.25,Y+.32,z,.43,.134,.72,gold);
              box(l+1.4,Y+.295,z,1.16,.093,.87,steel);
            }else{
              for(let n=0;n<3;n++)box(l+.37+n*.61,Y+.323,z,.55,.49,.82,n===1?teal:red);
            }
          }
          for(const d of [0,2])pipe([l+d,level,-.48],[l+d,level+1.75,-.48],.042,steel);
        }
      }
    }else if(type==='hangar'){
      const bays=[];
      for(let i=0;i<12;i++){
        const frame=new B.TransformNode('Hangar bay '+i,scene);
        frame.parent=root;frame.position.set(-90+i*14,floor,-4.38);
        frame.rotation.y=-Math.PI*.5;frame.scaling.setAll(.81);
        bays.push({root:frame});
        if(i===3)continue;
        const p=frame.position.x;
        bar([p-5,roof-.25,-.28],[p,roof-1.11,-.28],.09,steel);
        bar([p+5,roof-.25,-.28],[p,roof-1.11,-.28],.09,steel);
        box(p,roof-.24,-.58,3.68,.21,.53,cream);
      }
      loadFlight(root,bays);
      const lift=bays[3].root;
      const stage=new B.TransformNode('Hangar lift',scene);
      stage.parent=root;stage.position.x=-48;
      const platform=fittings(scene,stage,'Lift platform');
      platform.box(0,-.22,-2.71,11.21,.43,5.46,teal);
      platform.box(0,-.043,.04,11.24,.088,.15,gold);
      for(let j=-5;j<=5;j++)platform.box(j,-.245,.053,.082,.29,.097,cream);
      platform.finish();
      for(const sign of [-1,1])bar([-48+sign*5.61,floor,-.39],[-48+sign*5.61,18.56,-.39],.098,steel);
      motions.push(t=>{
        const progress=Math.min(1,Math.max(0,.5-.71*Math.cos(t*.69)));
        stage.position.y=lift.position.y=floor+(18.55-floor)*progress;
      });
      entries.push({name:'Авиалифт',type:'elevator',x:-48,y:16.5,w:23,h:12});
      const taxi=bays[6].root,start=taxi.position.x;
      motions.push(t=>{taxi.position.x=start+3.26*Math.sin(.63*t)});
    }else if(machinery){
      if(type==='boiler'){
        const unit=new B.TransformNode('Steam plant',scene);
        unit.parent=root;
        const sy=(h-.36*u)/8.53;
        unit.scaling.set((2*w-.54)/27,sy,.387);
        unit.position.set(a+.27,floor+sy*8.46,-2.42);
        const plant=buildPlant(scene,unit,0,{standalone:true});
        plant.cycle.demand=true;plant.cycle.advance(10);
        plant.tracers.setEnabled(false);plants.push(plant);
      }else if(!rooms.some(r=>r[4]==='boiler')){
        buildReciprocating(root,k,{x,y:floor,w,h:h-.41*u,u,key},motions);
      }
    }else if(type==='tank'){
      tank=tanks(root,x,floor,w-.21*u,h-.29*u,u);
      continue;
    }else if(type==='bank'){
      bank(root,k,x,floor,w-.26*u,h-.42*u,u,motions);
    }else if(type==='winch'||type==='dynamo'){
      beltDrive(root,k,{x,y:floor,w,h:h-.43*u,u,winch:type==='winch'},motions);
    }else{
      if(type==='hold'){
        const trolley=new B.TransformNode('Travelling hoist',scene);
        trolley.parent=root;
        const hoist=fittings(scene,trolley,'Travelling block and sling');
        box(x,roof-.32*u,-.74*u,w-.39*u,.156*u,.25*u,steel);
        hoist.box(0,0,0,.91*u,.31*u,.57*u,gold);
        hoist.hoop(0,-.344*u,0,.39*u,.071*u,red,'z');
        for(const side of [-1,1])hoist.bar([0,-.44*u,0],[side*.54*u,-.94*u,0],.028*u,cream);
        hoist.box(0,-1.16*u,0,1.22*u,.54*u,.72*u,wood);
        hoist.finish();
        motions.push(t=>trolley.position.set(x+w*.33*Math.sin(.51*t),roof-.42*u,-.75*u));
      }
      const size=Math.min(type==='hold'?1.25:1.72,.286*h);
      for(let i=0;i<Math.floor((w-.4*u)/size);i++)for(let j=0;j<(i%4?1:0)+(type==='hold'?1:Math.max(1,Math.floor(h*.72/size)));j++){
        const X=a+.25*u+(i+.5)*size,Y=floor+(.5+j)*size*.81;
        box(X,Y,z,.964*size,.79*size,1.53*u,(i+j)%3?wood:gold);
        for(const s of [-1,1])bar([X-size*.412,Y+s*size*.34,-.16*u],[X+size*.412,Y-s*size*.34,-.16*u],.031*u,cream);
      }
    }
    if(machinery&&rooms.some(r=>r[4]==='boiler'))continue;
    const label=names[type].toUpperCase(),lh=Math.min(w*.136,h*.138,1.26);
    plaque(scene,root,key+' '+type,label,[x,roof-.19*u-lh*.5,-.05*u],0,Math.min(w*.93,lh*5.15),lh);
  }
  if(key==='tug'||key==='grain_tender'){
    const tug=key==='tug',height=tug?1.64:1.13;
    crew.push(watch(root,tug?3.14:.58,tug?7.04:2.73,height,tug?1.41:1.22,'porter',1));
    entries.push({name:'Вахта',type:'duty',x:tug?5:1.71,y:height+.93,w:7,h:3.2,
      note:tug?'Матрос обходит корму между лебёдкой и буксирной дугой.':'На корме матрос проверяет крепление груза перед отходом от пристани.'});
  }
  const deck=rooms.find(r=>r[4]==='crew')||rooms.find(r=>r[4]==='hold');
  const cx=deck[0]+(deck[1]-deck[0])*.68;
  const cy=deck[2]+.18*Math.min(1,(deck[3]-deck[2])/4)+.034;
  box(cx,cy-.044,.12,1.11,.073,.68,wood);
  for(const s of [-1,1])bar([cx+s*.39,cy-.29,-.15],[cx+s*.39,cy-.091,.34],.035,steel);
  cat=shipCat(root,key,cx,cy,.25);
  entries.push({name:'Найти кота',type:'cat',x:cx,y:cy+.27,w:1.55,h:.96,note:cat.name+' · '+cat.note});
  entries.push({name:'Вал и винт',type:'shaft',x:(drive.start+drive.end)/2,
    y:(drive.high+drive.low)/2,w:drive.end-drive.start+drive.u*3,h:Math.max(drive.u*6,(drive.end-drive.start)*.32)});
  k.finish();
  let time=0;
  return {root,entries,state,plants,tank,reveal,restore,update(dt){
    const step=dt*state.speed;
    clock+=step;
    tank.update(step);
    cat.update(clock);
    crew.forEach(fn=>fn(clock));
    drive.update(step,plants[0]?.cycle.shaft??Number(state.power));
    if(state.power)time+=step;
    for(const fn of motions)fn(time);
    for(const plant of plants){
      plant.cycle.demand=state.power;
      plant.cycle.advance(step);
      plant.tracers.setEnabled(state.flows);
      plant.update(step);
    }
  }};
}
