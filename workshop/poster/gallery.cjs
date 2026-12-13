// Render transparent printing plates using the same geometry, camera and
// lights as the two galleries. The print layout never captures their UI.
module.exports=async function gallery(browser,ids,base){
  const page=await browser.newPage({viewport:{width:1800,height:940},reducedMotion:'reduce'});
  const plates={};
  try{
    for(const [gallery,keys] of Object.entries(ids)){
      await page.goto(new URL('src/content/'+gallery+'.html#'+keys[0],base).href);
      await page.waitForSelector('#status[hidden]',{state:'attached'});
      for(const key of keys){
        console.log('Printing',key);
        const selector=gallery==='fleet'?'#ship-'+key:'[data-id="'+key+'"]';
        await page.click(selector);
        await page.waitForSelector(selector+'[aria-pressed=true]');
        plates[key]=await page.evaluate(async key=>{
          const scene=BABYLON.EngineStore.LastCreatedScene;
          // Let visible deck materials compile and paint before printing.
          // Hidden cutaway meshes do not participate in this view.
          for(let frame=0;frame<12;frame++){
            await new Promise(done=>scene.onAfterRenderObservable.addOnce(done));
          }
          const canvas=document.querySelector('#model');
          const camera=scene.activeCamera;
          if(key==='cruiser')camera.alpha=1.03;
          if(key==='coaster')camera.alpha=.84;
          // Read the frame before the browser discards its WebGL buffer.
          return new Promise((resolve,reject)=>scene.onAfterRenderObservable.addOnce(()=>{
            const copy=document.createElement('canvas');
            copy.width=canvas.width;copy.height=canvas.height;
            const c=copy.getContext('2d');c.drawImage(canvas,0,0);
            const {width:w,height:h}=copy;
            const pixels=c.getImageData(0,0,w,h).data;
            let l=w,r=0,t=h,b=0;
            for(let y=0;y<h;y++)for(let x=0;x<w;x++){
              if(pixels[(y*w+x)*4+3]<45)continue;
              l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
            }
            if(r-l<100||b-t<20||!l||!t||r===w-1||b===h-1){
              reject(new Error('Empty or clipped plate '+key+' '+[l,r,t,b,w,h]));return;
            }
            const out=document.createElement('canvas');
            out.width=r-l+3;out.height=b-t+3;
            out.getContext('2d').drawImage(copy,1-l,1-t);
            resolve(out.toDataURL('image/png'));
          }));
        },key);
      }
    }
    plates.moon=await page.evaluate(()=>document.querySelector('.moon canvas').toDataURL());
    return plates;
  }finally{await page.close()}
};
