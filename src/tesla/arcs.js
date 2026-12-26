// Fixed buffers for the hot core and the diffuse sheath. Both follow the
// same branching path. Only re-strike the gaps twelve times a second.
export function discharger(root,owned){
  const B=BABYLON,scene=root.getScene(),count=2*(32+5*8);
  const indices=[];
  for(let i=0;i<count*8;i+=4)indices.push(i,i+1,i+2,i+1,i+3,i+2);
  function layer(width,r,g,b,alpha){
    const mesh=new B.Mesh('Искровой промежуток',scene);
    const mat=mesh.material=new B.StandardMaterial(mesh.name,scene);
    owned.push(mat);
    mat.backFaceCulling=false;mat.disableLighting=true;mat.emissiveColor.set(r,g,b);
    mat.alpha=alpha;mat.alphaMode=B.Engine.ALPHA_ADD;mat.disableDepthWrite=true;
    mesh.parent=root;mesh.isPickable=false;
    const pos=new Float32Array(count*24);
    mesh.setVerticesData('position',pos,true);mesh.setIndices(indices);
    return {mesh,width,pos};
  }
  const layers=[layer(.62,.42,.18,2,.19),layer(.24,.26,.56,2,.53),layer(.086,2.2,2.4,3,.99)];
  let last=-1,previous=-1;
  return (time,mode)=>{
    if(mode!==previous){
      for(const {mesh} of layers)mesh.setEnabled(!!mode);
      previous=mode;last=-1;
    }
    const frame=Math.floor(time*12);
    if(!mode||frame===last)return;
    last=frame;
    let seed=frame+32,cursor=0;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
    function segment(a,b,w){
      for(const {pos,width} of layers){
        let j=cursor;
        for(const axis of [1,2])for(const point of [a,b])for(const s of [-1,1]){
          pos[j++]=point[0];pos[j++]=point[1]+(axis===1?s*w*width:0);pos[j++]=point[2]+(axis===2?s*w*width:0);
        }
      }
      cursor+=24;
    }
    function strike(a,b,n,scale,w){
      const path=[a];
      for(let j=1;j<=n;j++){
        const t=j/n,r=scale*Math.sin(t*Math.PI);
        const p=a.map((v,k)=>v+(b[k]-v)*t+rand()*r);
        segment(path[j-1],p,w);path.push(p);
      }
      return path;
    }
    for(const s of [-1,1]){
      const live=mode===2;
      const path=strike([s*10.4,47,0],live?[s*33,18,0]:[s*15,43+rand()*8,rand()*8],32,live?4:1.3,live?1:.4);
      for(let i=0;i<5;i++){
        const a=path[4+i*5],d=live?8:2;
        strike(a,[a[0]+s*d*(rand()+.7),a[1]+rand()*d*2,a[2]+rand()*d],8,d*.25,.3);
      }
    }
    for(const {mesh,pos} of layers)mesh.updateVerticesData('position',pos,true);
  };
}
