// Poster portraits. Measurements in millimetres relative to the neck pivot.
// Each horizontal section specifies height, half-width, front and back.
// The face, lids and paint use the same curved surface in local +Z.
const ink='#241d28',gold='#e2a04b',cream='#ffe1a3',steel='#23434d',night='#183144';
const cast={
  alice:  {hair:'#522732',skin:'#e6b28d',eye:'#236464',hat:'phones',woman:true,slant:4,brow:3,coat:'#a63129',scarf:'#f1ae42'},
  leonie: {hair:'#873e25',skin:'#ddaa7b',eye:'#427057',hat:'wrap',woman:true,freckles:true,slant:2,smile:4,coat:'#226c68',scarf:'#f7d492'},
  editor: {hair:'#2b2230',skin:'#ca9a77',eye:'#673427',woman:true,hat:'beret',glasses:true,brow:6,slant:3,coat:'#80344a',scarf:'#83bbae'},
  witness:{hair:'#55413b',skin:'#c59672',eye:'#365567',hat:'flat',stache:true,age:true,width:1.04,nose:8,brow:-2,coat:'#3b4b55',scarf:'#9d3e2d'},
  keeper: {hair:'#948373',skin:'#b78d6d',eye:'#285265',hat:'wool',beard:true,stache:true,age:true,width:1.1,nose:9,coat:'#95632d',scarf:'#1c444f'},
  key:    {hair:'#46302b',skin:'#dcab81',eye:'#563e2b',hat:'bell',stache:true,smile:5,width:1.09,coat:'#194f66',scarf:'#bd3326'},
  plan:   {hair:'#402c29',skin:'#c6976e',eye:'#315f69',hat:'goggles',width:1.03,nose:4,smile:2,brow:2,coat:'#346882',scarf:'#bb4526'},
  deputy: {hair:'#796455',skin:'#d5a77b',eye:'#503831',hat:'peaked',glasses:true,age:true,nose:6,coat:'#213f56',scarf:'#edbb5e'},
};
const roles={traveller:'alice',marshal:'deputy',mechanic:'plan',porter:'key',dispatch:'plan',farmer:'witness',driver:'witness',fuel:'keeper'};
export function portraitFor(duty,style,character){
  if(cast[character])return cast[character];
  const base=cast[roles[duty]];
  const i=style%4;
  return {...base,skin:['#d09972','#a8785b','#dfa882','#b78b6e'][i],
    hair:['#452e2c','#291e24','#73402a','#67554a'][i],width:[.99,1.08,1.02,.96][i],nose:i*2,
    glasses:i===3,age:i===3,smile:i===1?3:0,stache:!base.woman&&i===2,beard:duty==='fuel'&&i===3,
    hat:duty==='traveller'?(i%2?'wrap':'beret'):duty==='marshal'?'peaked':duty==='fuel'?'wool':duty==='mechanic'&&i===1?'goggles':'flat'};
}

const {abs,PI,cos,sin,sqrt,exp,pow}=Math;
const sq=x=>x*x;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const cache=new WeakMap();

// A single indexed mesh. Eyelids and speech have independent shape keys.
// Uniforms, gloves and boots never need a second face material.
function sculpt(profile,coatOnly=false){
  const B=BABYLON;
  const positions=[],colors=[],indices=[],blink=[],talk=[],gaze=[],palette=new Map();
  function point(x,y,z,color,shade=1,dy=0,speak=0){
    if(!palette.has(color))palette.set(color,B.Color3.FromHexString(color).toLinearSpace().asArray());
    const rgb=palette.get(color);
    positions.push(x*.001,y*.001,z*.001);
    if(!coatOnly){
      blink.push(x*.001,(y+dy)*.001,z*.001);
      gaze.push(x*.001,y*.001,z*.001);
      talk.push(x*.001,(y+speak)*.001,z*.001);
    }
    colors.push(rgb[0]*shade,rgb[1]*shade,rgb[2]*shade,1);
  }
  function patch(n,m,fn,wrap=false,flip=false){
    const base=positions.length/3,step=wrap?n:n+1;
    for(let i=0;i<=m;i++)for(let j=0;j<step;j++){
      fn(j/n,i/m,i,j);
      if(i===m||j===n)continue;
      const a=base+i*step+j,b=base+i*step+(j+1)%step;
      if(flip)indices.push(a,b,a+step,b,b+step,a+step);
      else indices.push(a,a+step,b,b,a+step,b+step);
    }
  }
  function oval(x,y,z,w,h,d,c,roll=0,tilt=0,n=12){
    patch(n,8,(u,v)=>{
      const a=u*2*PI,b=(v-.5)*PI;
      const dx=w*sin(a)*cos(b),dy=h*sin(b),dz=d*cos(a)*cos(b);
      const xx=dx*cos(roll)-dy*sin(roll),yy=dy*cos(roll)+dx*sin(roll);
      point(x+xx,y+yy*cos(tilt)-dz*sin(tilt),z+yy*sin(tilt)+dz*cos(tilt),c,.86+.13*sin(b));
    },true);
  }
  function section(rows,c,tilt=0,n=24){
    patch(n,rows.length-1,(u,v,i)=>{
      const [y,w,f,b,dx=0,tone=1]=rows[i],x=w*sin(u*2*PI);
      point(x+dx,y+tilt*x,mix(b,f,(1+cos(u*2*PI))*.5),c,tone);
    },true);
  }
  // Tapered bands along a path. Rotating the section around the tangent
  // lets a single stroke run from a temple over a brow or around a curl.
  function lock(path,c,n=8){
    patch(n,path.length-1,(u,v,i)=>{
      const [x,y,z,r,d=r]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const w=r*sin(u*PI*2);
      point(x-w*sin(angle),y+w*cos(angle),z+d*cos(u*PI*2),c,.83+.17*cos(u*PI*2));
    },true,true);
  }
  const {hair,skin,eye,hat,woman,age,width=1,slant=0,nose=0,smile=0,brow=0}=profile;
  function suit(){
    const {coat,scarf}=profile;
    const apron=hat==='wrap',worker=hat==='goggles',uniform=hat==='peaked'||hat==='bell',waist=woman?141:176;
    const hem=apron?-212:woman?-128:worker?-43:-83;
    const cut=[[hem,224,167,-165,0,.64],[hem+10,224,166,-165],[5,214,155,-151],
      [126,waist,110,-114,0,.78],[205,waist+11,125,-122],[342,189,151,-130],
      [423,193,131,-115],[469,181,99,-101],[496,140,68,-90],[524,80,54,-75],[528,1,1,-1]];
    section(cut,coat);
    function front(x,y){
      let i=1;
      while(i<cut.length-1&&cut[i][0]<y)i++;
      const a=cut[i-1],b=cut[i],t=clamp((y-a[0])/(b[0]-a[0]));
      const f=mix(a[2],b[2],t),back=mix(a[3],b[3],t);
      return mix(back,f,.5+.5*sqrt(Math.max(0,1-sq(x/mix(a[1],b[1],t)))));
    }
    function panel(rows,c,offset=5){
      patch(10,rows.length-1,(u,v,i)=>{
        const [y,left,right]=rows[i],x=mix(left,right,u);
        point(x,y,front(x,y)+offset,c,.92+.08*u);
      });
    }
    // Shaped lapels follow the chest rather than intersecting it.
    if(!apron){
      panel([[308,-2,2],[346,-24,24],[420,-54,54],[475,-64,64],[509,-58,58]],uniform?cream:scarf);
      for(const s of [-1,1]){
        const stroke=[[worker?312:264,2,3],[342,21,59],[404,40,107],[421,44,86],[432,46,116],[481,60,98],[503,61,72]];
        const rows=stroke.map(([y,a,b])=>[y,s<0?-b:a,s<0?-a:b]);
        panel(rows,coat,11);
        lock(rows.map(([y,l,r])=>{const x=s<0?l:r;return [x,y,front(x,y)+12,2.4];}),uniform?gold:scarf,6);
      }
    }
    if(apron||worker){
      for(const s of [-1,1]){
        const path=[[s*104,280],[s*111,345],[s*113,418],[s*106,473],[s*102,498]];
        lock(path.map(([x,y])=>[x,y,front(x,y)+7,17,6]),apron?'#724232':night);
        oval(s*105,316,front(105,316)+21,8,8,4,gold);
      }
      panel([[hem+8,-127,127],[12,-139,139],[123,-111,111],[218,-102,102],[303,-120,120]],apron?'#985836':night,13);
      panel([[169,-69,69],[186,-85,85],[248,-85,85]],apron?'#783920':steel,20);
    }else{
      for(const x of [-65,65])for(const y of [59,191,261,331])oval(x,y,front(x,y)+7,9,9,5,uniform?gold:'#d68b3c');
      section([[95,waist+8,119,-121],[103,waist+8,121,-123],[134,waist+7,120,-122],[139,waist+7,119,-121]],'#492b2b');
      panel([[96,-31,31],[137,-31,31]],gold,14);
      panel([[102,-23,23],[131,-23,23]],ink,17);
      if(uniform){
        panel([[338,-4,4],[418,-15,15],[468,-8,8],[489,-19,19],[510,-10,10]],night,10);
        lock([[77,370,front(77,370)+5,5],[131,370,front(131,370)+5,5]],gold);
      }
    }
    if(!uniform){
      section([[446,82,103,-97],[477,113,127,-115],[504,117,108,-111],[538,94,92,-93],[548,56,63,-68]],scarf,-.11);
      section([[468,92,120,-105],[491,112,131,-118],[508,105,110,-111]],scarf,.11);
      if(hat==='phones'||hat==='beret'||apron){
        lock([[-54,480,112,27,19],[-72,423,142,24,10],[-52,374,163,19,8],[-44,358,165,11,6]],scarf);
        oval(-55,479,123,32,28,21,scarf);
        oval(-53,480,144,12,12,4,steel);
      }
    }else section([[485,86,76,-90],[510,81,91,-94],[540,71,77,-83]],coat);
    if(hat==='phones'){
      lock([[-63,503,0,4],[-134,495,61,4],[-166,426,93,4],[-149,310,118,4],[-118,281,136,4]],ink);
      oval(-115,284,136,19,24,10,night);
      oval(-115,284,146,11,13,5,gold);
    }
    const normals=[];
    B.VertexData.ComputeNormals(positions,indices,normals);
    return {positions,indices,normals,colors};
  }
  if(coatOnly)return suit();
  const jaw=woman?(hat==='wrap'?62:56):hat==='bell'?75:hat==='peaked'?61:68,lip=woman?'#a33735':'#874438';
  const face=[[30,9,65,21],[34,30,85,5],[46,46,93,-16],[62,jaw,94,-36],[77,jaw+6,96,-53],
    [90,78,95,-65],[98,82,94,-74],[104,85,94,-79],[110,88,93,-84],[116,91,93,-90],[134,96,94,-98],[148,97,90,-102],[161,97,90,-106],
    [177,96,96,-107],[195,96,98,-106],[220,92,91,-96],[245,79,75,-81],[266,55,51,-60],[woman?279:257,1,1,-1]];
  function depth(x,y,w,f,b){
    const X=abs(x);
    const q=sqrt(Math.max(0,1-sq(x/(w*width))));
    const ridge=(15+nose)*exp(-sq(X/12)-sq((y-132)/30))+(18+nose*.4)*exp(-sq(X/12)-sq((y-112)/9))
      +9*exp(-sq((X-11)/8)-sq((y-106)/5));
    const cheek=6*exp(-sq((X-57)/25)-sq((y-127)/17));
    return (b+f)*.5+(f-b)*.5*pow(q,.73)+ridge+cheek;
  }
  function surface(x,y){
    let i=1;
    while(i<face.length-1&&face[i][0]<y)i++;
    const a=face[i-1],b=face[i],t=clamp((y-a[0])/(b[0]-a[0]));
    return depth(x,y,...[1,2,3].map(k=>mix(a[k],b[k],t)));
  }
  section([[-83,53,38,-60],[-8,45,33,-57,0,.86],[47,41,38,-55,0,.6],[87,58,25,-67,0,.62]],skin);
  patch(48,face.length-1,(u,v,i)=>{
    const [y,w,f,b]=face[i],a=2*PI*u,x=width*w*sin(a);
    const z=cos(a)>0?depth(x,y,w,f,b):mix(b,f,(1+cos(a))*.5);
    const sun=clamp((z+33)/110),X=abs(x);
    const flush=sun*(.17*exp(-sq((X-57)/23)-sq((y-125)/14))+.16*exp(-sq(x/19)-sq((y-112)/9)));
    const shadow=.77+sun*.23-.15*exp(-sq((X-11)/8)-sq((y-112)/18))-.21*exp(-sq((y-152)/16))-.13*exp(-sq((y-97)/8))-.14*clamp((y-182)/32);
    point(x,y,z,skin,shadow,0,-3*clamp((73-y)/28));
    colors[colors.length-3]*=1-flush;colors[colors.length-2]*=1-flush*.92;
  },true);

  for(const s of [-1,1]){
    oval(s*94*width,127,-1,15,28,15,skin,-s*.2);
    oval(s*99*width,128,10,7,17,5,'#aa5541',-s*.2);
    oval(s*9,103,107,4.2,1.52,2.8,'#954936',-s*.24);
    const E=woman?17.8:16.5,Y=150,open=woman?7.8:6.7;
    // Curved painted eyes. Iris and pupil stop at the two lid margins.
    const eyeline=t=>Y+t*slant-1.6;
    const curve=t=>Math.max(0,1-t*t);
    const upper=t=>eyeline(t)+open*curve(t);
    const lower=t=>eyeline(t)-open*.71*curve(t);
    const ex=t=>s*(35+t*E);
    const ez=(t,y)=>surface(ex(t),y)+2.25+3.6*curve(t);
    function paintEye(t,y,z,c,tone=1,lash=false){
      point(ex(t),y,ez(t,y)+z,c,tone,(lower(t)+1-y)*(lash?.85:1));
      if(z>0&&!lash){
        const t2=t+s*2.85/E;
        gaze[gaze.length-3]=ex(t2)*.001;
        gaze[gaze.length-1]=(ez(t2,y)+z)*.001;
      }
    }
    patch(16,3,(u,v)=>{
      const t=2*u-1;
      paintEye(t,mix(lower(t),upper(t),v),0,'#ffebc9',1-v*.13);
    },false,s<0);
    for(const [radius,color,z] of [[8.2,ink,.5],[7.1,eye,1],[4.3,'#121824',1.55]]){
      patch(14,3,(u,v)=>{
        const x=(u*2-1)*radius,t=(x+.5)/E,h=sqrt(Math.max(0,radius*radius-x*x));
        const y=mix(Math.max(lower(t),Y-h),Math.min(upper(t),Y+h),v);
        paintEye(t,y,z,color,1.2-.55*v);
      },false,s<0);
    }
    patch(10,2,(u,v)=>{
      const t=(.5-3*s+2.55*(2*u-1))/E;
      paintEye(t,Y+1.6+(2*v-1)*2.4*sqrt(1-sq(2*u-1)),2,'#fff5cd');
    },false,s<0);
    patch(19,1,(u,v)=>{
      const t=2.14*u-1;
      paintEye(t,upper(t)+(v-.38)*(woman?4.7:3.5)*sin(PI*u)*1.3+Math.max(0,t-.86)*15,2.52,ink,1,true);
    },false,s<0);
    patch(14,1,(u,v)=>{
      const t=2*u-1,x=s*(36+t*26),y=174+brow*(1-u)+5*sin(u*PI)-4*t*t+(v-.5)*(woman?6:10)*(.65+.44*sin(PI*u)-u*.3);
      point(x,y,surface(x,y)+2.6,age?'#453132':hair,1,-1.7,-2*(1-u));
    },false,s<0);
    patch(10,1,(u,v)=>{
      const t=2*u-1;
      paintEye(t,lower(t)-1.9*sin(u*PI)*v,.8,'#964839',1);
    },false,s>0);
    if(age||profile.freckles){
      if(age)lock([[-.1,.2],[.4,1.5],[1,.2]].map(([t,r])=>{
        const x=s*(39+24*t),y=130+6*sq(t);return [x,y,surface(x,y)+1,r,1.2];
      }),'#994f3c');
      else for(const [x,y] of [[43,127],[51,130],[56,122],[62,131],[33,124]])oval(s*x,y,surface(x,y)+1,1.6,1.3,1.4,'#a85938');
    }
  }
  // Two lip planes over a dark seam, lifted slightly on one side.
  for(let strip=0;strip<3;strip++)patch(20,1,(u,v)=>{
    const t=2*u-1,x=t*(woman?29:32),q=1-t*t,y=76+(smile+1.6)*t*t+1.15*t;
    const rim=[-1.5*q-(woman?5:3.2)*q,-1.5*q,1.35*q,(woman?5.8:3.9)*q+1.2*sin(PI*abs(t)*2)];
    const yy=y+mix(rim[strip],rim[strip+1],v);
    point(x,yy,surface(x,yy)+1.4+3*q,[woman?'#ce5749':'#b86352','#522630',lip][strip],1,0,
      -7*q*(strip===0?1:strip===1?1-v:0));
  });
  // Hairline, sideburns, fringe and the back of the head.
  oval(0,179,-32,102*width,76,82,hair,0,0,22);
  const sheen=hat==='wrap'?'#ad5629':hat==='phones'?'#753434':hair;
  for(const s of [-1,1]){
    const x=s*width;
    lock([[99*x,131,18,3],[92*x,160,20,11],[91*x,194,16,16],[78*x,226,11,24],[57*x,251,8,18]],hair);
    if(woman){
      if(hat==='phones'){
        oval(x*77,111,-50,43,72,61,hair,-s*.2);
        oval(x*91,89,-28,28,40,47,hair,-s*.35);
      }
      lock([[s*19,231,69,18],[s*63,230,61,24],[x*85,203,47,18],[x*89,164,45,11],[x*82,142,48,1]],hair);
      oval(x*97,102,19,5,6,6,gold);
    }
    if(profile.stache)lock([[0,94,105,6,4],[s*11,93,105,9,7],[s*24,89,101,8],[s*37,83+smile,93,6],[s*46,77+smile*2,86,1]],hair);
    if(profile.glasses){
      const path=[];
      for(let j=0;j<=32;j++){
        const a=j*PI/16;
        path.push([s*(41+30*sin(a)),150+26*cos(a),105-8*sin(a),2.6]);
      }
      lock(path,ink,6);
      lock([[s*70,154,96,3],[s*89,158,72,3],[s*101,157,2,2]],ink);
    }
  }
  if(profile.glasses)lock([[-12,153,113,2.4],[0,157,116,2.4],[12,153,113,2.4]],ink);
  if(profile.beard){
    section([[5,12,53,16],[23,53,91,-2],[53,77,102,-11],[83,90,90,-17],[115,94,49,-29]],hair);
    for(const s of [-1,1])lock([[s*97,140,21,5],[s*88,97,36,16],[s*66,67,61,21],[s*36,30,68,16],[s*12,6,58,2]],hair);
  }
  if(woman){
    section([[178,99,43,-108],[201,103,88,-114],[221,108,102,-115],[241,107,109,-112],[265,94,97,-102],[287,71,73,-75],[302,30,29,-39],[304,1,0,-1]],hair,.025);
    if(hat!=='beret')lock([[56,235,72,16],[31,239,90,19],[0,229,97,22],[-31,213,94,20],[-66,207,75,16],[-87,191,46,3]],hair,12);
    if(hat!=='beret')lock([[43,248,88,1],[9,245,114,4],[-28,226,110,4],[-65,215,90,2]],sheen);
    lock([[42,221,92,3],[27,213,108,5],[16,197,105,3],[10,193,101,.5]],hair);
  }
  if(hat==='phones'){
    for(const s of [-1,1]){
      if(s===-1)lock([[-111,118,4,4],[-128,83,27,4],[-127,46,19,4],[-108,17,1,4],[-65,-11,0,4],[-52,-37,0,4]],ink);
      const arc=[];
      for(let i=0;i<15;i++){
        const a=PI*.5*i/14;
        arc.push([s*121*cos(a),147+158*sin(a),3,6,13]);
      }
      lock(arc,ink);
      oval(s*111,141,1,24,47,44,ink);
      oval(s*128,141,1,14,39,39,gold);
      oval(s*136,141,1,11,31,31,steel);
      oval(s*146,141,1,4,14,14,gold);
    }
  }else if(hat==='plume'){
    // The stage headdress is articulated separately.
  }else if(hat==='wrap'){
    oval(0,231,-123,76,68,69,hair);
    section([[194,107,32,-119],[207,114,74,-129],[228,116,122,-133],[244,115,126,-131],[258,112,120,-124],[271,102,105,-112]],'#de7c2d',.13);
    oval(76,248,91,25,24,22,cream);oval(93,269,87,17,35,13,cream,-.66);oval(49,261,111,29,14,13,cream,-.44);
  }else if(hat==='beret'){
    section([[213,111,113,-124],[235,117,120,-124],[260,145,141,-132,14],[301,131,136,-126,17],[324,89,98,-111,28],[331,1,0,-1,31]],'#822637',.21);
    oval(-69,257,107,9,10,7,gold);
  }else if(hat==='wool'){
    section([[199,111,99,-122],[235,120,105,-128],[289,96,86,-106],[318,46,40,-53],[323,0,0,0]],steel);
    section([[191,118,107,-124],[197,121,112,-128],[228,123,111,-126],[234,115,101,-117]],night);
  }else if(hat==='peaked'||hat==='bell'){
    section([[193,105,103,-110],[202,111,106,-116],[237,111,106,-117],[247,105,101,-110]],night);
    section([[206,112,108,-117],[212,112,108,-117]],gold);
    if(hat==='peaked'){
      oval(0,194,90,105,9,71,ink,0,.1,24);
      section([[228,109,106,-116],[261,143,145,-132],[278,134,137,-119],[290,1,1,0]],steel);
      oval(0,235,112,14,17,6,gold);
    }else{
      section([[231,112,108,-117],[269,109,104,-112],[272,95,96,-103],[275,1,0,-1]],'#9c3231');
      oval(0,229,110,12,12,4,gold);
    }
  }else{
    oval(0,199,78,102,9,68,ink,0,.11,24);
    section([[193,104,101,-114],[210,119,124,-124],[243,127,129,-124,-6],[267,111,101,-109,-9],[285,54,34,-65,-17],[289,1,-17,-18,-17]],hat==='goggles'?night:'#614943',-.063);
    if(hat==='goggles'){
      section([[219,125,133,-126],[244,130,131,-123]],'#553429');
      for(const s of [-1,1]){
        oval(45*s,234,130,36,34,17,gold);
        oval(45*s,234,138,29,27,13,night);
        oval(45*s-8,242,150,12,5,2,'#83bcbb',.43);
      }
    }
  }
  const normals=[];
  B.VertexData.ComputeNormals(positions,indices,normals);
  return {positions,indices,colors,normals,blink,talk,gaze};
}

export function buildPortrait(person,material,profile,key){
  const B=BABYLON,scene=person.root.getScene();
  let templates=cache.get(scene);
  if(!templates)cache.set(scene,templates=new Map());
  if(person.character){
    const coat=new B.Mesh(person.root.name+' Tailoring',scene);
    Object.assign(new B.VertexData(),sculpt(profile,true)).applyToMesh(coat);
    coat.parent=person.torso;coat.material=material;coat.isPickable=false;
    coat.receiveShadows=true;coat.metadata={visualOnly:true,posterCrew:true};
  }
  const head=new B.Mesh(person.root.name+' Portrait',scene);
  head.parent=person.neck;head.material=material;head.isPickable=false;
  head.receiveShadows=true;head.metadata={visualOnly:true,posterCrew:true};
  let saved=templates.get(key);
  if(!saved){
    const {blink,talk,gaze,...data}=sculpt(profile);
    Object.assign(new B.VertexData(),data).applyToMesh(head);
    const shapes=new B.MorphTargetManager(scene);
    for(const [name,positions] of [['Blink',blink],['Speech',talk],['Gaze',gaze]]){
      if(!person.character&&name!=='Blink')continue;
      const shape=new B.MorphTarget(name,.0001,scene);
      shape.setPositions(new Float32Array(positions));shapes.addTarget(shape);
    }
    saved={geometry:head.geometry,shapes};
    templates.set(key,saved);
  }else saved.geometry.applyToMesh(head);
  head.morphTargetManager=saved.shapes;
  person.lids=saved.shapes.getTarget(0);
  if(person.character){
    person.speech=saved.shapes.getTarget(1);
    person.gaze=saved.shapes.getTarget(2);
  }
}
