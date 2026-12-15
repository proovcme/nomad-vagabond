import {fittings} from './shipInteriors.js';
import {makeSolid} from '../collisions.js?v=mission1';

// A louvred ceramic condenser and a sight glass on the print works plaza.
export function buildAirWell(scene,plaza){
  const root=new BABYLON.TransformNode('Puits aérien',scene);
  root.parent=plaza;
  root.position.set(93,0,81);
  root.rotation.y=-Math.PI*.75;
  const f=fittings(scene,root,'Puits aérien · collector');
  const ink='#143348',red='#c43a23',tile='#ffe2ad',copper='#de8e3b',blue='#397e87';
  const drum=(y,h,r,c)=>f.pipe([0,y,0],[0,y+h,0],r,c);
  drum(-.16,.52,6.65,ink);
  drum(.36,.34,6.2,tile);
  drum(.7,1.1,5.64,red);
  drum(1.8,7.6,4.92,ink);
  for(let i=0;i<8;i++)drum(1.8+i*.96,.55,5.35,tile);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
    f.box(x*5.15,5.57,z*5.15,.42,7.72,.66,tile,a);
    f.pipe([5.58*x,1.38,5.58*z],[5.58*x,9.45,5.58*z],.1,copper);
  }
  drum(9.38,.29,5.75,red);
  drum(9.67,.2,5.87,tile);
  for(let j=0;j<6;j++)drum(9.87+j*.36,.36,5.22-j*.58,j%2?blue:ink);
  drum(12.03,1.48,1.42,copper);
  drum(13.51,.3,1.87,red);
  f.hoop(0,13.86,0,3.54,.18,tile,'y');
  for(const s of [-1,1]){
    f.pipe([s*2.7,.76,4.59],[s*2.7,.76,6.45],.21,blue);
    f.pipe([s*2.7,.76,6.45],[s*.54,.76,6.45],.21,blue);
    f.hoop(s*2.7,.76,6.77,.68,.09,red,'z');
    f.pipe([s*2.7,.76,6.43],[s*2.7,.76,6.8],.08,copper);
    f.bar([s*3.04,.76,6.77],[s*2.36,.76,6.77],.04,red);
  }
  f.box(0,4.38,5.95,2.1,8.48,1.19,tile);
  f.box(0,4.42,6.58,1.78,7.94,.13,ink);
  for(let j=0;j<=12;j++)f.box(.58,1+j*.56,6.7,j%3?.26:.5,.065,.09,j<=3?red:tile);
  f.box(0,8.65,6,2.48,.24,1.6,red);
  makeSolid(f.finish());
  const gauge=fittings(scene,root,'Puits aérien · gauge');
  gauge.box(-.25,.28,6.74,.94,.56,.14,'#41e4ee');
  const level=gauge.finish();
  level.position.y=1;
  function show(volume){
    level.setEnabled(volume>0);
    level.scaling.y=volume||1;
  }
  show(8);
  return {root,show,label:'Колодец',at:[93,6.7,81],eye:[66,15,65]};
}
