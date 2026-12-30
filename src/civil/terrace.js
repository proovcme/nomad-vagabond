// Port models batch a whole street in one mesh. Keep its original indices
// and remove only triangles above the damaged doorway's footprint. Never
// change the common terrace or a neighbouring building on reconstruction.
export function registerTerrace(c,island,city,block,rows){
  const name=city+' · '+block.name;
  const closed=new Set(),buffers=[];
  function bind(){
    if(!island.portTown||buffers.length)return;
    for(const mesh of island.portTown.getChildMeshes()){
      if(mesh.name!==name&&mesh.name!==name+' proxy')continue;
      const pos=mesh.getVerticesData('position'),index=mesh.getIndices().slice();
      buffers.push({mesh,pos,index});
    }
  }
  function change(site,on){
    if(on)closed.add(site);else closed.delete(site);
    bind();
    for(const {mesh,pos,index} of buffers){
      if(!closed.size){mesh.setIndices(index);continue}
      const edited=index.slice();
      for(let i=0;i<index.length;i+=3){
        const a=index[i]*3,b=index[i+1]*3,d=index[i+2]*3;
        const y=(pos[a+1]+pos[b+1]+pos[d+1])/3;
        if(y<=.05)continue;
        const x=(pos[a]+pos[b]+pos[d])/3,z=(pos[a+2]+pos[b+2]+pos[d+2])/3;
        for(const q of closed)if(Math.abs(x-q.offset.x)<q.box.halfX+.38&&Math.abs(z-q.offset.z)<q.box.halfZ+.45){
          edited[i+2]=edited[i+1]=edited[i];break;
        }
      }
      mesh.setIndices(edited);
    }
    if(!closed.size)buffers.length=0;
  }
  for(const [id,x,,z,w,h,,,title,,d] of rows){
    // Include freight sheds and tall office and hotel buildings.
    const site=c.add(id,'home',city,title,block,x,0,z-d/2,w,h,d,
      {street:true,inputs:[id],people:Math.max(4,Math.floor(h/3)*3),close(on){change(site,on)}});
  }
}
