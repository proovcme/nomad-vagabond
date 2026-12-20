// Ray-marched local cumulus. The sky panorama and distant painted banks are the far LOD.
function registerCloudShaders(B){
  B.Effect.ShadersStore.nearCumulusVertexShader=`
    precision highp float;
    attribute vec3 position;
    uniform mat4 world;
    uniform mat4 worldViewProjection;
    varying vec3 vPos;
    void main(){
      vPos=(world*vec4(position,1.)).xyz;
      gl_Position=worldViewProjection*vec4(position,1.);
    }`;
  B.Effect.ShadersStore.nearCumulusFragmentShader=`
    precision highp float;
    varying vec3 vPos;
    uniform vec3 uEye,uCenter,uRadii,uSun,uBow,uStern;
    uniform vec4 uTail;
    uniform float uChannel;

    float passage(vec3 point,vec3 a,vec3 b,float closing){
      vec3 axis=b-a,rel=point-a;
      float u=clamp(dot(rel,axis)/max(.01,dot(axis,axis)),0.,1.);
      float r=uTail.w*(1.-closing*u);
      vec3 d=rel-u*axis;
      return dot(d,d)/(r*r);
    }
    float flow(vec3 p,float rough){
      if(uChannel<=0.)return 1.;
      vec3 w=uCenter+p*uRadii;
      float d=min(passage(w,uBow,uStern,0.),passage(w,uStern,uTail.xyz,.76));
      d*=.83+.34*rough;
      // Compress the displaced vapour into shoulders along either edge.
      return mix(1.,smoothstep(.2,1.18,d)*(1.+.47*(1.-smoothstep(1.18,2.62,d))),uChannel);
    }
    uniform float uTime,uPhase,uNight,uOpacity,uSteps,uLinear;

    float hash(vec3 p){
      p=fract(p*.3183099+vec3(.13,.37,.73));
      p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
    }
    float noise3(vec3 p){
      vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),
        mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+1.),f.x),f.y),f.z);
    }
    float lobe(vec3 p,vec3 c,vec3 scale){return 1.-length((p-c)/scale);}
    #ifdef PAINTED_CUMULUS
    float joinCloud(float a,float b){
      float shoulder=max(.13-abs(a-b),0.)/.13;
      return max(a,b)+shoulder*shoulder*.0325;
    }
    float silhouette(vec3 p){
      float rise=sin(uPhase*.41)*.12;
      float lean=cos(uPhase*.67)*.1;
      float s=lobe(p,vec3(.01,-.30,0.),vec3(.85,.38,.72));
      s=joinCloud(s,lobe(p,vec3(-.44,.05,.06),vec3(.43,.48,.48)));
      s=joinCloud(s,lobe(p,vec3(-.15+lean,.35+rise,-.07),vec3(.39,.46,.45)));
      s=joinCloud(s,lobe(p,vec3(.24,.22-rise*.4,.04),vec3(.36,.43,.42)));
      s=joinCloud(s,lobe(p,vec3(.54,-.05,-.10-lean),vec3(.36,.40,.48)));
      s=joinCloud(s,lobe(p,vec3(-.08,-.09,.44),vec3(.52,.36,.38)));
      s=joinCloud(s,lobe(p,vec3(.15,.16,-.48),vec3(.40,.41,.32)));
      return s;
    }
    #else
    float silhouette(vec3 p){
      float s=lobe(p,vec3(0.,-.22,0.),vec3(.90,.54,.73));
      s=max(s,lobe(p,vec3(-.42,.07,.05),vec3(.49,.59,.63)));
      s=max(s,lobe(p,vec3(-.10,.29,-.12),vec3(.52,.62,.57)));
      s=max(s,lobe(p,vec3(.31,.10,.14),vec3(.58,.57,.60)));
      s=max(s,lobe(p,vec3(.57,-.06,-.20),vec3(.40,.49,.49)));
      s=max(s,lobe(p,vec3(.08,-.13,.51),vec3(.52,.37,.43)));
      return s;
    }
    #endif
    void main(){
      vec3 start=(uEye-uCenter)/uRadii;
      vec3 travel=normalize(vPos-uEye)/uRadii;
      float A=dot(travel,travel),B=dot(start,travel),C=dot(start,start)-1.;
      float disc=B*B-A*C;
      if(disc<=0.)discard;
      float d=sqrt(disc),a=max(0.,(-B-d)/A),b=(-B+d)/A;
      if(b<=a)discard;
      // Each fragment integrates the whole volume once, including from within it.
      float nearFace=dot(travel,(vPos-uCenter)/uRadii);
      if((C>=0.&&nearFace>0.)||(C<0.&&nearFace<0.))discard;
      float stepSize=(b-a)/uSteps;
      vec3 scatter=vec3(0.);
      float remaining=1.;
      vec3 sun=normalize(uSun/uRadii);
      float backlight=pow(max(0.,dot(normalize(vPos-uEye),normalize(uSun))),5.);
      float fringe=0.;
      for(int i=0;i<16;i++){
        if(float(i)>=uSteps||remaining<.018)break;
        vec3 p=start+travel*(a+(float(i)+.5)*stepSize);
        vec3 rolling=p*5.+vec3(uPhase,uPhase*.38,uTime*.015);
        float broad=noise3(rolling);
        #ifdef PAINTED_CUMULUS
        float edge=noise3(rolling*vec3(1.58,2.21,1.72)+vec3(.23,3.1,1.61));
        #else
        float edge=noise3(rolling*2.15+vec3(.23,3.1,1.61));
        #endif
        float shape=silhouette(p);
        #ifdef PAINTED_CUMULUS
        // Dense lobe centres give the bank a painted edge; fine folds stay
        // inside that silhouette instead of dissolving it into mist.
        float density=smoothstep(-.028,.24,shape+(broad-.49)*.33+(edge-.5)*.117);
        density*=1.-smoothstep(.83,1.,dot(p,p));
        float op=1.-exp(-density*flow(p,broad)*stepSize*.068);
        float sunCover=clamp(silhouette(p+sun*.31),0.,1.);
        float lightField=.57+p.y*.47-sunCover*.72+(broad-.43)*.26+(edge-.5)*.14;
        float halfLight=smoothstep(.21,.45,lightField);
        float fullLight=smoothstep(.54,.77,lightField);
        vec3 shadow=vec3(.49,.57,.67);
        vec3 middle=vec3(.70,.73,.75);
        vec3 cream=vec3(.98,.92,.79);
        vec3 color=mix(mix(shadow,middle,halfLight),cream,fullLight);
        color*=.97+.052*broad+.027*edge;
        float lit=.55*halfLight+.45*fullLight;
        #else
        float density=smoothstep(-.045,.35,shape+(broad-.46)*.38+(edge-.5)*.14);
        float op=1.-exp(-density*flow(p,broad)*stepSize*.053);
        float sunCover=clamp(silhouette(p+sun*.26),0.,1.);
        float lit=smoothstep(.07,.95,.63+p.y*.45-sunCover*.81+(broad-.25)*.34+edge*.07);
        vec3 color=mix(vec3(.37,.47,.59),vec3(1.,.93,.80),lit);
        #endif
        color=mix(color,vec3(.17,.24,.39)*(.77+.58*lit),uNight);
        fringe+=remaining*op*lit;
        scatter+=remaining*op*color;
        remaining*=1.-op;
      }
      float alpha=(1.-remaining)*uOpacity;
      if(alpha<.006)discard;
      vec3 color=scatter/max(.008,1.-remaining);
      color+=vec3(1.,.82,.48)*(1.-uNight)*backlight*(.16+.76*remaining)*fringe;
      color*=1.-vec3(.115,.062,.007)*(1.-fringe)*(1.-remaining);
      gl_FragColor=vec4(mix(color,pow(color,vec3(2.2)),uLinear),alpha);
    }`;
}

export function addCloudVolume(scene,card,radius,phase){
  const B=BABYLON;
  if(!B.Effect.ShadersStore.nearCumulusVertexShader)registerCloudShaders(B);
  const radii=B.Vector3.FromArray(radius);
  const painted=scene.metadata?.paintedIllustration===true;
  const node=B.MeshBuilder.CreateSphere(card.name+'_Volume',{diameter:2,segments:12},scene);
  node.scaling.copyFrom(radii);
  node.position.copyFrom(card.position);
  node.isPickable=false;node.checkCollisions=false;
  const material=new B.ShaderMaterial(card.name+'_VolumeInk',scene,{vertex:'nearCumulus',fragment:'nearCumulus'},{
    defines:painted?['#define PAINTED_CUMULUS']:[],
    attributes:['position'],uniforms:['world','worldViewProjection','uEye','uCenter','uChannel','uBow','uStern','uTail','uRadii','uSun','uTime','uPhase','uNight','uOpacity','uSteps','uLinear'],needAlphaBlending:true,
  });
  material.backFaceCulling=false;material.disableDepthWrite=true;
  material.setFloat('uChannel',0);
  material.setVector3('uRadii',radii);material.setFloat('uPhase',phase*7.43);
  material.onBindObservable.add(()=>material.setFloat('uLinear',Number(scene.imageProcessingConfiguration.applyByPostProcess)));
  node.material=material;node.setEnabled(false);
  return {node,material,radii,painted};
}

export function updateNearClouds(clusters,camera,sun,timeOfDay,time,quality){
  if(!camera)return;
  const density=timeOfDay<.18?.35:.90;
  const night=1-Math.max(0,Math.min(1,(timeOfDay-.04)/.18));
  const steps=quality==='ultra'?15:quality==='high'?12:quality==='low'?7:9;
  const defaultFar=quality==='low'?340:460;
  const defaultNear=quality==='low'?135:200;
  const candidates=[];
  for(const entry of clusters){
    if(!entry.volume)continue;
    const {node:card,volume}=entry;
    const dx=camera.x-card.position.x,dy=camera.y-card.position.y,dz=camera.z-card.position.z;
    const length=Math.hypot(dx,dy,dz);
    const {x,y,z}=volume.radii;
    const ellipsoid=Math.hypot(dx/x,dy/y,dz/z);
    const distance=ellipsoid>1?length*(1-1/ellipsoid):0;
    if(distance<(entry.fadeFar??defaultFar))candidates.push({entry,distance,priority:distance+(entry.opacity===undefined?0:105)});
  }
  candidates.sort((a,b)=>a.priority-b.priority);
  const active=new Map(candidates.slice(0,quality==='low'?1:2).map(({entry,distance})=>[entry,distance]));
  for(const entry of clusters){
    if(!entry.volume)continue;
    const {node:card,volume,opacity=1}=entry;
    const distance=active.get(entry),enabled=distance!==undefined;
    if(enabled!==volume.node.isEnabled(false))volume.node.setEnabled(enabled);
    if(!enabled){card.visibility=1;continue;}
    const far=entry.fadeFar??defaultFar, near=entry.fadeNear??defaultNear;
    const u=Math.max(0,Math.min(1,(far-distance)/(far-near))),blend=u*u*(3-2*u);
    volume.node.position.copyFrom(card.position);
    card.visibility=1-blend;
    const {material,radii}=volume;
    const inside=((camera.x-card.position.x)/radii.x)**2+((camera.y-card.position.y)/radii.y)**2+((camera.z-card.position.z)/radii.z)**2<1;
    material.depthFunction=inside?BABYLON.Constants.ALWAYS:0;
    material.setVector3('uEye',camera);material.setVector3('uCenter',card.position);material.setVector3('uSun',sun);
    const bankOpacity=volume.painted&&!inside&&timeOfDay>=.18 ? .94 : density;
    material.setFloat('uOpacity',blend*bankOpacity*opacity);material.setFloat('uTime',time);
    material.setFloat('uNight',night);material.setFloat('uSteps',steps);
  }
}
