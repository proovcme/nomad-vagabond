import {forge} from '../refit/patina.js';
import {print} from '../props/shipInteriors.js';
import {finishes,ink,gold,bone,oak} from './architecture.js';
import {bar} from './plan.js';

const dark='#391f1c',red='#a33926',glass='#1a5646',ivory='#ffedcd';
function panel(scene,node,area,pub){
 const [,paint]=finishes[area.style];
 const label=pub?area.pub:area.shop;
 print(scene,node,'Affiche · '+label,[0,1.81,7.614],[0,Math.PI,0],3.09,2.13,(c,w,h)=>{
  c.fillStyle=paint;c.fillRect(0,0,w,h);
  c.fillStyle=bone;c.fillRect(12,12,w-24,h-24);
  c.fillStyle=ink;c.fillRect(18,18,w-36,h-36);
  c.fillStyle=paint;c.fillRect(24,128,w-48,232);
  const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
  disc(406,244,108,'#e89640');disc(406,244,90,'#ffcb69');
  for(let i=0;i<7;i++){
   c.fillStyle=i%2?bone:ink;c.fillRect(26,306+i*8,w-52,4);
  }
  if(!pub){
   c.fillStyle='#15382f';c.fillRect(22,126,w-44,246);
   c.textAlign='center';c.font='italic 52px Georgia';c.fillStyle=bone;
   c.fillText('Бакалея   ·   Comptoir',w/2,202,w-82);
   c.font='italic 33px Georgia';c.fillText('5 — 20',125,288);c.fillText('2 fr.',w-112,288);
   for(const x of [51,w-196])for(const y of [228,317])c.fillRect(x,y,145,3);
  }else if(['works','press'].includes(area.style)){
   c.fillStyle=ink;
   for(let i=0;i<5;i++){
    const x=27+77*i;
    c.fillRect(x,277-i*8,77,38+i*8);
    c.fillRect(x+12,241-i*19,28,44+i*18);
    c.fillRect(x+9,241-i*19,34,8);
   }
   c.strokeStyle=ink;c.lineWidth=12;
   c.beginPath();c.arc(543,198,45,0,Math.PI*2);c.moveTo(449,308);c.lineTo(543,158);c.lineTo(635,308);c.stroke();
   c.lineWidth=6;c.beginPath();c.moveTo(504,165);c.lineTo(288,267);c.moveTo(543,154);c.lineTo(543,334);c.stroke();
  }else if(['net','hanse','white'].includes(area.style)){
   c.fillStyle=bone;
   c.beginPath();c.moveTo(75,278);c.lineTo(187,157);c.lineTo(187,278);c.fill();
   c.beginPath();c.moveTo(200,143);c.lineTo(258,274);c.lineTo(200,274);c.fill();
   c.fillStyle=ink;c.beginPath();c.moveTo(57,284);c.lineTo(282,284);c.lineTo(252,314);c.lineTo(78,314);c.fill();
   c.fillRect(565,190,57,119);c.fillRect(551,183,85,14);c.fillStyle=bone;c.fillRect(572,158,43,23);
   c.fillStyle=ink;c.fillRect(560,148,65,11);
  }else{
  c.save();c.translate(350,244);c.rotate(-.128);
  c.fillStyle=bone;c.beginPath();c.ellipse(0,0,219,47,0,0,Math.PI*2);c.fill();
  c.fillStyle=ink;c.beginPath();c.ellipse(-11,8,194,30,0,0,Math.PI);c.fill();
  for(const s of [-1,1]){
   c.beginPath();c.moveTo(-124,0);c.lineTo(-182,s*63);c.lineTo(-211,s*62);c.lineTo(-201,0);c.fill();
  }
  c.fillRect(22,39,86,17);c.restore();
  }
  c.textAlign='center';c.fillStyle=bone;c.font='bold 77px Georgia';c.fillText(label,w/2,104,w-85);
  c.font='bold 39px Georgia';c.fillText(pub?area.meal.toUpperCase():area.goods.toUpperCase(),w/2,423,w-79);
  c.fillStyle='#edb261';c.font='bold 27px Georgia';c.fillText('✦     1 9 3 '+(area.serial%9)+'     ✦',w/2,473);
 },768,512);
}
function bottle(f,x,y,z,i){
 const c=[glass,'#884227','#aca34b','#283d31'][i%4];
 f.pipe([x,y,z],[x,y+.25,z],.072,c);
 f.pipe([x,y+.228,z],[x,y+.371,z],.032,c);
 f.pipe([x,y+.36,z],[x,y+.39,z],.039,i%2?red:gold);
 f.pipe([x,y+.075,z],[x,y+.175,z],.074,i%3?bone:red);
}
function seating(f,s,paint){
 const x=s*3.47;
 f.box(s*4.44,.88,2.97,.45,1.74,3.54,oak);
 f.case(s*4.18,.99,2.97,.28,1.05,3.22,paint);
 f.case(s*3.93,.44,2.97,.79,.23,3.23,paint);
 f.box(s*4,.18,2.97,.71,.39,3.09,dark);
 for(let i=0;i<7;i++)f.oval(s*4.036,1.17,1.73+.42*i,.04,.05,.05,gold);
 for(const z of [2.16,3.81]){
  f.pipe([x,.07,z],[x,.79,z],.089,ink);
  f.pipe([x,.07,z],[x,.15,z],.28,ink);
  f.pipe([x,.77,z],[x,.856,z],.57,gold);
  f.pipe([x,.855,z],[x,.89,z],.559,ivory);
  f.pipe([x,.9,z],[x,1.1,z],.081,bone);
  f.hoop(x+.092,1,z,.111,.023,bone,'z');
  f.pipe([x-s*.88,.04,z],[x-s*.88,.48,z],.093,ink);
  f.pipe([x-s*.88,.44,z],[x-s*.88,.56,z],.24,oak);
 }
}
function shelves(f,s,pub,no){
 const x=3.08*s;
 f.box(x,1.45,7.54,2.84,2.79,.45,dark);
 for(let row=0;row<4;row++){
  const y=.86+row*.53;
  f.box(x,y-.05,7.35,2.82,.095,.48,oak);
  f.box(x,y-.035,7.09,2.83,.037,.04,gold);
  for(let i=-4;i<=4;i++){
   const u=x+i*.3,id=row*5+i+no+6;
   if(pub||row===3)bottle(f,u,y,7.27,id);
   else{
    f.box(u,y+.19,7.26,.27,.39,.29,[red,glass,gold,oak][id%4]);
    f.box(u,y+.2,7.106,.215,.126,.024,bone);
    f.box(u,y+.21,7.088,.14,.028,.018,ink);
   }
  }
 }
}
function till(f,x){
 f.case(x,1.18,bar,.69,.19,.54,dark);
 f.case(x,1.39,bar+.09,.63,.36,.33,'#82602f');
 f.case(x,1.64,bar+.1,.44,.17,.22,ink);
 for(let i=-2;i<=2;i++)f.box(x+i*.067,1.64,bar-.015,.042,.08,.019,ivory);
 for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
  const X=x+i*.074,Z=bar-.1-j*.066;
  f.pipe([X,1.27,Z],[X,1.4-j*.041,Z],.015,ink);
  f.pipe([X,1.4-j*.041,Z],[X,1.42-j*.041,Z],.029,bone);
 }
}
function produce(f,x,y,z,area,i){
 if(['net','white','liner'].includes(area.style)){
  for(let j=-1;j<2;j++){
   f.oval(x+j*.17,y+.042,z,.18,.112,.58,'#85a5ac');
   f.oval(x+j*.17,y+.105,z-.155,.038,.014,.039,ink);
  }
 }else{
  f.case(x,y+.193,z,.54,.39,.51,i%2?bone:'#b3814a');
  f.box(x,y+.19,z,.077,.41,.536,red);
  f.box(x,y+.19,z,.563,.405,.067,red);
 }
}
export function room(scene,node,area,pub){
 const [,paint,trim]=finishes[area.style];
 const f=forge(scene,node,pub?'Пивной зал':'Бакалея');
 const roomColor=pub?'#dca95e':'#d6d3ac';
 f.box(0,2.98,3.98,9.82,.08,7.83,roomColor);
 for(let i=0;i<21;i++)f.box(0,.01,.23+.362*i,9.81,.033,.358,['#97623d','#ac744c','#935534'][i%3]);
 for(let j=0;j<2;j++)for(let i=-16;i<=16;i++)f.box(i*.29,.034,4.24+j*.29,.287,.016,.287,(i+j)%2?bone:ink);
 f.box(0,1.51,7.788,9.71,2.98,.11,oak);
 f.box(0,1.8,7.69,3.28,2.24,.14,gold);
 panel(scene,node,area,pub);
 for(const s of [-1,1]){
  f.box(s*4.785,1.5,4,.087,3,7.84,roomColor);
  f.box(s*4.72,.66,4,.06,1.32,7.84,oak);
  for(const h of [.14,1.35,2.82])f.box(s*4.66,h,4,.114,.104,7.84,dark);
  for(let i=0;i<10;i++)f.box(s*4.65,.69,i*.77+.5,.09,1.15,.064,dark);
  for(let j=0;j<3;j++){
   const z=1.48+2.42*j;
   f.box(s*2.35,2.89,z,4.77,.16,.13,oak);
   f.pipe([s*2.24,2.9,z],[s*2.24,2.31,z],.022,ink);
   f.oval(s*2.24,2.33,z,.77,.24,.77,trim);
   f.oval(s*2.24,2.234,z,.53,.27,.53,'#ffea9b');
  }
  // Staff door beyond the end of the bar, opening to the rear stair.
  f.box(s*4.611,1.17,6.31,.1,2.29,1.12,dark);
  f.box(s*4.551,1.17,6.31,.074,2.18,1,paint);
  f.oval(s*4.476,1.11,5.92,.109,.109,.106,gold);
  shelves(f,s,pub,area.serial);
  if(pub)seating(f,s,paint);
  else{
   for(let j=0;j<3;j++){
    const z=1.96+j*1.02;
    f.box(s*3.47,.47,z,2.14,.91,.98,oak);
    for(let i=-1;i<=1;i++)produce(f,s*3.47+i*.65,.93,z,area,j);
    for(const dir of [-1,1])f.box(s*3.47,.96,z+.45*dir,2.14,.18,.071,trim);
   }
  }
 }
 f.box(0,.511,bar,8.48,1.01,.76,oak);
 f.case(0,1.024,bar,8.72,.131,.98,dark);
 f.box(0,.974,bar-.482,8.42,.042,.047,gold);
 for(let i=-4;i<=4;i++){
  const x=i*.914;
  f.box(x,.54,bar-.393,.84,.71,.041,dark);
  f.box(x,.54,bar-.428,.747,.63,.05,paint);
  f.pipe([x,.19,bar-.39],[x,.19,bar-.67],.044,gold);
 }
 f.pipe([-4.15,.19,bar-.67],[4.15,.19,bar-.67],.041,gold);
 till(f,-1.47);
 if(pub){
  for(const x of [1,1.38,1.76]){
   f.pipe([x,1.09,bar],[x,1.53,bar],.083,gold);
   f.pipe([x,1.52,bar],[x,1.52,bar-.25],.048,gold);
   f.pipe([x,1.52,bar-.23],[x,1.39,bar-.23],.038,gold);
   f.pipe([x,1.49,bar],[x,1.73,bar+.104],.027,ink);
   f.oval(x,1.74,bar+.11,.124,.23,.124,oak);
  }
  for(const x of [-3.61,-2.98,2.81,3.12])bottle(f,x,1.09,bar,2);
 }else{
  f.case(1.48,1.18,bar,.56,.18,.49,glass);
  f.pipe([1.48,1.46,bar-.16],[1.48,1.46,bar+.16],.247,glass);
  f.pipe([1.48,1.46,bar-.176],[1.48,1.46,bar-.16],.211,ivory);
  f.bar([1.48,1.46,bar-.192],[1.59,1.58,bar-.192],.012,red);
  f.oval(1.48,1.736,bar,.71,.114,.6,gold);
 }
 f.finish();
 const tray=forge(scene,node,'Заказ');
 if(pub){
  tray.pipe([0,1.091,bar-.19],[0,1.134,bar-.19],.244,ivory);
  if(area.id==='esbjerg'||area.id==='Дувр'){
   tray.case(0,1.159,bar-.19,.366,.058,.214,oak);
   for(let i=-1;i<=1;i++)tray.oval(.101*i,1.207,bar-.19,.118,.074,.172,'#bfc9be');
   tray.hoop(0,1.244,bar-.19,.114,.019,'#a75e73','y');
  }else if(/суп|борщ|щи |рагу|похлёбка/.test(area.meal)){
   tray.pipe([0,1.14,bar-.19],[0,1.24,bar-.19],.181,bone);
   tray.pipe([0,1.24,bar-.19],[0,1.25,bar-.19],.166,red);
   tray.hoop(0,1.25,bar-.19,.35,.024,bone,'y');
  }else tray.oval(0,1.147,bar-.19,.34,.094,.28,'#d39339');
  tray.pipe([.42,1.09,bar-.15],[.42,1.29,bar-.15],.097,bone);
  tray.hoop(.51,1.19,bar-.15,.134,.028,bone,'z');
 }else produce(tray,-.774,1.09,bar-.086,area,0);
 return tray.finish();
}
