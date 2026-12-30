import {altitude,sample} from './capsule.js';
import {clip} from '../sim/cloudOcean.js';

const tau=Math.PI*2,brass='#a67b4a',paper='#f6edd0',coal='#11191b';
function disk(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function text(c,value,x,y,px,col=paper){
  c.fillStyle=col;c.font='bold '+px+'px Georgia';c.fillText(value,x,y);
}
function hand(c,turn,length,width,col){
  c.save();c.rotate(turn);
  c.fillStyle=col;c.beginPath();c.moveTo(-width,12);c.lineTo(-width,-length*.77);
  c.lineTo(0,-length);c.lineTo(width,-length*.77);c.lineTo(width,12);c.fill();
  c.restore();
}
export function flyingReadings(a,s){
  const setting=a.setting??1013.25,capsule=sample(a,s.wind,0);
  const r=a.landing;
  const ground=a.linked||['park','roll','launch'].includes(r.phase);
  const c=Math.cos(a.yaw),z=Math.sin(a.yaw);
  const u=ground?a.speed+s.wind.x*c-s.wind.z*z:a.speed;
  const ias=Math.sqrt(capsule.impact/.6125);
  const ft=altitude(capsule.p,setting)/.3048,rate=a.turn*180/Math.PI;
  const slip=Math.sin(a.bank)+Math.cos(a.bank)*u*a.turn/9.81;
  return [ias/.44704,a.pitch,a.bank,(ft-altitude(capsule.leak,setting)/.3048)*15,ft,a.yaw,rate,slip,setting];
}
function instrument(c,x,y){
  c.save();c.translate(x,y);
  disk(c,0,0,75,'#080c0e');disk(c,0,0,71,'#66716b');
  disk(c,0,0,68,'#212828');disk(c,0,0,64,coal);
  for(const x of [-55,55])for(const y of [-55,55]){
    disk(c,x,y,4,brass);c.fillStyle=coal;c.fillRect(x-3,y-1,6,2);
  }
}
function scale(c,n,max,arc=1,start=0){
  for(let i=0;i<n*5+(arc<1?1:0);i++){
    const t=i/(5*n),angle=start+t*tau*arc;
    c.save();c.rotate(angle);
    c.fillStyle=paper;c.fillRect(-1.1,-62,2.2,i%5?5:10);c.restore();
    if(!(i%5))text(c,Math.round(t*max),Math.sin(angle)*43,-Math.cos(angle)*43,14);
  }
}
// Air Ministry six-instrument grouping, with station-specific dials on the wings.
export function flightPanel(c,readings){
  const [mph,pitch,bank,fpm,ft,course,rate,slip,setting]=readings;
  instrument(c,429,86);
  scale(c,6,300,.87,-.3);text(c,'M.P.H.',0,18,14);
  hand(c,clip(mph/300,0,1)*tau*.87-.3,59,3,paper);disk(c,0,0,6,brass);c.restore();
  instrument(c,640,86);
  c.save();c.beginPath();c.arc(0,0,60,0,tau);c.clip();c.rotate(-bank);
  const shift=clip(-pitch*101,-66,66);
  c.fillStyle='#426777';c.fillRect(-72,-72,144,144);
  c.fillStyle='#6b3926';c.fillRect(-72,shift,144,144);
  c.fillStyle=paper;c.fillRect(-72,shift-1.6,144,3.2);
  for(let i=-3;i<=3;i++)if(i)c.fillRect(-13,shift+i*14,26,2);
  c.restore();
  c.fillStyle='#ffcf5c';c.fillRect(-44,-2,34,4);c.fillRect(10,-2,34,4);disk(c,0,0,5,'#ffcf5c');c.restore();
  instrument(c,851,86);
  for(let j=-5;j<=5;j++){
    const t=j*.544;c.save();c.rotate(t);c.fillStyle=paper;c.fillRect(-62,-1.7,12,3.4);c.restore();
    text(c,Math.abs(j),-42*Math.cos(t),-42*Math.sin(t),15);
  }
  text(c,'UP',0,-20,12);text(c,'1000',0,17,11);text(c,'FT/MIN',0,27,10);
  hand(c,-Math.PI/2+clip(fpm/1000,-5,5)*.544,57,3,paper);disk(c,0,0,6,brass);c.restore();
  instrument(c,429,238);scale(c,10,10);
  text(c,'FT',0,-19,12);
  c.fillStyle=paper;c.fillRect(-21,13,42,16);
  text(c,setting.toFixed(0),0,21,14,coal);
  hand(c,ft*tau/100000,62,1.3,'#ea8853');
  for(const sign of [-1,1]){
    disk(c,sign*57,53,15,brass);text(c,sign>0?'+':'−',sign*57,53,22,coal);
  }
  hand(c,ft*tau/10000,34,6,'#cfb37a');hand(c,ft*tau/1000,58,3,paper);
  disk(c,0,0,6,brass);c.restore();
  instrument(c,640,238);
  c.save();c.rotate(-course);
  for(let i=0;i<36;i++){
    c.fillStyle=paper;c.fillRect(-1,-62,2,i%3?5:10);
    if(!(i%3))text(c,({0:'N',9:'E',18:'S',27:'W'})[i]||i,0,-41,16,i%9?paper:'#f4b859');
    c.rotate(tau/36);
  }
  c.restore();hand(c,0,29,4,'#ed803c');c.fillStyle='#ed803c';c.fillRect(-21,-3,42,4);c.restore();
  instrument(c,851,238);
  text(c,'L        R',0,-31,20);text(c,'TURN',0,12,12);
  for(const n of [-1,0,1]){c.save();c.rotate(n*.52);c.fillStyle=paper;c.fillRect(-2,-59,4,11);c.restore()}
  hand(c,clip(rate/3,-1.9,1.9)*.52,46,3,paper);
  c.fillStyle=paper;c.fillRect(-43,25,86,16);
  c.fillStyle=coal;for(const x of [-11,11])c.fillRect(x,25,2,16);
  disk(c,clip(slip*42,-34,34),33,7,'#231d14');c.restore();
}

export function telegraph(c,x,y,u,reply){
  c.save();c.translate(x,y);disk(c,0,0,106,brass);disk(c,0,0,100,paper);
  for(let i=-3;i<=3;i++){
    c.save();c.rotate(i*.68);
    const color=i<0?'#ab3122':coal;
    text(c,['СТОП','МАЛЫЙ','СРЕДН.','ПОЛНЫЙ'][Math.abs(i)],0,-76,13,color);
    c.fillStyle=color;c.fillRect(-2,-99,4,10);c.restore();
  }
  text(c,'НАЗАД       ВПЕРЁД',0,36,13,coal);
  text(c,'МАШИНА',0,59,13,coal);
  const arc=v=>v*.68;
  hand(c,arc(u),86,4,'#be4a20');hand(c,arc(reply),61,5,coal);disk(c,0,0,10,brass);
  c.restore();
}
