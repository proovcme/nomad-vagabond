import {kit,node,iron,ink,sand,sea,rust,red,gold} from '../park/eastKit.js';

const tau=2*Math.PI;
const rise=102;
function pylon(row){
  const root=node(row.base,'Опора Шухова',21,0,-21),f=kit(root,'Сетчатая оболочка');
  f.box(0,-.55,0,15,1.08,15,sea);
  f.box(0,-.55,13,3,1,13,iron);
  for(const s of [-1,1]){
    if(s===1)f.bar([6,-1,0],[-13,-1,0],.25,ink);
    f.bar([s*5,-1,0],[-7,-1,21],.32,iron);
    f.bar([s*1.35,.93,6],[s*1.35,.93,20],.076,rust);
    for(let i=0;i<8;i++)f.bar([s*1.35,0,6+2*i],[s*1.35,1,6+2*i],.052,ink);
  }
  for(let k=0;k<4;k++){
    const r=6-k*1.12,y=k*25;
    const ring=(a,t,d)=>[
      (1-t)*r*Math.cos(a)+t*(r-1.12)*Math.cos(a+d*2.03),y+25*t,
      (1-t)*r*Math.sin(a)+t*(r-1.12)*Math.sin(a+d*2.03)];
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      for(const s of [-1,1])f.bar(ring(a,0,s),ring(a,1,s),.095,k===3?rust:iron);
      for(const u of [0,.25,.5,.75])f.bar(ring(a,u,1),ring(a+tau/16,u,1),.115,u?iron:gold);
    }
    f.pipe([0,y,0],[0,y+25,0],.37,ink);
  }
  f.pipe([0,99.5,0],[0,100,0],4.7,red);
  f.pipe([0,100,0],[0,115,0],.43,iron);
  f.oval(0,115,0,1.29,1.46,1.29,gold);
  for(const h of [102,106,110]){
    f.hoop(0,h,0,6,.37,ink,'y');
    for(let j=0;j<8;j++){
      const a=tau*j/8,x=Math.cos(a),z=Math.sin(a);
      f.bar([0,h,0],[x*3,h,z*3],.127,iron);
      for(let i=0;i<3;i++)f.pipe([x*2.83,h+.14+i*.23,z*2.83],[x*2.83,h+.29+i*.23,z*2.83],.31,sand);
    }
  }
  f.finish();return root;
}

// The same curve drives the copper, the service cradle and the current overlay.
export function route(a,b,index){
  const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
  const count=Math.max(2,Math.ceil(length/440));
  const high=Math.max(a.y,b.y,rise+79)+22+(index%4)*13;
  const support=i=>i===0?a.y:i===count?b.y:high;
  const at=(u,phase=0)=>{
    const i=Math.min(count-1,Math.floor(count*u)),q=u*count-i;
    const sag=Math.min(24,length/count*.062);
    return [a.x+dx*u,support(i)*(1-q)+support(i+1)*q+4*phase-sag*4*q*(1-q),a.z+dz*u];
  };
  return {at,count,length};
}

function aerostat(g,x,y,z){
  g.oval(x,y+21,z,25,9.3,9.3,sand);
  for(const i of [-1,1]){
    g.hoop(x+i*5,y+21,z,8.69,.29,red);
    for(const d of [-1,1])g.bar([x+i*5,y+18,z+d*3],[x+i*1.52,y+12,z+d*1.1],.083,ink);
    g.bar([x+i*1.53,y+12,z],[x,y-1,z],.18,iron);
    g.box(x+10.1,y+21,z+i*3.1,6,.29,5.1,rust);
  }
  g.box(x+10.6,y+21,z,5,11,.33,sea);
  g.box(x,y+12,z,5,1.95,3.3,ink);
  for(const i of [0,4,8]){
    g.pipe([x,y+i-.36,z],[x,y+i+.36,z],.54,gold);
    g.pipe([x,y+i+.36,z],[x,y+i+2.9,z],.18,ink);
  }
}

export function feeders(root,rows,grid,views){
  const B=BABYLON,V=B.Vector3,scene=root.getScene(),ends={};
  for(const n of grid.nodes){
    const row=rows[n.id];row.pylon=pylon(row);
    ends[n.id]=row.base.position.add(new V(21,rise+.72,-21));
  }
  const lines=grid.lines.map(l=>{
    const r=route(ends[l.a.id],ends[l.b.id],l.i);
    let last=r.at(0);l.length=0;
    for(let i=1;i<=r.count*16;i++){
      const point=r.at(i/(r.count*16));
      l.length+=Math.hypot(...point.map((v,j)=>v-last[j]));last=point;
    }
    const group=node(root,'ЛЭП № '+(l.i+1)),f=kit(group,'Линейные аэростаты');
    for(let i=1;i<r.count;i++)aerostat(f,...r.at(i/r.count));
    const at=i=>r.at(i/(r.count*16));
    const fault=Math.floor(r.count/2)*16-8;
    const point=node(group,'Место работ',...at(fault));
    const intact=node(point,'Вставка'),link=kit(intact,'Фазные провода');
    const damaged=node(point,'Обрыв'),loose=kit(damaged,'Оборванные концы');
    const local=a=>a.map((v,j)=>v-at(fault)[j]);
    for(let j=0;j<3;j++){
      const wire=i=>r.at(i/(r.count*16),j);
      for(let i=0;i<r.count*16;i++){
        if(i===fault-1||i===fault)link.bar(local(wire(i)),local(wire(i+1)),.146,ink);
        else f.bar(wire(i),wire(i+1),.144,ink);
      }
      for(const d of [-1,1]){
        const a=local(wire(fault+d)),m=local(wire(fault));
        const b=[a[0]*.78,m[1]-8,a[2]*.78],c=[a[0]*.69,m[1]-16,a[2]*.69];
        loose.bar(a,b,.152,ink);loose.bar(b,c,.152,ink);loose.oval(...c,.67,.67,.67,rust);
      }
    }
    f.finish();link.finish();loose.finish();
    const trolley=node(group,'Кабина обходчика'),g=kit(trolley,'Изолированная люлька');
    g.box(0,-4,0,4.23,1.77,2.88,red);
    g.box(0,-2.61,0,3.6,1.08,2.73,ink);g.box(0,-2,0,4.2,.21,2.96,sand);
    for(const d of [-1,1]){
      g.bar([d*1.56,-2,0],[0,0,0],.09,iron);
      g.box(d*.91,-2.62,0,.14,1.32,2.82,gold);
    }
    for(const x of [-1.52,1.52])for(const z of [-1.29,1.29]){
      g.bar([x,-4.73,z],[x,-1.93,z],.086,gold);
      g.oval(x,-3.61,z,.21,.21,.21,sand);
    }
    for(let i=0;i<6;i++)g.bar([1.51,-4.76+i*.36,-.59],[1.51,-4.76+i*.36,.59],.062,iron);
    g.pipe([0,.31,-.42],[0,.31,.42],.42,gold);g.finish();
    trolley.rotation.y=-Math.atan2(ends[l.b.id].z-ends[l.a.id].z,ends[l.b.id].x-ends[l.a.id].x);
    const position=u=>V.FromArray(r.at(u,1));
    return {group,point,trolley,position,intact,damaged,r,l,fault};
  });
  function look(index){
    const {point,trolley}=lines[index];
    const yaw=trolley.rotation.y;
    views.span=[point,[0,1,0],[48*Math.cos(yaw)+66*Math.sin(yaw),18,66*Math.cos(yaw)-48*Math.sin(yaw)]];
    views.cradle=[trolley,[0,-2.3,0],[9,1,12]];
  }
  return {lines,look,update(t,id,index){
    const eye=scene.activeCamera.position;
    for(const {group,point,trolley,intact,damaged,l,r,fault} of lines){
      const on=id==='currents'||index===l.i||V.DistanceSquared(eye,point.position)<(r.length*.75+1250)**2;
      if(on!==group.isEnabled(false))group.setEnabled(on);
      if(!on)continue;
      const cut=!!l.broken;
      damaged.setEnabled(cut);intact.setEnabled(!cut);
      if(cut)damaged.rotation.y=.048*Math.sin(t*1.33);
      const patrol=.5-.5*Math.cos(t*.029+l.i*2);
      const limit=cut?fault-1:16*r.count;
      const u=(grid.repair===l?limit:1+(limit-2)*patrol)/(16*r.count);
      trolley.position.set(...r.at(u));
    }
  }};
}
