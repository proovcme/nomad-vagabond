import {cloudTop} from './park/cloudDeck.js';
import {cloudWakes} from './cloudWake.js';
import {spacing,ChannelAir,weatherName,windText} from './channelAir.js';
import {addCloudVolume} from './nearClouds.js';

const wrap=(x,size)=>x-size*Math.floor(x/size+.5);
const sat=x=>Math.max(0,Math.min(1,x));

// Build the discharge only when a cell fires. One emissive sheet with
// a branching leader, bloom and a world-space strike point held until decay.
function discharge(scene){
  const B=BABYLON;
  const bolt=B.MeshBuilder.CreatePlane('Разряд',{width:348,height:630},scene);
  bolt.isPickable=false;
  bolt.billboardMode=B.Mesh.BILLBOARDMODE_Y;
  const mat=bolt.material=new B.StandardMaterial('Разряд',scene);
  const tex=mat.emissiveTexture=new B.DynamicTexture('Ветви',{width:512,height:1024},scene,false);
  mat.opacityTexture=tex;tex.hasAlpha=true;bolt.alwaysSelectAsActiveMesh=true;
  mat.backFaceCulling=false;bolt.alphaIndex=20;
  mat.disableLighting=true;mat.fogEnabled=false;mat.disableDepthWrite=true;
  mat.alphaMode=B.Engine.ALPHA_ADD;
  const c=tex.getContext();
  let cell=-1;
  return (key,intensity,camera)=>{
    bolt.setEnabled(intensity>.015);
    if(intensity<=.015)return;
    mat.alpha=Math.sqrt(intensity);
    if(cell===key)return;
    cell=key;
    let seed=(key+23)*89;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const eye=camera.position,dir=camera.getForwardRay().direction;
    const side=(key%2?1:-1)*(.18+.21*random());
    const reach=430+85*random();
    bolt.position.set(eye.x+reach*(dir.x-dir.z*side),eye.y+reach*dir.y+38,eye.z+reach*(dir.z+dir.x*side));
    c.clearRect(0,0,512,1024);c.lineJoin='round';
    function branch(x,y,dx,n,thick){
      const path=new Path2D();path.moveTo(x,y);
      let drift=dx;
      for(let j=0;j<n;j++){
        if(j%6===0)drift=dx+(random()-.5)*8;
        x+=drift+(random()-.5)*14+(256-x)*.018;
        y+=3+random()*7;
        path.lineTo(x,y);
        if(thick>1&&random()<.071)branch(x,y,random()<.5?-6:6,Math.floor(random()*32+6),.82);
      }
      for(const [w,color] of [[15,'rgba(124,146,255,.09)'],[5,'rgba(176,187,255,.22)'],[1,'#fff7ef']]){
        c.lineWidth=thick*w;c.strokeStyle=color;c.stroke(path);
      }
    }
    branch(256,-6,0,172,3);
    const fade=c.createLinearGradient(0,0,0,1024);
    fade.addColorStop(0,'transparent');fade.addColorStop(.22,'white');fade.addColorStop(.8,'white');fade.addColorStop(1,'transparent');
    c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,512,1024);c.globalCompositeOperation='source-over';
    tex.update();
  };
}

export function installWeather(world,audio){
  const B=BABYLON,scene=world.scene;
  const air=world.air=ChannelAir.fromWorld(world);
  // One common advection origin for the distant weather. Integrating a
  // velocity at the camera would slide the whole sky on a camera switch.
  const current=new B.Vector2(),flow={},sample=air.origin.clone();sample.y=36;
  scene.metadata.ensignWind=(p,out)=>air.sample(p,world.simTime,out);
  scene.metadata.ensignClock=()=>world.simTime;
  let previous=world.simTime;
  const baseFog=scene.fogColor.clone(),dark=B.Color3.FromHexString('#748b9a');
  const baseLight=world.sunDirLight.intensity;
  const abyss=B.Color3.FromHexString('#164054');
  const instrument=document.getElementById('nav-weather');
  const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const skyWeather=new B.Vector2(),squall=new B.Vector4();
  const copper=B.Color3.FromHexString('#445566'),mist=B.Color3.FromHexString('#8da7b7');
  let bolt;
  // Observer traffic builds its hulls after the weather field is installed.
  let decks;
  let thunder=Infinity,lastStroke=-1,lastDeck=-1;
  function weatherLight(t,w,sheltered){
    // One broad sheet flash per cell. Use port time for the acoustic delay
    // and skip flashes during time lapse, including jumps over several cells.
    const clock=t-(world.weather.strokeOrigin??-8);
    const cell=Math.floor(clock/10);
    const age=clock-cell*10-1.6-1.23*Math.sin(cell*13.72);
    const flash=age>=0&&age<1.24&&!world.weather.accelerated&&!quiet?w.rain*Math.sin(Math.PI*age/1.24)**2:0;
    if(flash>.09&&lastStroke!==cell){
      lastStroke=cell;thunder=t+1.1+2.6*(1-w.rain);
    }
    if(t>=thunder){
      if(t-thunder<.16&&!sheltered&&!world.weather.accelerated)audio?.playDistantThunder();
      thunder=Infinity;
    }
    // Paint and timber retain water far longer than a frame.
    if(t-lastDeck>=.2){
      const seconds=lastDeck<0?0:t-lastDeck;
      lastDeck=t;wetDecks(t,seconds);
    }
    world.skyMat.setFloat('uLightning',flash);
    skyWeather.set(w.cloud,flash);
    for(const mat of world.cloudSeaMats)mat.setVector2('uWeather',skyWeather);
    return flash;
  }
  function wetDecks(t,dt){
    if(!decks){
      decks=[];
      for(const name of ['cfCruiserFlightDeckMat','cfCruiserDeckSteelMat','carrierFlightDeckPaint','colossusWeatheredTimber','harbourDeckPlate']){
        const mat=scene.getMaterialByName(name);
        if(mat?.albedoColor)decks.push({name,mat,color:mat.albedoColor.clone(),rough:mat.roughness,wet:0,wind:{}});
      }
    }
    for(const d of decks){
      const root=d.name==='carrierFlightDeckPaint'?world.airLine?.carrierGroup.ships[0]:
        d.name==='colossusWeatheredTimber'?world.channel?.traffic?.fleet.colossus:
        d.name==='harbourDeckPlate'?world.channel?.traffic?.atlantic.centre||world.airLine?.harbourShips[0]:
        world.vagabondBase?.group;
      if(!root)continue;
      const rain=air.sample(root.getAbsolutePosition(),t,d.wind).rain;
      if(!rain&&!d.wet)continue;
      d.wet+=(rain-d.wet)*(1-Math.exp(-dt/(rain>d.wet?2.1:42)));
      if(d.wet<.001&&!rain)d.wet=0;
      d.mat.roughness=d.rough*(1-.63*d.wet);
      d.color.scaleToRef(1-.24*d.wet,d.mat.albedoColor);
    }
  }
  const banks=[];
  // Distant painterly cloud banks acquire the same volumetric interior as
  // the existing cumulus when approached. Recycle a strip on either horizon.
  for(let i=0;i<18;i++){
    const width=490+105*Math.sin(i*7),height=width*.38;
    const node=B.MeshBuilder.CreatePlane('Front '+i,{width,height},scene);
    node.billboardMode=B.Mesh.BILLBOARDMODE_Y;
    node.isPickable=false;
    node.material=world.cloudBankMaterial.clone('Storm ink '+i);
    node.material.emissiveColor.set(.36,.46,.58);
    const volume=addCloudVolume(scene,node,[width*.49,height*.57,width*.32],100+i);
    const bank={node,volume,front:true,opacity:.8};
    banks.push(bank);world.cloudClusters.push(bank);
  }
  const lines=Array.from({length:scene.metadata.graphicsQuality==='low'?310:720},()=>[new B.Vector3(),new B.Vector3()]);
  const rain=B.MeshBuilder.CreateLineSystem('Channel rain',{lines,updatable:true},scene);
  rain.color.set(.77,.87,.94);rain.isPickable=false;rain.alwaysSelectAsActiveMesh=true;
  const reading={};
  const wakes=scene.metadata.cloudWakes===false?null:cloudWakes(world);
  world.weather={
    clouds(t,camera){
      if(t>previous){
        const dt=t-previous;previous=t;
        air.sample(sample,t,flow);
        current.x+=flow.x*dt;current.y+=flow.z*dt;
        for(const mat of world.cloudSeaMats)mat.setVector2('uCurrent',current);
      }
      const [e,n]=air.chart(camera);
      for(const [j,bank] of banks.entries()){
        const k=j%9,layer=Math.floor(j/9);
        const north=n+wrap(k*330+layer*160+t*1.6-n,2970);
        const east=e+wrap(air.front(t,north)+(layer?185:-135)+100*Math.sin(j+t*.02)-e,spacing);
        const height=226+53*layer+24*Math.sin(j*4+t*.015);
        const p=air.point(east,north,height);
        const cloud=air.sample(p,t,reading).cloud;
        const monument=this.monument;
        const fade=monument ? .16+.84*sat((Math.hypot(p.x-monument.position.x,p.z-monument.position.z)-560)/550) : 1;
        const alpha=fade*sat((1450-Math.hypot(north-n,east-e))/480)*cloud;
        bank.node.position.set(p.x,p.y,p.z);
        bank.node.material.alpha=bank.opacity=alpha;
      }
    },
    render(camera,at,observer,sheltered){
      const t=world.simTime,w=air.sample(at,t,reading);
      wakes?.(camera,t);
      if(instrument){
        instrument.hidden=observer;
        const text=weatherName(w)+' · '+windText(w);
        if(instrument.textContent!==text)instrument.textContent=text;
      }
      world.skyMat.setFloat('uFront',w.cloud);
      squall.set(air.eastX,air.eastZ,w.distance,w.storm);
      world.skyMat.setVector4('uSquall',squall);
      const flash=weatherLight(t,w,sheltered);
      if(flash&&!bolt)bolt=discharge(scene);
      bolt?.(Math.floor((t-(this.strokeOrigin??-8))/10),sheltered?0:flash,camera);
      B.Color3.LerpToRef(baseFog,dark,w.cloud,scene.fogColor);
      B.Color3.LerpToRef(scene.fogColor,copper,w.storm*.67,scene.fogColor);
      if(flash)scene.fogColor.scaleInPlace(1+flash*.49);
      scene.fogDensity=world.distanceHaze*(scene.metadata.graphicsQuality==='low'?1.28:1)+.00113*w.storm+(.0003*w.rain+.00019*w.cloud)*(observer&&this.monument ? .19 : 1);
      const below=sat((cloudTop(camera.position,t,scene.metadata.graphicsQuality==='low')+22-camera.position.y)/43);
      if(below){
        B.Color3.LerpToRef(scene.fogColor,mist,below,scene.fogColor);
        scene.fogDensity+=below*(.006+.002*Math.sin(t*.57));
      }
      const light=observer ? .87+1.65*(world.timeOfDay-.06)/.66:baseLight;
      const sun=world.sunDirLight;
      sun.intensity=light*(1-w.cloud*.56+flash*.59);
      if(observer){
        const day=sat((world.timeOfDay-.06)/.66),honey=4*day*(1-day);
        sun.diffuse.set(.50+.49*day+.24*honey,.68+.23*day-.11*honey,.99-.30*day-.42*honey);
        sun.specular.set(.53+.47*day,.66+.21*day,.95-.39*day);
        world.hemiLight.intensity=(.45+.53*day)*(1-.36*w.cloud+.19*flash);
        sun.diffuse.g*=1-.12*w.storm;
        sun.diffuse.b*=1-.22*w.storm;
      }
      const deep=sat((-camera.position.y-183)/100);
      if(deep){
        scene.fogDensity+=(.0021-scene.fogDensity)*deep;
        B.Color3.LerpToRef(scene.fogColor,abyss,deep,scene.fogColor);
        sun.intensity+=(1.08-sun.intensity)*deep;
        sun.diffuse.set(.75,.88,1);world.hemiLight.intensity=.76;
        if(deep>.46)sheltered=true;
      }
      rain.setEnabled(!sheltered&&w.rain>.01);
      if(sheltered||w.rain<=.01)return;
      // Drop endpoints stay on the same world-space lattice during a camera pan.
      rain.alpha=.37*w.rain;
      const eye=camera.position;
      for(let j=0;j<lines.length;j++){
        const [a,b]=lines[j],fall=22+(j%7);
        const y=eye.y+wrap(j*7.881-t*fall-eye.y,33);
        const age=(y-eye.y-16.5)/fall;
        const x=eye.x+wrap(j*13.349-age*w.x-eye.x,43);
        const z=eye.z+wrap(j*16.623-age*w.z-eye.z,43);
        a.set(x,y,z);
        b.set(x+w.x*.036,y-fall*.036,z+w.z*.036);
      }
      B.MeshBuilder.CreateLineSystem('Channel rain',{lines,instance:rain},scene);
    },
  };
}
