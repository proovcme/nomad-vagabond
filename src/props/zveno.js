import {airframeKit,sides} from './airframeKit.js';

// 1935 exhibition group. Metres from the TB-3 nose, with its datum horizontal.
// Each small airframe has a local origin at the centre of its engine.
function insignia(k,p,x,y,z,r,vertical=false){
  const pt=(i,f)=>[x-f*Math.cos(i*Math.PI/5),y+(vertical?f*Math.sin(i*Math.PI/5):0),z+(vertical?0:f*Math.sin(i*Math.PI/5))];
  for(let i=0;i<10;i+=2)
    k.quad(p,'red',[x,y,z],pt(i-1,.41*r),pt(i,r),pt(i+1,.41*r));
}

function fuselage(k){
  const {fixed,skin,inside,loft,rod,box,line}=k;
  // x, belly, dorsal edge, half beam
  const frames=[[0,4.52,5.08,.32],[.55,4.17,5.45,.54],[1.68,4.06,5.63,.8],[3.25,4,5.88,1.01],
    [4.27,3.98,6.12,1.04],[9.63,3.96,6.04,1.04],[12.72,4.07,5.91,1],
    [15.32,4.17,5.85,.84],[19.85,4.37,5.78,.53],[23.87,4.57,5.61,.12]];
  for(const s of sides){
    const p=s<0?skin:fixed;
    const ring=([x,b,h,w])=>[[x,b,0],[x,b+.06,w*s*.88],[x,b+.27,w*s],[x,h-.32,w*s],[x,h-.06,w*s*.82],[x,h,0]];
    const paint=(i,j)=>j<3?'sky':j===5?'sage':i===1?'rust':'pine';
    loft(p,paint,frames.map(ring));
    for(const f of frames.slice(1,-1))line(p,'sage',ring(f),.019);
    for(let i=0;i<7;i++)line(p,'pine',frames.slice(2).map(([x,b,h,w])=>[x,b+.26+(h-b-.59)*i/6,w*s]),.017);
    for(const x of [.67,1.18,1.69,2.2]){
      const z=s*(.47+x*.21);
      box(p,'linen',x,4.82,z,.44,.49,.055);
      box(p,'glass',x,4.82,z+s*.038,.38,.42,.07);
      box(p,'sky',x,4.95,z+s*.08,.32,.052,.04);
    }
    for(const x of [5.51,6.14,10.43,11.07,13.43,14.2]){
      const z=s*(x<=10?1.05:1.04-(x-10)*.042);
      rod(p,'gold',[x,5.49,z],[x,5.49,z+s*.04],.194,16);
      rod(p,'glass',[x,5.49,z+s*.04],[x,5.49,z+s*.068],.16,16);
    }
    line(p,'ink',[[3.14,5.73,s*.85],[3.45,6.4,s*.83],[4.02,6.4,s*.8]],.044);
    k.chair(4.05,5.4,s*.47,.88,'wood',p);k.pilot(4.02,5.41,s*.47,.94,p);
    box(p,'glass',3.31,6.12,s*.41,.08,.51,.81);
    line(p,'navy',[[3.47,6.42,s*.83],[3.47,6.42,0]],.04);
    insignia(k,p,16.26,5,s*.839,.67,true);
    line(p,'red',[[18.28,4.46,s*.66],[18.28,5.63,s*.66]],.105);
  }
  // Section: forward chart desk, cockpit, radio station, spar passage and aft frames.
  line(inside,'wood',[[.68,4.23,0],[11.3,4.23,0],[19.96,4.57,0],[23.49,4.78,0]],.064);
  box(inside,'navy',8.41,5.03,.732,8.67,1.79,.075);
  for(const x of [4.57,5.86,7.23]){
    box(inside,'wood',x,5.86,.35,.74,.08,.28);
    box(inside,'light',x,5.79,.35,.55,.067,.25);
  }
  for(const x of [4.56,7.37])box(inside,'sage',x,5.04,.55,.089,1.61,.12);
  for(const x of [5.66,6.12])box(inside,'rust',x,4.49,.18,.38,.43,.45);
  line(inside,'ink',[[5.44,5.46,.33],[5.16,5.33,.32],[5.16,4.78,.32],[5.6,4.43,.31]],.034);
  for(let i=0;i<13;i++){
    const x=6.9+i*1.25,b=4.26+Math.max(0,x-11.3)*.039,h=5.96-i*.028;
    line(inside,'gold',[[x,b,0],[x,h,0],[x+1.25,b+.046,0]],.034);
    rod(inside,'sage',[x,h,0],[x+1.25,h-.028,0],.047);
  }
  for(const x of [1.32,5.97]){
    box(inside,'wood',x,4.89,.37,.87,.09,.88);
    box(inside,'linen',x,4.957,.27,.68,.022,.49);
    for(const d of sides)box(inside,'navy',x+d*.31,4.57,.14,.08,.64,.08);
    k.chair(x+.82,4.25,.25,.78);k.pilot(x+.8,4.28,.25,.82);
  }
  k.panel(5.82,5.32,.42,.81);
  k.panel(3.57,5.32,.26,.88);
  box(inside,'wood',4.04,5.38,.29,1.73,.1,1.3);
  for(const x of [8.52,9.73,10.94]){
    box(inside,'navy',x,4.64,.42,1.1,.71,.64);
    for(const d of sides)box(inside,'silver',x+d*.31,4.64,.088,.083,.71,.039);
    box(inside,'gold',x,4.78,.051,.23,.09,.05);
  }
}

export function carrier(k){
  const {skin,fixed,wing,oval,screw,rod,box,line}=k;
  fuselage(k);
  for(const s of sides){
    const p=s<0?skin:fixed;
    const sections=[[.8,4.32,12.76,4.75,1.74],[3.55,4.46,12.35,4.78,1.56],
      [7.82,4.9,11.48,4.92,1.28],[15,5.62,10.05,5.23,.7],
      [19.25,6.12,9.14,5.48,.33],[19.75,6.4,8.84,5.52,.23]];
    wing(p,'pine',s,sections,'sage');
    for(let j=1;j<12;j++){
      const t=j*Math.PI/12;
      line(p,'sage',sections.map(([z,a,b,y,h])=>[a+(b-a)*(.5-.5*Math.cos(t)),y+h*(.48*Math.sin(t)*(1+.39*Math.cos(t))+.12*Math.sin(t)**2),s*z]),.016);
    }
    insignia(k,p,7.63,5.83,s*16.6,1.46);
    wing(p,'pine',s,[[.1,20.23,24,5.68,.37],[5.41,21.32,23.91,5.79,.25],[6.02,21.83,23.55,5.8,.18]],'red');
    line(p,'ink',[[22.97,7.34,0],[22.09,5.83,s*4.86],[20.76,4.55,s*.39]],.042);
    for(const [z,x,y] of [[3.54,3.17,4.81],[7.82,3.54,5.06]]){
      const zz=z*s;
      oval(p,'pine',y,zz,[[x,.48,.44],[x+.26,.74,.57],[x+1.41,.84,.59],[x+2.86,.68,.53],[x+4.4,.32,.32]]);
      oval(p,'red',y,zz,[[x-.08,.5,.46],[x+.16,.682,.55]]);
      screw(x-.23,y,zz,1.87,2,s,p);
      box(p,'navy',x+.81,y-.75,zz,1.11,.63,.94);
      for(let j=0;j<5;j++)box(p,'silver',x+.23,y-.53-j*.099,zz,.08,.036,.79);
      for(let j=0;j<6;j++)rod(p,'rust',[x+.45+j*.17,y+.23,zz+.49*s],[x+.57+j*.17,y+.18,zz+.69*s],.065);
    }
    const z=3.56*s;
    for(const x of [5.66,7.23]){
      for(const d of sides)rod(p,'navy',[x,.82,z+d*.19],[x,.82,z+d*.31],.81,28);
      rod(p,'ink',[x,.82,z-.226],[x,.82,z+.226],.82,28);
      rod(p,'silver',[x,.82,z-.33],[x,.82,z+.33],.456,24);
      rod(p,'red',[x,.82,z-.375],[x,.82,z+.375],.212,16);
      rod(p,'sage',[x,.82,z],[6.44,1.4,z],.119);
      rod(p,'pine',[x,.82,z],[6.71,4.24,z],.094);
    }
    line(p,'navy',[[6.53,4.75,s*.82],[6.44,1.41,z],[9.08,4.26,s*1.36]],.105);
    rod(p,'silver',[6.44,1.37,z],[6.44,4.61,z],.136);
    insignia(k,fixed,22.94,6.85,s*.155,.772,true);
  }
  wing(fixed,'pine',1,[[4.88,20.89,24.27,0,.33],[6.46,21.44,24.4,0,.26],[8.31,22.68,23.92,0,.21],[8.45,22.78,23.73,0,.16]],'red',true);
  line(fixed,'ink',[[21.35,4.46,0],[22.87,3.62,0],[23.43,3.65,0]],.102);
  rod(fixed,'pine',[22.79,3.66,0],[22.3,4.78,0],.092);
}

function companion(k,type,s,solo=false){
  const upper=type==='И-5',centre=type==='И-Z';
  const x=upper?5.36:centre?5.84:5.12,y=upper?7.53:centre?1.87:2.91,z=s*(upper?10.2:11.55);
  const p=k.joint(type,x,y,z);
  const {oval,wing,line,rod}=k;
  const length=upper?6.48:centre?7.61:5.92,r=centre?5.4:upper?4.8:4.5;
  const coat=upper?'linen':centre?'gold':'sea';
  oval(p,coat,0,0,[[.14,.55],[.89,.71],[1.84,.64],[2.46,.57],[3.32,.48],[length-.93,.24],[length,.083]]);
  oval(p,'red',0,0,[[-.03,.62],[.16,.735],[.65,.748],[.82,.704]]);
  oval(p,'navy',0,0,[[-.09,.55],[0,.58]]);
  k.screw(-.24,0,0,1.31,2,s||1,p);
  oval(p,'glass',.54,0,[[1.83,.012],[2.31,.27],[2.57,.14]]);
  const seat=solo?k.joint('Лётчик',0,0,0,p):p;
  k.pilot(2.84,-.09,0,.81,seat);
  wing(p,'red',1,[[0,length-1.42,length,0,.13],[.93,length-1.03,length-.03,0,.092],
    [1.32,length-.72,length-.27,0,.05]],'linen',true);
  for(const d of sides){
    wing(p,coat,d,[[.26,.69,2.77,-.32,.35],[r*.7,1.01,2.46,-.18,.21],[r,1.28,2.01,-.05,.11]]);
    wing(p,coat,d,[[0,length-1.69,length,.13,.16],[1.51,length-.97,length-.36,.18,.09]]);
    if(upper){
      wing(p,'linen',d,[[0,.32,1.99,1.35,.17],[r-.51,.36,1.92,1.35,.12],[r,.67,1.52,1.35,.058]]);
      for(const b of [.76,3.54])line(p,'navy',[[.73,1.35,d*b],[1.34,-.16,d*b],[1.72,1.35,d*b]],.044);
      rod(p,'ink',[.82,1.35,d*3.54],[1.18,-.21,d*.64],.021);
    }
    insignia(k,p,upper?1.17:1.75,upper?1.46:.02,d*(r-1.1),.581);
    if(upper||centre){
      line(p,'navy',[[.69,-.32,d*.36],[1.36,-1.34,d*.91],[2.33,-.32,d*.47]],.069);
      rod(p,'ink',[1.36,-1.34,d*.78],[1.36,-1.34,d*1.04],.34,16);
      rod(p,'red',[1.36,-1.34,d*.75],[1.36,-1.34,d*1.06],.196,16);
    }
  }
  // An exploded exhibition view. No flight physics or coupling sequence.
  return {p,s,seat,pose(f){
    p.position.set(x-f*(upper?6.5:centre?8.8:3.3),y+f*(upper?6.8:centre?-4.6:-4.24),z+s*f*(upper?7.34:6.25));
    p.rotation.x=s*f*(upper?-.42:.38);p.rotation.y=-s*.18*f;
  }};
}

export function zveno(scene){
  const k=airframeKit(scene,'Звено');
  carrier(k);
  const group=[companion(k,'И-Z',0)];
  for(const s of sides){
    group.push(companion(k,'И-5',s),companion(k,'И-16',s));
    const parent=s<0?k.skin:k.fixed;
    k.line(parent,'navy',[[9,5.29,s*10.2],[11.27,7.36,s*10.2],[11.39,5.15,s*10.2]],.063);
    for(const z of [9.29,11.11])k.box(parent,'sage',6.72,5.64,s*z,1.07,.43,.21);
    for(const z of [10.26,12.84])k.line(parent,'navy',[[6.22,4.87,s*z],[6.81,2.78,s*z],[7.99,4.8,s*z]],.059);
  }
  for(const s of sides)k.line(k.fixed,'navy',[[7,4.14,s*.93],[7.55,2.23,s*.46],[9.35,4.12,s*.92]],.085);
  let progress=0,last=0;
  const action={get spread(){return progress},label:'Развести группу',reverse:'Собрать звено',open:false,formation:true};
  action.reset=()=>{progress=0;action.open=false;for(const a of group)a.pose(0)};
  k.moving.push(t=>{
    progress=Math.max(0,Math.min(1,progress+(action.open?1:-1)*Math.min(.1,t-last)/2.65));
    last=t;
    if(!formation.detached)for(const a of group)a.pose(progress*progress*(3-2*progress));
  });
  const base=k.finish();
  const formation={...base,wingmen:group,action,cut(on){
    base.cut(on);
    for(const a of group)a.p.setEnabled(formation.detached||!on||a.s>=0);
  }};
  return formation;
}

// Standalone coastal patrol, independent of the five carrier aircraft.
export function patrolFighter(scene){
  const k=airframeKit(scene,'Сова · И-16');
  const {p,seat}=companion(k,'И-16',0,true);
  p.position.setAll(0);
  return {...k.finish(),seat};
}
