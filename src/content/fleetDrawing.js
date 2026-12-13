// Orthographic shipyard plates. Vertices are projected once from the same
// parent transform used to render the profile, including the carrier scale.
const plates=new WeakMap();
export function drawingFor(model,length){
  if(plates.has(model))return plates.get(model);
  const B=BABYLON,V=B.Vector3,canvas=document.createElement('canvas');
  canvas.width=3000;canvas.height=1730;
  canvas.setAttribute('aria-hidden','true');
  const g=canvas.getContext('2d'),k=2680/length,mid=canvas.height*.5;
  const line=(x,y,X,Y)=>{
    g.moveTo(x,y);g.lineTo(X,Y);
  };
  const path=(color,width)=>{
    g.strokeStyle=color;g.lineWidth=width;g.stroke();g.beginPath();
  };
  const stations=model.sectionLines.stations;
  const station=p=>[1500+(model.position.x+p.x*model.scaling.x)*k,mid-(model.position.y+p.yTop*model.scaling.y)*k,mid-(model.position.y+p.yKeel*model.scaling.y)*k];
  g.beginPath();
  for(const p of stations){
    const [x,t,b]=station(p);
    line(x,t-13,x,b+34);
  }
  path('#9e452ba6',1.9);
  for(const mesh of model.getChildMeshes()){
    if(!mesh.isEnabled()||!mesh.isVisible||mesh.visibility<.5||mesh.getClassName()==='InstancedMesh')continue;
    const points=mesh.getVerticesData('position'),ix=mesh.getIndices();
    if(!points||!ix)continue;
    const m=mesh.computeWorldMatrix(true),v=new V(),a=new V();
    const pix=new Float32Array(points.length);
    for(let i=0;i<points.length;i+=3){
      V.FromArrayToRef(points,i,v);V.TransformCoordinatesToRef(v,m,a);
      pix[i]=1500+a.x*k;pix[i+1]=mid-a.y*k;pix[i+2]=a.z;
    }
    const edges=new Map();
    for(let i=0;i<ix.length;i+=3){
      const p=ix[i]*3,q=ix[i+1]*3,r=ix[i+2]*3;
      if(pix[p+2]+pix[q+2]+pix[r+2]<-.04)continue;
      const front=(pix[q]-pix[p])*(pix[r+1]-pix[p+1])-(pix[r]-pix[p])*(pix[q+1]-pix[p+1]);
      if(Math.abs(front)<.025)continue;
      for(const [a,b] of [[p,q],[q,r],[r,p]]){
        const id=Math.min(a,b)*points.length+Math.max(a,b);
        if(edges.has(id))edges.set(id,edges.get(id)*front<0?0:NaN);
        else edges.set(id,front);
      }
    }
    for(const [id,value] of edges){
      if(Number.isNaN(value))continue;
      const a=Math.floor(id/points.length),b=id%points.length;
      const x=pix[a],y=pix[a+1],X=pix[b],Y=pix[b+1];
      if(Math.abs(X-x)+Math.abs(Y-y)>2)line(x,y,X,Y);
    }
    path('#183f51d6',2.08);
  }
  for(const row of [1,2]){
    stations.forEach((s,i)=>{
      const p=station(s);
      const x=p[0]+(row===2&&!i?model.sectionLines.bowRake*k*model.scaling.x:0);
      if(i)g.lineTo(x,p[row]);else g.moveTo(x,p[row]);
    });
  }
  path('#133946',4);
  const bottom=Math.max(...stations.map(p=>station(p)[2]))+83;
  for(let i=0;i<=10;i++){
    const x=160+i*268;
    line(x,bottom-10,x,bottom+10);
  }
  line(160,bottom,2840,bottom);
  path('#9c402c',2.7);
  g.font='bold 34px monospace';g.textAlign='center';g.fillStyle='#9c402c';
  g.fillText(length+' м',1500,bottom+43);
  plates.set(model,canvas);
  return canvas;
}

export function blueprint(container,model,length,source){
  container.replaceChildren();
  const linework=drawingFor(model,length);
  const historic=document.createElement('img');
  historic.alt='';
  const tribal=source==='destroyer';
  if(source)historic.src='assets/encyclopedia/'+(tribal?'tribal-profile.webp':'nelson-profile.svg');
  container.append(linework,historic);
  return (unit,baseline,reference)=>{
    linework.hidden=reference;historic.hidden=!reference;
    if(!reference){
      linework.style.width=length*unit*3000/2680+'px';
      linework.style.top=baseline+'px';
    }else{
      const width=length*unit/(tribal?.92:.785);
      historic.style.width=width+'px';
      historic.style.left='50%';
      historic.style.top=baseline+unit*(-model.position.y-(tribal?.238:.305)*width/unit)+'px';
      historic.style.transform='translateX(-50%)'+(tribal?' scaleX(-1)':'');
    }
  };
}
