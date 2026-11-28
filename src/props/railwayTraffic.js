// Each train shuttles between two termini. The clock describes a full round trip,
// including dwell and cosine acceleration, so a suspended tab resumes consistently.
export function trainPosition(time, phase) {
  const dwell=5, run=30, half=run+dwell;
  const t=(time+phase)%(2*half), u=Math.max(0,((t%half)-dwell)/run);
  const distance=(1-Math.cos(Math.PI*u))*.5;
  return 27+105*(t<half?distance:1-distance);
}

export function buildRailService(scene,origin,heading,scale,steam){
  const B=BABYLON;
  const line=new B.TransformNode(steam?'valleyGoodsLine':'ridgePassengerLine',scene);
  line.position.copyFrom(origin);line.rotation.y=heading;line.scaling.setAll(scale);
  const vehicle=new B.TransformNode(steam?'valleyTankEngine':'ridgeRailcar',scene);
  vehicle.parent=line;vehicle.position.y=1.02; // bridge rail head above valley datum
  const metal='#343d40',steel='#a4a5a1',cream='#ffdea1',glass='#37586d',gold='#d1aa58';
  const material=scene.getMaterialByName('railwayEnamel')||new B.StandardMaterial('railwayEnamel',scene);
  material.emissiveColor.set(.37,.34,.30);
  material.specularColor=B.Color3.FromHexString('#34322e');
  let parts=[];
  const tints=new Map();
  function tint(m,hex,x,y,z) {
    if(!tints.has(hex)) tints.set(hex,B.Color3.FromHexString(hex));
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
  for(const [start,end,stop] of [[0,36,17],[111,145,125]]){
    const mid=(start+end)/2,len=end-start;
    box('#847a65',mid,.28,0,len,.85,3.25);
    for(let x=start+.55;x<end;x+=1.25)box('#5c4840',x,.76,0,.45,.14,3);
    for(const z of [-1,1])box(steel,mid,.92,z,len,.20,.16);
    box('#b6a586',stop,.63,-4.0,18,1.6,3.0);
    box(cream,stop,1.46,-2.6,18,.12,.27);
    for(const dx of [-6,0,6])box(metal,stop+dx,3.15,-4.6,.19,3.4,.19);
    box('#354f55',stop,4.92,-4.25,16,.25,2.45).rotation.x=.08;
  }
  batch('branchLineApproaches',line);
  const axle=(x,r=.66)=>{
    for(const side of [-1,1]){
      const z=side;
      drum(metal,x,r,z,2*r,2*r,.25,'z');
      drum('#923f32',x,r,z+side*.16,1.6*r,1.6*r,.10,'z');
      drum(steel,x,r,z+side*.22,.36*r,.36*r,.10,'z');
    }
  };
  function carriage(x,paint,length,driving=false){
    const w=3.02;
    box(metal,x,1.07,0,length+.25,.46,w);
    box(paint,x,1.91,0,length,1.3,w);
    box(cream,x,2.98,0,length,1.24,w);
    const roof=drum('#525c5e',x,3.62,0,3.19,3.19,length+.36,'x');
    roof.scaling.x=.30;
    for(const side of [-1,1]){
      for(let j=0;j<7;j++)box(glass,x+(j-3)*length/8.7,3,side*(w/2+.025),length/11,.77,.07);
      box(gold,x,2.31,side*(w/2+.035),length,.10,.08);
    }
    for(const sign of [-1,1]){
      axle(x+sign*length*.33,.60);
      if(driving){
        for(const z of [-.65,.65])box(glass,x+sign*(length*.5+.04),2.98,z,.10,.76,.98);
        drum(cream,x+sign*(length*.5+.13),2.13,0,.40,.40,.20,'x');
      }
    }
  }
  if(steam){
    box('#a44832',0,1.29,0,8.9,.50,2.9);
    drum('#216655',.72,2.60,0,2.06,2.06,5.65,'x');
    for(const x of [-1.8,.35,2.46,3.28])drum(gold,x,2.6,0,2.10,2.10,.085,'x');
    drum(metal,3.58,2.60,0,2.14,2.14,.44,'x');
    for(const z of [-1.05,1.05])box('#357964',-.2,2.32,z,4.1,1.04,.69);
    box('#28614f',-2.93,2.81,0,2.30,2.85,2.89);
    for(const z of [-1.46,1.46])box(glass,-2.93,3.45,z,1.57,.95,.09);
    box(metal,-2.99,4.36,0,2.85,.23,3.25);
    drum(metal,2.68,3.94,0,.49,.62,1.28);drum(metal,2.68,4.59,0,.82,.55,.28);
    drum(gold,.28,3.72,0,.53,.76,.58);
    drum(cream,3.87,3.32,0,.38,.38,.24,'x');
    for(const x of [-2.48,-.45,1.58])axle(x,.79);
    axle(3.25,.48);
    carriage(-9.8,'#ac4933',9.9);
    box(metal,-4.75,1.17,0,1.3,.25,.41);
    box(metal,-15.05,1.17,0,1.2,.25,.41);
    box(metal,-19.1,1.10,0,7.2,.44,2.9);
    box('#96623c',-19.1,2.05,0,6.9,1.52,2.96);
    for(let i=0;i<5;i++){
      drum('#d2aa63',-21.8+i*1.32,3.02,0,1.32,1.32,2.72,'z');
      for(const z of [-1.39,1.39])drum('#e1c785',-21.8+i*1.32,3.02,z,.99,.99,.12,'z');
    }
    for(const x of [-21.35,-16.85])axle(x,.57);
  }else{
    carriage(0,'#bb4635',10.8,true);carriage(-11.65,'#bb4635',10.8,true);
    box(metal,-5.8,1.13,0,1.15,.23,.45);
  }
  batch('railwayRollingStock',vehicle);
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
  const phase=steam?19:43;
  function update(time){
    const x=trainPosition(time,phase);vehicle.position.x=x;
    if(rods){rods.position.x=.28*Math.sin(x/.79);rods.position.y=.28*Math.cos(x/.79);}
  }
  update(0);
  return {line,vehicle,update};
}
