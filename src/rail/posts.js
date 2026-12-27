import {spanRig} from './drift.js';
import {node,kit,sand,gold,iron,ink,sea,red,rust,sign} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {placeTrain} from './line.js';
import {clamp} from './dispatch.js';

const walnut='#673829',ebony='#181d21',cream='#ffebb7',copper='#cc6f37';
function house(s){
  const room=node(s.root,'Пост · '+s.name,30,4.7,-16);
  const k=kit(room,'Кирпич, тёс и переплёты','quay');
  k.box(0,-.17,0,8,.31,6.6,walnut);
  k.box(0,3.54,0,8.6,.24,7.1,ink);
  for(const x of [-3.6,3.6]){
    for(const z of [-2.5,2.5]){
      k.box(x,-2.61,z,.35,12.1,.35,rust);
      k.box(x,-4.95,z,.7,.52,.7,iron);
    }
    k.bar([x,-.32,-2.5],[x,-6.19,7.9],.17,sea);
    k.bar([x,-6.19,-2.5],[x,-6.19,10.8],.23,iron);
    k.box(x,.45,0,.2,.9,5.6,sea);
    for(const z of [-1.4,0,1.4])k.box(x,2.16,z,.093,2.55,.09,walnut);
  }
  for(const z of [-2.64,2.64]){
    k.box(z>0?.69:0,.51,z,z>0?5.85:7.31,1.02,.16,sea);
    for(const y of [1.01,2.71,3.3])k.box(z>0&&y<2?.69:0,y,z,z>0&&y<2?5.86:7.4,.09,.22,walnut);
    for(let i=-3;i<=3;i++)if(i!==-3||z<0)k.box(i,2.17,z,.07,2.51,.1,walnut);
  }
  for(let i=0;i<24;i++)k.box(0,.009,2.46-i*.214,7.25,.025,.21,i%2?rust:'#884b32');
  k.box(-2.87,-.085,6.87,1.65,.17,8.11,iron);
  for(const s of [-1,1]){
    for(let i=0;i<=6;i++)k.box(-2.87+s*.75,.5,3+i*1.25,.06,1,.06,iron);
    k.bar([-2.87+s*.75,1,2.8],[-2.87+s*.75,1,10.68],.046,gold);
    k.bar([-2.87,1,11.1+s*.76],[-8.23,-3.12,11.1+s*.76],.045,gold);
  }
  for(let i=0;i<20;i++)k.box(-3.13-i*.267,-.19-i*.212,11.1,.3,.2,1.55,iron);
  const way=kit(s.root,'Служебные мостки');
  // A protected path along the outside of both throats.
  for(const side of [-1,1]){
    way.box(50*side,-.17,3.29,60,.19,1.65,iron);
    for(let i=21;i<=80;i+=4){
      way.bar([side*i,-.19,4],[side*i,-2.2,1.9],.084,sea);
      if(i<47||i>65)way.box(i*side,.42,4,.07,1,.07,iron);
    }
    for(const [a,b] of [[20,46],[66,80]])way.bar([side*a,.94,4],[side*b,.94,4],.044,sand);
    way.box(75*side,.28,3,.75,.75,.4,ink);
    way.box(75*side,.68,3,.82,.075,.46,gold);
  }
  // Access to the footway from the platform by the lift.
  way.box(23,5.02,.16,1.42,.19,7.36,sea);
  for(const z of [-3.16,3.54]){
    for(const x of [22.56,23.44])way.box(x,2.52,z,.078,5.1,.078,iron);
    for(let i=0;i<17;i++)way.bar([22.56,.23+i*.3,z],[23.44,.23+i*.3,z],.038,gold);
  }
  way.finish();
  k.finish();sign(room,s.label,.52,3.01,2.53,3.33,.48);
  return room;
}
function wires(parent,path,b){
  const a=path.stations[b.id].x,z=path.stations[b.id+1].x,count=2*Math.ceil((z-a)/80);
  const root=node(path.westRoot||parent,'Линия '+b.code);
  const west=kit(root,'Траверсы и медная пара');
  const east=b.id===3&&path.gap?kit(parent,'Провод Булони'):null;
  const loop=east?kit(parent,'Бронированная петля'):null;
  const hut=node(root,'Распайка');
  let last,lastX;
  for(let j=0;j<=count;j++){
    const x=a+(z-a)*j/count;
    const mid=path.gap&&b.id===3?x<=path.gap[0]&&x+(z-a)/count>path.gap[0]:j===count/2;
    if(path.gap&&x>path.gap[0]&&x<path.gap[1])continue;
    const k=east&&x>=path.gap[1]?east:west;
    const p=path.at(x),q=path.at(x+1),ang=Math.atan2(q[2]-p[2],q[0]-p[0]);
    const pos=(h,r)=>[p[0]-r*Math.sin(ang),p[1]+h,p[2]+r*Math.cos(ang)];
    if(j||!b.id){
      k.bar(pos(-1,1.78),pos(-.21,3.8),.115,iron);
      k.bar(pos(-.32,3.66),pos(6.88,3.66),.106,walnut);
      k.bar(pos(6.22,2.88),pos(6.22,4.44),.078,rust);
      k.bar(pos(5.58,3.66),pos(6.2,4.35),.049,iron);
    }
    for(const r of [3.11,4.21]){
      if(j||!b.id){
        k.bar(pos(6.28,r),pos(6.58,r),.071,cream);
        k.bar(pos(6.41,r),pos(6.48,r),.123,sand);
      }
      if(last&&x-lastX>100){
        // Anchored, armoured pair under the ferry, with a service loop for heave.
        const left=last(-6,r),right=pos(-6,r);
        west.bar(last(6.52,r),left,.061,ink);k.bar(pos(6.52,r),right,.061,ink);
        let from=left;
        for(let l=1;l<=24;l++){
          const u=l/24,to=left.map((v,i)=>v+(right[i]-v)*u-(i===1?184*u*(1-u):0));
          loop.bar(from,to,.09,ink);from=to;
        }
      }else if(last){
        const left=last(6.52,r),right=pos(6.52,r),m=left.map((v,i)=>(v+right[i])/2-(i===1?.71:0));
        k.bar(left,m,.021,ink);k.bar(m,right,.021,ink);
      }
    }
    if(mid){
      placeTrain(hut,path,x,2);
      k.bar(pos(-.13,1.61),pos(-.13,5.3),.19,sea);
    }
    last=pos;lastX=x;
  }
  west.finish();east?.finish();
  if(loop){
    const vector=x=>new BABYLON.Vector3(...path.at(x));
    const mesh=loop.finish();
    path.cable=spanRig(mesh,vector(path.gap[0]),vector(path.gap[1]));
    mesh.parent.parent=parent;
  }
  const h=kit(hut,'Испытательная коробка');
  h.box(0,-.12,3.5,4,.13,3.38,iron);
  h.box(0,1.33,3.5,1.13,1.21,.31,sea);
  h.box(0,1.33,3.326,.92,1.01,.066,walnut);
  for(const s of [-1,1]){
    h.pipe([s*.22,1.8,3.51],[s*.22,6.39,3.65],.022,ebony);
    h.pipe([s*.22,6.39,3.65],[s*.55,6.52,3.65],.025,ebony);
    for(const y of [1,1.67]){
      h.pipe([s*.22,y,3.31],[s*.22,y,3.18],.099,sand);
      h.pipe([s*.22,y,3.17],[s*.22,y,3.13],.05,gold);
    }
    h.box(s*1.8,.46,4.8,.1,1.1,.11,iron);
  }
  h.bar([-1.8,1,4.8],[1.8,1,4.8],.054,gold);h.finish();
  const link=node(hut,'Перемычка',0,1,3.15),l=kit(link,'Ножи');
  for(const x of [-.22,.22])l.box(x,.335,0,.056,.67,.033,copper);
  l.finish();
  return {hut,link};
}
function apparatus(root){
  const k=kit(root,'Электрожезловая пара и рама'),targets=new Map();
  function moving(key,x,y,z,draw){
    const r=node(root,key,x,y,z),f=kit(r,key);draw(f);
    const m=f.finish();m.isPickable=true;targets.set(m,key);return r;
  }
  k.box(0,.83,0,4.2,.15,1.45,walnut);
  for(const x of [-1.86,1.86])k.box(x,.41,0,.12,.82,1.19,walnut);
  for(const s of [-1,1]){
    const x=s*1.48;
    k.box(x,1.34,.12,.65,.88,.59,sea);
    for(const y of [.96,1.78])k.box(x,y,.12,.74,.1,.69,ebony);
    k.box(x,1.34,-.188,.57,.72,.043,ink);
    for(let i=0;i<4;i++){
      const y=1.055+i*.074;
      k.box(x,y,-.211,.44,.05,.024,ebony);
      k.pipe([x-.17,y,-.245],[x+.17,y,-.245],.015,gold);
    }
    k.pipe([x,1.52,-.213],[x,1.52,-.251],.15,cream);
    k.hoop(x,1.52,-.253,.31,.024,gold,'z');
    for(let j=-4;j<=4;j++)k.bar([x+.124*Math.sin(j*.35),1.52+.124*Math.cos(j*.35),-.259],[x+.1*Math.sin(j*.35),1.52+.1*Math.cos(j*.35),-.259],.005,ink);
    for(let i=0;i<4;i++){
      const u=x-.21+i*.14;
      k.box(u,.56,-.39,.12,.36,.19,'#af8756');
      k.box(u,.76,-.39,.135,.04,.2,ebony);
      k.pipe([u,.785,-.39],[u+.11,.785,-.39],.012,copper);
    }
    k.box(x,.369,-.39,.68,.054,.35,iron);
    k.oval(x,1.87,.13,.43,.25,.43,gold);
    k.pipe([x,1.9,.13],[x,2.05,.13],.028,ebony);
    for(const dx of [-.079,.079]){
      k.pipe([s*.89+dx,1.02,-.17],[s*.89+dx,1.36,-.17],.064,ebony);
      for(let j=0;j<13;j++)k.pipe([s*.89+dx,1.05+j*.021,-.17],[s*.89+dx,1.066+j*.021,-.17],.069,copper);
    }
    k.box(s*.89,1,-.17,.39,.09,.29,ink);
    k.bar([s*1.5,1.82,.33],[s*1.5,3.27,.33],.016,ebony);
    k.bar([s*1.5,3.27,.33],[s*3.47,3.27,.33],.015,ebony);
  }
  const gauges=[-1,1].map(s=>moving('call',s*1.48,1.52,-.274,f=>f.pipe([0,0,0],[0,.119,0],.011,red)));
  const contact=moving('issue',.89,1.377,-.17,f=>f.box(0,0,0,.34,.038,.15,gold));
  const levers=['road','bolt','accept','issue','signal'].map((key,i)=>{
    const x=(2-i)*.3;
    k.box(x,.921,-.35,.27,.046,.64,iron);k.box(x,.95,-.35,.074,.025,.58,ebony);
    return moving(key,x,.961,-.37,f=>{
      const c=[ebony,'#235687',cream,gold,red][i];
      f.pipe([0,0,0],[0,.42,0],.032,c);
      f.pipe([0,.39,0],[0,.58,0],.038,ebony);
      f.box(.055,.32,0,.019,.36,.033,gold);
      f.box(0,.279,-.033,.131,.094,.035,c);
      f.oval(0,.59,0,.084,.049,.084,gold);
    });
  });
  const staff=moving('issue',.98,.97,-.45,f=>{
    f.pipe([0,0,0],[0,.51,0],.028,ebony);
    for(let j=0;j<5;j++)f.pipe([0,j*.06,0],[0,j*.06+.029,0],.043,gold);
    f.hoop(0,.595,0,.19,.021,gold,'z');
  });
  staff.rotation.z=-.2;
  k.box(-.54,1.29,.17,.48,.76,.35,walnut);
  for(const x of [-.655,-.435])k.oval(x,1.54,-.055,.199,.199,.099,gold);
  k.pipe([-.54,1.31,0],[-.54,1.31,-.17],.07,ebony);
  k.hoop(-.54,1.31,-.16,.183,.034,gold,'z');
  const receiver=moving('hook',-.83,1.61,.043,f=>{
    f.pipe([0,-.32,0],[0,0,0],.044,ebony);
    for(const y of [0,-.32])f.pipe([0,y,.048],[0,y,-.094],.077,ebony);
  });
  const crank=moving('crank',-.33,1.21,-.076,f=>{
    f.box(.068,0,0,.165,.029,.035,gold);f.pipe([.14,0,0],[.14,0,-.163],.028,ebony);
  });
  const key=moving('dot',.389,1.033,.014,f=>{
    f.box(0,-.073,0,.45,.099,.32,walnut);f.pipe([0,0,.14],[0,0,-.229],.031,gold);
    f.pipe([0,0,-.234],[0,.053,-.234],.062,ebony);
  });
  for(const x of [.285,.535]){
    k.pipe([x,1.28,.19],[x,1.28,.08],.12,sand);k.hoop(x,1.28,.07,.245,.023,gold,'z');
    k.pipe([x,1.28,.06],[x,1.28,.04],.029,ebony);
  }
  k.finish();
  const scene=root.getScene(),B=BABYLON;
  const lamp=new B.HemisphericLight('Свет над рамой',new B.Vector3(0,1,-1),scene);
  lamp.diffuse=new B.Color3(1,.83,.62);lamp.intensity=1.24;
  lamp.groundColor=new B.Color3(.36,.34,.3);lamp.includedOnlyMeshes=root.getChildMeshes();
  lamp.parent=root;
  // A backlit enamel strip and the paper tape are one small changing atlas.
  const legend=B.MeshBuilder.CreatePlane('Надписи и лента',{width:2.22,height:.347},scene);
  legend.parent=root;legend.position.set(0,1.946,-.132);
  const mat=legend.material=new B.StandardMaterial('Эмаль',scene);
  const map=new B.DynamicTexture('Таблички',{width:1024,height:160},scene,false,B.Texture.BILINEAR_SAMPLINGMODE);
  map.uScale=-1;map.uOffset=1;mat.disableLighting=true;mat.emissiveTexture=map;
  let last,lastX;
  return {targets,dispose(){lamp.dispose();map.dispose();mat.dispose()},show(n,d,receiving){
    const b=n.block(d),out=['issued','clear','running'].includes(d.phase);
    const title=(receiving?d.target:d.here).label+'   •   '+b.code+'   •   Nº '+d.number;
    const tape=b.telegraph+b.letter||b.last;
    const msg=d.pilot?'ПРИКАЗ   /   ПРОВОДНИК':tape?'МОРЗЕ   '+tape:'ПУТЬ     ЗАМОК     ПРИЁМ     ЖЕЗЛ     ВЫХОД';
    if(last!==title+msg){
      last=title+msg;
      const c=map.getContext();
      c.fillStyle=walnut;c.fillRect(0,0,1024,160);c.fillStyle=gold;c.fillRect(7,7,1010,146);
      c.fillStyle=ink;c.fillRect(11,11,1002,138);c.fillStyle=cream;c.textAlign='center';
      c.font='bold 54px Georgia';c.fillText(title,512,66,928);
      c.fillStyle='#ffdb96';c.font='bold 35px Georgia';c.fillText(msg,512,125,957);map.update();
    }
    staff.setEnabled(!d.pilot&&!d.inserted&&!receiving&&!out);
    contact.position.y=d.phase==='accepted'?1.368:1.425;
    for(const [i,g] of gauges.entries())g.rotation.z=(b.cut||b.isolated||!b.charge)?-1:b.owner?.number===d.number?(i?1:-1)*.84:.12;
    receiver.rotation.z=b.phone?-.97:0;
    crank.rotation.z=b.phone?.due?n.now*12:0;
    key.rotation.x=b.letter?.length%2?.18:0;
    const pulled=[d.nextLane,d.bolted||d.section,d.section,out,d.phase==='clear'];
    levers.forEach((v,i)=>v.rotation.x=pulled[i]?-.73:.28);
  }};
}

export function fieldPosts(root,n,path,cabin,stocks){
  const rooms=n.stops.map(house),circuits=n.sections.map(b=>wires(root,path,b));
  const people=new Map(),B=BABYLON;
  const tokens=stocks.map(({root:r})=>{
    const mount=node(r,'Гнездо у машиниста'),rod=kit(mount,'Поездной жезл');
    rod.pipe([0,0,0],[0,.43,0],.024,ebony);
    rod.hoop(0,.521,0,.172,.022,gold,'x');
    for(let i=0;i<4;i++)rod.pipe([0,i*.075,0],[0,i*.075+.032,0],.036,gold);
    rod.finish();
    const paper=node(r,'Путевой приказ'),order=kit(paper,'Бланк');
    order.box(0,.17,0,.016,.34,.23,cream);
    for(let i=0;i<6;i++)order.box(0,.285-i*.029,0,.021,.006,.173,walnut);
    order.pipe([-.014,.074,.053],[.014,.074,.053],.033,red);
    order.finish();
    return {mount,paper};
  });
  function actor(parent,trade,x,y,z,yaw,visible,walk=0,seated=false){
    let a=people.get(parent);
    if(!visible){if(a?.root.isEnabled(false))a.root.setEnabled(false);return}
    if(!a){
      a=buildGroundCrew(parent,trade,people.size%4,trade,{seated});
      people.set(parent,a);
    }
    a.root.setEnabled(true);a.root.position.set(x,y,z);a.root.rotation.y=yaw;
    poseGroundCrew(a,n.now,walk,false);
  }
  const stands=n.stops.map((s,i)=>[-1,1].map((side,end)=>{
    const lever=node(s.root,'Балансир',side*75,.75,3),f=kit(lever,'Ручной перевод');
    f.pipe([0,0,0],[0,.61,0],.033,iron);f.pipe([0,.53,0],[0,.76,0],.053,red);
    f.oval(0,.3,0,.24,.21,.23,ink);f.finish();
    return ()=>{lever.rotation.z=(n.points[i][end]?1:-1)*.92};
  }));
  let panel,frame;
  const near=(eye,r,dist)=>B.Vector3.DistanceSquared(eye,r.getAbsolutePosition())<dist*dist;
  return {
    dispose(){panel?.dispose()},
    repairCamera(camera,b){
      camera('linesman',circuits[b.id].hut,[0,1.24,3.4],[.18,1.69,1.91]);
    },
    cameras(camera,d){
      const s=d.phase==='arrived'?d.index:d.index+d.dir,side=d.phase==='arrived'?(n.block(d).id===s?1:-1):-d.dir;
      const room=rooms[d.index],next=rooms[s];
      for(const [key,r] of [['stationdesk',room],['receivebox',next]]){
        camera(key,r,[0,1.31,-.1],[.04,1.79,-2.39]);
      }
      camera('magneto',room,[-.34,1.35,-.04],[-.05,1.88,-1.34]);
      camera('pointsman',n.stops[s].root,[side*75,.44,2.4],[side*72.45,1.58,3.45]);
      camera('postwindow',next,[side*74,-4.4,3.3],[side*3.47,1.78,1.91]);
      this.repairCamera(camera,n.block(d));
    },
    tap(e){
      if(!panel)return;
      const scene=root.getScene(),r=scene.getEngine().getRenderingCanvas().getBoundingClientRect();
      const p=scene.pick(e.clientX-r.left,e.clientY-r.top,m=>panel.targets.has(m));
      if(p?.hit)return panel.targets.get(p.pickedMesh);
    },
    update(id,d,eye){
      const receiving=id==='receivebox',inside=receiving||id==='stationdesk'||id==='magneto';
      const here=rooms[receiving&&d.phase!=='arrived'?d.index+d.dir:d.index];
      if(inside){
        if(!panel){frame=node(here,'Рама');frame.metadata={independentVisibility:true};panel=apparatus(frame)}
        frame.parent=here;panel.show(n,d,receiving);
      }
      if(frame&&frame.isEnabled(false)!==inside)frame.setEnabled(inside);
      for(const [i,r] of rooms.entries()){
        actor(r,'dispatch',.33,.05,-1.01,0,near(eye,r,37)&&!(inside&&r===here));
        for(const update of stands[i])update();
        const s=n.stops[i].root;
        const train=n.trains.find(t=>t.index+t.dir===i&&t.phase!=='idle'&&t.phase!=='arrived');
        const side=train?-train.dir:1;
        const u=train?clamp(train.phase==='calling'?train.age*.5:train.phase==='offered'?.5+train.age*.5:1):0;
        actor(s,'marshal',side*(70+4*u),-.05,3.3,side*Math.PI/2,near(eye,s,115)&&!(id==='pointsman'&&i===d.index+d.dir),u>0&&u<1?1:0);
      }
      actor(cabin,'dispatch',.16,.06,-1.04,0,near(eye,cabin,38)&&id!=='signalbox'&&id!=='goodsbook');
      for(const [i,{hut,link}] of circuits.entries()){
        const b=n.sections[i];
        link.rotation.x=b.cut?-1.31:b.isolated?-.66:0;
        actor(hut,'mechanic',.69,-.042,2.72,-.48,near(eye,hut,65)&&id!=='linesman');
      }
      for(const [i,{root:r}] of stocks.entries()){
        const t=n.trains[i];
        const token=tokens[i],valid=!t.inserted&&['issued','clear','running','arrived'].includes(t.phase);
        if(valid){
          const end=t.phase==='arrived'&&(t.index===0||t.index===4)?-t.dir:t.dir;
          token.mount.position.set(end*9.39,2.01,.92);
          token.paper.position.copyFrom(token.mount.position);
        }
        token.mount.setEnabled(valid&&!t.pilot);token.paper.setEnabled(valid&&!!t.pilot);
        actor(r,'driver',t.dir*8.33,.96,.46,t.dir*Math.PI/2,near(eye,r,68)&&!(id==='expresscab'&&t===d),0,true);
      }
    }
  };
}
