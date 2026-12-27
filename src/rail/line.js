import {throat} from './marshalling.js';
import {loopZ,passingLoop} from './loops.js';
import {kit,node,sign,rail,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {clamp,smooth} from './dispatch.js';

// A dedicated high line with level yards above the existing stations.
// The rails and the wheelbase use the same arc-length table. Local +X is eastbound.
export function alignment(routes){
  const chain=['cotentinRail','seineRail','normandyRail','picardyRail'].map(k=>routes.find(r=>r.name===k));
  const names=['Ла-Аг','Барфлёр','Этрета','Дьеп','Булонь'];
  const labels=['LA HAGUE','BARFLEUR','ÉTRETAT','DIEPPE','BOULOGNE'];
  const stations=names.map((name,i)=>{
    const a=chain[Math.max(0,i-1)].stations[i?1:0],b=i===4?a:chain[i].stations[0];
    return {name,label:labels[i],px:(a.x+b.x)/2+38,py:Math.max(a.y,b.y)+32,pz:(a.z+b.z)/2,closed:false,mail:0};
  });
  // The short western link is a single tangent. Do not squeeze a reverse
  // curve and a change of level between the two adjacent station fans.
  const west=stations[0],east=stations[1];
  west.py=east.py=Math.max(west.py,east.py);
  const samples=[];
  const point=(s,x)=>[s.px+x*Math.cos(s.yaw),s.py,s.pz-x*Math.sin(s.yaw)];
  function add(p){
    const last=samples.at(-1),d=last?Math.hypot(p[0]-last.p[0],p[2]-last.p[2]):0;
    const x=(last?.x??0)+d;samples.push({p,x});return x;
  }
  for(const [i,s] of stations.entries()){
    const a=stations[i-1]||s,b=stations[i+1]||s;
    s.yaw=i===1?west.yaw:-Math.atan2(b.pz-a.pz,b.px-a.px);
    if(i){
      const p=point(a,throat),q=point(s,-throat);
      const handle=.31*Math.hypot(p[0]-q[0],p[2]-q[2]);
      const c=point(a,throat+handle),e=point(s,-throat-handle);
      const N=Math.ceil(handle/3.2);
      for(let j=1;j<N;j++){
        const u=j/N,v=1-u;
        add(p.map((n,k)=>n*v**3+3*c[k]*v*v*u+3*e[k]*v*u*u+q[k]*u**3));
      }
    }
    add(point(s,-throat));s.x=add(point(s,0));add(point(s,throat));
  }
  function at(x){
    let lo=0,hi=samples.length-1;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(samples[mid].x>x)hi=mid;else lo=mid}
    const a=samples[lo],b=samples[hi],t=(x-a.x)/(b.x-a.x);
    return a.p.map((v,k)=>v+(b.p[k]-v)*t);
  }
  return {stations,at,length:samples.at(-1).x};
}
export function placeTrain(root,path,x,wheelbase=12,train=null){
  root.rotation.x=path.list&&x>path.banks[0]&&x<path.banks[1]?path.list:0;
  if(train){
    for(const [s,lane] of [[train.here,train.lane],[train.target,train.nextLane]]){
      const offset=x-s.x;
      if(!lane||Math.abs(offset)>85)continue;
      const z=loopZ(offset),c=Math.cos(s.yaw),v=Math.sin(s.yaw);
      root.position.set(s.px+c*offset+v*z,s.py,s.pz-v*offset+c*z);
      root.rotation.y=s.yaw-Math.atan2(loopZ(offset+wheelbase/2)-loopZ(offset-wheelbase/2),wheelbase);
      root.rotation.z=0;
      return;
    }
  }
  const at=path.running||path.at;
  const a=at(x-wheelbase/2),b=at(x+wheelbase/2);
  root.position.set(...at(x));
  root.rotation.y=-Math.atan2(b[2]-a[2],b[0]-a[0]);
  root.rotation.z=Math.atan2(b[1]-a[1],wheelbase);
}
export function semaphore(parent,x,y,z,side=1){
  const base=node(parent,'Семафор',x,y,z),post=kit(base,'Мачта и лестница');
  base.rotation.y=side<0?Math.PI:0;
  post.box(0,.27,0,.61,.54,.6,ink);
  post.box(0,2.88,0,.174,5.27,.177,sand);
  for(let i=0;i<5;i++)post.box(0,.85+i*.91,0,.188,.41,.19,ink);
  for(const s of [-1,1])post.pipe([-.33,0,.17*s],[-.33,5.11,.17*s],.023,iron);
  for(let j=0;j<16;j++)post.bar([-.33,.26+j*.31,-.17],[-.33,.26+j*.31,.17],.016,iron);
  post.box(0,5.58,0,.29,.26,.29,red);post.finish();
  const arm=node(base,'Крыло',.13,4.87,0),f=kit(arm,'Полоса и противовес');
  f.box(0,0,.89,.091,.31,1.96,red);f.box(0,0,1.43,.107,.319,.27,sand);
  f.box(0,0,-.32,.11,.21,.56,iron);f.pipe([-.11,0,0],[.12,0,0],.17,ink);
  f.pipe([-.12,0,-.52],[.13,0,-.52],.22,ink);f.finish();
  const light=kit(base,'Фонарь');
  light.pipe([-.21,4.25,0],[.23,4.25,0],.128,sand);
  const lens=light.finish();lens.material=lens.material.clone('Сигнальная линза');
  return (open,h)=>{
    arm.rotation.x+=(Number(open)*.93-arm.rotation.x)*(1-Math.exp(-7*h));
    lens.material.emissiveColor.set(open?.02:2,open?1.8:.022,.042);
  };
}
function platforms(root,s,index){
  const g=kit(root,'Вокзал и лифтовая шахта','quay');
  g.box(0,-.38,-4.58,46,1.68,5.91,'#b19370');
  g.box(0,.46,-1.92,45,.038,.21,sand);
  g.box(0,4.83,-5,31,.18,5.81,sea);
  g.box(0,5.15,-5,22,.59,1.41,ink);
  for(let i=-3;i<=3;i++){
    const x=i*4.8;
    g.pipe([x,.41,-5],[x,4.73,-5],.093,ink);
    for(const z of [-2.4,-7.6])g.bar([x,3.54,-5],[x,4.72,z],.052,rust);
    g.pipe([x,4.41,-3.19],[x,4.72,-3.19],.026,ink);g.oval(x,4.31,-3.19,.44,.28,.44,gold);
    g.box(x,4.59,-2.16,4.82,.33,.13,red);
    g.bar([x,-1.24,-6.8],[x,-6,-1.31],.127,iron);
  }
  for(const x of [-10.7,10.7]){
    g.box(x,.94,-5.75,3.7,.15,.61,rust);g.box(x,1.33,-6,3.7,.83,.11,rust);
    for(let i=-1;i<=1;i++)g.box(x+i*1.52,.68,-5.75,.11,.43,.48,ink);
  }
  for(const z of [-3.4,-6.6])for(const x of [17,20])g.box(x,-15.99,z,.31,40,.31,sea);
  for(let j=0;j<10;j++)for(const z of [-3.4,-6.6]){
    g.bar([17,3.71-j*4,z],[20,-.26-j*4,z],.1,rust);
    g.bar([20,3.71-j*4,z],[17,-.26-j*4,z],.1,iron);
  }
  g.box(18.5,4.02,-5,4.1,.42,4.22,ink);
  g.box(18.5,-32,-5,11,1.02,6.1,iron);
  g.pipe([18.5,-32,-5],[18.5,4,-5],.071,ink);g.finish();
  const cage=node(root,'Подъёмник'),cab=kit(cage,'Лифтовая клеть');
  cab.box(18.5,1.55,-5,2.69,3.11,2.84,red);cab.box(18.5,1.9,-5,2.72,1.48,2.88,ink);cab.finish();
  sign(root,s.label,0,3.92,-2,5.96,.89);
  const loop=index>0&&index<4?passingLoop(root):null;
  const signals=[];
  for(const lane of loop?[0,1]:[0])for(const dir of [-1,1]){
    if(index+dir<0||index+dir>4)continue;
    const set=semaphore(root,22*dir,0,lane?-12.4:2.81,dir);
    signals.push((line,h)=>set(line.green(index,lane,dir),h));
  }
  return (line,t,h)=>{
    loop?.(line.points[index]);
    for(const show of signals)show(line,h);
    cage.position.y=-31.64*smooth(.5+.73*Math.sin(t*.084+s.x));
  };
}
export function viaduct(root,path){
  const {at,length,stations}=path;
  const stops=stations.map((s,index)=>{
    const station=s.root=node(root,s.name,s.px,s.py,s.pz);
    station.rotation.y=s.yaw;
    return platforms(station,s,index);
  });
  // Independent culling per arch. Each adjacent pair shares a single joint
  // normal, so the two running rails stay continuous even in the bends.
  function joint(x){
    const p=at(x),a=at(x-.5),b=at(x+.5),nx=a[2]-b[2],nz=b[0]-a[0],l=Math.hypot(nx,nz);
    return (y,z)=>[p[0]+nx*z/l,p[1]+y,p[2]+nz*z/l];
  }
  path.westRoot=node(root,'Западная связка');
  path.beams=[];
  const runs=path.gap?[[0,path.gap[0]],[path.gap[1],length]]:[[0,length]];
  for(const [start,end] of runs){
    const spans=Math.ceil((end-start)/93);
    for(let i=0;i<spans;i++){
    const k=kit(start?root:path.westRoot,'Пролёт Nord '+i),step=(end-start)/spans/12;
    let a=joint(start+i*step*12);
    for(let j=0;j<12;j++){
      const x=start+(12*i+j)*step,b=joint(x+step);
      k.bar(a(-1.72,0),b(-1.72,0),1.42,'#665b53');
      for(const s of [-1,1]){
        k.bar(a(-.073,s),b(-.073,s),.073,iron);
        k.bar(a(-.48,1.98*s),b(-.48,1.98*s),.219,ink);
        k.bar(a(-4.51,1.98*s),b(-4.51,1.98*s),.192,ink);
        k.bar(a(j%2?-4.47:-.52,1.98*s),b(j%2?-.52:-4.47,1.98*s),.154,red);
      }
      for(let r=0;r<4;r++){
        const tie=joint(x+r*step*.25);
        k.bar(tie(-.231,1.7),tie(-.231,-1.7),.104,'#825840');
      }
      a=b;
    }
    if(i%2===0){
      const [x,y,z]=a(-10,0);
      k.oval(x,y,z,9.23,7.36,8.48,'#99523b');
      for(const s of [-1,1])k.bar(a(-4.51,1.98*s),a(-10,0),.33,iron);
      k.hoop(x,y,z,8.96,.17,ink,'y');
    }
    const mesh=k.finish();
    const x=start+i*step*12;
    path.beams.push({mesh,x,end:x+step*12,a:at(x),b:at(x+step*12),matrix:BABYLON.Matrix.Identity()});
    }
  }
  return (d,t,h)=>{for(const update of stops)update(d,t,h)};
}
