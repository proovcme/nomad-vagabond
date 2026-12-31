import {forge} from './patina.js';
import {deck} from '../content/cruiserHull.js';
import {basketPose,wheel} from './handling.js';
import {shafts,davit,starboard} from './passage.js';
import {plaque} from '../props/shipInteriors.js';

const iron='#17313b',teal='#236474',wood='#994c2a',gold='#e6ac50',ivory='#fff1cc',red='#b03921',steel='#769495';
function pivot(parent,name){
 const m=new BABYLON.TransformNode(name,parent.getScene());m.parent=parent;return m;
}
function rim(f,x,y,z,r,axis,c){
 f.hoop(x,y,z,2*r,.044,c,axis);
 f.hoop(x,y,z,2*r-.06,.013,gold,axis);
}
function helmsman(scene,root){
 const stand=pivot(root,'Крыло мостика · «Бродяга»');
 stand.position.set(wheel[0],deck,wheel[1]);
 const k=forge(scene,stand,'Нактоуз и машинный телеграф');
 k.case(.68,.083,0,3.8,.14,4.7,teal);
 for(let i=-9;i<=9;i++)k.case(.71,.176,i*.22,3.5,.05,.207,i%3?wood:'#b26738');
 for(const s of [-1,1]){
  k.pipe([-1.07,.15,s*2],[-1.07,1.53,s*2],.067,gold);
  k.pipe([-1.07,1.52,s*2],[-1.07,1.52,s*.38],.038,steel);
  k.pipe([-1.07,.28,s*.38],[-1.07,1.52,s*.38],.051,gold);
  k.case(-.81,.61,s*1.27,.85,.82,1.17,iron);
  k.case(-.79,1.035,s*1.27,.96,.08,1.27,wood);
  k.pipe([-.77,1.16,s*1.21],[-.77,1.52,s*1.21],.31,teal);
  k.pipe([-.78,1.43,s*1.21],[-.37,1.43,s*1.21],.303,iron);
  k.pipe([-.39,1.43,s*1.21],[-.349,1.43,s*1.21],.275,ivory);
  rim(k,-.34,1.43,s*1.21,.294,'x',gold);
  for(let i=-15;i<=15;i++){
   const a=i*.146,h=i%5?.21:.172;
   k.bar([-.332,1.43+h*Math.cos(a),s*1.21+h*Math.sin(a)],[-.332,1.43+.242*Math.cos(a),s*1.21+.242*Math.sin(a)],i%5?.004:.01,i>10?red:iron);
  }
  for(let i=0;i<3;i++){
   const z=s*(.87+.28*i);
   k.pipe([-.28,.96,z],[-.28,1.125,z],.05,steel);
   k.oval(-.28,1.15,z,.109,.089,.109,[gold,red,ivory][i]);
  }
 }
 k.pipe([-.44,.17,0],[-.44,1.43,0],.227,teal);
 k.pipe([-.44,1.22,0],[.19,1.22,0],.149,gold);
 for(const y of [.29,.39,1.1,1.36])rim(k,-.44,y,0,.24,'y',gold);
 k.pipe([-.44,1.39,0],[-.44,1.71,0],.272,iron);
 k.oval(-.44,1.72,0,.56,.25,.56,gold);
 k.finish();
 for(const s of [-1,1])plaque(scene,stand,'Шкала',s<0?'УЗЛЫ':'ПОДЪЁМ',[-.327,1.32,s*1.21],Math.PI/2,.27,.078,iron);
 const indicators=[-1,1].map(s=>{
  const f=forge(scene,stand,'Стрелка');
  f.bar([0,-.051,0],[0,.184,0],.008,red);f.pipe([0,0,0],[.036,0,0],.036,gold);
  const a=f.finish();a.position.set(-.31,1.43,s*1.21);return a;
 });
 const f=forge(scene,stand,'Штурвал · тиковый обод');
 f.hoop(0,0,0,1.04,.073,wood,'x');
 for(const a of [-.028,.028])f.hoop(a,0,0,1.04,.017,gold,'x');
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5;
  for(const [u,v,r,c] of [[.06,.22,.034,gold],[.22,.47,.027,wood],[.47,.56,.039,gold],[.56,.674,.031,wood],[.665,.691,.035,gold]]){
   f.pipe([0,u*Math.cos(a),u*Math.sin(a)],[0,v*Math.cos(a),v*Math.sin(a)],r,c);
  }
 }
 f.pipe([-.09,0,0],[.09,0,0],.121,gold);
 f.pipe([.09,0,0],[.102,0,0],.081,iron);
 rim(f,.094,0,0,.092,'x',gold);
 const helm=f.finish();helm.position.set(.204,1.22,0);
 return p=>{
  helm.rotation.x=-p.rudder*2.9;
  indicators[0].rotation.x=-2.16+4.31*Math.abs(p.speed)/27;
  indicators[1].rotation.x=-2.16+4.31*p.y/125;
 };
}
function cradle(scene,parent,right){
 const start=right?starboard:davit;
 const frame=pivot(parent,'Таль · подвеска');
 if(right)frame.scaling.z=-1;
 const g=forge(scene,frame,'Выносные балки и барабан');
 for(let i=0;i<13;i++)g.case(start,deck+.066,8.05+i*.46,1.74,.092,.441,i%2?wood:'#b06f43');
 for(const s of [-1,1]){
  const x=start+s*1.49;
  g.pipe([x,deck,11.86],[x,deck+3.4,11.86],.14,teal);
  for(let i=0;i<3;i++)rim(g,x,deck+.38+i*1.39,11.86,.16,'y',gold);
  g.bar([x,deck+.1,10.05],[x,deck+2.75,11.86],.079,iron);
  g.bar([x,deck+3.37,11.86],[x+5.55,deck+3.37,16.86],.104,teal);
  g.pipe([x,deck+2.8,11.86],[x+5.55,deck+3.29,16.86],.055,gold);
 }
 // An outboard runway carries the travelling sheaves past the three shafts.
 for(const z of [15.13,17.01]){
  g.bar([-59,deck+3.46,z],[51,deck+3.46,z],.085,teal);
 }
 for(let x=-57;x<=49;x+=13.25){
  g.bar([x,deck+3.46,12],[x,deck+3.46,17.17],.086,iron);
  g.pipe([x,deck,12],[x,deck+3.47,12],.089,teal);
  g.bar([x,deck+.71,12],[x,deck+3.43,16.9],.056,gold);
 }
 g.finish();
 const block=forge(scene,frame,'Подвижная тележка');
 for(const x of [-1.57,1.57]){
  block.pipe([x,0,-1.13],[x,0,1.13],.09,teal);
  for(const z of [-.94,.94]){
   block.pipe([x-.135,0,z],[x+.135,0,z],.207,iron);
   block.hoop(x,0,z,.4,.042,gold,'x');
  }
 }
 block.bar([-1.57,0,0],[1.57,0,0],.089,teal);
 const carriage=block.finish();
 const cage=pivot(frame,'Люлька № 3'),f=forge(scene,cage,'Настил, леера и клёпаные углы');
 for(let i=0;i<7;i++)f.case(0,-.054,-.855+i*.285,3.38,.106,.274,i%2?wood:'#b1794d');
 for(const x of [-1.57,1.57]){
  for(const z of [-.94,.94]){
   f.pipe([x,-.21,z],[x,1.27,z],.045,teal);
   f.hoop(x,1.29,z,.166,.035,gold,'z');
   for(const y of [.13,.6,1])f.pipe([x,y-.061,z],[x,y+.061,z],.066,gold);
  }
  for(const y of [.1,.61,1.02])f.pipe([x,y,-.94],[x,y,.94],.033,iron);
 }
 for(const z of [-.94,.94]){
  f.bar([-1.63,-.134,z],[1.63,-.134,z],.08,teal);
  for(const y of [.45,.94])f.pipe([-1.57,y,z],[1.57,y,z],.028,gold);
 }
 f.finish();
 const wires=forge(scene,frame,'Парные шкентели');
 for(const x of [-1.57,1.57])for(const z of [-.94,.94])wires.pipe([x,0,z],[x,1,z],.022,iron);
 const rope=wires.finish();
 const cap=forge(scene,frame,'Стопорный башмак');
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10,x=-3+1.025*Math.cos(a),z=12.51+1.025*Math.sin(a);
  cap.pipe([x,-10.98,z],[x,-10.77,z],.066,i%2?steel:gold);
 }
 for(const y of [-10.81,-10.99])rim(cap,-3,y,12.51,1.025,'y',gold);
 cap.finish();
 const pieces=[];
 for(let i=0;i<4;i++){
  const k=forge(scene,frame,'Кожух ступицы '+i);
  if(i===0){
   k.pipe([-3,-11.27,13.43],[-3,-11.27,13.75],.32,red);
   k.hoop(-3,-11.27,13.76,.49,.048,iron,'z');
   k.bar([-3.12,-11.36,13.79],[-2.91,-11.14,13.79],.023,iron);
  }else if(i===1){
   k.pipe([-3,-11.27,13.39],[-3,-11.27,13.71],.38,gold);
   k.pipe([-3,-11.27,13.65],[-3,-11.27,13.76],.265,teal);
  }else if(i===2){
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4,x=-3+.312*Math.cos(a),y=-11.27+.312*Math.sin(a);
    k.pipe([x,y,13.7],[x,y,13.8],.044,iron);
   }
  }else k.hoop(-3,-11.27,13.81,.585,.023,ivory,'z');
  pieces.push(k.finish());
 }
 const repairs=shafts.slice(1).map((u,i)=>{
  const f=forge(scene,frame,'Арматура масляной системы');
  f.pipe([u,-10.25,13.43],[u,-11.26,13.43],.106,gold);
  for(let j=0;j<3;j++)rim(f,u,-10.82+j*.17,13.43,.123,'y',iron);
  f.pipe([u,-11.25,13.38],[u,-11.25,13.7],.142,teal);
  f.finish();
  const part=forge(scene,frame,i?'Хомут':'Маслёнка');
  if(i)for(const y of [-11.07,-10.97])rim(part,u,y,13.43,.169,'y',gold);
  else part.pipe([u,-11.25,13.67],[u,-11.25,13.91],.074,gold);
  return part.finish();
 });
 return p=>{
  const active=!!p.right===right;
  const [x,y,v]=active?basketPose(p):[start,deck,14.45],z=Math.abs(v);
  const mask=p.serviced>>(right?3:0),fixed=right?(mask&1?4:0):p.fixed;
  carriage.position.set(x,deck+3.37,z);
  repairs.forEach((v,i)=>v.setEnabled(!!(mask&(2<<i))));
  cage.position.set(x,y,z);rope.position.set(x,y+1.35,z);rope.scaling.y=deck+3.37-y-1.35;
  pieces.forEach((m,i)=>m.setEnabled((active&&(p.lower>0||p.hoist)||fixed===4)&&(i===0?fixed===0:fixed>=i+1)));
  frame.setEnabled(p.phase==='reef'||p.free&&p.moored);
 };
}
export function gear(scene,root){
 const group=pivot(root,'Палубная служба');
 const helm=helmsman(scene,group),lift=cradle(scene,group,false),right=cradle(scene,group,true);
 return {update(p){helm(p);lift(p);right(p)},dispose(){group.dispose(false,true)}};
}
