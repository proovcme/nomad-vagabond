const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[],dir='artifacts/east-pier/';
 fs.mkdirSync(dir,{recursive:true});
 page.on('pageerror',err=>{errors.push(err.message);if(errors.length<3)console.error(err.stack)});
 const url=process.argv[2]||'http://127.0.0.1:5188/';
 try{
   await page.goto(url+'?observe=1&view=westfalen',{waitUntil:'domcontentloaded'});
   await page.locator('[data-east="outer"]').waitFor({timeout:90000});
   const hit=async(k,v)=>page.locator('[data-'+k+'="'+v+'"]:visible').first().click({timeout:10000});
   const shoot=async(id,plate=false)=>{
     await page.keyboard.press('h');
     await page.waitForSelector('#observer.clear-frame');
     await page.waitForTimeout(330);
     const path=dir+'plate-'+id+'.png';
     await page.screenshot({path});
     if(plate)execFileSync('cwebp',['-quiet','-q','84','-resize','1080','675',path,'-o','assets/encyclopedia/plates/east-'+id+'.webp']);
     await page.keyboard.press('h');console.log(id);
   };
   await hit('rate','0');
   for(const id of ['westfalen','lingotto','nieder','terminal','aerostat','denge','gas','turbine','cable','pickup']){
     await hit('view',id);
     await shoot(id,true);
     if(['denge','pickup','lingotto','aerostat'].includes(id)){
       await hit('east','first');await shoot(id+'-first');
     }
     if(id==='lingotto'){
       await hit('east','shop');await shoot('shop');
       await hit('east','cut');await shoot('works-cut');
     }
   }
   await hit('view','lingotto');await hit('rate','1');
   await page.waitForTimeout(400);await page.screenshot({path:dir+'panels.jpg'});
   assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
