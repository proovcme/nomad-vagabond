import {airframeKit,sides} from './airframeKit.js';

// NACA TR 443, table I. Fraction of length, circumscribed radius in
// inches on the 1:40 model. Use the full-size 785 ft for the long axis.
const length=785*.3048,axis=23.5;
const stations=[[0,0],[.02,4.95],[.05,9.96],[.1,14.2],[.15,16.65],[.2,18.39],
  [.25,19.12],[.3,19.61],[.35,19.85],[.4,19.9],[.45,19.9],[.5,19.8],
  [.55,19.59],[.6,19.12],[.65,18.46],[.7,17.5],[.75,16.15],[.8,14.44],
  [.85,12.29],[.9,9.61],[.95,6.52],[1,0]];
export function akronRadius(x){
  if(x<=0||x>=length)return 0;
  const i=stations.findIndex(([f])=>f*length>=x);
  const [a,r]=stations[i-1],[b,q]=stations[i];
  const u=(x/length-a)/(b-a);
  return 1.016*(i===1?r+(q-r)*Math.sqrt(u):i===stations.length-1?r*Math.sqrt(1-u):r+(q-r)*u);
}
const shellXs=[...new Set([.32,1,2.4,74,86,236,237.8,238.7,...stations.map(([x])=>length*x)])].sort((a,b)=>a-b);
const rings=[5,18,36,55,69,92,112,132,152,172,192,210,231];
const engines=[98,117,136,155];
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const circle=(x,t,s,offset=0)=>{
  const r=akronRadius(x)+offset;
  return [x,axis+r*Math.cos(t),s*r*Math.sin(t)];
};

function lettering(k,s){
  const paths={
    U:[[0,1],[0,.17],[.13,0],[.54,0],[.67,.17],[.67,1]],
    S:[[.66,.94],[.55,1],[.12,1],[0,.87],[0,.61],[.12,.51],[.56,.49],[.67,.38],[.67,.12],[.55,0],[.09,0],[0,.08]],
    N:[[0,0],[0,1],[.67,0],[.67,1]],A:[[0,0],[.31,1],[.38,1],[.7,0]],
    V:[[0,1],[.34,0],[.68,1]],Y:[[0,1],[.34,.5],[.68,1],[.34,.5],[.34,0]],
    '.':[[.05,.08],[.05,0]]
  };
  const part=s<0?k.skin:k.fixed;
  for(const [letter,offset] of [['U',0],['.',.94],['S',1.33],['.',2.22],['N',3.08],['A',4.04],['V',4.94],['Y',5.88]]){
    const stroke=path=>k.line(part,'ink',path.map(([u,v])=>{
      const x=105-(k.fixed.getScene().useRightHandedSystem?-s:s)*(offset+u-3.34)*6.5;
      return circle(x,Math.PI/2-(.015+v*.296),s,.18);
    }),.385,8);
    stroke(paths[letter]);if(letter==='A')stroke([[.12,.35],[.56,.35]]);
  }
}

function covering(k){
  const {fixed,skin,loft,rod,line,box}=k;
  for(const s of sides){
    const p=s<0?skin:fixed;
    const ring=(x,from,to)=>Array.from({length:to-from+1},(_,i)=>circle(x,(from+i)*Math.PI/18,s));
    loft(p,(_,j)=>j<=2?'linen':j===11?'gold':j>=14?'navy':j>=12?'sea':'silver',shellXs.map(x=>ring(x,0,16)),false);
    // Leave the two lower facets open at the hangar mouth.
    for(const xs of [shellXs.filter(x=>x<=74),shellXs.filter(x=>x>=86)])
      loft(p,'navy',xs.map(x=>ring(x,16,18)),false);
    for(const j of [2,6,10,11,14,16])
      line(p,j===11?'red':'sea',shellXs.slice(1,-1).map(x=>circle(x,j*Math.PI/18,s,.018)),j===11?.16:.062,5);
    for(const x of rings)line(p,'sea',ring(x,0,16),.064,5);
    lettering(k,s);
    for(const x of engines){
      // Condenser grilles follow the curvature above the engine rooms.
      for(let j=0;j<7;j++){
        const a=.72+j*.05;
        rod(p,'navy',circle(x-2.65,a,s,.12),circle(x+2.65,a,s,.12),.154);
      }
    }
    for(let i=0;i<35;i++){
      const x=37+i*3.89;
      const [_,y,z]=circle(x,2.23,s,.01);
      rod(p,'gold',[x,y,z-s*.21],[x,y,z+s*.08],.39,12);
      rod(p,'ink',[x,y,z+s*.07],[x,y,z+s*.14],.283,12);
    }
    // Cruciform tail. Independent moving fabric panels on each trailing edge.
    for(const vertical of [false,true]){
      const tip=(vertical&&s<0?23.16:21.93)-.085; // allow for the edge rib
      const coord=(x,r,t)=>vertical?[x,axis+s*r,t]:[x,axis+t,s*r];
      const root=vertical?fixed:p;
      const sections=[[7.9,203,1.77],[14.5,183.9,1.73],[19.1,188.4,1.49],[21.4,191.9,1.17],[tip,195.2,.96]];
      const section=([r,a,b,h])=>[[a,0],[a+(b-a)*.32,h],[b,h*.39],[b,-h*.39],[a+(b-a)*.32,-h],[a,0]].map(([x,t])=>coord(x,r,t));
      loft(root,(_,j)=>j===1||j===5?'linen':'silver',sections.map(([r,a,h])=>section([r,a,213.72,h])));
      for(const [r,a,h] of sections.slice(1))for(const d of sides)
        line(root,'navy',[coord(a,r,0),coord(a+(213.72-a)*.32,r,d*h),coord(213.72,r,d*h*.39)],.085);
      const flap=k.joint('Tail trim',213.8,axis,0,root);
      const end=(r,w)=>[[0,.44],[w,.065],[w,-.065],[0,-.44],[0,.44]].map(([x,t])=>{
        const q=coord(x,r,t);q[1]-=axis;return q;
      });
      loft(flap,(i)=>i===1?'navy':i%2?'linen':'red',[[8,7.63],[12,7.63],[14,7.63],[16,7.63],[18,7.63],[20,7.51],[tip,6.2]].map(([r,w])=>end(r,w)));
      k.moving.push(t=>{flap.rotation[vertical?'y':'z']=Math.sin(t*.66)*.12});
    }
    // Control car below the forward keel.
    const car=Array.from([[37.2,4.35,8.5,.18],[38.8,2.4,8.18,1.45],[41,1.64,7.8,1.91],
      [48.3,1.72,6.94,1.86],[51.8,4,6.6,.65],[52.3,5.6,6.48,.08]],([x,y,h,w])=>
        [[x,y,0],[x,y+.39,s*w],[x,Math.max(4.32,y+.4),s*w],[x,h,s*w*.77],[x,h,0]]);
    loft(p,(_,j)=>['navy','sea','linen','silver'][j-1],car,false);
    for(let i=0;i<8;i++){
      const x=40.69+i*1.08;
      box(p,'gold',x,3.54,s*1.903,.99,1.11,.12);
      box(p,'ink',x,3.54,s*1.979,.812,.88,.084);
      box(p,'sky',x,3.85,s*2.03,.696,.11,.036);
    }
    for(const x of engines){
      const r=akronRadius(x),y=axis-r*.678,z=s*(r*.745+4.18);
      const pivot=k.joint('Swivelling outrigger',x,y,z,p);
      for(const dx of [-1.62,1.62])rod(p,'navy',[x+dx,y+.7,z-s*5.84],[x,y,z],.194);
      rod(p,'gold',[x,y,z-s*5.8],[x,y,z],.23);
      k.oval(pivot,'red',0,0,[[-1,.05],[-.47,.45],[.57,.51],[1.06,.22]]);
      k.screw(1.13,0,0,2.49,2,s,pivot);
      k.moving.push(t=>{pivot.rotation.z=-Math.PI*.5*ease((Math.sin(t*.43)-.12)/.58)});
    }
  }
  k.oval(fixed,'navy',axis,0,[[.02,.16],[.73,2.24],[1.17,2.68]]);
  k.oval(fixed,'gold',axis,0,[[.14,1.02],[.47,1.8]]);
}

function framework(k){
  const {inside:p,rod,line,box,loft}=k;
  // Twelve separate flexible cells inside the rigid frame. Leave a service
  // gallery along the lower edge and a larger opening above the trapeze.
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    const section=(x,f)=>{
      const r=akronRadius(x),top=axis+r-1.6;
      const clearance=i>=6&&i<=9?12.42:i===5||i===4?10.95:8.32;
      const bottom=Math.max(axis-r+5.25,clearance);
      const mid=(top+bottom)/2;
      return Array.from({length:33},(_,j)=>{
        const t=Math.PI*j/16;
        return [x,mid+(top-bottom)*f*Math.cos(t)/2,.85+f*(r-2)*.74*Math.sin(t)];
      });
    };
    const rows=[[a+.44,.18],[a+.79,.82],[a+1.93,.986],[(a+b)/2,1],[b-1.93,.986],[b-.79,.82],[b-.44,.18]];
    loft(p,(j,n)=>j===1||j===6?'navy':n>22&&n<28?(i%2?'sea':'navy'):'sea',rows.map(r=>section(...r)));
    for(let j=1;j<=3;j++){
      const x=a+(b-a)*j/4,r=section(x,.998);
      line(p,'silver',r.slice(16),.062,4);
    }
  }
  const yAt=(x,s)=>axis+s*(akronRadius(x)-.54);
  for(const x of rings){
    const y0=yAt(x,-1),y1=yAt(x,1),n=Math.ceil((y1-y0)/2.2);
    for(const dx of [-.32,.32])rod(p,'gold',[x+dx,y0,-.14],[x+dx,y1,-.14],.092);
    line(p,'wood',Array.from({length:n+1},(_,i)=>[x+(i%2?.32:-.32),y0+(y1-y0)*i/n,-.13]),.075);
  }
  for(const s of sides){
    const xs=shellXs.filter(x=>x>=5&&x<235);
    const runs=s<0?[xs.filter(x=>x<=74),xs.filter(x=>x>=86)]:[xs];
    for(const run of runs)for(const h of [.3,1.46])line(p,'gold',run.map(x=>[x,yAt(x,s)-s*h,-.09]),.114);
  }
  // Walkway, inspection hatches and engine bays.
  line(p,'wood',[[7,18,0],[18,12,0],[36,8.16,0],[74,8.16,0]],.22);
  line(p,'wood',[[86,8.16,0],[160,8.16,0],[192,12,0],[222,17.6,0],[232,21,0]],.22);
  for(const x of engines){
    const floor=8.16;
    box(p,'ink',x,floor+1.68,.64,9.2,3.68,1.31);
    box(p,'gold',x,floor+.12,-.16,9.3,.24,.63);
    for(let i=-2;i<=2;i++){
      const u=x+i*1.21;
      box(p,'red',u,floor+1.53,-.42,1.05,1.5,.6);
      for(let j=0;j<4;j++)box(p,'rust',u,floor+1.6+j*.139,-.78,.93,.062,.1);
      box(p,'ink',u,floor+1.14,-.771,.76,.88,.15);
      const piston=k.joint('Piston',u,floor+1.21,-.91,p);
      box(piston,'silver',0,0,0,.62,.25,.13);
      rod(piston,'gold',[0,-.08,0],[0,-.82,0],.07);
      k.moving.push(t=>{piston.position.y=floor+1.18+.26*Math.cos(t*6.4+i*2.51)});
      box(p,'silver',u,floor+2.21,-.51,1.12,.26,.81);
      rod(p,'gold',[u,floor+2.28,-.45],[u,floor+2.91,-.45],.145);
    }
    rod(p,'navy',[x-3.42,floor+.46,-1.03],[x+3.16,floor+.46,-1.03],.26);
    for(let i=-2;i<=2;i++)rod(p,'gold',[x+i*1.21,floor+.46,-1.04],[x+i*1.21,floor+.46,-1.33],.15,12);
    line(p,'wood',[[x+2.87,floor+2.93,0],[x+3.6,floor+2.93,0],[x+4,floor+2.53,0],[x+4,floor+.43,0],[x+3,floor+.43,0]],.12);
    rod(p,'silver',[x-3.3,floor+2.91,-.45],[x+3.3,floor+2.91,-.45],.174);
    const drive=k.joint('Drive wheel',x-3.58,floor+1.4,-1.1,p);
    rod(drive,'sea',[0,0,-.09],[0,0,.17],1.09,24);
    for(let j=0;j<3;j++){
      const u=Math.cos(j*Math.PI/3)*.95,v=Math.sin(j*Math.PI/3)*.95;
      rod(drive,'gold',[-u,-v,-.15],[u,v,-.15],.067);
    }
    rod(drive,'gold',[0,0,-.21],[0,0,-.12],.21,12);
    k.moving.push(t=>{drive.rotation.z=-t*3.2});
  }
  box(p,'wood',44.3,2.24,.39,10.43,.19,1.06);
  for(const x of [40.3,43.24,46.19]){
    k.panel(x,3.22,.63,1.15);k.chair(x+1.08,2.31,.27);k.pilot(x+1.07,2.34,.23);
  }
  for(const x of [48.32,49.19])rod(p,'gold',[x,2.36,0],[x,8.27,0],.067);
  for(let i=0;i<14;i++)box(p,'wood',48.75,2.51+.403*i,0,.95,.092,.13);
  for(let i=0;i<4;i++){
    const x=55.33+3.16*i;
    box(p,'navy',x,9.58,.59,3.1,2.48,1);
    for(const y of [8.78,9.95]){
      box(p,'wood',x,y,.04,2.59,.18,.81);
      box(p,'linen',x+.6,y+.23,.04,.86,.27,.68);
      box(p,'red',x-.49,y+.2,.04,1.21,.17,.72);
    }
  }
}

// Exhibition sequence. The biplane stays attached to its crossbar throughout.
function hangar(k){
  const {fixed,skin,inside:p,joint,rod,line,loft,box,oval,wing}=k;
  const doors=[];
  for(const s of sides){
    const hinge=circle(80,16*Math.PI/18,s);
    const door=joint('Hangar shutter',...hinge,s<0?skin:fixed);
    const edge=x=>[16,17,18].map(j=>circle(x,j*Math.PI/18,s).map((v,i)=>v-hinge[i]));
    loft(door,'navy',[edge(74),edge(86)],false);
    line(door,'gold',[edge(74)[2],edge(86)[2]],.069);
    for(let x=74;x<=86;x+=2)line(door,'sea',edge(x),.086);
    line(door,'sea',[edge(74)[1],edge(86)[1]],.08);
    doors.push(door);
  }
  box(p,'ink',80.5,10.22,2.1,22.64,.27,5.6);
  for(const x of [70.1,72.86,87.11,90.13]){
    box(p,'navy',x,7.15,.84,.38,5.98,2.12);
    for(let i=0;i<5;i++)box(p,'gold',x,5+i,-.26,.41,.19,.16);
  }
  for(let i=0;i<11;i++){
    box(p,'light',70.87+i*1.94,9.98,.27,.87,.17,.42);
    rod(p,'navy',[70.2+i*1.94,9.79,.16],[71.96+i*1.94,9.34,.16],.058);
  }
  const carriage=joint('Trapeze carriage',80,8.48,0);
  const links=[];
  for(const s of sides){
    for(const d of sides){
      const bar=joint('Trapeze leg',80+2.94*d,9.77,s*1.31);
      rod(bar,'red',[0,0,0],[0,-1,0],.086);
      rod(p,'gold',[80+2.94*d,9.77,s*1.31-.16],[80+2.94*d,9.77,s*1.31+.16],.21,12);
      links.push([bar,-2*d]);
    }
    rod(carriage,'gold',[-.95,0,1.31*s],[.95,0,1.31*s],.078);
    rod(carriage,'navy',[0,0,s*1.31],[0,0,0],.085);
  }
  const plane=joint('Suspended biplane',-.23,-1.84,0,carriage);
  oval(plane,'sea',0,0,[[-2.8,.4],[-2.57,.61],[-1.95,.59],[-.67,.51],[.9,.38],[2.25,.25],[3.1,.084]]);
  oval(plane,'red',0,0,[[-2.97,.41],[-2.81,.65],[-2.43,.65]]);
  rod(plane,'ink',[-3.14,-1.08,0],[-3.14,1.08,0],.064);
  rod(plane,'gold',[-3.25,0,0],[-2.84,0,0],.129);
  k.pilot(-.16,.11,0,.61,plane);
  for(const s of sides){
    for(const y of [-.36,1.11])wing(plane,y>0?'gold':'silver',s,[[0,-1.83,.04,y,.139],[3.49,-1.54,.06,y,.12],[3.88,-1.21,-.37,y,.068]]);
    wing(plane,'red',s,[[0,1.94,3.08,.14,.12],[1.22,2.54,3.01,.14,.06]]);
    for(const z of [.62,2.82])line(plane,'ink',[[-1.38,1.1,s*z],[-.77,-.36,s*z],[-.14,1.1,s*z]],.046);
    rod(plane,'navy',[-1,-.38,0],[-1.26,-1.06,s*.74],.062);
    rod(plane,'ink',[-1.26,-1.06,s*.67],[-1.26,-1.06,s*.81],.27,15);
  }
  wing(plane,'red',1,[[0,1.81,3.12,0,.11],[1.16,2.59,3.08,0,.08]],'gold',true);
  line(plane,'ink',[[-.3,1.14,0],[.12,1.92,0],[.39,1.92,0],[.43,1.81,0]],.056);
  let progress=0,last=0;
  const action={label:'Опустить самолёт',reverse:'Поднять самолёт',open:false};
  k.moving.push(t=>{
    progress=clamp(progress+(action.open?1:-1)*Math.min(.1,t-last)/4.2);
    last=t;
    doors.forEach((v,i)=>v.rotation.x=sides[i]*-1.42*ease(progress/.26));
    carriage.position.y=8.48-11.25*ease((progress-.26)/.74);
    for(const [bar,dx] of links){
      const drop=bar.position.y-carriage.position.y;
      bar.scaling.y=Math.hypot(dx,drop);
      bar.rotation.z=Math.atan2(dx,drop);
    }
  });
  return action;
}

export function akron(scene){
  const kit=airframeKit(scene,'USS Akron');
  covering(kit);framework(kit);
  const action=hangar(kit);
  return {...kit.finish(),action};
}
