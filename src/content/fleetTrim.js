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
  const unit={colossus:1.55,carrier:1.42,escort:1,swift:.86,coaster:.74,tug:.57,tender:.39}[id];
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
    house(23.1,29,0,18,3.8,12.41);
    house(24,25.39,0,35,2.44,17.87);
    house(40.65,39.96,0,5.75,2.44,4.76);
    funnel(56,13.07,0,11.38,15.46,7.36);
    for(const s of sides){
      // Deep gallery wings overhanging the stepped bridge.
      for(const [a,b,y,z] of [[10,43,17.26,9.21],[9,42,21.14,9.16],[4,50,13.78,13.26]]){
        box((a+b)*.5,y,s*z,b-a,.31,2.17,blue);
        box((a+b)*.5,y+.16,s*(z+1.09),b-a,.16,.17,ivory);
        rail(a,b,y+.17,s*(z+.98),1.08);
        for(let x=a+1;x<b-.4;x+=2.06){
          box(x,y+1.72,s*(z-.68),1.42,.84,.57,ink);
          box(x,y+1.97,s*(z-.37),1.08,.21,.08,brass);
          bar([x,y-1.24,s*(z-.86)],[x,y-.14,s*(z+.86)],.094,steel);
        }
      }
      launch(41.8,14.95,s*14.77,1.32,s);
      launch(17.2,14.95,s*15.42,1.23,s);
      rail(12,37,26.8,s*8.46,1.15);
      for(const x of [-95,-86,85,91])vents(x,x<0?9.49:7.16,s*4.74,1.21);
      pipe([40.8,47,0],[16,30.23,s*5.61],.073,ink);
      pipe([40.8,42.96,s*7.9],[56,25.55,s*3.71],.072,ink);
      signals([40.74,43.23,s*7.82],[34,26.71,s*7.8],1.3);
      for(let j=0;j<14;j++)bar([40.18,27.25+j*.79,s*.56],[41.45,27.25+j*.79,s*.56],.062,steel);
    }
  }else if(carrier){
    house(2.42,25.37,14.5,19.93,2.77,8.42);
    house(1.87,28.27,14.5,13.97,2.96,7.61);
    house(5.41,34.34,13,4.72,1.87,3.85);
    funnel(18.64,23.96,13.11,9.92,9.58,7.05);
    for(const side of sides){
      signals([5.19,38.46,13],[-5,26.63,14.5+side*3.56],.98);
      pipe([5.17,37.9,13],[25.4,21.14,14.5+side*3.69],.054,ink);
      rail(-3.52,20,21.32,14.73+side*4.43,1.16);
    }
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
  }else if(id==='escort'||id==='swift'){
    const escort=id==='escort';
    if(escort){
      house(-20,13.76,0,11,2.23,8.59);
      signals([-12.44,20.72,4.42],[-14.64,12.03,4.31],.75);
    }else{
      house(-13.51,7.69,0,9.46,1.85,6.12);
      signals([-14,15.46,0],[-10,8.41,2.44],.65);
    }
    for(const s of sides){
      if(escort){
        launch(-4.84,6.91,s*4.43,.88,s);
        rail(23,38,6.83,s*3.76,.86);
        vents(19,3.99,s*3.25,.84);
      }else{
        launch(-6.47,5.08,s*3.73,.65,s);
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
