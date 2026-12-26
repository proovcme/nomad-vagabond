import {dressChannel} from './channel1938.js';
import {buildCarrierGroup} from './carrierGroup.js';
import {buildFreightQuays,updateFreightQuays} from './freightQuays.js';
import {buildHarbourShips} from './harbourShips.js';
import { PortLedger } from '../portLedger.js';
import { buildAirfields, updateShuttle } from './airfields.js';
import { makeSolid } from '../collisions.js?v=mission1';
import { installThrustPropellers } from './liftPropellers.js';
import {buildExperimentalAircraft,updateExperimentalAircraft} from './experimentalAircraft.js';
import {orbitRoute,shuttleRoutes} from '../flightRoutes.js';
import {applyServiceFinish} from './serviceFinish.js';
// The observer also needs the moving ship's frame at the end of a flight.
export function carrierPose({ports,side,axis},time,position){
  const c=Math.cos(time*.009),s=Math.sin(time*.009);
  BABYLON.Vector3.LerpToRef(ports[0],ports[1],.5,position);
  position.addInPlaceFromFloats(side.x*(315+65*c)+axis.x*168*s,154+side.y*(315+65*c)+axis.y*168*s,
    side.z*(315+65*c)+axis.z*168*s);
  return Math.atan2(axis.z*168*c-side.z*65*s,side.x*65*s-axis.x*168*c);
}

// Civil traffic uses -Z as its nose, matching the playable aircraft.
export class AirLine {
  constructor(scene, industrial, forest, shadowGenerator) {
    const B=BABYLON;
    const materials=new Map();
    const paint=(name,hex,metallic=.12)=>{
      const m=new B.PBRMaterial('line_'+name,scene);
      m.albedoColor=B.Color3.FromHexString(hex).toLinearSpace();
      m.roughness=.73; m.metallic=metallic; m.backFaceCulling=false;
      materials.set(name,m);
    };
    paint('ivory','#f1e5cc'); paint('blue','#334e65'); paint('red','#c44933');
    paint('glass','#355660',.19); paint('alloy','#adb09f',.42); paint('ochre','#c9964f');
    materials.get('blue').roughness=.89;
    materials.get('blue').specularIntensity=.48;
    for(const name of ['feeder','envelope']){
      paint(name,'#ffffff',name==='envelope'?.05:.19);
      const texture=new B.Texture('./assets/textures/nomad/airline-'+name+'.webp',scene,false,false);
      materials.get(name).albedoTexture=texture;
    }
    paint('apron','#565c59');
    paint('duralumin','#a8b1a9',.32);
    paint('expressBlue','#235b8b');
    paint('expressGold','#d8a148');
    paint('cowling','#514e47',.33);
    paint('tyre','#272f33');
    paint('windowFrame','#a29470',.17);
    applyServiceFinish(materials.get('duralumin'),{
      kind:'plane',panels:[2.36,1.92],repair:[3.2,-.20,.90],patchSize:[1.62,.89],tile:3,metal:.53,wear:.85,
    });
    applyServiceFinish(materials.get('feeder'),{
      kind:'plane',panels:[1.85,1.33],repair:[1.18,-.18,.54],patchSize:[1.24,.74],tile:3,wear:.87,
    });
    applyServiceFinish(materials.get('envelope'),{
      kind:'cloth',panels:[9.8,2.7],repair:[40,1.9,4.4],patchSize:[5.15,3.6],tile:2,wear:.58,wing:20,
    });
    this.ledger=new PortLedger();
    this.harbourShips=buildHarbourShips(scene,shadowGenerator);
    this.fields=buildAirfields(scene,[industrial,forest],materials);
    let batches=new Map();
    const part=(m,ink,x=0,y=0,z=0)=>{
      m.position.set(x,y,z);
      if(!batches.has(ink))batches.set(ink,[]);
      batches.get(ink).push(m); return m;
    };
    const finish=(root,solidInks=[])=>{
      for(const [ink,meshes] of batches){
        const m=B.Mesh.MergeMeshes(meshes,true,true); m.name=root.name+'_'+ink;
        m.parent=root;m.material=materials.get(ink);m.receiveShadows=true;m.isPickable=false;
        if(solidInks.includes(ink))makeSolid(m);
      }
      batches=new Map();
    };
    const beam=(a,b,width,ink)=>{
      const v=B.Vector3.FromArray(a),w=B.Vector3.FromArray(b),d=w.subtract(v);
      const mid=v.add(w).scale(.5);
      const m=part(B.MeshBuilder.CreateCylinder('strut',{diameter:width,height:d.length(),tessellation:7},scene),ink,mid.x,mid.y,mid.z);
      m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,d.normalize(),new B.Quaternion());
    };
    const skin=(paths,ink,x=0,y=0,z=0,opening=null)=>{
      const n=paths[0].length,points=[],uv=[],indices=[],normals=[];
      for(const [i,ring] of paths.entries()){
        for(let j=0;j<=n;j++){
          points.push(...ring[j%n].asArray());uv.push(i/(paths.length-1),j/n);
          if(i && j && !opening?.(i,j)){
            const a=i*(n+1)+j,b=a-(n+1);
            indices.push(a,b,b-1,a,b-1,a-1);
          }
        }
      }
      B.VertexData.ComputeNormals(points,indices,normals);
      const mid=Math.floor(paths.length/2),center=paths[mid].reduce((v,p)=>v.addInPlace(p),B.Vector3.Zero()).scale(1/n);
      const normal=B.Vector3.FromArray(normals,3*mid*(n+1));
      if(B.Vector3.Dot(normal,paths[mid][0].subtract(center))<0){
        for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
        B.VertexData.ComputeNormals(points,indices,normals);
      }
      const mesh=new B.Mesh('formedSkin',scene),data=new B.VertexData();
      Object.assign(data,{positions:points,indices,normals,uvs:uv});data.applyToMesh(mesh);
      return part(mesh,ink,x,y,z);
    };
    const hull=(stations,ink,x=0,y=0,z=0)=>{
      const rings=stations.map(([at,wide,tall,base=0])=>Array.from({length:24},(_,i)=>{
        const a=(i-6)*Math.PI/12;return new B.Vector3(wide*Math.cos(a),base+tall*Math.sin(a),at);
      }));
      return skin(rings,ink,x,y,z);
    };
    const foil=(span,chord,sweep,ink,x,y,z)=>{
      const section=[[0,0],[.13,.075],[.38,.105],[.73,.065],[1,0],[.65,-.033],[.2,-.042]];
      const rows=[[-1,.10],[-.93,.42],[-.67,.75],[-.19,1],[.19,1],[.67,.75],[.93,.42],[1,.10]];
      return skin(rows.map(([f,k])=>section.map(([u,v])=>new B.Vector3(f*span/2,v*k*chord+.035*Math.abs(f)*span,(u-.32)*chord*k+sweep*Math.abs(f)))),ink,x,y,z);
    };
    const box=(ink,x,y,z,w,h,d)=>part(B.MeshBuilder.CreateBox('fitting',{width:w,height:h,depth:d},scene),ink,x,y,z);
    this.carrierGroup=buildCarrierGroup(scene,shadowGenerator);
    this.quays=buildFreightQuays(scene,this.fields,materials);
    this.planes=[];
    const expressBody=[
      [-10.4,.12,.24,-.18],[-9.5,.82,.61,.08],[-8.1,1.19,1.01,.08],[-6.5,1.37,1.39,.01],
      [-4.6,1.44,1.47,0],[-1.8,1.45,1.47,0],[1.2,1.43,1.41,0],[4.1,1.19,1.20,-.02],
      [6.5,.91,.92,-.02],[8.4,.49,.53,.01],[10.3,.065,.11,.07]
    ];
    const feederBody=[
      [-6.76,.33,.37,-.30],[-5.8,.59,.61,-.04],[-4.9,.73,.77,-.01],[-3.5,.95,1.13,.10],
      [-1.68,.97,1.29,.10],[.1,.87,1.12,.08],[2.02,.702,.895,.111],[3.03,.611,.763,.132],
      [4.6,.45,.53,.18],[6.1,.22,.30,.20],[7,.03,.06,.22]
    ];
    const shellPoint=(section,angle,padding=0)=>{
      const [z,w,h,y]=section,oval=(angle)=>Math.sign(angle)*Math.abs(angle)**.72;
      return new B.Vector3((w+padding)*oval(Math.cos(angle)),y+(h+padding)*oval(Math.sin(angle)),z);
    };
    const paintPanel=(stations,a,b,z0,z1,ink,offset)=>{
      const samples=[z0,...stations.map(s=>s[0]).filter(z=>z>z0&&z<z1),z1];
      const shape=samples.map(z=>{
        const high=stations.findIndex(q=>q[0]>=z),left=stations[Math.max(0,high-1)],right=stations[high];
        const w=(z-left[0])/Math.max(.001,right[0]-left[0]);
        const station=[z,...left.slice(1).map((v,i)=>v+(right[i+1]-v)*w)];
        return Array.from({length:8},(_,i)=>shellPoint(station,a+(b-a)*i/7,offset));
      });
      const positions=shape.flatMap(row=>row.flatMap(v=>v.asArray())),indices=[],normals=[];
      const uvs=shape.flatMap((row,i)=>row.flatMap((_,k)=>[i/(shape.length-1),k/7]));
      for(let i=1;i<shape.length;i++)for(let k=1;k<8;k++){
        const v=i*8+k;indices.push(v,v-1,v-8,v-1,v-9,v-8);
      }
      B.VertexData.ComputeNormals(positions,indices,normals);
      const m=new B.Mesh('airframeGlazing',scene),vd=new B.VertexData();
      Object.assign(vd,{positions,indices,normals,uvs});vd.applyToMesh(m);part(m,ink,0,0,0);
    };
    for(let i=0;i<2;i++){
      const express=i===0,root=new B.TransformNode(express?'passengerExpress':'passengerFeeder',scene);
      const stations=express?expressBody:feederBody,skinRows=express?144:48;
      const sheet=express?'duralumin':'feeder';
      const rows=stations.map(section=>Array.from({length:skinRows},(_,j)=>{
        const angle=j*Math.PI*2/skinRows-Math.PI/2;
        return shellPoint(section,angle,express?.013*Math.cos(36*angle):0);
      }));
      skin(rows,sheet,0,0,0,express?null:(row,col)=>row===7&&col>6&&col<=15);
      foil(express?25:15.8,express?5.0:3.0,express?1.6:1.13,express?'duralumin':'ivory',0,-.83,-1.76);
      foil(express?9.0:6.05,express?2.95:2.19,1.2,express?'duralumin':'red',0,.15,express?7.48:5.24);
      const fin=foil(express?5.82:4.32,express?3.65:2.77,.83,express?'expressBlue':'red',0,express?1.85:1.28,express?7.7:5.56);
      fin.rotation.z=Math.PI/2;fin.scaling.x=.84;
      for(const side of [-1,1]){
        const sideAngle=a=>side>0?a:Math.PI-a;
        const [z0,z1]=express?[-8.35,-6.50]:[-4.95,-3.46];
        paintPanel(stations,sideAngle(.32),sideAngle(1.00),z0,z1,'windowFrame',.026);
        paintPanel(stations,sideAngle(.39),sideAngle(.93),z0+.13,z1-.14,'glass',.054);
        for(let pane=0;pane<(express?7:3);pane++){
          const z=express?-4.6+pane*1.24:-2.85+pane*.89;
          paintPanel(stations,sideAngle(.17),sideAngle(.56),z,z+(express?.74:.62),'windowFrame',.027);
          paintPanel(stations,sideAngle(.223),sideAngle(.505),z+.073,z+(express?.66:.54),'glass',.051);
        }
        if(express){
          paintPanel(stations,sideAngle(-.43),sideAngle(-.07),-8.0,8.3,'expressBlue',.031);
          paintPanel(stations,sideAngle(-.07),sideAngle(-.018),-8.0,8.3,'expressGold',.031);
        }
        const lat=side*(express?3.36:1.99),gearY=express?-1.67:-1.43;
        beam([lat*.74,-.73,-2.4],[lat,gearY,-1.56],express?.17:.106,'alloy');
        beam([lat*.79,-.73,-.82],[lat,gearY,-1.56],.11,'cowling');
        for(const [diam,thickness,ink,offset] of [[.81,.27,'tyre',0],[.36,.306,'alloy',.01]]){
          const wheel=part(B.MeshBuilder.CreateCylinder('landingWheel',{diameter:diam,height:thickness,tessellation:20},scene),
            ink,lat+side*offset,gearY,-1.56);
          wheel.rotation.z=Math.PI/2;
        }
        if(!express)hull([[-.75,.03,.12],[-.50,.27,.38],[-.17,.30,.46],[.22,.28,.38],[.7,.17,.24],[1.01,.025,.056]],'red',lat,gearY+.12,-1.56);
      }
      const hubs=[];
      for(const [x,y,z,r] of express?[[-4.6,-.64,-3.45,1.09],[4.6,-.64,-3.45,1.09],[0,-.22,-10.22,1.00]]:[[0,-.30,-6.57,.79]]){
        const sections=[[-.71,.12*r,.12*r],[-.64,.70*r,.70*r],[-.43,.95*r,.95*r],[.01,1*r,1*r],[.48,.92*r,.92*r],[1.55,.28*r,.31*r],[1.90,.05,.05]];
        hull(sections,express?'expressBlue':'red',x,y,z);
        hull([[-.738,.10*r,.10*r],[-.724,.72*r,.72*r],[-.58,.78*r,.78*r],[-.53,.73*r,.73*r]],'cowling',x,y,z);
        for(let a=0;a<9;a++){
          const angle=a*Math.PI*2/9;
          const dx=Math.cos(angle),dy=Math.sin(angle);
          beam([x+dx*.24*r,y+dy*.24*r,z-.752],[x+dx*.62*r,y+dy*.62*r,z-.745],.18*r,'alloy');
        }
        const hub=new B.TransformNode('airlinePropeller',scene);hub.parent=root;hub.position.set(x,y,z-.91);
        const blades=[];
        for(let a=0;a<3;a++){
          const blade=B.MeshBuilder.CreateRibbon('formedPropeller',{pathArray:[
            [[.15,-.10,0],[.7,-.13,.04],[1.22,-.12,.06],[1.61,-.02,.08]],[[.15,.13,-.02],[.7,.17,-.037],[1.22,.13,.01],[1.64,.039,.07]]
          ].map(row=>row.map(p=>B.Vector3.FromArray(p).scale(r)))},scene);
          blade.rotation.z=a*Math.PI*2/3;blades.push(blade);
        }
        const boss=B.MeshBuilder.CreateSphere('propellerBoss',{diameter:.36*r,segments:12},scene);boss.scaling.z=1.38;
        const airscrew=B.Mesh.MergeMeshes([...blades,boss],true,true);
        airscrew.parent=hub;airscrew.material=materials.get(express?'cowling':'alloy');hubs.push(hub);
      }
      if(!express)box('cowling',.355,-.115,2.525,.035,.69,1.02);
      finish(root,['feeder','duralumin','expressBlue','red']);
      dressChannel([[root,express?'Skyliner':'Post courier',root.getChildMeshes(true)]]);
      let baggageDoor=null;
      if(!express){
        baggageDoor=new B.TransformNode('passengerFeederBaggageDoor',scene);
        baggageDoor.parent=root;
        baggageDoor.position.copyFrom(rows[6][15]);
        const panel=rows.slice(6,8).map(row=>row.slice(6,16).map(point=>point.subtract(baggageDoor.position)));
        // The cabin face is cut out of the formed skin. The original curved panel
        // swings on its upper longitudinal edge and reveals the dark hold.
        const door=B.MeshBuilder.CreateRibbon('passengerFeederBaggagePanel',{
          pathArray:panel,
        },scene);
        door.parent=baggageDoor;door.material=materials.get('blue');door.isPickable=false;
      }
      this.planes.push({root,hubs,baggageDoor});
    }
    // The western tail swings above the new ambulance apron. Extend the
    // lattice below the observation gallery and retain the nose coupling.
    const extraWest=21;
    const mast=(island,x,z,name,extension=0)=>{
      const root=new B.TransformNode(name,scene);root.parent=island.group;
      root.position.set(x,island.getTopHeightLocal?.(x,z)??2,z);
      const levels=extension?[[0,3.0],[7,2.81],[14,2.54],[21,2.22],[27,1.98],[34,1.72],[41,1.13],[47,.64]]:
        [[0,3.0],[6,2.35],[13,1.72],[20,1.13],[26,.64]];
      for(let j=0;j<levels.length-1;j++){
        const [y,r]=levels[j],[next,s]=levels[j+1];
        for(let k=0;k<4;k++){
          const corner=(n,yy,rr)=>[rr*Math.cos(n*Math.PI/2+.78),yy,rr*Math.sin(n*Math.PI/2+.78)];
          const a=corner(k,y,r),b=corner(k+1,y,r),c=corner(k,next,s),d=corner(k+1,next,s);
          beam(a,c,.31,'blue');beam(a,b,.24,'blue');beam(j%2?b:a,j%2?c:d,.18,'ochre');
        }
      }
      for(const [y,d,h,ink] of [[20,4.6,.40,'ochre'],[21.2,3.1,1.92,'glass'],[22.3,3.85,.42,'ivory'],[26.3,1.65,.85,'red']]){
        part(B.MeshBuilder.CreateCylinder('mastHead',{height:h,diameter:d,tessellation:12},scene),ink,0,y+extension,0);
      }
      finish(root,['blue','ochre','ivory']);return root;
    };
    this.berths=[mast(industrial,-21,16,'westMooringMast',extraWest),mast(forest,27,11,'eastMooringMast')];
    const moored=new B.TransformNode('passengerAirship',scene);
    const rings=[[-.02,.02,.02],[2,3.4,3.3],[7,6.3,6.1],[15,8,7.8],[26,8.8,8.2],[39,8.6,8],[50,7.1,6.8],[60,4.45,4.2],[68,.28,.28],[69,.03,.03]];
    hull(rings,'envelope');
    for(const [at,r,h] of rings.slice(2,-2)){
      const path=Array.from({length:33},(_,j)=>new B.Vector3(Math.cos(j*Math.PI/16)*(r+.035),Math.sin(j*Math.PI/16)*(h+.035),at));
      part(B.MeshBuilder.CreateTube('envelopeSeam',{path,radius:.052,tessellation:5},scene),'ochre');
    }
    hull([[-7,.04,.04],[-5.8,1.9,1.1],[-4,2.1,1.6],[5,2.1,1.6],[7.2,1.45,1.05],[8,.03,.03]],'blue',0,-7.9,23);
    for(const s of [-1,1]){
      for(let j=0;j<8;j++)box('ivory',s*2.02,-7.79,18.6+j*1.29,.15,.72,.91);
      hull([[-2.5,.04,.04],[-1.3,.9,.8],[1,.86,.74],[2.5,.06,.06]],'alloy',s*6.1,-6.30,36);
      beam([s*4.2,-6.4,34],[s*6.1,-6.3,36],.27,'blue');
    }
    foil(21,7.6,4.3,'red',0,0,57.5);
    foil(22,8,4.3,'ivory',0,0,58).rotation.z=Math.PI/2;
    finish(moored,['envelope','blue']);
    installThrustPropellers(moored,[-6.1,6.1].map(x=>({x,y:-6.3,z:38.51,radius:1.82})),materials.get('cowling'),0);
    moored.parent=this.berths[0];moored.position.y=26.6+extraWest;this.moored=moored;
    this.experimental=buildExperimentalAircraft(scene);
    this.update(0);
  }
  setNavigation(space){
    const B=BABYLON,{ports,side,axis}=this.fields;
    this.navigation=space;
    this.routes={
      express:orbitRoute(space,'Пассажирский экспресс',new B.Vector3(-135,0,-135),B.Axis.X,B.Axis.Z,205,165,70,13),
      autogiro:orbitRoute(space,'Чибис',ports[1].add(side.scale(95)),side,axis,98,125,39,7),
      flyingBoat:orbitRoute(space,'Океан',B.Vector3.Center(ports[0],ports[1]).add(side.scale(200)),side,axis,232,196,74,25),
      shuttle:shuttleRoutes(space,this.fields),
    };
    this.update(0);
  }
  update(time,sampleWind){
    const mooringWind=sampleWind?.(this.moored.parent.position);
    this.moored.rotation.y=.28+.13*Math.sin(time*.066)+(mooringWind?.z??0)*.025;
    this.moored.rotation.x=.016*Math.sin(time*.17)+(mooringWind?.y??0)*.026;
    this.moored.rotation.z=(mooringWind?.x??0)*.009;
    const {root,hubs}=this.planes[0];
    const a=time*.055;
    if(this.routes)this.navigation.pose(this.routes.express,a/(Math.PI*2),root);
    else{
      root.position.set(-135+Math.cos(a)*205,70+7*Math.sin(a*2),-135+Math.sin(a)*165);
      root.rotation.y=Math.atan2(205*Math.sin(a),-165*Math.cos(a));
    }
    root.rotation.z=-.10-.035*Math.cos(a);
    for(const hub of hubs)hub.rotation.z=time*38;
    const {ports,axis,side}=this.fields;
    const phase=time*.027+.52, tug=this.harbourShips[1];
    tug.position.copyFrom(ports[0]).addInPlace(axis.scale(30*(1-Math.cos(phase)))).addInPlace(side.scale(-85-15*Math.sin(phase)));
    tug.position.y+=1.8;
    const tangent=axis.scale(30*Math.sin(phase)).addInPlace(side.scale(-15*Math.cos(phase)));
    tug.rotation.y=Math.atan2(tangent.z,-tangent.x);
    const patrol=this.carrierGroup.root;
    patrol.rotation.y=carrierPose(this.fields,time,patrol.position);
    this.carrierGroup.update(time);
    this.ledger.update(time);
    updateFreightQuays(this,time);
    updateShuttle(this,time);
    updateExperimentalAircraft(this.experimental,this.fields,time,this.navigation,this.routes);
  }
}
