import {kit,node,sand} from '../park/eastKit.js';
import {shine} from '../under/town.js';

// Emissive batches keep distant station lights cheap. No point lights
// or shadow casters per window.
export function nightService(line,length,emu,train,owned){
  const stops=[27,length-27].map((x,i)=>{
    const lights=[];
    const lamps=kit(line,'Плафоны перрона'),windows=kit(line,'Свет в машинном зале');
    for(let j=-4;j<=4;j++){
      lights.push([x+j*5.45,4.46,3.8,3.5]);
      lamps.box(x+j*5.45,4.62,3.8,1.5,.14,.43,sand);
      windows.box(x+j*1.99,3.39,15.29,1.67,1.12,.06,sand);
    }
    const a=lamps.finish(),b=windows.finish();
    shine(a,'Опал',4.4,2.1,.64,owned);shine(b,'Свет ТП',2.4,1.18,.34,owned);
    halos(a,lights,owned);return {a,b,id:train.stations[i].id};
  });
  const panels=kit(emu.root,'Дежурный свет электросекции'),beams=[];
  for(const s of [-1,1]){
    for(let j=-5;j<5;j++)for(const side of [-1,1]){
      const x=s*11.36+j*1.173+.585;
      panels.box(x,3.18,side*1.438,1.045,.16,.032,sand);
      panels.box(x,2.65,side*1.421,1.043,.76,.019,sand);
    }
    const base=node(emu.root,'Ходовые фонари'),bulbs=kit(base,'Фары');
    for(const z of [-.79,.79])bulbs.oval(s*22.18,1.65,z,.16,.29,.29,sand);
    halos(base,[-.79,.79].map(z=>[s*22.34,1.65,z,2.4]),owned);
    beams.push({base,s,m:shine(bulbs.finish(),'Белый и красный',4,2,1,owned)});
  }
  const panes=panels.finish();
  halos(panes,[-1,1].flatMap(a=>[-1,1].flatMap(b=>[-4.15,-1.13,1.13,4.15].map(x=>[a*11.36+x,2.82,b*1.52,1.67,.66,.33,.06]))),owned);
  const paint=shine(panes,'Лампы вагона',2.1,1,.28,owned);
  paint.alpha=.76;paint.backFaceCulling=true;
  return (grid,id)=>{
    if(!grid)return;
    for(const {a,b,id:site} of stops){
      const n=grid.byId[site];
      a.setEnabled(n.lit.street>0&&grid.power(site,'rail','traction/'+site));
      b.setEnabled(n.lit.shop>0&&grid.power(site,'rail','traction/'+site)&&!['subcut','subdesk'].includes(id));
    }
    const lit=grid.night&&train.main&&train.tractive&&!grid.byId[train.stations[train.source||0].id].masked;
    panes.setEnabled(lit&&id!=='emucut');
    for(const {base,m,s} of beams){
      base.setEnabled(lit);
      if(s===train.dir)m.emissiveColor.set(5,3.7,1.49);
      else m.emissiveColor.set(4,.05,.01);
    }
  };
}

// One additive billboard batch per switched bank. Positions stay local to
// the moving island or vehicle. Depth testing hides lamps behind the steel.
export function halos(root,points,owned){
  const B=BABYLON,scene=root.getScene(),mesh=new B.Mesh('Свет в тумане',scene);
  const positions=[],indices=[],uvs=[],colors=[];
  for(const [x,y,z,size,r=1,g=.51,b=.12] of points){
    const j=positions.length/3;
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      positions.push(x,y,z);uvs.push(u,v);colors.push(r,g,b,size);
    }
    indices.push(j,j+1,j+2,j,j+2,j+3);
  }
  mesh.parent=root;mesh.isPickable=false;
  const data=new B.VertexData();
  Object.assign(data,{positions,indices,uvs,colors});data.applyToMesh(mesh);
  const material=mesh.material=new B.ShaderMaterial('Линзы',scene,{
    vertexSource:`precision highp float;
      attribute vec3 position;attribute vec2 uv;attribute vec4 color;
      uniform mat4 worldView;uniform mat4 projection;
      varying vec2 offset;varying vec3 tint;
      void main(){
        vec4 p=worldView*vec4(position,1.);
        float d=abs(p.z);
        p.xy+=uv*max(color.a,d*.009);p.z-=min(.65,color.a*.29);
        gl_Position=projection*p;
        offset=uv;tint=color.rgb*(1.-smoothstep(1000.,3400.,d));
      }`,
    fragmentSource:`precision highp float;
      varying vec2 offset;varying vec3 tint;
      void main(){
        float q=dot(offset,offset);
        float light=2.2*exp(-q*112.)+.64*exp(-q*14.)+.17*exp(-q*4.);
        gl_FragColor=vec4(tint*light,1.);
      }`
  },{attributes:['position','uv','color'],uniforms:['worldView','projection'],needAlphaBlending:true});
  material.backFaceCulling=false;material.disableDepthWrite=true;material.alphaMode=B.Engine.ALPHA_ADD;
  owned.push(material);return mesh;
}
