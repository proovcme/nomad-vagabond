// The cutaway stops at the centreline. Furnish the occupied side only on
// entering a room. Coordinates are relative to the deck and the cut plane.
import {fittings} from '../props/shipInteriors.js';
import {layouts} from './fleetSections.js';

const ink='#152f3e',sea='#2a5966',sage='#60928a',paper='#f7e3b8',white='#ffefcf',
  gold='#efa33f',wine='#ae3927',oak='#9f5831',tan='#c98a50',iron='#486c77',coal='#192731';

function lithograph(root,type,x,y,z,w,h,angle){
  const B=BABYLON,scene=root.getScene(),name='Ship print · '+type;
  const tex=new B.DynamicTexture(name,{width:512,height:512},scene,true);
  const c=tex.getContext();
  function rect(color,...p){c.fillStyle=color;c.fillRect(...p)}
  function line(color,width,...p){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...p[0]);
    for(const point of p.slice(1))c.lineTo(...point);
    c.stroke();
  }
  function poly(color,...p){
    c.fillStyle=color;c.beginPath();for(const point of p)c.lineTo(...point);c.closePath();c.fill();
  }
  function text(str,y,size,color=ink){
    c.font='900 '+size+'px Arial';c.fillStyle=color;c.textAlign='center';c.fillText(str,256,y,466);
  }
  rect(paper,0,0,512,512);
  if(type==='menu'){
    rect('#193f42',9,9,494,494);
    text('СЕГОДНЯ',84,62,paper);rect(gold,55,106,402,4);
    for(const [i,s] of ['Суп гороховый','Треска с луком','Чай с лимоном'].entries())text(s,187+i*79,46,white);
    rect(gold,55,397,402,4);text('Ложки вернуть к ужину',459,34,paper);
  }else if(type==='poster'){
    rect('#3993a3',14,14,484,370);
    c.fillStyle=gold;c.beginPath();c.arc(358,148,103,0,Math.PI*2);c.fill();
    poly(white,[14,137],[237,116],[14,173]);
    poly(white,[304,193],[498,159],[498,174]);
    poly(ink,[17,307],[453,218],[365,345],[111,368]);
    poly(wine,[65,334],[399,295],[367,347],[113,370]);
    poly(white,[90,292],[91,239],[284,196],[346,241]);
    for(let i=0;i<9;i++)rect(ink,101+i*21,253-i*4,13,9);
    for(const i of [0,1]){rect(wine,146+i*59,166-i*15,38,64);rect(ink,146+i*59,156-i*15,38,16)}
    for(let i=0;i<4;i++)line(paper,4,[15,348+i*10],[189+i*39,334+i*10]);
    text('ДЬЕП  •  ДУВР',450,63);text('ВОЗДУШНАЯ ЛИНИЯ',485,24,wine);
  }else if(type==='chart'){
    rect('#96b7b1',10,10,492,492);
    for(let i=0;i<11;i++){rect('#749d9e',10,22+46*i,492,2);rect('#749d9e',22+46*i,10,2,492)}
    poly(paper,[10,10],[502,10],[502,53],[416,116],[369,100],[277,159],[238,141],[162,216],[10,238]);
    poly(paper,[10,502],[10,443],[84,424],[124,462],[254,368],[343,355],[395,283],[502,211],[502,502]);
    line(wine,5,[274,372],[220,269],[254,225],[406,110]);
    for(const [a,b] of [[274,372],[406,110],[220,269],[254,225]])rect(ink,a-6,b-6,12,12);
    text('ЛА-МАНШ',67,47);text('ДЬЕП      51° N',474,25);
    for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?25:47;line(ink,3,[101,324],[101+r*Math.sin(a),324+r*Math.cos(a)])}
  }else{
    text(type==='clinic'?'ТЕМПЕРАТУРА':'РАДИОЖУРНАЛ',64,47);
    for(let i=0;i<16;i++){
      rect('#aeaf99',24,88+i*24,464,2);
      rect('#aeaf99',40+i*28,88,1,359);
      if(type==='clinic')continue;
      if(i<11)for(let k=0;k<6;k++)rect(ink,48+k*70,98+i*24,24+26*Math.sin(i+3*k)**2,6);
    }
    if(type==='clinic')line(wine,6,[40,142],[86,185],[154,129],[211,256],[251,193],[322,270],[363,266],[439,358],[470,345]);
    else text('Дувр  •  06.40',492,27,wine);
  }
  tex.update();tex.anisotropicFilteringLevel=4;
  const card=B.MeshBuilder.CreatePlane(name,{width:w,height:h},scene);
  card.parent=root;card.position.set(x,y,z);card.rotation.y=angle;
  const mat=card.material=new B.StandardMaterial(name,scene);
  mat.diffuseTexture=tex;mat.specularColor.setAll(0);mat.backFaceCulling=false;
  card.isPickable=false;
}

export function cabinLife(ship,key,zone){
  const B=BABYLON,scene=ship.getScene();
  const {left:a,right:b,offset=0,top,bottom,hi,lo,title}=zone;
  const root=new B.TransformNode('Life · '+title,scene);
  root.parent=ship;root.position.set(0,bottom,offset);
  const k=fittings(scene,root,'Cabin furniture · '+title);
  const {box,pipe,hoop,oval,bar,rounded,cloth}=k;
  const wide=b-a,H=top-bottom,D=hi-offset,back=lo-offset;
  const bro=key==='cruiser',ticks=[];
  // Soft contact under fixed furniture. All ellipses share one draw call.
  const shadows={positions:[],indices:[],colors:[]};
  function shade(x,z,w,d){
    const start=shadows.positions.length/3;
    for(let j=0;j<3;j++)for(let i=0;i<20;i++){
      const t=i*Math.PI/10,r=[0,.47,1][j];
      shadows.positions.push(x+r*w*Math.sin(t),.016,z+r*d*Math.cos(t));
      shadows.colors.push(.028,.075,.105,[.58,.36,0][j]);
      if(!j)continue;
      const p=start+20*j+i,q=start+20*j+(i+1)%20;
      shadows.indices.push(p,q,p-20,p-20,q,q-20);
    }
  }
  const tin=(x,y,z,r,h,c)=>pipe([x,y,z],[x,y+h,z],r,c);
  function cup(x,y,z,c=paper){
    tin(x,y,z,.075,.142,c);tin(x,y+.14,z,.077,.009,ink);tin(x,y+.149,z,.066,.003,oak);
    hoop(x+.077,y+.073,z,.09,.017,c,'z');
  }
  function bottle(x,y,z,c,r=.066){
    tin(x,y,z,r,.19,c);oval(x,y+.19,z,r*2,.083,r*2,c);
    tin(x,y+.205,z,r*.43,.08,c);tin(x,y+.28,z,r*.5,.021,gold);tin(x,y+.04,z,r+.003,.088,paper);
  }
  function chest(x,y,z,w,c){
    if(y<.03)shade(x,z,w*.94,.47);
    box(x,y+.149,z,w,.29,.46,c);box(x,y+.317,z,w+.023,.055,.48,c);
    for(const s of [-1,1]){
      box(x+s*w*.33,y+.171,z,.041,.354,.496,oak);
      box(x+s*w*.33,y+.25,z+.253,.069,.083,.012,gold);
    }
    box(x,y+.17,z+.239,w*.22,.043,.029,ink);
  }
  function letter(x,y,z,angle){
    box(x,y+.007,z,.247,.009,.165,paper,angle);
    box(x+.078,y+.014,z+.036,.051,.006,.056,wine,angle);
    for(let i=0;i<3;i++)box(x-.034,y+.013,z-.024+i*.017,.113,.004,.006,iron,angle);
  }
  function books(x,y,z,n){
    for(let i=0;i<n;i++){
      const X=x+i*.075,h=.24+.068*Math.cos(i*2);
      box(X,y+h/2,z,.072,h,.207,[wine,sea,tan,ink,sage][i%5]);
      for(const q of [.2,.82])box(X,y+h*q,z+.105,.068,.011,.007,gold);
    }
  }
  function striped(x,y,z,c){
    // A jersey or oilskin hanging from a wooden peg.
    pipe([x,y+.105,z-.13],[x,y+.105,z+.035],.023,gold);
    for(const s of [-1,1]){
      bar([x,y+.1,z],[x+.224*s,y,z],.019,oak);
      bar([x+.19*s,y-.035,z],[x+.286*s,y-.466,z+.019],.066,c);
    }
    box(x,y-.324,z,.4,.655,.105,c);
    if(c===paper)for(let i=0;i<10;i++)box(x,y-.109-i*.054,z+.054,.402,.022,.009,sea);
    else for(const s of [-1,1])box(x+s*.103,y-.41,z+.055,.118,.139,.025,oak);
    box(x,y-.02,z+.05,.139,.057,.024,ink);
  }
  function curtain(x,y,z,h,c){
    pipe([x-.29,y+.04,z],[x+.33,y+.04,z],.021,gold);
    for(let i=0;i<10;i++){
      const p=j=>[x-.275+j*.055,y,z+(j%2?.052:0)];
      cloth(p(i),p(i+1),h-.015*(i%2),c);
      if(!(i%2))hoop(...p(i),.124,.011,gold);
    }
    box(x,y-h*.6,z+.053,.56,.05,.024,tan);
  }
  function watch(x,y,z){
    pipe([x,y,z-.07],[x,y,z],.275,ink);
    pipe([x,y,z],[x,y,z+.023],.243,paper);
    hoop(x,y,z+.02,.495,.032,gold,'z');
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      bar([x+.19*Math.sin(a),y+.19*Math.cos(a),z+.028],[x+.224*Math.sin(a),y+.224*Math.cos(a),z+.028],.008,ink);
    }
    const hands=fittings(scene,root,'Clock hands');
    hands.bar([0,0,0],[-.116,.046,0],.014,ink);
    hands.bar([0,0,0],[.129,.134,0],.01,ink);
    hands.finish().position.set(x,y,z+.047);
    const sec=fittings(scene,root,'Seconds');
    sec.bar([0,-.045,0],[0,.203,0],.005,wine);
    const s=sec.finish();s.position.set(x,y,z+.067);
    ticks.push(t=>s.rotation.z=-Math.floor(t)*Math.PI/30);
  }
  function poster(type,x,y,z,w,h,angle=0){
    box(x,y,z,w+.065,h+.065,.041,oak,angle);
    lithograph(root,type,x+Math.sin(angle)*.024,y,z+Math.cos(angle)*.024,w,h,angle);
  }
  function steam(x,y,z){
    const puff=new B.DynamicTexture('Steam',{width:64,height:64},scene,false);
    const c=puff.getContext(),g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fff6dc');g.addColorStop(1,'#fff6dc00');
    c.fillStyle=g;c.fillRect(0,0,64,64);puff.update();puff.hasAlpha=true;
    const p=new B.ParticleSystem('Tea steam',25,scene);
    p.emitter=new B.Vector3(x,bottom+y,z);p.particleTexture=puff;
    p.minEmitBox.set(-.04,0,-.04);p.maxEmitBox.set(.04,.04,.04);
    p.direction1.set(-.09,.29,-.06);p.direction2.set(.09,.47,.04);
    p.color1=new B.Color4(1,.95,.83,.3);p.color2=new B.Color4(.92,.9,.82,.22);
    p.colorDead=new B.Color4(.94,.9,.84,0);p.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;
    p.minLifeTime=1.1;p.maxLifeTime=1.7;p.updateSpeed=.016;p.emitRate=11;
    p.addSizeGradient(0,.1);p.addSizeGradient(1,.54);
    root.onEnabledStateChangedObservable.add(enabled=>enabled?p.start():p.stop());
    p.start();
  }

  // Recesses to either side of the water-tight door.
  const height=Math.min(1.52,H*.65),scale=Math.min(1,H/2.5);
  if(!zone.full){
    for(const end of [a,b]){
      const sign=end===a?1:-1,u=Math.min(1,H/2.3);
      for(const s of [-1,1]){
        const z=D*.5+s*.564*u;
        box(end+sign*.032,.998*u,z,.058,1.996*u,.081*u,ink);
        for(let i=0;i<6;i++)pipe([end+sign*.058,(.146+i*.333)*u,z],
          [end+sign*.076,(.146+i*.333)*u,z],.022*u,gold);
      }
      box(end+sign*.032,1.982*u,D*.5,.066,.088*u,1.21*u,ink);
    }
  }
  if(wide>3.4&&back<-.92){
    for(const end of [a,b]){
      const side=end===a?1:-1;
      const type=title==='Радиорубка'?'log':title==='Лазарет'?'clinic':'poster';
      poster(end===a?type:zone.bridge?'log':'poster',end+side*.148,height,Math.max(back*.48,-1.7),scale*.9,scale*1.03,side*Math.PI/2);
    }
  }
  const living=/кубрик|экипаж/i.test(title);
  if(living&&D>1.3&&wide>4){
    for(let i=0;i<Math.floor(wide/6.7);i++){
      const x=a+2.35+i*6.7;
      box(x,1.34*scale,D-.17,1.92,.17,.061,oak);
      striped(x-.56,1.25*scale,D-.288,i%2?tan:paper);
      striped(x+.03,1.25*scale,D-.288,i%2?sea:gold);
      chest(x,.01,D-.385,1.29,i%2?sea:tan);
      if(i%3===0)poster('poster',x+.94,1.34*scale,D-.23,.57,.81,Math.PI);
    }
  }
  if(!zone.bridge&&!zone.full&&D>2&&wide>4){
    // Break the long run of steel plates with a ribbed non-slip runner.
    const z=D*.51,w=wide-.52,d=Math.min(1.34,D*.53);
    box((a+b)/2,.009,z,w,.008,d,ink);
    for(const s of [-1,1]){
      box((a+b)/2,.014,z+s*(d*.5-.064),w,.003,.035,iron);
      box((a+b)/2,.014,z+s*(d*.5-.13),w,.003,.019,living?tan:sage);
    }
    for(let X=a+.55;X<b-.4;X+=.44)box(X,.014,z,.015,.002,d-.36,sea);
  }
  function cabin(x,y,z,i){
    chest(x+.45,y,z,.79,i%2?sea:tan);
    shade(x,z-.71,1.58,1.01);
    if(i%3!==2){
      pipe([x-.94,y+1.79,z+.092],[x+.94,y+1.79,z+.092],.022,oak);
      for(const s of [-1,1])bar([x+s*.94,y+1.79,z+.092],[x+s*.94,y+1.67,z-.28],.022,iron);
    }
    if(i%3===0)striped(x-.69,y+1.68,z+.115,paper);
    else if(i%3===1)curtain(x+.51,y+1.66,z+.09,1.16,sea);
    else{
      box(x,y+.81,z,.98,.061,.32,oak);
      for(const s of [-1,1])bar([x+s*.381,y+.782,z+.09],[x+s*.381,y+.52,z-.27],.025,iron);
      books(x-.38,y+.842,z,5);cup(x+.19,y+.842,z);
    }
  }
  if(bro&&title==='Кубрик'){
    for(const [i,x] of [-39.42,-36.74,-34.06,-31.38,-28.7].entries()){
      cabin(x,0,-1.52,i);
      if(i===2||i===0){
        curtain(x+.65,2.77,-1.64,1.89,i?wine:sage);
        for(const s of [-1,1])pipe([x+.65+s*.27,2.81,-1.64],[x+.65+s*.27,2.81,-2.14],.022,gold);
      }
      for(const [j,Y] of [.39,1.31,2.23].entries()){
        const z=-2.64;
        box(x+.05,Y+.365,z+.46,.41,.068,.35,i%2?sage:paper,-.11);
        box(x+.05,Y+.421,z+.46,.4,.05,.35,j===1?paper:sea,-.11);
        if((i+j)%3===1)letter(x-.405,Y+.225,z+.46,.2);
        // Rolled bedding, reading lights and pictures fixed to the berth.
        pipe([x-.5,Y+.43,z-.49],[x-.5,Y+.43,z+.19],.105,j?tan:sage);
        box(x-.8,Y+.606,z-.77,.54,.31,.05,oak);
        box(x-.8,Y+.606,z-.735,.47,.24,.029,(i+j)%2?sage:paper);
        box(x-1.11,Y+.58,-2,.153,.104,.104,gold);
        oval(x-1.11,Y+.526,-2,.123,.085,.109,white);
      }
    }
    box(-35.42,2.7,-1.864,.137,1.24,.148,oak);
    watch(-35.42,2.78,-1.74);
  }
  if(!bro)for(const [l,r,y,h,type] of layouts[key]){
    if(type!=='crew'||l<a-.1||r>b+.1||Math.abs(y-bottom)>.21)continue;
    const shaft=r-l<6?r-.54*Math.min(1,(h-y)/4):l+(r-l)*.54;
    const levelHeight=(h-y)/Math.max(1,Math.floor((h-y)/2.56));
    for(let t=l+.58,i=0;t<r-2.27;t+=2.98,i++){
      if(r-l>=6&&Math.abs(t+1-shaft)<1.43)continue;
      if(Math.floor((t-l)/3)%4===1){
        cup(t+1.09,.822,-1);letter(t+1.53,.825,-.87,-.15);
        continue;
      }
      const z=-Math.min(1,(h-y)/4);
      if(levelHeight>2.11)cabin(t+1,0,z+.71,i);
      for(const dy of levelHeight<2.1?[.45]:[.45,1.29]){
        box(t+1.61,dy+.384,z,.37,.075,.56,i%2?wine:tan);
        box(t+1.61,dy+.44,z,.38,.04,.54,paper);
        letter(t+.648,dy+.27,z+.21,-.2);
      }
    }
  }
  if(bro&&title==='Камбуз'){
    for(const x of [-38.83,-34.94]){
      shade(x,-3.14,2.71,2.22);
      // An unfinished meal. A breadboard, sliced rye, steaming soup and jam.
      for(const i of [-1,0,1]){
        const X=x+i,z=-2.78;
        tin(X,1.032,z,.246,.012,oak);
        tin(X,1.044,z,.234,.012,i?gold:wine);
        for(let j=0;j<5;j++)oval(X+.13*Math.cos(j*2.7),1.061,z+.14*Math.sin(j*2.7),.059,.024,.044,j%2?sage:paper);
        bar([X+.24,.979,z+.03],[X+.37,.979,z+.43],.012,iron);
        oval(X+.24,.983,z+.03,.075,.026,.13,iron);
        tin(X+.36,1.262,-3.22,.11,.008,oak);
        hoop(X+.467,1.13,-3.22,.151,.02,sea,'z');
      }
      rounded(x-.61,.994,-3.53,.81,.068,.37,tan);
      oval(x-.77,1.137,-3.53,.409,.243,.29,oak);
      for(let j=0;j<4;j++)oval(x-.56+j*.068,1.109,-3.53,.055,.179,.257,paper);
      bottle(x+.73,.96,-3.69,sage,.089);bottle(x+.48,.96,-3.69,wine);
      tin(x+.05,.96,-3.64,.145,.29,sea);tin(x+.05,1.25,-3.64,.16,.032,gold);
      oval(x+.05,1.3,-3.64,.106,.064,.08,ink);
      hoop(x+.195,1.116,-3.64,.214,.032,oak,'z');
      pipe([x-.056,1.02,-3.64],[x-.24,1.255,-3.64],.045,sea);
      steam(x-.235,1.27,-3.64);
      // Suspended enamel lamps with brass rims, just above the tables.
      pipe([x,3.54,-2.91],[x,2.38,-2.91],.026,coal);
      oval(x,2.38,-2.91,.73,.279,.73,sea);
      tin(x,2.288,-2.91,.378,.038,gold);tin(x,2.256,-2.91,.326,.032,white);
    }
    for(const x of [-39.22,-35.09]){
      box(x,1.77,-4.99,2.37,1.8,.26,oak);
      box(x,1.77,-4.83,2.22,1.71,.095,sea);
      for(let j=0;j<3;j++){
        const y=1.14+j*.48;
        box(x,y,-4.74,2.33,.061,.46,tan);
        for(let i=0;i<8;i++){
          const X=x-.91+i*.255;
          if(j===0)cup(X,y+.032,-4.688,i%2?paper:gold);
          else bottle(X,y+.031,-4.7,[oak,sage,wine,iron][(i+j)%4],.083);
        }
        pipe([x-1.144,y+.135,-4.526],[x+1.144,y+.135,-4.526],.018,gold);
      }
    }
    poster('menu',-37.15,1.973,-4.85,1.47,1.64);
    watch(-33.56,2.13,-5.015);
    shade(-33.95,-.29,1,.69);
    // Pantry built against the end of the stove partition.
    box(-32.8,1.01,-1.47,.56,2.02,1.34,sea);
    for(let i=0;i<4;i++){
      const y=.32+i*.451;
      box(-32.8,y,-.73,.54,.381,.12,oak);
      box(-32.8,y,-.653,.236,.054,.045,gold);
    }
    for(const x of [-31.08,-28])steam(x,2.16,-3.44);
  }
  if(bro&&title==='Лазарет'){
    for(const x of [30,33,36]){
      shade(x,-2.64,1.77,1.34);
      shade(x-1.17,-1.351,.64,.59);
      const X=x-1.17;
      box(X,.463,-1.351,.64,.887,.595,sage);
      box(X,.943,-1.351,.695,.086,.626,white);
      for(let j=0;j<3;j++){
        box(X,.203+j*.277,-1.043,.567,.236,.052,paper);
        box(X,.203+j*.277,-1.005,.168,.026,.042,oak);
      }
      bottle(X-.15,.988,-1.392,oak);cup(X+.081,.988,-1.272);
      tin(X,0,-1.351,.15,.062,ink);
      const q=x+.99;
      pipe([q,0,-2.997],[q,2.54,-2.997],.024,iron);
      pipe([q,2.54,-3.99],[q,2.54,-1.61],.023,iron);
      for(let i=0;i<18;i++){
        const p=j=>[q+.081*(j%2),2.503,-3.95+j*.082];
        cloth(p(i),p(i+1),2.18,sage);
      }
      poster('clinic',x,1.755,-5.104,.614,.82);
      box(x,1.16,-4.96,2.18,.091,.47,paper);
      for(let i=0;i<3;i++)bottle(x-.79+i*.21,1.207,-4.86,i===0?sage:tan);
      letter(x+.47,.864,-2.29,-.28);
    }
    for(const s of [-1,1]){
      box(39+s*.989,1.358,-3.368,.051,2.57,.055,sage);
      box(39+s*.085,1.046,-3.341,.048,.224,.098,oak);
      for(let j=0;j<5;j++)box(39+s*.68,2.19+j*.073,-3.371,.46,.026,.062,iron);
    }
    box(39,.168,-3.371,2.14,.176,.059,sage);
    watch(37.244,2.49,-5.029);
    shade(38.85,-1.83,1.45,.818);
    box(38.85,.878,-1.83,1.68,.112,.72,white);
    for(const s of [-1,1])for(const j of [-1,1]){
      pipe([38.85+s*.74,.08,-1.83+j*.294],[38.85+s*.74,.904,-1.83+j*.294],.036,iron);
      tin(38.85+s*.74,0,-1.83+j*.294,.077,.09,coal);
    }
    box(38.85,.206,-1.83,1.63,.081,.676,sage);
    for(let i=0;i<3;i++)box(38.57,.302+i*.116,-1.83,.91,.104,.527,paper);
    for(let i=0;i<5;i++)bottle(38.26+i*.193,.937,-2,i%2?oak:sea);
    tin(39.368,.936,-1.77,.221,.245,iron);tin(39.368,1.181,-1.77,.23,.043,paper);
  }
  if(zone.bridge){
    const radio=title==='Радиорубка';
    if(wide>4.5){
      const X=a+1.08;
      poster(radio?'log':'chart',X,H*.61,back+.151,1.423,Math.min(1,H*.5));
      box(X,.776,back+.474,1.69,.097,.762,oak);
      for(const s of [-1,1])box(X+s*.699,.377,back+.434,.107,.752,.657,sea);
      letter(X,.829,back+.74,.27);books(X-.67,.83,back+.415,4);cup(X+.574,.826,back+.518);
      watch(a+2.356,H*.66,back+.16);
    }
    if(bro&&radio){
      cup(-15.091,.708,-.535);letter(-14.284,.746,-.345,-.15);
      books(-13.93,.711,-.643,4);
      for(let i=0;i<9;i++){
        const x=-17.32+i*.246;
        pipe([x,1.78,-1.11],[x,1.93,-1.11],.018,ink);
        pipe([x,1.93,-1.11],[x,1.93,-1.44],.016,ink);
      }
    }
    if(bro&&!radio){
      books(-13.86,.949,-.83,6);cup(-13.14,.949,-.66);letter(-12.747,.959,-.597,.17);
    }
  }
  if(title==='Машины'||title==='Мастерская'||title==='Трюм'||title==='Ангар'){
    const wall=zone.full?8.52:D-.248;
    if(D>2.65){
      const count=Math.ceil(wide/13);
      for(let i=0;i<count;i++){
        const x=a+wide*(i+.54)/count;
        if(zone.full&&x>-7&&x<8)continue;
        const z=wall-.356;
        shade(x,z,1.83,.8);
        box(x,.449,z,2.51,.864,.61,sea);
        box(x,.93,z,2.57,.112,.68,oak);
        for(let j=0;j<4;j++){
          box(x,.161+j*.194,z-.31,2.35,.151,.047,iron);
          for(const d of [-1,1])box(x+d*.724,.161+j*.194,z-.36,.293,.051,.056,gold);
        }
        box(x,1.583,wall-.071,2.43,1.179,.092,ink);
        for(let j=0;j<7;j++){
          const q=x-.95+j*.194;
          box(q,1.536,wall-.172,.051,.436+j*.046,.054,iron);
          hoop(q,1.74+j*.023,wall-.173,.117,.034,paper,'z');
        }
        for(const y of [1.32,1.57,1.82])box(x+.731,y,wall-.167,.61,.077,.125,tan);
        cup(x-.746,.987,z);bottle(x+.93,.987,z,tan);
        chest(x+.248,.991,z,.822,wine);
      }
    }
  }
  const furniture=k.finish();
  if(shadows.positions.length){
    const m=new B.Mesh('Contact shade',scene);
    m.parent=root;m.hasVertexAlpha=true;m.isPickable=false;
    Object.assign(new B.VertexData(),shadows).applyToMesh(m);
    const mat=m.material=new B.StandardMaterial('Deck shade',scene);
    mat.disableLighting=true;mat.backFaceCulling=false;mat.disableDepthWrite=true;
    mat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
  }
  return {root,furniture,update(t){for(const fn of ticks)fn(t)}};
}
