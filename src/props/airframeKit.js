// Airframe coordinates in metres: x aft from nose, y up, z across.
// One vertex-coloured batch per removable section or animated joint.
export const paint={pine:'#365848',sage:'#76906c',ink:'#112e40',navy:'#20465e',sea:'#317486',silver:'#a8c1be',linen:'#fff0c8',
  gold:'#eda737',red:'#c23b23',rust:'#932e22',wood:'#b66636',glass:'#16394b',sky:'#72c5cb',light:'#ffdc80'};
export const sides=[-1,1];
const tau=2*Math.PI;
const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i*tau/n));
export function airframeKit(scene,name,flight){
  const B=BABYLON,V=B.Vector3,root=new B.TransformNode(name,scene),props=[],moving=[],batches=new Map();
  const mat=new B.StandardMaterial(name+' · printed aluminium',scene);
  mat.backFaceCulling=false;mat.twoSidedLighting=true;mat.specularColor=B.Color3.Black();
  const colours=Object.fromEntries(Object.entries(paint).map(([k,c])=>[k,B.Color3.FromHexString(c).asArray()]));
  function joint(label,x=0,y=0,z=0,parent=root){
    const t=new B.TransformNode(label,scene);t.parent=parent;t.position.set(x,y,z);return t;
  }
  const fixed=joint('Structure'),skin=joint('Port covering'),inside=joint('Interior');
  function quad(part,c,a,b,d,e){
    if(flight&&part===inside)return;
    if(!batches.has(part))batches.set(part,{positions:[],indices:[],colors:[]});
    const {positions,indices,colors}=batches.get(part),i=positions.length/3;
    positions.push(...a,...b,...d,...e);indices.push(i,i+1,i+2,i,i+2,i+3);
    for(let j=0;j<4;j++)colors.push(...colours[c],1);
  }
  function loft(part,c,rings,caps=true){
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      for(let j=1;j<a.length;j++)quad(part,typeof c==='function'?c(i,j):c,a[j-1],b[j-1],b[j],a[j]);
    }
    const ends=caps==='tip'?[rings.at(-1)]:[[...rings[0]].reverse(),rings.at(-1)];
    if(caps)for(const r of ends){
      for(let j=2;j<r.length-1;j++)quad(part,typeof c==='function'?c(1,1):c,r[0],r[j-1],r[j],r[0]);
    }
  }
  function box(p,c,x,y,z,w,h,d){
    loft(p,c,sides.map(s=>[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>[x+u*w/2,y+v*h/2,z+s*d/2])));
  }
  function rod(p,c,a,b,r,n=8){
    const axis=V.FromArray(b).subtract(V.FromArray(a)).normalize();
    const u=V.Cross(axis,Math.abs(axis.y)>.9?V.Right():V.Up()).normalize().scale(r),v=V.Cross(axis,u);
    loft(p,c,[a,b].map(pt=>arc(n,t=>V.FromArray(pt).add(u.scale(Math.cos(t))).add(v.scale(Math.sin(t))).asArray())));
  }
  function line(p,c,points,r,n=6){
    points.slice(1).forEach((b,i)=>rod(p,c,points[i],b,r,n));
  }
  function oval(p,c,y,z,rings,n=20){
    loft(p,c,rings.map(([x,h,w=h])=>arc(n,t=>[x,y+h*Math.cos(t),z+w*Math.sin(t)])));
  }
  // [absolute span station, leading x, trailing x, centre height, thickness].
  function wing(p,c,s,sections,trim='red',vertical=false){
    const section=([z,a,b,y,h],t)=>{
      const f=(1-Math.cos(t))/2;
      const v=y+h*(.48*Math.sin(t)*(1+.39*Math.cos(t))+.12*Math.sin(t)**2);
      return vertical?[a+f*(b-a),z,v]:[a+f*(b-a),v,z*s];
    };
    loft(p,(i,j)=>i===sections.length-1?trim:j===1||j===24?'gold':j===11||j===14?'navy':c,
      sections.map(q=>arc(24,t=>section(q,t))),sections[0][0]===0?'tip':true);
    if(flight)return;
    for(const t of [1.01,2.14]){
      line(p,'navy',sections.map(q=>section(q,t)),Math.max(.006,sections[0][4]*.009));
    }
  }
  function screw(x,y,z,r,blades,sign=1,parent=fixed){
    const pivot=joint('Propeller '+(props.length+1),x,y,z,parent);props.push(pivot);pivot.sign=sign;
    for(let i=0;i<blades;i++){
      const a=tau*i/blades;
      loft(pivot,(j)=>j===5?'gold':j===4?'red':'ink',
        [[.05,.026],[.28,.062],[.64,.077],[.88,.056],[.94,.043],[1,.013]].map(([h,w])=>
          arc(8,t=>{const b=Math.sin(t)*w;return [r*(w*.36*Math.cos(t)+.32*b),r*(Math.cos(a)*h-Math.sin(a)*b),r*(Math.sin(a)*h+Math.cos(a)*b)]})));
    }
    oval(pivot,'gold',0,0,[[-.09*r,.025*r],[0,.112*r],[.09*r,.025*r]]);
    pivot.rotation.x=.45;return pivot;
  }
  function chair(x,y,z,u=1,c='red',p=inside){
    box(p,'ink',x,y+.22*u,z,.28*u,.44*u,.36*u);
    box(p,c,x,y+.46*u,z,.57*u,.15*u,.55*u);
    box(p,c,x+.24*u,y+.79*u,z,.13*u,.67*u,.55*u);
    box(p,'linen',x+.23*u,y+1.08*u,z,.15*u,.14*u,.5*u);
    for(const s of sides)box(p,'wood',x,y+.65*u,z+s*.29*u,.48*u,.06*u,.055*u);
  }
  function panel(x,y,z,w=1,p=inside){
    box(p,'navy',x,y,z,w,.73*w,.19*w);
    for(let i=-1;i<=1;i++)for(const j of sides){
      const a=x+i*.3*w,b=y+j*.15*w;
      rod(p,'gold',[a,b,z],[a,b,z-.12*w],w*.124,16);
      rod(p,'ink',[a,b,z-.118*w],[a,b,z-.135*w],w*.098,16);
      rod(p,'linen',[a,b,z-.145*w],[a+.055*j*w,b+.05*w,z-.145*w],w*.011);
    }
  }
  function pilot(x,y,z,u=1,p=inside){
    box(p,'navy',x,y+.72*u,z,.3*u,.5*u,.41*u);
    rod(p,'wood',[x,y+.91*u,z],[x,y+1.22*u,z],.145*u,12);
    rod(p,'ink',[x,y+1.06*u,z],[x,y+1.13*u,z],.153*u,12);
    box(p,'gold',x-.15*u,y+1.095*u,z,.04*u,.065*u,.27*u);
    for(const s of sides)line(p,'navy',[[x,y+.88*u,z+s*.2*u],[x-.16*u,y+.66*u,z+s*.21*u],[x-.44*u,y+.78*u,z+s*.16*u]],.068*u);
  }
  function finish(){
    for(const [part,data] of batches){
      const mesh=new B.Mesh(name+' · '+part.name,scene),v=new B.VertexData();
      Object.assign(v,data);v.normals=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);
      v.applyToMesh(mesh);mesh.parent=part;mesh.material=mat;mesh.isPickable=false;
    }
    inside.setEnabled(false);
    return {root,props,skin,inside,fixed,mat,cut(enabled){inside.setEnabled(enabled);skin.setEnabled(!enabled)},
      tick(t){props.forEach((v,i)=>v.rotation.x=.45+v.sign*(t*(8+.07*i)));moving.forEach(f=>f(t))},
      dispose(){root.dispose();mat.dispose()}};
  }
  return {fixed,skin,inside,moving,quad,box,loft,rod,line,oval,wing,screw,chair,panel,pilot,joint,finish};
}
