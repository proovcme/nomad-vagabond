import {fittings} from '../props/shipInteriors.js';
import {watch} from './shipService.js';

const dark='#132d3d',steel='#5b8588',paint='#327065',ivory='#ffdfaa',yellow='#ee9d34',red='#c8492e';

export function workshop(root,key,x,floor,w,motions,crew){
  const scene=root.getScene(),air=key==='carrier',scale=air?207/214.6:1;
  const bay=new BABYLON.TransformNode('Repair bay',scene);bay.parent=root;
  bay.position.set(x,floor,0);bay.scaling.setAll(scale);
  const kit=fittings(scene,bay,'Tools and machine beds');
  const {box,bar,pipe,hoop}=kit;
  const width=w/scale;
  const axis=(X,Y,Z,name)=>{
    const part=new BABYLON.TransformNode(name,scene);part.parent=bay;part.position.set(X,Y,Z);
    return [part,fittings(scene,part,name+' enamel')];
  };
  // Travelling chain block over the repair stand.
  box(0,2.95,-.74,width-.39,.14,.21,steel);
  for(let i=0;i<8;i++){
    const X=(i-3.5)*width/8;
    box(X,2.79,-1.34,.73,.11,.44,ivory);
    bar([X-.38,2.95,-.69],[X,3.21,-1.54],.084,yellow);
  }
  const [cart,hook]=axis(0,2.93,-.7,'Chain block');
  hook.box(0,-.116,0,.49,.25,.36,yellow);
  for(const s of [-1,1])hook.pipe([s*.09,-.19,0],[s*.09,-.86,0],.021,dark);
  hook.hoop(0,-.91,0,.19,.05,yellow,'z');hook.finish();
  motions.push(t=>cart.position.x=Math.sin(.6*t)*2.1);
  // A rack of stock, tool board, and drill with moving quill.
  const X=width/2-1.48;
  for(const d of [-1,1])box(X+d*1.04,1.12,-1.48,.094,2.24,.75,steel);
  for(let j=0;j<4;j++){
    box(X,.24+j*.58,-1.41,2.13,.089,1,steel);
    for(let i=0;i<=j+2;i++)pipe([X-.86+i*.27,.408+j*.58,-1.66],[X-.86+i*.27,.408+j*.58,-.91],.118,i%2?ivory:yellow);
  }
  box(X-3.02,1.45,-1.72,2.93,1.62,.11,dark);
  for(let j=0;j<8;j++){
    const xx=X-4.18+j*.33;
    hoop(xx,1.94,-1.59,.188,.046,ivory,'z');
    box(xx,1.66,-1.59,.048,.46+.044*j,.068,ivory);
    box(xx,1.41-.025*j,-1.59,.086,.2,.08,red);
  }
  box(3.21,.13,-.97,1.25,.25,1.12,paint);
  pipe([3.56,.18,-.97],[3.56,2.18,-.97],.095,ivory);
  box(3.24,2.09,-.97,1.09,.38,.53,paint);
  box(3.16,.83,-.97,.94,.13,.61,steel);
  const [quill,drill]=axis(2.98,1.88,-.97,'Quill');
  drill.pipe([0,.27,0],[0,-.31,0],.14,dark);
  drill.pipe([0,-.31,0],[0,-.72,0],.038,ivory);drill.finish();
  motions.push(t=>quill.position.y=1.77+.151*Math.cos(1.62*t));
  if(air){
    // Sectioned radial engine on a three-point service cradle.
    for(const s of [-1,1])bar([s*1.14,.06,-1.5],[0,1.33,-1.31],.124,red);
    box(0,.1,-1.19,2.55,.18,.84,steel);
    pipe([0,1.26,-1.52],[0,1.26,-.64],.45,paint);
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9;
      const pt=(r,z)=>[r*Math.sin(a),1.26+r*Math.cos(a),z];
      pipe(pt(.32,-.96),pt(.99,-.96),.147,dark);
      for(let j=0;j<7;j++)pipe(pt(.51+j*.068,-.96),pt(.537+j*.068,-.96),.191,steel);
      pipe(pt(.37,-.764),pt(.96,-.764),.028,ivory);
      pipe(pt(1,-.96),pt(1.08,-.96),.173,red);
    }
    const [rotor,hub]=axis(0,1.26,-.51,'Service crank');
    hub.hoop(0,0,0,.62,.129,yellow,'z');
    for(let j=0;j<3;j++)hub.pipe([0,0,0],[Math.cos(j*2.094)*.31,Math.sin(j*2.094)*.31,0],.041,ivory);
    hub.finish();motions.push(t=>rotor.rotation.z=-t*1.64);
  }
  const a=air?-5.16:-2.06;
  for(const dx of [-1.34,1.34])box(a+dx,.45,-1,.89,.87,.96,paint);
  box(a,.91,-1,3.92,.17,.98,steel);
  box(a-1.52,1.29,-1,.82,.79,.92,paint);
  box(a+1.53,1.2,-1,.51,.5,.75,paint);
  const [spindle,lathe]=axis(a,1.37,-1,'Lathe spindle');
  lathe.pipe([-1.26,0,0],[1.55,0,0],.132,ivory);
  lathe.pipe([-1.12,0,0],[-.83,0,0],.329,dark);
  for(let j=0;j<3;j++)lathe.pipe([-1.14,.31*Math.cos(j*2.094),.31*Math.sin(j*2.094)],[-.78,.31*Math.cos(j*2.094),.31*Math.sin(j*2.094)],.067,yellow);
  lathe.finish();
  const [slide,feed]=axis(a,.97,-.59,'Lathe carriage');
  feed.box(0,0,0,.51,.4,.32,paint);feed.hoop(0,-.03,.22,.33,.064,red,'z');feed.finish();
  motions.push(t=>{spindle.rotation.x=t*3.4;slide.position.x=a+.29+.84*Math.sin(t*.59)});
  // A shaded task lamp over the headstock.
  pipe([a-1.72,1.44,-1.34],[a-1.72,2.17,-1.34],.048,dark);
  pipe([a-1.72,2.17,-1.34],[a-.85,2.29,-1.12],.051,steel);
  kit.oval(a-.85,2.19,-1.12,.51,.29,.45,paint);
  kit.oval(a-.85,2.1,-1.12,.38,.16,.29,ivory);
  kit.finish();
  crew.push(watch(bay,air?-3.35:-.2,2.18,0,-.07,'mechanic',1.33));
}
