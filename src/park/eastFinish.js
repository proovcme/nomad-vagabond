// Fixed metre scales on moving and static batches. The colour wash, seams
// and rivets share one repeating map per finish across the whole pier.
const palettes=new WeakMap();
function texture(scene,kind){
  const B=BABYLON;
  const map=new B.DynamicTexture('Port-Aval · '+kind,1024,scene,true);
  const c=map.getContext();
  let seed=1531;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(col,...a)=>{c.fillStyle=col;c.fillRect(...a)};
  if(kind==='timber'){
    rect('#efdab7',0,0,1024,1024);
    for(let j=0;j<1650;j++){
      const y=rand()*1024,t=rand()*6.28;
      c.beginPath();c.lineWidth=.44+rand()*1.23;
      c.strokeStyle=j%4?'#62341844':'#fffad3b8';
      for(let x=0;x<=1024;x+=8){
        const a=x*Math.PI/512;
        c.lineTo(x,y+3.6*Math.sin(a*2+y*.043)+1.2*Math.sin(6*a+t)+rand());
      }
      c.stroke();
    }
    for(let j=0;j<1024;j+=48){rect('#55301370',0,j,1024,1.4);rect('#fff9dcba',0,j+2,1024,1)}
    map.update();map.anisotropicFilteringLevel=8;return map;
  }
  const concrete=kind==='quay',fabric=['canvas','timber','bunting'].includes(kind),tile=concrete?256:128;
  rect('#eeece6',0,0,1024,1024);
  for(let y=0;y<1024;y+=tile){
    for(let x=0;x<1024;x+=256){
      const offset=concrete||fabric?0:(y/tile%2)*128;
      for(const a of [x+offset,x+offset-1024]){
        if(a<-255)continue;
        const tint=180+rand()*65;
        rect('rgb('+tint+','+(tint-3)+','+(tint-7)+')',a,y,256,tile);
        const grad=c.createLinearGradient(a,y,a,y+tile);
        grad.addColorStop(0,'#1c1a1752');grad.addColorStop(.09,'#2526200d');
        grad.addColorStop(.86,'#fffbe919');grad.addColorStop(1,'#3a271b2b');
        rect(grad,a,y,256,tile);
        rect('#39332f99',a,y,256,2);rect('#fff5ccab',a,y+2,256,1);
        rect('#3833339b',a,y,2,tile);rect('#ffffef80',a+2,y,1,tile);
        if(!concrete&&!fabric)for(let j=8;j<256;j+=16){
          rect('#584533ca',a+j,y+6,3,3);rect('#fff5df',a+j,y+6,2,1.4);
          if(j<tile){rect('#584533c0',a+6,y+j,3,3);rect('#fff5de',a+6,y+j,2,1.4)}
          rect('#71432425',a+j,y+7,2,rand()*24);
        }
      }
    }
  }
  for(let i=0;i<5000;i++){
    const x=rand()*1024,y=rand()*1024;
    rect(i%3?'#74412014':'#ffffed52',x,y,1+rand()*3,rand()*rand()*24);
  }
  const image=c.getImageData(0,0,1024,1024),pixels=image.data;
  for(let i=0;i<pixels.length;i+=4){
    const l=(rand()-.5)*(concrete?54:25);
    for(let j=0;j<3;j++)pixels[i+j]+=l;
  }
  c.putImageData(image,0,0);map.update();map.anisotropicFilteringLevel=4;
  return map;
}
export function finishBatch(finish,scene,kind='plate'){
  const B=BABYLON;
  if(scene.getEngine() instanceof B.NullEngine)return finish();
  if(!palettes.has(scene))palettes.set(scene,new Map());
  const palette=palettes.get(scene);
  // Assign an existing enamel directly. Creating, configuring and immediately
  // disposing a temporary PBR material triggered scene-wide scans per batch.
  const mesh=finish(palette.get(kind));
  if(!palette.has(kind)){
    const material=mesh.material;
    material.name='Эмаль · '+kind;
    material.environmentIntensity=.61;
    material.metallic=kind==='plate'?.25:.045;
    material.roughness=kind==='plate'?.54:.86;
    if(kind==='glass'){
      material.roughness=.32;
      material.emissiveColor.set(.019,.03,.027);
      material.albedoTexture=new B.Texture('./assets/textures/nomad/port-machine-glass.webp',scene);
    }else material.albedoTexture=texture(scene,kind);
    palette.set(kind,material);
  }
  const pos=mesh.getVerticesData('position'),normal=mesh.getVerticesData('normal'),color=mesh.getVerticesData('color');
  const uv=new Float32Array(pos.length/3*2);
  const scale=kind==='quay'?17:kind==='glass'?6:['canvas','timber','bunting'].includes(kind)?14:6.4;
  for(let i=0,k=0;i<pos.length;i+=3,k++){
    const x=pos[i],y=pos[i+1],z=pos[i+2];
    const side=Math.abs(normal[i]),top=Math.abs(normal[i+1]),front=Math.abs(normal[i+2]);
    uv[k*2]=(side>front&&side>top?z:x)/scale;
    uv[k*2+1]=(top>side&&top>front?z:y)/scale;
    // Keep undersides cool and dark even against a high ambient sky.
    const shade=.88+.16*normal[i+1]-.12*Math.max(0,-normal[i+1]);
    color[k*4]*=shade;color[k*4+1]*=shade;color[k*4+2]*=shade+.04;
  }
  mesh.setVerticesData('uv',uv);mesh.setVerticesData('color',color);
  return mesh;
}
// Shared canvas for painted scales. The pointer is a separate moving mesh.
export function gauge(parent,label,unit,r,x,y,z,yaw=0){
  const B=BABYLON,scene=parent.getScene();
  if(scene.getEngine() instanceof B.NullEngine)return;
  const base=new B.TransformNode(label,scene);
  // The finest graduations disappear beyond a few cabin lengths.
  base.metadata={independentVisibility:true};
  base.parent=parent;base.position.set(x,y,z);base.rotation.y=yaw;
  const map=new B.DynamicTexture(label,256,scene,true),c=map.getContext();
  const circle=(r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()};
  c.scale(2/3,2/3);c.translate(192,192);c.scale(-1,1);
  circle(191,'#101e24');circle(186,'#987441');circle(178,'#e3cf95');circle(174,'#122129');circle(163,'#21313a');
  c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<=50;i++){
    const a=2.39+i*Math.PI*1.48/50;
    c.save();c.rotate(a);c.fillStyle=i>42?'#e26a3b':'#f5e8bc';c.fillRect(153,-1.7,i%5?-11:-24,i%5?2.3:4);c.restore();
    if(!(i%5)){c.font='bold 22px Arial';c.fillStyle='#efe6c9';c.fillText(String(i/5),110*Math.cos(a),110*Math.sin(a))}
  }
  c.font='bold 23px Arial';c.fillStyle='#fff0c8';c.fillText(label,0,74,164);
  c.font='18px Arial';c.fillText(unit,0,100,152);circle(18,'#b28238');
  map.update(false);
  const m=new B.StandardMaterial(label,scene);m.diffuseTexture=map;m.emissiveColor.setAll(.47);m.specularColor.setAll(.13);
  const dial=B.MeshBuilder.CreateDisc(label,{radius:r,tessellation:48},scene);
  dial.parent=base;dial.material=m;dial.isPickable=false;
  const hand=new B.TransformNode(label+' · стрелка',scene);hand.parent=base;
  const needle=B.MeshBuilder.CreateBox('Стрелка',{width:r*.89,height:r*.026,depth:.005},scene);
  needle.position.set(r*.29,0,-.006);needle.parent=hand;needle.isPickable=false;
  const enamel=new B.StandardMaterial('Стрелка',scene);
  enamel.emissiveColor.set(.78,.28,.05);needle.material=enamel;
  return value=>hand.rotation.z=-.75+Math.max(0,Math.min(1,value))*Math.PI*1.48;
}
