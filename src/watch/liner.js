import {kit,node,loft,rail,consoleDesk,iron,ink,gold,sand,rust,red,sea} from '../park/eastKit.js';
import {fittings,plaque} from '../props/shipInteriors.js';
import {installLiftPropellers,installThrustPropellers} from '../props/liftPropellers.js';

const navy='#12263c',cream='#ffefc8',black='#0c1929',amber='#ffca65',copper='#cc5437';
function glow(mesh,power){
  const B=BABYLON;
  mesh.material.dispose();
  const m=mesh.material=new B.StandardMaterial(mesh.name,mesh.getScene());
  m.disableLighting=true;m.emissiveColor.set(power,power,power);m.backFaceCulling=false;
  return mesh;
}
// Station sections of a flared riveted hull. +X forward, +Z to the mail dock.
// Close the skin down the centreline underneath the passenger decks.
function hullPlate(f,windows){
  const frames=[[-126,1,6],[-123,6,6],[-114,12.7,4],[-98,16,2],[-72,18,0],[54,18,0],[77,16,1],[96,12,2],[119,5,4],[132,.13,7]];
  const section=([x,z,y],level,scale)=>[x,y+level,z*scale];
  const band=(hi,lo,a,b,color)=>{
    loft(f,frames.map(row=>{
      const [x,y,z]=section(row,hi,a),[,v,u]=section(row,lo,b);
      return [[x,y,-z],[x,y,z],[x,v,u],[x,v,-u]];
    }),color);
  };
  band(0,-11,1,.97,navy);
  band(-11,-15,.97,.89,copper);
  band(-15,-21,.89,.53,'#592e31');
  band(-21,-23,.53,.2,ink);
  for(const s of [-1,1]){
    for(let i=1;i<frames.length;i++){
      const [x,z,y]=frames[i-1],[X,Z,Y]=frames[i];
      for(const [h,r,c] of [[-.25,.25,cream],[-1.24,.15,gold],[-10.86,.19,rust]])
        f.bar([x,h+y,z*s*(1+h*.0027)],[X,h+Y,Z*s*(1+h*.0027)],r,c);
      const n=Math.floor((X-x)/2.58);
      const yaw=-Math.atan2((Z-z)*s,X-x);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,u=x+t*(X-x),v=y+t*(Y-y),w=z+t*(Z-z);
        for(let l=0;l<3;l++){
          if((j+2*l)%18===0||Math.abs(u)>115&&l>1)continue;
          const h=-2.84-l*2.83;
          const lit=(i*41+j*23+l*13)%11;
          (lit<3?f:windows).box(u,v+h,s*(w*(1+h*.00272)+.05),l?1.06:1.55,l?.77:1.26,.19,lit<3?black:lit>7?cream:amber,yaw);
        }
      }
    }
  }
  f.box(-126.05,-.3,0,.25,12.63,2,navy);
  f.pipe([132,-4.7,0],[132,7.3,0],.26,gold);
}
function promenade(f,lights){
  // Stepped terraces, recessed glazed promenades and brass rubbing strakes.
  for(const [j,x,w,z] of [[0,-3,188,16.3],[1,-1,176,15.8],[2,1,165,14.6],[3,6,140,11.1],[4,53,35,10.6]]){
    const y=3.36*j;
    f.rounded(x,y+1.62,0,w,3.24,z*2,cream);
    f.rounded(x,y+1.78,0,w+.12,1.88,z*2+.16,ink);
    f.rounded(x,y+3.26,0,w+1.72,.39,z*2+1.76,j===4?sea:gold);
    f.rounded(x,y+3.07,0,w+1.74,.19,z*2+1.78,cream);
    const count=Math.floor((w-2*z)/2.46);
    for(const s of [-1,1]){
      for(let i=0;i<count;i++){
        const u=(i-(count-1)*.5)*2.46+x;
        f.box(u-1.11,y+1.78,(z+.21)*s,.24,2.52,.46,cream);
        if((i*7+j*3)%17>2)lights.box(u,y+1.79,(z+.14)*s,1.81,1.62,.12,i%3?amber:cream);
      }
      for(let i=0;i<11;i++){
        const a=i/11*Math.PI;
        f.box(x+s*(w/2-z)+(z+.22)*Math.cos(a)*s,y+1.77,(z+.22)*Math.sin(a),.46,2.47,.26,cream,-a*s);
        const b=a+.14;
        lights.box(x+s*(w/2-z)+(z+.18)*Math.cos(b)*s,y+1.78,(z+.18)*Math.sin(b),.14,1.5,z*.185,amber,-b*s);
      }
    }
  }
  for(const s of [-1,1]){
    rail(f,0,10.2,15.31*s,132);
    for(let i=0;i<10;i++){
      const x=-68+i*13.53,z=14.26*s;
      f.oval(x,11.84,z,10.92,2.46,3.26,rust);
      f.oval(x,12.44,z,11.35,1.56,3.66,sand);
      f.oval(x,12.91,z,10.32,.82,3.18,sea);
      for(const k of [-4,4]){
        f.bar([x+k,10.3,z-1.79*s],[x+k,14.64,z-.92*s],.17,iron);
        f.pipe([x+k,14.64,z-.92*s],[x+k,14.64,z+.39*s],.19,iron);
        f.bar([x+k,14.64,z],[x+k,13.07,z],.085,ink);
      }
    }
  }
}
function stacks(f,lights){
  for(const x of [-43,-6,31]){
    f.rounded(x,14.54,0,23,2.5,16.2,ink);
    const ring=(y,r)=>Array.from({length:36},(_,j)=>{
      const a=j*Math.PI/18;return [x-(y-16)*.215+Math.cos(a)*9.32*r,y,Math.sin(a)*6.11*r];
    }).reverse();
    for(const [a,b,r,t,c] of [[15.8,17,1.16,1.08,black],[17,30,1.08,.94,copper],[30,30.45,.94,.94,gold],[30.45,35,.94,.89,black],[35,35.6,.89,.92,iron]]){
      loft(f,[ring(a,r),ring(b,t)],c);
    }
    loft(f,[ring(35.6,.92),ring(35.6,.81),ring(33,.81),ring(33,.001)],black);
    for(let j=0;j<12;j++){
      const p=ring(17,1.08)[j*3],q=ring(30,.94)[j*3];
      f.bar(p,q,.064,red);
    }
    for(const s of [-1,1]){
      f.bar([x-3,28,s*5.96],[x-11,13.56,s*10],.06,navy);
      f.bar([x-3,28,s*5.96],[x+10,13.56,s*10],.06,navy);
      f.box(x-1.8,24,s*6.28,5,.36,.25,cream);
      f.box(x-1.8,23.2,s*6.31,7,.35,.25,cream);
      f.box(x-1.8,22.4,s*6.36,3,.34,.25,cream);
    }
  }
  const ends=[[-121,7],[-88,41],[76,46],[128,8]];
  for(const x of [-88,76]){
    const h=x<0?41:46;
    f.pipe([x,3,0],[x,h,0],.46,iron);
    for(const y of [h-10,h-4])f.pipe([x,y,-5],[x,y,5],.18,ink);
    for(const s of [-1,1])f.bar([x,h-7,s*4.8],[x-4,9,s*12],.061,navy);
    lights.oval(x,h,0,1.12,1.45,1.12,amber);
  }
  for(let i=1;i<ends.length;i++){
    const [x,h]=ends[i-1],[X,H]=ends[i];
    const p=t=>[x+t*(X-x),h+t*(H-h)-5.6*Math.sin(t*Math.PI),0];
    const n=Math.ceil((X-x)/2.66);
    for(let j=0;j<n;j++){
      const a=p(j/n);f.bar(a,p((j+1)/n),.054,black);
      lights.box(...a,.35,.47,.35,j%3?amber:cream);
    }
  }
}
function wireless(root){
  const room=node(root,'Радиорубка · 411 кГц',57,16.91,2),cover=node(room,'Стены и настил крыши');
  const desk=kit(room,'Ключ и приёмник'),wall=kit(cover,'Стальная рубка'),floor=kit(room,'Паркет','timber');
  floor.box(0,.05,0,8.2,.12,6.37,sand);floor.finish();
  wall.box(0,3.44,0,8.63,.32,6.95,cream);
  wall.box(0,.62,3.11,8.1,1.03,.22,cream);
  wall.box(0,3.11,3.11,8.1,.38,.22,cream);
  for(let i=-4;i<=4;i++)wall.box(i,2,3.11,.083,1.86,.17,iron);
  for(const s of [-1,1]){
    wall.box(4*s,1.7,0,.17,3.24,6.2,sand);
    desk.box(3.88*s,.56,0,.08,.91,6,rust);
    desk.bar([3.68*s,1.19,-3],[3.68*s,1.19,3],.042,gold);
    desk.box(s*2.8,.66,1.1,1.2,1.02,2.1,sea);
    for(let j=0;j<3;j++)desk.pipe([2.68*s,.4+j*.28,0],[2.96*s,.4+j*.28,0],.036,gold);
  }
  wall.finish();
  desk.box(0,1.71,-3,8.15,3.24,.22,iron);
  for(let i=0;i<3;i++){
    desk.box(-2.51+2.52*i,1.49,-2.62,2.43,2.51,.54,ink);
    for(let j=0;j<4;j++){
      desk.box(-2.51+2.52*i,.62+j*.55,-2.3,2.31,.49,.11,sea);
      for(let k=0;k<8;k++)desk.pipe([-3.42+2.52*i+k*.26,.6+j*.55,-2.25],[-3.42+2.52*i+k*.26,.6+j*.55,-2.12],.076,k%4?navy:gold);
    }
  }
  desk.box(0,.92,1.82,4.52,.17,1.44,rust);
  for(const s of [-1,1])desk.box(1.86*s,.48,1.82,.14,.82,1.32,ink);
  const board=node(room,'Приёмник',0,.1,2.23),panel=kit(board,'Приборная доска');
  board.rotation.y=Math.PI;
  const gauges=consoleDesk(panel,0,0,0,['АНТ','НАКАЛ','СЕТЬ']);panel.finish();
  desk.box(-1.41,1.02,1.69,.67,.021,.82,cream);
  desk.box(-1.41,1.034,1.72,.62,.012,.02,red);
  desk.pipe([-1.56,1.054,1.41],[-1.1,1.054,1.52],.018,ink);
  desk.box(.11,1.05,1.45,.49,.085,.38,black);
  const lever=node(room,'Морзе',.11,1.17,1.51),key=kit(lever,'Латунь');
  key.bar([0,0,.09],[0,0,-.24],.042,gold);
  key.pipe([0,.034,-.2],[0,.087,-.2],.086,ink);key.finish();
  for(const x of [-1.4,1.46]){
    desk.pipe([x,.11,.08],[x,.63,.08],.085,gold);
    desk.box(x,.65,.08,.8,.18,.76,red);
    desk.box(x,1.08,-.32,.81,.82,.16,red);
  }
  for(let j=0;j<6;j++)desk.box(-1.41,1.036,1.49+.049*j,.44-.019*j,.003,.008,ink);
  for(const s of [-1,1]){
    desk.pipe([1.62*s,1.01,2.01],[1.62*s,1.92,2.01],.041,gold);
    desk.oval(1.62*s,1.03,2.01,.31,.11,.31,ink);
    desk.oval(1.62*s,1.87,2.01,.49,.3,.38,sea);
    desk.pipe([1.62*s,1.75,2.01],[1.62*s,1.78,2.01],.212,amber);
  }
  desk.finish();
  return {room,update(id,lit,strain){
    cover.setEnabled(id!=='radioCut');
    lever.rotation.x=lit?-.23:.11;
    gauges(.41+(lit?.38:0),.64,strain/135);
  }};
}
export function liner(base){
  const root=node(base,'«Меридиан» · почтовый лайнер'),f=kit(root,'Набор и надстройки');
  const lamps=fittings(root.getScene(),root,'Огни променада');
  hullPlate(f,lamps);promenade(f,lamps);stacks(f,lamps);
  for(const x of [-94,-49,0,49,94])for(const s of [-1,1]){
    f.bar([x-7,-3,s*13],[x,-12,s*31],.54,iron);
    f.bar([x+7,-3,s*13],[x,-12,s*31],.54,iron);
    f.pipe([x,-11,s*31],[x,-14,s*31],1.4,gold);
  }
  for(const z of [-8,8]){
    f.pipe([-98,-13,z],[-129,-13,z],1.42,ink);
    f.oval(-100,-13,z,24,5.64,5.76,sea);
  }
  const material=f.finish().material;
  installLiftPropellers(root,[-94,-49,0,49,94].map(x=>({x,y:-15,offset:31,radius:12.9,anchorY:-8,anchorZ:13})),{mount:material,blade:material},{cowled:true});
  installThrustPropellers(root,[-8,8].map(z=>({x:-130,y:-13,z,radius:7.3})),material);
  const lights=glow(lamps.finish(),1.77);
  plaque(root.getScene(),root,'Литера','M É R I D I E N',[0,-5.24,18.42],Math.PI,29,4.14,navy);
  const port=node(root,'Приёмная ферма',0,-2.4,24);
  const catcher=kit(port,'Кольцо');
  catcher.hoop(0,0,0,8.42,.51,gold,'z');
  for(const s of [-1,1])catcher.bar([s*4,0,0],[s*7,1,-7],.28,iron);
  catcher.finish();
  return {root,port,lights,wireless:wireless(root)};
}
