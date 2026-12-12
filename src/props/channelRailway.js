import {buildRailService} from './railwayTraffic.js';
import {installLiftPropellers} from './liftPropellers.js';
import {makeSolid} from '../collisions.js?v=mission1';
import {mountHyperboloid,mountShipFlak,mountTorpedoRack} from './navalFittings.js';

const SERVICES = [
  {name:'chalkCoastRail', stations:['Бичи-Хед','Дандженесс'], freight:false, phase:38},
  {name:'normandyRail', stations:['Этрета','Дьеп'], freight:true, phase:14},
  {name:'cotentinRail', stations:['Мыс Ла-Аг','Барфлёр'], freight:true, phase:26},
  {name:'seineRail', stations:['Барфлёр','Этрета'], freight:true, phase:59},
  {name:'picardyRail', stations:['Дьеп','Булонь-сюр-Мер'], freight:true, phase:80},
];

const stationSigns={
  'Бичи-Хед':'BEACHY HEAD','Дандженесс':'DUNGENESS','Этрета':'ÉTRETAT','Дьеп':'DIEPPE',
  'Мыс Ла-Аг':'LA HAGUE','Барфлёр':'BARFLEUR','Булонь-сюр-Мер':'BOULOGNE',
};

function stationPlaque(scene,line,station,stop,grade){
  const B=BABYLON;
  const key='stationPlaque_'+station;
  let paint=scene.getMaterialByName(key);
  if(!paint){
    paint=new B.StandardMaterial(key,scene);
    const texture=new B.DynamicTexture(key,{width:512,height:96},scene,true);
    const ctx=texture.getContext();
    ctx.fillStyle='#15364b';ctx.fillRect(0,0,512,96);
    ctx.strokeStyle=ctx.fillStyle='#ffedb9';ctx.lineWidth=4;ctx.strokeRect(6,6,500,84);
    if(scene.useRightHandedSystem){ctx.translate(512,0);ctx.scale(-1,1);}
    ctx.font='bold 64px Georgia';ctx.textAlign='center';ctx.fillText(stationSigns[station],256,70,464);
    texture.update();paint.diffuseTexture=texture;paint.specularColor.setAll(.09);paint.emissiveColor.setAll(.39);
  }
  const sign=B.MeshBuilder.CreatePlane(key,{width:4.7,height:.88},scene);
  sign.parent=line;sign.position.set(stop,4.27+stop*grade,-3.04);
  sign.rotation.set(0,Math.PI,-Math.atan(grade));
  sign.material=paint;sign.isPickable=false;
}

function approach(island, other) {
  const B = BABYLON;
  const matrix = island.group.computeWorldMatrix(true);
  const inverse = B.Matrix.Invert(matrix);
  const direction = B.Vector3.TransformCoordinates(other.group.position, inverse);
  direction.y = 0;
  direction.normalize();
  const {contains,getHeight} = island.generated;
  let reach = 0;
  while (reach < island.radius*1.7 && contains(direction.x*(reach+2),direction.z*(reach+2),.025)) reach += 2;
  const start = Math.max(16, reach*.49-10);
  const ground = (x,z) => {
    const local=B.Vector3.TransformCoordinates(new B.Vector3(x,island.group.position.y,z),inverse);
    return contains(local.x,local.z,.005) ? getHeight(local.x,local.z)+island.group.position.y : null;
  };
  const point = B.Vector3.TransformCoordinates(direction.scale(start),matrix);
  return {point, bank:reach-start, ground};
}

export function buildChannelRailways(scene, headlands) {
  const B = BABYLON;
  const paint = (name,hex,metallic=.04) => {
    const mat = new B.StandardMaterial(name,scene);
    mat.diffuseColor = B.Color3.FromHexString(hex).toLinearSpace();
    mat.specularColor.setAll(metallic);
    mat.emissiveColor = mat.diffuseColor.scale(.22);
    return mat;
  };
  const bed = paint('channelRailBallast','#867158');
  const timber = paint('channelRailTimber','#755541');
  const track = paint('channelRailSteel','#afbec0',.24);
  const iron = paint('channelRailTrusses','#344e52',.08);
  const oxide = paint('channelRailWebbing','#984d36');
  const limestone = paint('channelStationMasonry','#dab88b');
  const canopy = paint('channelStationCanopy','#426469');
  const lamp = paint('channelRailSignal','#d18f39');
  lamp.emissiveColor.set(.55,.25,.05);

  return SERVICES.flatMap(({name,stations,freight,phase})=>{
    const [west,east] = stations.map(station=>headlands.find(island=>island.name===station));
    if (!west || !east) return [];
    const a = approach(west,east), b = approach(east,west);
    const vector = b.point.subtract(a.point);
    vector.y = 0;
    const length = vector.length();
    vector.normalize();
    const heading = Math.atan2(-vector.z,vector.x);
    const basis = new B.Vector3(-vector.z,0,vector.x);
    const at = (x,z) => a.point.add(vector.scale(x)).addInPlace(basis.scale(z));
    const stationHeight = (end, offset, sign) => {
      let height = end.point.y;
      for (let x=0;x<=end.bank;x+=4)for(const z of [-5,0,5]) {
        const p=at(offset+sign*x,z);
        const terrain=end.ground(p.x,p.z);
        if (terrain!==null) height=Math.max(height,terrain);
      }
      return height+.68;
    };
    let endY = stationHeight(b,length,-1);
    a.point.y = stationHeight(a,0,1);
    const riseLimit=length*.048;
    a.point.y=Math.max(a.point.y,endY-riseLimit);
    endY=Math.max(endY,a.point.y-riseLimit);
    // Clear both shoulders of the track across the whole approach.
    let lift=0;
    for(const [end,offset,sign] of [[a,0,1],[b,length,-1]]){
      for(let step=0;step<=end.bank+7;step+=2)for(const z of [-2.25,0,2.25]){
        const x=offset+sign*step,p=at(x,z),terrain=end.ground(p.x,p.z);
        if(terrain!==null){
          const level=a.point.y+(endY-a.point.y)*x/length;
          lift=Math.max(lift,terrain+.48-level);
        }
      }
    }
    a.point.y+=lift;endY+=lift;
    const grade = (endY-a.point.y)/length;
    const run=Math.max(44,length*.17);
    const from=25, to=length-16;
    const {line,vehicle,update}=buildRailService(scene,a.point,heading,1,freight,false,
      {name,phase,grade,run,start:from,distance:to-from});

    const batches = new Map();
    function beam(material,x,y,z,width,height,depth,pitch=Math.atan(grade)) {
      const part=B.MeshBuilder.CreateBox('railSection',{width,height,depth},scene);
      part.position.set(x,y+x*grade,z);part.rotation.z=pitch;
      if(!batches.has(material))batches.set(material,[]);
      batches.get(material).push(part);
    }
    function spar(material,x0,y0,x1,y1,z,thickness) {
      const dx=x1-x0,dy=y1-y0+dx*grade;
      beam(material,(x0+x1)/2,(y0+y1)/2,z,Math.hypot(dx,dy),thickness,thickness,Math.atan2(dy,dx));
    }
    const gradeScale=Math.hypot(1,grade);
    const gapStart=a.bank, gapEnd=length-b.bank;
    const divisions=[0,gapStart];
    const spans=Math.ceil((gapEnd-gapStart)/60);
    for(let i=1;i<=spans;i++)divisions.push(gapStart+(gapEnd-gapStart)*i/spans);
    divisions.push(length);
    const rotors=[];
    for(let i=1;i<divisions.length;i++){
      const start=divisions[i-1], end=divisions[i], span=end-start, mid=(start+end)/2;
      const bridge=i>1&&i<divisions.length-1;
      beam(bed,mid,.18,0,span*gradeScale,.94,bridge?6.0:4.1);
      for(let x=start+1.05;x<end-.55;x+=2.12)beam(timber,x,.73,0,.51,.18,3.33);
      for(const z of [-1,1])beam(track,mid,.92,z,span*gradeScale,.20,.152);
      if (bridge) {
        const bays=Math.ceil(span/7.5);
        for(const z of [-2.96,2.96]){
          spar(iron,start,-2.8,end,-2.8,z,.42);
          spar(iron,start,.72,end,.72,z,.34);
          for(let n=0;n<bays;n++){
            const x=start+n*span/bays,next=start+(n+1)*span/bays;
            // The heavier outer strap overlaps the thinner opposing web.
            spar(oxide,x,-2.8,(x+next)/2,.72,z,.32);
            spar(iron,(x+next)/2,.72,next,-2.8,z,.22);
          }
        }
        rotors.push({x:mid,y:mid*grade-6.3,offset:4.65,radius:3.12,anchorY:mid*grade-2.65,anchorZ:2.92});
      } else {
        const bank=i===1?a:b;
        for(let x=start+4;x<end-2;x+=8.5){
          const p=at(x,0),ground=bank.ground(p.x,p.z);
          if(ground===null)continue;
          const height=a.point.y+x*grade-ground-.21;
          if(height>.45)beam(limestone,x,-.29-height*.5,0,2.6,height,3.8,0);
        }
      }
      // Batch each span independently so culling works down the length of the line.
      for(const [mat,parts] of batches){
        const mesh=B.Mesh.MergeMeshes(parts,true,true);
        mesh.name=name+'Span'+i+'_'+mat.name;mesh.material=mat;mesh.parent=line;
        mesh.isPickable=false;mesh.receiveShadows=true;mesh.freezeWorldMatrix();
        if(mat===bed || mat===iron || mat===limestone)makeSolid(mesh);
      }
      batches.clear();
    }
    for(const [index,stop] of [from,to].entries()){
      const end=index?b:a;
      const p=at(stop,-4.0), ground=end.ground(p.x,p.z) ?? end.point.y;
      const footing=Math.max(.62,a.point.y+stop*grade+1.38-ground);
      beam(limestone,stop,1.38-footing*.5,-4.22,23,footing,3.4);
      beam(canopy,stop,4.55,-4.63,18.2,.27,2.92);
      for(const dx of [-8.4,0,8.4]){
        beam(iron,stop+dx,2.9,-5.48,.20,2.99,.20);
        if(dx)beam(lamp,stop+dx,4.08,-3.51,.32,.18,.31);
      }
      if(scene.metadata?.paintedIllustration && !(scene.getEngine() instanceof B.NullEngine)){
        // Glazed ticket office, valance, benches and platform coping.
        beam(iron,stop,4.39,-3.15,18.3,.28,.16);
        beam(oxide,stop,4.56,-3.14,18.4,.11,.14);
        beam(limestone,stop,1.43,-2.62,23,.105,.28);
        for(let i=-8;i<=8;i++)beam(iron,stop+i,4.735,-4.62,.063,.12,3);
        beam(limestone,stop,2.84,-5.24,5.94,2.93,1.77);
        beam(oxide,stop,1.68,-4.32,6.1,.55,.13);
        beam(iron,stop,3.18,-4.33,5.58,1.33,.16);
        beam(timber,stop,2.55,-4.14,5.84,.13,.48);
        for(let i=-3;i<=3;i++)beam(limestone,stop+i*.91,3.18,-4.2,.085,1.48,.10);
        beam(limestone,stop,3.48,-4.18,5.62,.071,.11);
        for(const dir of [-1,1]){
          const x=stop+dir*5.7;
          beam(timber,x,1.88,-4.95,3.25,.13,.69);
          beam(timber,x,2.29,-5.24,3.25,.41,.13);
          for(const d of [-1,1])beam(iron,x+d*1.35,1.63,-4.95,.13,.51,.59);
          spar(iron,stop+dir*8.4,3.42,stop+dir*7.35,4.36,-5.48,.16);
        }
        stationPlaque(scene,line,stations[index],stop,grade);
      }
      const signal=stop+(index?-13.0:13.0);
      beam(iron,signal,1.75,3.08,.18,3.21,.18);
      beam(oxide,signal+.51,3.22,3.08,1.14,.22,.12,.24);
      beam(lamp,signal,2.87,3.04,.24,.25,.21);
    }
    for(const [mat,parts] of batches){
      const mesh=B.Mesh.MergeMeshes(parts,true,true);
      mesh.name=name+'_'+mat.name;mesh.parent=line;mesh.material=mat;
      mesh.isPickable=false;mesh.receiveShadows=true;mesh.freezeWorldMatrix();
      if(mat===limestone || mat===canopy)makeSolid(mesh);
    }
    installLiftPropellers(line,rotors,{mount:iron,blade:timber},{cowled:true});
    const stops = [from,to].map(x=>{const point=at(x,0);point.y+=x*grade;return point;});
    return [{name,line,vehicle,update,stationNames:stations,stations:stops,length,grade,from,to,phase,run}];
  });
}

export function buildChannelCableService(scene,headlands){
  const B=BABYLON;
  const stops=['Дандженесс','Дувр'].map(name=>headlands.find(island=>island.name===name));
  const wire=new B.StandardMaterial('channelCableIron',scene);
  wire.diffuseColor=B.Color3.FromHexString('#4b4f48').toLinearSpace();wire.specularColor.setAll(.08);
  const timber=new B.StandardMaterial('channelFerryTimber',scene);
  timber.diffuseColor=B.Color3.FromHexString('#c27a46').toLinearSpace();timber.emissiveColor=timber.diffuseColor.scale(.35);
  const enamel=new B.StandardMaterial('channelFerryEnamel',scene);
  enamel.diffuseColor=B.Color3.FromHexString('#255f68').toLinearSpace();enamel.emissiveColor=enamel.diffuseColor.scale(.27);
  const ends=stops.map((island,i)=>{
    const other=stops[1-i],{point,bank}=approach(island,other);
    const outbound=other.group.position.subtract(island.group.position);
    outbound.y=0;outbound.normalize();
    // Set the platforms at the edge. The load clears the coastal slope as it leaves.
    point.addInPlace(outbound.scale(Math.max(0,bank-9)));
    const local=B.Vector3.TransformCoordinates(point,B.Matrix.Invert(island.group.computeWorldMatrix(true)));
    point.y=island.group.position.y+island.generated.getHeight(local.x,local.z);
    return point;
  });
  const axis=ends[1].subtract(ends[0]);axis.y=0;const distance=axis.length();axis.normalize();
  const right=new B.Vector3(-axis.z,0,axis.x),heading=Math.atan2(-axis.z,axis.x);
  const sag=u=>4*u*(1-u);
  const shores=headlands.map(island=>({island,inverse:B.Matrix.Invert(island.group.computeWorldMatrix(true))}));
  let rise=0;
  for(let i=0;i<=64;i++){
    const u=i/64;
    for(const width of [-4,0,4]){
      const p=B.Vector3.Lerp(ends[0],ends[1],u).addInPlace(right.scale(width));
      for(const {island,inverse} of shores){
        const q=B.Vector3.TransformCoordinates(p,inverse);
        if(island.generated.contains(q.x,q.z)){
          rise=Math.max(rise,island.generated.getHeight(q.x,q.z)-q.y+7*sag(u));
        }
      }
    }
  }
  const box=(root,name,material,[x,y,z],[width,height,depth],solid=false)=>{
    const mesh=B.MeshBuilder.CreateBox(name,{width,height,depth},scene);
    mesh.parent=root;mesh.position.set(x,y,z);mesh.material=material;
    if(solid)makeSolid(mesh);
    return mesh;
  };
  const generators=[];
  let defense;
  for(const [i,ground] of ends.entries()){
    const root=new B.TransformNode('channelCableTerminal'+i,scene);
    root.position.copyFrom(ground);root.rotation.y=heading;
    box(root,'cableTerminalLanding',timber,[0,3.35+rise,0],[13,1.5,10],true);
    box(root,'cableStationWinchHouse',enamel,[i?5:-5,7.1+rise,-7.6],[4,6,5],true);
    for(const side of [-1,1])box(root,'cablePortalColumn',wire,[0,(rise+17)*.5,side*5],[1.6,rise+29,1.45],true);
    box(root,'cablePortalCrossarm',wire,[0,22.5+rise,0],[2.45,.8,13],true);
    {
      const tower=new B.TransformNode('channelWindGenerator'+i,scene);
      tower.parent=root;tower.position.set(2,0,13.7);
      box(tower,'windGeneratorFooting',enamel,[0,1.2,0],[6,2.4,6],true);
      for(const x of [-1.8,1.8])for(const z of [-1.8,1.8]){
        const foot=new B.Vector3(x,2.4,z),top=new B.Vector3(x*.35,21,z*.35);
        const leg=B.MeshBuilder.CreateTube('windGeneratorLatticeLeg',{path:[foot,top],radius:.18,tessellation:5},scene);
        leg.parent=tower;leg.material=wire;
      }
      for(const y of [5,10,15,20])box(tower,'windGeneratorBrace',wire,[0,y,0],[3.7-y*.10,.22,3.7-y*.10]);
      const turbineHead=new B.TransformNode('windGeneratorYaw',scene);
      turbineHead.parent=tower;turbineHead.position.y=21.4;
      box(turbineHead,'windGeneratorNacelle',enamel,[0,0,-.85],[1.1,1,2.4]);
      box(turbineHead,'windGeneratorTail',timber,[0,.58,-3.1],[.18,1.15,2.4]);
      const turbineRotor=new B.TransformNode('windGeneratorRotor',scene);
      turbineRotor.parent=turbineHead;turbineRotor.position.z=.8;
      const sails=[];
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4;
        const blade=box(null,'windGeneratorSail',timber,[-Math.sin(angle)*2.59,Math.cos(angle)*2.59,0],[.72,4.25,.12]);
        blade.rotation.set(0,.25,angle);
        sails.push(blade);
      }
      const rotorMesh=B.Mesh.MergeMeshes(sails,true,true);
      rotorMesh.parent=turbineRotor;rotorMesh.material=timber;
      generators.push({turbineHead,turbineRotor});
    }
    if(i===1){
      defense=root;
      mountShipFlak(root,[0,4.5+rise,-9.5],{scale:.92,twin:true,gallery:true});
      mountTorpedoRack(root,[1.2,4.62+rise,8],{count:2,scale:1.0,yaw:-Math.PI/2});
      mountHyperboloid(root,[-5.6,4.08+rise,3.1]);
    }
  }
  const point=(u,z=0,extra=0)=>B.Vector3.Lerp(ends[0],ends[1],u)
    .addInPlace(right.scale(z)).addInPlaceFromFloats(0,22.2+rise-7*sag(u)+extra,0);
  const wires=[];
  for(const [offset,y,diameter] of [[-1,0,.22],[1,0,.22],[-5,2,.13],[5,2,.13]]){
    const path=Array.from({length:25},(_,i)=>point(i/24,offset,y));
    const cable=B.MeshBuilder.CreateTube('channelSpanWire',{path,radius:diameter,tessellation:5},scene);
    wires.push(cable);
  }
  const span=B.Mesh.MergeMeshes(wires,true,true);span.name='channelCableAndPowerSpan';span.material=wire;makeSolid(span);
  const cabin=new B.TransformNode('channelCableFerry',scene);cabin.rotation.y=heading;
  box(cabin,'ferryFloor',enamel,[0,0,0],[9,.8,4.2],true);
  for(const side of [-1,1]){
    box(cabin,'ferrySideWall',timber,[0,1.5,side*1.95],[9,2.2,.26],true);
    box(cabin,'ferryRail',wire,[0,2.6,side*1.95],[9,.09,.11]);
    box(cabin,'ferrySuspender',wire,[side*2.5,9.1,0],[.24,17.4,.26]);
  }
  box(cabin,'ferryCabin',enamel,[-2.8,1.75,0],[3.2,3.4,3.6],true);
  box(cabin,'ferryCabinRoof',timber,[-2.9,3.52,0],[3.6,.28,4]);
  box(cabin,'ferryYoke',wire,[0,17.9,0],[5.8,.43,2.6]);
  const crates=Array.from({length:3},(_,i)=>box(cabin,'ferryFreight'+i,timber,[i*1.35-.35,.92,i%2*.85],[1.05,1.03,1.2]));
  const crossing=distance/13,leg=crossing+12,cycle=leg*2;
  const dockStock=[6,6],delivered=[0,0];
  let lastTime=0,serviceTime=0,event=0,cargo=0,charge=1;
  const fairWind=new B.Vector3(8,0,0);
  const route={ends,cabin,defense,power:1,manifest:'Ящики для Дувра',state:'погрузка',delivered,
    positionAt:u=>point(u,0,-17.7),
    update(time,wind=fairWind,otherWind=wind){
      const dt=Math.max(0,time-lastTime);
      lastTime=time;
      let output=0;
      [wind,otherWind].forEach((stream,i)=>{
        const speed=Math.hypot(stream.x,stream.z),{turbineHead,turbineRotor}=generators[i];
        output+=.5*Math.min(1.3,(speed/8)**2);
        turbineHead.rotation.y=Math.atan2(stream.x,stream.z)-heading;
        turbineRotor.rotation.z+=dt*.54*speed;
      });
      charge=Math.max(0,Math.min(1,charge+dt*(output-.40)*.036));
      route.power=Math.min(1,.60*charge+.42*output);
      serviceTime+=dt*Math.min(1,route.power+.40);
      while(Math.floor(event/2)*leg+6*(event%2)<=serviceTime){
        const dock=Math.floor(event/2)%2;
        if(event%2===0){
          delivered[dock]+=cargo;
          cargo=0;
          dockStock[dock]=Math.min(8,dockStock[dock]+2);
        }else{
          cargo=Math.min(3,dockStock[dock]);dockStock[dock]-=cargo;
        }
        event++;
      }
      const clock=serviceTime%cycle,returning=clock>=leg;
      const legTime=clock%leg,u=Math.max(0,(legTime-12)/crossing);
      const eased=u*u*(3-2*u);
      cabin.position.copyFrom(route.positionAt(returning?1-eased:eased));
      route.manifest=cargo?`${returning?'Запчасти':'Консервы'} · ${cargo} ящ.`:'Порожний';
      route.state=legTime<6?'разгрузка':legTime<12?'погрузка':'в пути';
      crates.forEach((crate,i)=>crate.setEnabled(i<cargo&&legTime>=6+i*1.4));
    }};
  route.update(0);
  return route;
}
