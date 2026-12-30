import { makeSolid } from '../collisions.js?v=mission1';
import { buildGrainTender } from './harbourShips.js';
import { dressCottageRow } from './europeIslands.js';

export function finishes(scene) {
  if (scene.metadata.islandStationFinishes) return scene.metadata.islandStationFinishes;
  const materials = new Map();
  for (const [name, colour] of Object.entries({
    ivory:'#f1dfaa', blue:'#274b5d', red:'#ae4b33', glass:scene.metadata?.paintedIllustration?'#668c92':'#294450',
    alloy:'#7f8b88', ochre:'#c6974e', apron:'#63584b', grass:'#98a974',
    timber:'#957252', lamp:'#f6be63',
  })) {
    const paint = new BABYLON.StandardMaterial('islandStation_'+name,scene);
    paint.diffuseColor = BABYLON.Color3.FromHexString(colour).toLinearSpace();
    paint.specularColor.setAll(.045);
    paint.emissiveColor = paint.diffuseColor.scale(name==='lamp'?.90:.24);
    materials.set(name,paint);
  }
  if (!(scene.getEngine() instanceof BABYLON.NullEngine)) {
    const texture=new BABYLON.DynamicTexture('islandMownGrass',{width:256,height:64},scene,true);
    const ctx=texture.getContext();
    ctx.fillStyle='#8d9f64';ctx.fillRect(0,0,256,64);
    for(let x=0;x<256;x+=32){ctx.fillStyle=x%64?'#91a36f':'#a0ae75';ctx.fillRect(x,0,16,64);}
    ctx.fillStyle='#eddeb0';
    for(const edge of [9,241])for(const z of [23,31,39])ctx.fillRect(edge,z,6,2.5);
    for(let x=32;x<232;x+=24)for(const z of [3,59])ctx.fillRect(x,z,8,1.6);
    texture.update(false);
    materials.get('grass').diffuseColor.setAll(1);
    materials.get('grass').diffuseTexture=texture;
  }
  scene.metadata.islandStationFinishes=materials;
  return materials;
}

export function buildVillageMooringMast(scene, parent, position) {
  const B=BABYLON,paint=finishes(scene);
  const root=new B.TransformNode(parent.name+'MooringMast',scene);
  root.parent=parent;root.position.copyFrom(position);
  const make=(name,options,y,material)=>{
    const mesh=B.MeshBuilder.CreateCylinder(name,options,scene);
    mesh.parent=root;mesh.position.y=y;mesh.material=paint.get(material);
    mesh.receiveShadows=true;makeSolid(mesh);
    return mesh;
  };
  make('mooringFooting',{diameterTop:2.6,diameterBottom:3.3,height:2.2,tessellation:8},-.42,'ivory');
  make('mooringColumn',{diameterTop:.58,diameterBottom:1.75,height:11,tessellation:8},5.8,'blue');
  make('mooringGallery',{diameter:2.8,height:.38,tessellation:12},10,'ochre');
  make('mooringSwivelHead',{diameterTop:.6,diameterBottom:1.16,height:1.85,tessellation:12},11.7,'red');
  const lamp=B.MeshBuilder.CreateSphere('mooringHeadLight',{diameter:.6,segments:8},scene);
  lamp.parent=root;lamp.position.y=12.8;lamp.material=paint.get('lamp');lamp.isPickable=false;
  return root;
}

export function buildIslandStations(scene, island, spec) {
  const B=BABYLON, paint=finishes(scene), {group,generated}=island;
  const groups=new Map();
  const box=(ink,x,y,z,w,h,d,solid=false)=>{
    const part=B.MeshBuilder.CreateBox('islandStationPart',{width:w,height:h,depth:d},scene);
    part.position.set(x,y,z);
    const key=ink+solid;
    if(!groups.has(key)) groups.set(key,{ink,solid,pieces:[]});
    groups.get(key).pieces.push(part);
    return part;
  };
  const finish=(name,root)=>{
    for(const {ink,solid,pieces} of groups.values()){
      const mesh=B.Mesh.MergeMeshes(pieces,true,true);
      mesh.name=name+'_'+ink;mesh.parent=root;mesh.material=paint.get(ink);
      mesh.receiveShadows=true;mesh.isPickable=solid;
      if(solid)makeSolid(mesh);
    }
    groups.clear();
  };

  // A cliff quay is cantilevered from the leeward bank. The berth is outside the rock.
  const coast=spec.shore===0?1:-1;
  const x=spec.size[0]*.20;
  let reach=0;
  while(reach<spec.size[1]*1.75 && generated.contains(x,coast*(reach+1),.018)) reach++;
  const z=coast*(reach-8), y=generated.getHeight(x,z);
  const quay=new B.TransformNode('islandQuay_'+spec.name,scene);
  quay.parent=group;quay.position.set(x,y+.30,z);quay.rotation.y=coast<0?Math.PI:0;
  box('ivory',0,-.6,4.75,13,1.20,14.5,true);
  box('timber',0,-.38,18,26,.76,12,true);
  for(const side of [-1,1]){
    const strut=box('blue',side*4.8,-4.3,11,.72,.75,20,true);
    strut.rotation.x=-.37;
    box('blue',side*11.6,.57,23,.7,1.14,.68);
    box('red',side*10.5,1.9,15,.22,3.8,.23);
    box('lamp',side*10.5,3.85,15,.56,.37,.56);
    box('red',side*7.1,.74,18,2.7,1.48,3.15);
    box('ochre',side*6.2,1.9,17.9,1.4,.82,1.7);
  }
  box('ivory',4.1,1.6,2,3.4,3.25,4.7,true);
  box('red',4.1,3.28,2,4.2,.33,5.3);
  box('glass',4.1,2.05,4.37,2.45,.88,.12);
  if(scene.metadata?.paintedIllustration){
    for(const side of [-1,1]){
      box('blue',side*8.4,.18,21.8,1.17,.36,1.17);
      box('alloy',side*8.4,.54,21.8,.66,.48,.66);
      box('blue',side*8.4,.85,21.8,.94,.18,.94);
      for(let j=0;j<4;j++)box('timber',side*12.32,.42,14+j*2.35,.19,1.14,.17);
      box('ivory',side*12.32,1,17.54,.18,.16,7.36);
      box('blue',4.1+side*.53,2.05,4.46,.11,.95,.07);
      box('blue',4.1+side*1.52,1.53,4.39,.17,3.09,.16);
    }
    box('blue',4.1,2.69,4.61,3.69,.13,.71);
    for(let i=0;i<5;i++){
      const u=-4.7+(i%3)*1.58,h=.65+Math.floor(i/3)*1.31;
      box('ochre',u,h,16.3,1.53,1.29,1.46);
      for(const d of [-.54,.54])box('timber',u,h+d,16.3,1.54,.107,1.48);
      box('ivory',u,h+.13,17.04,.52,.34,.044);
      for(const d of [-.54,.54])box('blue',u+d,h,16.3,.08,1.33,1.52);
    }
  }
  finish('islandPacketQuay',quay);
  island.quay={root:quay,berth:new B.Vector3(0,0,28)};
  island.biomeLabel+=' · причал';

  const houses=new B.TransformNode('islandQuayCottages',scene);
  houses.parent=group;
  const cottages=[[-14,.55],[10,.67],[20,.49],[-19,.77]].map(([offset,along],i)=>({
    x:x+offset,z:z*along,ry:.21*Math.sin(i*1.7),redRoof:i%3!==1,
  })).filter(c=>generated.contains(c.x,c.z,.10) && (!spec.airstrip ||
    Math.abs(c.x)>spec.airstrip.length*.5+9 || Math.abs(c.z-spec.airstrip.z)>spec.airstrip.width*.5+8));
  if(cottages.length)dressCottageRow(scene,houses,cottages,generated.getHeight);

  if (!spec.airstrip) return;
  const {length,width,z:stripZ}=spec.airstrip;
  const strip=new B.TransformNode('islandGrassField_'+spec.name,scene);
  strip.parent=group;strip.position.set(0,generated.getHeight(0,stripZ)+.08,stripZ);
  const grass=box('grass',0,-.064,0,length,.128,width,true);
  const positions=grass.getVerticesData(B.VertexBuffer.PositionKind),uvs=[];
  for(let i=0;i<positions.length;i+=3)uvs.push(positions[i]/length+.5,positions[i+2]/width+.5);
  grass.setVerticesData(B.VertexBuffer.UVKind,uvs);
  for(const end of [-1,1]){
    box('red',end*(length*.5-4.5),.42,width*.5+.85,.72,.84,.72);
    box('lamp',end*(length*.5-4.5),.92,width*.5+.85,.51,.24,.52);
  }
  box('ivory',15,1.75,-width*.5-7.8,11,3.5,5.5,true);
  box('blue',15,3.61,-width*.5-7.8,11.9,.30,6.25);
  box('glass',15,1.98,-width*.5-4.99,6.9,.91,.14);
  box('red',-8,2.8,-width*.5-5.8,.21,5.60,.19);
  const wall=-width*.5-4.99;
  if(scene.metadata?.paintedIllustration){
    for(let i=-3;i<=3;i++)box('blue',15+i*1.1,1.98,wall+.11,.11,1.01,.12);
    for(const side of [-1,1]){
      box('blue',15+side*5.35,1.75,wall,.18,3.5,.15);
      box('glass',15+side*5.54,2.07,wall-2.65,.12,1.16,3.58);
    }
    box('red',10.63,1.27,wall+.02,1.25,2.54,.15);
    box('glass',10.63,1.86,wall+.12,1,.85,.10);
    box('blue',15,2.73,wall+.23,11.44,.15,.86);
    box('red',15,.28,wall,11,.42,.14);
    box('ivory',15,3.91,wall-2.79,11.6,.33,5.7);
    for(let j=0;j<5;j++){
      const d=.79-.092*j;
      box(j%2?'ivory':'red',-7.73+j*.54,5.52-.145*j,-width*.5-5.8,.57,d,d).rotation.z=-.26;
    }
  }else box('ochre',-6.9,5.23,-width*.5-5.8,2.25,.61,.58).rotation.z=-.28;
  finish('islandGrassRunway',strip);
  const axis=new B.Vector3(Math.cos(group.rotation.y),0,-Math.sin(group.rotation.y));
  island.landingZone={localPos:strip.position.clone(),radius:width*.46,heading:axis};
  island.runway={startX:-length*.5+5,endX:length*.5-5,centerZ:stripZ,halfWidth:width*.5};
  island.velocity=B.Vector3.Zero();
  island.biomeLabel+=' · лётное поле';
}

export function buildIslandPacketRoutes(scene, islands) {
  const B=BABYLON;
  const altitude=Math.max(...islands.map(i=>i.group.position.y))+120;
  return [
    ['Остров Уайт','Бичи-Хед','Дандженесс'],
    ['Мыс Ла-Аг','Барфлёр','Этрета','Дьеп'],
  ].map((names,index)=>{
    const land=names.map(name=>islands.find(island=>island.name===name));
    const stops=land.map(island=>island.quay);
    const boat=buildGrainTender(scene,finishes(scene));
    boat.name='channelIslandPacket'+index;
    boat.scaling.setAll(1.22);
    const legs=stops.map((stop,i)=>{
      const next=stops[(i+1)%stops.length];
      const point=(quay,height,distance)=>{
        const p=B.Vector3.TransformCoordinates(quay.berth.add(new B.Vector3(0,0,distance)),quay.root.computeWorldMatrix(true));
        if(height!==null)p.y=height;
        return p;
      };
      const a=point(stop,null,0),b=point(stop,altitude,92),c=point(next,altitude,92),d=point(next,null,0);
      const times=[a,b,c,d].slice(1).map((p,i)=>B.Vector3.Distance(p,[a,b,c][i])/46);
      return {base:[a,b,c,d],points:[a,b,c,d].map(p=>p.clone()),times,duration:7+times.reduce((n,t)=>n+t,0)};
    });
    const length=legs.reduce((n,l)=>n+l.duration,0);
    const service={boat,stops:legs.map(l=>l.points[0]),update(time){
      for(const [i,l] of legs.entries())for(let j=0;j<4;j++){
        const d=land[(i+Number(j>1))%land.length].drift;
        const p=l.points[j].copyFrom(l.base[j]);
        if(d)p.addInPlaceFromFloats(...d);
      }
      let t=(time+index*19)%length;
      let i=0;
      while(i<legs.length-1&&t>=legs[i].duration)t-=legs[i++].duration;
      const {points,times}=legs[i];
      let leg=0;
      t=Math.max(0,t-7);
      while(leg<2&&t>=times[leg])t-=times[leg++];
      const from=points[leg],to=points[leg+1],u=Math.min(1,t/times[leg]);
      service.clear=leg===1?1:leg===0?u*u:(1-u)**2;
      B.Vector3.LerpToRef(from,to,u,boat.position);
      boat.rotation.y=Math.atan2(to.z-from.z,from.x-to.x);
      boat.liftDrive.power=t===0?.27:.76;
    }};
    service.update(0);
    return service;
  });
}
