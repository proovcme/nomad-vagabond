// Port time advances by two minutes per tick. Replace the previous arrow
// when a five-minute colour comes round again, even if a report was missed.
export const inks=['#ef775e','#f7ce55','#71bdf1'];
export const interval=t=>Math.floor(2*t/5);
export function plot(marks,t,distance){
  const age=interval(t);
  while(marks.length&&age-marks[0].age>=3)marks.shift();
  if(distance==null)return;
  if(marks.at(-1)?.age===age)marks.pop();
  marks.push({age,t,distance});
}
export function sectorClock(c,x,y,r,t){
  c.save();
  c.translate(x,y);
  c.fillStyle='#efe2b9';c.strokeStyle='#342c26';c.lineWidth=3;
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();
  c.textAlign='center';c.font='bold '+Math.round(r*.23)+'px Georgia';
  for(let i=0;i<12;i++){
    c.save();c.rotate((i+.5)*Math.PI/6);c.fillStyle=inks[i%3];
    c.beginPath();c.moveTo(0,-r*.73);c.lineTo(-r*.12,-r*.41);c.lineTo(r*.12,-r*.41);c.fill();c.restore();
    c.fillStyle='#231d15';c.fillText(String(i||12),r*.84*Math.sin(i*Math.PI/6),r*(.08-.84*Math.cos(i*Math.PI/6)));
  }
  for(const [angle,width,length] of [[(480+t*2)/720,5,.53],[t/30,3,.91]]){
    c.save();c.rotate(angle*Math.PI*2);c.lineWidth=width;c.beginPath();c.moveTo(0,6);c.lineTo(0,-length*r);c.stroke();c.restore();
  }
  c.restore();
}
