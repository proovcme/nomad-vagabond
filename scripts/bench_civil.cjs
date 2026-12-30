const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    const url=new URL('?observe=1&view=civil&quality=medium',process.env.NOMAD_URL||'http://127.0.0.1:5188/');
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const start=Date.now();
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('[data-war=civilRaid]',{timeout:100000});
    console.log('ready ms',Date.now()-start);
    await p.waitForTimeout(5000);
    async function sample(name){
      const stats=await p.evaluate(()=>new Promise(resolve=>{
        const times=[];
        let start=0,last=0;
        function frame(t){
          if(!last)start=t;
          else times.push(t-last);
          last=t;
          if(t-start<10000)return requestAnimationFrame(frame);
          times.sort((a,b)=>a-b);
          const canvas=document.querySelector('canvas');
          const q=k=>+times[Math.floor(times.length*k)].toFixed(1);
          resolve({size:[canvas.width,canvas.height],fps:+(1000*times.length/(t-start)).toFixed(1),
            medianMs:q(.5),p95Ms:q(.95),stalls:times.filter(dt=>dt>100).length});
        }
        requestAnimationFrame(frame);
      }));
      console.log(name,JSON.stringify(stats));
    }
    await sample('peace');
    await p.click('.watch [data-war=civilRaid]');
    await p.locator('[data-rate="4"]').first().evaluate(e=>e.click());
    await p.waitForFunction(()=>/Расчёт в пути|Тушение/.test(document.querySelector('.focus').innerText),null,{timeout:85000});
    await p.locator('[data-rate="1"]').first().evaluate(e=>e.click());
    await sample('fire');
    if(errors.length)throw Error(errors.join('\n'));
  }finally{await browser.close()}
})();
