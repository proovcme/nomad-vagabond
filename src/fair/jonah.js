import {kit,node,engine,ink,sand,sea,red,gold,rust,iron} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {smooth} from '../rail/dispatch.js';
const tau=2*Math.PI,sides=[-1,1],teal='#107b83',ivory='#fff1bf',lapis='#134561';
const frames=[[-32,3.8],[-29,5.1],[-24,6.47],[-17,8.5],[-9,10.22],[0,11.21],[9,11.42],[16,10.8],[22,9.3],[26,7.23],[29,4.32],[30.4,1.43],[30.6,.06]];
function point([x,r],a,extra=0){
  return [x,Math.cos(a)*(r+extra)+x*.018,Math.sin(a)*(r+extra)*.87];
}
// X points toward the nose. The skin is split longitudinally so that
// the ribs, suspended mail deck and shaft remain when opening the side.
function body(ship,owned){
  const outer=node(ship,'Правый борт'),f=kit(ship,'Фермы'),skin=kit(outer,'Лаковая ткань','canvas');
  const bulbs=kit(outer,'Бортовые огни');
  for(const s of sides){
    const g=s>0?skin:f;
    for(let i=0;i<24;i++){
      const a=s*i*Math.PI/24,b=s*(i+1)*Math.PI/24;
      const frame=frames.map(q=>[point(q,a),point(q,b)]);
      // Build an open strip with one outward face, reversed on the port side.
      const vs=frame.flat(2),indices=[],normals=[];
      for(let j=0;j<frame.length-1;j++){
        const k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);
      }
      if(s>0)indices.reverse();
      BABYLON.VertexData.ComputeNormals(vs,indices,normals);
      g.shape({positions:vs,normals,indices},0,0,0,i===14?gold:i>14?i%2?sand:ivory:i<5?lapis:i%2?teal:sea);
      if(i%3===0)for(let j=1;j<frames.length;j++)g.bar(point(frames[j-1],a,.1),point(frames[j],a,.1),.061,i>=15?rust:gold);
    }
    for(const [j,q] of frames.entries())if(s>0&&j%2===0&&j<11){
      for(let i=0;i<20;i++)f.bar(point(q,i*tau/20,-.26),point(q,(i+1)*tau/20,-.26),.146,iron);
    }
    for(let j=1;j<frames.length-2;j++){
      const l=frames[j-1],r=frames[j],a=s*1.79;
      const from=point(l,a,.19),to=point(r,a,.19);
      g.bar(from,to,.24,gold);
      for(let i=0;i<6;i++)bulbs.oval(...from.map((v,k)=>v+(to[k]-v)*i/6),.33,.33,.33,ivory);
    }
    g.oval(20,1.4,s*8.46,4.79,4.54,.97,gold);
    g.oval(20,1.4,s*8.85,4.03,3.96,.79,ink);
    bulbs.oval(20.3,1.55,s*9.19,2.1,2.1,.37,'#66fff8');
    g.hoop(20,1.4,s*9,4.34,.26,rust,'z');
    for(let i=0;i<6;i++)g.bar([8-i*1.19,2,s*9.9],[6-i*1.19,-1,s*9.92],.159,gold);
  }
  engine(f,-9,-3,0,11);engine(f,5,-3,0,11);
  f.box(0,-3.22,0,47,.39,6.6,iron);
  for(let i=-5;i<=5;i++){
    const x=i*3.86;
    f.bar([x,-3,2.97],[x,6.72,2.97],.098,gold);
    f.bar([x,-3,2.91],[x+3.86,5,2.91],.069,sea);
    for(let j=0;j<3;j++)f.rounded(x,1.7+j*1.61,-2.36,3.67,1.5,2.4,sand);
  }
  f.pipe([-31,0,0],[24,0,0],.46,rust);
  f.finish();skin.finish();
  shine(bulbs.finish(),'Фосфор',2.4,4.6,4.9,owned);
  return outer;
}
function fins(ship){
  const flippers=[],rotors=[];
  for(const s of sides){
    const arm=node(ship,'Плавник',3,-3,8.45*s),a=kit(arm,'Полотно плавника');
    for(let i=0;i<16;i++){
      const y=-.38*Math.sin(i*.22),x=-i*.79,w=5.1-i*.23;
      a.oval(x,y,i*s,2*w,.88,2.92,i<14?teal:gold);
      a.bar([x-w,y,i*s],[x+w,y,i*s],.081,sand);
    }
    a.bar([5,.08,0],[-10,0,s*15],.22,gold);a.finish();flippers.push(arm);
    const mount=kit(ship,'Консоль привода');
    const end=[-18,-4,s*10.4];
    for(const x of [-10,-21])mount.bar([x,-2,0],end,.36,iron);
    mount.oval(...end,8,2.9,2.9,rust);mount.finish();
    const rotor=node(ship,'Тянущий винт',-22,-4,s*10.4),blade=kit(rotor,'Лопасти');
    for(let i=0;i<3;i++){
      const y=Math.cos(tau*i/3),z=Math.sin(tau*i/3);
      blade.bar([0,0,0],[0,y*4.67,z*4.67],.27,gold);
      blade.bar([0,y*4.67,z*4.67],[0,y*5.12,z*5.12],.28,red);
    }
    blade.finish();rotors.push(rotor);
  }
  const flex=[];let last=ship;
  for(let j=0;j<4;j++){
    const n=node(last,'Хвостовой шарнир',j?-5:-30,0,0),g=kit(n,'Гофра');
    g.oval(-2.5,0,0,8.3,8.4-j*1.33,7.6-j*1.1,j%2?sea:lapis);
    g.pipe([-3,0,0],[-2.63,0,0],4.24-j*.67,gold);
    if(j===3)for(const d of sides){
      for(let i=0;i<13;i++)g.oval(-4-i*.64,.22*Math.sin(i*.5),d*i*.92,9-i*.39,1.71-i*.062,2.94,i<11?teal:gold);
      g.bar([0,.66,0],[-10,.3,d*11.3],.22,ivory);
    }
    g.finish();flex.push(n);last=n;
  }
  return t=>{
    flex.forEach((v,i)=>v.rotation.z=.19*Math.sin(t*1.68-i*.68));
    flippers.forEach((v,i)=>v.rotation.x=(i?1:-1)*(.19+.34*Math.sin(t*.92)));
    rotors.forEach((v,i)=>v.rotation.x=t*(i?8:-8));
  };
}

// A single line batch for the whole shower. World space after release.
function fireworks(base,owned){
  const B=BABYLON,scene=base.getScene(),lines=[],colors=[],stars=[];
  for(let i=0;i<9;i++){
    const side=i%2?1:-1;
    const x=side*(37+12*(i%4)),z=-73+(i%3)*22,y=42+8*(i%4);
    for(let j=0;j<68;j++){
      const v=1-2*(j+.5)/68,w=Math.sqrt(1-v*v),a=j*2.3999,s=11+(j*41%17)*.4;
      stars.push({x,y,z,at:i*.94+.5,vx:Math.cos(a)*w*s,vy:v*s+6,vz:Math.sin(a)*w*s});
      const c=[[1,.77,.24],[.24,1,.97],[1,.46,.32]][i%3];
      lines.push([new B.Vector3(),new B.Vector3()]);
      colors.push([new B.Color4(...c,1),new B.Color4(...c,.07)]);
    }
  }
  const m=B.MeshBuilder.CreateLineSystem('Почтовый салют',{lines,colors,updatable:true},scene);
  m.parent=base;m.isPickable=false;m.alwaysSelectAsActiveMesh=true;owned.push(m.material);
  const sparks=B.MeshBuilder.CreateSphere('Искры',{segments:2,diameter:1},scene);
  sparks.parent=base;sparks.isPickable=false;sparks.alwaysSelectAsActiveMesh=true;
  shine(sparks,'Магний',4.2,2.55,.83,owned);
  const data=new Float32Array(stars.length*16);
  sparks.thinInstanceSetBuffer('matrix',data,16,false);
  let frame=-1;
  return t=>{
    sparks.setEnabled(t>=0);
    if(frame===t)return;
    frame=t;
    m.setEnabled(t>=0);if(t<0)return;
    stars.forEach(({x,y,z,at,vx,vy,vz},i)=>{
      const h=t-at,k=i*16;
      data[k+15]=1;
      data[k]=data[k+5]=data[k+10]=h<=0||h>=3.15?0:.72*(1-h/3.15);
      data[k+12]=x+vx*h;data[k+13]=y+vy*h-4.9*h*h;data[k+14]=z+vz*h;
      for(let j=0;j<2;j++){
        const a=h-j*.47*(1-h/3.15);
        const p=lines[i][j];
        if(h<=0||h>=3.15)p.setAll(0);
        else p.set(x+vx*a,y+vy*a-4.9*a*a,z+vz*a);
      }
    });
    sparks.thinInstanceBufferUpdated('matrix');
    B.MeshBuilder.CreateLineSystem('Почтовый салют',{lines,instance:m},scene);
  };
}
export function jonah(base,views,owned){
  const ship=node(base,'«Иона» · воздушная почта');
  const cover=body(ship,owned),wave=fins(ship),salute=fireworks(base,owned);
  const cabin=node(ship,'Гондола',5,-14,0),g=kit(cabin,'Стеклянная галерея');
  g.rounded(0,.29,0,24,1.08,4.87,ink);g.rounded(0,3.54,0,24,.47,4.89,gold);
  for(const s of sides){
    for(let i=-5;i<=5;i++)g.pipe([2*i,.79,s*2.09],[2*i,3.39,s*2.09],.082,iron);
    g.box(0,1.23,s*2.09,20.5,.92,.16,sea);
    g.box(0,1.72,s*2.09,20.5,.13,.24,gold);
    for(const x of [-10,10])g.bar([x,.2,s*1.93],[x+s*3,8,s*4],.187,iron);
  }
  for(let i=-4;i<5;i++){
    g.box(i*1.92,1.35,-1.27,1.86,.94,1.21,rust);
    g.box(i*1.92,1.86,-1.27,1.87,.11,1.25,gold);
    for(let j=0;j<3;j++)g.box(i*1.92+j*.54-.54,2.01,-1.28,.45,.21,.69,sand);
  }
  g.finish();
  const hatch=node(cabin,'Крышка',0,1.66,2.16),door=kit(hatch,'Дверь');
  door.box(0,-.55,0,3.73,1.1,.12,red);door.finish();
  const letter=node(base,'Почтовый мешок'),silk=kit(letter,'Купол');
  for(let i=0;i<16;i++){
    const a=tau*i/16,x=Math.cos(a),z=Math.sin(a);
    silk.oval(2*x,6,2*z,1.92,1.85,1.92,i%2?red:ivory);
    silk.bar([x*.41,.6,z*.41],[2.46*x,6,2.46*z],.034,sand);
  }
  silk.oval(0,6.51,0,4.33,2.06,4.33,sand);
  const bag=kit(letter,'Письма');
  bag.box(0,.47,0,1.45,.94,1.29,rust);bag.box(0,.48,0,.24,.98,1.32,gold);
  bag.finish();const fabric=silk.finish();
  views.jonah=[ship,[-7,-1,0],[39,14,97]];
  views.jonahCut=[ship,[-1,-1,0],[8,9,47]];
  views.mailDeck=[cabin,[5,2.04,-.7],[-7,2.42,1.1]];
  views.parcel=[letter,[0,3,0],[10,6,14]];
  views.parade=[base,[-6,37,-47],[59,43,-197]];
  const release=new BABYLON.Vector3();
  return (s,t,id)=>{
    const visible=s.flight||id==='jonah'||id==='jonahCut'||id==='mailDeck';
    if(ship.isEnabled(false)!==visible)ship.setEnabled(visible);
    if(!visible&&s.burst<0){
      salute(-1);fabric.setEnabled(false);letter.setEnabled(!!s.post);
      letter.position.set(10,0,5);letter.scaling.setAll(1);
      return;
    }
    const u=s.flight?s.launch/46:0,a=tau*u;
    const h=(1-Math.cos(a))*.5;
    ship.position.set(-103*Math.sin(a),-176+222*h,-154-91*Math.cos(a));
    ship.rotation.y=-Math.atan2(91*Math.sin(a),-103*Math.cos(a));
    ship.rotation.z=.62*Math.sin(a);ship.rotation.x=.14*Math.cos(a);
    wave(t);cover.setEnabled(id!=='jonahCut');
    hatch.rotation.x=1.46*smooth(s.burst/.67)*(1-smooth((s.burst-3)/1.31));
    salute(s.burst);
    if(s.burst>=0){
      const theta=tau*s.sentAt/46;
      release.set(-103*Math.sin(theta)+5,-190+111*(1-Math.cos(theta)),-152-91*Math.cos(theta));
      const q=smooth(s.burst/10),l=1-q;
      letter.position.set(release.x*l+10*q+Math.sin(s.burst*2)*l,release.y*l+Math.sin(q*Math.PI)*8,release.z*l+5*q);
      letter.scaling.setAll(.18+.82*smooth(s.burst/.81));
    }else letter.position.set(10,0,5);
    fabric.setEnabled(s.burst>=0&&s.burst<10);
    letter.setEnabled(s.burst>=0||!!s.post);
    views.parcel[0]=s.burst>=0||s.post?letter:cabin;
  };
}
