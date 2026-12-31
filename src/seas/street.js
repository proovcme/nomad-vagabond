import {plaque} from '../props/shipInteriors.js';
const slate='#21333d',glass='#284653',oak='#683b2b',brass='#ce9445',linen='#e0c495',paint='#176157',coal='#122630';
const walls=['#cf995e','#a6553f','#bdb59a','#477776','#dfc09a','#ac6342'];
export function crane(f,x,z,y,H,side){
 const a=(u,h,t)=>[x+u*side,y+h,z+t];
 for(const d of [-1,1]){
  f.bar(a(-3,0,d*2.7),a(0,H,d),.44,slate);
  f.bar(a(3,0,d*2.7),a(0,H,d),.44,slate);
  for(const s of [-1,1]){
   const point=j=>a(3*s*(1-j/5),H*j/5,d*(2.7-j*.34));
   for(let j=0;j<5;j++)f.bar(point(j),a(-3*s*(1-(j+1)/5),H*(j+1)/5,d*(2.7-(j+1)*.34)),.106,brass);
  }
  f.bar(a(-5,H+2,d),a(14,H+11,d*.5),.24,brass);
  f.bar(a(-5,H+4,d),a(14,H+11,d*.5),.18,slate);
  for(let i=0;i<9;i++){
   const j=i/9,k=(i+1)/9;
   f.bar(a(-5+19*j,H+2+9*j,d*(1-.5*j)),a(-5+19*k,H+4+7*k,d*(1-.5*k)),.1,slate);
  }
  f.pipe(a(14,H+11,d*.5),a(14,H*.58,0),.074,coal);
 }
 f.box(x,y+H,z,10,.64,5.23,coal);
 f.box(x,y+H+1.86,z,5,3.8,4,paint);
 f.box(x,y+H+2.25,z,5.03,1.3,4.14,linen);
 f.box(x,y+H+4,z,6,.26,4.72,slate);
 f.hoop(x+side*14,y+H*.58-.51,z,1.18,.216,brass,'z');
}
const localPaint={
 horta:['#ebddbd','#ddd7ba','#9eb4b9','#d5a354'],
 dakar:['#be723b','#dbac68','#d98941','#ecd093'],
 belem:['#659781','#db9748','#457572','#c25b3c'],
 tyne:['#984331','#a0573e','#804234','#b05c38'],
 esbjerg:['#d8cbb1','#f0dcad','#babcae','#dcdbcc'],
 dogger:['#9f4427','#365b60','#956a39','#204852'],
 helgoland:['#a54b37','#ae593d','#d29359','#6e5347']
};
export function block(f,x,y,z,w,d,levels,seed,near,port){
 const palette=localPaint[port]||walls;
 const h=levels*3.35,facade=palette[seed%palette.length],roof=port==='helgoland'||seed%3===0?'#874336':slate;
 const gabled=port?!['esbjerg','dakar'].includes(port)&&(port!=='tyne'||seed%3!==0):seed%4!==2;
 const sill=seed%3?linen:oak;
 f.box(x,y+h/2,z,w,h,d,facade);
 f.box(x,y+.51,z,w+.14,1.04,d+.16,seed%2?paint:slate);
 f.box(x,y+h,z,w+.46,.29,d+.42,coal);
 if(gabled){
  const pitch=1.65+seed%3*.45;
  for(const t of [-1,1])f.bar([x,y+h+pitch,z],[x,y+h-.08,z+t*(d*.5+.36)],.11,roof);
  const a=Math.atan2(pitch,d*.5+.35);
  for(const s of [-1,1]){
   const Y=y+h+pitch/2+.1,Z=z+s*(d/4+.18);
   const v=BABYLON.VertexData.CreateBox({width:w+.53,height:.29,depth:(d/2+.37)/Math.cos(a)});
   f.shape(v,x,Y,Z,roof,BABYLON.Quaternion.RotationAxis(BABYLON.Axis.X,a*s));
   const u=x+s*(w/2+.012);
   for(let j=0;j<8;j++){
    const H=pitch/8;
    f.box(u,y+h+H*(j+.5),z,.12,H,d*(1-j/8),facade);
   }
   if(port==='helgoland')for(let j=-4;j<=4;j++){
    const H=pitch*(1-Math.abs(j)*.21)+.51;
    f.box(u+s*.13,y+h+H/2,z+j*d/9,.21,H,d/9+.013,facade);
    f.box(u+s*.13,y+h+H,z+j*d/9,.33,.13,d/9+.06,linen);
   }
   if(near){
    f.box(u+s*.07,y+h+.6,z,.13,.98,.89,linen);
    f.box(u+s*.14,y+h+.6,z,.11,.73,.68,glass);
   }
  }
  f.box(x,y+h+pitch+.19,z,w+.72,.26,.27,coal);
 }else{
  f.box(x,y+h+.51,z,w+.09,.84,d+.08,facade);
  f.box(x,y+h+.96,z,w+.32,.21,d+.22,linen);
 }
 const flue=x+w*.29;
 f.box(flue,y+h+1.41,z-.31,1,3.8,1.1,'#894533');
 f.box(flue,y+h+3.3,z-.31,1.19,.25,1.32,coal);
 for(const q of [-1,1])f.pipe([flue+q*.26,y+h+3.37,z-.31],[flue+q*.26,y+h+3.98,z-.31],.19,oak);
 if(!near)return;
 for(const s of [-1,1]){
  const u=x+s*(w*.5+.072),v=z+s*(d*.5+.061);
  for(const q of [-1,1])f.box(u,y+h/2,z+q*(d/2-.14),.21,h,.31,sill);
  for(let j=0;j<levels;j++){
   const Y=y+1.84+j*3.35;
   const cols=Math.floor(w/2.26);
   for(let n=0;n<cols;n++){
    const U=x-w/2+w*(n+.5)/cols;
    f.box(U,Y,v,1.38,1.96,.14,coal);
    f.box(U,Y,v+s*.081,1.11,1.72,.064,(seed+n*2+j)%5?glass:'#ffc473');
    f.box(U,Y,v+s*.142,.082,1.75,.084,sill);
    f.box(U,Y+.33,v+s*.148,1.14,.083,.086,sill);
    f.box(U,Y-.99,v+s*.02,1.53,.145,.32,sill);
   }
   if(port==='esbjerg'&&j){
    f.box(u,Y,z,.23,1.66,d*.89,glass);
    for(let i=-4;i<=4;i++)f.box(u+s*.15,Y,z+i*d/10,.12,1.66,.08,linen);
    f.box(u+s*.23,Y-.97,z,1.1,.19,d*.96,linen);
    f.pipe([u+s*.71,Y-.23,z-d*.46],[u+s*.71,Y-.23,z+d*.46],.055,paint);
    for(let i=-4;i<=4;i++)f.pipe([u+s*.71,Y-.96,z+i*d/9],[u+s*.71,Y-.23,z+i*d/9],.038,paint);
   }else for(const t of [-1,1]){
    const Z=z+t*d*.22;
    f.box(u,Y,Z,.18,2,1.5,sill);f.box(u+s*.118,Y,Z,.093,1.82,1.33,coal);
    f.box(u+s*.18,Y,Z,.06,1.56,1.1,(seed+j+t+1)%3?glass:'#feba57');
    f.box(u+s*.246,Y,Z,.079,1.68,.076,sill);
    f.box(u+s*.247,Y+.28,Z,.087,.07,1.23,sill);
    f.box(u+s*.19,Y-.96,Z,.38,.14,1.64,sill);
    if(port==='tyne'){
     f.box(u+s*.14,Y+1.04,Z,.37,.17,1.99,linen);
     for(const q of [-1,1])f.box(u+s*.13,Y+1.04,Z+q*.75,.42,.31,.22,oak);
    }else if(j&&seed%2){
     f.box(u+s*.4,Y-.96,Z,.8,.16,1.9,coal);
     f.box(u+s*.78,Y-.1,Z,.062,.088,1.9,coal);
     for(let i=-4;i<=4;i++)f.box(u+s*.78,Y-.58,Z+i*.22,.05,.97,.048,coal);
    }
   }
   f.box(x,Y+1.38,z,w+.32,.13,d+.3,sill);
  }
  if(port==='dogger')for(let k=0;k<31;k++)f.box(u,y+h/2,z+d*(k-15)/32,.09,h,.052,slate);
  f.box(u+s*.12,y+1.34,z,.26,2.7,1.34,coal);
  f.box(u+s*.28,y+1.29,z,.12,2.54,1.13,oak);
  f.box(u+s*.36,y+1.82,z,.09,1,.85,'#f1bb6a');
  f.box(u+s*.39,y+.67,z,.11,.76,.82,slate);
 }
}
// Hanging globe and a braced arm.
export function standard(f,x,y,z,side){
 f.pipe([x,y,z],[x,y+3.98,z],.081,coal);
 f.pipe([x,y,z],[x,y+.77,z],.16,paint);
 f.bar([x,y+3.4,z],[x+side*.62,y+3.95,z],.042,coal);
 f.pipe([x,y+3.94,z],[x+side*.92,y+3.94,z],.059,coal);
 const u=x+side*.83;
 f.pipe([u,y+3.59,z],[u,y+4.05,z],.06,coal);
 f.oval(u,y+3.44,z,.42,.55,.42,'#ffe096');
 f.oval(u,y+3.69,z,.69,.19,.69,brass);
}
export function arcade(scene,node,f,x,z,label){
 for(const s of [-1,1]){
  const u=x+s*4.55;
  f.pipe([u,0,z],[u,7.23,z],.144,paint);
  f.pipe([u,.12,z],[u,1,z],.229,brass);
  f.bar([u,3.67,z],[u-s*2.08,5.61,z],.125,slate);
  standard(f,u,0,z-.45,-s);
 }
 f.box(x,5.73,z,12,.3,2.66,slate);
 f.box(x,6.45,z,12,1.28,1.94,paint);
 f.box(x,7.23,z,12.41,.33,2.41,slate);
 f.box(x,5.89,z-1.04,11.8,.086,.2,brass);
 for(let i=-4;i<=4;i++)f.box(x+i*1.28,6.47,z-1.034,.93,.93,.16,i%3?glass:'#eabb6b');
 plaque(scene,node,label,label,[x,5.16,z-1.38],Math.PI,6.48,.93,paint);
 f.box(x,5.17,z-1.23,6.73,1.09,.24,brass);
}
