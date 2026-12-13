// Capture the canvas and matrices together at the
// end of a render. Copy buffers before transferring them to the worker.
export function captureGeometry(scene,width,height){
  const B=BABYLON,cam=scene.activeCamera,vp=scene.getTransformMatrix();
  const active=scene.getActiveMeshes(),seen=new Map(),geometry=[],meshes=[];
  let skipped=0;
  for(let i=0;i<active.length;i++){
    const m=active.data[i],mat=m.material;
    if(!mat||!m.isVisible||m.visibility<.999||m.infiniteDistance||mat.disableDepthWrite||
       mat.alpha<.999||mat.needAlphaBlendingForMesh?.(m)||mat.needAlphaTesting?.()||
       m.skeleton||m.morphTargetManager||m.hasThinInstances||mat.subMaterials||mat.zOffset||mat.zOffsetUnits||
       mat.fillMode!==B.Material.TriangleFillMode){skipped++;continue}
    const source=m.sourceMesh||m;
    const geo=source.geometry;
    if(!geo)continue;
    if(!seen.has(geo)){
      const p=source.getVerticesData('position'),idx=source.getIndices();
      if(!p||!idx?.length)continue;
      seen.set(geo,geometry.length);
      geometry.push({positions:new Float32Array(p),indices:new Uint32Array(idx)});
    }
    const world=m.getWorldMatrix(),matrix=world.multiply(vp);
    const clip=mat.clipPlane||scene.clipPlane;
    const orientation=mat.sideOrientation??source.sideOrientation;
    const cull=mat.backFaceCulling?(orientation===B.Material.ClockWiseSideOrientation?1:-1)*(world.determinant()<0?-1:1):0;
    meshes.push({id:m.uniqueId,name:m.name,geometry:seen.get(geo),world:Array.from(world.m),matrix:Array.from(matrix.m),
      clip:clip?.transform(B.Matrix.Invert(world)).asArray(),cull});
  }
  const gl=scene.getEngine().getRenderingCanvas().getContext('webgl2');
  return {width,height,near:cam.minZ,far:cam.maxZ,bits:gl?.getParameter(gl.DEPTH_BITS)||24,
    camera:cam.globalPosition.asArray(),viewProjection:Array.from(vp.m),ortho:cam.mode===B.Camera.ORTHOGRAPHIC_CAMERA,
    geometry,meshes,skipped};
}

export function installInspector(getScene,open=false){
  let panel;
  function showOrHide(){
    panel??=createPanel(getScene);
    panel();
  }
  window.addEventListener('keydown',e=>{
    if(e.key==='F8'&&!e.repeat){e.preventDefault();showOrHide()}
  });
  if(open)showOrHide();
}

function createPanel(getScene){
  const host=document.createElement('div');
  host.id='depth-inspector';
  const shadow=host.attachShadow({mode:'open'});
  shadow.innerHTML=`
    <style>
    :host{position:fixed;inset:0;pointer-events:none;z-index:2147483646;color:#ffefc8;font:13px/1.35 Arial,sans-serif}
    canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:auto}
    aside{pointer-events:auto;position:absolute;right:14px;top:14px;background:#102e39f5;padding:13px;
      border:1px solid #e8ba6a;width:min(322px,85vw);max-height:85dvh;overflow:auto;box-shadow:0 6px 26px #0005}
    :host([left]) aside{right:auto;left:14px}
    header,footer{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    strong{margin-right:auto;letter-spacing:.13em}
    button{font:inherit;color:inherit;cursor:pointer;background:none;border:1px solid #ffe4aa80;padding:5px 9px}
    button:hover,button[aria-pressed=true]{color:#102e39;background:#ffe4aa}
    button:disabled{opacity:.5;cursor:default}
    #scan{background:#ffcf80;color:#142b36;font-weight:bold}
    output{display:block;margin:10px 0}
    p{margin:8px 0 0;font-size:12px;color:#c7dce0}
    nav{max-height:42dvh;overflow:auto}
    nav button{display:block;text-align:left;width:100%;overflow-wrap:anywhere;border-width:1px 0 0}
    nav button::first-letter{color:#ff4668}
    nav button.near::first-letter{color:#ffbf26}
    </style>
    <canvas hidden></canvas>
    <aside><header><strong>ГЛУБИНА · F8</strong><button id="side" title="Перенести панель">⇆</button><button id="close" title="Закрыть">×</button></header>
    <output>Выберите ракурс и сделайте снимок.</output>
    <footer><button id="scan">Снимок</button><button id="all" disabled>Все</button><button id="save" disabled>JSON ↓</button><button id="live" disabled>К игре</button></footer>
    <p>Красный — совпадение до 0,15 мм. Жёлтый — зазор до двух шагов глубины. Только непрозрачная геометрия. Снимок не ставит игру на паузу.</p>
    <nav></nav></aside>`;
  const $=s=>shadow.querySelector(s),display=$('canvas'),out=$('output'),list=$('nav');
  const ctx=display.getContext('2d',{willReadFrequently:true}),still=document.createElement('canvas');
  let worker,report,pixels,serial=0;
  function reset(){
    serial++;worker?.terminate();worker=null;report=pixels=null;
    list.replaceChildren();display.hidden=true;
    $('#all').disabled=$('#save').disabled=$('#live').disabled=true;
    $('#scan').disabled=false;
    out.textContent='Выберите ракурс и сделайте снимок.';
  }
  function toggle(){
    if(host.isConnected){reset();host.remove()}
    else {
      if(document.pointerLockElement)document.exitPointerLock?.();
      document.body.append(host);
    }
  }
  $('#side').onclick=()=>host.toggleAttribute('left');
  $('#close').onclick=toggle;
  $('#live').onclick=reset;
  $('#save').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    a.download='depth-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  function draw(selected=0){
    const {width,height,findings}=report;
    ctx.drawImage(still,0,0,width,height);
    const mask=ctx.getImageData(0,0,width,height);
    const palette=new Map(findings.filter(g=>!selected||selected===g.id).map(g=>[g.id,g.exact?[255,22,82]:[255,197,17]]));
    for(let i=0;i<pixels.length;i++){
      const c=palette.get(pixels[i]);if(!c)continue;
      for(let j=0;j<3;j++)mask.data[i*4+j]=mask.data[i*4+j]*.18+c[j]*.82;
    }
    ctx.putImageData(mask,0,0);
    for(const b of list.children)b.setAttribute('aria-pressed',String(+b.dataset.id===selected));
    if(selected){
      const [x,y,u,v]=findings.find(g=>g.id===selected).bounds;
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x-4,y-4,u-x+8,v-y+8);
    }
  }
  $('#all').onclick=()=>draw();
  $('#scan').onclick=()=>{
    reset();
    const scene=getScene();
    if(!scene?.activeCamera||scene.isDisposed){out.textContent='Откройте модель или игровую сцену.';return}
    const token=serial;
    $('#scan').disabled=true;$('#live').disabled=false;
    out.textContent='Ожидаю кадр…';
    const fail=()=>{reset();out.textContent='Не удалось проверить кадр. Повторите снимок в активной сцене.'};
    const timer=setTimeout(()=>{if(token===serial)fail()},8000);
    scene.onAfterRenderObservable.addOnce(()=>{
      clearTimeout(timer);
      if(token!==serial)return;
      try{
        const canvas=scene.getEngine().getRenderingCanvas();
        const scale=Math.min(1,1440/canvas.width,1000/canvas.height);
        const width=still.width=display.width=Math.round(canvas.width*scale);
        const height=still.height=display.height=Math.round(canvas.height*scale);
        still.getContext('2d').drawImage(canvas,0,0,width,height);
        ctx.drawImage(still,0,0);display.hidden=false;
        const {meshes,geometry,...info}=captureGeometry(scene,width,height);
        out.textContent='Проверяю объекты · '+meshes.length;
        worker=new Worker(new URL('./depthScan.js',import.meta.url),{type:'module'});
        worker.onerror=fail;
        worker.onmessage=({data})=>{
          if(token!==serial)return;
          worker.terminate();worker=null;
          const {pixels:ids,...summary}=data;pixels=ids;
          report={...info,...summary,objects:meshes.length,scene:location.pathname,shot:new URLSearchParams(location.search).get('shot')};
          const {findings}=report;
          out.textContent='Групп риска · '+findings.length+'   /   Объектов · '+meshes.length+'   /   Пропущено · '+info.skipped;
          for(const g of findings){
            const b=document.createElement('button');
            b.dataset.id=g.id;b.className=g.exact?'':'near';
            b.textContent='● '+g.meshes.join(' × ')+'   ·   '+g.pixels+' пкс   ·   '+g.minGapMm.toFixed(3)+' мм';
            b.onclick=()=>draw(g.id);list.append(b);
          }
          $('#scan').disabled=$('#save').disabled=false;$('#all').disabled=!findings.length;
          draw();
        };
        worker.postMessage({...info,geometry,meshes},geometry.flatMap(g=>[g.positions.buffer,g.indices.buffer]));
      }catch(error){console.error(error);fail()}
    });
  };
  for(const event of ['pointerdown','mousedown','mousemove','click','wheel'])host.addEventListener(event,e=>e.stopPropagation());
  return toggle;
}
