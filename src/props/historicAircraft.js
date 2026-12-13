import {airframeKit,sides} from './airframeKit.js';

// Stations [x, bottom, roof, half-width]. Both sides come off the same mould.
function cabin(k,stations,colour,glazing=false){
  const {skin,fixed,loft,line}=k;
  for(const s of sides){
    const p=s<0?skin:fixed;
    const rings=stations.map(([x,b,t,w])=>[[0,0],[.13,.77],[.23,.99],[.33,1],[.39,1],[.69,1],[.86,.94],[.98,.73],[1,0]]
      .map(([h,r])=>[x,b+h*(t-b),r*w*s]));
    loft(p,(i,j)=>j<3?'navy':j===4?'red':glazing&&j===6?'glass':colour,rings,false);
    for(const j of [3,5])line(p,'gold',rings.map(q=>q[j]),.022);
    if(glazing)for(const r of rings.slice(1,-1))line(p,'linen',r.slice(4,8),.042);
  }
}
function wheel(k,x,y,z,r,p){
  for(const [c,f,h] of [['ink',1,.29],['silver',.62,.31],['navy',.44,.32],['gold',.17,.35]])
    k.rod(p,c,[x,y,z-r*h],[x,y,z+r*h],r*f,28);
}
function bulkhead(k,x,y,h,w){
  const {inside:p,box}=k;
  box(p,'wood',x,y+h/2,.67*w,.09,h,w*1.14);
  box(p,'gold',x,y+h/2,.085*w,.115,h,.048);
  for(let i=1;i<5;i++)box(p,'linen',x,y+i*h/5,.056*w,.12,.026,.031);
}
function saloon(k,divisions,y,w,round){
  const {inside:p,box,chair,rod}=k;
  const a=divisions[0],b=divisions.at(-1);
  box(p,'wood',(a+b)/2,y,w/2,b-a,.11,w);
  box(p,'sea',(a+b)/2,y+1.05,w-.07,b-a,2.06,.08);
  for(const x of divisions)bulkhead(k,x,y+.05,2.08,w);
  for(let i=1;i<divisions.length;i++){
    const left=divisions[i-1],len=divisions[i]-left,n=Math.max(1,Math.floor(len/1.17));
    for(let j=0;j<n;j++){
      const x=left+(j+.5)*len/n,z=w-.15;
      chair(x+.134,y+.06,.57,.97,i%3===1?'red':'gold');
      box(p,'wood',x-.321,y+.58,.56,.27,.052,.57);
      rod(p,'gold',[x-.32,y,.51],[x-.32,y+.58,.51],.038);
      box(p,'light',x,y+1.9,.78,.42,.055,.23);
      if(round){
        rod(p,'gold',[x,3.31,z+.039],[x,3.31,z],.234,18);
        rod(p,'glass',[x,3.31,z+.005],[x,3.31,z-.018],.19,18);
        rod(p,'sky',[x-.07,3.39,z-.024],[x+.058,3.45,z-.024],.021);
      }else{
        box(p,'linen',x,3.77,z,.74,.58,.04);
        box(p,'glass',x,3.77,z-.03,.64,.49,.036);
        box(p,'sky',x-.15,3.77,z-.06,.022,.49,.023);
      }
    }
  }
}
export function flyingBoat(scene,flight=false){
  // NACA TM 546, figs 9–11. Stations include the two breaks in the keel.
  const k=airframeKit(scene,'Do X',flight);
  const {fixed:f,skin,inside:p,rod,box,wing,oval,line,screw,panel,chair,pilot,moving,joint}=k;
  const hull=[[0,3.54,3.9,.025],[.65,2.14,4.14,.47],[1.65,.98,4.18,.92],[3.5,.4,4.25,1.39],
    [6.8,.12,4.52,1.72],[9,.04,4.74,1.75],[13,0,4.94,1.75],[17,.06,4.85,1.74],[19.9,.1,4.78,1.65],
    [20,.26,4.78,1.65],[24.8,.33,4.72,1.46],[25.5,1.05,4.71,1.42],[32,2.25,4.67,.88],[39.8,3.75,4.53,.1],[40.05,4.04,4.31,.012]];
  cabin(k,hull,'linen');
  // Registered D-1929. Vector strokes follow the curved wing surface.
  const strokes={
    D:[[0,0],[0,1],[.61,1],[.88,.8],[.88,.2],[.61,0],[0,0]],
    '-':[[0,.5],[.82,.5]],1:[[.15,.82],[.52,1],[.52,0]],
    9:[[.83,0],[.83,1],[0,1],[0,.54],[.83,.54]],
    2:[[0,1],[.83,1],[.83,.56],[0,.44],[0,0],[.83,0]]
  };
  function wingPoint(v,z){
    const t=Math.acos(1-2*v);
    return [10.75+9.56*v,5.55+1.64*(.48*Math.sin(t)*(1+.39*Math.cos(t))+.12*Math.sin(t)**2)+.018,z];
  }
  for(const s of sides){
    const part=s<0?skin:f;
    for(let i=0;i<6;i++){
      const path=strokes['D-1929'[i]],offset=(s>0?12:-19.34)+i*1.21;
      for(let j=1;j<path.length;j++){
        const [u,v]=path[j-1],[a,b]=path[j];
        const pts=Array.from({length:6},(_,q)=>wingPoint(.56-.217*(v+(b-v)*q/5),offset+u+(a-u)*q/5));
        line(part,'navy',pts,.079);
      }
    }
    for(const z of [2.4,6.9,10.64,19.37]){
      line(part,'sea',Array.from({length:19},(_,i)=>wingPoint((i+1)/20,s*z)),.018,5);
    }
    for(let j=1;j<12;j++){
      const x=26+j*.95,w=1.42-.092*(x-25.5);
      rod(part,'sea',[x,4.24,w*s*.92],[x,4.34,w*s*.86],.043);
    }
  }
  cabin(k,[[6.73,4.43,4.5,.09],[7.12,4.39,5.75,.95],[7.9,4.4,5.97,1.25],[8.65,4.39,6.01,1.31],
    [9.5,4.57,6,1.33],[10.37,4.64,5.91,1.26],[11.3,4.8,5.5,.99],[12,4.93,5,.2]],'linen',true);
  for(const s of sides){
    const part=s<0?skin:f;
    for(const x of [3.7,4.43,5.16,5.9,6.63,7.36,8.1,8.84,9.58,10.32,11.06,11.8,12.54,13.28,14.02,14.76,15.5,16.24,16.98,17.72,18.46,19.2,19.94,20.68,21.42,22.16,22.9,23.64,24.38]){
      const i=hull.findIndex(q=>q[0]>x),a=hull[i-1],b=hull[i],w=a[3]+(b[3]-a[3])*(x-a[0])/(b[0]-a[0]);
      const y=x<6?3.02:3.19;
      rod(part,'gold',[x,y,s*(w-.12)],[x,y,s*(w+.025)],.217,16);
      rod(part,'glass',[x,y,s*(w+.022)],[x,y,s*(w+.055)],.17,16);
    }
    wing(part,'sea',s,[[1,9.85,20.5,1.44,.72],[4.8,10.83,19.34,1.49,.62],[5.01,11,19.2,1.52,.46]]);
    for(const x of [11.4,18.36])rod(part,'navy',[x,1.69,s*4.74],[x,5.6,s*9.82],.107);
    wing(part,'silver',s,[[0,10.75,20.31,5.55,1.64],[10.7,10.75,20.31,5.55,1.64],[19.4,10.75,20.31,5.55,1.48],
      [21.4,11.04,20.02,5.55,1.2],[22.75,11.85,19.34,5.55,.97],[23.69,13.18,18.02,5.55,.65],[24,14.87,16.44,5.55,.33]]);
    wing(part,'silver',s,[[0,36.03,39.6,4.63,.37],[5.86,36.03,39.6,4.63,.33],[6.91,36.39,39.11,4.63,.24],[7.41,37.64,38.04,4.63,.11]]);
    rod(part,'navy',[35.39,4.5,.24*s],[37.51,4.6,s*5.61],.043);
    for(const z of [1.84,5.48,9.12]){
      const h=7.92;
      oval(f,'sea',h,z*s,[[10.82,.44],[11.06,.59],[12.15,.62],[13.46,.61],[13.83,.44]]);
      for(const dir of sides){
        const x=dir<0?10.72:13.93;
        rod(f,'red',[x,h,z*s],[x-dir*.31,h,z*s],.61,24);
        rod(f,'ink',[x-.055*dir,h,z*s],[x+.09*dir,h,z*s],.525,20);
        for(let i=0;i<9;i++){
          const a=i*Math.PI*2/9;
          rod(f,'silver',[x+.1*dir,h,z*s],[x+.1*dir,h+.45*Math.sin(a),z*s+.45*Math.cos(a)],.074);
        }
        screw(x+dir*.25,h,z*s,1.65,4,-dir);
        rod(part,'navy',[x-dir*.49,h-.33,s*z],[x-dir*.28,5.54,s*(z+.61*dir)],.12);
      }
    }
  }
  box(f,'navy',12.46,7.51,0,1.48,.15,22.65);
  wing(f,'red',1,[[4.4,35.33,40.05,0,.42],[6.45,36.28,40.05,0,.35],[8.32,37.11,39.96,0,.27],[9.12,37.86,39.71,0,.16],[9.25,38.55,39.1,0,.1]],'gold',true);
  for(const s of sides)rod(f,'navy',[37.7,7.06,0],[37.65,4.63,5.2*s],.063);
  if(!flight){
    saloon(k,[3.55,5.4,7.65,10.5,12.6,14.2,16.55,18.4,20.63,22.1,24.65],1.95,1.25,true);
    for(const x of [1.71,2.44,3.17]){
      const y=x<2?1.19:.76;
      rod(p,'wood',[x,y,.04],[x,3.93,.04],.047);
      rod(p,'navy',[x-.69,y+.89,.04],[x,3.93,.04],.036);
    }
    for(let i=0;i<8;i++)box(p,'gold',5.52+i*.18,2.17+i*.27,.16,.24,.055,.32);
    for(let i=0;i<5;i++){
      const x=6.1+i*3.13;
      oval(p,'sea',1.04,.71,[[x,.48],[x+.16,.69],[x+2.67,.69],[x+2.83,.48]]);
      for(const a of [.57,2.19])rod(p,'gold',[x+a,1.04,.71],[x+a+.08,1.04,.71],.709,20);
    }
    for(let i=0;i<12;i++){
      const x=25.65+i*1.11,y=1.27+.231*i;
      line(p,'wood',[[x,y,.04],[x+1.09,4.43,.04],[x+1.09,y+.19,.04]],.055);
    }
    box(p,'wood',9.39,4.24,.53,5.1,.11,1.1);panel(7.42,5,.6,.87);
    chair(8.42,4.28,.39);pilot(8.4,4.31,.39);panel(10,5.16,.22,.96);
    const crew=joint('Cabin attendant',0,2,.015,p);pilot(0,0,0,1,crew);
    const legs=sides.map(s=>{
      const leg=joint('Stride',0,.46,s*.092,crew);
      box(leg,'navy',0,-.23,0,.14,.46,.13);
      box(leg,'ink',-.05,-.42,0,.27,.11,.14);
      return leg;
    });
    moving.push(t=>{crew.position.x=14.85+1.1*Math.sin(t*.72);crew.rotation.y=Math.cos(t*.72)>0?Math.PI:0;
      legs.forEach((leg,i)=>leg.rotation.z=sides[i]*.32*Math.sin(t*6)*Math.cos(t*.72));});
  }
  return k.finish();
}

// Early G 38 as drawn in AC 116, not the later taller passenger conversion.
export function junkers(scene){
  const k=airframeKit(scene,'G 38'),{fixed:f,skin,inside:p,wing,screw,rod,box,oval,line,chair,pilot,panel,joint,moving}=k;
  cabin(k,[[0,2.25,3.54,.008],[.34,2,3.78,.81],[1.6,1.88,4.14,1.02],[2.5,1.86,4.28,1.07],
    [3.15,1.84,4.81,1.09],[4.09,1.79,4.98,1.09],[6.4,1.67,4.92,1.09],[9.8,1.74,4.8,1.04],
    [14.2,2.05,4.56,.91],[18.9,2.61,4.35,.61],[22.75,2.91,4.14,.18],[23,3.13,3.88,.03]],'silver');
  for(const s of sides){
    const part=s<0?skin:f;
    for(const [x,y,z,w] of [[.5,3.16,.83,.72],[1.39,3.16,1.03,.79],[2.91,4.24,1.07,.44],[3.58,4.33,1.08,.64],[4.3,4.33,1.08,.65],[10.45,3.75,1.01,.57],[11.3,3.75,1,.57],[12.52,3.75,.97,.56],[13.34,3.75,.94,.56]]){
      box(part,'linen',x,y,s*z,w+.09,.61,.09);
      box(part,'glass',x,y,s*(z+.05),w,.49,.06);
    }
    const plan=[[.93,2.22,12.88,3.8,2.91],[3.26,2.43,11.86,3.76,2.74],[7.74,3.67,11.75,3.84,2.04],
      [10.5,4.61,11.69,4.05,1.56],[17,6.8,11.46,5.32,.91],[21.21,8.29,11.26,5.72,.48],
      [22.12,8.99,10.94,5.78,.34],[22.5,9.58,10.18,5.82,.21]];
    wing(part,'silver',s,plan,'red');
    // Pressed corrugations on the outer skins.
    for(let i=1;i<40;i++){
      const t=i*Math.PI/40,u=(1-Math.cos(t))/2;
      line(part,'silver',plan.slice(0,-1).map(([z,a,b,y,h])=>[a+(b-a)*u,y+h*(.48*Math.sin(t)*(1+.39*Math.cos(t))+.12*Math.sin(t)**2)+.003,s*z]),.015,4);
    }
    for(const z of [3.22,7.82]){
      const inner=z<5,x=inner?1.32:2.08,y=inner?4.06:4.15;
      oval(part,'navy',y,s*z,[[x,.12],[x+.54,.31],[x+1.23,.54],[x+2.55,.58],[x+3.46,.21]]);
      box(part,'navy',x+2.08,y-.04,s*z,1.3,1.28,1.08);
      for(let j=-4;j<=4;j++)box(part,'gold',x+1.411,y-.04+j*.122,s*z,.049,.039,.93);
      screw(x,y,s*z,2.05,inner?4:2,s,part);
    }
    for(const x of [4.67,6.47])wheel(k,x,.69,s*3.93,.69,part);
    oval(part,'red',1.14,s*3.93,[[3.64,.15],[3.91,.54],[4.8,.78],[6.49,.72],[7.42,.49],[8.1,.14]]);
    for(const x of [4.52,6.08]){
      rod(part,'navy',[x,1.37,s*3.93],[x-.2,3.51,s*3.62],.154);
      rod(part,'ink',[x,1.29,s*3.93],[x+.67,2.38,s*.92],.084);
    }
    for(const y of [3.97,5.99])wing(part,'linen',s,[[0,20.78,23,y,.21],[4.16,20.85,23,y,.2],[4.45,21.03,22.86,y,.16]]);
    for(const z of [1.01,4.07])wing(part,'red',1,[[3.88,20.81,22.25,z*s,.19],[5.95,20.79,22.3,z*s,.2],[6.12,21,21.43,z*s,.1]],'gold',true);
  }
  box(f,'navy',22.26,4.98,0,1.22,2.03,.14);
  rod(f,'ink',[21.39,3.36,0],[22.43,2.94,0],.115);
  wheel(k,22.43,2.89,0,.49,f);
  saloon(k,[6.12,9.64,12.24,14.2],2.29,.89,false);
  for(const x of [2.26,4.82])bulkhead(k,x,2.3,2.05,1);
  box(p,'wood',3.09,2.26,.52,5.77,.12,1);
  for(let i=0;i<5;i++)box(p,'gold',1.32+.25*i,2.39+.22*i,.31,.29,.094,.58);
  box(p,'wood',3.58,3.38,.49,2.44,.09,.96);
  chair(3.79,3.45,.42);pilot(3.75,3.45,.42);panel(2.87,4.07,.52,.71);
  panel(5.43,3.35,.68,.97);panel(1.05,2.94,.43,.81);
  for(let i=0;i<8;i++){
    const x=14.32+i;
    line(p,'navy',[[x,2.38+i*.1,.04],[x+1,4.15,.04],[x+1,2.49+i*.1,.04]],.047);
  }
  const walkway=joint('Wing passage',0,0,0,p);
  for(const [x,y,h] of [[5.24,3.1,3.46],[6.71,3.1,3.46],[8,4.85,4.49],[10.22,3.77,3.77],[6.4,2.98,2.98]]){
    rod(walkway,'gold',[x,y,0],[x,h,-8.82],.047);
  }
  for(const side of sides)rod(walkway,'navy',[6.66,3.67+side*.43,0],[6.66,4.04+side*.43,-8.82],.032);
  for(let j=1;j<=9;j++){
    const z=-j*.98;
    line(walkway,'wood',[[4.14+j*.13,3.11,z],[4.14+j*.13,4.96-.043*j,z],[8,4.85-.04*j,z],[10.22,3.77,z],[6.4,2.98,z],[4.14+j*.13,3.11,z]],.038);
    const level=2.99+j*.047;
    box(walkway,'navy',5.91,level,z,1.51,.072,.969);
    rod(walkway,'wood',[6.66,level,z],[6.66,4.9-j*.04,z],.044);
    rod(walkway,'sea',[6.66,level+.13,z],[6.66,4.9-j*.04,z+.98],.03);
    for(let step=-2;step<=2;step++)box(walkway,'silver',5.91,level+.042,z+step*.19,1.27,.018,.028);
    rod(walkway,'navy',[8,4.85-.04*j,z],[8,3.33,z],.038);
    rod(walkway,'wood',[8,3.33,z],[10.22,3.77,z+.98],.031);
  }
  const lamp=joint('Inspection lamp',5.95,3.81,0,walkway);
  for(const h of [-.19,.19])rod(lamp,'red',[0,h-.024,0],[0,h+.024,0],.15);
  rod(lamp,'ink',[0,.2,0],[0,.68,0],.029);
  rod(walkway,'sea',[5.95,4.49,0],[5.95,4.85,-8.82],.033);
  rod(lamp,'light',[0,-.17,0],[0,.17,0],.125);
  moving.push(t=>{lamp.position.z=-4.36+3.82*Math.cos(t*.7);lamp.position.y=3.78-lamp.position.z*.04});
  return {...k.finish(),walkway};
}

export function stipa(scene){
  const k=airframeKit(scene,'Stipa'),{skin,fixed:f,inside:p,box,loft,rod,line,oval,wing,screw,panel,pilot,chair,joint,moving}=k;
  // Venturi: two concentric skins and exposed annular bulkheads, fig. 7.
  const stations=[[.13,1.01,.932],[.31,1.041,.918],[.65,1.112,.858],[1.23,1.18,.804],[1.88,1.2,.793],[2.46,1.197,.816],
    [2.99,1.17,.836],[3.55,1.139,.865],[4.23,1.107,.911],[4.88,1.061,.958],[5.24,1.037,.988]];
  for(const s of sides){
    const part=s<0?skin:f;
    const ring=(x,r)=>Array.from({length:25},(_,i)=>[x,1.6+r*Math.cos(i*Math.PI/24),s*r*Math.sin(i*Math.PI/24)]);
    loft(part,(i,j)=>i===1?'red':i===2||i===9?'gold':j>=14&&j<=15?'red':j>15?'sea':'linen',stations.map(([x,r])=>ring(x,r)),false);
    loft(part,'navy',stations.map(([x,,r])=>ring(x,r)),false);
    for(const [x,r,a] of [stations[0],stations.at(-1)])loft(part,'gold',[ring(x,r),ring(x,a)],false);
    for(const [x,r,a] of stations){
      if(s>0)loft(p,'wood',[ring(x,r),ring(x,a)],false);
      for(const sign of sides)box(p,'gold',x,1.6+sign*(r+a)/2,0,.027,r-a,.044);
    }
    wing(part,'gold',s,[[.93,.99,3.05,1.61,.212],[3.23,1.067,3.03,1.65,.192],[4.8,1.12,2.94,1.66,.183],[5.72,1.21,2.84,1.68,.161],
      [6.36,1.34,2.68,1.68,.144],[6.94,1.44,2.43,1.68,.106],[7.15,1.67,2.04,1.69,.06]]);
    for(const z of [3.42,5.64])rod(part,'ink',[1.21,1.7,z*s],[1.5,2.79,0],.012);
    rod(part,'ink',[1.29,1.55,3.09*s],[1.23,.43,.95*s],.015);
    rod(part,'navy',[1.24,.28,.99*s],[.77,1.11,.98*s],.04);
    rod(part,'navy',[1.24,.28,.99*s],[2.26,.71,.83*s],.04);
    rod(part,'ink',[1.24,.28,.99*s],[1.24,.42,0],.025);
    wheel(k,1.23,.257,.99*s,.257,part);
    wing(part,'gold',s,[[.04,4.34,6.03,1.6,.11],[1.12,4.36,5.96,1.6,.117],[2.03,5.18,5.86,1.6,.094],[2.38,5.32,5.6,1.6,.06]]);
    for(const [x,r,a] of stations.slice(1,-1)){
      const u=1.6+s*r,v=1.6+s*a;
      rod(p,'red',[x,u,0],[x,v,0],.017);
      rod(p,'wood',[x,v,0],[x+.29,u,0],.012);
    }
  }
  for(const i of [1,2])for(const s of sides)line(p,'gold',stations.map(q=>[q[0],1.6+s*q[i],0]),.022);
  wing(f,'red',1,[[.64,5.02,5.43,0,.092],[.82,5.01,5.82,0,.111],[1.54,5.13,6.04,0,.139],
    [2.53,4.73,5.98,0,.132],[3.12,5.084,5.804,0,.103],[3.41,5.22,5.61,0,.073],[3.46,5.31,5.45,0,.04]],'gold',true);
  rod(f,'ink',[5.06,.62,0],[5.34,.4,0],.033);
  oval(f,'sea',1.6,0,[[.18,.19],[.32,.293],[.84,.308],[1.39,.214],[2.34,.035]]);
  for(let j=0;j<6;j++){
    box(f,'ink',.35+j*.115,1.26,0,.083,.32,.328);
    box(f,'gold',.35+j*.115,1.23,0,.101,.034,.35);
  }
  for(const z of sides)rod(f,'silver',[.97,1.56,0],[1.2,.98,z*.53],.047);
  screw(.082,1.6,0,.9,2);
  // Coaming and fairings either side of the open tandem cockpit.
  oval(f,'linen',2.716,0,[[.23,.017],[.59,.189],[1.08,.349],[1.19,.338]]);
  oval(f,'linen',2.758,0,[[2.45,.335],[2.67,.31],[3.58,.116],[4.54,.008]]);
  for(const s of sides){
    line(f,'wood',[[1.04,3.03,s*.181],[1.25,2.91,s*.229],[2.38,2.91,s*.229],[2.61,3.01,s*.17]],.028);
    box(f,'sea',1.814,2.79,s*.201,1.47,.208,.066);
  }
  for(const x of [1.54,2.26]){
    box(f,'wood',x,2.684,0,.711,.142,.5);
    chair(x,2.664,0,.52,'red',f);pilot(x,2.674,0,.526,f);
    panel(x-.278,2.925,.02,.28,f);
    rod(f,'sky',[x-.32,3.022,0],[x-.25,3.161,0],.054);
  }
  for(let j=0;j<15;j++){
    const a=2*Math.PI*j/5,h=.57+.085*Math.sin(13*j);
    const stream=joint('Air parcel',0,1.6+h*Math.cos(a),h*Math.sin(a),p);
    rod(stream,'sky',[-.19,0,0],[.19,0,0],.019);
    rod(stream,'light',[.17,0,0],[.2,0,0],.03);
    moving.push(t=>{stream.position.x=(j*2.39+t*2.13)%6.25-.31});
  }
  return k.finish();
}
