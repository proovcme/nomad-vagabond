// The three landfalls are shown on a compressed pilot chart.
export const oceanPorts=[
 ['horta',216,142,-3340,187,115,'heath'],
 ['dakar',1230,39,-2140,202,119,'shingle'],
 ['belem',-484,-21,-894,199,112,'fields']
];
export const transits={
 horta:['HORTA   •   CABOS','Кабельный двор','cable'],
 dakar:['DAKAR   •   ESCALE','Воздушная почта','oil'],
 belem:['BELÉM   •   MERCADO','Рынок у реки','coffee']
};
const iron='#1c3441',yellow='#e4a449',green='#136359',red='#a54b2b',cream='#eed7a1';
function mast(f,x,y,z,h){
 for(const s of [-1,1]){
  f.bar([x+4*s,y,z],[x+.48*s,y+h,z],.265,iron);
  f.bar([x,y,z+3*s],[x,y+h,z],.19,green);
  for(let i=0;i<8;i++){
   const k=i/8,m=k+.125;
   f.bar([x+s*(4-3.52*k),y+k*h,z],[x-s*(4-3.52*m),y+m*h,z],.101,i%2?red:yellow);
  }
  f.pipe([x,y+h*.884,z],[x+10*s,y,z-4],.06,iron);
 }
 f.oval(x,y+h+.43,z,1.3,1.48,1.3,'#ffb331');
}
function palm(f,x,y,z,k,near){
 const h=7+k%4,dx=1.13*Math.sin(k);
 f.pipe([x,y,z],[x+dx,y+h,z],.195,'#674329');
 for(let i=0;i<9;i++){
  const a=i*2.39+k,c=Math.cos(a),s=Math.sin(a);
  const mid=[x+dx+c*1.41,y+h+1.24,z+s*1.41],tip=[x+dx+c*3.47,y+h-.63+i%3,z+s*3.47];
  f.bar([x+dx,y+h,z],mid,.147,green);
  for(const sign of [-1,1])f.cloth([mid[0]+s*.41*sign,mid[1],mid[2]-c*.41*sign],tip,.36,i%2?'#517235':'#275131');
  if(near)f.bar(mid,tip,.071,green);
 }
}
export function landmark(f,id,x,y,z,near){
 if(id==='horta'){
  for(const s of [-1,1])mast(f,x+s*14,y,z,51);
  for(let j=0;j<4;j++)for(let i=-6;i<6;i++){
   const p=k=>[x+k*14/6,y+49-3*j-4*(1-k*k/36),z];
   f.pipe(p(i),p(i+1),.061,iron);
  }
  f.box(x,y+3.46,z,15.2,7,10,cream);
  f.box(x,y+5.23,z,15.34,2,10.16,green);
  for(const s of [-1,1]){
   f.pipe([x+4.4*s,y+7,z],[x+4.4*s,y+11,z],.19,iron);
   for(let j=0;j<5;j++)f.oval(x+4.4*s,y+8+j*.66,z,1.54,.44,1.54,cream);
  }
  for(let i=0;i<4;i++)f.hoop(x,y+2,z-5.3-i*.19,2.4+i*.52,.184,'#b86536','z');
 }else if(id==='dakar'){
  mast(f,x,y,z,33);
  f.oval(x+28,y+34,z,57,12.4,12.4,'#bfb89f');
  for(const s of [-1,1]){
   f.box(x+51,y+34+s*4.65,z,7,7,.55,red);
   f.box(x+51,y+34,z+s*4.65,7,.51,7,red);
   f.pipe([x+35,y+29,z+s*3],[x+12,y+1,z+s*9],.079,iron);
  }
  for(let j=-4;j<=4;j++)f.hoop(x+28+j*5.36,y+34,z,12.42*Math.sqrt(1-(j*5.36/28.5)**2),.136,green);
  f.case(x+21,y+27.63,z,9,2.63,3.54,red);
  f.box(x+21,y+27.86,z,9.12,.813,3.63,iron);
 }else{
  for(const s of [-1,1]){
   const u=x+6.6*s;
   f.box(u,y+5,z,4.35,10,7,green);
   f.box(u,y+7.82,z,4.48,2.49,7.19,cream);
   f.oval(u,y+10.41,z,6.51,5,8.52,red);
   f.pipe([u,y+12,z],[u,y+18,z],.11,iron);
   f.cloth([u,y+18,z],[u+2.5,y+17.6,z+.57],1.27,yellow);
  }
  for(let j=-4;j<=4;j++)f.box(x+j,y+7.2-j*j*.121,z,1.044,.656,8,green);
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)f.oval(x+i*1.26,y+1+j*.41,z-4.1,.56,.58,.624,i%2?yellow:red);
 }
 if(id!=='horta')for(const s of [-1,1])for(let i=0;i<3;i++)palm(f,x+s*(10+i*2.5),y,z-8+i*3,i+s*5,near);
}

// Street fittings go into the existing quay batch and only exist at walking range.
// Keep the post, rails and the path used by the porters clear.
export function arcadeFront(f,id,x,y,z,side,i,boxes){
 const wall=x-5.22*side;
 const stand=(u,v,w,d)=>boxes.push({x:u,z:v,w,d});
 if(id==='horta'){
  const blue='#245080';
  for(let j=0;j<20;j++){
   f.box(wall-side*.27,y+.68,z+(j-9.5)*.51,.1,.76,.495,(i+j)%2?blue:cream);
  }
  for(const s of [-1,1]){
   const u=wall-side*.84,v=z+2.18*s;
   f.box(u,y+1.01,v,.65,.24,1.58,blue);
   for(let j=-2;j<=2;j++)f.oval(u,y+1.23,v+j*.29,.44,.44,.45,j%2?'#b0a7d9':'#7fabd1');
  }
  if(i===1||i===3){
   const u=wall-side*1.48;
   for(const a of [-1,1])f.pipe([u-a*.53,y+1,z],[u-a*.39,y+1,z],1,green);
   f.pipe([u-.44,y+1,z],[u+.44,y+1,z],.795,'#a7562b');
   stand(u,z,1.25,2.1);
  }
  return;
 }
 if(id==='dakar'){
  const u=wall-side*1.72;
  f.box(u+side*.96,y+3.26,z,2.47,.31,10.69,cream);
  for(const s of [-1,1]){
   const v=z+3.79*s;
   f.box(u,y+1.57,v,.39,3.22,.42,'#ead3ac');
   f.box(u,y+.39,v,.56,.81,.62,red);
   for(let j=0;j<3;j++)f.box(u,y+3-j*.17,v,.58,.18,2.71-j*.76,cream);
   stand(u,v,.56,.62);
  }
  if(i%2===0){
   const X=u+side*.06;
   palm(f,X,y,z,i+3+(side+1),true);
   f.pipe([X,y,z],[X,y+.74,z],.66,red);stand(X,z,1.3,1.3);
  }
  return;
 }
 const u=wall-1.42*side,paint=i%2?'#277e68':'#bc4224';
 const slant=BABYLON.Quaternion.RotationAxis(BABYLON.Axis.Z,side*.26);
 const canvas=BABYLON.VertexData.CreateBox({width:3.19,height:.084,depth:.623});
 for(let j=-7;j<=7;j++){
  const v=z+j*.624,col=j%2?paint:cream;
  f.shape(canvas,u,y+3.01,v,col,slant);
  f.box(u-side*1.51,y+2.46,v,.072,.32,.622,col);
 }
 for(const s of [-1,1]){
  const v=z+s*2.31;
  f.box(u,y+.54,v,1.27,1.06,2.62,'#794125');
  for(let j=0;j<3;j++)f.box(u-side*.65,y+.32+j*.29,v,.069,.077,2.62,'#d09052');
  for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++)f.oval(u+k*.34,y+1.17+.12*(1-Math.abs(k)),v+j*.32,.36,.33,.36,[yellow,'#b13220','#94a437'][(j+3+i)%3]);
  stand(u,v,1.34,2.62);
 }
}
