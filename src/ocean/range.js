import {node,kit,ink,iron,red,sand,gold,sea,glass,rust} from '../park/eastKit.js';
import {trackCentre,tower,hangar,pi} from './expedition.js';

export function grounds(root){
  const k=kit(root,'Опытная дорога · лоток и эстакада');
  for(const [c,r,n,slope,d] of [[trackCentre,123,128,0,2.77],[tower,38,432,.083,1.32]]){
    const step=(slope?12:2)*pi/n;
    const at=(i,offset,y)=>[c.x-(r+offset)*Math.sin(i*step),c.y-d+i*step*r*slope+y,c.z-(r+offset)*Math.cos(i*step)];
    for(let i=0;i<n;i++){
      const m=at(i+.5,0,-.27);
      k.box(...m,r*step*1.04,slope?.76:.53,slope?6:3.72,iron,(i+.5)*step);
      for(const s of [-1,1]){
        const v=s*(slope?2.91:1.55);
        k.bar(at(i,v,.66),at(i+1,v,.66),slope?.14:.43,slope?sand:gold);
        if(slope)k.bar(at(i,v,0),at(i,v,.68),.083,red);
        else k.bar(at(i,v,0),at(i+1,v,0),.61,sea);
      }
      if(!(i%8)){
        k.bar(at(i,0,-1),at(i,0,-12),1.6,ink);
        if(slope){
          k.bar(at(i,0,-1),at(i,-23,-7),1.01,rust);
          k.bar(at(i,0,-11),at(i,-23,-6),.5,iron);
        }else{
          k.oval(...at(i,0,-12),11,3,7,sea);
          k.hoop(...at(i,0,-14),8,.5,gold,'y');
          k.bar(at(i,0,-12),at(i+4,0,-1),.59,red);
          k.bar(at(i,0,-12),at(i-4,0,-1),.59,red);
        }
      }
    }
  }
  const {x,y,z}=tower;
  k.pipe([x,y-32,z],[x,y+133,z],17,sea);
  for(let i=0;i<=6;i++){
    const u=y+i*19.82;
    k.pipe([x,u-2,z],[x,u+2,z],24,iron);
    k.pipe([x,u+2,z],[x,u+3,z],24.5,sand);
    for(let j=0;j<28;j++){
      const a=pi*j/14;
      k.box(x+24*Math.sin(a),u,z+24*Math.cos(a),3,2.5,.57,j%3?glass:gold,a);
    }
  }
  k.pipe([x,y+119,z],[x,y+119,z-38],2.7,rust);
  k.oval(x,y+143,z,56,19,56,sand);k.hoop(x,y+142,z,56,2,red,'y');
  k.pipe([x,y+152,z],[x,y+190,z],.41,ink);
  for(const c of [tower,hangar]){
    k.pipe([c.x,c.y-13,c.z],[c.x,c.y-1,c.z],c===tower?42:60,iron);
    k.hoop(c.x,c.y-1,c.z,c===tower?78:113,.83,red,'y');
    k.oval(c.x,c.y-13,c.z,59,15,59,rust);
    for(let j=0;j<10;j++){
      const t=pi*j*.2;
      k.box(c.x+26*Math.cos(t),c.y-22,c.z+26*Math.sin(t),14,.4,2,gold,-t);
    }
  }
  k.finish();
}
export function below(root,s){
  const school=node(root,'Нижнее течение'),k=kit(school,'Облачные киты');
  for(const [x,y,z,l] of [[0,0,0,1],[32,-10,32,.69],[-31,-8,-38,.81],[32,5,-12,.34]]){
    k.oval(x,y,z,47*l,10*l,11*l,iron);k.oval(x-3*l,y-1.6*l,z,39*l,8*l,10*l,sand);
    k.oval(x+19*l,y,z,22*l,4*l,5*l,iron);
    for(const d of [-1,1]){
      k.oval(x+28*l,y,z+d*4*l,6*l,1*l,13*l,sea);
      k.oval(x-4*l,y-2*l,z+d*7*l,5*l,1.5*l,12*l,sea);
      k.oval(x-14*l,y+.1*l,z+d*4.44*l,l,l,l,gold);
    }
  }
  k.finish();
  const mark=node(school,'Радиометка',0,5),m=kit(mark,'Буй');m.box(0,0,0,2,1.4,1.5,red);m.pipe([0,0,0],[0,4,0],.07,gold);m.finish();
  const wreck=node(root,'Караван · Ландыш'),w=kit(wreck,'Аврал');
  w.oval(-32,-7,0,62,11,12,iron);w.box(-29,-3,0,47,3,9,rust);
  for(let j=0;j<3;j++)w.box(-24-7*j,0,0,6,6,7,red);
  w.box(-50,0,0,6,6,8,sand);w.box(-50,1,0,6.2,1,8.2,glass);
  w.bar([-51,3,0],[-46,16,2],.18,iron);w.oval(-46,16,2,.81,1,.81,gold);
  for(const d of [-1,1])w.oval(-12,-2,d*7,7,1.36,2.2,gold);
  w.finish();wreck.rotation.z=.23;
  const mines=[];
  return ()=>{
    for(const [a,b] of [[s.whale,school],[s.wreck,wreck]])b.position.set(a.x,a.y,a.z);
    school.rotation.y=s.whale.yaw;school.rotation.z=.084*Math.cos(s.time*.65);mark.setEnabled(!!s.tags);
    while(mines.length<s.mines.length){
      const o=node(root,'Мина'),f=kit(o,'Гальванический шар');
      f.oval(0,0,0,3.8,3.8,3.8,ink);f.hoop(0,0,0,3.83,.21,red,'y');
      for(const d of [-1,1])f.bar([d,0,0],[2*d,2,0],.24,sand);
      f.pipe([0,0,0],[0,-21,0],.052,ink);f.finish();mines.push(o);
    }
    mines.forEach((v,i)=>{const a=s.mines[i];v.setEnabled(!!a);if(a)v.position.set(a.x,a.y,a.z)});
  };
}
