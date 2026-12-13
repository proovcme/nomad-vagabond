import {fittings,plaque} from '../props/shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';

const iron='#173341',steel='#49757a',ivory='#ffedbd',red='#b83b27',brass='#e9a43c';
export function duty(person,x1,x2,t){
  const walk=(x2-x1)/1.08,half=walk+3.26;
  const phase=t%(half*2),back=phase>=half,u=phase%half;
  const d=Math.min(u,walk)*1.08;
  const turn=Math.min(1,Math.max(0,(u-walk)*1.8));
  const away=Math.min(1,Math.max(0,(u-half+.58)*1.73));
  const walking=Math.min(1,Math.max(0,Math.min(u,walk-u)*6));
  person.root.position.x=back?x2-d:x1+d;
  person.root.rotation.y=(back?-1:1)*Math.PI*.5*(1+turn+away);
  poseGroundCrew(person,t,walking,walking<.15,{travel:d,crouch:.4*turn*(1-away),
    lookDown:turn*.38,lean:.18*turn});
}

export function watch(root,a,b,y,z,job,phase){
  const person=buildGroundCrew(root,'Watch '+job+' '+a,Math.floor(Math.abs(a))%4,job);
  person.root.position.set(a,y,z);
  return t=>duty(person,a,b,t+phase);
}

export function tanks(root,x,y,w,h,u=1){
  const scene=root.getScene(),B=BABYLON,k=fittings(scene,root,'Service tank frames');
  const liquids=[];
  const base=y+h*.065;
  const state={water:.78,goal:.78,fuel:.72};
  for(let i=0;i<2;i++){
    const X=x+(i-.5)*w*.48,wide=w*.45;
    k.box(X,y+h*.46,-u,wide,.87*h,u,steel);
    k.box(X,y+h*.45,-.462*u,wide*.93,.79*h,.105*u,iron);
    const liquid=new B.TransformNode(i?'Fuel oil':'Water ballast',scene);
    liquid.parent=root;liquid.position.set(X,base,-.355*u);
    const fluid=fittings(scene,liquid,'Liquid column');
    fluid.box(0,.381*h,0,wide*.896,.762*h,.082*u,i?'#b86223':'#258997');
    fluid.box(0,.764*h,.065*u,wide*.891,.025*h,.045*u,i?brass:'#a9f6ec');fluid.finish();
    liquids.push(liquid);
    for(let j=0;j<=10;j++)k.box(X-wide*.346,base+.075*h*j,-.229*u,wide*(j%2?.055:.13),.011*h,.047*u,ivory);
    for(const s of [-1,1])k.pipe([X+wide*.43*s,base,-.21*u],[X+wide*.43*s,y+.86*h,-.21*u],.019*h,brass);
    const lh=Math.min(.184*h,wide*.19);
    plaque(scene,root,'Tank label',i?'ТОПЛИВО':'БАЛЛАСТ',[X,y+.86*h,-.105*u],0,lh*4.74,lh);
  }
  k.finish();
  const pump=new B.TransformNode('Transfer pump',scene);pump.parent=root;
  pump.position.set(x,y+.39*h,-.11*u);
  const impeller=fittings(scene,pump,'Pump impeller');
  impeller.hoop(0,0,0,.191*h,.032*h,red,'z');
  for(let i=0;i<6;i++)impeller.bar([0,0,0],[.09*h*Math.cos(i*Math.PI/3),.09*h*Math.sin(i*Math.PI/3),0],.011*h,ivory);
  impeller.finish();
  return Object.assign(state,{toggle(){this.goal=this.goal===0?.97:0},update(dt){
    const step=Math.max(-dt*.173,Math.min(dt*.173,this.goal-this.water));
    this.water+=step;pump.rotation.z+=step*42;
    liquids[0].scaling.y=Math.max(.001,this.water);liquids[1].scaling.y=this.fuel;
  }});
}

// Low-voltage service bank. Lamps show each charging stage.
export function bank(root,k,x,y,w,h,u,motions){
  const scene=root.getScene();
  k.box(x,y+.48*h,-u,w*.982,h*.92,1.15*u,iron);
  for(let i=0;i<6;i++){
    const px=x+w*(i-2.5)*.148;
    k.box(px,y+.34*h,-.46*u,.134*w,h*.5,.39*u,i%2?steel:'#347b72');
    for(let j=0;j<4;j++)k.box(px,y+h*(.19+j*.08),-.23*u,.087*w,h*.033,.078*u,iron);
    for(const s of [-1,1])k.pipe([px+s*w*.039,y+.57*h,-.45*u],[px+s*w*.039,y+.69*h,-.45*u],.033*h,s>0?red:ivory);
    const lamp=new BABYLON.TransformNode('Charge '+i,scene);
    lamp.parent=root;lamp.position.set(px,y+h*.778,-.31*u);
    const lights=fittings(scene,lamp,'Panel indicator');
    lights.box(0,0,0,w*.102,h*.091,.136*u,i>3?'#7ee2ab':brass);lights.finish();
    motions.push(t=>lamp.setEnabled((t*1.61)%8>i));
  }
  k.pipe([x-.42*w,y+.68*h,-.45*u],[x+.42*w,y+.68*h,-.45*u],h*.024,brass);
}

export function ballastButton(button,tank,focus){
  button.hidden=false;
  button.onclick=()=>{focus();tank.toggle()};
  return ()=>{
    const text=(tank.goal===0?'Заполнить':'Слить')+' · '+Math.round(tank.water*100)+'%';
    if(button.textContent!==text)button.textContent=text;
    button.title='Водяной балласт. Топливо '+Math.round(tank.fuel*100)+'%';
  };
}
