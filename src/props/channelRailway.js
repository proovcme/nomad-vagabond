import {buildRailService} from './railwayTraffic.js';
import {installLiftPropellers} from './liftPropellers.js';
import {makeSolid} from '../collisions.js?v=mission1';

const SERVICES = [
  {name:'chalkCoastRail', stations:['Бичи-Хед','Дандженесс'], freight:false, phase:38},
  {name:'normandyRail', stations:['Этрета','Дьеп'], freight:true, phase:14},
  {name:'cotentinRail', stations:['Мыс Ла-Аг','Барфлёр'], freight:true, phase:26},
];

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
      beam(canopy,stop,4.55,-4.63,18.2,.27,2.92,.07+Math.atan(grade));
      for(const dx of [-8.4,0,8.4]){
        beam(iron,stop+dx,2.9,-5.48,.20,2.99,.20);
        if(dx)beam(lamp,stop+dx,4.08,-3.51,.32,.18,.31);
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
    return [{name,line,vehicle,update,stations:stops,length,grade,from,to,phase,run}];
  });
}
