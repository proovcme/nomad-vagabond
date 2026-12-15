import {fittings} from '../props/shipInteriors.js';

const clamp=t=>Math.max(0,Math.min(1,t));
function ease(t){const u=clamp(t);return u*u*(3-2*u)}
const lerp=(a,b,t)=>a+(b-a)*t;
const ink='#1c3745',cream='#ffe5ad',red='#bf4227',gold='#eaa13d';

const actions={
  colossus:['Бортовой залп',9],carrier:['Вылет эскадрильи',14],
  destroyer:['Пуск торпед',6],torpedo_boat:['Пуск торпед',6],
  tug:['Гребные колёса',10],coaster:['Работа кранов',13],scout:['Подъём самолёта',12],
  grain_tender:['Ход и свисток',7.5]
};

// Dedicated gallery stage. Only visual transforms are changed, no game state.
export function cargoRig(root){
  const scene=root.getScene(),B=BABYLON;
  const rigs=root.derricks.map(([x,y,reach,rise],i)=>{
    const dir=i?-1:1;
    const swivel=new B.TransformNode('Derrick',scene);
    swivel.parent=root;swivel.position.set(x,y,0);
    const kit=fittings(scene,swivel,'Cargo boom and topping lift');
    kit.pipe([0,0,0],[reach,rise,0],.139,ink);
    kit.pipe([0,22.94-y,0],[reach,rise,0],.058,ink);
    kit.pipe([0,.12,0],[reach,rise+.1,0],.063,gold);
    kit.hoop(reach,rise-.07,0,.49,.11,gold,'z');kit.finish();
    const cable=B.MeshBuilder.CreateCylinder('Cargo runner',{height:1,diameter:.066,tessellation:8},scene);
    cable.parent=swivel;cable.material=new B.StandardMaterial('Steel cable',scene);
    cable.material.diffuseColor.set(.08,.14,.19);
    const load=new B.TransformNode('Slung cargo',scene);
    load.parent=swivel;
    const k=fittings(scene,load,'Crate and sling');
    k.box(0,0,0,2.19,1.57,1.54,i?red:gold);
    for(const s of [-1,1]){
      k.box(s*.84,0,0,.131,1.67,1.64,ink);
      for(const d of [-1,1]){
        k.bar([s*.84,.84,d*.78],[0,2,0],.046,ink);
        k.bar([-.94,s*.66,d*.79],[.94,-s*.66,d*.79],.05,cream);
      }
    }
    k.hoop(0,2.1,0,.28,.072,ink,'z');k.finish();
    return t=>{
      const phase=t-i*.86;
      const out=ease((phase-2.25)/2.53)-ease((phase-7.48)/2.54);
      const lift=ease(phase/2.1)-ease((phase-4.9)/1.21)+ease((phase-6.12)/1.25)-ease((phase-10.08)/2);
      swivel.rotation.y=-dir*1.23*out;
      const h=3.71-y+lift*9.3-out*1.1;
      load.position.set(reach,h,0);
      load.rotation.z=.052*Math.sin(phase*3.1)*out;
      cable.position.set(reach,(rise-.09+h+2.18)/2,0);
      cable.scaling.y=rise-.09-h-2.18;
    };
  });
  return t=>{for(const move of rigs)move(t)};
}

let audio;
function thunder(){
  if(!window.AudioContext)return;
  audio??=new AudioContext();
  audio.resume().catch(()=>{});
  const ctx=audio;
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const channel=noise.getChannelData(0);
  for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
  const sources=[];
  for(const [delay,gain,cut] of [[0,.62,2800],[.09,.54,750],[.37,.35,400],[.83,.24,310],[1.35,.17,170]]){
    const t=ctx.currentTime+delay;
    const n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
    n.buffer=noise;
    filter.frequency.setValueAtTime(cut,t);
    filter.frequency.exponentialRampToValueAtTime(82,t+.52);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(gain,t+.018);
    env.gain.exponentialRampToValueAtTime(.001,t+2.8);
    n.connect(filter).connect(env).connect(ctx.destination);n.start(t);sources.push(n);
  }
  return ()=>sources.forEach(n=>n.stop());
}

function whistle(){
  if(!window.AudioContext)return;
  audio??=new AudioContext();
  audio.resume().catch(()=>{});
  const ctx=audio,nodes=[];
  for(const [start,dur] of [[.35,1.25],[2.1,.7]]){
    const t=ctx.currentTime+start;
    for(const [freq,amp] of [[523,.09],[659,.07],[784,.04]]){
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type='triangle';
      osc.frequency.setValueAtTime(freq*.96,t);
      osc.frequency.exponentialRampToValueAtTime(freq,t+.14);
      osc.frequency.exponentialRampToValueAtTime(freq*.94,t+dur);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(amp,t+.09);
      gain.gain.setValueAtTime(amp,t+dur-.16);
      gain.gain.exponentialRampToValueAtTime(.0008,t+dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);osc.stop(t+dur+.05);nodes.push(osc);
    }
  }
  return ()=>nodes.forEach(n=>{try{n.stop()}catch{}});
}

// Painted particle silhouettes in 3D. A single shared sphere per ink colour
// gives the smoke a warm lit edge and a cooler, rising shadow.
function stageEffects(scene){
  const B=BABYLON,root=new B.TransformNode('Gallery effects',scene);
  const palette=['#fff5b2','#ffb42c','#d74e1d','#a4543b','#3e515d','#768790','#acb0a7','#e4d7b6','#fff1d2'];
  const paints=palette.map(hex=>{
    const p=new B.StandardMaterial('Print '+hex,scene);
    const c=B.Color3.FromHexString(hex);
    p.emissiveColor=c.scale(.61);p.diffuseColor=c.scale(.29);p.specularColor.setAll(0);
    return p;
  });
  const seed=B.MeshBuilder.CreateSphere('Cloud lobe',{segments:5,diameter:2},scene);
  seed.parent=root;seed.isVisible=false;
  const pieces=Array.from({length:156},(_,i)=>{
    const m=seed.clone('Puff '+i,root);
    m.isVisible=true;m.isPickable=false;
    return m;
  });
  const light=new B.PointLight('Amber bloom',B.Vector3.Zero(),scene);
  light.diffuse.set(1,.46,.085);light.intensity=0;
  let next=0;
  function paint(x,y,z,w,h,d,color){
    const m=pieces[next++];
    m.position.set(x,y,z);m.scaling.set(w,h,d);m.material=paints[color];
    m.setEnabled(true);
    return m;
  }
  function draw(model,key,t){
    root.parent=model;next=0;
    light.intensity=0;
    if(key==='grain_tender'&&t>=0&&t<6.8){
      for(let i=0;i<26;i++){
        const u=(t*1.1+i/26)%1;
        const burst=(t>.3&&t<1.7)||(t>2.0&&t<2.9)?1.35:.75;
        const r=(.11+.34*u)*burst*(1-u*.35);
        paint(-1.5+u*2.8+Math.sin(i*3.7)*.18,3.25+u*2.6,.12*Math.cos(i*2.1),r,r*.88,r,u<.25?8:u<.6?7:6);
      }
    }
    if(key==='colossus'&&t>=0&&t<4.2){
      light.position.set(-34,19,42);light.intensity=2.5*Math.exp(-t*7);
      const swell=1-Math.exp(-9*t);
      for(const [j,{yawPivot}] of model.mainTurrets.entries()){
        const {x,y}=yawPivot.position;
        for(let i=0;i<44;i++){
          const a=i*2.4+j*1.3,dist=Math.sqrt(i/44),speed=1+Math.sin(a*1.91)*.33;
          const age=t*speed;
          const tail=clamp((4.15-t)*.65);
          const r=(1.61+3.46*speed+1.54*Math.sin(a*7))*(.25+swell)*tail;
          const dx=Math.cos(a)*dist*(5+15*swell)+age*2;
          const dy=Math.sin(a)*dist*(2+10*swell)+age*6;
          const depth=31+Math.cos(a*4)*4+15*swell+12*age;
          const index=age<.41?i%3:age<.83?2+i%3:4+Math.floor((Math.sin(a)+1)*1.99);
          paint(x+dx,y+6+dy,depth,r,r*.91,r*1.27,index);
        }
        if(t<.51)for(let k=-3;k<=3;k++){
          const r=(1-t/.51)*2.8;
          const m=paint(x+k*2.84,y+6+k,36+swell*16,r,r*.74,r*6.86,k%2?1:0);
          m.rotation.y=k*.147;
        }
      }
    }
    while(next<pieces.length)pieces[next++].setEnabled(false);
  }
  root.setEnabled(false);
  return {root,draw,light};
}

export function fleetScenes(scene,camera,models,wing,button,still,onStart){
  const cranes=cargoRig(models.find(([id])=>id==='coaster')[3]);cranes(0);
  const effects=stageEffects(scene),canvas=scene.getEngine().getRenderingCanvas();
  let clip=null,stopAudio=null;
  // The exhibit animates the existing art in its own local frame.
  const tableaux=new Map();
  for(const [key,,,model] of models){
    if(!['destroyer','torpedo_boat'].includes(key))continue;
    const groups=model.torpedoRacks.map(({rack,stores})=>({
      node:rack,angle:rack.rotation.y,
      children:stores
        .map(n=>({node:n,origin:n.position.clone()}))
    }));
    tableaux.set(key,t=>{
      for(const {node,angle,children} of groups){
        node.rotation.y=lerp(angle,1.34,ease(t/1.76)*ease((6-t)/1.07));
        children.forEach(({node,origin},i)=>{
          const u=Math.max(0,t-2.08-i*.31);
          node.position.copyFrom(origin);
          node.position.x-=u*33;
          node.position.y-=u*u*1.67;
          node.rotation.z=u*.087;
          node.setEnabled(u<2.31);
        });
      }
    });
  }
  function reset(){
    if(!clip)return;
    const {model,alpha,beta,key}=clip;
    camera.alpha=alpha;camera.beta=beta;camera.target.setAll(0);
    if(key==='colossus'){
      for(const {yawPivot,rest} of model.mainTurrets)yawPivot.rotation.y=clip.mode==='cut'&&yawPivot.name.endsWith('_X')?Math.PI:rest;
      for(const t of model.turretCutaways||[])t.setOverride(null);
    }
    if(key==='carrier')for(const {root,x,z} of wing.bays){
      root.position.set(x,18.55,z);root.rotation.set(0,Math.PI/2,0);
    }
    tableaux.get(key)?.(0);
    if(key==='coaster')cranes(0);
    if(clip.pod)clip.pod.setEnabled(clip.visible);
    if(key==='scout')model.hoist(0,0);
    effects.light.intensity=0;effects.root.setEnabled(false);stopAudio?.();stopAudio=null;
    canvas.style.transform='';
    clip=null;
    button.textContent=actions[key][0];
  }
  function select(index,mode){
    reset();
    const [key,,,model]=models[index];
    const action=actions[key];
    button.hidden=!action||mode==='pair'||mode==='drawing';
    if(button.hidden)return;
    button.textContent=action[0];
    button.disabled=key==='carrier'&&!wing.ready;
    if(button.disabled)wing.loaded.then(()=>{if(button.textContent===action[0])button.disabled=!wing.ready});
    button.onclick=()=>{
      if(clip){reset();return}

      if((key==='colossus'||key==='grain_tender')&&window.AudioContext){
        audio??=new AudioContext();audio.resume().catch(()=>{});
      }
      onStart();
      clip={key,model,mode,alpha:camera.alpha,beta:camera.beta,t:0,duration:action[1]};
      if(key==='tug'&&mode==='cut'){
        clip.pod=model.paddles.find(p=>p.side>0).pod;
        clip.visible=clip.pod.isEnabled(false);
        clip.pod.setEnabled(true);
      }
      button.textContent='Завершить';
    };
  }
  function update(dt){
    if(!clip)return 1;
    const {key,model,duration,alpha,beta}=clip;
    const t=clip.t+=dt;
    if(t>=duration){reset();return 1}
    const cut=ease(t/1.48)*ease((duration-t)/1.6);
    const section=clip.mode==='cut';
    const air=key==='carrier',cargo=key==='coaster',big=key==='colossus';
    camera.alpha=lerp(alpha,air?2.36:cargo?1.31:2.06,cut);
    camera.beta=lerp(beta,section?1.31:air?1.07:cargo?1.22:1.04,cut);
    if(key==='scout'){
      const up=ease((t-1)/2.12)-ease((t-8.67)/2.07);
      const turn=ease((t-3.12)/2.3)-ease((t-6.28)/2.3);
      model.hoist(up,turn*1.72);
      camera.target.set(90*cut,-4*cut,4*cut);
      camera.alpha=lerp(alpha,.94,cut);
      return 1-.68*cut;
    }
    if(key==='grain_tender'){
      effects.root.setEnabled(true);effects.draw(model,key,t);
      if(!stopAudio)stopAudio=whistle();
      camera.target.set(.4*cut,.2*cut,0);
      camera.alpha=lerp(alpha,section?1.44:1.18,cut);
      camera.beta=lerp(beta,section?1.46:1.22,cut);
      return 1-.42*cut;
    }
    if(key==='tug'){
      camera.target.set(-3.55*cut,-3.26*cut,4.54*cut);
      camera.alpha=lerp(alpha,section?1.32:1.04,cut);
      camera.beta=lerp(beta,1.51,cut);
      return 1-.64*cut;
    }
    if(cargo){cranes(t);camera.target.y=1.4*cut;return 1-.06*cut}
    if(air){
      const fly=ease((t-4)/6.7);
      const tracking=ease(t/1.76);
      camera.target.set(lerp(37,-165,fly)*tracking,lerp(13,50,fly)*tracking,0);
      camera.alpha=lerp(alpha,1.88+.46*fly,tracking);
      for(const [i,{root,x,z,props}] of wing.bays.entries()){
        const age=Math.max(0,t-1.6*i);
        const position=time=>{
          const a=Math.max(0,time);
          const roll=clamp((a-2)/3.98),airborne=Math.max(0,a-5.98);
          const taxi=Math.min(1,a/2),along=taxi*taxi*(2-taxi);
          const distance=x+62.8-31;
          const speed=(distance*2-15.5*3.98)/3.98+15.5;
          const spread=(i-1)*21*ease(airborne/3.3);
          // Match the runway speed on both sides of the deck edge.
          const k=speed/(116-19*i);
          return new BABYLON.Vector3(
            x-31*along-15.5*3.98*roll-(distance-15.5*3.98)*roll*roll-speed/k*(1-Math.exp(-k*airborne)),
            18.55+1.79*ease((roll-.88)/.17)+(33-i*3)*(1-Math.exp(-airborne*.52)),
            z*(1-ease(along))+spread);
        };
        const delta=position(age+.008).subtract(position(age-.008));
        const yaw=age>0?Math.atan2(-delta.x,-delta.z):Math.PI/2;
        root.position.copyFrom(position(age));
        root.rotation.set(.216*ease((age-5.29)/.87)-.154*ease((age-7)/2),yaw,.29*(i-1)*Math.sin(Math.PI*clamp((age-5.98)/3.3)));
        for(const prop of props)prop.rotation.z=age*37;
      }
      return 1-.42*tracking+.23*Math.sin(Math.PI*fly);
    }
    if(!big){
      tableaux.get(key)(t);
      camera.alpha=lerp(alpha,1.13,cut);
      camera.beta=lerp(beta,section?1.14:.69,cut);
      camera.target.set(10*cut,0,5*cut);
      return 1-.088*cut;
    }
    const age=t-3.12;
    const turn=ease((t-.35)/2.44)*ease((duration-t)/1.56);
    for(const {yawPivot,rest} of model.mainTurrets){
      const baseYaw=section&&yawPivot.name.endsWith('_X')?Math.PI:rest;
      yawPivot.rotation.y=lerp(baseYaw,Math.PI/2,turn);
    }
    if(model.turretCutaways?.length){
      const loadPhase=t<3.12?.12+.60*clamp(t/2.95):.73+.25*clamp((t-3.12)/2.8);
      for(const tc of model.turretCutaways)tc.setOverride(loadPhase);
    }
    if(age>=0){
      effects.root.setEnabled(true);effects.draw(model,key,age);
      if(!stopAudio)stopAudio=thunder();
      if(!still){
        const kick=Math.min(24,canvas.clientWidth*.022)*Math.exp(-age*2.7);
        const x=kick*Math.sin(age*53+.35),y=kick*Math.cos(age*37);
        canvas.style.transform=kick<.12?'':'translate('+x+'px,'+y+'px) rotate('+Math.sin(age*31)*kick*.043+'deg)';
      }
    }
    camera.target.set(-15*cut,0,11*cut);
    return 1+.055*cut;
  }
  window.addEventListener('pagehide',()=>{reset();audio?.close()},{once:true});
  return {select,update,reset};
}
