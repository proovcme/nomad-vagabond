import {node,kit,engine,hull,rail,consoleDesk,iron,sand,sea,red,ink,gold,rust} from '../park/eastKit.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {shine} from '../under/town.js';
import {smooth} from '../rail/dispatch.js';
const sides=[-1,1];
export function express(parent,views,owned){
  const body=node(parent,'Ночной экспресс'),cabin=node(body,'Будка машиниста',-6,1.3,0);
  const c=kit(cabin,'Контроллер'),shelter=node(body,'Бронепояс'),cover=kit(shelter,'Кожухи');
  const controls=consoleDesk(c,0,0,0,['СКОРОСТЬ','ДИЗЕЛЬ','СЕТЬ']);
  cabin.rotation.y=Math.PI/2;c.finish();
  const g=kit(body,'Силовой поезд'),lights=kit(body,'Путевые фары');
  for(let i=0;i<4;i++){
    const x=i*15.3;
    g.rounded(x,.28,0,14.7,.87,4.52,ink);
    g.box(x,.83,0,14.54,.21,4.56,red);
    for(const s of sides){
      for(const d of sides){
        const a=x+s*4.65;
        g.pipe([a,-.27,d*1.6],[a,-.27,d*2.15],.94,iron);
        g.hoop(a,-.27,d*2.16,1.59,.097,gold,'z');
        g.pipe([a,-.27,d*2.16],[a,-.27,d*2.29],.28,rust);
      }
      g.bar([x-6,-.27,2.32*s],[x+6,-.27,2.32*s],.12,red);
      g.bar([x-7.22,1.25,2.03*s],[x+7.22,1.25,2.03*s],.114,gold);
    }
    if(i<3)g.pipe([x+6.9,.26,0],[x+8.29,.26,0],.33,rust);
    if(i===2){
      g.pipe([x-5.7,2.69,0],[x+5.7,2.69,0],1.79,sea);
      for(const d of sides)g.oval(x+5.7*d,2.69,0,2.61,3.55,3.55,sea);
      for(let j=-2;j<=2;j++)g.hoop(x+2.55*j,2.69,0,3.61,.14,sand);
      g.pipe([x,4.2,0],[x,4.83,0],.73,red);
    }else{
      const shift=i===0?2:0;
      engine(g,x+shift,.94,0,i===0?7:10);
      cover.rounded(x+shift,4.74,0,14.2-shift*2,.63,4.66,sea);
      for(const s of sides){
        const wall=s>0?cover:g;
        wall.box(x+shift,2.33,s*2.12,14-shift*2,2.88,.18,sea);
        for(let j=-4+shift;j<=4-shift;j++){
          wall.box(x+shift+j*1.39,3.87,s*2.13,1.21,.95,.18,ink);
          wall.box(x+shift+j*1.39,2.31,s*2.24,1.22,1.34,.16,iron);
          for(let k=0;k<6;k++)wall.box(x+shift+j*1.39,1.82+k*.19,s*2.33,1.14,.083,.05,ink);
          lights.box(x+shift+j*1.39,3.83,s*2.24,.98,.59,.07,sand);
        }
      }
      for(const d of sides)g.box(x+shift+d*(6.96-shift),2.71,0,.26,3.59,4.31,ink);
    }
  }
  g.box(-5.36,1.01,0,4,.51,4.27,sea);
  cover.rounded(-5.12,4.62,0,4.64,.52,4.72,sea);
  for(const s of sides){
    for(const x of [-7,-4.95,-3.22])g.pipe([x,1,s*2],[x,4.57,s*2],.085,gold);
    g.pipe([-7.75,1.28,s*1.64],[-7.12,1.28,s*1.64],.34,ink);
    lights.pipe([-7.84,1.28,s*1.64],[-7.75,1.28,s*1.64],.29,sand);
  }
  const rotor=node(body,'Маховик',16,2.28,0),wheel=kit(rotor,'Полюса');
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;wheel.bar([0,0,0],[0,1.82*Math.sin(a),1.82*Math.cos(a)],.098,gold);
  }
  wheel.hoop(0,0,0,3.65,.23,red);wheel.finish();
  for(let j=0;j<6;j++)g.hoop(17+j*.48,2.28,0,2.64,.23,rust);
  const mat=g.finish().material;cover.finish();
  const glow=shine(lights.finish(),'Ночной ход',3,1.92,.53,owned);
  installLiftPropellers(body,[0,15.3,30.6,45.9].map(x=>({x,y:-.54,offset:6.62,radius:4.03,anchorY:0,anchorZ:1.9})),{blade:mat,mount:mat},{cowled:true});
  views.nightTrain=[body,[20,2,0],[-26,18,-54]];
  views.trainCab=[cabin,[0,.62,-3],[0,1.68,1.65]];
  views.trainCut=[body,[16,2,0],[17,7,14]];
  const contact=node(parent,'Силовой кабель'),wire=kit(contact,'Штепсель');
  wire.pipe([0,.31,0],[0,.31,14],.21,ink);
  for(const z of [1,12])wire.pipe([0,.31,z],[0,.31,z+.64],.29,gold);
  wire.finish();
  return (s,id,t)=>{
    const a=s.station.p,b=s.net.rows[s.to].p;
    const u=s.moving?s.x/s.length:0,q=smooth(Math.min(u,1-u)*7);
    const yaw=Math.atan2(b.z-a.z,a.x-b.x)*q;
    body.rotation.y=yaw;
    body.position.set(a.x+(b.x-a.x)*u-19,a.y+(b.y-a.y)*u+1.8+q*198,a.z+(b.z-a.z)*u-30);
    contact.position.set(a.x-4,a.y,a.z-29);
    contact.setEnabled(s.latched);
    shelter.setEnabled(id!=='trainCut');
    glow.emissiveColor.set(s.motor?3:.27,s.motor?1.8:.13,.21);
    rotor.rotation.x+=s.rpm*t*16;
    controls(s.speed/100,s.rpm,s.load/50);
  };
}
