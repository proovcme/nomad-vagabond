import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {node,kit,engine,rail,loft,consoleDesk,ink,iron,red,sand,gold,sea,glass,rust} from '../park/eastKit.js';
import {airborne} from './register.js';
import {pi} from './expedition.js';

const sides=[-1,1],ivory='#f7ead0',blue='#163b52',mint='#72a99d',black='#1c2934',orange='#d96a31';
function skin(f,side,frames,colour,well=false){
  // Separate longitudinal plates. Duplicate the seam vertices so that a
  // cut never changes the smoothing on the other half of the fuselage.
  const rings=frames.map(([x,y,h,w])=>Array.from({length:17},(_,j)=>{
    const u=(j/16+(side>0?0:1))*pi;
    return [x,y+h*Math.cos(u),w*Math.sin(u)];
  }));
  const pos=rings.flat(2),indices=[],normals=[];
  for(let i=1;i<rings.length;i++)for(let j=0;j<16;j++){
    if(well&&frames[i][0]<=15&&frames[i-1][0]>=-3&&(side>0?j<3:j>=13))continue;
    const a=17*(i-1)+j;
    indices.push(a,a+17,a+1,a+1,a+17,a+18);
  }
  BABYLON.VertexData.ComputeNormals(pos,indices,normals);
  f.shape({positions:pos,indices,normals},0,0,0,colour);
}
function screw(parent,x,y,z,r,axis='x'){
  const rotor=node(parent,'Рабочее колесо',x,y,z),k=kit(rotor,'Лопасти');
  k.oval(0,0,0,r*.38,r*.38,r*.38,gold);
  for(let i=0;i<4;i++){
    const t=i*pi/2,z=r*.54*Math.cos(t),v=r*.54*Math.sin(t);
    if(axis==='x')k.oval(0,v,z,.09,z? r*.23:r*.97,z?r*.97:r*.23,iron);
    else k.oval(v,0,z,z?r*.23:r*.97,.12,z?r*.97:r*.23,iron);
  }
  k.finish();return t=>rotor.rotation[axis]=t;
}
function cross(k,x,y,z,r){
  k.box(x,y,z,r,.28*r,.09,red);k.box(x,y,z,.28*r,r,.1,red);
}
function crane(k,x,y,z,l){
  k.pipe([x,y,z],[x,y+3,z],.66,iron);
  for(const s of sides){
    k.bar([x,y+2,z+s*.55],[x-l,y+8,z+s*.16],.28,gold);
    k.bar([x,y+8,z],[x-l,y+8,z+s*.16],.075,ink);
  }
  k.box(x,y+5,z,.24,6,.24,iron);
  k.pipe([x-l,y+8,z],[x-l,y+3,z],.04,ink);k.hoop(x-l,y+3,z,.53,.1,red,'z');
}
function saloon(k,x,y,z,n){
  for(let i=0;i<n;i++){
    const u=x+i*2.6;
    k.box(u,y+.8,z,1.3,.09,1.25,ivory);
    k.pipe([u,y,z],[u,y+.8,z],.076,gold);
    for(const s of sides){
      k.box(u+s*.85,y+.42,z,.54,.2,.83,red);
      k.box(u+s*1.1,y+.69,z,.1,.76,.82,rust);
    }
    k.pipe([u,y+.85,z],[u,y+1.23,z],.063,sea);
    k.oval(u,y+1.27,z,.31,.16,.28,orange);
  }
}
function cabins(k,id,l,r){
  const n=Math.floor(l*.68/2.5),x=-n*1.25;
  k.box(0,0,-.4,l*.77,.19,r,rust);
  for(let i=0;i<=n;i++){
    const a=x+i*2.5;
    k.pipe([a,-r*.68,0],[a,r*.73,0],.065,gold);
    if(!(i%4))k.box(a,0,-r*.24,.12,r*1.44,.55*r,iron);
    if(id==='hospital'){
      k.box(a+1.21,.67,-.59,2.2,.36,1.25,ivory);k.oval(a+.55,.94,-.59,.67,.29,.88,sand);
      k.box(a+1.4,.93,-.59,1.29,.21,1.2,mint);
    }else if(!['liner','geddes'].includes(id)){
      k.box(a+.98,-r*.38,-.34,1.66,r*.42,.97,i%3?sea:iron);
      for(const j of [-.6,.6])k.box(a+.98+j,-r*.38,.17,.1,r*.42,.061,gold);
    }
  }
  if(['liner','geddes'].includes(id))saloon(k,x,.1,-.38,n-1);
  else if(id!=='hospital'){
    for(let i=0;i<Math.floor(l*.37/4);i++)engine(k,i*4,.09,-.36,3.55);
    for(let i=0;i<4;i++)k.pipe([x,.32+i*.43,-.35],[-2,.32+i*.43,-.35],.16,i%2?gold:red);
  }
  k.pipe([x,-.3,0],[l*.44,-.3,0],.116,gold);
}
function boat(a,k,p,c,anim,detail){
  const {len:l,id}=a,sub=['diver','runner'].includes(id),liner=['liner','hospital'].includes(id);
  const dock=id==='dock',r=dock?6:Math.min(5.5,l*.074),w=dock?13:r*1.17;
  const mid=sub?-.14*l:liner?-.28*l:.18*l,colour=id==='hospital'?ivory:id==='rescue'?orange:sub?sea:blue;
  const frames=[[-.5,0,.03,.01],[-.475,.04,.68,.53],[-.395,0,.96,.93],[-.28,0,1,1],[.28,0,1,1],[.4,0,.82,.8],[.49,0,.19,.16],[.5,0,.02,.02]].map(([x,y,h,b])=>[x*l,y*r,h*r,w*b]);
  if(!sub)for(const v of frames){
    v[1]=r*.83-v[2];if(v[0]>l*.39)v[3]=w*.78;
  }
  for(const side of sides){
    const f=side>0?p:k;
    skin(f,side,frames,colour);
    if(!sub){
      f.box(0,r*.39,w*.934*side,l*.714,r*.82,.24,colour);
      f.box(0,r*.78,w*.946*side,l*.721,.26,.29,sand);
    }
    f.box(0,0,side*(w+.014),.562*l,.34,.12,sub?gold:id==='hospital'?sea:red);
    if(detail){
      for(let i=-5;i<=5;i++){
        const x=i*.053*l;
        f.pipe([x,.38*r,side*w*.91],[x,.38*r,side*w*.977],.21,black);
        f.hoop(x,.38*r,side*w*.981,.46,.046,gold,'z');
      }
      for(const x of [-.25*l,-.14*l,.14*l,.25*l]){
        f.pipe([x,-r*.77,side*w*.58],[x,-r*.77,side*w*1.58],.27,iron);
        f.hoop(x,-r*.77,side*w*1.58,r*1.25,.25,ink,'y');
        anim.push(screw(f.root,x,-r*.77,side*w*1.58,r*.56,'y'));
      }
      for(const x of [-.29*l,.29*l]){
        for(let i=0;i<12;i++){
          const path=j=>[x,r*Math.cos(j*pi/12),side*w*Math.sin(j*pi/12)];
          f.bar(path(i),path(i+1),.115,iron);
        }
      }
    }
    if(!sub){
      f.box(0,r*.78,side*w*.48,.86*l,.58,w*.96,rust);
      if(detail)rail(f,0,r*.78+.32,side*w*.94,l*.81);
    }
    if(liner){
      for(let i=0;i<3;i++){
        const y=r+.51+i*2.65;
        f.box(0,y,side*w*.38,l*.69,2.6,w*.76,ivory);
        f.box(0,y+1.31,side*w*.4,l*.71,.16,w*.8,iron);
        for(let x=-l*.32;x<l*.33;x+=2.05)f.box(x,y+.24,side*w*.77,1.36,1,.15,glass);
        if(detail&&id==='hospital')cross(f,-.2*l,y,side*(w*.77+.15),2.3);
      }
    }
  }
  const deck=liner?r+7.25:r+.18;
  if(liner){
    for(const x of [-.06*l,.13*l]){
      k.pipe([x,deck,0],[x+1,deck+8,0],1.96,red);
      k.pipe([x+.77,deck+6.1,0],[x+1,deck+8.1,0],2.08,ink);
    }
    for(const s of sides)for(let i=0;i<5;i++)(s>0?p:k).oval((i-2)*.13*l,deck+.48,s*w*.68,6,1.15,1.73,orange);
  }else if(dock){
    for(const s of sides){
      const f=s>0?p:k;
      f.box(0,deck+2,s*11,l*.87,5,4,iron);
      for(const x of [-32,-8,24])crane(f,x,deck+4.4,s*11,8);
      for(let x=-36;x<=36;x+=4)f.box(x,deck-.4,s*4,.47,1,8,gold);
    }
  }else if(sub){
    k.rounded(mid,deck+1,0,9,3,3.5,iron);
    for(const s of sides){
      const f=s>0?p:k;
      f.box(0,r-.09,s*.95,l*.73,.24,1.9,rust);
      f.box(0,r+.04,s*1.83,l*.73,.1,.18,sand);
      if(detail){
        rail(f,0,r+.1,s*1.81,l*.72);
        for(let i=0;i<8;i++)f.box(mid+2.9,deck+.11+i*.24,1.76*s,.64,.041,.09,gold);
        for(let i=-12;i<=12;i++)f.box(i*l*.022,-.89*r,s*w*.439,.12,.23,.09,black);
        for(let i=0;i<5;i++)f.box(mid-3.1+i*1.39,deck+.95,s*1.75,1,.54,.06,glass);
        f.pipe([-l*.49,0,.2*s],[-l*.5,.1,.2*s],.18,gold);
      }
    }
    for(const x of [0,l*.27]){
      k.hoop(x,r+.21,0,1.52,.11,gold,'y');k.pipe([x,r,0],[x,r+.25,0],.65,sea);
    }
    for(const x of [mid+1,mid+2]){
      k.pipe([x,deck,0],[x,deck+7,0],.107,gold);
      k.pipe([x-.48,deck+7,0],[x,deck+7,0],.14,ink);
    }
    k.box(l*.419,.85,0,l*.09,4,.28,red);k.box(l*.42,0,0,l*.091,.22,6,iron);
    if(id==='runner')for(let i=0;i<3;i++)k.rounded(3+4*i,deck-.6,0,3.8,1.31,3,rust);
  }else if(id==='miner'||id==='sweep'){
    for(let j=0;j<(id==='miner'?4:2);j++){
      const x=-j*3.4;k.oval(x,deck+.57,0,2.6,2.6,2.6,ink);
      for(const s of sides)k.box(x,deck+.6,s, .26,.26,1.4,gold);
    }
  }else if(id==='ramp'){
    const ramp=node(k.root,'Сходня',-l*.405,deck-.8),g=kit(ramp,'Аппарель');
    g.box(-4,0,0,8,.35,5.1,iron);
    for(let i=0;i<12;i++)g.box(-i*.65,.2,0,.13,.09,5,sand);
    g.finish();anim.push((t,b)=>ramp.rotation.z=b.open?.22:-1.22);
    const tractor=node(k.root,'Тягач',-9,deck,0),v=kit(tractor,'Машина');
    v.box(0,.84,0,6,1.46,2.9,sea);v.box(1,2,0,2,2,2.6,sea);
    for(const s of sides)for(const x of [-2,2])v.oval(x,.28,s*1.4,1.7,1.7,.45,black);
    v.finish();anim.push((t,b)=>tractor.setEnabled(!!b.payload));
  }else{
    crane(k,-.12*l,deck-1,0,l*.19);
    for(const s of sides)(s>0?p:k).oval(0,deck,s*w*.75,6,1.05,1.58,orange);
    if(id==='whale')k.pipe([-17,deck,0],[-26,deck+3,0],.22,iron);
    if(id==='fitter')for(const s of sides)k.oval(-5,deck+.66,s*2.3,1.3,.39,5,gold);
  }
  if(!sub&&!liner)k.pipe([mid+4,deck-1,0],[mid+4,deck+6,0],.78,red);
  const floor=deck+(sub?2.16:.15);
  k.box(mid,floor-.24,0,5,.51,4,iron);
  k.box(mid+2.28,floor+1,0,.24,2.1,4,sand);
  for(const s of sides){
    const f=s>0?p:k;
    f.box(mid,floor+.49,s*1.88,4.6,.98,.15,sand);
    f.box(mid,floor+2.51,s,5,.22,2,ivory);
    for(const x of [-2.26,0,2.26])f.box(mid+x,floor+1.57,s*1.86,.13,1.76,.14,ink);
  }
  k.box(mid-2.27,floor+.42,0,.16,.85,3.87,sea);
  if(detail){
    if(['rescue','diver'].includes(id)){
      const raft=node(k.root,'Спасательная люлька'),lifeboat=kit(raft,'Люлька');
      lifeboat.oval(0,0,0,5,.67,1.77,orange);
      for(let i=0;i<6;i++){
        const x=(i%3-1)*1.12,z=i<3?.35:-.35;
        lifeboat.oval(x,.62,z,.55,.86,.46,i%2?sea:iron);
        lifeboat.oval(x,1.15,z,.31,.39,.33,sand);
        lifeboat.oval(x,1.31,z,.35,.21,.37,ink);
        lifeboat.hoop(x,.66,z,.61,.094,gold,'y');
      }
      lifeboat.finish();
      anim.push((t,b,clock)=>{
        raft.setEnabled(!!b.load);
        const q=Math.max(0,1-(clock-(b.lifted||0))/4);
        raft.position.set(1,r+.39-6*q,w*(.12+1.6*Math.sqrt(q)));
      });
    }
    if(['liner','hospital','rescue','diver'].includes(id)){
      const passenger=id==='liner';
      const deckhand=buildGroundCrew(k.root,passenger?'Мари':'Матрос первой вахты',passenger?3:1,passenger?'traveller':'mechanic');
      const person=deckhand.root;
      anim.push((t,b,clock,close)=>{
        if(person.isEnabled(false)!==close)person.setEnabled(close);
        if(!close)return;
        const u=Math.sin(clock*.41);
        person.position.set(sub?4+u*3:liner?u*l*.25:-3+u*2,sub?r+.1:liner?deck+.05:r*.78+.32,sub?1.09:liner?w*.39:w*.42);
        person.rotation.y=Math.cos(clock*.41)>0?pi/2:-pi/2;
        poseGroundCrew(deckhand,clock,Math.abs(Math.cos(clock*.41)),false);
      });
    }
    k.box(mid+1.83,floor+5,0,.12,6,.12,ink);
    k.box(mid+1.83,floor+7,0,.18,.13,4,ink);
    for(const s of sides)k.pipe([mid+1.83,floor+7,s*2],[mid+2,floor,s*2],.028,iron);
    k.cloth([mid+1.83,floor+8,0],[mid+4.45,floor+7.8,.34],1.4,red);
    k.pipe([l*.44,0,0],[l*.52,0,0],.33,iron);
    anim.push(screw(k.root,l*.514,0,0,r*.75));
    cabins(c,id,l,r);
    if(liner)for(let j=0;j<3;j++)saloon(c,-l*.3,r-.63+2.65*j,-.45,Math.floor(l*.23));
  }
  return [mid,floor,0];
}
function wing(a,k,p,c,anim,detail){
  const {len:l,id}=a,giant=id==='geddes',blimp=id==='covert',train=id==='ball',car=id==='phare';
  const w=blimp?18:giant?6:train?1.66:car?1:l*.073,r=blimp?17:w;
  const span={geddes:161,mail:22,mayo:34,sail:22,tug:20,hook:10,tanker:33,besson:12}[id];
  const frames=[[-.5,0,.03],[-.46,0,.6],[-.38,0,.89],[-.21,0,1],[.12,0,1],[.32,.08,blimp||train?.8:.54],[.49,.16,.12],[.5,.16,.025]].map(([x,y,d])=>[x*l,y*r,d*r,d*w]);
  if(blimp)frames.splice(4,0,[-3,0,r,w],[15,0,r,w]);
  for(const s of sides){
    const f=s>0?p:k;
    skin(f,s,frames,blimp?mint:train?red:car?ink:id==='hook'?gold:ivory,blimp);
    f.box(-l*.04,0,s*w,.34*l,.14,.08,red);
    if(train||l>=16&&!blimp)for(let i=-3;i<3;i++)f.box(i*.05*l,r*.27,s*w*.986,.036*l,.32*r,.11,glass);
    if(blimp){
      for(let j=-4;j<=4;j++){
        const x=12*j,h=r*(1-.12*(j/4)**2);
        for(let i=0;i<16;i++){
          if((j===0||j===1)&&i<3)continue;
          const q=v=>[x,h*Math.cos(v*pi/16),s*h*1.065*Math.sin(v*pi/16)];
          f.bar(q(i),q(i+1),.19,sand);
        }
      }
      f.box(6,13,s*9,18,7,.2,iron);
      for(const x of [-27,39])f.box(x,16.9,s*4.5,48,1.22,9,iron);
      for(let x=-46;x<61;x+=6)f.box(x,17.57,s*8,3.8,.11,.41,gold);
      f.box(0,16.94,s*9,108,1.78,.41,red);
      f.box(54,0,s*13,23,.82,22,blue);f.box(57,s*13,0,15,21,1,blue);
      for(const x of [-34,0,34]){
        f.oval(x,-10,s*15,11,3.3,3.7,iron);
        if(detail)anim.push(screw(f.root,x-5.3,-10,s*15,3.1));
      }
    }else if(train||car){
      f.box(0,-r*.54,s*w*.58,l*.91,r*.84,w*.86,train?sand:sea);
      if(car)for(const x of [-1.6,1.6])f.oval(x,-.81,s,1,1,.4,black);
    }else{
      const chord=l*(giant?.67:.235);
      const x=-l*.09,y=id==='besson'?r*1.12:0;
      const sections=[[0,1],[.45,.9],[.91,giant?.36:.61],[1,.08]];
      const planes=sections.map(([d,m])=>Array.from({length:16},(_,i)=>{
        const u=pi*i/8;
        return [x+chord*(.5*m*Math.cos(u)+d*(giant?.89:.14)),y+chord*(giant?.139:.058)*m*Math.sin(u)+d*span*.031,d*s*span*.5];
      }));
      loft(f,s>0?planes:planes.reverse(),giant?sea:id==='hook'?gold:sand);
      if(!giant){
        f.oval(l*.39,r*.27,s*span*.064,l*.2,r*.18,span*.16,red);
        f.oval(l*.38,r*.81,0,l*.16,r*1.83,.13,blue);
        if(id==='hook'){
          f.bar([x,-.15,s*.55],[x,-1.2,s*.98],.099,iron);
          f.bar([.42,-.19,s*.1],[x,-1.2,s*.98],.068,iron);
          f.oval(x,-1.21,s, .62,.62,.2,black);
          f.pipe([x,-1.21,s],[x,-1.21,s*1.11],.119,iron);
          f.oval(l*.39,-.31,s*.03,.3,.3,.12,black);
        }
        if(l<16){
          const z=s*span*.34;
          const yy=y+.031*span*.68+.041*chord;
          for(const [d,colour] of [[.81,blue],[.56,ivory],[.29,red]])
            f.oval(x+.065*chord,yy+.018*(1-d),z,d,.05,d,colour);
          f.bar([x+chord*.36,y+.02,s*.67],[x+chord*.38,y+span*.029,s*span*.44],.027,rust);
        }
      }
      if(id==='besson'){
        for(const x of [-1.52,.38])f.bar([x,-.31,s*.36],[x,-1.21,s*.17],.068,iron);
        f.oval(-.33,-1.36,s*.05,6.11,.53,.58,sea);
        f.oval(-.57,-.41,s*4.2,1.56,.36,.33,sea);
        f.bar([-.57,-.41,s*4.2],[-.57,y+.22,s*4.2],.062,iron);
        f.bar([.35,-.12,s*.53],[-.54,y+.11,s*3.4],.055,iron);
      }
      if(['mayo','geddes','mail'].includes(id)){
        const d=giant?15:span*.155;
        f.pipe([0,0,s*d],[0,-r*1.69,s*d],r*.14,iron);
        f.oval(0,-r*1.69,s*d,l*.59,r*.78,r*.78,sea);
      }
      for(let j=0;j<(giant?8:l>15?2:0);j++){
        const z=s*span*(.114+j*(giant?.042:.119)),gx=x+chord*(giant?Math.abs(z)*1.8/span-.29:-.37);
        f.oval(gx,r*.52,z,r*2.7,r*.92,r*.92,iron);
        if(detail)anim.push(screw(f.root,gx-r*1.28,r*.52,z,Math.min(r*1.36,3.17)));
      }
    }
  }
  if(blimp){
    const lift=node(k.root,'Лифт'),g=kit(lift,'Площадка');
    g.box(6,0,0,17.9,1,17.8,gold);g.finish();
    anim.push((t,b)=>lift.position.y=10.95+b.level*6);
    k.box(-31,-16,0,26,6,6,ink);
    for(const side of sides){
      const f=side>0?p:k;
      for(let i=0;i<13;i++)f.box(-42+i*1.81,-16,side*3.06,1.2,.92,.14,gold);
      f.pipe([-45,-10,side*9],[-39,-17,side*3],.24,sand);
      f.pipe([-23,-10,side*9],[-27,-17,side*3],.24,sand);
      for(let j=0;j<7;j++){
        const d=pi*(j+1)/8;
        f.pipe([-39,15.78*Math.cos(d),side*16.72*Math.sin(d)],[19,16.98*Math.cos(d),side*18*Math.sin(d)],.079,sand);
      }
    }
    k.box(-44,-19.8,0,8,2,5,iron);
    k.box(-45,-16.3,0,6,.22,5,sand);
    for(const s of sides)k.box(-47.9,-17.8,s*2,.24,3,.24,gold);
    for(let i=0;i<10;i++){
      const x=-52+i*11;
      c.oval(x,0,-4,10,Math.abs(x)<15?18:24,13,i%2?gold:iron);
      c.box(x-5.3,-1,-.8,.22,Math.abs(x)<15?20:26,.22,sand);
      for(let j=0;j<(Math.abs(x)<15?3:4);j++)c.bar([x-5,-13+j*6,0],[x+5,-7+j*6,0],.13,iron);
      c.box(x,-12,0,7,3,2,sea);
    }
    c.box(0,-14,0,102,.44,3,rust);c.box(0,10,0,92,.46,4,iron);
    for(let j=-4;j<=4;j++)c.box(j*11,-11,0,.26,6,1,red);
    return [-46,-18.74,0];
  }
  if(train){
    for(const x of [-5.7,5.7]){
      const wheel=node(k.root,'Шароид',x,-1.69,0),b=kit(wheel,'Резина');
      b.oval(0,0,0,2.4,2.4,1.85,ink);
      b.box(0,0,.92,1.66,.14,.09,gold);b.hoop(0,0,.81,.95,.18,red,'z');b.finish();
      anim.push((t,a)=>wheel.rotation.z=a.travel/1.2);
    }
    saloon(c,-3.6,-.83,0,4);
  }else if(car){
    c.box(0,-.46,0,3.6,.38,1.72,rust);
    for(let j=0;j<4;j++)c.box(-1.78+j*.26,.08,.08,.18,.72,.72,iron);
  }else{
    if(l<16&&id!=='sail'){
      k.pipe([-l*.49,0,0],[-l*.38,0,0],r*.95,iron);
      k.pipe([-l*.505,0,0],[-l*.474,0,0],r*.99,blue);
      k.pipe([-l*.521,0,0],[-l*.49,0,0],r*.34,gold);
      for(let j=0;j<10;j++){
        const d=pi*j/5;
        k.pipe([-l*.508,0,0],[-l*.508,.84*r*Math.cos(d),.84*r*Math.sin(d)],.046,iron);
      }
      if(detail)anim.push(screw(k.root,-l*.523,0,0,1.13));
    }
    if(id==='mayo'){
      for(const s of sides)for(const d of [-3.6,.6]){
        k.bar([d,1.33,s*1.15],[d,3.54,s*.5],.115,iron);
        k.bar([d,1.33,s*1.15],[-1,3.45,s*.49],.076,iron);
      }
    }
    if(giant)cabins(c,id,l,r);
    else{
      c.box(0,-r*.38,0,.69*l,.13,r,iron);
      for(let i=-2;i<3;i++){
        c.box(i*.115*l,0,-.04,.084*l,.63*r,.55*r,i===0?red:sea);
        c.pipe([i*.115*l,-r*.63,.11],[i*.115*l,r*.64,.11],.042,gold);
      }
      c.pipe([-l*.4,r*.35,.1],[l*.29,r*.35,.1],.043,red);
    }
  }
  const x=train?-6.65:car?-.56:l<16?-l*.132:-l*.24;
  if(!train&&!car&&l<16){
    for(const s of sides){
      const f=s>0?p:k;
      f.oval(x+.44,r*.8,s*.14,2.52,.35,.72,rust);
      for(const d of [0,1.05]){
        const u=x+d;
        f.oval(u,r+.014,s*.08,.92,.16,.52,black);
        f.bar([u-.44,r,s*.33],[u-.28,r+.43,s*.25],.044,iron);
        f.bar([u-.28,r+.43,s*.25],[u-.28,r+.43,0],.044,gold);
        f.box(u+.38,r+.04,s*.14,.12,.43,.27,rust);
      }
    }
    return [x-.27,r-.32,0,.49];
  }
  for(const s of sides){
    const f=s>0?p:k;
    f.box(x,r*1.02,s*.67,2.3,.96,.1,iron);
    f.box(x,r+.64,s*.67,2.44,.14,.12,gold);
    f.box(x,r+1.25,s*.37,2.49,.12,.76,id==='sail'?red:sea);
    for(const j of sides)f.bar([x+j*1.28,r*.95,s*.69],[x+j*1.04,r+1.23,s*.69],.065,iron);
  }
  return [x,r-.51,0,.72];
}
function shed(a,k,p,c,anim){
  for(const s of sides){
    const f=s>0?p:k;
    f.box(0,-.36,10*s,114,.82,20,iron);f.box(0,9,s*20,111,18,.24,sea);
    f.bar([-55,18,s*20],[55,18,s*20],.6,ink);
    for(let i=-55;i<=55;i+=5){
      f.box(i,9,s*20.17,.23,18,.34,red);
      f.box(i+2,13,s*20.17,3.38,3,.18,sand);
      f.bar([i,18,s*20],[i,27,0],.43,gold);
      f.bar([i,16,s*20],[i,16,0],.23,iron);
      if(i<55){
        const panel=[0,1].map(t=>[i+5*t,18,20*s]);
        const path=panel.map(([x,y,z])=>[[x,y,z],[x,27,0],[x,27.23,0],[x,y+.23,z]]);
        loft(f,s>0?path:path.reverse(),iron);
      }
    }
    const gate=node(f.root,'Створка',-55,9,s*10),g=kit(gate,'Ворота');
    g.box(0,0,0,.48,18,19.92,iron);
    for(const d of sides)g.bar([-.3,8.7,9*d],[-.3,-8.7,-9*d],.36,gold);
    g.finish();anim.push((t,b)=>gate.position.z=s*(10+b.level*19.4));
  }
  k.pipe([-56,0,0],[-56,35,0],.71,red);
  c.oval(0,8,0,88,14,14,sand);c.box(0,1,0,30,2,4,sea);
  return [-54,18,8];
}
export function machine(root,a,detail){
  const skinNode=node(root,'Обшивка правого борта'),inside=node(root,'Продольный разрез');
  const k=kit(root,'Набор и левый борт'),p=kit(skinNode,'Правый борт'),c=kit(inside,'Оборудование'),anim=[];
  const build=a.id==='shed'?shed:airborne(a.id)||['ball','phare','covert'].includes(a.id)?wing:boat;
  const eye=build(a,k,p,c,anim,detail);
  k.finish();p.finish();if(detail)c.finish();
  return {eye,update(t,cut,close){
    if(skinNode.isEnabled(false)===cut)skinNode.setEnabled(!cut);
    if(inside.isEnabled(false)!==cut)inside.setEnabled(cut);
    for(const fn of anim)fn(t*(a.speed*.33+4),a,t,close);
  }};
}
export function bridge(root){
  const f=kit(root,'Штурманская рубка'),desk=consoleDesk(f,0,0,-1.18,['ХОД','ВЫСОТА','ЗАПАС'],['× 10 м/с','−340 … 660 м','× 10 %']);
  f.box(0,.98,-1.39,3,.54,.27,ink);
  for(const s of sides){
    f.bar([s*.91,1.09,-1.33],[s*.76,2.45,-1.2],.062,gold);
    f.box(1.09*s,.77,-.7,.28,.16,1,rust);
    for(let i=0;i<5;i++){
      f.box(1.09*s,.88,-.99+i*.128,.16,.07,.07,ink);
      f.oval(1.09*s,.94,-.99+i*.128,.094,.074,.09,i%2?red:ivory);
    }
  }
  f.box(0,2.39,-1.21,2.26,.084,.085,ink);
  f.hoop(0,.61,-.58,.51,.048,gold,'z');f.pipe([0,.61,-1],[0,.61,-.53],.057,ink);
  for(const s of sides)f.bar([0,.61,-.58],[.25*s,.65,-.58],.026,iron);
  f.finish();
  return a=>desk(Math.abs(a.speed)*.01,(a.y+340)*.001,a.charge*.01);
}
