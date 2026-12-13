import {fittings} from '../props/shipInteriors.js';

const iron='#285265',steel='#668796',black='#102938',ivory='#ffe9be',gold='#ffae3c',red='#bc422b',jade='#348479';

// One crank per cylinder. Compute the crosshead from the crank pin so the
// connecting rod stays the same length even at quarter turn.
export function buildReciprocating(root,k,{x,y,w,h,u,key},motions){
  const scene=root.getScene(),{box,bar,pipe,hoop}=k;
  const count=key==='tug'?2:key==='coaster'?3:4;
  const color=key==='tug'?red:key==='coaster'?jade:steel;
  const spacing=w*.7/count,r=Math.min(spacing*.275,h*.123),axis=y+.216*h;
  function mobile(name,draw){
    const part=new BABYLON.TransformNode(name,scene);
    part.parent=root;
    const tools=fittings(scene,part,name);
    draw(tools);tools.finish();return part;
  }
  box(x,y+.051*h,-u,w*.913,.095*h,1.52*u,steel);
  pipe([x-.47*w,axis,-1.23*u],[x+.47*w,axis,-1.23*u],.06*h,gold);
  for(let i=0;i<count;i++){
    const cx=x+(i-(count-1)*.5)*spacing,rodLength=.321*h;
    const neck=axis+rodLength;
    const wheel=mobile('Crank '+i,m=>{
      m.hoop(0,0,0,r*2.39,r*.27,iron,'z');
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        m.bar([0,0,0],[Math.cos(a)*r*1.21,Math.sin(a)*r*1.21,0],.083*r,steel);
      }
      m.pipe([0,0,-.16*u],[0,0,.137*u],.274*r,gold);
      m.pipe([r,0,0],[r,0,.268*u],.143*r,red);
    });
    wheel.position.set(cx,axis,-.685*u);
    const rod=mobile('Connecting rod '+i,m=>{
      m.box(0,rodLength/2,0,.265*r,rodLength,.158*u,ivory);
      for(const d of [0,rodLength])m.hoop(0,d,0,.345*r,.126*r,gold,'z');
    });
    const slider=mobile('Crosshead '+i,m=>{
      m.pipe([0,0,0],[0,.219*h,0],.102*r,steel);
      m.box(0,0,0,1.16*r,.296*r,.18*u,red);
      m.box(0,.201*h,0,r*1.48,.46*r,.26*u,ivory);
    });
    motions.push(t=>{
      const a=t*(key==='tug'?2.31:3.47)+i*2*Math.PI/count;
      const dx=r*Math.cos(a),dy=r*Math.sin(a);
      wheel.rotation.z=a;
      rod.position.set(cx+dx,axis+dy,-.421*u);
      rod.rotation.z=Math.asin(dx/rodLength);
      slider.position.set(cx,axis+dy+Math.sqrt(rodLength**2-dx**2),-.412*u);
    });
    box(cx,neck+.178*h,-1.21*u,r*2.42,.321*h,1.08*u,color);
    for(const s of [-1,1]){
      const px=cx+s*r*1.11;
      pipe([px,y+.08*h,-.84*u],[px,neck+.247*h,-.84*u],.099*r,steel);
      box(px,neck+.18*h,-.412*u,r*.367,.266*h,.41*u,iron);
      for(let j=0;j<4;j++)box(px,neck+(.068+.067*j)*h,-.17*u,.46*r,.127*r,.146*u,gold);
    }
    box(cx,y+.87*h,-.82*u,2.77*r,.043*h,1.28*u,black);
    pipe([cx,y+.84*h,-1.28*u],[cx,y+.92*h,-1.28*u],.23*r,gold);
  }
  pipe([x-.393*w,y+.92*h,-1.28*u],[x+.41*w,y+.92*h,-1.28*u],.159*r,gold);
  for(const s of [-1,1]){
    const px=x+s*.405*w;
    bar([px,y+.09*h,-1.18*u],[px,y+.92*h,-1.18*u],.107*r,red);
    for(const off of [-1,1])bar([px+off*r*.47,y,-.28*u],[px+off*r*.47,axis+.42*h,-.28*u],.048*r,gold);
    for(let i=0;i<10;i++)box(px,y+h*(.07+i*.061),-.275*u,r,.089*r,.079*u,ivory);
  }
}

// A belt drive and two pulleys of different radii. The marks on the belt
// and the spokes turn at a common rim speed in the workshop and winch room.
export function beltDrive(root,k,{x,y,w,h,u,winch},motions){
  const scene=root.getScene(),r=Math.min(h*.26,w*.16),gap=w*.252;
  const level=y+h*.416;
  const radius=[r*.54,r];
  const tilt=Math.asin((radius[1]-radius[0])/(gap*2));
  k.box(x,y+.059*h,-u,w*.91,h*.095,u*1.7,steel);
  for(const s of [-1,1]){
    const center=x+s*gap,rad=radius[(s+1)/2];
    k.box(center,y+.208*h,-1.15*u,rad*1.61,h*.32,u,iron);
    k.pipe([center,level,-1.88*u],[center,level,-.52*u],rad*.82,s>0?jade:red);
    for(let i=0;i<8;i++){
      k.hoop(center,level,-u*(.65+i*.156),1.68*rad,.065*u,s>0?gold:steel,'z');
    }
    for(const dir of [-1,1]){
      k.bar([center+dir*rad,y+.13*h,-.47*u],[center,level,-.47*u],.075*rad,gold);
      k.box(center+dir*rad,y+.12*h,-.52*u,.37*rad,.08*h,.72*u,jade);
    }
    const hub=new BABYLON.TransformNode('Belt pulley',scene);
    hub.parent=root;hub.position.set(center,level,-.415*u);
    const rim=fittings(scene,hub,'Driven wheel');
    rim.hoop(0,0,0,rad*1.93,.11*rad,ivory,'z');
    for(let j=0;j<7;j++){
      const a=j*2*Math.PI/7;
      rim.bar([0,0,0],[Math.cos(a)*rad,Math.sin(a)*rad,0],.059*rad,j?steel:gold);
    }
    rim.pipe([0,0,-.116*u],[0,0,.129*u],.198*rad,red);
    rim.finish();
    motions.push(t=>{hub.rotation.z=(winch?Math.sin(.78*t)*4.54:t*2.7)*r/rad});
    k.bar([x-gap-Math.sin(tilt)*radius[0],level+s*Math.cos(tilt)*radius[0],-.39*u],
      [x+gap-Math.sin(tilt)*r,level+s*Math.cos(tilt)*r,-.39*u],.058*r,gold);
  }
  const lamp=new BABYLON.TransformNode('Load indicator',scene);
  lamp.parent=root;lamp.position.set(x,level+h*.337,-.52*u);
  const indicator=fittings(scene,lamp,'Indicator needle');
  indicator.bar([0,0,0],[0,.078*h,0],.016*h,red);indicator.finish();
  k.pipe([x,level+h*.337,-u],[x,level+h*.337,-.65*u],.097*h,ivory);
  motions.push(t=>{lamp.rotation.z=1.13*Math.sin(.78*t)});
  if(winch){
    k.pipe([x+gap+r,y+.12*h,-u],[x+gap+r,y+.86*h,-u],.046*u,gold);
    const marker=new BABYLON.TransformNode('Tow line marker',scene);
    marker.parent=root;
    const mark=fittings(scene,marker,'Splice');mark.box(0,0,0,.166*u,.218*u,.17*u,red);mark.finish();
    motions.push(t=>marker.position.set(x+gap+r,y+h*(.48+.32*Math.sin(.78*t)),-u));
  }
}
