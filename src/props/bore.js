// Sweep a closed section, from breech to crown and back down the bore.
// Separate normals on each land keep the annular face sharp after batching.
export function turnedSection(points,sides=16){
  const positions=[],indices=[],normals=[],uvs=[],colors=[];
  for(let j=1;j<points.length;j++){
    const [r,y,v=1]=points[j-1],[R,Y,w=1]=points[j];
    const l=Math.hypot(R-r,Y-y);
    if(!l)continue;
    for(let i=0;i<=sides;i++){
      const a=i*Math.PI*2/sides,c=Math.cos(a),s=Math.sin(a);
      const n=positions.length/3;
      positions.push(r*c,y,r*s,R*c,Y,R*s);
      for(let k=0;k<2;k++)normals.push(c*(Y-y)/l,(r-R)/l,s*(Y-y)/l);
      colors.push(v,v,v,1,w,w,w,1);
      uvs.push(i/sides,(j-1)/points.length,i/sides,j/points.length);
      if(i<sides){
        if(r)indices.push(n,n+2,n+1);
        if(R)indices.push(n+1,n+2,n+3);
      }
    }
  }
  return {positions,indices,normals,uvs,colors};
}
export function profile(length,radius,breech=radius,bore=radius*.53){
  const y=length/2,lip=Math.min(radius*.084,length*.05);
  const end=y-Math.min(length*.87,radius*6);
  return [[0,-y],[breech,-y],[radius,y-lip],[radius-lip,y,1.3],
    [bore+lip*.48,y,1.3],[bore,y-lip,.26],[bore,end,.025],[0,end,.012]];
}
export function turnedMesh(scene,name,points,sides){
  const mesh=new BABYLON.Mesh(name,scene);
  const data=Object.assign(new BABYLON.VertexData(),turnedSection(points,sides));
  data.applyToMesh(mesh);
  return mesh;
}
export function barrel(scene,name,length,radius,breech,bore){
  return turnedMesh(scene,name,profile(length,radius,breech,bore));
}

// MergeMeshes requires matching attributes. Retain the cavity's shadow
// without allocating an extra draw call for every bore on the mount.
export function matchPaint(parts){
  if(parts.some(m=>m.isVerticesDataPresent('color'))){
    for(const m of parts)if(!m.isVerticesDataPresent('color')){
      m.setVerticesData('color',new Float32Array(m.getTotalVertices()*4).fill(1));
    }
  }
  return parts;
}
