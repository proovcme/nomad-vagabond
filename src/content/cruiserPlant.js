import {fittings,plaque} from '../props/shipInteriors.js';
import {steamCycle} from './steamCycle.js';

const iron='#1d3947',shadow='#102635',ivory='#ffedc5',brass='#edac4a',alloy='#94b3ac',
  steel='#547888',oxide='#af492c',lagging='#cec6a4',water='#208fa4',coil='#c5793d',jade='#307775';
const tau=2*Math.PI;

// Section through the radiant space. The surface curves away from the cut
// and samples a rising field in local coordinates, including the burner row.
function furnaceMaterial(scene){
  const B=BABYLON;
  const shader=new B.ShaderMaterial('Oil flame',scene,{
    vertexSource:`
      precision highp float;
      attribute vec3 position;
      attribute vec2 uv;
      uniform mat4 worldViewProjection;
      uniform mat4 world;
      varying vec2 coord;
      varying float offset;
      void main(){
        gl_Position=worldViewProjection*vec4(position,1.);
        coord=uv;
        offset=world[3].x;
      }`,
    fragmentSource:`
      precision highp float;
      varying vec2 coord;
      varying float offset;
      uniform float clock;
      uniform float flame;
      float random2(vec2 p){return fract(sin(dot(p,vec2(12.71,31.17)))*2157.539);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(random2(i),random2(i+vec2(1.,0.)),f.x),
                   mix(random2(i+vec2(0.,1.)),random2(i+vec2(1.)),f.x),f.y);
      }
      void main(){
        float x=coord.x-.5,y=1.-coord.y;
        vec2 p=vec2(8.*x+offset,y*3.-clock*1.65);
        p.x+=.62*sin(p.y+offset+clock*.45)*y;
        float n=noise(p)*.54+noise(p*2.35)*.32+noise(p*5.2)*.14;
        float heat=flame*(.73+.71*n-.87*abs(x))-.9*y;
        float fade=smoothstep(.01,.12,heat)*(1.-smoothstep(.4,.5,abs(x)))*(1.-smoothstep(.78,1.,y));
        if(fade<.015)discard;
        vec3 color=mix(vec3(.69,.09,.015),vec3(1.,.51,.06),smoothstep(.12,.6,heat));
        color=mix(color,vec3(1.,.94,.53),smoothstep(.55,.95,heat));
        gl_FragColor=vec4(color,fade);
      }`
  },{attributes:['position','uv'],uniforms:['worldViewProjection','world','clock','flame'],needAlphaBlending:true});
  shader.backFaceCulling=false;
  return shader;
}


// Two independent compartments share one visual throttle. X runs aft, +Z
// faces the visitor. Shafts turn around their actual longitudinal bearings.
export function buildPlant(scene,parent,liningZ,{standalone=false}={}){
  const B=BABYLON, V=B.Vector3, cycle=steamCycle(), motions=[], flows=[];
  function node(name,root,x,y,z){
    const n=new B.TransformNode(name,scene);
    n.parent=root;n.position.set(x,y,z);
    return n;
  }
  function moving(name,root,x,y,z,draw,move){
    const n=node(name,root,x,y,z),k=fittings(scene,n,name);
    draw(k);k.finish();
    motions.push(dt=>move(n,dt));
  }
  function enamel(name,hex){
    const mat=new B.StandardMaterial(name,scene);
    mat.disableLighting=true;mat.emissiveColor=B.Color3.FromHexString(hex);
    return mat;
  }
  const fire=furnaceMaterial(scene),steamMark=enamel('Steam','#fff4ae'),
    waterMark=enamel('Feed water','#80faff'),gasMark=enamel('Flue gas','#ff8a36');
  const tracers=node('Flow key',parent,0,0,0);
  // Markers are sampled by distance, so they do not speed up at bends.
  function flow(points,mat,key,spacing,radius){
    const path=points.map(p=>V.FromArray(p)),dist=[0];
    for(let i=1;i<path.length;i++)dist.push(dist[i-1]+V.Distance(path[i-1],path[i]));
    const length=dist.at(-1),count=Math.ceil(length/spacing);
    const markers=Array.from({length:count},()=>{
      const dot=B.MeshBuilder.CreateSphere('Flow marker',{diameter:radius*2,segments:4},scene);
      dot.material=mat;dot.parent=tracers;dot.isPickable=false;
      return dot;
    });
    let head=0;
    flows.push(dt=>{
      const rate=cycle[key];
      head=rate?(head+dt*rate*5)%length:0;
      markers.forEach((dot,j)=>{
        dot.setEnabled(rate>.01);
        if(rate<=.01)return;
        const d=(head+j*length/count)%length;
        let i=1;while(dist[i]<d)i++;
        V.LerpToRef(path[i-1],path[i],(d-dist[i-1])/(dist[i]-dist[i-1]),dot.position);
      });
    });
  }
  const uptakes=node('Paired flues',parent,0,0,0);
  for(const a of standalone?[0]:[-26,1]){
    const unit=node('Steam unit',parent,a,0,0),m=fittings(scene,unit,'Plant foundations and casing');
    const {box,pipe,hoop,bar}=m;
    const label=(title,x,y,w)=>plaque(scene,unit,title,title,[x,y,5.97],0,w,.66);
    const local=path=>path.map(([x,y,z])=>[a+x,y,z]);
    function line(path,r,c){
      for(let j=1;j<path.length;j++)pipe(path[j-1],path[j],r,c);
    }
    function studs(x,y,z,r,n){
      for(let i=0;i<n;i++){
        const u=x+r*Math.cos(i*tau/n),v=y+r*Math.sin(i*tau/n);
        pipe([u,v,z],[u,v,z+.063],.046,ivory);
      }
    }
    function dial(x,y,z,r,key){
      pipe([x,y,z-.24],[x,y,z],r,iron);
      hoop(x,y,z,2*r,.063,brass,'z');
      pipe([x,y,z],[x,y,z+.03],.91*r,ivory);
      for(let j=0;j<=10;j++){
        const t=-.64+j*.442;
        bar([x+r*.69*Math.cos(t),y+r*.69*Math.sin(t),z+.04],
            [x+r*.87*Math.cos(t),y+r*.87*Math.sin(t),z+.04],.017,j<2?oxide:iron);
      }
      moving('Indicator '+key,unit,x,y,z+.073,k=>{
        k.bar([-.1,0,0],[r*.71,0,0],.028,oxide);
        k.pipe([0,0,-.04],[0,0,.052],.057,iron);
      },n=>n.rotation.z=3.78-cycle[key]*4.22);
    }
    function impeller(x,y,z,r,key){
      pipe([x,y,z-.58],[x,y,z],r,iron);
      hoop(x,y,z,2*r,.098,alloy,'z');
      moving('Impeller '+key,unit,x,y,z+.04,k=>{
        for(let i=0;i<8;i++){
          const t=i*tau/8;
          k.bar([.13*Math.cos(t),.13*Math.sin(t),0],
            [.82*r*Math.cos(t+.39),.82*r*Math.sin(t+.39),0],.06,i?steel:brass);
        }
        k.pipe([0,0,-.15],[0,0,.11],.148,coil);
      },(n,dt)=>n.rotation.z-=dt*cycle[key]*6);
    }
    const no=standalone?'':a<0?1:2;
    label('КОТЕЛЬНАЯ  '+no,6.75,-.72,6.15);
    label('ТУРБОГЕНЕРАТОР  '+no,20.25,-.72,8.35);
    for(const mid of [6.75,20.25]){
      box(mid,-8.12,3,12.76,.58,4.76,iron);
      box(mid,-7.76,3,12.64,.14,4.69,steel);
      for(let j=-5;j<=5;j++)box(mid+j,-8.12,5.42,.14,.48,.12,alloy);
    }
    // Yarrow pattern: separate lower headers, inclined water-tube banks,
    // a steam drum above the radiant space and an air heater at the top.
    for(const x of [3.56,9.94]){
      box(x,-7.44,3.04,5.59,.48,3.93,shadow);
      box(x,-5.52,1.56,5.26,3.34,.4,'#532b23');
      for(const s of [-1,1]){
        box(x+s*2.52,-5.6,3,.34,3.21,3.19,iron);
        bar([x+s*2.56,-4.13,4.41],[x+s*1.08,-2.16,4.41],.17,iron);
        for(let j=0;j<7;j++){
          const dx=s*(1.73+.104*j);
          pipe([x+dx,-5.16,4.19],[x+s*(.07+j*.102),-2.95,4.19],.063,j%2?steel:lagging);
        }
        for(let j=0;j<5;j++){
          const z=1.99+j*.43;
          pipe([x+s*2.08,-5.18,z],[x,-2.93,z],.085,alloy);
        }
        box(x+s*.78,-2.04,2.9,1.45,.68,2.57,steel);
        for(let j=0;j<7;j++)box(x+s*(.18+.197*j),-2.02,4.24,.081,.56,.14,shadow);
      }
      for(const [u,v,r] of [[x,-2.93,.74],[x-2.03,-5.21,.48],[x+2.03,-5.21,.48]]){
        pipe([u,v,1.47],[u,v,4.56],r,steel);
        hoop(u,v,4.56,2*r,.104,brass,'z');
        pipe([u,v,4.56],[u,v,4.65],r*.72,iron);
        studs(u,v,4.65,r*.74,8);
      }
      box(x,-6.84,3.9,4.5,.51,1.45,oxide);
      for(let j=0;j<9;j++){
        const px=x+(j-4)*.43;
        pipe([px,-6.83,4.61],[px,-6.83,4.82],.158,shadow);
        hoop(px,-6.83,4.82,.31,.05,brass,'z');
      }
      const bank=B.MeshBuilder.CreateGround('Radiant space',{width:4.53,height:3.26,subdivisions:16},scene);
      bank.rotation.x=Math.PI/2;
      bank.parent=unit;bank.material=fire;bank.position.set(x,-5.01,3.8);bank.isPickable=false;
      const coords=bank.getVerticesData('position');
      for(let j=0;j<coords.length;j+=3)coords[j+1]=-.154*coords[j]**2;
      bank.setVerticesData('position',coords);bank.refreshBoundingInfo();
      motions.push(()=>bank.setEnabled(cycle.flame>.01));
      dial(x,-2.93,4.92,.496,'steam');
      impeller(x-2.27,-6.17,4.91,.54,'air');
      pipe([x,-2.93,2.05],[x,-1.59,2.05],.67,coil);
      pipe([x,-1.59,2.05],[6.75,-1.59,2.05],.61,coil);
      for(const side of [-1,1]){
        const v=x+side*2.03;
        line([[v,-5.21,4.68],[v,-5.21,5.17],[v,-7.43,5.17]],.091,water);
      }
    }
    if(!standalone){
    const end=a<0?-3.88:.65,center=a+6.75;
    // Stay inboard of the hangar wall (z = -9.07) up to the deckhead.
    // The last elbow returns outboard inside the foot of the island.
    const inset=-7.65;
    const flue=[[center,-1.59,2.05],[center,-1.59,-6.8],[center,-1.28,-7.42],[center,-.46,inset],
      [center,4.52,inset],[center+(end-center)*.16,5.79,inset],
      [end+(center-end)*.15,6.83,inset],[end,7.62,inset],
      [end,8.48,-8.12],[end,9.33,-10.16],[end,10.23,-10.64],[end,23.72,-10.64]]
      .map(([x,y,z],i)=>[x,y,i===0?z:z-liningZ]);
    const duct=B.MeshBuilder.CreateTube('Uptake',{path:flue.map(p=>V.FromArray(p)),radius:1.04,tessellation:20},scene);
    duct.material=new B.StandardMaterial('Hot copper',scene);
    duct.material.diffuseColor.set(.49,.19,.075);duct.parent=uptakes;
    motions.push(()=>duct.material.emissiveColor.set(.28*cycle.flame,.047*cycle.flame,0));
    for(let j=1;j<flue.length;j++){
      const q=V.FromArray(flue[j]),p=V.FromArray(flue[j-1]);
      pipe(V.Lerp(p,q,.78).subtract(unit.position).asArray(),V.Lerp(p,q,.84).subtract(unit.position).asArray(),1.1,brass);
    }
    flow(flue.map(([x,y,z])=>[x,y,z+1.03]),gasMark,'flame',3.3,.24);
    }
    // Insulated main and a smaller branch from the first steam drum.
    const main=[[3.56,-2.46,4.33],[3.56,-1.53,4.33],[14.73,-1.53,4.33],[14.73,-1.53,3.18],[14.73,-3.93,3.18]];
    line(main,.156,lagging);
    pipe([9.94,-2.44,4.33],[9.94,-1.53,4.33],.15,lagging);
    for(let j=4;j<=14;j++)pipe([j,-1.53,4.33],[j+.082,-1.53,4.33],.19,brass);
    flow(local(main.map(([x,y,z])=>[x,y,z+.153])),steamMark,'valve',1.64,.112);
    // Rising spindle and admission handwheel.
    pipe([12.31,-1.94,4.33],[12.31,-1.28,4.33],.278,jade);
    moving('Steam stop spindle',unit,12.31,-1.53,4.33,k=>{
      k.pipe([0,0,0],[0,.58,0],.066,brass);
      k.hoop(0,.58,0,.85,.084,oxide,'y');
      k.bar([-.41,.58,0],[.41,.58,0],.046,oxide);
      k.bar([0,.58,-.41],[0,.58,.41],.043,oxide);
    },n=>{n.rotation.y=cycle.valve*tau*2;n.position.y=-1.53+.25*cycle.valve});
    // A sawn casing with an open near side. Copper lacing, rotors and
    // stationary guide vanes have separate meshes on the common spindle.
    const y=-4.06,z=3.18;
    for(const [u,v,r] of [[14.34,17.33,.95],[17.84,21.64,1.31],[22.56,26.06,1.42]]){
      const generator=u>22;
      const l=v-u;
      for(let j=0;j<14;j++){
        const t=(j+.5)*Math.PI/14;
        pipe([u,y+r*Math.cos(t),z-r*Math.sin(t)],[v,y+r*Math.cos(t),z-r*Math.sin(t)],r*.132,generator?iron:jade);
      }
      for(const s of [-1,1]){
        box((u+v)/2,y+s*r,z,l,.17,.46,oxide);
        for(let j=0;j<9;j++){
          const px=u+.17+(l-.34)*j/8;
          pipe([px,y+s*r,z+.22],[px,y+s*r,z+.3],.056,brass);
        }
      }
      for(const px of [u,v]){
        hoop(px,y,z,r*2,.15,alloy);
        pipe([px-.068,y,z],[px+.068,y,z],r*.95,steel);
        box(px,y-r-.2,z,.24,.71,2.1,iron);
        box(px,-6.69,1.69,.31,2.07,.52,iron);
        bar([px,-7.59,1.66],[px,y-r-.3,z+.68],.109,steel);
      }
      if(generator){
        for(let j=0;j<14;j++){
          const t=j*tau/14;
          for(const px of [u+.34,v-.34]){
            const py=y+1.18*Math.cos(t),pz=z+1.18*Math.sin(t);
            pipe([px-.17,py,pz],[px+.17,py,pz],.205,coil);
          }
        }
      }else{
        for(let j=1;j<=6;j++){
          const px=u+j*l/7;
          hoop(px-.13,y,z,1.98*r,.064,iron);
        }
      }
    }
    moving('HP · LP · alternator shaft',unit,0,y,z,k=>{
      k.pipe([13.86,0,0],[26.54,0,0],.197,brass);
      for(const [u,v,r] of [[14.34,17.33,.95],[17.84,21.64,1.31]]){
        for(let j=1;j<=6;j++){
          const px=u+j*(v-u)/7,outer=r*(.62+.05*j);
          k.pipe([px-.072,0,0],[px+.072,0,0],outer*.57,steel);
          for(let b=0;b<14;b++){
            const t=b*tau/14+j*.13;
            k.bar([px-.055,.49*outer*Math.cos(t),.49*outer*Math.sin(t)],
              [px+.055,outer*Math.cos(t+.18),outer*Math.sin(t+.18)],.073,b%4?alloy:brass);
          }
        }
      }
      for(const px of [17.58,22.07]){
        k.pipe([px-.13,0,0],[px+.13,0,0],.46,coil);
        for(let j=0;j<6;j++){
          const t=j*tau/6;
          k.pipe([px-.14,.36*Math.cos(t),.36*Math.sin(t)],[px+.14,.36*Math.cos(t),.36*Math.sin(t)],.05,ivory);
        }
      }
      k.pipe([22.71,0,0],[25.92,0,0],.84,iron);
      for(let j=0;j<12;j++){
        const t=tau*j/12,py=.84*Math.cos(t),pz=.84*Math.sin(t);
        k.pipe([22.87,py,pz],[25.75,py,pz],.129,j%3?coil:brass);
      }
    },(n,dt)=>n.rotation.x+=dt*cycle.shaft*3.35);
    // Cross-over from the high to low pressure casing, then exhaust below.
    const cross=[[16.95,y,2.94],[16.95,-2.16,2.94],[18.4,-2.16,2.94],[18.4,y,2.94]];
    line(cross,.256,lagging);
    flow(local(cross.map(([x,h,d])=>[x,h,d+.26])),steamMark,'shaft',1.42,.13);
    pipe([20.26,-5.27,z],[20.26,-6.43,z],.66,steel);
    // Cut shell-and-tube condenser. Coolant and condensate stay separate.
    box(19.43,-6.64,2.49,6.18,1.44,.74,iron);
    for(let i=0;i<8;i++){
      const h=-7.19+i*.158;
      pipe([16.45,h,3.8],[22.43,h,3.8],.066,i%2?alloy:coil);
    }
    for(const px of [16.43,22.43]){
      pipe([px-.26,-6.64,3.31],[px+.26,-6.64,3.31],.87,jade);
      hoop(px,-6.64,3.31,1.77,.093,brass);
    }
    for(const px of [17.44,19.43,21.42])box(px,-6.64,3.94,.104,1.4,.11,steel);
    for(const h of [-7.32,-5.96])box(19.43,h,3.89,5.53,.1,.33,oxide);
    const feed=[[19.53,-7.22,3.48],[19.53,-7.43,3.48],[19.53,-7.43,5.17],
      [15.16,-7.43,5.17],[15.16,-6.56,5.17],[14.49,-6.56,5.17],[14.49,-7.43,5.17],[1.53,-7.43,5.17]];
    line(feed,.104,water);
    flow(local(feed.map(([x,h,d])=>[x,h,d+.108])),waterMark,'condensate',1.4,.102);
    for(const x of [1.53,5.59,7.91,11.97]){
      flow(local([[x,-7.43,5.27],[x,-5.21,5.27]]),waterMark,'condensate',1.12,.093);
    }
    impeller(14.86,-6.56,5.31,.762,'condensate');
    box(24.69,-6.57,3.2,3.05,2.12,2.44,iron);
    for(const px of [23.84,24.68,25.52]){
      dial(px,-6.25,4.59,.335,px<24?'shaft':'load');
      for(let j=0;j<3;j++)box(px,-6.86-.17*j,4.451,.51,.07,.094,steel);
    }
    // A real service catwalk with stanchions, mesh floor and a companion ladder.
    for(const px of [13.96,26.57]){
      pipe([px,-7.63,5.52],[px,-2.24,5.52],.057,brass);
      pipe([px-.33,-7.63,5.52],[px-.33,-2.24,5.52],.047,brass);
      for(let j=0;j<16;j++)bar([px-.33,-7.49+.34*j,5.52],[px,-7.49+.34*j,5.52],.037,alloy);
    }
    for(const h of [-5.47,-5.34])box(20.26,h,4.97,11.84,.089,1.28,iron);
    for(let j=0;j<38;j++)box(14.55+j*.31,-5.268,5.01,.12,.064,1.25,steel);
    for(let j=0;j<=8;j++)pipe([14.43+j*1.43,-5.31,5.61],[14.43+j*1.43,-4.33,5.61],.035,ivory);
    for(const h of [-4.33,-4.85])pipe([14.43,h,5.61],[25.87,h,5.61],.031,brass);
    m.finish();
  }
  let clock=0;
  return {cycle,tracers,update(dt){
    clock+=dt;
    fire.setFloat('clock',clock).setFloat('flame',cycle.flame);
    for(const move of motions)move(dt);
    if(tracers.isEnabled())for(const advance of flows)advance(dt);
  }};
}
