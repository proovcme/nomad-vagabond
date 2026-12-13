#!/usr/bin/env node
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

const views = [
  {shot:'arch_runway', limit:.015},
  {shot:'arch_channel', shore:'chalk', limit:.01},
  {shot:'arch_airport', limit:.01},
  {shot:'arch_industrial', limit:.01},
];

async function checkSurfaceViews(base) {
  const args = process.platform === 'darwin' ? ['--use-gl=angle','--use-angle=metal'] : [];
  const browser = await chromium.launch({args,executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:960,height:600}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const {shot,shore,limit} of views) {
      const url = new URL(base);
      for (const [key,value] of Object.entries({shot,hud:'0',quality:'medium'})) url.searchParams.set(key,value);
      if (shore) url.searchParams.set('shore',shore);
      await page.goto(url.href,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(shot => {
        const scene = globalThis.BABYLON?.EngineStore?.LastCreatedScene;
        const sky = scene?.getMaterialByName('archSkyShader');
        const industrial = scene?.getTransformNodeByName('industrialIslandGroup');
        const lighthouseReady = shot!=='arch_industrial' || industrial?.getChildMeshes().some(mesh => mesh.name==='lhBeam_1');
        return sky?.getActiveTextures().some(tex => tex.isReady() && tex.name.includes('airmail-cloud'))
          && scene.getMeshByName('vagCarrierRunway')?.metadata?.bakedIrradiance
          && scene.getMeshByName('passengerRunway0')?.isReady(true) && lighthouseReady;
      }, shot, {timeout:60_000});

      const result = await page.evaluate(async shot => {
        const scene = BABYLON.EngineStore.LastCreatedScene;
        const engine = scene.getEngine();
        const camera = scene.activeCamera;
        engine.stopRenderLoop();
        scene.particlesEnabled = false;
        scene.animationsEnabled = false;
        scene.autoClear = true;
        const {width,height} = engine.getRenderingCanvas();
        async function frame(near) {
          camera.minZ = near;
          scene.render();
          await new Promise(requestAnimationFrame);
          scene.render();
          return engine.readPixels(0,0,width,height);
        }
        function difference(a,b,region = [0,0,1,1]) {
          const [left,bottom,right,top] = region;
          let total = 0, changed = 0, drawn = 0;
          for (let y = Math.floor(bottom*height); y < top*height; y++) {
            for (let x = Math.floor(left*width); x < right*width; x++) {
              const offset = (y*width+x)*4;
              let delta = 0;
              for (let channel=0; channel<3; channel++) {
                delta = Math.max(delta,Math.abs(a[offset+channel]-b[offset+channel]));
              }
              total++;
              if (delta>16) changed++;
              if (a[offset]||a[offset+1]||a[offset+2]) drawn++;
            }
          }
          if (drawn < total/2) throw Error('Frame buffer did not contain the scene');
          return changed/total;
        }
        let steady, result;
        for (let attempt=0; attempt<6; attempt++) {
          const first = await frame(1);
          // Near-plane depth changes leave the projected X/Y image intact.
          const alternate = await frame(.25);
          steady = await frame(1);
          result = {repeat:difference(first,steady),depth:difference(steady,alternate)};
          // A newly streamed texture or mesh can change all three renders.
          // Repeat the measurement once the original camera agrees with itself.
          if (result.repeat<.003) break;
        }
        if (shot==='arch_runway') {
          const shadows = scene.getLightByName('archSunLight').getShadowGenerator();
          shadows.normalBias = .18;
          shadows.bias = .0012;
          const lifted = await frame(1);
          // Sample the central deck, where shadow acne previously drew long bands.
          result.deckShadow = difference(steady,lifted,[.4,.15,.84,.51]);
        }
        if (shot==='arch_industrial') {
          const meshes = scene.getTransformNodeByName('industrialIslandGroup').getChildMeshes();
          result.daylightBeams = meshes.filter(mesh => mesh.name.startsWith('lhBeam_') && mesh.isEnabled()).length;
        }
        return result;
      }, shot);
      console.log(shot,JSON.stringify(result));
      assert(result.repeat<.003,`${shot}: frame changed at a fixed pose`);
      assert(result.depth<limit,`${shot}: changing only the near plane changed too much of the image`);
      if (shot==='arch_runway') assert(result.deckShadow<.025,'Flight deck shows unstable self-shadowing');
      if (shot==='arch_industrial') assert.equal(result.daylightBeams,0,'Industrial lighthouse beams are visible in daylight');
    }
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
}

checkSurfaceViews(process.argv[2] || 'http://127.0.0.1:5188/').catch(error => {
  console.error(error);
  process.exitCode = 1;
});
