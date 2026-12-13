// Blender exports a separate vertex at a normal, UV or colour seam. Weld
// positions only for the connectivity test, never in the render buffer.
// Keep one copy of each oriented face. Only open components need a
// reverse pass. This also handles a solid and a sheet in the same draw.
export function sidedIndices(positions,indices){
  const vertexCount=positions.length/3;
  const welded=new Uint32Array(vertexCount),points=new Map();
  for(let i=0;i<vertexCount;i++){
    const p=i*3;
    const key=Math.round(positions[p]*1e5)+','+Math.round(positions[p+1]*1e5)+','+Math.round(positions[p+2]*1e5);
    if(!points.has(key))points.set(key,i);
    welded[i]=points.get(key);
  }
  // Repeated same-winding faces in the rail kit must not turn a sheet
  // into a closed component. Retain the first copy and its original UVs.
  const seen=new Set(),distinct=[];
  for(let i=0;i<indices.length;i+=3){
    const a=welded[indices[i]],b=welded[indices[i+1]],c=welded[indices[i+2]];
    const key=a<=b&&a<=c?(a*vertexCount+b)*vertexCount+c:
      b<=c?(b*vertexCount+c)*vertexCount+a:(c*vertexCount+a)*vertexCount+b;
    if(seen.has(key))continue;
    seen.add(key);
    distinct.push(indices[i],indices[i+1],indices[i+2]);
  }
  const IndexArray=vertexCount>65535?Uint32Array:Uint16Array;
  if(distinct.length!==indices.length)indices=new IndexArray(distinct);
  const count=indices.length/3;
  const parents=Uint32Array.from({length:count},(_,i)=>i);
  function root(i){
    while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}
    return i;
  }
  const edges=new Map();
  for(let i=0;i<count;i++){
    for(let k=0;k<3;k++){
      const a=welded[indices[i*3+k]],b=welded[indices[i*3+(k+1)%3]];
      if(a===b)continue;
      const key=Math.min(a,b)*vertexCount+Math.max(a,b);
      const other=edges.get(key);
      // Negative values mark an edge already shared by two or more faces.
      if(other===undefined)edges.set(key,i);
      else {
        const first=other<0?~other:other;
        parents[root(i)]=root(first);
        if(other>=0)edges.set(key,~other);
      }
    }
  }
  const open=new Set();
  for(const face of edges.values())if(face>=0)open.add(root(face));
  if(!open.size)return indices;
  const reverse=[];
  for(let i=0;i<count;i++)if(open.has(root(i)))reverse.push(indices[3*i],indices[3*i+2],indices[3*i+1]);
  const result=new IndexArray(indices.length+reverse.length);
  result.set(indices);result.set(reverse,indices.length);
  return result;
}
