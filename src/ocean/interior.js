import {node,kit,ink,iron,red,sand,gold,sea,glass,rust} from '../park/eastKit.js';
import {Passage,shipPlans} from './decks.js';

const cream='#f7e5bf',black='#102028',teal='#366562',wood='#80472c',wine='#813426',white='#e1ece0';
const sides=[-1,1];
function fittings(f,b,h){
  const {kind,x,z,w,depth:d,side:s}=b,face=z-s*d*.5;
  const box=(y,width,height,depth,col)=>f.box(x,y,z,width,height,depth,col);
  const peg=(u,y,r,col)=>f.pipe([x+u,y,face],[x+u,y,face-.042*s],r,col);
  const gauge=(u,y,r)=>{
    peg(u,y,r,gold);f.pipe([x+u,y,face-s*.04],[x+u,y,face-s*.054],r*.79,cream);
    f.bar([x+u,y,face-s*.058],[x+u+.29*r,y+.57*r,face-s*.058],.015,ink);
  };
  const top=Math.min(h-.25,2.1);
  switch(kind){
    case 'engine':
      box(.26,w,.45,d,iron);
      f.pipe([x-w*.49,.81,z],[x+w*.49,.81,z],d*.44,sea);
      for(let j=0;j<6;j++){
        const u=(j-2.5)*w/6;
        f.pipe([x+u,.81,z],[x+u,1.48,z],.148,iron);
        f.box(x+u,1.53,z,w*.14,.16,d*.67,ink);
        f.pipe([x+u,1.6,z],[x+u,1.84,z],.036,gold);
        peg(u,.48,.083,gold);
      }
      f.pipe([x-.5*w,1.82,z],[x+.5*w,1.82,z],.066,rust);
      f.hoop(x,.89,face,d*.71,.052,red,'z');gauge(0,.89,.154);break;
    case 'pump':case 'tank':case 'barrel':case 'mine':case 'drum':{
      const r=Math.min(w*.21,d*.42);
      box(.145,w,.26,d,ink);
      for(const sign of sides){
        const u=x+sign*.229*w;
        if(kind==='mine'){
          f.oval(u,.94,z,r*2,r*2,r*2,ink);
          for(const j of sides)f.bar([u,.95,z],[u+j*r,1.45,z],.054,gold);
          f.box(u,.53,z,r*1.48,.5,d*.71,iron);
        }else if(kind==='drum'){
          f.pipe([u-w*.16,.87,z],[u+w*.16,.87,z],r*.86,wood);
          for(let j=-3;j<=3;j++)f.hoop(u+j*w*.052,.87,z,r*1.7,j%3?.055:.12,j%3?iron:gold);
          f.box(u,.36,z,w*.34,.27,d*.5,iron);
        }else{
          const y=kind==='barrel'?1.26:top-.12;
          f.pipe([u,.21,z],[u,y,z],r,kind==='pump'?iron:kind==='tank'?teal:rust);
          for(const yy of [.31,y-.08])f.hoop(u,yy,z,r*2,.058,gold,'y');
          f.pipe([u,y,z],[u,y+.18,z],.064,iron);
          if(kind==='pump')gauge(u-x,y*.77,.132);
        }
      }
      if(kind!=='drum'&&kind!=='mine'){
        f.pipe([x-w*.46,.74,face],[x+w*.46,.74,face],.045,gold);
        f.hoop(x,.74,face-s*.07,.39,.043,red,'z');
        for(const v of sides)f.bar([x-.14,.74-.14*v,face-s*.07],[x+.14,.74+.14*v,face-s*.07],.029,red);
      }
      break;
    }
    case 'bunk':case 'bed':
      for(const y of kind==='bed'?[.63]:[.42,1.32]){
        box(y,w,.14,d,wood);box(y+.135,w*.97,.16,d*.94,cream);
        f.box(x+w*.14,y+.236,z,.65*w,.09,d*.96,kind==='bed'?white:sea);
        f.oval(x-.339*w,y+.28,z,w*.26,.184,d*.76,white);
      }
      for(const t of sides)for(const j of sides)f.box(x+.46*w*t,top*.47,z+j*d*.46,.056,top*.94,.056,gold);
      break;
    case 'sofa':case 'seat':
      box(.26,w,.48,d,wood);box(.51,w,.16,d,wine);
      f.box(x,.95,z+s*d*.4,w,.94,d*.19,wine);
      for(const j of sides)f.box(x+j*w*.48,.6,z,.072,.44,d,wood);
      for(let j=-2;j<=2;j++)f.oval(x+j*w*.19,1,z+s*d*.28,.064,.064,.064,gold);
      break;
    case 'table':
      box(.4,.13,.8,.13,iron);box(.82,w,.08,d,cream);
      for(const j of sides){
        const u=x+.25*w*j;
        f.pipe([u,.86,z],[u,.89,z],.206,white);f.hoop(u,.89,z,.33,.017,gold,'y');
        f.pipe([u+.24,.86,z],[u+.24,1.02,z],.066,sea);
      }
      box(1,.08,.28,.08,sea);f.oval(x,1.19,z,.25,.19,.23,red);break;
    case 'medical':case 'tools':case 'desk':case 'stove':
      box(.39,w,.77,d,kind==='medical'?white:teal);box(.83,w,.105,d,kind==='stove'?iron:wood);
      if(kind==='desk'){
        f.box(x-.11*w,.895,z,.51*w,.02,d*.76,cream);
        for(let i=0;i<5;i++)f.box(x-.19*w,.908,z+(i-2)*d*.095,.22*w,.005,.012,ink);
        f.pipe([x+.35*w,.89,z],[x+.35*w,1.32,z],.022,gold);
        f.oval(x+.35*w,1.32,z,.34,.18,.23,sea);
      }else if(kind==='stove'){
        for(const t of sides){
          const u=x+w*.23*t;
          f.pipe([u,.88,z],[u,1.29,z],.24,iron);f.pipe([u,1.29,z],[u,1.35,z],.27,sand);peg(t*.35,.62,.067,red);
        }
        f.box(x,top-.12,z,w*.96,.24,d,iron);
      }else{
        f.box(x,1.43,z+s*d*.42,w,1.1,.08,kind==='medical'?sea:wood);
        for(let j=-3;j<=3;j++){
          const u=x+j*w*.122;
          if(kind==='medical'){
            f.pipe([u,.91,z],[u,1.23,z],.082,j%2?rust:glass);
            f.box(u,1.1,z-s*.08,.098,.09,.024,white);f.box(u,1.25,z,.095,.07,.095,sand);
          }else{
            f.pipe([u,1.17,z],[u,1.69,z],.038,iron);f.hoop(u,1.73,z,.131,.039,gold,'z');
          }
        }
      }
      break;
    case 'boxes':case 'locker':
      for(let j=0;j<3;j++){
        const u=top/3;
        box((j+.5)*u,w,u-.034,d,kind==='boxes'?wood:iron);
        for(const t of sides)f.box(x+t*w*.41,(j+.5)*u,face,.064,u,.045,gold);
        f.box(x,(j+.56)*u,face,w*.3,.13,.034,cream);
      }
      break;
    default:
      box(top*.5,w,top,d,kind==='radio'?wood:teal);
      for(let j=-1;j<=1;j++){
        const u=j*w*.3;
        f.box(x+u,top*.5,face,w*.279,top*.9,.04,ink);
        gauge(u,top*.72,.16);
        for(const t of sides){
          peg(u+t*.1,top*.39,.057,j%2?red:gold);
          f.pipe([x+u+t*.1,top*.3,face],[x+u+t*.1,top*.21,face-.104*s],.026,iron);
        }
        if(kind==='radio')for(let i=0;i<4;i++)f.box(x+u,top*.52+.035*i,face-s*.03,w*.17,.011,.036,gold);
      }
  }
}
// One analytic pool of light per compartment, indexed in deck space.
// A row of cabins costs one shader, without scene lights or shadow maps.
function lamplight(mesh,other,d){
  const B=BABYLON;
  const shader=new B.ShaderMaterial('Бортовой свет',mesh.getScene(),{
    vertexSource:`
      precision highp float;
      attribute vec3 position,normal;
      attribute vec4 color;
      attribute vec2 uv;
      uniform mat4 worldViewProjection;
      varying vec3 p,n,paint;
      varying vec2 tc;
      void main(){
        gl_Position=worldViewProjection*vec4(position,1.);
        tc=uv;p=position;n=normal;paint=color.rgb;
      }`,
    fragmentSource:`
      precision highp float;
      varying vec3 p,n,paint;
      varying vec2 tc;
      uniform sampler2D grain;
      uniform vec4 room;
      uniform vec3 light;
      void main(){
        float dx=mod(p.x-room.x,room.y)-.5*room.y;
        vec3 ray=vec3(-dx,room.z-.24-p.y,-p.z);
        vec3 dir=normalize(ray+vec3(.001));
        float shade=.42+.85*max(0.,dot(n,dir));
        float occlusion=.67+.33*smoothstep(0.,.49,min(p.y,room.w-abs(p.z)));
        float spot=6.2/(1.+dot(ray,ray)*.63);
        vec3 enamel=texture2D(grain,tc).rgb;
        vec3 ambient=vec3(.37,.45,.53)*(.76+.22*n.y);
        vec3 col=paint*(.48+.65*enamel)*(ambient+light*spot*shade)*occlusion;
        gl_FragColor=vec4(pow(col/(.81+col),vec3(.4545)),1.);
      }`
  },{attributes:['position','normal','color','uv'],uniforms:['worldViewProjection','room','light'],samplers:['grain']});
  shader.setTexture('grain',mesh.material.albedoTexture);
  shader.setVector4('room',new B.Vector4(d.lo,(d.hi-d.lo)/d.rooms.length,d.h,d.width));
  mesh.material=other.material=shader;
  return shader;
}
function roomLights(root,layout){
  const B=BABYLON,g=kit(root,'Светильники');
  for(const room of layout.rooms)g.box(room.x,layout.h-.142,0,.81,.065,.285,cream);
  const mesh=g.finish(),m=new B.StandardMaterial('Матовое стекло плафонов',root.getScene());
  mesh.material=m;m.disableLighting=true;m.emissiveColor.set(1.34,1.1,.79);return m;
}
function level(parent,id,d){
  const base=node(parent,d.label,0,d.y,d.shift);
  const shell=node(base,'Съёмный борт'),port=kit(base,'Шпангоуты и настил'),star=kit(shell,'Внутренняя обшивка');
  const c=(d.lo+d.hi)/2,l=d.hi-d.lo,h=d.h,w=d.width;
  const moving=[];
  const covers=[];
  // Leave the actual shaft open in the ceiling, floor and transverse frames.
  function slab(f,s,y,t,col,hole){
    if(!hole||s>0){f.box(c,y,s*w*.5,l,t,w,col);return}
    const left=hole.x-.82,right=hole.x+.82;
    f.box((d.lo+left)*.5,y,-w*.5,left-d.lo,t,w,col);
    f.box((right+d.hi)*.5,y,-w*.5,d.hi-right,t,w,col);
    f.box(hole.x,y,-(w+1.41)*.5,1.64,t,w-1.41,col);
    f.box(hole.x,y,-.125,1.64,t,.25,col);
  }
  if(d.up){
    const v=d.up,rise=v.rise,x=v.x,z=v.z;
    for(const side of sides){
      const offset=side*.39;
      port.pipe([x-.61,.03,z+offset],[x+.22,rise+.84,z+offset],.046,gold);
      port.pipe([x-.21,.03,z+offset],[x+.52,rise+.84,z+offset],.031,iron);
      port.box(x+.37,rise+.84,z+offset,.38,.085,.084,gold);
      const tall=rise-h;
      if(tall>.15){
        port.box(x+side*.84,h+tall/2,z,.06,tall,1.23,teal);
        port.box(x,h+tall/2,z+side*.59,1.69,tall,.07,iron);
      }
    }
    const n=Math.ceil(rise/.28);
    for(let i=1;i<=n;i++){
      const u=i/n;
      port.box(x-.61+.83*u*rise/(rise+.84),rise*u,z,.19,.049,.79,i===n?gold:iron);
    }
    const cover=node(base,'Люк · '+v.high.label,x+.82,rise+.016,z),g=kit(cover,'Комингс');
    g.box(-.82,0,0,1.64,.064,1.16,teal);
    for(const t of sides){
      g.box(-.82,.044*t,0,1.44,.026,.99,sea);
      g.hoop(-.82,.11*t,0,.4,.045,red,'y');
      g.pipe([-.82,0,0],[-.82,.13*t,0],.041,gold);
      g.bar([-1,.11*t,0],[-.64,.11*t,0],.034,gold);
    }
    covers.push([v,cover,g.finish()]);
  }
  const elegant=['liner','geddes','ball'].includes(id),medical=id==='hospital';
  for(const s of sides){
    const f=s<0?port:star,z=s*w;
    slab(f,s,-.07,.14,elegant||d.outside?rust:iron,d.down);
    if(d.outside){
      for(const b of d.furniture){
        const {x,z,kind}=b;
        if((z>0?1:-1)!==s)continue;
        if(kind==='wheel'){
          f.box(x,.52,z,.65,1.04,.63,teal);f.hoop(x-.36,1.15,z,.48,.054,gold);
        }else if(kind==='stack'){
          f.pipe([x,0,0],[x+.84,7,0],1.38,red);
          f.pipe([x+.64,5.6,0],[x+.87,7.2,0],1.44,ink);
          for(let j=0;j<4;j++)f.hoop(x+j*.16,.28+j*1.42,0,2.88,.085,gold,'y');
        }else if(kind==='conning'){
          f.box(x,.51,z,2.22,1.02,1.28,teal);
          f.box(x,1.07,z,2.36,.1,1.34,rust);
          for(const t of sides){
            f.bar([x+t,.99,.48],[x+t,2.42,.48],.068,gold);
            f.pipe([x+t*.41,1.08,0],[x+t*.41,4.77,0],.084,iron);
            f.pipe([x+t*.41,4.71,0],[x+t*.41-.5,4.71,0],.118,ink);
            f.hoop(x-1.12,.7,t*.32,.37,.056,gold);
          }
          f.box(x,2.41,0,2.48,.14,1.44,sand);
        }else if(kind==='bitt'){
          f.pipe([x,0,z],[x,.83,z],.18,ink);
          f.pipe([x,.72,z],[x,.89,z],.235,gold);
          f.hoop(x,.24,z,.48,.059,rust,'y');
        }
      }
      for(let x=d.lo;x<d.hi;x+=2.35)f.bar([x,0,z],[x,1.1,z],.05,iron);
      for(const y of [.57,1.11])f.bar([d.lo,y,z],[d.hi,y,z],.056,gold);
      for(const x of [d.hi,d.lo])f.bar([x,1.11,z],[x,1.11,0],.058,gold);
      for(let j=1;j<=6;j++)f.box(c,.008,z*j/6,l,.014,.017,black);
      if(id==='covert'){
        f.box(6,.018,s*3.59,18,.034,7.18,gold);
        for(const x of [3,8,13,18])f.pipe([x,.105,0],[x,.105,s*7],.067,ink);
      }
      continue;
    }
    f.box(c,h*.5,z,l,h,.12,elegant?wood:medical?white:teal);
    f.box(c,h*.68,z-.073*s,l,h*.56,.052,medical?white:cream);
    f.box(c,h*.39,z-.11*s,l,.059,.047,gold);
    slab(f,s,h,.102,sand,d.up);
    if(!d.down||s>0)for(let i=0;i<6;i++)f.box(c,.008,s*(i+.48)*w/6,l,.014,.017,black);
    for(let i=d.lo+.4;i<d.hi;i+=1.38){
      if(s>0||!d.up||Math.abs(i-d.up.x)>.88)f.box(i,h-.091,z*.5,.087,.11,w,iron);
      f.box(i,h*.5,z-.102*s,.087,h,.092,iron);
    }
    if(s>0||!d.up)for(let j=0;j<3;j++){
      const dz=s*(.38+j*.117);
      f.pipe([d.lo,h-.13,dz],[d.hi,h-.13,dz],.041,j===0?gold:j===1?red:ink);
    }
    for(const x of [d.lo,d.hi]){
      f.box(x,h*.5,s*w*.5,.16,h,w,teal);
      f.box(x,h*.63,s*.32,.19,.14,.56,sand);
    }
    for(const v of d.doors){
      const size=w-v.gap;
      f.box(v.x,h*.5,s*(v.gap+size*.5),.17,h,size,iron);
      f.box(v.x,h*.5,s*v.gap,.185,h,.054,gold);
      const leaf=node(s<0?base:shell,'Створка',v.x,0,0),b=kit(leaf,'Задрайки');
      b.box(0,h*.5,s*v.gap*.5,.095,h-.12,v.gap,teal);
      b.box(0,h*.5,s*.026,.11,h-.22,.049,red);
      b.hoop(0,h*.62,s*v.gap*.5,.294,.034,gold);
      b.pipe([-.06,h*.62,s*v.gap*.5],[.06,h*.62,s*v.gap*.5],.126,glass);
      b.box(0,h*.39,s*.18,.17,.036,.23,gold);moving.push([leaf,v,s,b.finish()]);
    }
    for(const b of d.furniture)if(b.side===s)fittings(f,b,h);
  }
  if(!d.outside)for(const room of d.rooms){
    port.box(room.x,h-.091,0,1.02,.094,.36,ink);
    for(const s of sides){
      port.pipe([room.x+s*.425,h-.085,0],[room.x+s*.425,h-.2,0],.07,gold);
      port.box(room.x,h-.18,.146*s,.92,.032,.025,gold);
    }
  }
  const shader=lamplight(port.finish(),star.finish(),d);
  for(const entry of moving)entry[3].material=shader;
  const on=new BABYLON.Vector3(1.3,1,.65),off=new BABYLON.Vector3(.58,.062,.025);
  for(const entry of covers)entry[2].material=shader;
  const lamp=d.outside?null:roomLights(base,d);
  base.setEnabled(false);
  return {base,update(cut,enabled,power){
    if(base.isEnabled(false)!==enabled)base.setEnabled(enabled);
    if(!enabled)return;
    if(shell.isEnabled(false)===cut)shell.setEnabled(!cut);
    for(const [v,cover] of covers)cover.rotation.z=-v.angle*1.63;
    for(const [leaf,v,s] of moving)leaf.position.z=s*v.slide*(v.gap+.04);
    shader.setVector3('light',power?on:off);
    lamp?.emissiveColor.set(power?1.34:.62,power?1.1:.13,power?.79:.05);
  },dispose(){shader.dispose();lamp?.dispose();base.dispose()}};
}

export function outfit(parent,id,previous){
  const walk=previous||new Passage(shipPlans(id));
  const base=node(parent,'Палубы · '+id);
  const loaded=new Map();
  return {walk,base,update(cut,enabled,power){
    if(base.isEnabled(false)!==enabled)base.setEnabled(enabled);
    if(!enabled)return;
    const here=walk.d,target=walk.route?.target;
    for(const d of walk.levels){
      const show=cut||d===here||d===target||here.down?.low===d||target?.down?.low===d||
        here.up?.open&&d===here.up.high;
      if(show&&!loaded.has(d))loaded.set(d,level(base,id,d));
      loaded.get(d)?.update(cut,show,power);
    }
  },dispose(){for(const layer of loaded.values())layer.dispose();base.dispose()}};
}
