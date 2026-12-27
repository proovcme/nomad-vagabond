import {kit,node,sign,loft,rail,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';
import {buildGeneratedIsland} from '../islandGenerator.js?v=mission1';
import {centres,walls,machinePads} from './layout.js';
import {addGroundContact} from '../props/groundCrew.js';

const cream='#f3dfb8',brick='#c57550',slate='#486771',light='#b1dcdd';
const sides=[-1,1];
export function batch(parent,name,type){
  const f=kit(parent,name,type),finish=f.finish;
  f.finish=()=>{
    const m=finish(),mat=m.material,B=BABYLON;
    if(type==='brick'&&!mat.bumpTexture&&!(parent.getScene().getEngine() instanceof B.NullEngine)){
      mat.albedoTexture.dispose();
      const map=s=>new B.Texture('./assets/textures/nomad/port-brick'+s+'.webp',parent.getScene());
      mat.albedoTexture=map('');mat.bumpTexture=map('-normal');mat.bumpTexture.level=.48;
    }
    if(type==='lamp')mat.emissiveColor.set(1,.51,.125);
    if(type==='fire')mat.emissiveColor.set(3,.52,.025);
    return m;
  };
  return f;
}
export function slope(f,a,b,w,h,tone){
  const dy=b[1]-a[1],dz=b[2]-a[2];
  f.shape(BABYLON.VertexData.CreateBox({width:w,height:h,depth:Math.hypot(dy,dz)}),
    a[0],(a[1]+b[1])/2,(a[2]+b[2])/2,tone,BABYLON.Quaternion.RotationAxis(BABYLON.Axis.X,-Math.atan2(dy,dz)));
}
export function apron(root){
  const island=buildGeneratedIsland(root.getScene(),{parent:root,seed:'Crown propellers',style:'industrial',radiusX:94,radiusZ:58,depth:71,topY:-11,fractured:true});
  const f=kit(root,'Набережная','quay'),m=kit(root,'Быки и фермы');
  // The detailed slab surface is a separate mesh. Leave depth clearance
  // beneath it so the fallback deck cannot compete with it in flyovers.
  f.box(4,-2.05,-5,172,3.90,94,'#978d79');
  f.box(4,-7,-5,153,9,83,'#867666');
  for(const z of [-52,42]){
    m.box(4,-1,z,172,.48,.32,ink);
    for(let i=0;i<17;i++){
      const x=-76+i*10;
      f.box(x,-4,z,1.3,8,1.3,'#c7ae83');
      m.bar([x,-1,z],[x*.86,-13,z*.62],.54,iron);
      m.bar([x,-1,z],[x+10,-5,z*.89],.21,rust);
      m.bar([x+10,-1,z],[x,-5,z*.89],.21,ink);
      if(z<0||x<-56||x>-36)rail(m,x+5,0,z,10);
    }
  }
  for(const x of [-81,89]){
    for(let z=-51;z<42;z+=3)m.box(x,.57,z,.1,1.14,.11,red);
    for(const y of [.46,1])m.pipe([x,y,-51],[x,y,42],.06,sand);
  }
  for(const z of [16,17.4,22,23.4]){
    m.box(-19,.045,z,118,.09,.13,ink);
    for(let x=-78;x<39;x+=2)f.box(x,.019,z+.25,.33,.038,1.12,rust);
  }
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=67+20.4*Math.cos(a),z=20.4*Math.sin(a);
    f.box(x,-1,z,2.4,3.8,2.4,slate);
    m.box(x,1,z,2.55,.18,2.55,gold);
  }
  m.finish();f.finish();
  return island;
}
function elevation(group){
  return [batch(group,'Кладка','brick'),kit(group,'Переплёты'),kit(group,'Остекление','glass')];
}
function facade([b,m,g],x,z,w,d){
  const along=w>d,len=along?w:d;
  const panel=(f,a,y,l,h,t,c)=>f.box(x+(along?a:0),y,z+(along?0:a),along?l:t,h,along?t:l,c);
  panel(b,0,1.21,len,2.42,.51,brick);
  panel(m,0,.4,len,.8,.62,slate);
  panel(g,0,6.1,len,7.44,.15,light);
  panel(b,0,10.36,len,1.26,.51,brick);
  for(const y of [2.4,6,9.73,10.95])panel(m,0,y,len,.21,.77,cream);
  for(const y of [4.23,7.8])panel(m,0,y,len,.09,.24,ink);
  const n=Math.round(len/2);
  for(let i=0;i<=n;i++){
    const a=len*(i/n-.5);
    if(i%3===0||i===n){
      panel(b,a,5.51,.64,11.02,.92,brick);
      panel(m,a,10.71,.89,.53,1.1,cream);
      panel(m,a,1.1,.88,2.2,1.04,slate);
    }else panel(m,a,6,.12,7.12,.28,ink);
  }
}
function roof(f,g,x,h){
  // North lights above three pitches, with open-web bowstrings below.
  for(let i=0;i<3;i++){
    const z=-24+i*11.4;
    slope(f,[x,h,z],[x,h+3.45,z+8.8],36,.32,slate);
    slope(g,[x,h+3.45,z+8.8],[x,h,z+11.4],36,.17,light);
    f.box(x,h+3.45,z+8.8,36,.26,.48,ink);
    for(let j=-18;j<=18;j+=3){
      const u=x+j;
      f.bar([u,h,z],[u,h+3.54,z+8.8],.12,iron);
      f.bar([u,h+3.54,z+8.8],[u,h,z+11.4],.13,ink);
      if(j%6)continue;
      f.box(u,h-.18,z+5.7,.24,.38,11.4,ink);
      for(let k=0;k<4;k++)f.bar([u,h,z+k*2.2],[u,h+.86*(k+1),z+(k+1)*2.2],.085,sea);
    }
    for(const s of sides)for(let k=0;k<12;k++){
      const u=(k+.5)*.95,t=Math.min(u/8.8,(11.4-u)/2.6)*3.42;
      f.box(x+s*17.84,h+t*.5,z+u,.31,t,.96,slate);
    }
  }
}
export function halls(root,shell){
  const back=elevation(root),front=elevation(shell),[b,m,g]=front;
  for(const a of walls)if(a[1]>=-24)facade(a[1]===10?front:back,...a);
  for(const x of [-72,-36,0,36]){
    back[1].box(x,8.35,0,.5,5.3,4.1,ink);
    back[1].box(x,5.7,0,.64,.34,4.4,gold);
  }
  for(const [i,x] of centres.entries()){
    for(const z of [-24,10]){
      const [brickwork,trim]=z>0?front:back;
      brickwork.box(x,8.45,z,4.2,5,.72,brick);
      trim.box(x,5.85,z,6,.42,2,ink);
      for(const s of sides){
        trim.box(x+s*4.2,3,z,4.18,6,.76,sea);
        for(let j=0;j<7;j++)trim.box(x+s*(2.5+.54*j),3,z,.064,5.97,.83,iron);
        for(const y of [.18,3,5.85])trim.box(x+s*4.2,y,z,4.31,.13,.92,ink);
      }
    }
    roof(m,g,x,i===2?21:11);
    for(const s of sides){
      const u=x+4.8*s;
      b.box(u,7,10.55,1.36,14,1.2,brick);
      m.box(u,7,11.21,.53,12,.18,cream);
      m.box(u,13.8,10.55,1.67,.54,1.6,sand);
      for(const y of [1.1,6.1,11.5])m.box(u,y,10.6,1.51,.45,1.6,ink);
    }
    b.box(x,11.7,10,9.5,2.7,.9,brick);
    for(let j=0;j<3;j++)m.box(x,12.95+j*.38,10,10-j*2,.4,1.12,j%2?sea:cream);
    m.box(x,8.36,10.48,8.38,2.24,.36,ink);
    sign(shell,['I   ЛОПАСТИ','II   ВТУЛКИ','III   СБОРКА'][i],x,8.36,10.69,8.18,1.96);
    for(const k of [-1,1])for(const j of [0,1,2])m.box(x+k*(2.5+j*.48),11,10.59,.23,1.77-j*.32,.34,cream);
    m.hoop(x,11,10.62,2.22,.19,gold,'z');
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2+.63;
      m.oval(x+Math.cos(a)*.56,11+Math.sin(a)*.56,10.72,1.03,.32,.21,gold,a);
    }
    if(i===2){
      for(const s of sides){
        g.box(x,16,-7+s*17,36,10,.23,light);
        g.box(x+s*18,16,-7,.23,10,34,light);
        for(let j=-18;j<=18;j+=3){
          m.box(x+j,16,-7+s*17,.38,10,.63,sea);
          m.box(x+s*18,16,-7+j*.94,.63,10,.38,sea);
        }
        for(const y of [11,14,17,20.8]){
          m.box(x,y,-7+s*17,36,.32,.51,ink);m.box(x+s*18,y,-7,.51,.32,34,ink);
        }
      }
      m.box(x,18.3,10.57,32,2.8,.32,ink);
      sign(shell,'КОРОЛЕВСКИЕ   ВИНТОВЫЕ   ЗАВОДЫ',x,18.3,10.77,31.7,2.66);
    }
  }
  for(const x of [-32,-25]){
    const z=-20;
    loft(back[0],[[0,2.3],[6,2.14],[30,1.31],[36,1.18]].map(([y,r])=>Array.from({length:28},(_,i)=>[x+r*Math.cos(i*Math.PI/14),y,z+r*Math.sin(i*Math.PI/14)])),brick);
    for(let j=0;j<9;j++){
      const y=15+j*2.6;
      back[1].hoop(x,y,z,4.6-.062*y,j>4?.67:.16,j%2?cream:ink,'y');
    }
    back[1].pipe([x,35.9,z],[x,36.03,z],1.29,ink);
  }
  for(const a of [...back,...front])a.finish();
}
export function inside(root,shell){
  const f=kit(root,'Крановые пути'),r=kit(shell,'Фермы покрытия'),l=batch(shell,'Промышленные светильники','lamp');
  for(const [x,z,w,d] of machinePads.slice(0,11)){
    addGroundContact(node(root,'Тень',x,0,z),'под станиной',w*1.52,d*1.56);
    f.box(x,.055,z,w,.11,d,iron);
    for(const s of sides){
      f.box(x+s*w/2,.016,z,.12,.03,d,gold);
      f.box(x,.016,z+s*d/2,w,.03,.12,gold);
    }
    for(let i=0;i<w;i++)f.box(x+i-w/2,.113,z+d/2-.23,.22,.018,.49,i%2?gold:ink,-.38);
  }
  for(const z of [-1.52,1.52])f.box(-18,.009,z,107,.018,.084,sand);
  for(const x of centres){
    const y=x===18?18:8.6;
    for(const s of sides){
      f.box(x+s*16.8,y,-7,.38,.54,34,ink);
      f.box(x+s*16.8,y+.26,-7,.69,.14,34,gold);
      for(const z of [-22,-15,-8,3,8]){
        f.box(x+s*17.23,y/2,z,.33,y,.35,sea);
        f.bar([x+s*17.23,y-2,z],[x+s*15,y,z],.17,ink);
      }
    }
    for(const z of [-18,-7,4]){
      r.box(x,y+1,z,35.5,.25,.36,ink);
      for(let j=0;j<12;j++){
        const a=x-17.7+j*2.95;
        r.bar([a,y+1,z],[a+1.48,y+2.35,z],.086,iron);
        r.bar([a+1.48,y+2.35,z],[a+2.95,y+1,z],.086,iron);
      }
      for(const u of [-12,0,12]){
        r.pipe([x+u,y+1,z],[x+u,y-.68,z],.036,ink);
        r.pipe([x+u,y-.68,z],[x+u,y-1.08,z],.23,sea);
        r.oval(x+u,y-1.08,z,1.22,.43,1.22,ink);
        l.oval(x+u,y-1.22,z,1,.28,1,sand);
      }
    }
    for(const z of [-10.8,-9.2])r.box(x,y+.13,z,34,.86,.37,gold);
    r.box(x+3,y+.7,-10,3,1.02,2.54,sea);
    for(const s of sides)r.pipe([x+3+s*.39,y+.36,-10],[x+3,y-2.44,-10],.038,ink);
    r.hoop(x+3,y-2.65,-10,.54,.11,gold,'z');
  }
  f.finish();r.finish();return l.finish();
}

// A landmark above the shared party wall. The clock uses port minutes.
export function clockTower(shell,world,actions){
  const n=node(shell,'Часы заводоуправления',0,0,6);
  const f=kit(n,'Рёбра часовой башни'),b=batch(n,'Водонапорная башня','brick');
  b.box(0,20,0,8.35,18,8.35,'#c07656');
  for(const d of [-1,1])for(const s of [-1,1]){
    f.box(4.09*d,19.93,4.09*s,.6,18.3,.6,sand);
    f.box(d*2.65,17.1,4.27*s,.49,10,.21,sea);
    f.box(d*4.27,17.1,s*2.65,.21,10,.49,sea);
  }
  for(const y of [11.34,21.56,22.07,29,29.52])f.box(0,y,0,9.21,.36,9.21,y===29?ink:sand);
  for(let i=0;i<5;i++)f.box(0,30+i*.62,0,8.52-i*1.53,.66,8.52-i*1.53,i%2?iron:sea);
  f.pipe([0,31,0],[0,42,0],.142,ink);f.oval(0,42,0,.68,.68,.68,gold);
  f.pipe([0,25.57,4.21],[0,25.57,4.46],3.02,sand);
  f.hoop(0,25.57,4.52,6.11,.29,ink,'z');
  f.hoop(0,25.57,4.58,5.83,.083,gold,'z');
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30,r=i%5?2.54:2.17;
    f.bar([r*Math.sin(a),25.57+r*Math.cos(a),4.52],[2.71*Math.sin(a),25.57+2.71*Math.cos(a),4.52],i%5?.033:.11,ink);
  }
  for(const d of [-1,1])for(let i=-2;i<=2;i++)
    f.box(4.28*d,25.54,i*1.1,.19,4.67-Math.abs(i)*.69,.67,ink);
  b.finish();f.finish();
  for(const [length,period,tone] of [[2.27,60,red],[1.68,720,ink]]){
    const hand=node(n,'Стрелка',0,25.57,length>2?4.71:4.88),p=kit(hand,'Часы');
    p.box(0,.41*length,0,.19,1.18*length,.11,tone);p.oval(0,0,0,.46,.46,.26,tone);p.finish();
    actions.push(s=>hand.rotation.z=-(480+s.time*2)*2*Math.PI/period);
  }
  const sock=node(n,'Ветроуказатель',0,40,0),fabric=kit(sock,'Рукав','bunting');
  for(let i=0;i<6;i++)loft(fabric,[i,i+1].map(j=>Array.from({length:16},(_,k)=>{
    const a=k*Math.PI/8,r=1.09-.106*j;
    return [.22+1.26*j,r*Math.sin(a),r*Math.cos(a)];
  })),i%2?sand:red);
  fabric.finish().material.backFaceCulling=false;
  const wind={},mast=world.channel.traffic.stops.factory.add(new BABYLON.Vector3(0,40,6));
  actions.push(s=>{
    world.air.sample(mast,world.simTime,wind);
    sock.rotation.y=-Math.atan2(wind.z,wind.x);
    sock.rotation.z=-Math.max(0,1.07-wind.speed*.084)+.054*Math.sin(s.time*4);
  });
}
