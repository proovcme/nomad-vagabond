import {cloudWakes} from './cloudWake.js';
import {ChannelAir,weatherName,windText} from './channelAir.js';
import {addCloudVolume} from './nearClouds.js';

const wrap=(x,size)=>x-size*Math.floor(x/size+.5);
const sat=x=>Math.max(0,Math.min(1,x));

export function installWeather(world){
  const B=BABYLON,scene=world.scene;
  const air=world.air=ChannelAir.fromWorld(world);
  const baseFog=scene.fogColor.clone(),dark=B.Color3.FromHexString('#648398');
  const baseLight=world.sunDirLight.intensity;
  const instrument=document.getElementById('nav-weather');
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
      const [e,n]=air.chart(camera);
      for(const [j,bank] of banks.entries()){
        const k=j%9,layer=Math.floor(j/9);
        const north=n+wrap(k*330+layer*160+t*1.6-n,2970);
        const east=e+wrap(air.front(t,north)+(layer?185:-135)+100*Math.sin(j+t*.02)-e,4100);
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
      B.Color3.LerpToRef(baseFog,dark,w.cloud,scene.fogColor);
      scene.fogDensity=world.distanceHaze*(scene.metadata.graphicsQuality==='low'?1.28:1)+(.00195*w.rain+.00053*w.cloud)*(observer&&this.monument ? .19 : 1);
      const light=observer ? .87+1.65*(world.timeOfDay-.06)/.66:baseLight;
      world.sunDirLight.intensity=light*(1-w.cloud*.56);
      rain.setEnabled(!sheltered&&w.rain>.01);
      if(sheltered||w.rain<=.01)return;
      // Drop endpoints stay on the same world-space lattice during a camera pan.
      rain.alpha=.5*w.rain;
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
