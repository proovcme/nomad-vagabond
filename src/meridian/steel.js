import {forge} from '../refit/patina.js';
import {plaque} from '../props/shipInteriors.js';
export const steel='#20333e',black='#152329',red='#a03829',green='#276361',gold='#e3973b',cream='#efcf94',light='#ffde8a';
export function node(scene,parent,name,x=0,y=0,z=0){
 const n=new BABYLON.TransformNode(name,scene);n.parent=parent;n.position.set(x,y,z);return n;
}
export function emissive(mesh,power=.67){
 const B=BABYLON,m=new B.StandardMaterial('Лампы накаливания',mesh.getScene());
 m.disableLighting=true;m.emissiveColor.setAll(power);mesh.material=m;return mesh;
}
export function post(scene,base,x,name){
 const root=node(scene,base,name,x);
 const f=forge(scene,root,'Переходный мост');
 f.box(0,-1.16,9,12.12,2.25,18.3,steel);
 for(let i=0;i<38;i++)f.box(0,-.061,.235+i*.47,11.8,.12,.459,i%2?'#97603e':'#8c5734');
 for(const s of [-1,1]){
  const u=s*5.52;
  for(let i=0;i<10;i++)f.pipe([u,0,i*1.94],[u,1.08,i*1.94],.059,green);
  for(const h of [.46,1.04])f.pipe([u,h,0],[u,h,17.92],.054,gold);
  for(let j=0;j<3;j++){
   const v=1+j*6.92;
   f.pipe([u,-1,v],[u,5,v],.169,steel);
   f.bar([u,4,v],[u*.83,4.87,v],.11,gold);
   f.pipe([u,4.77,v],[u*.74,4.77,v],.09,green);
   f.oval(u*.77,4.48,v,.49,.58,.49,light);
   f.oval(u*.77,4.71,v,.92,.19,.92,steel);
  }
  for(const v of [3.4,6.45,12]){f.pipe([u*.79,0,v],[u*.79,1.31,v],.52,red);f.hoop(u*.79,1.26,v,1.07,.06,steel,'y')}
  f.bar([s*4.55,-.02,17.82],[s*4.55,3.8,17.82],.1,green);
  f.box(s*4.54,3.63,17.86,1.8,.79,.19,steel);
  f.bar([s*5.6,1,17.67],[s*1.67,1,17.67],.056,gold);
 }
 plaque(scene,root,'Указатель',name,[4.54,3.63,17.744],Math.PI,1.74,.676,green);
 f.case(0,.39,15.92,3.5,.85,1.33,green);
 f.case(0,.87,15.91,3.65,.19,1.46,steel);
 const hands=[];
 for(let j=-1;j<2;j++){
  const u=j*.63;
  f.pipe([u,.91,15.91],[u,1.3,15.91],.044,cream);
  f.pipe([u,1.3,15.8],[u,1.3,16],.209,steel);
  f.pipe([u,1.3,15.76],[u,1.3,15.82],.164,cream);
  for(let i=0;i<9;i++){
   const a=i/2-2;
   f.box(u+.132*Math.sin(a),1.3+.132*Math.cos(a),15.741,.016,.029,.012,black);
  }
  const hand=node(scene,root,'Стрелка',u,1.3,15.72);
  const a=forge(scene,hand,'Латунь');a.bar([0,-.021,0],[0,.124,0],.011,red);a.finish();hands.push(hand);
 }
 for(const s of [-1,1]){
  f.pipe([s*1.41,.84,15.99],[s*1.39,1.24,15.7],.039,gold);
  f.oval(s*1.39,1.24,15.7,.17,.17,.17,s<0?red:gold);
 }
 f.finish();
 return (l,c,r)=>{hands[0].rotation.z=l;hands[1].rotation.z=c;hands[2].rotation.z=r};
}
export function signal(scene,parent,x,y,z){
 const n=node(scene,parent,'Путевой семафор',x,y,z),f=forge(scene,n,'Стойка');
 f.pipe([0,0,0],[0,6.9,0],.131,cream);
 for(let h=0;h<6;h+=1.2)f.pipe([0,h,0],[0,h+.5,0],.14,black);
 f.case(0,6,0,.81,1.79,.65,black);f.finish();
 const arm=node(scene,n,'Крыло',0,6,-.41),g=forge(scene,arm,'Семафор');
 g.box(1.45,0,0,2.89,.44,.139,red);g.box(2.17,0,0,.46,.447,.148,cream);g.finish();
 const lamps=[0,1].map(i=>{
  const l=forge(scene,n,'Линза');l.oval(0,6.51-i*.97,-.32,.52,.52,.32,i?'#40ff96':'#ff4126');return emissive(l.finish(),1.7)
 });
 return open=>{arm.rotation.z=open?-.85:0;lamps[0].setEnabled(!open);lamps[1].setEnabled(open)};
}
