// Fixed simulation step, no production hooks. Use a disposable local tab.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const preview=process.argv.includes('--preview');
const out=path.resolve('artifacts','wardenclyffe',preview?'proof':'frames');
fs.mkdirSync(out,{recursive:true});
const shots=[
  // First frame, camera, start/end orbit, elevation and distance factor
  [0,'tesla',-.33,.04,1.08,.17,.12,.87],
  [100,'bennie',-.27,.02,.95,.43,.09,.83],
  [200,'bennieCut',-.16,.01,.94,.13,.04,.89],
  [250,'teslaTurbine',-.43,.02,1.02,.16,-.06,.76],
  [350,'tilt',-.16,-.02,.92,.16,.08,.82],
  [435,'tiltCut',-.25,-.06,.89,.16,.03,.91],
  [500,'teleboat',.16,.14,.93,-.42,-.01,.76],
  [600,'rouge',-.08,.1,1.04,.04,.04,.92],
  [690,'soloist',-.09,.02,1.09,.11,.07,1.05],
  [750,'teslaCoil',-.04,-.08,.82,-.43,-.127,1.68]
];
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
  const p=await browser.newPage({viewport:{width:preview?960:1920,height:preview?540:1080}});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await p.route('**/src/channelBook.js',async route=>{
    const src=fs.readFileSync('src/channelBook.js','utf8');
    const marker='  const initial=new URLSearchParams(location.search).get(\'view\');';
    if(!src.includes(marker))throw Error('Observer entry changed');
    await route.fulfill({contentType:'text/javascript',body:src.replace(marker,`
      window.take={world,life,select,speed,lab,views,pose(a,b,z){azimuth=a;elevation=b;zoom=z}};
      ${marker}`)});
  });
  await p.goto('http://127.0.0.1:5188/?observe=1&quality=ultra&view=tesla',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.take?.world.scene.getFrameId()>4,null,{timeout:160000});
  await p.waitForTimeout(1400);
  console.log(await p.evaluate(({shots,preview})=>{
    const {world,life,lab,pose,speed,select}=window.take;
    const scene=world.scene,engine=scene.getEngine(),draw=engine._activeRenderLoops[0];
    const canvas=engine.getRenderingCanvas();
    engine.stopRenderLoop();engine.getDeltaTime=()=>1000/30;
    world.air.frontOffset=3310;
    document.querySelector('#observer').classList.add('clear-frame');
    const frame=()=>{engine.beginFrame();draw();engine.endFrame()};
    speed(0);
    window.cut=async i=>{
      const [start,key]=shots[i];select(key);speed(0);
      if(start===750)lab.command('night');
      if(start===0){lab.command('steam');lab.command('plus');lab.command('plus')}
      if(start===250)lab.command('motor');
      if(start===350)for(let j=0;j<6;j++)lab.command('noseDown');
      if(start===500)lab.command('pilot');
      if(start===600)life.blanche.show=0;
      if(start===750)lab.command('contact');
      for(let j=0;j<5;j++){frame();await new Promise(r=>setTimeout(r,j?23:110))}
      speed(1);
    };
    window.expose=(i,f,save)=>{
      const [start,key,a,b,z,A,B,Z]=shots[i],t=(f-start)/((shots[i+1]?.[0]||900)-start);
      if(key==='teslaCoil'){
        const v=window.take.views.teslaCoil;
        v[1][1]=34-15*t;v[2][1]=46-15*t;
      }
      pose(a+(A-a)*t,b+(B-b)*t,z+(Z-z)*t);
      frame();
      if(save)return canvas.toDataURL('image/jpeg',.965).split(',')[1];
    };
    window.statusTake=()=>[life.now,life.tesla.charge,life.tesla.power,life.blanche.showOn,life.tesla.boat.x].join(' ');
    return [canvas.width,canvas.height,life.now];
  },{shots,preview}));
  const begin=Date.now();
  for(let i=0;i<shots.length;i++){
    await p.evaluate(i=>window.cut(i),i);
    const start=shots[i][0],end=shots[i+1]?.[0]||900;
    for(let n=start;n<end;n++){
      const save=!preview||n===start+2||n===end-1||n===Math.floor((start+end)/2);
      const data=await p.evaluate(([i,n,save])=>window.expose(i,n,save),[i,n,save]);
      if(errors.length)throw Error(errors[0]);
      if(save)fs.writeFileSync(path.join(out,String(n).padStart(4,'0')+'.jpg'),Buffer.from(data,'base64'));
    }
    console.log(end,shots[i][1],Math.round((Date.now()-begin)/1000),await p.evaluate(()=>window.statusTake()));
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
