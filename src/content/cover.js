import {moonPlate} from './moon.js';
import {shipStage} from './shipStage.js';

moonPlate(document.querySelector('.lunar-print'));
const canvas=document.querySelector('#menu-cruiser');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let stage;
function visible(show){
  if(!show){stage?.dispose();stage=null;return}
  if(stage)return;
  stage=shipStage(canvas);
  const {engine,camera,draw}=stage;
  let time=0;
  engine.runRenderLoop(()=>{
    const dt=reduced?0:Math.min(.08,engine.getDeltaTime()*.001);
    time+=dt;
    camera.alpha=2.16+.135*Math.sin(time*.21);
    camera.beta=1.31+.048*Math.cos(time*.29);
    camera.target.y=20+1.5*Math.sin(time*.73);
    draw(197,110,dt);
  });
}
new IntersectionObserver(([entry])=>visible(entry.isIntersecting)).observe(canvas);
window.addEventListener('pagehide',()=>visible(false));
