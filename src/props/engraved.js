// Painted plates share one coordinate system with the picking regions.
// The image stays on the instrument when the player looks around.
export function instruments(cabin){
  const B=BABYLON,scene=cabin.getScene(),targets=new Map(),plates=[];

  function plate(name,x,y,z,w,h,regions,tilt=0){
    const W=Math.round(w*560),H=Math.round(h*560);
    const tex=new B.DynamicTexture(name,{width:W,height:H},scene,false,B.Texture.BILINEAR_SAMPLINGMODE);
    const face=B.MeshBuilder.CreatePlane(name,{width:w,height:h},scene);
    face.parent=cabin;face.position.set(x,y,z);face.rotation.x=tilt;
    const mat=face.material=new B.StandardMaterial(name,scene);
    mat.backFaceCulling=false;mat.diffuseTexture=tex;mat.emissiveColor.set(.64,.64,.64);mat.specularColor.set(.05,.05,.05);

    targets.set(face,regions);plates.push({tex,mat});
    const g=tex.getContext();
    let last;
    return (labels,book=false)=>{
      const tag=labels.join('/');
      if(tag===last)return;
      last=tag;
      const shade=g.createLinearGradient(0,0,0,H);
      shade.addColorStop(0,book?'#9c5030':'#294540');shade.addColorStop(1,book?'#492419':'#10272b');
      g.fillStyle=shade;g.fillRect(0,0,W,H);
      g.textAlign='center';g.textBaseline='middle';
      const cell=W/labels.length;
      labels.forEach((s,i)=>{
        const x=i*cell;
        g.lineWidth=3;g.strokeStyle='#d5ad68';g.strokeRect(x+6,6,cell-12,H-12);
        g.fillStyle='#ffedbd';
        for(const a of [x+14,x+cell-14])for(const b of [14,H-14]){
          g.beginPath();g.arc(a,b,3,0,7);g.fill();
        }
        const lines=s.split('\n');
        g.font='bold '+Math.floor(H/(lines.length+1.55))+'px Georgia';
        lines.forEach((t,j)=>g.fillText(t,x+cell/2,H*(j+1)/(lines.length+1),cell-30));
      });
      tex.update();
    };
  }
  return {plate,targets,
    tap(event){
      const rect=scene.getEngine().getRenderingCanvas().getBoundingClientRect();
      const p=scene.pick(event.clientX-rect.left,event.clientY-rect.top,m=>targets.has(m));
      if(!p?.hit)return;
      const regions=targets.get(p.pickedMesh);
      if(regions.length===1)return regions[0];
      return regions[Math.min(regions.length-1,Math.floor(regions.length*(p.getTextureCoordinates().x)))];
    },
    dispose(){for(const {mat,tex} of plates){mat.dispose();tex.dispose()}}
  };
}
