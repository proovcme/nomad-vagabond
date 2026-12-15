// Coordinates are in the ship's own frame. Keep narrow vertical faces (rails,
// doors) even if they project to a line. Test the body, not just the eye ray.
export function walkFloor(zone,meshes){
  const step=zone.small ? .055:.105;
  const {left,right,lo,hi,eye,height}=zone;
  const nx=Math.ceil((right-left)/step)+1,nz=Math.ceil((hi-lo)/step)+1;
  const cells=new Uint8Array(nx*nz);
  const xAt=i=>left+i*step,zAt=i=>lo+i*step;
  const index=(x,z)=>Math.round((x-left)/step)*nz+Math.round((z-lo)/step);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=xAt(i),z=zAt(j);
    if(x>=right||z>=hi||!i||!j||(zone.contains&&!zone.contains(x,z)))cells[i*nz+j]=1;
  }
  // Clip each triangle against the sole and head planes before rasterising.
  function clip(poly,y,sign){
    const out=[];
    let a=poly.at(-1);
    for(const b of poly){
      if((a[1]>y)!==(b[1]>y)){
        const t=(y-a[1])/(b[1]-a[1]);
        out.push([a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t]);
      }
      if((b[1]-y)*sign>=0)out.push(b);
      a=b;
    }
    return out;
  }
  function mark(a,b,c){
    const low=zone.stepUp?? .22,high=eye+.09;
    if(Math.max(a[1],b[1],c[1])<low||Math.min(a[1],b[1],c[1])>high||
       Math.max(a[2],b[2],c[2])<lo||Math.min(a[2],b[2],c[2])>hi)return;
    const poly=clip(clip([a,b,c],low,1),high,-1);
    if(!poly.length)return;
    const start=Math.max(0,Math.round((Math.min(a[0],b[0],c[0])-left)/step));
    const end=Math.min(nx-1,Math.round((Math.max(a[0],b[0],c[0])-left)/step));
    for(let i=start;i<=end;i++){
      const x=xAt(i);
      let min=Infinity,max=-Infinity,p=poly.at(-1);
      for(const next of poly){
        let q=next;
        if(p[0]>q[0]){const temp=p;p=q;q=temp}
        if(p[0]<=x+step*.5&&q[0]>=x-step*.5){
          const dx=q[0]-p[0],dz=q[2]-p[2];
          const u=dx?Math.max(0,(x-step*.5-p[0])/dx):0;
          const v=dx?Math.min(1,(x+step*.5-p[0])/dx):1;
          min=Math.min(min,p[2]+dz*u,p[2]+dz*v);
          max=Math.max(max,p[2]+dz*u,p[2]+dz*v);
        }
        p=next;
      }
      for(let j=Math.max(0,Math.round((min-lo)/step));j<=Math.min(nz-1,Math.round((max-lo)/step));j++)cells[i*nz+j]=1;
    }
  }
  const B=BABYLON,v=new B.Vector3();
  for(const mesh of meshes){
    if(!mesh.isEnabled()||!mesh.isVisible||!mesh.getTotalVertices())continue;
    // Crew can leave their stations. Don't bake a sailor into the floor grid.
    let parent=mesh.parent;
    while(parent&&!/^(Watch |Section hand )/.test(parent.name))parent=parent.parent;
    if(parent)continue;
    const m=mesh.computeWorldMatrix(true),bounds=mesh.getBoundingInfo().boundingBox;
    if(bounds.maximumWorld.x<left||bounds.minimumWorld.x>right||
       bounds.maximumWorld.z<lo||bounds.minimumWorld.z>hi||
       bounds.maximumWorld.y<zone.bottom||bounds.minimumWorld.y>zone.top)continue;
    const points=mesh.getVerticesData('position'),indices=mesh.getIndices(),verts=[];
    if(!points||!indices)continue;
    for(let i=0;i<points.length;i+=3){
      B.Vector3.TransformCoordinatesFromFloatsToRef(points[i],points[i+1],points[i+2],m,v);
      verts.push([v.x,v.y-height(v.x),v.z]);
    }
    for(let i=0;i<indices.length;i+=3)mark(verts[indices[i]],verts[indices[i+1]],verts[indices[i+2]]);
  }
  const radius=zone.radius?? .235,span=Math.ceil(radius/step);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if(cells[i*nz+j]===1){
    for(let a=-span;a<=span;a++)for(let b=-span;b<=span;b++){
      if((a*a+b*b)*step*step>radius*radius||i+a<0||i+a>=nx||j+b<0||j+b>=nz)continue;
      cells[(i+a)*nz+j+b]||=2;
    }
  }
  // Avoid starting in a disconnected gap between fittings.
  const queue=new Int32Array(cells.length);
  let score=-Infinity,spawn,area=0;
  for(let i=0;i<cells.length;i++){
    if(cells[i])continue;
    let size=1,dist=Infinity,at;
    cells[i]=3;queue[0]=i;
    for(let j=0;j<size;j++){
      const n=queue[j],x=xAt(Math.floor(n/nz)),z=zAt(n%nz);
      const d=(x-zone.x)**2+(z-zone.z)**2;
      if(d<dist){dist=d;at={x,z}}
      for(const k of [n-1,n+1,n-nz,n+nz])if(cells[k]===0){queue[size++]=k;cells[k]=3}
    }
    const value=Math.min(12,size*step*step)-Math.sqrt(dist)*.28;
    if(value>score){score=value;spawn=at;area=size*step*step}
  }
  if(!spawn)throw Error('Нет прохода · '+zone.title);
  return {spawn,area,canStand:(x,z)=>x>left&&x<right&&z>lo&&z<hi&&cells[index(x,z)]===3};
}
