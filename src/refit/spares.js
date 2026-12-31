import {forge} from './patina.js';

const iron='#1d3943',steel='#96a6a3',white='#ffedb9',brass='#d8963c',wood='#925129';
export function spare(scene,port,id,x,z,packed=true){
 const f=forge(scene,port,'Распаковано · '+id);
 if(packed){
  f.case(0,0,0,1.37,.11,.84,wood);
  f.case(0,.35,.406,1.37,.73,.079,wood);
  for(const u of [-.54,.54])f.bar([u,.06,.05],[u,.53,.39],.017,brass);
 }
 if(id==='signatures'){
  f.bore([0,.36,.19],[0,.36,-.14],.304,iron,.076);
  for(const d of [.14,-.07,-.15])f.hoop(0,.36,d,.601,.023,steel,'z');
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3,at=r=>[r*Math.sin(a),.36+r*Math.cos(a),-.19];
   f.bar(at(.084),at(.292),.047,steel);
   f.pipe(at(.23),[...at(.23).slice(0,2),-.26],.019,brass);
  }
 }else if(id==='earlycall'){
  f.pipe([0,.05,0],[0,.61,0],.144,white);
  for(let i=0;i<9;i++)f.hoop(0,.17+i*.042,0,.313,.043,white,'y');
  for(const y of [.107,.59])f.pipe([0,y-.045,0],[0,y+.045,0],.235,brass);
  for(const s of [-1,1])f.pipe([s*.206,.11,0],[s*.206,.58,0],.016,iron);
 }else if(id==='sunforge'){
  f.case(0,.32,0,.81,.52,.11,brass);
  f.case(0,.32,-.06,.68,.39,.036,'#984225');
  for(const s of [-1,1])for(const y of [.108,.531])f.oval(s*.36,y,-.07,.041,.041,.028,iron);
 }else if(id==='matches'){
  f.bore([-.39,.22,0],[.38,.22,0],.102,brass,.068);
  f.pipe([-.1,.22,0],[.08,.22,0],.166,iron);
  for(const s of [-1,1])for(let i=0;i<6;i++)f.hoop(s*(.19+i*.034),.22,0,.229,.018,steel,'x');
 }else{
  f.bore([0,.38,.04],[0,.38,-.04],.319,brass,.226);
  for(let i=0;i<48;i++){
   const a=Math.PI*i/24,at=r=>[r*Math.sin(a),.38+r*Math.cos(a),-.049];
   f.bar(at(i%4?.278:.247),at(.31),.005,iron);
  }
  f.bar([-.25,.25,-.06],[.24,.51,-.06],.018,iron);
 }
 const mesh=f.finish();mesh.position.set(x,1.21,z);return mesh;
}
