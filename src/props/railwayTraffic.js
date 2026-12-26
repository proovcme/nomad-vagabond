import {dressChannel} from './channel1938.js';
import { makeSolid } from '../collisions.js?v=mission1';

// Each train shuttles between two termini. The clock describes a full round trip,
// including dwell and cosine acceleration, so a suspended tab resumes consistently.
export function trainPosition(time, phase, {start=27,distance=105,run=30}={}) {
  const dwell=5, half=run+dwell;
  const t=(time+phase)%(2*half), u=Math.max(0,((t%half)-dwell)/run);
  const progress=(1-Math.cos(Math.PI*u))*.5;
  return start+distance*(t<half?progress:1-progress);
}

export function propellerTrainHeading(time,phase){
  const t=((time+phase)%70+70)%70;
  const u=Math.max(0,Math.min(1,((t%35)-.65)/3.7));
  const turn=Math.PI*u*u*(3-2*u);
  return t<35?Math.PI-turn:turn;
}

export function installRailBufferStops(line,end,grade=0){
  const B=BABYLON,scene=line.getScene();
  let paint=scene.getMaterialByName('railBufferEnamel');
  if(!paint){
    paint=new B.StandardMaterial('railBufferEnamel',scene);
    paint.diffuseColor=B.Color3.FromHexString('#a04430').toLinearSpace();
    paint.specularColor.setAll(.09);
  }
  for(const [x,side] of [[.9,1],[end-.9,-1]]){
    const root=new B.TransformNode(line.name+'BufferStop',scene);
    root.parent=line;root.position.set(x,x*grade,0);root.rotation.z=Math.atan(grade);
    const crossbar=B.MeshBuilder.CreateBox('railBufferCrossbar',{width:.35,height:.42,depth:2.86},scene);
    crossbar.position.y=1.98;
    const pieces=[crossbar];
    for(const z of [-1,1]){
      const post=B.MeshBuilder.CreateBox('railBufferBrace',{width:.21,height:1.55,depth:.19},scene);
      post.position.set(side*.28,1.36,z);post.rotation.z=side*.38;
      pieces.push(post);
    }
    const stop=B.Mesh.MergeMeshes(pieces,true,true);
    stop.name='railBufferStop';stop.parent=root;stop.material=paint;
    makeSolid(stop);
  }
}

export function buildRailService(scene,origin,heading,scale,steam,inspection=false,route=null){
  const B=BABYLON;
  const line=new B.TransformNode(route?.name ?? (inspection?'signalInspectionLine':steam?'valleyGoodsLine':'ridgePassengerLine'),scene);
  line.position.copyFrom(origin);line.rotation.y=heading;line.scaling.setAll(scale);
  const metal='#293331',steel='#9a9e93',cream='#e5d0a8',glass='#28434b',gold='#c39a5c';
  const material=scene.getMaterialByName('railwayEnamel')||new B.PBRMaterial('railwayEnamel',scene);
  material.roughness=.84;material.metallic=.14;
  let parts=[];
  const tints=new Map();
  function tint(m,hex,x,y,z) {
    if(!tints.has(hex)) tints.set(hex,B.Color3.FromHexString(hex).toLinearSpace());
    const c=tints.get(hex),colors=new Float32Array(m.getTotalVertices()*4);
    for(let i=0;i<colors.length;i+=4){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b;colors[i+3]=1;}
    m.setVerticesData('color',colors);m.position.set(x,y,z);parts.push(m);return m;
  }
  function box(hex,x,y,z,width,height,depth){
    return tint(B.MeshBuilder.CreateBox('railDetail',{width,height,depth},scene),hex,x,y,z);
  }
  function drum(hex,x,y,z,top,bottom,height,axis='y'){
    const m=tint(B.MeshBuilder.CreateCylinder('turnedMetal',{diameterTop:top,diameterBottom:bottom,height,tessellation:18},scene),hex,x,y,z);
    if(axis==='x')m.rotation.z=Math.PI/2;
    if(axis==='z')m.rotation.x=Math.PI/2;
    return m;
  }
  function batch(name,parent){
    const m=B.Mesh.MergeMeshes(parts,true,true);m.name=name;m.parent=parent;
    m.material=material;m.isPickable=false;parts=[];return m;
  }
  function track(start,end){
    const mid=(start+end)/2,len=end-start;
    for(let x=start+.48;x<end-.25;x+=1.18)box('#5c4840',x,.76,0,.40,.14,2.92);
    for(const z of [-1,1])box(steel,mid,.92,z,len,.20,.16);
  }
  const stations=route&&!route.trackOnly?[]:[[0,36,inspection?27:17],[111,145,inspection?132:125]];
  const turntables=[];
  for(const [start,end,stop] of stations){
    for(const [a,b] of inspection?[[start,stop-8.15],[stop+8.15,end]]:[[start,end]]){
      box('#847a65',(a+b)/2,.28,0,b-a,.85,3.25);
      track(a,b);
    }
    if(inspection)drum('#756e59',stop,-.065,0,16.46,15.8,.70);
    const setBack=inspection?6.8:0;
    box('#b6a586',stop,.63,-4.0-setBack,18,1.6,3.0);
    box(cream,stop,1.46,-2.6-setBack,18,.12,.27);
    for(const dx of [-6,0,6])box(metal,stop+dx,3.15,-4.6-setBack,.19,3.4,.19);
    box('#354f55',stop,4.92,-4.25-setBack,16,.25,2.45).rotation.x=.08;
  }
  if(stations.length){
    makeSolid(batch('branchLineApproaches',line));
    installRailBufferStops(line,stations.at(-1)[1]);
  }
  if(route?.trackOnly)return {line};
  const vehicle=new B.TransformNode(route ? route.name+'Train' : inspection?'signalInspectorRailcar':steam?'valleyTankEngine':'ridgeRailcar',scene);
  vehicle.parent=line;vehicle.position.y=1.02; // bridge rail head above valley datum
  if(inspection)for(const [, ,stop] of stations){
    const table=new B.TransformNode('schienenzeppelinTurntable',scene);
    table.parent=line;table.position.x=stop;
    // The platter top meets the underside of the sleepers.
    drum('#5c635f',0,.49,0,16.29,16.16,.40);
    track(-8.15,8.15);
    for(const z of [-1.72,1.72]){
      box('#444d49',0,.84,z,15.34,.24,.19);
      for(let x=-6.5;x<7;x+=1.32)box('#a88b5e',x,.98,z,.078,.105,.40);
    }
    makeSolid(batch('schienenzeppelinMovingBridge',table));
    turntables.push(table);
  }
  function axle(x,r=.66){
    for(const side of [-1,1]){
      drum(metal,x,r,side,2*r,2*r,.24,'z');
      drum('#713e32',x,r,side*1.14,1.69*r,1.69*r,.088,'z');
      drum(steel,x,r,side*1.21,.37*r,.37*r,.11,'z');
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        const rib=box(metal,x+.45*r*Math.cos(a),r+.45*r*Math.sin(a),side*1.192,.74*r,.065,.047);
        rib.rotation.z=a;
      }
    }
  }
  function carSkin(x,length,paint,driving){
    const rows=[-1,-.95,-.86,.86,.95,1];
    const section=[[.98,1.28],[1.36,1.42],[1.89,1.5],[2.45,1.5],[3.35,1.42],[3.55,1.32],
      [3.75,1.12],[3.92,.72],[3.98,0],[3.92,-.72],[3.75,-1.12],[3.55,-1.32],
      [3.35,-1.42],[2.45,-1.5],[1.89,-1.5],[1.36,-1.42],[.98,-1.28]];
    const positions=[],indices=[],colors=[],uvs=[];
    for(let i=0;i<rows.length;i++){
      const f=rows[i],end=i===0||i===rows.length-1;
      for(let j=0;j<section.length;j++){
        const [y,z]=section[j],nose=driving&&end;
        positions.push(x+f*length/2,y-(nose&&y>3.35?.29:0),z*(end?.71:i===1||i===4?.91:1));
        uvs.push((f+1)/2,j/(section.length-1));
        const rgb=B.Color3.FromHexString(y>=3.55?'#474f54':y>2.47?cream:paint).toLinearSpace();
        const shade= (j%3===0?.86:1.04)*(end?.91:1);
        colors.push(rgb.r*shade,rgb.g*shade,rgb.b*shade,1);
      }
    }
    const n=section.length;
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
      const a=i*n+j,b=i*n+(j+1)%n;
      indices.push(a,b,a+n,b,b+n,a+n);
    }
    const end=(rows.length-1)*n;
    for(let j=1;j<n-1;j++){
      indices.push(0,j+1,j,end,end+j,end+j+1);
    }
    const normals=[];
    B.VertexData.ComputeNormals(positions,indices,normals);
    if(normals[3*(2*n+8)+1]<0){
      for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
      B.VertexData.ComputeNormals(positions,indices,normals);
    }
    const mesh=new B.Mesh('railwayFormedCarbody',scene),vd=new B.VertexData();
    Object.assign(vd,{positions,indices,normals,colors,uvs});vd.applyToMesh(mesh);parts.push(mesh);
  }
  function carriage(x,paint,length,driving=false){
    carSkin(x,length,paint,driving);
    for(const side of [-1,1]){
      const count=inspection?4:6;
      for(let j=0;j<count;j++){
        const at=x+(j-(count-1)/2)*length/(count+2.4);
        box(gold,at,2.96,side*1.462,length/10.1,.74,.08);
        box(glass,at,2.97,side*1.508,length/11,.59,.035);
      }
      box(gold,x,2.35,side*1.514,length*.86,.067,.04);
      box('#4b302b',x,1.49,side*1.468,length*.88,.14,.095);
      for(const post of [-.29,-.14,.14,.29]){
        box('#b69155',x+post*length,2.14,side*1.506,.055,.79,.033);
      }
      for(const sign of [-1,1]){
        const door=x+sign*length*.399;
        box(paint,door,2.31,side*1.456,.62,2.0,.06);
        box(gold,door+.12,2.05,side*1.49,.048,.16,.05);
        box(metal,door,1.12,side*1.40,.99,.12,.66);
      }
    }
    for(const sign of [-1,1]){
      const bogie=x+sign*length*.325;
      box(metal,bogie,.80,0,1.94,.33,2.44);
      axle(bogie-.68,.56);axle(bogie+.68,.56);
      if(driving){
        for(const z of [-.49,.49])box(glass,x+sign*(length*.5+.027),2.99,z,.065,.56,.66);
        drum(cream,x+sign*(length*.5+.14),2.00,0,.32,.48,.24,'x');
      }
    }
  }
  let airscrew=null;
  if(steam){
    box('#753f31',0,1.29,0,8.9,.44,2.9);
    drum('#36483c',.72,2.60,0,2.06,2.06,5.65,'x');
    for(const x of [-1.8,.35,2.46,3.28])drum('#718175',x,2.6,0,2.10,2.10,.063,'x');
    drum(metal,3.58,2.60,0,2.14,2.14,.44,'x');
    for(const z of [-1.05,1.05])box('#3a6756',-.2,2.32,z,4.1,1.04,.69);
    box('#2f5147',-2.93,2.81,0,2.30,2.85,2.89);
    for(const z of [-1.46,1.46])box(glass,-2.93,3.45,z,1.57,.95,.09);
    const roof=drum(metal,-2.99,4.19,0,3.25,3.25,2.91,'x');
    roof.scaling.x=.28;
    for(const side of [-1,1]){
      const end=side*1.43;
      box(gold,-2.91,3.92,end,1.62,.051,.08);
      box(metal,-2.41,1.23,side*1.37,.55,.22,.62);
      box(metal,-2.41,.95,side*1.43,.55,.10,.50);
      box(steel,1.38,2.93,side*1.26,4.47,.058,.078);
      for(let j=0;j<8;j++)drum(metal,-1.37+j*.42,2.23,side*1.40,.075,.075,.08,'z');
    }
    drum('#394348',3.84,2.60,0,1.83,1.83,.20,'x');
    drum(metal,3.98,2.60,0,1.47,1.47,.125,'x');
    drum(gold,4.075,2.60,0,.55,.55,.07,'x');
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9;
      drum(steel,4.02,2.60+.79*Math.sin(a),.79*Math.cos(a),.067,.067,.045,'x');
    }
    for(const z of [-.92,.92])drum(metal,4.52,1.28,z,.49,.57,.21,'x');
    drum(metal,2.68,3.94,0,.42,.65,1.28);drum(metal,2.68,4.59,0,.67,.48,.24);
    drum('#555d47',.28,3.72,0,.54,.80,.57);
    drum(gold,.28,3.99,0,.46,.53,.12);
    drum(cream,3.87,3.32,0,.38,.38,.24,'x');
    for(const x of [-2.48,-.45,1.58])axle(x,.79);
    axle(3.25,.48);
    carriage(-9.8,'#804139',9.9);
    box(metal,-4.75,1.17,0,1.3,.25,.41);
    box(metal,-15.05,1.17,0,1.2,.25,.41);
    box(metal,-19.1,1.10,0,7.2,.44,2.9);
    box('#96623c',-19.1,2.05,0,6.9,1.52,2.96);
    for(let i=0;i<5;i++){
      const x=-21.7+i*1.28;
      box(i%2?'#886445':'#b18b56',x,2.94,0,1.14,.91,2.53);
      for(const z of [-1,1]){
        box('#524e3d',x,3.405,z*.71,1.14,.034,.11);
        box('#524e3d',x,2.94,z*1.272,.12,.91,.025);
      }
    }
    for(const side of [-1,1])for(let i=0;i<6;i++)box('#513d32',-22+i*1.17,2.06,side*1.50,.10,1.45,.14);
    for(const x of [-21.35,-16.85])axle(x,.57);
  }else if(inspection){
    // The two-axle 1931 configuration, with a tapered nose and live pusher propeller.
    const rings=[[-7.77,.17,1.77,2.05],[-7.20,.74,1.14,3.06],[-6.22,1.27,.89,3.66],[-4.80,1.43,.88,3.92],
      [3.93,1.43,.87,3.91],[5.4,1.36,.94,3.72],[6.53,1.15,1.05,3.36],[7.24,.77,1.23,2.83],[7.62,.26,1.48,2.29],[7.70,.07,1.82,1.97]];
    const n=24,positions=[],colors=[],indices=[],uvs=[],normals=[];
    for(const [ring,[x,width,base,roof]] of rings.entries())for(let j=0;j<n;j++){
      const a=j*Math.PI*2/n, height=(Math.sin(a)+1)/2;
      positions.push(x,base+(roof-base)*height,width*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.64);
      uvs.push(ring/(rings.length-1),j/n);
      const color=B.Color3.FromHexString(height<.27?'#244754':height>.91?'#788683':'#ddd0af').toLinearSpace();
      const tone=.88+.13*height;
      colors.push(color.r*tone,color.g*tone,color.b*tone,1);
      if(ring>0){
        const here=ring*n+j,next=ring*n+(j+1)%n;
        indices.push(here,next,here-n,next,next-n,here-n);
      }
    }
    const last=(rings.length-1)*n;
    for(let i=1;i<n-1;i++)indices.push(0,i,i+1,last,last+i+1,last+i);
    B.VertexData.ComputeNormals(positions,indices,normals);
    if(normals[(n*4+6)*3+1]<0){
      for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
      B.VertexData.ComputeNormals(positions,indices,normals);
    }
    const skin=new B.Mesh('schienenzeppelinFormedAluminium',scene),vd=new B.VertexData();
    Object.assign(vd,{positions,colors,indices,uvs,normals});vd.applyToMesh(skin);parts.push(skin);
    const sample=(x,angle)=>{
      const r=rings.findIndex(([at])=>at>=x),u=(x-rings[r-1][0])/(rings[r][0]-rings[r-1][0]);
      const a=angle/(Math.PI*2)*n,j=Math.floor(a),v=a-j;
      const pt=(row,col)=>B.Vector3.FromArray(positions,(row*n+col)*3);
      const first=pt(r-1,j),last=pt(r,j+1);
      return v<u?first.scale(1-u).addInPlace(pt(r,j).scale(u-v)).addInPlace(last.scale(v)):
        first.scale(1-v).addInPlace(pt(r-1,j+1).scale(v-u)).addInPlace(last.scale(u));
    };
    for(const z of [-1,1]){
      for(let j=0;j<9;j++){
        const x=-5.10+j*1.03;
        box(gold,x,2.61,z*1.433,.82,.49,.074);
        box(glass,x,2.619,z*1.477,.697,.382,.026);
      }
      for(const [a,b] of [[5.49,6.30],[6.45,7.12]]){
        const cells=[a,...rings.map(r=>r[0]).filter(x=>x>a&&x<b),b];
        const pathArray=cells.map(x=>[.17,Math.PI/12,Math.PI/6,.64].map(angle=>{
          const p=sample(x,z>0?angle:Math.PI-angle);
          p.x+=.030;p.z+=z*.025;p.y+=.015;return p;
        }));
        tint(B.MeshBuilder.CreateRibbon('schienenzeppelinCabGlass',{pathArray,sideOrientation:B.Mesh.DOUBLESIDE},scene),glass,0,0,0);
      }
      box('#bd5134',-.14,1.69,z*1.40,11.02,.086,.044);
      for(const x of [-3.88,4.06])box('#233a42',x,1.067,z*1.26,1.79,.23,.26);
      drum(cream,7.38,1.96,z*.32,.186,.225,.144,'x');
    }
    axle(-4.14,.47);axle(4.06,.47);
    drum(metal,-6.72,2.48,0,1.18,1.30,.65,'x');
    drum(metal,-7.68,2.48,0,.85,1.10,.63,'x');
    makeSolid(batch('inspectionRollingStock',vehicle));
    airscrew=new B.TransformNode('schienenzeppelinPusher',scene);airscrew.parent=vehicle;airscrew.position.set(-8.10,2.48,0);
    drum(gold,-.105,0,0,.32,.44,.25,'x');
    for(const side of [-1,1]){
      const blade=tint(B.MeshBuilder.CreateRibbon('pusherBlade',{pathArray:[
        [[-.11,side*.14,0],[-.12,side*.65,-.22*side],[-.18,side*1.46,-.14*side],[-.20,side*1.92,.04*side]],
        [[.08,side*.14,.17*side],[.034,side*.65,.22*side],[-.005,side*1.46,.15*side],[-.17,side*1.93,.09*side]],
      ].map(row=>row.map(p=>B.Vector3.FromArray(p))),sideOrientation:B.Mesh.DOUBLESIDE},scene),'#b88949',0,0,0);
      blade.isPickable=false;
    }
    batch('schienenzeppelinPropellerAssembly',airscrew);
  }else{
    carriage(0,'#8f4136',10.8,true);carriage(-11.65,'#8f4136',10.8,true);
    box(metal,-5.8,1.13,0,1.15,.23,.45);
  }
  const drivers=[];
  if(parts.length){
    const stock=batch('railwayRollingStock',vehicle);
    makeSolid(stock);
    const parts1938=[[vehicle,steam?'Dock engine':'Coast railcar',[stock]]];
    if (steam && scene.metadata?.channel1938) {
      for (const x of [-2.48,-.45,1.58]) {
        const axle=new B.TransformNode('drivingAxle',scene);
        axle.parent=vehicle;
        axle.position.set(x,.79,0);
        drivers.push(axle);
        parts1938.push([axle,'Express wheels']);
      }
    }
    dressChannel(parts1938);
  }
  let rods;
  if(steam){
    for(const z of [-1.32,1.32])box(steel,-.45,.79,z,4.20,.13,.12);
    rods=batch('engineCouplingRods',vehicle);
  }
  const soot=steam && scene.getTextureByName('paintedExplosionSoot');
  if(soot){
    const stack=new B.TransformNode('tankEngineChimney',scene);
    stack.parent=vehicle;stack.position.set(2.68,4.79,0);
    const plume=new B.ParticleSystem('branchLineExhaust',28,scene);
    plume.emitter=stack;plume.particleTexture=soot;
    plume.minEmitBox.set(-.13,0,-.13);plume.maxEmitBox.set(.13,.1,.13);
    plume.direction1.set(-.3,1.7,.12);plume.direction2.set(.3,2.6,.55);
    plume.minLifeTime=1.3;plume.maxLifeTime=2.25;plume.emitRate=10;
    plume.addSizeGradient(0,.55);plume.addSizeGradient(1,3.4);
    plume.color1=new B.Color4(.66,.61,.52,.67);plume.color2=new B.Color4(.44,.43,.40,.49);
    plume.colorDead=new B.Color4(.75,.73,.68,0);plume.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;
    plume.start();
  }
  const phase=route?.phase ?? (inspection?32:steam?19:43);
  if(route)vehicle.rotation.z=Math.atan(route.grade);
  let priorTime=0;
  function update(time,drivenX,drive){
    const x=drivenX??trainPosition(time,phase,route??undefined);vehicle.position.x=x;
    if(route)vehicle.position.y=1.02+x*route.grade;
    if(rods){
      const angle=x/.79;
      rods.position.x=.28*Math.sin(angle);
      rods.position.y=.28*Math.cos(angle);
      for(const axle of drivers) axle.rotation.z=-angle;
    }
    if(airscrew){
      const t=(time+phase)%70;
      const yaw=propellerTrainHeading(time,phase);
      vehicle.rotation.y=yaw;
      turntables[0].rotation.y=t<5?yaw:0;
      turntables[1].rotation.y=t>=35&&t<40?yaw:Math.PI;
      const progress=Math.max(0,(t%35-5)/30);
      const spin=drive?drive.speed/drive.limit:Math.sin(progress*Math.PI);
      airscrew.rotation.x+=Math.max(0,Math.min(.1,time-priorTime))*spin*49;
    }
    priorTime=time;
  }
  update(0);
  return {line,vehicle,update,turntables,airscrew};
}
