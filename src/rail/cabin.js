import {node,kit,sand,gold,iron,ink,sea,red,rust} from '../park/eastKit.js';
import {printBoard} from './table.js';

export function signalBox(parent){
  const root=node(parent,'Этрета · пост централизации',-12.7,4.7,-17.8);
  const k=kit(root,'Галерея и оконные рамы','quay');
  k.box(0,-.19,-1.26,9,.36,8.04,iron);
  for(const x of [-3.8,3.8]){
    for(const z of [-2,2])k.box(x,-4.88,z,.29,9.45,.29,ink);
    k.bar([x,-.4,2],[x,-8.92,-2],.14,red);
    k.bar([x,-9.24,2],[x,-6.58,8.2],.23,sea);
    k.bar([x,-6.58,2],[x,-6.58,8.2],.19,iron);
    for(const z of [-2.4,2.4])k.box(x,1.9,z,.19,3.8,.19,rust);
    const doorway=x<0;
    k.box(x,.61,doorway?-1.94:-1.26,.2,1.22,doorway?6.04:7.4,sea);
    for(const z of [-4.85,-4,-3.2,-2.4,-1.6,-.8,0,.8,1.6]){
      if(!doorway||z<1)k.box(x,2.35,z,.087,2.35,.087,iron);
    }
    if(doorway){
      k.box(x,1.34,1.08,.16,2.68,.14,rust);
      k.box(x,2.68,1.69,.16,.17,1.42,rust);
      k.box(x-.45,-.08,1.85,1.16,.16,1.62,sea);
    }
  }
  for(const z of [-4.94,2.41]){
    k.box(0,.61,z,7.68,1.22,.13,sea);
    for(const x of [-3,-2,-1,1,2,3])k.box(x,2.36,z,.091,2.41,.1,iron);
    for(const y of [1.23,3.08,3.64])k.box(0,y,z,7.85,.114,.21,rust);
  }
  k.box(0,3.79,-1.26,8.48,.21,7.99,ink);
  for(let i=0;i<27;i++)k.box(0,.015,2.27-i*.268,7.58,.037,.263,i%2?'#724333':'#86503a');
  // Stairs from the west end of the island platform across an overhead footbridge.
  for(let i=0;i<20;i++)k.box(-9.55+i*.28,-4.17+i*.217,12.76,.36,.19,1.66,iron);
  k.box(-4.3,-.13,7.61,1.52,.23,11.98,sea);
  for(const z of [11.99,13.53]){
    k.bar([-9.7,-3.07,z],[-4.17,1.18,z],.05,sand);
    for(let i=0;i<20;i+=3)k.box(-9.55+i*.28,-3.61+i*.217,z,.06,1.08,.06,iron);
  }
  for(const x of [-4.99,-3.61]){
    k.bar([x,1.07,2.74],[x,1.07,x< -4?11.99:13.43],.04,sand);
    for(let i=0;i<(x< -4?6:7);i++)k.box(x,.55,2.7+i*1.76,.06,1.11,.06,iron);
  }
  k.finish();
  return root;
}

function bell(audio,n){
  const ctx=audio?.ctx;
  if(!ctx||ctx.state!=='running'||audio.muted)return;
  for(let i=0;i<n;i++)for(const f of [902,1464,2154]){
    const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+.17*i;
    osc.frequency.value=f;osc.connect(gain);gain.connect(audio.masterGain);
    gain.gain.setValueAtTime(.052,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.49);
    osc.start(t);osc.stop(t+.5);
  }
}
export function instruments(root,audio){
  const B=BABYLON,scene=root.getScene(),k=kit(root,'Жезловые аппараты и индуктор'),dark='#312529';
  const face=B.MeshBuilder.CreatePlane('План путей',{width:2.43,height:1.08},scene);
  face.parent=root;face.position.set(0,1.51,-.08);
  const mat=face.material=new B.StandardMaterial('Эмаль и график',scene);
  const map=new B.DynamicTexture('Журнал Этрета',{width:1440,height:640},scene,false,B.Texture.BILINEAR_SAMPLINGMODE);
  map.uScale=-1;map.uOffset=1;
  mat.disableLighting=true;mat.emissiveTexture=map;mat.specularColor=B.Color3.Black();
  k.box(0,.77,0,4.8,.19,1.49,'#65362b');
  for(const x of [-2.21,2.21])k.box(x,.39,0,.14,.78,1.31,rust);
  k.box(0,1.48,.066,2.64,1.32,.196,dark);
  k.box(0,1.51,-.048,2.51,1.15,.036,gold);
  for(const s of [-1,1]){
    for(let n=0;n<12;n++)k.oval(s*1.276,.95+n*.101,-.044,.023,.023,.035,gold);
    const x=s*1.59;
    k.box(x,1.37,0,.52,1.01,.53,sea);
    k.box(x,.94,0,.58,.13,.61,ink);
    k.box(x,1.83,0,.57,.07,.61,ink);
    for(let j=0;j<5;j++){
      k.box(x,1.08+.07*j,-.281,.43,.042,.034,ink);
      k.pipe([x-.135,1.08+.07*j,-.309],[x+.135,1.08+.07*j,-.309],.016,gold);
    }
    k.pipe([x,1.59,-.25],[x,1.59,-.306],.17,sand);
    k.hoop(x,1.59,-.319,.35,.035,gold,'z');
    k.pipe([x,1.59,-.32],[x+.071*s,1.68,-.32],.013,red);
    k.pipe([x,1.84,0],[x,2.02,0],.025,ink);
    k.oval(x,2.02,0,.448,.28,.448,gold);
    k.pipe([x,2.12,0],[x,2.2,0],.032,ink);
    for(let h=0;h<4;h++)k.box(x+.36*s,.89+h*.044,-.12,.235,.04,.48,h%2?sand:rust);
  }
  const clock=node(root,'Часы дежурного',0,2.355,.02);
  k.pipe([0,2.355,.02],[0,2.355,-.077],.229,sand);k.hoop(0,2.355,-.078,.471,.034,gold,'z');
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    k.pipe([.19*Math.sin(a),2.355+.19*Math.cos(a),-.09],[.214*Math.sin(a),2.355+.214*Math.cos(a),-.09],.009,ink);
  }
  const hands=[.129,.176].map((h,i)=>{
    const a=node(clock,'Стрелка',0,0,-.119-i*.017),w=kit(a,'Сталь');
    w.box(0,h/2,0,.016,h,.009,ink);w.finish();return a;
  });
  const targets=new Map();
  const handles=['call','accept','issue','signal','return'].map((name,i)=>{
    const x=(2-i)*.41;
    k.box(x,.885,-.442,.353,.054,.51,ink);
    k.box(x,.915,-.442,.097,.012,.42,dark);
    const lever=node(root,'Рычаг '+name,x,.89,-.53),f=kit(lever,'Рукоять');
    f.pipe([0,0,0],[0,.209,0],.024,iron);
    f.pipe([0,.148,0],[0,.25,0],.046,[ink,gold,sea,red,sand][i]);
    f.oval(0,.25,0,.093,.069,.093,dark);
    const mesh=f.finish();mesh.isPickable=true;targets.set(mesh,name);
    return lever;
  });
  const staff=node(root,'Жезл с кольцом',1.125,.96,-.41),rod=kit(staff,'Латунь и эбонит');
  rod.pipe([0,0,0],[0,.48,0],.029,rust);rod.hoop(0,.56,0,.19,.023,gold,'z');
  for(let i=0;i<4;i++)rod.pipe([0,i*.076,0],[0,i*.076+.035,0],.041,gold);
  rod.finish();staff.rotation.z=-.42;
  k.finish();
  let stamp='',serial=-1,hits=[];
  return {
    tap(event){
      const rect=scene.getEngine().getRenderingCanvas().getBoundingClientRect();
      const p=scene.pick(event.clientX-rect.left,event.clientY-rect.top,m=>m===face||targets.has(m));
      if(!p?.hit)return;
      if(p.pickedMesh!==face)return targets.get(p.pickedMesh);
      const uv=p.getTextureCoordinates(),x=1440*(1-uv.x),y=640*(1-uv.y);
      return hits.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)?.k;
    },
    draw(line,d,page,notice){
      const time=480+2*line.now,tag=[Math.floor(line.now*2),line.serial,d.number,d.phase,page,notice,d.hold,d.noPower,d.here.closed,d.boarded,d.doors>0].join('|');
      if(tag===stamp)return;
      stamp=tag;
      if(line.serial!==serial&&serial!==-1)bell(audio,d.phase==='offered'?2:1);
      serial=line.serial;
      hits=printBoard(map.getContext(),line,d,page,notice);map.update();
      hands[0].rotation.z=time*Math.PI/360;hands[1].rotation.z=time*Math.PI/30;
      staff.setEnabled(!['issued','clear','running'].includes(d.phase));
      const stages=['idle','calling','offered','accepted','issued','clear','running','arrived'];
      const stage=stages.indexOf(d.phase);
      handles.forEach((l,i)=>l.rotation.x=(i===4?stage===7:i===3?stage===5:stage>=[1,3,4][i])?-.92:.49);
    },
    dispose(){mat.dispose();map.dispose()}
  };
}
