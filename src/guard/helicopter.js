import {kit,node,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {buildGroundCrew} from '../props/groundCrew.js';
import {clamp} from '../rail/dispatch.js';

// Experimental airborne lookout. A centrifugal governor maintains rotor
// speed. Collective changes thrust, the pilot can hold or descend unpowered.
export class Lookout{
  rpm=0;height=0;speed=0;angle=0;offset=0;drift=0;motor=false;mode='hold';target=0;fuel=0;
  command(k,stock){
    if(k==='engine'){
      if(!this.fuel&&stock.fuel){stock.fuel--;this.fuel=194}
      this.motor=!this.motor&&!!this.fuel;
    }
    if(['rise','hover','land'].includes(k)){
      this.mode=k;this.target=k==='rise'?115:k==='land'?0:this.height;
    }
  }
  step(h,wind){
    if(this.motor){
      this.fuel=Math.max(0,this.fuel-h);
      if(!this.fuel)this.motor=false;
    }
    const rpm=this.motor?1:this.height>0?.68:0;
    this.rpm+=(rpm-this.rpm)*(1-Math.exp(-h*.56));
    this.angle=(this.angle+h*this.rpm*17)%(Math.PI*2);
    const aim=clamp((this.target-this.height)*.68,-3.9,6.6);
    const collective=clamp(1+(aim-this.speed)*.18,.54,1.35);
    const a=9.81*(this.rpm*this.rpm*collective-1);
    this.speed=clamp(this.speed+h*a,-5.7,7.3);
    this.height=Math.max(0,this.height+h*this.speed);
    this.drift+=h*(wind*.17-this.offset*.44-this.drift*.92);
    this.offset+=h*this.drift;
    if(!this.height){this.speed=0;this.offset=this.drift=0}
  }
}
export function helicopter(parent,views){
  const base=node(parent,'Наблюдательная площадка',-49,61.61,-.95);
  const pad=kit(base,'Посадочный круг');
  pad.hoop(0,.026,0,12.4,.15,sand,'y');
  for(const z of [-1,1])pad.box(0,.02,z*1.71,4.2,.036,.36,sand);
  pad.box(0,.02,0,.33,.041,3.32,sand);pad.finish();
  const root=node(base,'ЦАГИ 1-ЭА'),g=kit(root,'Сварная ферма'),rotors=[];
  for(const s of [-1,1]){
    for(const z of [-1,1]){
      g.bar([s*4.68,1.28,z*.17],[0,2.52,z*.61],.043,sea);
      g.bar([s*4.68,1.28,z*.17],[0,.91,z*.61],.05,ink);
      for(let j=0;j<5;j++){
        const pt=(i,upper)=>[s*.914*i,upper?2.52-i*.243:.91+i*.073,z*(.61-i*.086)];
        g.bar(pt(j,j%2),pt(j+1,(j+1)%2),.031,iron);
        g.bar(pt(j,0),pt(j,1),.027,sea);
      }
      g.bar([s*1.28,.39,z*1.32],[s*.76,1.58,z*.46],.056,iron);
      g.bar([s*1.28,.39,z*1.32],[s*1.71,1.81,z*.46],.049,ink);
      g.hoop(s*1.28,.39,z*1.32,.68,.112,ink,'z');
      g.pipe([s*1.28,.39,z*1.27],[s*1.28,.39,z*1.36],.19,iron);
      const r=node(root,'Рулевой винт',s*4.7,1.28,z*.47),p=kit(r,'Лопасти');
      p.box(0,0,0,1.52,.115,.045,sand);p.box(0,0,0,.115,1.52,.045,gold);
      p.pipe([0,0,-.12],[0,0,.12],.11,red);p.finish();rotors.push(r);
    }
    g.pipe([0,1.68,s*.32],[0,1.68,s*1.08],.39,ink);
    g.pipe([s*4.7,1.28,-.48],[s*4.7,1.28,.48],.098,iron);
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9;
      g.pipe([0,1.68,s*.84],[.63*Math.cos(a),1.68+.63*Math.sin(a),s*.84],.109,iron);
    }
    g.bar([0,3.62,0],[0,1.4,1.23*s],.076,rust);
    g.bar([0,3.62,0],[1.73*s,1.41,0],.061,sea);
  }
  g.pipe([0,1.58,0],[0,4.09,0],.136,iron);
  g.box(-1.65,1.47,0,1.46,.17,1.17,sea);
  g.box(-2.39,1.76,0,.15,.73,1.12,red);
  g.box(-1.24,2.03,0,.12,1,.65,rust);
  g.finish();
  const head=node(root,'Четырёхлопастный винт',0,4.12,0),p=kit(head,'Полотно');
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    p.box(Math.cos(a)*2.77,0,Math.sin(a)*2.77,5.25,.069,.29,sand,-a);
    p.box(Math.cos(a)*5.35,0,Math.sin(a)*5.35,.27,.078,.31,red,-a);
  }
  p.pipe([0,-.17,0],[0,.21,0],.32,gold);p.finish();
  const pilot=buildGroundCrew(root,'Наблюдатель',1,'driver',{seated:true,character:'plan'});
  pilot.root.position.set(-1.67,.82,0);pilot.root.rotation.y=-Math.PI*.5;
  views.heli=[root,[0,1.77,0],[-8,4.87,10]];
  views.heliCab=[root,[-9,1.25,0],[-1.88,2.39,0]];
  return (a,id)=>{
    root.position.set(a.offset,a.height,0);root.rotation.z=-a.drift*.037;
    head.rotation.y=a.angle;rotors.forEach((v,i)=>v.rotation.z=a.angle*(i%2?4:-4));
    pilot.root.setEnabled(id!=='heliCab');
  };
}
