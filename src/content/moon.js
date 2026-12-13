// The same four pieces of the lunar disc are printed on the atlas and
// sampled as a celestial panorama. All coordinates are in lunar radii.
export function drawMoon(canvas){
  const g=canvas.getContext('2d'),tau=2*Math.PI;
  let seed=1939;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.save();
  g.scale(canvas.width/3.6,canvas.height/3.6);g.translate(1.8,1.8);g.rotate(-.255);
  const gold='#fab34c',lit='#ffde91',rust='#c24c2f',ink='#143a49',shade='#2b5361';
  const poly=(points,c)=>{
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();g.fillStyle=c;g.fill();
  };
  function oval(x,y,rx,ry,c,angle=0){
    g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.fillStyle=c;g.fill();
  }
  function belt(front){
    for(let i=0;i<4;i++){
      g.beginPath();g.ellipse(0,0,1.35+i*.093,.185+i*.026,0,front?0:Math.PI,front?Math.PI:tau);
      g.strokeStyle=i===0?rust:shade;g.lineWidth=i===0?.004:.0014;g.stroke();
    }
    for(let i=0;i<280;i++){
      const a=rand()*Math.PI+(front?0:Math.PI),r=1.27+.44*rand(),x=r*Math.cos(a),y=r*.15*Math.sin(a)+(rand()-.5)*.11;
      const s=.002+.039*rand()**5;
      poly([[x-s,y],[x,y-s*.72],[x+s,y],[x+.32*s,y+s]],rand()>.26?ink:rust);
      poly([[x-s,y],[x,y-s*.72],[x+.32*s,y+s]],rand()>.5?gold:shade);
    }
  }
  belt(false);
  const join=[.12,-.064];
  const north=[[.19,-1.44],[.12,-.85],[.225,-.69],[.049,-.475],[.084,-.346],[-.015,-.27],[.158,-.16],join];
  const east=[join,[.34,-.143],[.506,-.052],[.574,-.153],[.71,-.106],[.866,-.18],[1.51,-.14]];
  const south=[join,[-.072,.125],[.037,.224],[-.21,.41],[-.17,.519],[-.38,.652],[-.328,.71],[-.55,1.38]];
  const west=[[-1.42,.23],[-.772,.24],[-.718,.122],[-.44,.19],[-.375,.057],[-.124,.122],join];
  const reverse=a=>a.slice().reverse();
  const craters=[];
  for(let i=0;i<395;i++){
    const a=rand()*tau,r=Math.sqrt(rand())*.994;
    craters.push([r*Math.cos(a),r*Math.sin(a),.004+.081*rand()**6,a,r]);
  }
  function face(){
    oval(0,0,1,1,ink);
    g.save();g.beginPath();g.arc(0,0,.997,0,tau);g.clip();
    oval(-.17,-.15,1.09,1.093,shade);
    oval(-.37,-.29,1.18,1.132,'#779796');
    oval(-.455,-.38,1.18,1.11,'#cc6140');
    oval(-.526,-.424,1.173,1.104,'#ec8e51');
    oval(-.57,-.47,1.169,1.084,'#ffb963');
    oval(-.65,-.52,1.14,1.076,'#ffd688');
    for(let y=-1;y<1;y+=.015){
      g.fillStyle='#622c2826';g.fillRect(-1,y,2,.0027);
    }
    for(const [x,y,r,a,d] of craters){
      const size=r*Math.sqrt(1-d*d);
      oval(x,y,size,r,'#172e3b55',a);
      oval(x+r*.16,y+r*.24,size*.94,r*.96,'#fff0ba66',a);
      oval(x+r*.06,y+r*.07,size*.86,r*.87,x+y>.55?'#264654':'#b75332a3',a);
      oval(x-r*.04,y-r*.05,size*.74,r*.69,'#0e334332',a);
    }
    for(const [x,y,r] of [[-.468,-.459,.215],[.484,-.477,.121],[-.505,.421,.123],[.143,.58,.164]]){
      for(let j=0;j<52;j++){
        const a=rand()*tau,len=r*(1+rand()**3*1.5);
        poly([[x,y],[x+len*Math.cos(a),y+len*Math.sin(a)],[x+r*.1,y]],'#fff3c42a');
      }
      oval(x,y,r*.84,r,lit,-.7);
      oval(x-.012,y-.01,r*.81,r*.95,rust,-.7);
      oval(x-.005,y-.002,r*.69,r*.81,'#764337',-.7);
      oval(x+.014,y+.022,r*.58,r*.65,'#d67543',-.7);
      oval(x+.017,y+.018,r*.18,r*.16,lit);
    }
    g.restore();
  }
  for(const [outline,dx,dy] of [
    [[...north,...reverse(west),[-1.4,-1.4]],-.046,-.032],
    [[...north,...east,[1.44,-1.44]],.067,-.084],
    [[...west,...south,[-1.4,1.4]],-.084,.056],
    [[...reverse(south),...east,[1.4,1.4]],.058,.032],
  ]){
    for(const k of [.29,.54,.79,1]){
      g.save();g.translate(dx*k,dy*k);poly(outline,'transparent');g.clip();
      if(k===1)face();else oval(0,0,.997,.997,k===.29?gold:k===.54?rust:ink);
      g.restore();
    }
  }
  for(let i=0;i<90;i++){
    const t=rand()*tau,r=1.08+rand()**2*.42,x=Math.cos(t)*r,y=Math.sin(t)*r,s=.004+rand()**4*.063;
    poly([[x-s,y],[x,y-s],[x+s,y+s*.36],[x,y+s]],ink);
    poly([[x-s,y],[x,y-s],[x+s,y+s*.36]],i%3?rust:gold);
  }
  belt(true);
  g.restore();
}
export function moonPlate(element){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1536;canvas.setAttribute('aria-hidden','true');
  drawMoon(canvas);element.appendChild(canvas);
}
