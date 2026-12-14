// Reprint the atlas from the same GLBs as the hangar. Start the project server first.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try {
    const p=await browser.newPage({viewport:{width:1500,height:860}});
    await p.route('**/hangar-print.html',r=>r.fulfill({contentType:'text/html',body:
      '<canvas width="1500" height="860"></canvas><script src="vendor/babylon.js"></script><script src="vendor/babylonjs.loaders.min.js"></script>'}));
    await p.goto(new URL('hangar-print.html',process.env.URL||'http://127.0.0.1:5188/').href);
    const plates=await p.evaluate(async()=>{
      const {hangarAirframes}=await import('./src/content/hangarAirframes.js');
      const B=BABYLON,V=B.Vector3,canvas=document.querySelector('canvas'),out={};
      const engine=new B.Engine(canvas,true,{alpha:true,preserveDrawingBuffer:true});
      const scene=new B.Scene(engine);
      scene.useRightHandedSystem=true;
      scene.clearColor=new B.Color4(0,0,0,0);
      const camera=new B.ArcRotateCamera('Print',1.2,1.15,40,V.Zero(),scene);
      camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
      const diffuse=new B.HemisphericLight('Day',new V(.11,1,.43),scene);
      diffuse.intensity=1.21;diffuse.groundColor.set(.65,.59,.56);
      const light=new B.DirectionalLight('Window',new V(.35,-.67,-.64),scene);
      light.intensity=1.57;light.diffuse.set(1,.93,.84);
      const page=document.createElement('canvas'),g=page.getContext('2d');
      function paper(h){
        page.width=1500;page.height=h;
        g.fillStyle='#faefd1';g.fillRect(0,0,1500,h);
        g.fillStyle='#a3814724';
        for(let x=0;x<1500;x+=50)g.fillRect(x,0,1,h);
        for(let y=0;y<h;y+=50)g.fillRect(0,y,1500,1);
      }
      function paint(a,b,x,y,w,h){
        camera.alpha=a;camera.beta=b;
        camera.orthoLeft=-13;camera.orthoRight=13;camera.orthoTop=13*860/1500;camera.orthoBottom=-camera.orthoTop;
        scene.render();
        const tmp=document.createElement('canvas');
        tmp.width=1500;tmp.height=860;
        const c=tmp.getContext('2d');c.drawImage(canvas,0,0);
        const data=c.getImageData(0,0,1500,860).data;
        let l=1500,r=0,t=860,bot=0;
        for(let j=0;j<860;j++)for(let i=0;i<1500;i++)if(data[(j*1500+i)*4+3]>16){
          l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);bot=Math.max(bot,j);
        }
        if(l<1||r>=1499||t<1||bot>=859||r<=l)throw Error('Plate clipping '+[l,r,t,bot]);
        const ratio=Math.min(w/(r-l),h/(bot-t));
        g.save();g.translate(x,y);g.scale(ratio,ratio);
        g.drawImage(tmp,-(l+r)/2,-(t+bot)/2);g.restore();
      }
      for(const [id,spec] of Object.entries(hangarAirframes)){
        const asset=await B.SceneLoader.ImportMeshAsync('','assets/aircraft/',spec.file,scene);
        const model=asset.meshes[0];
        model.rotationQuaternion=B.Quaternion.RotationAxis(B.Axis.Y,Math.PI/2);
        camera.target.set(0,1.6,0);
        scene.render();await scene.whenReadyAsync();
        await Promise.all(asset.meshes.filter(m=>m.material).map(m=>m.material.forceCompilationAsync(m)));
        paper(860);
        g.fillStyle='#f3cd82';g.beginPath();g.arc(1040,375,328,0,2*Math.PI);g.fill();
        paint(id==='diver'?.81:2.28,1.048,750,430,1380,746);
        out[id]=page.toDataURL('image/webp',.94);
        paper(950);
        paint(Math.PI/2,Math.PI/2,750,212,1370,360);
        paint(Math.PI/2,.00001,750,671,1370,494);
        out[id+'-views']=page.toDataURL('image/webp',.94);
        model.dispose(false,true);
      }
      engine.dispose();return out;
    });
    for(const [name,url] of Object.entries(plates)){
      fs.writeFileSync(path.resolve(__dirname,'../../assets/encyclopedia/plates/'+name+'.webp'),Buffer.from(url.split(',')[1],'base64'));
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
