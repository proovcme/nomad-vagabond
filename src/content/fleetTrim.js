import {installShafts} from './cruiserStern.js';
import {fittings} from '../props/shipInteriors.js';

const ink='#102837',blue='#254658',glass='#1a4958',steel='#668796',mint='#b4cabb';
const brass='#e69d39',ivory='#ffedc5',red='#be3923',teak='#974831',white='#fffae0';
const sides=[-1,1];
const mix=(a,b,t)=>a+(b-a)*t;

// Keep fittings attached to the same station lines in the gallery and in flight.
// Separate the topsides from the deck furniture for the longitudinal cut.
export function trimShip(root,stations,id){
  installShafts(root,id,stations);
  const scene=root.getScene(),capital=id==='colossus',carrier=id==='carrier';
  const unit={scout:1.12,colossus:1.55,carrier:1.42,escort:1,swift:.86,coaster:.74,tug:.57,tender:.39}[id];
  const shell=fittings(scene,root,id+' · sheer and scuttles');
  for(const side of sides){
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i],dx=b.x-a.x;
      // Use the upper two chines of the flared hull, including the belt.
      function edge(t,h,offset=0){
        const width=p=>p.halfBeamTop+(p.halfBeamMid-p.halfBeamTop)*.57*h/((p.yTop-p.yMid)*.43);
        return [a.x+t*dx,mix(a.yTop,b.yTop,t)-h,side*(mix(width(a),width(b),t)+offset)];
      }
      const stripe=(h,r,c,extra=0)=>shell.bar(edge(0,h,extra),edge(1,h,extra),r,c);
      if(dx<.9)continue;
      stripe(.185*unit,.098*unit,brass);
      stripe(.39*unit,.096*unit,ink);
      if(i<2||i===stations.length-1)continue;
      if(capital)stripe(4.65,.104,brass,.05);
      const n=Math.max(1,Math.round(dx/(2.25*unit)));
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        if(id==='escort'&&Math.abs(edge(t,0)[0]+31)<5)continue;
        const [x,y,z]=edge(t,capital?2.05:1.08*unit,capital&&i>=4&&i<=15?.395:.018);
        const r=.155*unit;
        shell.pipe([x,y,z-side*r*.76],[x,y,z+side*r*.18],r,ivory);
        shell.pipe([x,y,z],[x,y,z+side*r*.25],r*.72,ink);
      }
    }
  }
  shell.finish();

  const k=fittings(scene,root,id+' · deck fittings');
  const {box,bar,pipe,rounded,hoop}=k;
  function rail(a,b,y,z,u){
    const steps=Math.ceil((b-a)/(2.3*u));
    for(let i=0;i<=steps;i++){
      const x=mix(a,b,i/steps);
      bar([x,y,z],[x,y+u,z],.044*u,steel);
    }
    for(const dy of [.52,1])bar([a,y+dy*u,z],[b,y+dy*u,z],.035*u,dy===1?ivory:blue);
  }
  function launch(x,y,z,u,side,kit=k){
    const {rounded,box,pipe,bar}=kit;
    const at=(a,b,c)=>[x+a*u,y+b*u,z+c*u*side];
    rounded(x,y,z,8.35*u,.67*u,2.1*u,red);
    rounded(x,y+.43*u,z,8.95*u,.41*u,2.42*u,ivory);
    rounded(x,y+.659*u,z,8.17*u,.085*u,1.98*u,teak);
    for(let i=-3;i<=3;i++)box(...at(i,.75,0),.24*u,.11*u,(Math.abs(i)===3?1.59:1.95)*u,brass);
    for(const s of sides){
      const X=2.84*s;
      pipe(at(X,-1.45,-1.54),at(X,1.76,-1.31),.103*u,steel);
      pipe(at(X,1.76,-1.31),at(X,2.37,0),.092*u,ivory);
      pipe(at(X,2.37,0),at(X,.68,0),.044*u,ink);
      bar(at(X,-1.28,-1.54),at(X,-.31,.53),.12*u,blue);
    }
  }
  function house(x,y,z,l,h,d){
    const u=h/2.5;
    rounded(x,y,z,l,h,d,ivory);
    rounded(x,y+h*.13,z,l+.14*u,h*.46,d+.14*u,glass);
    rounded(x,y+h*.46,z,l+.73*u,h*.15,d+.7*u,ink);
    rounded(x,y+h*.55,z,l+.62*u,h*.052,d+.61*u,brass);
    for(const s of sides){
      const half=(l-d)/2;
      for(let i=-half;i<half;i+=1.36*u)box(x+i,y+.13*h,z+s*(d/2+.088*u),.112*u,h*.49,.105*u,mint);
      for(let i=0;i<9;i++){
        const a=i*Math.PI/9;
        pipe([x+s*half+Math.sin(a)*s*(d/2+.08*u),y-h*.104,z+Math.cos(a)*(d/2+.08*u)],
          [x+s*half+Math.sin(a)*s*(d/2+.08*u),y+h*.37,z+Math.cos(a)*(d/2+.08*u)],.067*u,ivory);
      }
    }
  }
  function funnel(x,y,z,l,h,d){
    // A hollow black mouth, cream pinstripe and a pair of copper uptakes.
    for(const [a,b,c,e] of [[0,.09,ink,.45],[.086,.68,brass,0],[.675,.794,red,.08],[.79,.82,ivory,.13],[.817,1,ink,.22]]){
      rounded(x,y+h*(a+b)/2,z,l+e,(b-a)*h,d+e,c);
    }
    rounded(x,y+h+.044,z,l-.63,.112,d-.66,steel);
    rounded(x,y+h+.113,z,l-1.11,.061,d-1.1,'#0c1821');
    for(let j=-1;j<2;j++)box(x+j*(l-d)*.37,y+h+.21,z,.13,.14,d-.73,blue);
    for(const s of sides){
      for(const q of [-1,1])pipe([x+q*(l-d)*.39,y,z+s*d*.51],[x+q*(l-d)*.39,y+h*.92,z+s*d*.51],.105,steel);
      for(let i=0;i<13;i++)bar([x-.42,y+h*(.12+i*.061),z+s*(d*.5+.15)],[x+.42,y+h*(.12+i*.061),z+s*(d*.5+.15)],.043,ivory);
    }
  }
  function signals(a,b,u){
    pipe(a,b,.037*u,ink);
    const colors=[red,ivory,brass,blue,red,ivory];
    for(let i=0;i<6;i++){
      const [x,y,z]=a.map((v,j)=>mix(v,b[j],.17+i*.106));
      box(x+.49*u,y,z,u,.62*u,.045*u,colors[i]);
      box(x+.42*u,y,z,.22*u,.63*u,.052*u,colors[(i+2)%6]);
    }
  }
  function vents(x,y,z,u){
    box(x,y,z,2.59*u,1.16*u,1.46*u,blue);
    for(let i=-3;i<=3;i++)box(x+.34*i*u,y+.54*u,z,.16*u,.19*u,1.51*u,steel);
  }
  if(capital){
    house(-17.55,29.86,0,13.96,3.43,10);
    house(-17.55,26.58,0,15.25,3.02,11.25);
    house(-17.55,23.41,0,14.23,3.22,10.9);
    funnel(37.2,14.02,0,8.19,10.05,6.83);
    for(const s of sides){
      for(const [a,b,y,z] of [[-25,-10,17.46,6.62],[-25,-10,21.68,6.49],[-30,-7,12.42,8.82]]){
        box((a+b)*.5,y,s*z,b-a,.28,2.04,blue);
        rail(a,b,y+.14,s*(z+.95),.89);
        for(let x=a+1;x<b-.4;x+=2.06){
          box(x,y+1.42,s*(z-.68),1.31,.84,.57,ink);
          bar([x,y-1.24,s*(z-.86)],[x,y-.14,s*(z+.86)],.094,steel);
        }
      }
      launch(41.8,13.24,s*8.15,1.14,s);
      rail(19,53,11.87,s*6.86,1.04);
      for(const x of [-95,-86,85,91])vents(x,x<0?9.33:11.86,s*4.74,1.21);
      if(s===1)pipe([83.42,43.6,0],[24.72,27.26,0],.041,ink);
      signals([83.42,32.35,s*6.38],[70,11.18,s*5.7],.97);
      for(let j=0;j<21;j++)bar([82.91,11.3+j*.94,s*.36],[83.94,11.3+j*.94,s*.36],.059,steel);
    }
  }else if(carrier){
    house(-29.7,24.64,11.72,16.4,2.52,6.13);
    house(-30.4,27.15,11.72,12.1,2.51,5.71);
    // Stepped spotting platforms and a ladder follow the tripod beyond the bridge.
    house(-28.66,35.63,11.72,5.69,1.87,4.02);
    for(const [x,y,w] of [[-28.32,30.73,4.29],[-28.5,33.16,4.57],[-28.67,34.65,6.1],[-28.83,36.86,6.36]]){
      rounded(x,y,11.72,w,.22,w*.83,blue);
      for(const s of sides)rail(x-w*.25,x+w*.25,y+.11,11.72+s*w*.39,.56);
    }
    for(let i=0;i<17;i++)bar([-28.01,28.46+i*.34,11.35],[-28.01,28.46+i*.34,12.08],.06,brass);
    for(const d of [-1,1]){
      pipe([-28.89,37.09,14.5],[-31.22,28.52,11.72+d*3.48],.042,ink);
      pipe([-29.02,39.17,14.5],[-28.65,36.72,11.72+d*5.2],.039,ink);
    }
    // Keep outboard details on their own layer. The slice through the
    // wheelhouse must not cut off the crane or the platforms on either side.
    const service=new BABYLON.TransformNode('Carrier deck service',scene);
    service.parent=root;
    {
      const equipment=fittings(scene,service,'Carrier · outboard platforms');
      const {rounded,box,bar,pipe}=equipment;
      for(const [x,y,z,dir] of [[-67.62,14.74,-6.14,-1],[-42.55,18.55,12.41,-1],[11.34,21.38,12.4,1]]){
        rounded(x,y+.42,z,7.55,.9,6.38,blue);
        rounded(x,y+.96,z,7.12,.24,6.16,brass);
        box(x,y+1.93,z,7.49,1.92,5.84,blue);
        box(x+dir*2.61,y+2.17,z,2.62,1.79,5.16,ink);
        box(x-dir*.3,y+3.06,z,7.14,.42,5.69,steel);
        for(const sign of sides){
          bar([x-dir*3.47,y+1.24,z+sign*2.91],[x+dir*3.15,y+1.24,z+sign*2.91],.082,brass);
          for(let j=0;j<4;j++)box(x-dir*(.5+j*.72),y+2.11,z+sign*2.94,.37,.31,.16,ink);
        }
        for(const dz of [-1.52,0,1.52])pipe([x+dir*3.52,y+2.12,z+dz],[x+dir*10.51,y+2.47,z+dz],.246,ink);
      }
      box(11.38,19.93,12.4,8.48,2.88,6.62,blue);
      // Starboard lattice crane. The hanging block stays vertical in world space.
      for(const sign of sides){
        const z=12.74+sign*.58;
        bar([18.48,18.59,z],[18.48,24.06,z],.41,blue);
        bar([18.48,19.89,z],[31.68,25.64,z],.235,brass);
        bar([18.48,21.09,z],[31.68,25.64,z],.19,ink);
        pipe([18.48,24.06,z],[31.68,25.64,z],.081,ink);
        pipe([17.1,18.62,z],[18.48,24.06,z],.113,steel);
        for(let j=0;j<10;j++){
          const point=n=>[18.48+1.32*n,19.89+.575*n+(n%2?1.2*(1-n/10):0),z];
          bar(point(j),point(j+1),.093,blue);
        }
      }
      rounded(18.48,19.12,12.74,3.39,1.14,2.84,blue);
      box(18.41,19.83,12.74,3.68,.37,2.98,brass);
      pipe([31.68,25.64,12.16],[31.68,25.64,13.32],.32,blue);
      equipment.finish();
      const cable=new BABYLON.TransformNode('Hook cable',scene),hook=new BABYLON.TransformNode('Moving block',scene);
      cable.parent=hook.parent=service;
      cable.position.set(31.68,25.64,12.74);
      const rope=fittings(scene,cable,'Paired falls'),block=fittings(scene,hook,'Brass crane block');
      for(const sign of sides)rope.pipe([0,0,sign*.15],[0,-1,sign*.15],.046,ink);
      block.box(0,0,0,.62,.65,.51,brass);
      block.hoop(0,-.52,0,.72,.127,ink,'z');
      block.pipe([0,0,-.28],[0,0,.28],.172,red);
      block.finish();rope.finish();
      root.updateCrane=t=>{
        cable.scaling.y=1.42+3.84*(.5-.5*Math.cos(t*.94));
        hook.position.set(31.68,25.64-cable.scaling.y,12.74);
      };
      root.updateCrane(0);
    }
    for(const side of sides){
      for(const x of [59.74,69.2])box(x,18.28,side*12.78,6.4,.78,4.22,blue);
      launch(39.66,15.66,side*14.71,1.11,side);
    }
    funnel(-6.51,20.65,11.72,14.88,14.14,5.74);
    for(const side of sides){
      signals([-28.6,36.64,11.72+side*5],[-35,26.61,11.72+side*3],.85);
      pipe([-29.24,39.46,14.5],[-7.6,34.32,11.72+side*2.68],.044,ink);
      rail(-38,-19,20.88,11.72+side*3.09,1.16);
      // The forecastle remains open forward of the flight deck.
      for(let j=1;j<=6;j++){
        const a=stations[j-1],b=stations[j];
        const point=(t,h)=>[mix(a.x,b.x,t),mix(a.yTop,b.yTop,t)+h,side*mix(a.halfBeamTop,b.halfBeamTop,t)*.98];
        const end=1;
        for(const h of [.46,.91])bar(point(0,h),point(end,h),.049,steel);
        for(let t=0;t<end;t+=2.14/(b.x-a.x))pipe(point(t,0),point(t,.93),.042,ivory);
      }
      for(const x of [-96,-92,-88])box(x,15.64,side*2.28,1.28,.94,.71,ink);
      pipe([-99,15.48,side*.8],[-82,15.02,side*3.4],.11,brass);
    }
    for(const x of [-82,-74])vents(x,15.29,0,1.3);
    k.finish();
    const skirt=fittings(scene,root,'HangarSide · balconies');
    for(const side of sides){
      const {bar,box}=skirt;
      const rows=root.galleryRows;
      for(let i=1;i<rows.length-1;i++){
        const [a,z1,t1]=rows[i-1],[b,z2,t2]=rows[i];
        const at=(t,y,o)=>[mix(a,b,t),y,side*(mix(mix(z1,z2,t),mix(t1,t2,t),(y-12)/6.1)+o)];
        const gap=[-38,-21,30,55].includes(a);
        for(const [y,r,c] of [[17.56,.36,ink],[18.06,.12,ivory],[12.33,.16,brass],[12.73,.19,blue]]){
          bar(at(0,y,.07),at(1,y,.07),r,c);
        }
        const n=Math.ceil((b-a)/3);
        for(let j=0;j<n;j++){
          const t=j/n;
          bar(at(t,12.64,.12),at(t,17.65,.16),.097,steel);
          bar(at(t,15.84,.13),at(t,17.67,.91),.104,blue);
          if(!gap)box(...at((j+.5)/n,16.56,.05),1.84,.56,.52,ink);
        }
        if(gap||[-66,2,77].includes(a)){
          const [x,y,z]=at(.5,14.71,1.38);
          launch(x,y,z,.98,side,skirt);
          bar(at(.08,13.03,1.14),at(.92,13.03,1.14),.21,blue);
        }
      }
    }
    skirt.finish();
    return;
  }else if(id==='scout'){
    for(let i=0;i<3;i++)house(-14.11,12.76+i*2.23,0,18-i*2.18,2.22,8.47-i*.77);
    house(25.1,11.52,0,10.48,2.44,6.85);
    for(const [x,h] of [[-3.68,13.16],[16.65,11.67]]){
      const stack=new BABYLON.TransformNode('Raked uptake',scene);
      stack.parent=root;stack.position.set(x,7.58,0);stack.rotation.z=-.106;
      const rim=fittings(scene,stack,'Shkval · funnel');
      for(const [a,b,color,width] of [[0,.09,blue,4.56],[.09,.73,brass,4.13],[.73,.79,ivory,4.16],[.79,.86,red,4.16],[.86,1,ink,4.24]]){
        rim.rounded(0,(a+b)*h*.5,0,width,(b-a)*h,3.91,color);
      }
      rim.rounded(0,h+.062,0,3.82,.13,3.49,steel);
      rim.rounded(0,h+.158,0,3.51,.092,3.21,ink);
      for(const side of sides){
        for(const z of [-.47,.47])rim.pipe([side*2.11,.33,z],[side*2.11,h-.25,z],.077,blue);
        for(let j=0;j<14;j++)rim.bar([side*2.18,.74+j*.78,-.47],[side*2.18,.74+j*.78,.47],.053,ivory);
      }
      rim.finish();
    }
    signals([-7.65,29.8,0],[-13.4,18.48,2.5],.74);
    for(const s of sides){
      launch(6.48,9.25,s*3.84,1.19,s);
      rail(-28,37,7.64,s*5.25,.84);
      rail(56,87,5.13,s*5.6,.72);
    }
  }else if(id==='escort'||id==='swift'){
    const escort=id==='escort';
    if(escort){
      house(-20,13.76,0,11,2.23,8.59);
      signals([-12.44,20.72,4.42],[-14.64,12.03,4.31],.75);
    }else{
      house(-13.51,7.69,0,9.46,1.85,6.12);
      signals([-9.44,15.46,0],[-10,8.41,2.44],.65);
    }
    for(const s of sides){
      if(escort){
        launch(-4.84,6.91,s*4.43,.88,s);
        rail(23,38,6.83,s*3.76,.86);
        vents(19,3.99,s*3.25,.84);
      }else{
        launch(-1.47,4.48,s*3.73,.65,s);
        rail(-17,-8,6.78,s*3.23,.86);
        vents(-2.87,3.41,s*1.77,.82);
      }
    }
  }else{
    const tender=id==='tender',tug=id==='tug';
    const [x,y,z]=tender?[-2.13,2.84,.98]:tug?[-2.6,4.51,1.97]:[15.05,5.69,2.73];
    pipe([x,y,0],[x+.35,y+4.26*unit,0],.089*unit,ink);
    bar([x+.24,y+3*unit,-1.62*unit],[x+.24,y+3*unit,1.62*unit],.074*unit,teak);
    signals([x+.34,y+4.16*unit,0],[x+2.18*unit,y,z],unit*.49);
    for(const s of sides){
      rail(x-2.11*unit,x+2.12*unit,y,s*z*.88,unit);
      for(let i=-1;i<=1;i++)box(x+i*.65*unit,y-.71*unit,s*(z+.08),.09*unit,1.32*unit,.12*unit,teak);
      hoop(x+.92*unit,y-1.22*unit,s*(z+.2),.87*unit,.167*unit,red,'z');
      if(!tender&&!tug)launch(9.86,3.46,s*4.51,.64,s);
      if(tug)for(let j=0;j<4;j++)hoop(1.41+j*1.46,1.2,s*(3.74-j*.17),.97,.28,ink,'z');
      if(tender)for(let i=0;i<3;i++)box(3.43+i*.71,1.537,s*.79,.67,.67,.68,i===0?red:teak);
    }
  }
  k.finish();
}
