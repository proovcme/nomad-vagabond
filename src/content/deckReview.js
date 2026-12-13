// Orthographic station diagram of the game section. Only longitudinal extents
// are known. Bands end at the sheer outline, not at invented transverse walls.
import {layouts,names} from './fleetSections.js';
export function deckReview(canvas,key,model,level){
  const stations=model.sectionLines.stations;
  const start=stations[0].x,end=stations.at(-1).x;
  const mid=(start+end)/2,scale=3600/(end-start);
  canvas.width=3600;canvas.height=1480;
  const ctx=canvas.getContext('2d');
  ctx.translate(1800,740);ctx.scale(scale,scale);
  const x=v=>mid-v;
  ctx.beginPath();
  for(const s of stations)ctx.lineTo(x(s.x),s.halfBeamTop);
  for(const s of [...stations].reverse())ctx.lineTo(x(s.x),-s.halfBeamTop);
  ctx.closePath();
  ctx.fillStyle='#eddcb1';ctx.fill();ctx.strokeStyle='#123e4b';ctx.lineWidth=9/scale;ctx.stroke();ctx.clip();
  const colors={motor:'#23626b',boiler:'#ab4529',steam:'#ab4529',tank:'#365177',bank:'#715854',crew:'#517974',shop:'#9e6927',hold:'#8b6138'};
  const size=Math.min(36/scale,(end-start)*.011);
  const bands=layouts[key].filter(([a,b,y,top])=>y<=level&&top>level);
  for(const [a,b,,,type] of bands){
    const c=x((a+b)/2),w=b-a;
    ctx.fillStyle=colors[type]||'#395563';ctx.fillRect(x(b),-100,w,200);
    ctx.strokeStyle='#ffd385';ctx.lineWidth=5/scale;ctx.strokeRect(x(b),-100,w,200);
    ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#fff3d2';ctx.fillText(names[type],c,0,w*.91);
  }
  ctx.strokeStyle='#efc58a';ctx.lineWidth=2/scale;ctx.setLineDash([12/scale,8/scale]);
  ctx.beginPath();ctx.moveTo(-end,-size);ctx.lineTo(-start,-size);ctx.stroke();
  canvas.dataset.bands=bands.length;
}
