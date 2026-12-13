// Software depth peel of a single Babylon frame. Keep the two nearest
// distinct fragments, including triangles belonging to the very same batch.
// Perspective uses reciprocal view depth, orthographic uses linear metres.
export function scanDepth({width,height,near,far,bits=24,ortho,meshes,geometry}){
  const n=width*height, layers=[0,1].map(()=>({
    d:new Float64Array(n).fill(Infinity),mesh:new Int32Array(n),face:new Uint32Array(n),
    normal:new Float32Array(3*n)
  }));
  const [front,back]=layers;
  let tested=0,clipped=0;
  for(let id=0;id<meshes.length;id++){
    const {matrix:m,world:w,clip,cull}=meshes[id];
    const {positions:p,indices:idx}=geometry[meshes[id].geometry];
    const q=new Float64Array(p.length),plane=clip&&new Float64Array(p.length/3);
    for(let i=0;i<p.length;i+=3){
      const x=p[i],y=p[i+1],z=p[i+2];
      const h=ortho?1:x*m[3]+y*m[7]+z*m[11]+m[15];
      q[i]=(1+(x*m[0]+y*m[4]+z*m[8]+m[12])/h)*width*.5;
      q[i+1]=(1-(x*m[1]+y*m[5]+z*m[9]+m[13])/h)*height*.5;
      q[i+2]=ortho?near+(1+x*m[2]+y*m[6]+z*m[10]+m[14])*.5*(far-near):-1/h;
      if(clip)plane[i/3]=(x*clip[0]+y*clip[1]+z*clip[2]+clip[3])/h;
    }
    const min=ortho?near:-1/near,max=ortho?far:-1/far;
    for(let i=0;i<idx.length;i+=3){
      const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
      const da=q[a+2],db=q[b+2],dc=q[c+2];
      if(!ortho&&(da>=0||db>=0||dc>=0)){clipped++;continue}
      const x=q[a],y=q[a+1],u=q[b]-x,v=q[b+1]-y,r=q[c]-x,s=q[c+1]-y;
      const det=u*s-v*r;
      if(Math.abs(det)<.01||det*cull<0)continue;
      const x0=Math.max(0,Math.ceil(x+Math.min(0,u,r)-.5)),x1=Math.min(width-1,Math.floor(x+Math.max(0,u,r)-.5));
      const y0=Math.max(0,Math.ceil(y+Math.min(0,v,s)-.5)),y1=Math.min(height-1,Math.floor(y+Math.max(0,v,s)-.5));
      if(x1<x0||y1<y0)continue;
      // Use geometric normals, not the smoothed lighting normals.
      const ax=p[b]-p[a],ay=p[b+1]-p[a+1],az=p[b+2]-p[a+2];
      const bx=p[c]-p[a],by=p[c+1]-p[a+1],bz=p[c+2]-p[a+2];
      const ex=ax*w[0]+ay*w[4]+az*w[8],ey=ax*w[1]+ay*w[5]+az*w[9],ez=ax*w[2]+ay*w[6]+az*w[10];
      const fx=bx*w[0]+by*w[4]+bz*w[8],fy=bx*w[1]+by*w[5]+bz*w[9],fz=bx*w[2]+by*w[6]+bz*w[10];
      const nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx;
      const length=Math.hypot(nx,ny,nz);
      if(!length)continue;
      tested++;
      for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
        const dx=px+.5-x,dy=py+.5-y;
        const l=(dx*s-dy*r)/det,k=(dy*u-dx*v)/det,h=1-l-k;
        // Don't count contacts along shared edges of adjacent triangles.
        if(l<1e-8||k<1e-8||h<1e-8)continue;
        if(plane&&h*plane[a/3]+l*plane[b/3]+k*plane[c/3]>0)continue;
        const d=h*da+l*db+k*dc,j=py*width+px,o=j*3;
        if(d<min||d>max||d>=back.d[j])continue;
        let dst=back;
        if(d<front.d[j]){
          back.d[j]=front.d[j];back.mesh[j]=front.mesh[j];back.face[j]=front.face[j];
          for(let t=o;t<o+3;t++)back.normal[t]=front.normal[t];
          dst=front;
        }
        dst.d[j]=d;dst.mesh[j]=id;dst.face[j]=i/3;
        dst.normal[o]=nx/length;dst.normal[o+1]=ny/length;dst.normal[o+2]=nz/length;
      }
    }
  }
  const pixels=new Uint32Array(n),groups=new Map();
  const step=(ortho?far-near:1/near-1/far)/(2**bits-1);
  for(let j=0;j<n;j++){
    if(!Number.isFinite(back.d[j]))continue;
    const o=j*3;
    let dot=0;
    for(let k=o;k<o+3;k++)dot+=front.normal[k]*back.normal[k];
    if(Math.abs(dot)<.99996)continue;
    const d=ortho?front.d[j]:-1/front.d[j],gap=(ortho?back.d[j]:-1/back.d[j])-d;
    const exact=gap<.00015;
    if(!exact&&back.d[j]-front.d[j]>2*step)continue;
    const a=front.mesh[j],b=back.mesh[j];
    const key=Math.min(a,b)+'/'+Math.max(a,b)+'/'+Number(exact);
    let g=groups.get(key);
    const x=j%width,y=Math.floor(j/width);
    if(!g){
      g={id:groups.size+1,exact,pixels:0,minGapMm:Infinity,maxGapMm:0,
        meshes:[a,b].map(i=>meshes[i].name),meshIds:[a,b].map(i=>meshes[i].id),
        sources:[a,b],sampleFaces:[front.face[j],back.face[j]],bounds:[x,y,x,y]};
      groups.set(key,g);
    }
    g.minGapMm=Math.min(g.minGapMm,gap*1000);g.maxGapMm=Math.max(g.maxGapMm,gap*1000);
    g.pixels++;pixels[j]=g.id;
    g.bounds[0]=Math.min(g.bounds[0],x);g.bounds[1]=Math.min(g.bounds[1],y);
    g.bounds[2]=Math.max(g.bounds[2],x);g.bounds[3]=Math.max(g.bounds[3],y);
  }
  const findings=[...groups.values()].filter(g=>g.pixels>=4).sort((a,b)=>b.pixels-a.pixels);
  // A single named batch can contain hundreds of parts. Give the author a
  // reproducible vertex sample in local space, even for moving instances.
  for(const g of findings){
    g.sampleTrianglesLocal=g.sources.map((id,i)=>{
      const {positions,indices}=geometry[meshes[id].geometry];
      return [0,1,2].map(corner=>{
        const offset=indices[g.sampleFaces[i]*3+corner]*3;
        return [positions[offset],positions[offset+1],positions[offset+2]];
      });
    });
    delete g.sources;
  }
  return {findings,pixels,tested,clipped};
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  self.onmessage=({data})=>{
    const result=scanDepth(data);
    self.postMessage(result,[result.pixels.buffer]);
  };
}
