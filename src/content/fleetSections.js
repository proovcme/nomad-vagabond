import {serviceRoom,services} from './serviceRooms.js';
import {buildTurretCutaway,buildGunHouse} from './turretCutaway.js';
import {workshop} from './workshop.js';
import {openBridge} from './fleetBridge.js';
import {buildPlant} from './cruiserPlant.js';
import {loadFlight} from '../props/fleetFittings.js';
import {shipCat} from './shipCat.js';
import {tanks,bank,watch} from './shipService.js';
import {buildReciprocating,beltDrive} from './fleetMachinery.js';
import {fittings,plaque} from '../props/shipInteriors.js';

// Exhibit layouts in the local coordinates of each game hull. All furniture
// and machinery is modelled in depth behind the longitudinal plane.
export const layouts={
  scout:[
    [-89,-81,-.24,5.01,'water'],[-81,-73,-.24,5.01,'chain'],[-73,-56.5,-.24,5.01,'crew'],
    [-56.5,-45,-6.97,5.01,'turret'],[-45,-33.5,-6.97,5.01,'turret'],
    [-33.5,-16.1,-.24,5.01,'crew'],[-16.1,-1.34,-.24,5.01,'galley'],[-1.34,10.94,-.24,5.01,'clinic'],
    [10.94,25.79,-.24,5.01,'vent'],[25.79,37.28,-.24,5.01,'shop'],[37.28,43,-.24,5.01,'crew'],
    [43,55.5,-6.97,5.01,'turret'],[55.5,66,-.24,5.01,'crew'],[66,88,-.24,5.01,'hold'],
    [-76,-56.5,-6.97,-.24,'tank'],[-33.5,-26,-6.97,-.24,'stores'],[-26,-16.1,-6.97,-.24,'bank'],
    [-16.1,-1.34,-6.97,-.24,'boiler'],[-1.34,10.94,-6.97,-.24,'motor'],[10.94,25.79,-6.97,-.24,'boiler'],
    [25.79,38.07,-6.97,-.24,'motor'],[38.07,43,-6.97,-.24,'stores'],[55.5,65,-6.97,-.24,'stores']],
  carrier:[
    [-97,-88,6.36,14.48,'chain'],[-88,-74,11.86,14.48,'gear'],[-74,-61,6.36,14.48,'turret'],[-61,-50.1,11.86,14.42,'passage'],
    [-96,-87,-.92,6.36,'water'],[-87,-79,-.92,6.36,'pump'],
    [-44.98,64.98,12.12,18.05,'hangar'],[64.98,86.9,12.12,18.05,'shop'],
    [-88,-74,6.36,11.86,'crew'],[-61,-45,6.36,11.86,'crew'],[-45,-23,6.36,11.86,'galley'],[-23,17,6.36,11.86,'crew'],
    [17,35,6.36,11.86,'clinic'],[35,83,6.36,11.86,'crew'],[83,88,6.36,11.86,'passage'],
    [88,97.82,8.25,11.86,'gear'],[64.98,80.8,1.3,6.36,'aft'],[80.8,86.4,2.1,6.36,'pump'],
    [-79,-31.1,-1.42,6.36,'tank'],[-31.1,-15.8,-1.42,6.36,'dynamo'],[-15.8,-7.55,-1.42,6.36,'motor'],
    [-7.55,.72,-1.42,6.36,'boiler'],[.72,8.98,-1.42,6.36,'boiler'],[8.98,17.24,-1.42,6.36,'motor'],
    [17.24,32.95,-1.42,6.36,'dynamo'],[32.95,41.74,-1.42,6.36,'bank'],[41.74,64.98,-1.42,6.36,'stores']],
  colossus:[
    [-129,-119,-6.42,1.4,'water'],[-119,-106,-6.42,1.4,'chain'],[-125,-106,1.4,8.14,'gear'],
    [-106,-91,-6.42,-.08,'pump'],[-106,-86,-.08,7.88,'crew'],[-86,-70,-.08,7.88,'clinic'],
    [-70,-53,-6.52,7.88,'turret'],[-53,-49,-6.52,7.88,'passage'],[-49,-32,-6.52,7.88,'turret'],
    [-32,-11,-.08,3.74,'shop'],[-32,-11,3.74,7.88,'crew'],[-11,6.66,-6.52,7.88,'turret'],
    [6.66,24.47,-.08,7.88,'galley'],[24.47,50.12,-.08,14,'uptake'],[50.12,63.41,-.08,7.88,'vent'],
    [63.41,85,-.08,7.88,'crew'],[85,92,1.71,7.88,'passage'],[92,102.8,3.04,7.88,'gear'],
    [64,91,7.88,10.76,'gear'],[81,87,-5.24,1.71,'aft'],[87,92,-3.19,1.71,'pump'],
    [-91,-70,-6.52,-.08,'tank'],[-32,-11,-6.52,-.08,'bank'],
    [6.66,24.47,-6.52,-.08,'motor'],[24.47,37.64,-6.52,-.08,'boiler'],[37.64,50.12,-6.52,-.08,'steam'],
    [50.12,63.41,-6.52,-.08,'stores'],[63.41,81,-6.52,-.08,'dynamo']],
  destroyer:[[-47.5,-38.5,-.88,5.42,'turret'],[-38.5,-15,-.88,5.42,'crew'],[-42,-29,-4.58,-.88,'tank'],[-29,-15,-4.58,-.88,'bank'],[-15,0,-4.96,2.96,'boiler'],[0,15,-4.96,2.96,'motor'],[15,24,-4.82,2.96,'dynamo'],[24,32,-4.82,2.96,'torpedo'],[32,40,-3.96,2.96,'crew'],[40,48,-3.96,2.96,'turret']],
  torpedo_boat:[[-26,-10,-1.92,2.64,'crew'],[-10,3,-2.91,2.34,'boiler'],[3,16,-2.91,2.34,'motor'],[16,22,-2.21,2.34,'tank'],[22,27.5,-2.21,2.34,'torpedo']],
  coaster:[[-28,-22.6,-3.25,2.4,'stores'],[-22.6,5,-3.38,1.74,'hold'],[5,8.5,-3.38,1.74,'stores'],
    [8.5,14.7,-3.38,1.74,'steam'],[14.7,22.7,-3.38,1.74,'motor'],[22.7,27.4,-1.43,2.97,'tank'],[16.2,22.7,1.74,3.32,'crew']],
  tug:[[-13.7,-11.2,-1.52,1.66,'stores'],[-11.2,-8.38,-1.57,1.6,'crew'],[-8.38,.68,-1.6,1.21,'motor'],
    [.68,6.92,-1.64,1.16,'steam'],[6.92,10.94,-1.68,1.13,'crew'],[10.94,13,-1.68,1.13,'tank']],
  grain_tender:[[-6.4,-3.27,-.55,.91,'hold'],[-3.27,.31,-.64,.82,'steam'],[.31,2.18,-.64,.82,'motor'],[2.18,3.05,-.51,.82,'tank'],[3.05,5.45,-.22,.31,'stores']]
};
export const names={...Object.fromEntries(Object.entries(services).map(([id,[name]])=>[id,name])),turret:'Башня ГК',steam:'Паровые котлы',bank:'Батареи',winch:'Лебёдка',dynamo:'Динамо',hangar:'Ангар',crew:'Кубрики',shop:'Мастерская',tank:'Цистерны',motor:'Машины',boiler:'Котельная',stores:'Запасы',hold:'Трюм'};
const ink='#152e3f',teal='#285467',steel='#5b8392',cream='#ffe8b7',gold='#eaa13e',wood='#b6633c',red='#b83b25';

const turretSpecs={
  colossus:[
    {id:'A',turretX:-61.57,turretY:8.86,turretW:12.6,turretH:4.0,barbetteR:6.3,dir:-1,calibre:1.0,phaseOffset:0.0,plaqueTitle:'БАШНЯ А'},
    {id:'B',turretX:-40.71,turretY:11.84,turretW:12.6,turretH:4.0,barbetteR:6.3,dir:-1,calibre:1.0,phaseOffset:0.33,plaqueTitle:'БАШНЯ B'},
    {id:'X',turretX:-1.05,turretY:9.67,turretW:12.6,turretH:4.0,barbetteR:6.3,dir:1,calibre:1.0,phaseOffset:0.66,plaqueTitle:'БАШНЯ X'}
  ],
  scout:[
    {id:'A',turretX:-50.7,turretY:6.39,turretW:8.2,turretH:2.55,barbetteR:3.8,dir:-1,calibre:.72,phaseOffset:0.0,plaqueTitle:'БАШНЯ А'},
    {id:'B',turretX:-39.16,turretY:9.13,turretW:8.2,turretH:2.55,barbetteR:3.8,dir:-1,calibre:.72,phaseOffset:0.33,plaqueTitle:'БАШНЯ B'},
    {id:'X',turretX:49.1,turretY:5.61,turretW:8.2,turretH:2.55,barbetteR:3.8,dir:1,calibre:.72,phaseOffset:0.66,plaqueTitle:'БАШНЯ X'}
  ],
  carrier:[
    {id:'A',turretX:-67.62,turretY:15.65,turretW:7.1,turretH:2.25,barbetteR:3.4,turretZ:-6.14,dir:-1,calibre:.68,phaseOffset:0.15,plaqueTitle:'НОСОВАЯ БАШНЯ'}
  ],
  destroyer:[
    {id:'A',turretX:-43,turretY:6.86,turretW:4.3,turretH:2.05,barbetteR:1.9,dir:-1,calibre:.48,phaseOffset:0.0,plaqueTitle:'БАШНЯ А',hasCrew:false},
    {id:'Y',turretX:44,turretY:4.42,turretW:4.3,turretH:2.05,barbetteR:1.9,dir:1,calibre:.48,phaseOffset:0.5,plaqueTitle:'БАШНЯ Y',hasCrew:false}
  ]
};

// Keep the room backs and deck beams inside the same chines as the lining.
// Only the depth behind the cut changes. Preserve the plan coordinates of
// the visible face and the relative order of close parallel surfaces.
function fitRoomDepth(mesh,rows){
  const vertices=mesh.getVerticesData('position');
  for(let n=0;n<vertices.length;n+=3){
    const x=vertices[n],y=vertices[n+1],depth=-vertices[n+2];
    if(depth<=.015)continue;
    const i=rows.findIndex(r=>r[0].x>=x);
    if(i<1)continue;
    const a=rows[i-1],b=rows[i];
    const sample=(j,axis)=>{
      const t=Math.max(0,Math.min(1,(x-a[j].x)/(b[j].x-a[j].x)));
      return a[j][axis]+t*(b[j][axis]-a[j][axis]);
    };
    if(y>=sample(0,'y'))continue;
    let j=1;
    while(j<a.length-1&&y<sample(j,'y'))j++;
    const upper=sample(j-1,'y'),lower=sample(j,'y');
    const t=Math.min(1,(upper-y)/Math.max(.001,upper-lower));
    const room=Math.max(.002,-.78*((1-t)*sample(j-1,'z')+t*sample(j,'z')));
    if(depth>room*.8){
      const extra=depth-room*.8;
      vertices[n+2]=-room*(.8+.2*extra/(.2*room+extra));
    }
  }
  mesh.setVerticesData('position',vertices);
}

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
  const {stations,halfSections}=parent.sectionLines;
  // Follow the same stem rake, rising keel and deck breaks as the exterior.
  const B=BABYLON,V=B.Vector3;
  // A return of constant depth projects through narrow bows, transoms
  // and bilges. Keep the lining within each chine and let the existing
  // hull supply the sole deck surface, keel and end caps.
  const liningRows=halfSections.map(row=>row.map(p=>{
    const f=(row[0].y-p.y)/(row[0].y-row.at(-1).y);
    return new V(p.x,p.y+f*Math.min(.16,.05*(row[0].y-row.at(-1).y)),
      -Math.min(2.61,Math.abs(p.z)*.81));
  }));
  const wall=B.MeshBuilder.CreateRibbon('Section lining',{
    pathArray:liningRows,sideOrientation:B.Mesh.DOUBLESIDE
  },scene);
  wall.parent=root;
  const paint=new B.StandardMaterial('Section paint',scene);
  paint.diffuseColor=B.Color3.FromHexString(teal).toLinearSpace();
  paint.specularColor.setAll(.02);
  wall.material=paint;
  const crown=halfSections.map(row=>row[0]),keel=halfSections.map(row=>row.at(-1));
  for(const edge of [crown,keel]){
    const face=edge.map(p=>new V(p.x,p.y,-.014));
    for(let i=1;i<face.length;i++)pipe(face[i-1].asArray(),face[i].asArray(),key==='grain_tender'?.034:.11,edge===keel?red:cream);
  }
  const ends=key==='carrier'?[-103,98]:[stations[0].x+1,stations.at(-1).x-1];
  if(key==='carrier'){
    // Return the cut across the flight deck to the outboard island.
    // The local return continues under the crane pedestal and outboard platform.
    box(-11,18.34,7.15,61,.4,14.32,ink);
    box(-11,18.56,12.76,61,.07,3.06,steel);
    for(let i=12;i<=19;i+=2)bar([i,18.14,0],[i,18.14,14.25],.09,teal);
    box(-15,18.46,11.76,53,.15,.13,cream);
    for(let i=-41;i<=11;i+=2)bar([i,18.17,0],[i,18.17,11.69],.094,steel);
    box(24.125,15.08,-9.6,148.25,6.11,.26,teal);
    deckMesh=parent.getChildMeshes().find(m=>m.material?.name==='carrierFlightDeckPaint');
    for(const [a,b] of [[-62.8,8.91],[27.99,98.25]]){
      box((a+b)/2,18.32,-4.78,b-a,.46,9.49,cream);
      box((a+b)/2,18.37,-.13,b-a,.24,.21,ink);
    }

  }
  // Bend frames along the same rows instead of leaving posts outside the shell.
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    for(let x=Math.max(ends[0],a.x)+.5;x<Math.min(ends[1],b.x);x+=2.32){
      const t=(x-a.x)/(b.x-a.x);
      const rib=liningRows[i-1].map((p,j)=>V.Lerp(p,liningRows[i][j],t));
      const r=key==='grain_tender'?.022:.052;
      for(const q of rib)q.z=Math.min(-r,q.z+r);
      for(let j=1;j<rib.length-1;j++)bar(rib[j-1].asArray(),rib[j].asArray(),r,steel);
    }
  }
  if(parent.updateCrane){
    motions.push(parent.updateCrane);
    entries.push({name:'Палубный кран',type:'crane',x:24.83,y:22.36,z:12.74,w:20,h:10,
      note:'Кормовой край острова. Проследите за подвесным блоком и двумя ветвями троса. Скорость подъёма в экспозиции условная.'});
  }
  openBridge(root,key,k,crew,entries);
  if(drive.helm.optics)entries.push(drive.helm.optics.entry);
  entries.push(drive.helm.entry);
  // Clipping is material-wide in Babylon. Keep the separately batched island
  // on its own plane and leave animated props and the interior uncut.
  const saved=new Map(),cut=new B.Plane(0,0,1,0);
  // Set the old roof caps behind the new wall. Otherwise their undersides
  // cross the windows at every intermediate storey.
  const lining=new B.Plane(0,0,1,(1.48-entries[0].z)*parent.scaling.z);
  function reveal(){
    if(deckMesh)deckMesh.setEnabled(false);
    for(const {pod,side} of parent.paddles||[])pod.setEnabled(side<0);
    for(const {axle,side} of drive.shafts){
      axle.parent.setEnabled(side<0);
      if(side<0)axle.parent.position.z=.036;
    }
    if(key==='colossus')for(const t of parent.mainTurrets||[]){
      if(t.id==='X')t.yawPivot.rotation.y=Math.PI;
    }
    const bowTurretCut=new B.Plane(0,0,1,6.14*parent.scaling.z);
    for(const m of parent.getChildMeshes()){
      if(!m.material||m.isDescendantOf(root)||/Power shaft|Screw blade|Cast bronze|Bearing pedestals/.test(m.name))continue;
      const turretShell=/^colTurret(Body|Mantlets)_/.test(m.name);
      const carrierBow=key==='carrier'&&m.name==='Carrier · bow turret';
      const house=/Superstructure|Bridge_/.test(m.name)||
        (/deck fittings/.test(m.name)&&['scout','carrier','colossus','destroyer','torpedo_boat'].includes(key));
      if(!turretShell&&!carrierBow&&m.parent!==parent&&!m.material.subMaterials)continue;
      for(const paint of m.material.subMaterials||[m.material]){
        if(!paint||saved.has(paint))continue;
        saved.set(paint,[paint.clipPlane,paint.backFaceCulling]);
        paint.clipPlane=carrierBow?bowTurretCut:house?lining:cut;
        paint.backFaceCulling=false;
      }
    }
  }
  function restore(){
    for(const [paint,[plane,back]] of saved){paint.clipPlane=plane;paint.backFaceCulling=back}
    saved.clear();
    if(deckMesh)deckMesh.setEnabled(true);
    for(const {pod} of parent.paddles||[])pod.setEnabled(true);
    for(const {axle,side} of drive.shafts){
      axle.parent.setEnabled(true);axle.parent.position.z=side*drive.offset;
    }
    if(key==='colossus')for(const t of parent.mainTurrets||[])t.yawPivot.rotation.y=t.rest;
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
  const turretCutaways=[];
  let turretIndex=0;
  for(const [a,b,y,roof,type] of rooms){
    const x=(a+b)/2,w=b-a,h=roof-y,u=Math.min(1,h/4),z=-u;
    const floor=y+.18*u;
    const machinery=type==='motor'||type==='boiler';
    if(type==='turret'){
      const spec=(turretSpecs[key]||[])[turretIndex++];
      if(spec){
        const ctrl=buildTurretCutaway(root,k,{a,b,yLow:y,yDeck:roof,...spec},motions,crew);
        turretCutaways.push(ctrl);
        const topY=spec.turretY+spec.turretH;
        entries.push({
          name:spec.plaqueTitle?spec.plaqueTitle[0]+spec.plaqueTitle.slice(1).toLowerCase():names[type],
          type:'turret_'+spec.id,
          x:spec.turretX,
          y:(y+topY)/2,
          z:spec.zPlane||0,
          w:Math.max(w,spec.turretW)+2,
          h:topY-y+1.5,
          note:'Внизу снарядный и зарядный погреба, выше перегрузочное отделение и боевое отделение башни. Замедлите ход, чтобы проследить подъём снаряда, работу досылателя, закрытие затвора и откат.'
        });
      }
      continue;
    }
    if(services[type]){
      serviceRoom(root,k,[a,b,y,roof,type],motions);
      if(!['shell','passage'].includes(type))entries.push({name:names[type],type,x,y:y+h/2,w,h,
        note:services[type][1]+' Обстановка реконструирована для игры.'});
      continue;
    }
    entries.push({name:names[type],type,x,y:y+h/2,w,h});
    if(key==='colossus'&&type==='motor'){
      const X=15.5;
      box(X,y+h/2,-.08,.16,h,.13,steel);
      entries.push({name:'Редукторное отделение',type:'gearing',x:19.97,y:y+h/2,w:9,h,
        note:'Граница машинных помещений по реконструкции N3. Механизмы в экспозиции условные.'});
    }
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
      const left=type==='hangar'?30:a+.9;
      const right=type==='hangar'?44:Math.min(b-.88,left+8);
      crew.push(watch(root,left,right,floor,-.046,type==='hangar'?'marshal':'mechanic',w%7));
    }
    if(type==='shop'){
      workshop(root,key,x,floor,key==='carrier'?16:w,motions,crew);
      if(key==='carrier'){
        entries.at(-1).note='Кормовой отсек за большим ангаром. Мастерская показана по аналогии с Lexington.';
        continue;
      }
      if(key==='scout'){
        entries.at(-1).note='Авиационно-ремонтная мастерская у кормовой части надстройки. Станки и таль реконструированы для игры.';
        continue;
      }
      entries.at(-1).note='Токарный и сверлильный станки, инструментальная и таль. Игровая длина 21 м, один ярус. Аналог — B-401 на третьей палубе West Virginia.';
    }else if(type==='crew'){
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
            box(l+1,Y+.17,z,2,.19,.88,cream);
              box(l+.25,Y+.32,z,.43,.134,.72,gold);
              box(l+1.4,Y+.295,z,1.16,.093,.87,steel);
          }
          for(const d of [0,2])pipe([l+d,level,-.48],[l+d,level+1.75,-.48],.042,steel);
        }
      }
    }else if(type==='hangar'){
      const bays=[];
      const spots=[-40,-25,-10,2,13.35,32,44,56];
      box(-18.05,13.55,-4.76,53.79,2.52,9.45,teal);
      box(-18.05,14.77,-4.76,53.79,.14,9.51,cream);
      for(let i=0;i<spots.length;i++){
        const frame=new B.TransformNode('Hangar bay '+i,scene);
        frame.parent=root;frame.position.set(spots[i],i<4?14.85:floor,-4.38);
        frame.rotation.y=Math.PI*.5;frame.scaling.setAll(i<4?.61:.79);
        bays.push({root:frame});
        if(i===4)continue;
        const p=frame.position.x;
        bar([p-5,roof-.25,-.28],[p,roof-1.11,-.28],.09,steel);
        bar([p+5,roof-.25,-.28],[p,roof-1.11,-.28],.09,steel);
        box(p,roof-.24,-.58,3.68,.21,.53,cream);
      }
      {
        const X=13.35;
        const lift=bays[4].root;
        const stage=new B.TransformNode('Hangar lift',scene);
        stage.parent=root;stage.position.x=X;
        const platform=fittings(scene,stage,'Lift platform');
        platform.box(0,-.22,-4.76,8.82,.43,9.56,teal);
        platform.box(9.52,-.22,-1.98,10.22,.43,4,teal);
        platform.box(5.09,-.043,.04,19.01,.088,.15,gold);
        for(let j=-4;j<=14;j++)platform.box(j,-.245,.053,.082,.29,.097,cream);
        platform.finish();
        for(const edge of [8.86,28.04])bar([edge,floor,-.39],[edge,18.56,-.39],.098,steel);
        motions.push(t=>{
          const progress=Math.min(1,Math.max(0,.5-.71*Math.cos(t*.69)));
          stage.position.y=lift.position.y=floor+(18.55-floor)*progress;
        });
        entries.push({name:'Авиалифт',type:'elevator',x:18.44,y:16.5,w:26,h:12});
      }
      root.hangarReady=loadFlight(root,bays);
      const taxi=bays[5].root,start=taxi.position.x;
      motions.push(t=>{taxi.position.x=start+3.26*Math.sin(.63*t)});
    }else if(type==='steam'){
      entries.at(-1).note=key==='grain_tender'?'Между носовым отсеком и машиной стоит паровой котёл.':'Пар для машин даёт котельное отделение. В разрезе виден ближний котёл из пары.';
      const r=h*.34,Y=floor+r+.13*u;
      pipe([a+w*.11,Y,-1.25*u],[b-w*.11,Y,-1.25*u],r,teal);
      for(const d of [.14,.27,.54,.73,.86])hoop(a+w*d,Y,-1.25*u,2*r,.081*u,gold);
      for(const sign of [-1,1]){
        const X=x+sign*w*.21;
        hoop(X,Y,-.07*u,r*.68,.106*u,steel,'z');
        pipe([X,Y,-.18*u],[X,Y,-.04*u],r*.29,red);
        pipe([X,roof-.42*u,-.24*u],[X,Y+r*.51,-.24*u],.06*u,gold);
      }
    }else if(machinery){
      if(type==='boiler'){
        const before=key!=='scout'&&rooms.find(r=>r[4]==='motor'&&r[1]===a);
        const motor=before||rooms.find(r=>r[4]==='motor'&&r[0]===b);
        const unit=new B.TransformNode('Steam plant',scene);
        unit.parent=root;
        const sy=(h-.36*u)/8.53;
        const start=before?motor[0]:a,end=before?b:motor[1];
        const span=(end-start-.54)/27;
        // The narrow hull has less room across the bilge. Keep the
        // working face at the cut and tuck the bases inside its lining.
        const depth=key==='torpedo_boat'?1.19:2.42;
        unit.scaling.set(before?-span:span,sy,.387*depth/2.42);
        unit.position.set(before?end-.27:start+.27,floor+sy*8.46,-depth);
        const plant=buildPlant(scene,unit,0,{standalone:true});
        if(before)for(const m of unit.getChildMeshes())if(m.material?.diffuseTexture instanceof B.DynamicTexture)m.scaling.x=-1;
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
        motions.push(t=>trolley.position.set(x+w*.33*Math.sin(.51*(state.hoistTime??t)),roof-.42*u,-.75*u));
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
  if(key==='tug'){
    const height=1.24;
    crew.push(watch(root,7.54,11.04,height,1.41,'porter',1));
    entries.push({name:'Вахта',type:'duty',x:9,y:height+.93,w:7,h:3.2,
      note:'Матрос обходит открытую корму за буксирной дугой.'});
  }
  const deck=rooms.find(r=>r[4]==='crew')||rooms.find(r=>r[4]==='hold');
  const cx=deck[0]+(deck[1]-deck[0])*.68;
  const cy=deck[2]+.18*Math.min(1,(deck[3]-deck[2])/4)+.034;
  box(cx,cy-.044,.12,1.11,.073,.68,wood);
  for(const s of [-1,1])bar([cx+s*.39,cy-.29,-.15],[cx+s*.39,cy-.091,.34],.035,steel);
  cat=shipCat(root,key,cx,cy,.25);
  entries.push({name:'Найти кота',type:'cat',x:cx,y:cy+.27,w:1.55,h:.96,note:cat.name+' · '+cat.note});
  if(parent.paddles)entries.push({name:'Колесо',type:'wheel',x:-3.55,y:1.03,z:4.54,w:8,h:6,
    note:'Ближнее колесо возвращено на борт. Остановите машину, чтобы рассмотреть спицы и деревянные плицы.'});
  else entries.push({name:'Вал и винт',type:'shaft',x:(drive.start+drive.end)/2,
    y:(drive.high+drive.low)/2,w:drive.end-drive.start+drive.u*3,h:Math.max(drive.u*6,(drive.end-drive.start)*.32)});
  if(key==='destroyer'){
    buildGunHouse(root,k,{id:'B',turretX:-30.8,turretY:9.37,turretW:4.3,turretH:2.05,dir:-1,calibre:.48,phaseOffset:.25},motions);
    buildGunHouse(root,k,{id:'X',turretX:35.3,turretY:7.32,turretW:4.3,turretH:2.05,dir:1,calibre:.48,phaseOffset:.75},motions);
  }
  // Funnel uptakes connecting boiler/steam rooms to exterior stacks behind room furniture.
  const uptakes={
    scout:[[[-8.7,-.24],[-3.68,7.6],.85],[[18.3,-.24],[16.65,7.6],.85]],
    carrier:[[[-3.4,6.36],[-6.51,18.2],1.05],[[4.8,6.36],[-4.2,18.2],1.05]],
    destroyer:[[[-9.3,2.96],[-9.33,5.35],.72],[[.5,2.96],[3.83,5.35],.62]],
    torpedo_boat:[[[-5.8,2.34],[-5.89,4.5],.58]],
    coaster:[[[11.6,1.74],[11.46,5.08],.48]],
    tug:[[[3.1,1.16],[2.2,1.55],.44]],
    grain_tender:[[[-1.5,.82],[-1.71,1.45],.22]]
  };
  for(const [from,to,r] of uptakes[key]||[]){
    const zFlue=key==='grain_tender'?-.72:-1.85;
    const midY=from[1]+(to[1]-from[1])*.58;
    pipe([from[0],from[1],zFlue],[to[0],midY,zFlue],r,red);
    pipe([to[0],midY,zFlue],[to[0],to[1],zFlue],r,red);
    hoop(to[0],midY,zFlue,r*2.18,r*.14,gold,'y');
    hoop(to[0],to[1]-r*.3,zFlue,r*2.18,r*.14,gold,'y');
  }
  // Internal lift-propeller bevel-gearbox drives seated over the keel at each rotor station.
  const liftStations={
    colossus:[-62,0,65],carrier:[-51,0,54],destroyer:[-29,30],
    torpedo_boat:[-17,17],coaster:[-16.8,17.4],tug:[-10.6,9.4],grain_tender:[-3.9,4]
  };
  const liftScale={colossus:1.15,carrier:1.0,destroyer:.72,torpedo_boat:.52,coaster:.55,tug:.42,grain_tender:.24}[key]||0;
  for(const lx of liftStations[key]||[]){
    const idx=stations.findIndex(s=>s.x>=lx);
    if(idx<1)continue;
    const sa=stations[idx-1],sb=stations[idx],t=(lx-sa.x)/(sb.x-sa.x);
    const yK=sa.yKeel*(1-t)+sb.yKeel*t;
    const s=liftScale,zD=-.32*s;
    // Steel keel collar and bevel-gearbox casing
    box(lx,yK+.55*s,zD,2.3*s,1.05*s,.9*s,ink);
    box(lx,yK+.55*s,zD+.42*s,2.1*s,.88*s,.14*s,steel);
    pipe([lx,yK-.15*s,zD],[lx,yK+1.25*s,zD],.24*s,gold);
    // Spinning brass bevel gear visible in the gearbox window
    const gear=new B.TransformNode('Lift drive '+lx,scene);
    gear.parent=root;gear.position.set(lx,yK+.62*s,zD+.52*s);
    const gk=fittings(scene,gear,'Lift bevel gear');
    gk.hoop(0,0,0,.64*s,.11*s,gold,'z');
    for(let j=0;j<6;j++){
      const ang=j*Math.PI/3;
      gk.bar([0,0,0],[Math.cos(ang)*.32*s,Math.sin(ang)*.32*s,0],.055*s,cream);
    }
    gk.pipe([0,0,-.06*s],[0,0,.08*s],.12*s,red);
    gk.finish();
    motions.push(time=>gear.rotation.z=time*3.2);
  }
  parent.turretCutaways=turretCutaways;
  fitRoomDepth(k.finish(),halfSections);
  let time=0;
  return {root,entries,state,plants,tank,reveal,restore,update(dt){
    const step=dt*state.speed;
    clock+=step;
    tank.update(step);
    cat.update(clock);
    crew.forEach(fn=>fn(clock));
    const speed=plants[0]?.cycle.shaft??Number(state.power)*(state.inlet??1);
    drive.update(step,speed);
    if(state.power)time+=step*(state.inlet??1);
    for(const fn of motions)fn(time);
    for(const plant of plants){
      plant.cycle.demand=state.power;
      plant.cycle.advance(step);
      plant.tracers.setEnabled(state.flows);
      plant.update(step);
    }
  }};
}
