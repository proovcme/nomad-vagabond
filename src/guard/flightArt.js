import {apron} from './apron.js';
import {node,kit,sand,gold,iron,ink,red} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {strip} from './strip.js';

// A second deck with a service bridge to the passenger apron in Boulogne.
export function flightLine(world,root,s,owned,views){
  const B=BABYLON,base=world.airLine.fields.services[1].root;
  const deck=node(base,'Булонь · истребительный дивизион',strip.offset,0,0);
  owned.push({dispose:()=>deck.dispose()});
  const g=kit(deck,'Стальной настил и фермы'),lamps=kit(deck,'Огни кромки'),ends=kit(deck,'Торцевые огни');
  g.box(0,-.52,0,28,1.04,330,'#465051');
  // Connect the deck to the existing air-mail pier outside the fuel gantry.
  g.box(27,-.55,110,26,1,6,iron);
  for(const z of [107.2,112.8]){
    g.bar([14,1,z],[40,1,z],.086,sand);
    for(let i=14;i<41;i+=2)g.bar([i,-.15,z],[i,1,z],.085,iron);
  }
  for(const d of [-1,1]){
    g.box(d*12,-.005,0,.26,.055,328,sand);
    g.box(d*11,-5.7,0,1.5,1.1,330,ink);
    for(let i=0;i<33;i++){
      const z=-165+10*i;
      g.bar([d*11,-.8,z],[d*11,-5.7,z+5],.51,iron);
      g.bar([d*11,-5.7,z+5],[d*11,-.8,z+10],.51,iron);
      g.box(d*13.4,.15,z+5,.81,.32,.8,iron);
      lamps.oval(d*13.4,.42,z+5,.54,.39,.61,sand);
      if(i%2===0)g.box(d*.12,.028,z+5,.25,.044,6,sand);
    }
    for(let i=-5;i<=5;i++){
      g.box(i*2,.021,d*155,1,.04,9,sand);
      ends.oval(i*2,.2,164*d,.69,.38,.35,red);
    }
    for(let i=-2;i<=2;i++){
      g.pipe([d*8,-1,i*68],[d*8,-9,i*68],3.7,iron);
      g.hoop(d*8,-9,i*68,6.6,.64,gold,'y');
    }
  }
  g.finish();
  const edge=lamps.finish(),threshold=ends.finish();
  edge.useVertexColors=threshold.useVertexColors=false;
  shine(edge,'Свечи створа',3.3,2.1,1,owned);
  shine(threshold,'Красные ворота',3,.14,.08,owned);
  const inverse=new B.Matrix(),m=new B.Matrix();
  const ground=apron(deck,s,views);
  const V=B.Vector3,at=new V(),velocity=new V(),weather={};
  const f=s.field={wind:new V(),air:new V(),wet:0};
  const sample=(point,target)=>{
    world.air.sample(point,world.simTime,weather);
    velocity.set(weather.x,weather.y,weather.z);
    V.TransformNormalToRef(velocity,inverse,target);
  };
  f.windAt=point=>{
    V.TransformCoordinatesFromFloatsToRef(point.x,point.y,point.z,root.getWorldMatrix(),at);
    const v=new V();sample(at,v);
    return {x:v.x,y:v.y,z:v.z};
  };
  return (dt,id)=>{
    const lit=!!s.lights;
    edge.setEnabled(lit);threshold.setEnabled(lit);
    root.computeWorldMatrix(true).invertToRef(inverse);
    deck.computeWorldMatrix(true).multiplyToRef(inverse,m);
    const v=m.m;
    Object.assign(f,{x:v[12],y:v[13],z:v[14],heading:Math.atan2(v[8],v[10])*180/Math.PI});
    sample(deck.getAbsolutePosition(),f.wind);
    f.wet+=(weather.rain-f.wet)*(1-Math.exp(-dt/(weather.rain>f.wet?5:75)));
    const a=s.wave?.combat?.a;
    if(a&&!a.ground&&!a.loss){
      V.TransformCoordinatesFromFloatsToRef(a.x,a.y,a.z,root.getWorldMatrix(),at);
      sample(at,f.air);
    }else f.air.copyFrom(f.wind);
    ground(id,world.simTime);
  };
}

export function defensiveGun(m){
  const turret=node(m.root,'Верхняя турель',10,1.4,0),g=kit(turret,'Спарка');
  g.hoop(0,-.35,0,1.87,.15,iron,'y');
  g.oval(0,.15,-.28,.39,.45,.37,ink);
  for(const d of [-1,1]){
    g.box(d*.18,0,.42,.18,.26,.81,iron);
    g.pipe([d*.18,0,.72],[d*.18,0,1.74],.074,ink);
    g.hoop(d*.18,0,1.75,.12,.038,iron,'z');
  }
  g.finish();return turret;
}

export function combatArt(root,fighter,owned){
  const B=BABYLON,scene=root.getScene(),wheel=node(fighter.root,'Шасси И-16'),k=kit(wheel,'Стойки');
  for(const d of [-1,1]){
    k.bar([1.66,-.16,d*.66],[1.35,-1.23,d*1.11],.11,iron);
    k.bar([2.31,-.24,d*1.33],[1.35,-1.23,d*1.11],.074,sand);
    k.pipe([1.35,-1.23,d*.98],[1.35,-1.23,d*1.21],.64,ink);
    k.pipe([1.35,-1.23,d*1.21],[1.35,-1.23,d*1.24],.28,iron);
  }
  k.finish();
  const sight=kit(fighter.root,'Кольцо прицела');
  sight.hoop(1.42,1.29,0,.074,.0022,gold,'x');
  sight.oval(1.42,1.29,0,.004,.004,.004,sand);
  for(const d of [-1,1]){
    sight.bar([1.42,1.29,.025*d],[1.42,1.29,.05*d],.002,gold);
    sight.bar([1.42,1.29+.025*d,0],[1.42,1.29+.05*d,0],.002,gold);
  }
  // 27.24 m span at 250 and 150 m, eye 1.10 m behind the bead.
  for(const distance of [250,150])for(const side of [-1,1]){
    const z=side*1.10*13.62/distance;
    sight.bar([1.42,1.284,z],[1.42,1.296,z],.0016,gold);
  }
  const ring=sight.finish();ring.useVertexColors=false;shine(ring,'Янтарная сетка',2.2,1.15,.22,owned);
  const flare=kit(fighter.root,'Выхлоп пулемётов');
  for(const side of [-.39,.39])flare.oval(-.48,.5,side,.73,.081,.087,sand);
  const flash=flare.finish();shine(flash,'Огонь синхронных пулемётов',5,2.1,.55,owned);
  const port=node(root,'Трассы перехвата');
  port.metadata={independentVisibility:true};
  const strokes=[false,true].map(enemy=>{
    const lines=Array.from({length:44},()=>[new B.Vector3(),new B.Vector3()]);
    const mesh=B.MeshBuilder.CreateLineSystem('Очередь',{lines,updatable:true},scene);
    mesh.parent=port;mesh.isPickable=false;
    mesh.color.set(1,enemy?.21:.87,enemy?.08:.36);
    return c=>{
      let n=0;
      for(const q of c.rounds)if(q.enemy===enemy&&n<lines.length){
        const [a,b]=lines[n++];a.set(q.x,q.y,q.z);
        const t=Math.min(q.time,.038);
        b.set(q.x-t*q.vx,q.y-t*q.vy,q.z-t*q.vz);
      }
      mesh.setEnabled(!!n);
      if(!n)return;
      for(let j=n;j<lines.length;j++)for(const p of lines[j])p.copyFrom(lines[0][0]);
      B.MeshBuilder.CreateLineSystem('Очередь',{lines,instance:mesh},scene);
    };
  });
  const sparks=Array.from({length:8},()=>{
    const k=kit(port,'Вспышка');k.oval(0,0,0,1,1,1,sand);
    const p=k.finish();shine(p,'Рикошет',6,2,.52,owned);return p;
  });
  const haze=Array.from({length:10},()=>{
    const f=kit(port,'Шлейф масла');
    for(let i=0;i<7;i++)f.oval(i%2,.51*i,i*3,1+i*.55,1+i*.48,1+i*.51,i%2?ink:'#675a50');
    return f.finish();
  });
  return (s,id)=>{
    const c=s.wave?.combat;
    flash.setEnabled(!!c&&c.next-s.age>.036&&!s.result);
    wheel.setEnabled(!s.watch.pilot||!!c?.a.gear||!!(c?.a.loss&&id==='apron'));ring.setEnabled(!!c&&id==='nightCab');
    port.setEnabled(!!c);
    if(!c)return;
    for(const draw of strokes)draw(c);
    sparks.forEach((v,i)=>{
      const p=c.impacts[i];v.setEnabled(!!p);if(!p)return;
      v.position.set(p.x,p.y,p.z);v.scaling.setAll(1.52-6*(s.age-p.at));
    });
    haze.forEach((m,i)=>{
      const b=i===9?c.a:c.aircraft[i],p=b.pose||b;
      m.setEnabled(!b.gone&&!b.landed&&!!(b.down||((!b.group?.outcome||b.exit)&&(b.damage.motor||b.damage.tank))));
      if(!m.isEnabled())return;
      const yaw=p.yaw+Math.PI/2;
      m.rotation.y=yaw;m.rotation.x=b.down?-.53:-.09;
      const side=b.engineSide||0;
      m.position.set(p.x+Math.sin(yaw)*6-Math.cos(yaw)*4*side,p.y+Math.sin(s.age*10)*.34,p.z+Math.cos(yaw)*6+Math.sin(yaw)*4*side);
      m.scaling.setAll(b.down?1.38:.6);
    });
  };
}
