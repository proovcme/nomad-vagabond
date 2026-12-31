import {spare} from './spares.js';
import {installation} from './handling.js';
import {forge} from './patina.js';
import {fittings,plaque} from '../props/shipInteriors.js';
import {deck,hangar} from '../content/cruiserHull.js';
import {buildGroundCrew} from '../props/groundCrew.js';
import {sites} from './work.js';

const iron='#173645',blue='#266178',gold='#ecaa43',wood='#99532f',cream='#ffe4ad',red='#b13825',metal='#708d95';
function node(scene,parent,name){
 const root=new BABYLON.TransformNode(name,scene);root.parent=parent;return root;
}
function bench(scene,parent,id,dials){
 const [x,z,high,title]=sites[id],root=node(scene,parent,title);
 root.position.set(x,high?deck:hangar,z);
 if(high)root.rotation.y=Math.PI;
 const f=forge(scene,root,title),{box,bar,pipe,hoop,oval}=f;
 if(high&&id!=='signal'){
  const pedestal=id==='chart';
  pipe([0,.045,0],[0,.98,0],pedestal?.18:.26,iron);
  for(const y of [.11,.72,.95])pipe([0,y,0],[0,y+.045,0],y<.2?.61:.3,gold);
  for(const s of [-1,1])bar([0,.19,0],[s*.86,.93,0],.066,blue);
  box(0,.96,0,2.34,.12,1.04,iron);
  plaque(scene,root,title,title.toUpperCase(),[0,.87,.54],0,1.24,.23);
 }else{
 f.case(0,.47,0,2.4,.91,1.08,blue);
 f.case(0,.96,0,2.57,.12,1.22,wood);
 for(const side of [-1,1]){
  box(side*1.14,.47,.548,.09,.92,.05,gold);
  for(let i=0;i<3;i++){
   box(side*.53,.2+i*.27,.56,.98,.226,.06,iron);
   box(side*.53,.2+i*.27,.604,.28,.052,.04,metal);
  }
  pipe([1.13*side,1,-.38],[1.13*side,2.28,-.38],.036,iron);
 }
 box(0,2.11,-.38,2.4,.44,.09,gold);
 plaque(scene,root,title,title.toUpperCase(),[0,2.11,-.329],0,2.32,.39);
 }
 if(id==='radio'||id==='pump'||id==='signal'){
  f.case(0,1.43,-.1,2.1,.78,.62,iron);
  for(const s of [-1,1]){
   for(const y of [1.2,1.7])pipe([s*1.03,y,-.09],[s*1.25,y,-.09],.037,gold);
   pipe([s*1.25,1.2,-.09],[s*1.25,1.7,-.09],.037,gold);
   for(let j=0;j<7;j++)box(.934*s,1.31+j*.046,.225,.114,.017,.024,metal);
  }
  const labels={pump:['МАСЛО','ТЯГА','ВАЛ'],radio:['ТОК','ЗАРЯД','ЭФИР'],signal:['КУРС','РИСКА','ТЯГА']};
  const hands=[];
  for(const u of [-.65,0,.65]){
   pipe([u,1.54,.21],[u,1.54,.26],.195,gold);
   pipe([u,1.54,.24],[u,1.54,.27],.165,cream);
   const needle=fittings(scene,root,'Стрелка');
   needle.bar([0,0,0],[.128,0,0],.007,red);
   needle.pipe([0,0,0],[0,0,.015],.019,iron);
   const dial=needle.finish();
   dial.position.set(u,1.54,.297);hands.push(dial);
   for(let j=0;j<=24;j++){
    const a=j*Math.PI/24,r=j%3?.14:.127;
    bar([u+r*Math.cos(a),1.54+r*Math.sin(a),.28],[u+.151*Math.cos(a),1.54+.151*Math.sin(a),.28],j%3?.0028:.005,j<4?red:iron);
   }
   plaque(scene,root,'Бирка',labels[id][hands.length-1],[u,1.454,.284],0,.187,.055);
   for(let j=0;j<5;j++)box(u+(j-2)*.034,1.165,.222,.017,.106,.022,metal);
   for(const a of [-.17,.17])pipe([u+a,1.18,.21],[u+a,1.18,.35],.067,metal);
  }
  dials[id]=hands;
  for(const side of [-1,1])for(const y of [1.08,1.77])pipe([.984*side,y,.215],[.984*side,y,.236],.023,gold);
  if(id==='radio')hoop(0,2.83,-.4,1.16,.045,gold,'z');
 }else if(id==='tools'){
  box(0,1.45,-.08,2.2,.83,.3,iron);
  for(let i=0;i<8;i++){
   const x=-.94+i*.26,h=1.43+.021*i;
   box(x,h,.117,.072,.46,.046,metal);
   hoop(x,h+.23,.123,.123,.034,cream,'z');
   box(x,h-.16,.118,.089,.22,.059,i%3?wood:red);
   box(x,h-.26,.118,.09,.031,.067,gold);
   pipe([x,h+.266,.065],[x,h+.266,.174],.017,gold);
  }
  for(const s of [-1,1])box(s*.66,1.06,.39,.69,.083,.32,blue);
 }else if(id==='stores'){
  for(let i=-1;i<=1;i++){
   box(i*.76,1.34,0,.72,.63,.74,wood);
   for(const s of [-1,1])box(i*.76+s*.26,1.34,0,.05,.66,.76,metal);
   box(i*.76,1.66,0,.74,.06,.78,gold);
   for(let j=0;j<4;j++)box(i*.76,1.1+j*.147,.374,.686,.012,.014,'#542d22');
   for(const s of [-1,1])for(const h of [1.14,1.54])pipe([i*.76+s*.26,h,.383],[i*.76+s*.26,h,.402],.021,gold);
  }
  plaque(scene,root,'Six','ВАГОН 6',[0,1.35,.395],0,.45,.185,red);
 }else if(id==='shaft'||id==='hatch'){
  for(const u of [-.59,.59]){
   box(u,1.19,0,.64,.34,.6,metal);
   pipe([u,1.42,-.34],[u,1.42,.34],.33,iron);
   for(let i=0;i<12;i++){
    const x=u+.285*Math.cos(i*.524),y=1.42+.285*Math.sin(i*.524);
    pipe([x,y,.33],[x,y,.377],.026,metal);
   }
   hoop(u,1.42,.361,.64,.027,metal,'z');
   if(id==='hatch')for(let j=0;j<8;j++)hoop(u,1.42,.33-j*.067,.69,.053,wood,'z');
   pipe([u,1.42,0],[u,1.42,.56],.145,metal);
  }
 }else if(id==='lathe'){
  for(const x of [-.86,.86]){
   box(x,1.12,0,.47,.29,.88,metal);
   pipe([x,1.45,-.29],[x,1.45,.29],.287,blue);
   hoop(x,1.45,.3,.43,.045,gold,'z');
  }
  pipe([-.93,1.45,0],[.93,1.45,0],.11,iron);
  for(let j=0;j<14;j++)hoop(-.36+j*.047,1.45,0,.237+j*.011,.021,metal,'x');
  box(.18,1.17,.43,.36,.25,.24,iron);
  hoop(.18,1.17,.59,.22,.029,red,'z');
 }else if(id==='chart'){
  for(const a of [-1,1])pipe([0,1.36,-.03],[a*1.02,1.36,-.03],.15,blue);
  hoop(0,1.41,.03,.87,.047,gold,'z');
  pipe([0,1,0],[0,1.45,0],.118,iron);
  box(0,1.035,.33,1.4,.014,.49,cream);
  for(let i=0;i<32;i++){
   const a=i*.19635;
   bar([Math.sin(a)*.42,1.41+Math.cos(a)*.42,.061],[Math.sin(a)*.372,1.41+Math.cos(a)*.372,.061],.007,cream);
  }
  for(const s of [-1,1]){
   pipe([s*.79,1.36,0],[s*.79,1.36,.41],.11,iron);
   hoop(s*.79,1.36,.41,.19,.04,gold,'z');
  }
  bar([-.6,1.052,.18],[.56,1.052,.51],.009,red);
 }else if(id==='truss'){
  for(const side of [-1,1]){
   bar([side*1,1.13,0],[side*.14,1.66,0],.134,iron);
   box(side*.189,1.52,.14,.27,.54,.08,metal);
   for(let j=0;j<3;j++)pipe([side*.19,1.32+j*.18,.18],[side*.19,1.32+j*.18,.22],.041,iron);
  }
 }else{
  box(-.54,1.06,0,.78,.08,.56,cream);
  oval(.57,1.22,0,.43,.42,.49,red);
 }
 f.finish();return root;
}
export function equipment(scene,root){
 const group=node(scene,root,'Береговая партия');
 const dials={};
 const posts={};
 for(const id of Object.keys(sites))posts[id]=bench(scene,group,id,dials);
 const installed=[];
 for(const [id,[site]] of Object.entries(installation)){
  const [x,y,z,scale]={
   signatures:[-.86,1.13,.436,.89],earlycall:[0,1.56,0,.74],sunforge:[0,1.26,.31,.81],
   matches:[0,1.09,.24,.89],friday:[.74,1.21,.32,.73]
  }[id];
  const mesh=spare(scene,posts[site],id,x,z,false);
  mesh.rotation.y=Math.PI;mesh.position.y=y;mesh.scaling.setAll(scale);
  installed.push([id,mesh]);
 }
 const rings=[];
 for(const x of [-11.59,-10.41]){
  const kit=fittings(scene,group,'Старая обойма');
  kit.hoop(x,hangar+1.42,-6.59,.48,.081,red,'z');
  const bearing=fittings(scene,group,'Втулка с клеймом');
  bearing.hoop(x,hangar+1.42,-6.58,.425,.116,gold,'z');
  rings.push([kit.finish(),bearing.finish()]);
 }
 const piece=fittings(scene,group,'Запасные втулки');
 for(const x of [-22.42,-21.58]){
  piece.bore([x,hangar+1.7,-7],[x,hangar+1.94,-7],.18,gold,.12);
  piece.hoop(x,hangar+1.74,-7,.377,.032,cream,'y');
 }
 const parts=piece.finish();
 const tool=fittings(scene,group,'Съёмник');
 tool.pipe([20,hangar+1.09,-6.62],[20,hangar+1.75,-6.62],.035,iron);
 tool.box(20,hangar+1.51,-6.62,.49,.07,.07,gold);
 for(const s of [-1,1])tool.bar([20+s*.21,hangar+1.51,-6.62],[20+s*.27,hangar+1.16,-6.62],.034,red);
 const puller=tool.finish();
 group.update=(w,passage)=>{
  for(const [id,m] of installed)m.setEnabled(!!w.visible[id]||w.id===id&&passage.phase==='job');
  posts.truss.setEnabled(!w.visible.sunforge);
  posts.lathe.setEnabled(!w.visible.signatures);
  const r=w.r;
  parts.setEnabled(!r.bushed&&w.stage<2);
  puller.setEnabled(!r.bushed&&!w.puller&&w.stage<3);
  rings.forEach(([old,fresh],i)=>{
   old.setEnabled(!r.bushed&&(w.stage!==3||w.value===0));
   fresh.setEnabled(!r.bushed&&w.stage===3&&w.value>i+1);
  });
  const point=(key,a,b,c)=>{
   const needles=dials[key];
   needles[0].rotation.z=Math.PI*(1-a);
   needles[1].rotation.z=Math.PI*(1-b);
   needles[2].rotation.z=Math.PI*(1-c);
  };
  point('radio',r.diesel?.72:0,r.charge,(r.choice||w.log.refit)==='radio'?0:.82);
  point('pump',r.oil/5,r.pull/1.26,r.rotors[2].rpm*.95);
  point('signal',Math.min(1,w.value*.1),w.id==='sunforge'?(w.azimuth-25)*.1:w.lift*.2,w.id==='earlycall'?w.heat*.01:w.load*.2);
 };

 const f=fittings(scene,group,'Латунные дорожки');
 for(const x of [-7,8]){
  for(let i=0;i<3;i++)for(const s of [-1,1]){
   const y=(x<0?deck:hangar)+.075;
   f.bar([x+s*.43,y,4.35+i*.5],[x,y,4.66+i*.5],.047,gold);
  }
 }
 for(const x of [-36,-26,-17,-8,1,10,19,28]){
  for(const z of [-5.5,-2.8])f.box(x,hangar+.047,z,8.43,.026,.057,gold);
 }
 f.finish();
 return group;
}
function plane(f){
 const {box,oval,pipe,bar}=f;
 const y=hangar+1.24,x=-36,z=1.5;
 oval(x,y,z,5.9,1.04,1.12,red);
 for(const h of [-.37,1.03]){
  box(x-.63,y+h,z,1.32,.128,7.72,gold);
  for(const s of [-1,1])box(x-.63,y+h+.006,z+3.46*s,1.34,.16,.29,red);
 }
 for(const s of [-1,1]){
  for(const u of [-1.12,-.17]){
   bar([x+u,y-.34,z+s*2.9],[x+u,y+1,z+s*2.9],.047,blue);
   pipe([x+u,y-.34,z+s*2.9],[x+u,y+1,z+s*.64],.012,iron);
  }
  pipe([x-1.6,y-.97,z+s*.87],[x-1.1,y,z],.05,metal);
  pipe([x-1.6,y-.97,z+s*.81],[x-1.6,y-.97,z+s*.94],.27,iron);
 }
 oval(x+.42,y+.43,z,1.13,.53,.77,iron);oval(x+2.42,y+.38,z,.94,1.22,.13,cream);
 box(x+2.4,y,z,1.11,.115,2.37,red);
 pipe([x-3,y,z],[x-2.31,y,z],.49,blue);
 pipe([x-3.13,y,z],[x-2.99,y,z],.15,gold);
 bar([x-3.11,y+.52,z-.31],[x-3.11,y-.81,z+.53],.069,wood);
}
// One batched mesh for the entire accumulated refit. Rebuild only on a change.
export function outfit(scene,parent,log){
 const root=node(scene,parent,'Бродяга · судовая опись');
 const f=fittings(scene,root,'Ремонт по судовому журналу'),{box,pipe,hoop,bar,oval}=f;
 const h=hangar,d=deck;
 if(log.refit){
  for(const x of [-11.59,-10.41])hoop(x,h+1.42,-6.52,.43,.12,gold,'z');
  for(const x of [-16,-8,0,8,16]){
   box(x,h+4.96,-6.55,2.08,.12,.43,iron);box(x,h+4.88,-6.55,1.82,.06,.34,cream);
  }
 }
 if(log.signatures){
  box(-32,h+.54,-7,2.42,1.05,1,blue);
  box(-32,h+1.13,-7,2.45,.21,1,metal);
  for(const x of [-32.83,-31.17]){
   box(x,h+1.47,-7,.47,.59,.78,iron);
   hoop(x,h+1.47,-6.58,.33,.06,gold,'z');
  }
  pipe([-32.7,h+1.55,-7],[-31.2,h+1.55,-7],.157,log.signatures==='cart'?gold:metal);
  for(const x of [-34.6,-35.45]){
   pipe([x,h+2.35,-8.4],[x,h+2.35,-7.95],.044,gold);
   box(x,h+1.67,-7.96,.52,1.29,.17,'#205692');
   for(const s of [-1,1])bar([x+s*.23,h+2.26,-7.95],[x+s*.39,h+1.53,-7.94],.072,'#2c619b');
   box(x,h+1.77,-7.86,.047,.98,.025,cream);
  }
 }
 if(log.earlycall){
  if(log.earlycall==='fly')plane(f);
  else{
   box(9.56,h+.21,5.86,.67,.42,.76,wood);
   oval(9.56,h+.46,5.86,.52,.082,.52,cream);hoop(9.56,h+.5,5.86,.45,.026,blue,'y');
  }
  for(const s of [-1,1])for(let x=-38;x<=80;x+=6){
   box(x,d+.13,s*11.87,.45,.21,.38,iron);oval(x,d+.27,s*11.87,.27,.25,.27,gold);
  }
 }
 if(log.sunforge){
  for(const x of [13,17]){
   box(x,d+.15,10.7,.45,.29,3.55,iron);
   bar([x,d+.18,9],[x,d+1.35,12.41],.095,metal);
  }
  box(15,d+.8,12.33,5.21,1.48,.21,blue);
  box(15,d+.8,12.19,1.34,1.46,.11,metal);
  for(const s of [-1,1]){
   if(log.sunforge==='beam')box(15+s*.6,d+.8,12.118,.085,1.44,.05,'#63edff');
   else for(let i=0;i<9;i++)pipe([15+s*.46,d+.2+i*.15,12],[15+s*.46,d+.2+i*.15,12.15],.052,gold);
  }
 }
 if(log.matches==='stack'){
  pipe([19,d,10.62],[19,d+8.1,10.62],.65,metal);
  for(let i=0;i<=7;i++)hoop(19,d+.45+i,10.62,1.32,.087,i%2?red:cream,'y');
  pipe([19,d+8,10.62],[19,d+8,12.3],.72,red);
  pipe([19,d+8,12.3],[19,d+8,12.34],.62,iron);
  for(const s of [-1,1])pipe([19,d+6.6,10.62],[19+3*s,d,11.44],.043,iron);
 }else if(log.matches==='seal'){
  box(15,h+1.46,-7.23,2.65,2.92,2.54,blue);
  box(15,h+1.22,-5.91,1.39,2.4,.12,metal);
  hoop(15,h+1.27,-5.74,.75,.084,red,'z');
  for(const s of [-1,1])bar([15-.36,h+1.27+s*.36,-5.74],[15+.36,h+1.27-s*.36,-5.74],.035,red);
  box(15,d+.35,10.2,2.7,.66,1.8,blue);
  for(let i=0;i<7;i++)box(14.1+.3*i,d+.71,10.2,.15,.06,1.66,metal);
 }
 if(log.friday){
  const open=log.friday==='open';
  box(-35,d+.58,9.7,3.41,1.13,1.46,open?red:blue);
  for(const x of [-36.54,-33.46])box(x,d+1.84,10.27,.14,1.56,.14,iron);
  box(-35,d+2.7,9.73,3.83,.23,2.31,cream);
  plaque(scene,root,'Почта',open?'ПОЧТА   № 36':'КАРАУЛ',[-35,d+2.32,9.51],Math.PI,3.21,.58,open?red:iron);
  if(open){
   for(let i=0;i<12;i++)box(-38,d-.18*i,12.57+i*.23,1.74,.16,.26,wood);
   for(const x of [-38.83,-37.17]){
    bar([x,d-.11,12.5],[x,d-2.1,15.2],.085,iron);
    pipe([x,d+1,12.5],[x,d-1,15.2],.049,gold);
    for(let i=0;i<4;i++)pipe([x,d-.59*i,12.5+.81*i],[x,d+1-.59*i,12.5+.81*i],.046,gold);
   }
   const p=buildGroundCrew(root,'Первый пассажир',3,'porter',{flags:false});
   p.root.position.set(-37.39,d,8.06);p.root.rotation.y=Math.PI;
   box(-37,d+.35,7.7,.49,.69,.32,wood);
  }else{
   box(-35,d+1.81,10.32,3.16,1.42,.13,blue);
   oval(-35,d+1.55,9.3,.96,.96,.62,wood);box(-35,d+1.95,9.22,.29,.26,.33,gold);
  }
 }
 f.finish();
 return root;
}
