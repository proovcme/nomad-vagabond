import {createCruiserMaterials} from '../props/flightDeckCruiser.js';
import {buildCarrierGroup} from '../props/carrierGroup.js';
import {buildPursuitDestroyer} from '../props/pursuitDestroyer.js';
import {buildHeavyBattleship} from '../props/heavyBattleship.js';
import {buildHarbourShips,buildGrainTender} from '../props/harbourShips.js';
import {buildScout} from '../props/scoutCruiser.js';
import {finishes} from '../props/islandStations.js';
import {fittings} from '../props/shipInteriors.js';
import {addGroundContact} from '../props/groundCrew.js';
import {sectionFor,layouts,names} from './fleetSections.js';
import {houses} from './fleetBridge.js';
import {atlasHull,deck,hangar,galleries} from './cruiserHull.js';
import {buildSection} from './cruiserSection.js';
import {HANGAR_FLEET_BAYS,hangarFiles} from './hangarAirframes.js';
import {drawMoon} from './moon.js';
import {walkFloor} from './walkFloor.js';
import {shipControls} from './shipControls.js';
import {cabinLife} from './cabinLife.js';

const navy='#163846',steel='#3c6774',brass='#e09a37',cream='#f2dcb2',red='#b63222',lamp='#ffd77d';
function sky(scene,camera){
  const B=BABYLON;
  const dome=B.MeshBuilder.CreateSphere('Horizon',{diameter:1520,segments:36,sideOrientation:B.Mesh.BACKSIDE},scene);
  dome.infiniteDistance=true;
  const ink=dome.material=new B.StandardMaterial('Cloud sea',scene);
  ink.disableLighting=true;
  const tex=ink.emissiveTexture=new B.DynamicTexture('Channel sky',{width:4096,height:2048},scene,true);
  tex.vScale=-1;tex.vOffset=1;
  const c=tex.getContext('2d');
  const g=c.createLinearGradient(0,0,0,2048);
  for(const [u,col] of [[0,'#072638'],[.33,'#0e5771'],[.48,'#87bcc5'],[.51,'#fce5b5'],[.64,'#94adb1'],[1,'#476b80']])g.addColorStop(u,col);
  c.fillStyle=g;c.fillRect(0,0,4096,2048);
  const moon=document.createElement('canvas');
  moon.width=moon.height=512;drawMoon(moon);
  c.drawImage(moon,2160,693,276,276);
  tex.update();
  const bank=new Image();
  bank.onload=()=>{
    if(scene.isDisposed)return;
    for(let i=0;i<32;i++){
      const w=540+180*Math.sin(13*i),x=i*277%4096;
      for(const offset of [0,-4096])c.drawImage(bank,x+offset,945+95*Math.sin(8*i)+i*4,w,w*.33);
    }
    tex.update();
  };
  bank.src='assets/textures/nomad/poster-cloud-high.webp';
  const fill=new B.HemisphericLight('Sky',new B.Vector3(.08,1,.4),scene);
  fill.intensity=1.28;fill.groundColor.set(.64,.62,.65);
  const sun=new B.DirectionalLight('Sun',new B.Vector3(.6,-.87,-.47),scene);
  sun.diffuse.set(1,.9,.72);sun.intensity=1.54;
  const bounce=new B.PointLight('Reflected light',B.Vector3.Zero(),scene);
  bounce.parent=camera;bounce.range=7;bounce.intensity=1.9;bounce.diffuse.set(1,.86,.63);
  const warm=new B.SpotLight('Cabin lamp',B.Vector3.Zero(),new B.Vector3(0,-1,0),2.52,1,scene);
  warm.range=5.8;warm.diffuse.set(1,.692,.38);warm.specular.set(.16,.11,.08);
  return (inside,dim=false,zone)=>{
    bounce.setEnabled(inside);
    bounce.intensity=dim ? .35:1.9;
    sun.intensity=dim ? .14:inside ? .64:1.54;
    fill.intensity=dim ? .38 : inside ? .98 : 1.28;
    warm.setEnabled(inside&&!dim&&!!zone);
    fill.diffuse.set(inside ? .88 : 1,inside ? .95 : 1,1);
    if(!inside||!zone)return;
    const height=Math.min(2.34,zone.top-zone.bottom-.22);
    warm.intensity=.98*height*height;
    warm.position.set(zone.tx,zone.bottom+height,zone.tz);
  };
}

function shell(scene,key){
  createCruiserMaterials(scene);
  if(key==='cruiser'){
    const ship={group:new BABYLON.TransformNode('Бродяга',scene)};
    const hull=atlasHull(scene,ship,{stairs:true});
    ship.group.shafts=ship.stern;
    hull.ends.setEnabled(false);
    return ship.group;
  }
  if(key==='colossus')return buildHeavyBattleship(scene);
  if(key==='scout')return buildScout(scene);
  if(key==='destroyer')return buildPursuitDestroyer(scene,'fleetDestroyer');
  if(key==='grain_tender')return buildGrainTender(scene,finishes(scene));
  const fleet=['carrier','torpedo_boat'].includes(key)?buildCarrierGroup(scene).ships:buildHarbourShips(scene);
  const selected=fleet[Number(key==='torpedo_boat'||key==='tug')];
  for(const model of fleet)model.setEnabled(model===selected);
  return selected;
}

function stairs(scene,root){
  const f=fittings(scene,root,'Hangar companionway');
  const rise=deck-hangar;
  for(let i=0;i<28;i++){
    const x=-5+(i+.5)*11/28,y=hangar+rise*(i+1)/28;
    f.box(x,y-.127,7.3,11/28,.25,2.38,steel);
    f.box(x+.155,y+.004,7.3,.07,.012,2.36,brass);
  }
  for(const s of [-1,1]){
    const z=7.3+s*1.155;
    for(const dy of [.56,1.04]){
      f.pipe([-5,hangar+dy,z],[6,deck+dy,z],.05,brass);
      f.pipe([-5,deck+dy,z],[6,deck+dy,z],.051,cream);
      if(s===1)f.pipe([-5,deck+dy,6.145],[-5,deck+dy,8.455],.051,cream);
    }
    for(let i=0;i<=7;i++){
      const x=-5+i*11/7,y=hangar+rise*i/7;
      f.pipe([x,y,z],[x,y+1.04,z],.045,navy);
      if(i<7)f.pipe([x,deck,z],[x,deck+1.04,z],.045,navy);
    }
  }
  // Keep the passage beside the aircraft clear and mark the way back to the stairs.
  for(const [a,b] of [[-40.9,-5.1],[6.1,84.6]]){
    for(const z of [6.12,8.46])f.box((a+b)/2,hangar+.018,z,b-a,.024,.094,brass);
    for(let x=a+1;x<b-.6;x+=4){
      for(const s of [-1,1])f.bar([x,hangar+.027,7.3+s*.39],[x+(a>0?-.44:.44),hangar+.027,7.3],.057,cream);
    }
  }
  for(let x=-40;x<84;x+=4){
    f.box(x,6.3,8.81,.18,5.84,.39,steel);
    f.box(x+1.97,7.42,8.87,3.37,1.21,.18,'#29536a');
    f.box(x+1.97,7.7,8.75,3.23,.42,.09,'#93b7b9');
    f.box(x+1.97,5.78,8.84,3.06,.104,.21,brass);
    f.box(x+1.97,5.09,8.83,.72,.44,.27,cream);
    f.box(x+1.97,5.09,8.677,.45,.12,.064,red);
    if(x<-5||x>6)f.box(x,8.85,7.28,.39,.11,1.03,lamp);
  }
  return f.finish();
}

function upper(key,root){
  const starts={
    cruiser:[16,6.8,-10,7.6],carrier:[43,-4,-27,11],scout:[-73,2,-33,0],
    colossus:[-91,3,-32,0],destroyer:[-51,1.6,-25,0],torpedo_boat:[-24,1.7,-10,0],
    tug:[5.8,1.25,-3,2.4],coaster:[-18.9,4.3,-9,-.6],grain_tender:[-6,0,1,0],
  };
  const [x,z,tx,tz]=starts[key],stations=root.sectionLines.stations;
  const sample=(x,field)=>{
    let i=1;
    while(i<stations.length-1&&stations[i].x<x)i++;
    const a=stations[i-1],b=stations[i];
    return a[field]+(b[field]-a[field])*Math.min(1,Math.max(0,(x-a.x)/(b.x-a.x)));
  };
  const flat=key==='cruiser'||key==='carrier';
  const left=flat?(key==='cruiser'?-42:-60):stations[0].x+.3;
  const right=flat?(key==='cruiser'?86.7:97.8):stations.at(-1).x-.3;
  const width=flat?14.5:Math.max(...stations.map(s=>s.halfBeamTop));
  const height=x=>flat?(key==='cruiser'?deck:18.55):sample(x,'yTop');
  return {title:flat?'Полётная палуба':'Палуба',outside:true,left,right,lo:-width,hi:width,
    x,z,tx,tz,height,bottom:0,top:21,eye:1.61,small:width<4,radius:width<2 ? .13:.245,
    contains:(x,z)=>{
      if(key==='cruiser')return Math.abs(z)<12.47;
      if(key==='carrier')return Math.abs(z)<(x< -49?10.3:12.4);
      if(key==='coaster'&&Math.abs(x)<4&&Math.abs(z)<2.78)return false;
      return Math.abs(z)<sample(x,'halfBeamTop')-.09;
    }};
}

// Each return continues the open longitudinal face with a walkable passage.
// The opposite side still uses the original cutaway furnishings and machinery.
function route(title,left,right,floor,roof,x,tx,options={}){
  const {depth=2.28,width=3.12,offset=0,eye=1.59,small=false}=options;
  return {title,left,right,offset,lo:offset-depth,hi:offset+width,x,tx,z:offset+width*.71,tz:offset-.8,
    bottom:floor,top:roof,height:()=>floor,eye,small,radius:small ? .13:.21,...options};
}

function routes(key,root){
  const zones=[upper(key,root)];
  if(key==='cruiser'){
    zones.push({...route('Ангар',-41.5,84.6,hangar,9.3,8,19,{depth:9.1,width:9.1}),z:6,tz:-1,full:true},
      route('Кубрик',-41,-26.6,-4.72,-1.38,-33,-36,{depth:5.2}),
      route('Камбуз',-41,-26.6,-.92,2.91,-34.64,-35.94,{depth:5.2,z:2.43,tz:-2.4}),
      route('Машины',-26.5,27,-8.52,-.34,-1,-6,{depth:5.1,width:4.7}),
      route('Лазарет',27.1,41,-.92,2.91,36,37.5,{depth:5.2}));
    for(const [j,label] of [[0,'Радиорубка'],[2,'Мостик']]){
      const {x,y,w}=galleries[j];
      zones.push(route(label,x-w/2+.24,x+w/2-.24,y+.16,y+2.18,j===2?x:x+1.8,x-2,
        {offset:-10.64,width:2.1,depth:1.5,bridge:true}));
    }
    return zones;
  }
  const add=(title,a,b,type,options={})=>{
    const room=layouts[key].find(r=>r[0]===a&&r[4]===type);
    const y=room[2],h=room[3]-y,floor=y+.18*Math.min(1,h/4);
    const ceil=type==='crew'?floor+h/Math.max(1,Math.floor(h/2.56))-.17:room[3]-.18;
    const tx=options.tx??(a+room[1])*.5,x=options.x??Math.min(b-.6,tx+Math.min(4,(b-a)*.32));
    zones.push(route(title,a,b,floor,ceil,x,tx,options));
  };
  if(key==='carrier'){
    add('Ангар',-44.98,86.9,'hangar',{depth:9.22,width:6.4,x:36,tx:22});
    add('Экипаж',-45,83,'galley',{x:-18,tx:-24});
    add('Машины',-31.1,32.95,'dynamo',{x:-4,tx:-9,width:4});
    add('Носовой кубрик',-88,-74,'crew');
  }else if(key==='colossus'){
    add('Кубрик',-106,-70,'crew');
    add('Мастерская',-32,-11,'shop');
    add('Машины',6.66,63.41,'motor',{width:4.6});
  }else if(key==='scout'){
    add('Экипаж',-33.5,43,'crew');
    add('Машины',-33.5,38.07,'stores',{x:4,tx:0,width:4});
    add('Носовой кубрик',-73,-56.5,'crew');
  }else if(key==='destroyer'){
    add('Кубрик',-38.5,-15,'crew');
    add('Машины',-15,24,'boiler',{x:6,tx:10});
  }else if(key==='torpedo_boat'){
    add('Кубрик',-26,-10,'crew',{width:2.22});
    add('Машины',-10,16,'boiler',{width:2.28});
  }else if(key==='coaster'){
    add('Трюм',-22.6,8.5,'hold');
    add('Машины',8.5,22.7,'steam',{x:17,tx:20});
    add('Кубрик',16.2,22.7,'crew',{eye:1.04,width:1.8,depth:1.1,small:true});
  }else if(key==='tug'){
    add('Кормовой кубрик',6.92,10.94,'crew',{small:true,width:1.8,depth:1.23});
    add('Машины',-8.38,6.92,'motor',{width:1.88,depth:1.53});
    add('Носовой кубрик',-11.2,-8.38,'crew',{small:true,width:1.8,depth:1.23});
  }else{
    add('Под палубой',-6.4,-3.27,'hold',{eye:.88,small:true,width:.91,depth:.75});
    add('Машины',-3.27,2.18,'steam',{eye:.88,small:true,width:1.12,depth:.78});
  }
  const [a,b,y,top]=houses[key].at(-1);
  const small=top-y<2;
  zones.push(route('Мостик',a,b,y+.125,top-.12,a+Math.min(4.4,(b-a)*.78),a+Math.min(2.12,(b-a)*.35),
    {offset:key==='carrier'?11.72:0,width:small?1.32:2.38,depth:1.24,bridge:true,small,eye:Math.min(1.59,top-y-.58)}));
  return zones;
}

function enclose(scene,root,zone){
  const {left:a,right:b,lo,hi,offset:z,bottom:y,top:h,bridge}=zone;
  const u=Math.min(1,(h-y)/2.3),w=b-a,x=(a+b)/2,d=hi-lo;
  const f=fittings(scene,root,'Passage · '+zone.title);
  const wood='#a46a42';
  f.box(x,y-.13,(lo+hi)/2,w+.19,.23,d+.18,navy);
  f.box(x,h+.092,(lo+hi)/2,w+.19,.155,d+.14,cream);
  f.box(x,y-.061,(z+hi)/2,w,.12,hi-z,bridge?wood:'#426173');
  for(const end of [a-.052,b+.052]){
    f.box(end,(h+y)/2,(lo+hi)/2,.1,h-y,d+.1,steel);
    const at=end<a?end+.058:end-.058;
    const Z=(z+hi)*.5,H=1.94*u,sign=end<a?1:-1,face=at+sign*.084;
    f.box(at,y+H/2,Z,.08,H,1.05*u,navy);
    f.box(at,y+H/2,Z,.095,H-.15*u,.89*u,cream);
    for(const dy of [.21,.78])f.box(face,y+H*dy,Z-.44*u,.092,.13*u,.16*u,brass);
    f.box(face,y+H*.47,Z,.112,.085*u,.085*u,brass);
    f.box(face,y+H*.79,Z,.024,.19*u,.33*u,navy);
    f.box(face+sign*.018,y+H*.79,Z,.023,.105*u,.22*u,'#83b2bb');
    f.box(face,y+H*.1,Z,.024,.23*u,.82*u,steel);
    f.hoop(face,y+H*.47,Z,u*.39,.036*u,red);
    for(const dir of [-1,1])f.bar([face,y+H*.47-.145*u,Z-dir*.145*u],[face,y+H*.47+.145*u,Z+dir*.145*u],.014*u,red);
  }
  f.box(x,(h+y)/2,lo-.11,w,.01+h-y,.1,navy);
  if(!bridge)f.box(x,(h+y)/2,hi+.09,w,h-y,.17,cream);
  else{
    f.box(x,h-.087,hi+.06,w,.18,.18,navy);
    f.box(x,y+.51*u,hi+.06,w,1.02*u,.18,cream);
    f.box(x,y+u,hi-.032,w,.05,.22,wood);
  }
  f.box(x,y+.34*u,hi-.01,w,.68*u,.11,steel);
  f.box(x,y+.68*u,hi-.06,w,.055*u,.09,brass);
  for(const q of [hi-.21*u,z+.23*u])f.box(x,y+.006,q,w,.012,.05*u,brass);
  if(bridge){
    for(let q=z+.21;q<hi;q+=.21)f.box(x,y+.002,q,w,.007,.012,'#814429');
  }else{
    for(let X=a+.61;X<b;X+=1.46)f.box(X,y+.002,(hi+z)/2,.018,.007,hi-z-.44*u,steel);
  }
  for(const j of [0,1])f.pipe([a,h-.18*u,hi-(.3+.22*j)*u],[b,h-.18*u,hi-(.3+.22*j)*u],.064*u,j?red:steel);
  const count=Math.ceil(w/(bridge?1.27:3.74));
  for(let i=0;i<count;i++){
    const X=a+w*(i+.5)/count;
    f.box(X,(y+h)/2,hi-.072,.115*u,h-y,.18*u,navy);
    f.box(X,h-.047*u,(z+hi)/2,.12*u,.12*u,hi-z,steel);
    if(!bridge||i%3===0){
      const zz=(hi+z)*.5;
      f.box(X,h-.15*u,zz,.52*u,.13*u,.34*u,navy);
      f.box(X,h-.237*u,zz,.39*u,.081*u,.24*u,lamp);
      if(!bridge&&i%2===0&&w>4){
        f.hoop(X+.62*u,y+1.48*u,hi-.05,.45*u,.08*u,brass,'z');
        f.pipe([X+.62*u,y+1.48*u,hi-.043],[X+.62*u,y+1.48*u,hi-.067],.195*u,'#94b7b9');
      }
    }
  }
  return f.finish();
}

export async function makeWalkShip(scene,key,camera){
  const B=BABYLON;
  scene.useRightHandedSystem=true;
  scene.metadata={paintedIllustration:true,printShapes:true,graphicsQuality:'high',fleetExhibit:true};
  const light=sky(scene,camera);
  const root=shell(scene,key),bro=key==='cruiser';
  root.position.setAll(0);
  root.scaling.setAll(1);
  const inside=bro?buildSection(scene,root,{stairs:true,walk:true}):sectionFor(key,root);
  for(const m of inside.root.getChildMeshes()){
    if(m.material?.diffuseTexture instanceof B.DynamicTexture&&m.metadata?.visualOnly)m.isVisible=false;
  }
  const zones=routes(key,root);
  if(bro){
    inside.raised=false;
    inside.up=false;
    inside.update(0,true);
    inside.engineering.cycle.demand=true;
    inside.engineering.tracers.setEnabled(false);
    const f=fittings(scene,root,'Lift covers');
    f.box(-27,deck-.31,0,12.99,.62,11.69,steel);
    f.box(24,deck-.31,-7.7,4.19,.62,3.19,steel);
    f.finish();
    stairs(scene,root);
    await Promise.all(HANGAR_FLEET_BAYS.map(async ({variant,x,z})=>{
      const {meshes}=await B.SceneLoader.ImportMeshAsync('','assets/aircraft/',hangarFiles[variant],scene);
      const plane=meshes[0];
      plane.parent=root;
      plane.position.set(x,hangar+.034,z);
      plane.rotationQuaternion=B.Quaternion.RotationAxis(B.Axis.Y,-Math.PI/2);
      const shade=new B.TransformNode('Bay contact',scene);
      shade.parent=root;shade.position.set(x,hangar+.013,z);
      addGroundContact(shade,variant,8.5,12.5);
    }));
  }else{
    await Promise.all([root.deckAircraftReady,inside.root.hangarReady]);
    inside.update(0);
  }
  // Imported planes are children of either the ship or a cutaway bay.
  const overlays=zones.map(zone=>zone.outside||zone.full?null:enclose(scene,root,zone));
  const controls=shipControls(root,key,inside,light);
  const body=root.getChildMeshes().filter(m=>m.isVisible&&!m.isDescendantOf(inside.root)&&!overlays.includes(m));
  const obstacles=root.getChildMeshes().filter(m=>!overlays.includes(m));
  const catAtRest=bro&&inside.cat.body.position.clone();
  let active,elapsed=0;
  function enter(index){
    const zone=zones[index],open=zone.outside||zone.full;
    if(active?.life)active.life.root.setEnabled(false);
    if(bro){
      const cat=inside.cat.body;
      if(zone.title==='Кубрик')cat.position.set(-34.47,zone.bottom+1.53,-2.16);
      else cat.position.copyFrom(catAtRest);
    }
    for(const m of body)m.isVisible=open;
    inside.root.setEnabled(!zone.outside||bro);
    for(const [i,m] of overlays.entries())if(m)m.setEnabled(i===index);
    if(!zone.outside){
      zone.life??=cabinLife(root,key,zone);
      zone.life.root.setEnabled(true);
    }
    if(!zone.floor)zone.floor=walkFloor(zone,zone.life?[...obstacles,zone.life.furniture]:obstacles);
    controls.enter(zone);
    active=zone;
    return zone;
  }
  return {zones,enter,controls,update(dt){
    elapsed+=dt;
    active?.life?.update(elapsed);
    controls.update(dt);
    if(bro){
      inside.engineering.cycle.advance(dt);
      root.shafts.update(dt,inside.engineering.cycle.shaft);
      inside.bridge.wheel.rotation.z=3.1*root.shafts.helm.angle;
      inside.update(dt,false);
    }else inside.update(dt);
  },location(x){
    if(active.outside||active.bridge||bro)return active.title;
    const row=layouts[key].find(([a,b,y,top])=>x>a&&x<b&&active.bottom>y-.1&&active.bottom<top-.2);
    return names[row?.[4]]||active.title;
  }};
}
