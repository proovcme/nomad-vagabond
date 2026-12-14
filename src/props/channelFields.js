import {dressCottageRow} from './europeIslands.js';
import {chalkLaneZ} from '../islandGenerator.js';

const palettes={
  downs:['#aabe74','#839b54','#dab866','#87aa56','#d8c68a','#9fa959','#719054'],
  shingle:['#c9b392','#ac9375','#c6ac87','#a1a071','#d6c29d','#b89e81'],
  fields:['#a5ab5b','#e2b655','#899b44','#d99443','#c2bd66','#ab7847','#648551'],
  heath:['#ad9862','#a78964','#72834b','#b69986','#858946','#846f58'],
};

// The same local paths drive the paint, contact shadows and the planted rows.
// Keep the full approach clear even when a bridge changes direction.
function exclusions(island,spec,channel){
  const B=BABYLON, inv=B.Matrix.Invert(island.group.computeWorldMatrix(true));
  const local=p=>B.Vector3.TransformCoordinates(p,inv);
  const routes=channel.railways.filter(r=>r.stationNames.includes(spec.name)).map(r=>{
    const a=local(r.line.position),b=local(B.Vector3.TransformCoordinates(new B.Vector3(r.length,0,0),r.line.computeWorldMatrix(true)));
    const dx=b.x-a.x,dz=b.z-a.z;
    return (x,z)=>{
      const u=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
      return Math.hypot(x-a.x-u*dx,z-a.z-u*dz);
    };
  });
  const reserves=channel.wrecks.grounded.filter(w=>w.parent===island.group).map(w=>[w.position.x,w.position.z,24]);
  const [rx,rz]=spec.size, runway=spec.airstrip;
  if(spec.lighthouse)reserves.push([rx*.43,-rz*.26,10]);
  for(const {root} of island.windGenerators||[])reserves.push([root.position.x,root.position.z,9]);
  if(spec.surface==='shingle'){
    const p=local(channel.cableFerry.positionAt(0));
    reserves.push([p.x,p.z,28]);
  }
  return (x,z,pad=0)=>island.generated.contains(x,z,.075+pad/rz) &&
    (!runway || Math.abs(z-runway.z)>runway.width*.5+14+pad || Math.abs(x)>runway.length*.5+35+pad) &&
    (!spec.hamlet || Math.abs(z-chalkLaneZ(x))>13+pad) &&
    (Math.abs(x-rx*.2)>23+pad || z*(spec.shore?-1:1)<-5-pad) &&
    routes.every(distance=>distance(x,z)>13+pad) &&
    reserves.every(([u,v,r])=>Math.hypot(x-u,z-v)>r+pad);
}

// One draw per headland for all crowns, trunks, hedges, hay and shingle.
function plantingBatch(scene,group){
  const B=BABYLON,positions=[],colors=[],indices=[],normals=[],inks=new Map();
  function crown(x,y,z,r,h,ink,aspect=1,sides=5){
    if(!inks.has(ink))inks.set(ink,B.Color3.FromHexString(ink).toLinearSpace());
    const c=inks.get(ink);
    for(const [row,[width,lift,shade]] of [[.76,0,.49],[1,.52,.9],[.51,1,1.21]].entries()){
      const start=positions.length/3;
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides+x;
        const rad=width*r*(1+.12*Math.sin(3*a+z));
        positions.push(x+Math.cos(a)*rad,y+lift*h,z+Math.sin(a)*rad*aspect);
        colors.push(c.r*shade,c.g*shade,c.b*shade,1);
        const i=start+j,k=start+(j+1)%sides;
        if(row)indices.push(i-sides,k-sides,i,k-sides,k,i);
        if(row===2 && j>1)indices.push(start,i-1,i);
      }
    }
  }
  function finish(){
    const m=new B.Mesh(group.name+'Orchards',scene),data=new B.VertexData();
    B.VertexData.ComputeNormals(positions,indices,normals);
    Object.assign(data,{positions,colors,indices,normals});
    data.applyToMesh(m);
    m.parent=group;m.isPickable=false;m.receiveShadows=true;m.metadata={visualOnly:true};
    m.material=scene.getMaterialByName('channelPlanting') || new B.PBRMaterial('channelPlanting',scene);
    m.material.roughness=1;m.material.metallic=0;m.material.backFaceCulling=false;
  }
  return {crown,finish};
}

export function dressHeadland(scene,island,spec,channel){
  const B=BABYLON,{group,generated}=island,{terrain,getHeight}=generated;
  const [rx,rz]=spec.size,gravel=spec.surface==='shingle',heath=spec.surface==='heath';
  const low=scene.metadata.graphicsQuality==='low',size=low?512:1024;
  const texture=new B.DynamicTexture(group.name+'Crops',{width:size,height:size/2},scene,true);
  const ctx=texture.getContext(),palette=palettes[spec.surface];
  const free=exclusions(island,spec,channel),{crown,finish}=plantingBatch(scene,group);
  let seed=generated.seed;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const choose=list=>list[Math.floor(rand()*list.length)];
  ctx.fillStyle=palette[0];ctx.fillRect(0,0,size,size/2);
  ctx.setTransform(size/(rx*2.4),0,0,size/(rz*4.8),size/2,size/4);
  function stroke(points,ink,w){
    ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.beginPath();for(const [x,z] of points)ctx.lineTo(x,z);ctx.stroke();
  }
  function shadow(x,z,r){
    ctx.fillStyle='rgba(39,53,37,.43)';ctx.beginPath();
    ctx.ellipse(x+r*.75,z+r*.28,r*1.65,r*.88,.34,0,Math.PI*2);ctx.fill();
  }
  function grow(x,z,tree){
    const y=getHeight(x,z),r=.89+rand()*1.04;
    shadow(x,z,tree?r*1.52:r);
    if(gravel){
      crown(x,y-.62,z,r,r*1.05,choose(['#af9579','#73655b','#756c64','#89745e']));
    }else if(tree){
      const poplar=spec.shore===1 && rand()>.48, h=r*(poplar?5.7:3.26);
      crown(x,y-.65,z,.25,h*.58,'#533e30',1,4);
      const spread=r*(poplar?.73:1.55);
      crown(x,y+h*.24,z,spread,h*.81,choose(['#5c7935','#72882c','#3c6134','#406144','#939a33']),.92,7);
      if(!low)for(let k=0;k<4;k++){
        const a=x+1.87*k;
        crown(x+spread*.65*Math.sin(a),y+h*(.32+k*.1),z+spread*.7*Math.cos(a),
          spread*.63,h*.35,['#405827','#627333','#7e9439','#a4a944'][k],.93);
      }
    }else crown(x,y-.62,z,r*1.22,r*1.42,choose(heath?['#795056','#704745','#535d36']:['#43562d','#5f742f','#7d882b']));
  }
  // Warp a single shared grid. Adjacent parcels meet along identical edges.
  const grid=Array.from({length:6},(_,j)=>Array.from({length:8},(_,i)=>[
    rx*((i-3.5)*.24+.063*Math.sin(j*1.7+i*.4)+rand()*.067),
    rz*((j-2.5)*.32+.061*Math.cos(i*.9+j)+rand()*.048),
  ]));
  const hedges=[],hays=[];
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){
    const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];
    const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2;
    if(!generated.contains(x,z,.14) || Math.hypot(x/rx,z/rz)>.83)continue;
    if((heath||gravel) && rand()<.49)continue;
    if(spec.airstrip && Math.abs(z-spec.airstrip.z)<31 && Math.abs(x)<85)continue;
    const ink=choose(palette);
    ctx.save();ctx.beginPath();
    for(const p of [a,b,c,d])ctx.lineTo(...p);
    ctx.closePath();ctx.fillStyle=ink;ctx.fill();ctx.clip();
    ctx.translate(x,z);ctx.rotate((rand()>.5?1.57:0)+rand()*.32);
    for(let n=-64;n<64;n+=gravel?3:1.39){
      stroke([[n,-62],[n+1,0],[n,62]],n%4<1?'#fff4b933':'#54362730',.55);
    }
    ctx.restore();
    if(!gravel && !heath && rand()<.31)hays.push([x,z]);
    if(rand()<.80)hedges.push([a,b]);
    if(rand()<.56)hedges.push([a,d]);
  }
  const roads=[grid[2],grid[3]].map(row=>row.slice(1,7)).filter(path=>
    !spec.airstrip || !path.some(([x,z])=>Math.abs(x)<75 && Math.abs(z-spec.airstrip.z)<19));
  const besideRoad=(x,z)=>roads.some(path=>path.slice(1).some(([u,v],i)=>{
    const [a,b]=path[i],dx=u-a,dz=v-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a-dx*t,z-b-dz*t)<4;
  }));
  for(const [a,b] of hedges){
    stroke([a,b],gravel?'#8a775a80':'#495524a8',1.45);
    const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const step=low?6:3;
    for(let n=0;n<length-2;n+=step){
      const t=n/length,x=a[0]+(b[0]-a[0])*t+rand()-.5,z=a[1]+(b[1]-a[1])*t+rand()-.5;
      if(free(x,z) && rand()>.19 && !besideRoad(x,z))grow(x,z,rand()<.22);
    }
  }
  const cottages=[];
  for(const [i,points] of roads.entries()){
    stroke(points,'#7c6542',3.65);stroke(points,'#dac28c',2.92);stroke(points,'#b49564',.63);
    for(const k of [1,4]){
      const [x,t]=points[k],z=t+(i?6:-6);
      if(!free(x,z,6))continue;
      cottages.push({x,z,ry:(i?Math.PI:0)+rand()*.32-.16,redRoof:rand()>.33});
      shadow(x,z,3.54);
      for(const sign of [-1,1]){
        const u=x+sign*7.6;
        if(free(u,z,4))grow(u,z,true);
      }
    }
  }
  if(cottages.length){
    const farm=new B.TransformNode(group.name+'Farm',scene);farm.parent=group;
    dressCottageRow(scene,farm,cottages,getHeight);
  }
  for(const [x,z] of hays)for(let k=-1;k<=1;k++){
    const u=x+k*4.1;
    if(!free(u,z,2) || besideRoad(u,z))continue;
    shadow(u,z,1.7);crown(u,getHeight(u,z)-.35,z,1.64,2.88,'#df9f37',.94,7);
  }
  for(let i=0;i<9000;i++){
    ctx.fillStyle=rand()<.5?'#fff9b322':'#44291419';
    ctx.fillRect((rand()-.5)*rx*2,(rand()-.5)*rz*2,1.77,.57);
  }
  finish();
  texture.update(false);texture.anisotropicFilteringLevel=8;
  const colors=terrain.getVerticesData('color');
  for(let i=0;i<colors.length;i+=4)for(let j=0;j<3;j++)colors[i+j]=.75+.48*colors[i+j];
  terrain.setVerticesData('color',colors,false,4);
  terrain.material.albedoTexture=texture;
  terrain.onDisposeObservable.addOnce(()=>texture.dispose());
}
