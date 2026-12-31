import {fittings} from '../props/shipInteriors.js';
import {forge} from './patina.js';
const cream='#f3dfaf',iron='#224454',red='#bc4829',steel='#668188',brass='#e5a839';
// Positions are relative to the mooring, so changes in lift are visible in the sight.
export function landfall(scene,port,id){
 const B=BABYLON;
 const shore=new B.TransformNode('Стоянка · '+id,scene);
 shore.parent=port;shore.position.set(-5,.17,108);
 const f=forge(scene,shore,'Гряда'),glow=fittings(scene,shore,'Посадочные огни');
 const {box,bar,pipe,hoop,oval}=f;
 const lighthouse=(x,h)=>{
  for(let i=0;i<6;i++)pipe([x,h*i/6,0],[x,h*(i+1)/6,0],2.42-i*.187,i%2?red:cream);
  pipe([x,h,0],[x,h+.33,0],2.4,iron);
  glow.pipe([x,h+.33,0],[x,h+2.35,0],1.26,cream);
  for(let j=0;j<9;j++){
   const u=x+Math.cos(j*.698)*1.32,z=Math.sin(j*.698)*1.32;
   pipe([u,h,z],[u,h+2.35,z],.091,iron);
  }
  f.cone(x,h+3.1,0,2.1,1.66,red,0);
  pipe([x,h+3,0],[x,h+5,0],.09,brass);
 };
 const factory=(x,z)=>{
  f.case(x,2.5,z,12,5,7,'#8a4934');
  oval(x,4.78,z,12.27,3.54,7.18,steel);
  for(let j=-2;j<=2;j++){
   box(x+j*2.25,4.6,z,1.92,1.44,7.2,iron);
   for(let i=0;i<3;i++)glow.box(x+j*2.25+i*.42-.42,2.6,z-3.52,.34,1.8,.07,brass);
  }
  pipe([x+4,0,z+2],[x+4,14,z+2],.83,red);
  for(let i=0;i<4;i++)hoop(x+4,10+i,z+2,1.67,.17,cream,'y');
 };
 if(id==='signatures'){
  factory(2,7);
  for(const z of [-3,-7]){
   box(0,.35,z,48,.71,2.9,steel);
   for(const s of [-1,1])box(0,.81,z+s*.72,48,.19,.09,iron);
  }
  for(const x of [-14,-3,8]){
   box(x,1.69,-3,10,.51,2.9,iron);
   for(const a of [-4,-2.61,2.61,4])pipe([x+a,1.3,-4.24],[x+a,1.3,-1.76],.47,iron);
   if(x===-3)pipe([x-4.8,3,-3],[x+4.8,3,-3],1.2,cream);
   else{
    box(x,3,-3,9.85,2.66,2.66,red);
    for(let i=-4;i<=4;i++)box(x+i,3.55,-4.36,.71,1.02,.08,iron);
    oval(x,4.32,-3,10.1,.94,3.13,steel);
   }
  }
  glow.oval(-18,3,-3,.5,.5,.5,cream);
 }else if(id==='friday'){
  for(let i=-1;i<=1;i++){
   const x=-20+i*19;

   for(const s of [-1,1]){
    box(x+s*2.7,.5,i*4-7,.18,5,.18,iron);
    if(i<1)glow.oval(x+s*2.7,3,i*4-7,.81,.81,.81,s<0?red:'#86e5b7');
   }
   for(let j=0;j<15;j++)box(x,-.3,i*4-j*.84,6,.22,.79,'#865732');
  }
 }else{

  if(id==='sunforge'){
   factory(4,-4);factory(9,5);
   for(const s of [-1,1])for(const a of [-1,1]){
    bar([-9+s*3,0,3*a],[-9+s,19,a],.22,iron);
    for(let i=0;i<4;i++)bar([-9+s*2,4*i,a*2],[-9-s*2,4*i+4,a*2],.105,red);
   }
   box(-9,19,0,7,.6,7,iron);
   hoop(-9,22,0,5.3,.38,brass,'z');
   glow.oval(-9,22,.1,4.98,4.98,.93,'#9ccbea');
  }else{
   lighthouse(-5,17);factory(6,3);
   if(id==='matches')lighthouse(31,11);
  }
 }
 f.finish();
 const light=glow.finish();
 light.material.emissiveColor.set(1,.52,.16);
 const rays=fittings(scene,shore,'Луч с острова');
 rays.pipe([-9,22,-.45],[20,1,-95.7],.047,cream);
 const beam=rays.finish();beam.material.emissiveColor.set(.62,1,1);
 return (w,t)=>{
  beam.setEnabled(!!w&&id==='sunforge'&&w.branch==='beam'&&!w.result);
  if(id==='sunforge')shore.position.x=-5+(!w||w.branch==='beam'?0:(w.azimuth-30)*.66);
  if(id==='earlycall')light.material.emissiveColor.setAll(t%4<1?1.9:.22);
 };
}
export function landingLights(scene,root){
 const k=fittings(scene,root,'Полоса');
 for(const s of [-1,1])for(let x=-38;x<=80;x+=6)k.oval(x,10.5,s*11.87,.33,.31,.33,cream);
 const strip=k.finish();strip.material.emissiveColor.set(1,.58,.17);return strip;
}
