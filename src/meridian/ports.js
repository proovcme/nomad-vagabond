import {gate} from '../refit/passage.js';
import {deck} from '../content/cruiserHull.js';
import {ports} from './log.js';

// All surveying and geometry share the same local datum. The outer catwalk
// is carried by a floating dolphin, independent of the two shifting tracks.
export function openRange(world,sea){
 const high=sea==='andes',y=high?294:66,z=-1710,end=66;
 world.remote=sea;world.northern=true;world.northOrigin=new BABYLON.Vector3(0,y,z);
 world.northPorts=(high?['quinta','pampa']:['school']).map((id,i)=>{
  const center=high?i?178:-13:0,x=center-gate;
  const surface=(u,v)=>Math.abs(u-gate)<5.82&&v>end-.5&&v<end+18?y+deck:null;
  return {id,name:ports[id],station:true,remote:true,x,y,z,end,angle:0,face:1,surface,
   box:{x:gate,y:y+deck,z:end+16.9},ox:center,oy:y+deck,oz:z+end+36,radius:119,depth:62,
   blocked:(u,v)=>Math.abs(u-gate)>5.11||v>end+16.2||v>end+14&&Math.abs(u-gate)<1.9,
   ground:(u,v)=>Math.abs(u-center)<124&&v>z+end&&v<z+end+127?y+deck:null};
 });
}
