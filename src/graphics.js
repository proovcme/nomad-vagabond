// Graphics quality profiles, procedural twilight IBL environment, adaptive exposure & post-processing

export const QUALITY_PRESETS = {
  low: {
    label: 'Низкое',
    shadowSize: 512,
    shadowPCF: false,
    ssao: false,
    bloom: false,
    msaa: 1,
    scaleFactor: 1.25,
    envIntensity: 0.65,
  },
  medium: {
    label: 'Среднее',
    shadowSize: 1024,
    shadowPCF: false,
    ssao: false,
    bloom: false,
    msaa: 1,
    scaleFactor: 1.0,
    envIntensity: 0.78,
  },
  high: {
    label: 'Высокое',
    shadowSize: 1024,
    shadowPCF: true,
    ssao: false,
    bloom: false,
    msaa: 1,
    scaleFactor: 1.0,
    envIntensity: 0.88,
  },
  ultra: {
    label: 'Ультра',
    shadowSize: 2048,
    shadowPCF: true,
    ssao: true,
    bloom: true,
    msaa: 4,
    scaleFactor: 1.0,
    envIntensity: 0.95,
  },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function createPosterFinish(scene, camera, finish) {
  // Display-referred pass after tone mapping and antialiasing. HUD is drawn in HTML.
  BABYLON.Effect.ShadersStore.nomadPosterFragmentShader = `
    precision highp float;
    varying vec2 vUV;
    uniform sampler2D textureSampler;
    uniform float strength;
    uniform float nightWatch;
    uniform float grainAmount;
    uniform float grainPitch;
    uniform float printShapes;
    uniform vec2 printTexel;

    const vec3 luma = vec3(.229, .674, .097);

    vec3 samePigment(vec3 sampleInk, vec3 centre) {
      float likeness = 1.0 - smoothstep(.032, .135, length(sampleInk - centre));
      return mix(centre, sampleInk, likeness);
    }

    float inkStep(float value, float edge, float softness) {
      return smoothstep(edge - softness, edge + softness, value);
    }

    float inkGrain(vec2 p) {
      vec3 hash = fract(vec3(p.xyx) * .1031);
      hash += dot(hash, hash.yzx + 33.33);
      return fract((hash.x + hash.y) * hash.z);
    }

    float paperTooth(vec2 p) {
      vec2 cell = floor(p);
      vec2 blend = smoothstep(vec2(0.0), vec2(1.0), fract(p));
      return mix(
        mix(inkGrain(cell), inkGrain(cell + vec2(1.0, 0.0)), blend.x),
        mix(inkGrain(cell + vec2(0.0, 1.0)), inkGrain(cell + 1.0), blend.x),
        blend.y
      );
    }

    void main() {
      vec4 source = texture2D(textureSampler, vUV);
      vec3 rgb = clamp(source.rgb, 0.0, 1.0);
      float keyLine = 0.0;
      float catchLight = 0.0;
      float fineLine = 0.0;
      if (printShapes > 1.0) {
        // Use the same four taps to simplify paint and draw the dark side of
        // a boundary. A sliver of bare paper catches on its upper, lit side.
        vec2 dx = printTexel * vec2(1.38, .32);
        vec2 dy = printTexel * vec2(-.32, 1.38);
        vec3 left = texture2D(textureSampler, vUV - dx).rgb;
        vec3 right = texture2D(textureSampler, vUV + dx).rgb;
        vec3 above = texture2D(textureSampler, vUV + dy).rgb;
        vec3 below = texture2D(textureSampler, vUV - dy).rgb;
        vec3 nearby = samePigment(left,rgb) + samePigment(right,rgb)
                    + samePigment(above,rgb) + samePigment(below,rgb);
        float local = dot(rgb, luma);
        float across = max(dot(left+above,luma),dot(right+below,luma))*.5;
        keyLine = smoothstep(.055,.25,across-local);
        catchLight = smoothstep(.14,.46,local-dot(above,luma))
                   * (1.-smoothstep(.06,.32,abs(local-dot(below,luma))));
        // Keep fine window bars and hull lettering between the broad print shapes.
        fineLine = clamp(local-dot(nearby*.25,luma),-.08,.08);
        rgb = mix(rgb, nearby * .25, .22);
      }
      float value = dot(rgb, luma);
      float chroma = max(max(rgb.r, rgb.g), rgb.b) - min(min(rgb.r, rgb.g), rgb.b);
      float blue = smoothstep(.05, .27, rgb.b-rgb.r) * smoothstep(.03,.18,rgb.g-rgb.r);
      float foliage = smoothstep(.025,.20,rgb.g-max(rgb.r*.87,rgb.b));
      float vermilion = smoothstep(.14,.41,rgb.r-max(rgb.g,rgb.b)) * smoothstep(.12,.33,value);
      float sunlight = smoothstep(.30,.70,value) * (1.0-smoothstep(.79,1.0,value));
      float highlightShoulder = smoothstep(.61,1.0,value);
      float paper = smoothstep(.46,.88,value) * (1.0-smoothstep(.18,.37,chroma));
      float shade = smoothstep(.02,.15,value) * (1.0-smoothstep(.24,.54,value));
      float halfTone = smoothstep(.08,.23,value) * (1.0-smoothstep(.40,.68,value));

      // Work on value and ink separately so sunlit enamel stays red and
      // limestone keeps its half-tones as the highlights approach white.
      float printValue = value + .74*(smoothstep(.018,.96,value)-value) + .066*sunlight;
      printValue -= .081*highlightShoulder + .031*halfTone;
      printValue += .026*vermilion - .076*blue*smoothstep(.27,.68,value);
      printValue = clamp(printValue,0.0,1.0);
      vec3 ink = rgb - vec3(value);
      ink += vec3(-.024,.004,.029)*shade*(1.0-vermilion);
      ink += vec3(.024,.004,-.032)*paper;
      ink += vec3(.053,-.012,-.025)*vermilion;
      float pigmentTone = smoothstep(.12,.32,value)*(1.0-smoothstep(.65,.91,value));
      float coverage = 1.04 + .32*smoothstep(.075,.32,chroma)*smoothstep(.08,.33,value);
      coverage += pigmentTone * (.34*smoothstep(.033,.19,chroma) + .16*foliage);
      if (printShapes > 0.0) {
        // Put long runs of similar colour on the same ink plate. Wider
        // transitions at a silhouette retain motion stability and detail.
        float feather = .044 + min(.044, fwidth(value) * .65);
        float plate = .075 + .137*inkStep(value, .12, feather)
                           + .177*inkStep(value, .29, feather)
                           + .175*inkStep(value, .48, feather)
                           + .177*inkStep(value, .67, feather)
                           + .151*inkStep(value, .84, feather);
        float daylight = smoothstep(.075,.24,value);
        printValue = mix(printValue, plate, .65 * daylight);
        float paperTint = smoothstep(.51,.89,value) * (1.-smoothstep(.12,.31,chroma));
        ink += vec3(.064,.002,-.071)*paperTint;
        float redEnamel = smoothstep(.22,.62,rgb.r - max(rgb.g,rgb.b));
        printValue -= .018*redEnamel*daylight;
        ink = mix(ink, rgb - vec3(value), redEnamel*.64);
        coverage *= mix(.74, .88, smoothstep(.19,.62,chroma));
      }
      float inkLight = max(.001,max(max(ink.r,ink.g),ink.b));
      float inkDark = max(.001,-min(min(ink.r,ink.g),ink.b));
      coverage = min(coverage,min((1.0-printValue)/inkLight,printValue/inkDark));
      vec3 poster = vec3(printValue) + ink*coverage;
      if (printShapes > 0.0) {
        // Mix a limited set of press colours. Hue masks leave navigation
        // lights, markings and small differences within a plate intact.
        vec3 navy = vec3(.064,.102,.159);
        vec3 ivory = vec3(1.,.895,.704);
        float scarlet = smoothstep(.045,.29,rgb.r-rgb.g)
                      * (1.-smoothstep(.28,.65,(rgb.g-rgb.b)/max(.12,rgb.r-rgb.b)));
        vec3 oxide = mix(vec3(.20,.055,.064),vec3(.69,.135,.083),smoothstep(.025,.31,value));
        oxide = mix(oxide,vec3(.96,.248,.096),smoothstep(.29,.55,value));
        oxide = mix(oxide,ivory,smoothstep(.57,.91,value));
        poster = mix(poster,oxide,scarlet*.77);
        vec3 olive = mix(vec3(.09,.19,.19),vec3(.65,.67,.29),printValue);
        poster = mix(poster,olive,foliage*.53);
        poster = mix(poster,navy,(1.-smoothstep(.0,.24,value))*(.74-.55*scarlet));
        poster = mix(poster,ivory,paper*.42);
        poster = mix(poster,navy,keyLine*.29);
        poster = mix(poster,ivory,catchLight*.46);
        // Flat enamel plates: hold the deep values above black, use cool
        // fill in shadows and a warm paper white across the whole scene.
        float v = dot(poster,luma);
        float sky = smoothstep(.015,.23,poster.b-poster.r);
        vec3 darkInk=vec3(.068,.176,.222);
        vec3 paperInk=vec3(.995,.919,.758);
        vec3 tint=mix(darkInk,paperInk,v);
        vec3 enamel=mix(tint,poster,.75);
        enamel+=vec3(-.045,.056,.014)*sky;
        enamel=mix(enamel,darkInk,1.-smoothstep(.0,.21,v));
        float low=1.-smoothstep(.08,.27,v);
        poster=mix(enamel,vec3(.085,.20,.26),.23*low);
      }

      vec3 finish = mix(rgb, poster, strength) + fineLine*.34*strength;
      if (grainAmount > 0.0) {
        // Irregular paper pores and finer pigment specks, held in display space.
        vec2 paperPoint = gl_FragCoord.xy / grainPitch;
        vec2 pigmentCell = floor(paperPoint);
        float pigment = inkGrain(pigmentCell) - inkGrain(pigmentCell + vec2(93.0, 21.0));
        float tooth = paperTooth(paperPoint / vec2(3.3, 2.7)) - .5;
        float safeRange = smoothstep(.025, .21, value) * (1.0 - .67*smoothstep(.77, 1.0, value));
        float textureInk = (pigment*.50 + tooth*.76) * grainAmount * safeRange;
        finish += textureInk * vec3(1.03, .98, .89);
      }
      // Ink and previously baked daylight must cool down along with
      // the sky. Preserve the bright amber cores of emissive lamps.
      float lamp = smoothstep(.75,1.,rgb.r)*smoothstep(.10,.48,rgb.r-rgb.b);
      finish *= mix(vec3(1.),vec3(.55,.69,.89),nightWatch*(1.-lamp));
      gl_FragColor = vec4(clamp(finish, 0.0, 1.0), source.a);
    }
  `;
  const pass = new BABYLON.PostProcess(
    'nomadPosterFinish', 'nomadPoster', ['strength', 'nightWatch', 'grainAmount', 'grainPitch', 'printShapes', 'printTexel'], null,
    1, camera, BABYLON.Texture.BILINEAR_SAMPLINGMODE, scene.getEngine()
  );
  pass.onApply = (effect) => {
    effect.setFloat('strength', finish.posterStrength);
    effect.setFloat('nightWatch',finish.nightWatch||0);
    effect.setFloat('grainAmount', finish.quality === 'low' || !finish.posterPaper ? 0 : .051);
    effect.setFloat('grainPitch', finish.quality === 'ultra' ? 1.45 : 1);
    effect.setFloat('printShapes', finish.printShapes ? (finish.quality === 'low' ? 1 : 2) : 0);
    const size = pass.texelSize;
    effect.setFloat2('printTexel', size.x, size.y);
  };
  return pass;
}

/**
 * Generates a 6-face procedural twilight/industrial-space RawCubeTexture for PBR IBL.
 * Zero external requests; works reliably in WebGL2 (Chrome & Safari).
 */
export function createTwilightEnvironmentTexture(scene, size = 32) {
  const faceDirs = [
    (u, v) => [1, -v, -u],  // +X
    (u, v) => [-1, -v, u],  // -X
    (u, v) => [u, 1, v],    // +Y
    (u, v) => [u, -1, -v],  // -Y
    (u, v) => [u, -v, 1],   // +Z
    (u, v) => [-u, -v, -1], // -Z
  ];

  // Key sun direction inside the environment probe for crisp metallic/glass highlights
  const sx = -0.62;
  const sy = 0.52;
  const sz = -0.58;

  const faces = faceDirs.map((dirFn) => {
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      const v = ((y + 0.5) / size) * 2 - 1;
      for (let x = 0; x < size; x++) {
        const u = ((x + 0.5) / size) * 2 - 1;
        let [dx, dy, dz] = dirFn(u, v);
        const len = Math.hypot(dx, dy, dz) || 1;
        dx /= len;
        dy /= len;
        dz /= len;

        // Vertical twilight sky -> slate-teal horizon -> dark ground bounce
        const upT = Math.max(0, dy);
        const downT = Math.max(0, -dy);
        const horiz = Math.pow(1 - Math.abs(dy), 2.2);

        let r = lerp(52, 74, upT) + horiz * 34 - downT * 12;
        let g = lerp(76, 114, upT) + horiz * 40 - downT * 22;
        let b = lerp(102, 156, upT) + horiz * 42 - downT * 26;

        // Warm amber sun lobe & crisp specular highlight
        const sunDot = Math.max(0, dx * sx + dy * sy + dz * sz);
        const sunGlow = Math.pow(sunDot, 5) * 95 + Math.pow(sunDot, 36) * 140;
        r += sunGlow * 1.15;
        g += sunGlow * 0.85;
        b += sunGlow * 0.52;

        // Subtle cool teal rim opposite sun
        const rimDot = Math.max(0, -dx * sx - dz * sz);
        const rim = Math.pow(rimDot, 3) * horiz * 26;
        g += rim * 0.8;
        b += rim * 1.1;

        const idx = (y * size + x) * 4;
        data[idx] = Math.max(0, Math.min(255, Math.round(r)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
        data[idx + 3] = 255;
      }
    }
    return data;
  });

  const cubeTex = new BABYLON.RawCubeTexture(
    scene,
    faces,
    size,
    BABYLON.Engine.TEXTUREFORMAT_RGBA,
    BABYLON.Engine.TEXTURETYPE_UNSIGNED_BYTE,
    true,
    false,
    BABYLON.Texture.TRILINEAR_SAMPLINGMODE
  );
  cubeTex.gammaSpace = true;
  return cubeTex;
}

/**
 * Creates a soft radial contact-shadow decal texture for grounding props, aircraft, and buildings.
 */
export function createContactShadowTexture(scene) {
  const size = 128;
  const tex = new BABYLON.DynamicTexture('contactShadowTex', { width: size, height: size }, scene, true);
  const ctx = tex.getContext();
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2 - 2);
  grad.addColorStop(0, 'rgba(6, 10, 14, 0.62)');
  grad.addColorStop(0.55, 'rgba(8, 12, 16, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  tex.update();
  return tex;
}

export class GraphicsManager {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.quality = 'high';
    this.pipeline = null;
    this.ssao = null;
    this.posterFinish = null;
    this.posterEnabled = true;
    this.posterPaper = true;
    this.printShapes = Boolean(scene.metadata?.printShapes);
    this.posterStrength = .86;
    this.targetExposure = 1.22;
    this.currentExposure = 1.22;

    const engine = scene.getEngine();
    this.isHeadlessOrNull = !engine || engine instanceof BABYLON.NullEngine;
    if (scene.metadata?.skyLighting) {
      scene.customLODSelector = (mesh, activeCamera) => {
        // Keep the skyline and large surfaces. Turn off small geometry only in
        // the render passes, so landing, hit detection and navigation stay intact.
        if (!mesh.hasLODLevels && !mesh.sourceMesh?.hasLODLevels && !mesh.alwaysSelectAsActiveMesh &&
            !mesh.infiniteDistance && !mesh.metadata?.convoyTarget && activeCamera.mode === BABYLON.Camera.PERSPECTIVE_CAMERA) {
          const sphere = mesh.getBoundingInfo().boundingSphere;
          const radius = sphere.radiusWorld;
          if (radius > 0 && radius < 4) {
            const detailRange = this.quality === 'ultra' ? 155 : this.quality === 'high' ? 130 : 112;
            const distance = Math.max(85, radius * detailRange / Math.max(1, activeCamera.fov / .95));
            if (BABYLON.Vector3.DistanceSquared(sphere.centerWorld,activeCamera.globalPosition) > distance * distance &&
                !/tracer|flare|explosion|salvo|torpedo|missile|rocket|beacon/i.test(mesh.name)) return null;
          }
        }
        return mesh.getLOD(activeCamera);
      };
    }

    // Install procedural IBL environment immediately so all PBR materials reflect twilight sky & sun
    if (!this.isHeadlessOrNull) {
      if (scene.metadata?.skyLighting) {
        // A pending cube texture blocks every PBR hull. Use direct scene lighting until it is ready.
        const reflections = BABYLON.CubeTexture.CreateFromPrefilteredData('./assets/environments/environmentSpecular.env', scene);
        const install = () => { if (!scene.isDisposed) scene.environmentTexture = reflections; };
        if (reflections.isReady()) install();
        else reflections.onLoadObservable.addOnce(install);
      } else {
        scene.environmentTexture = createTwilightEnvironmentTexture(scene, 32);
      }
      scene.environmentIntensity = QUALITY_PRESETS[this.quality].envIntensity;
    }

    // Configure ACES / PBR-Neutral tone mapping + Juicy Stylized Porco-Rosso / TaleSpin Color Grading
    const ipc = scene.imageProcessingConfiguration;
    if (ipc) {
      ipc.toneMappingEnabled = true;
      ipc.toneMappingType = scene.metadata?.skyLighting ? BABYLON.ImageProcessingConfiguration.TONEMAPPING_KHR_PBR_NEUTRAL : BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
      ipc.exposure = this.currentExposure;
      ipc.contrast = 1.18;
      ipc.colorCurvesEnabled = true;
      const curves = new BABYLON.ColorCurves();
      curves.shadowsHue = 216;
      curves.shadowsSaturation = 26;
      curves.shadowsDensity = 6;
      curves.midtonesHue = 32;
      curves.midtonesSaturation = 34;
      curves.midtonesDensity = 0;
      curves.highlightsHue = 38;
      curves.highlightsSaturation = 28;
      curves.highlightsExposure = 8;
      ipc.colorCurves = curves;

      ipc.vignetteEnabled = !scene.metadata?.skyLighting;
      ipc.vignetteWeight = 0.25;
      ipc.vignetteStretch = 0.5;
      ipc.vignetteColor = new BABYLON.Color4(0.08, 0.05, 0.04, 1.0);
      ipc.vignetteBlendMode = BABYLON.ImageProcessingConfiguration.VIGNETTEBLENDMODE_MULTIPLY;
    }
  }

  applyQuality(presetKey = 'high', shadowGenerator = null) {
    const key = QUALITY_PRESETS[presetKey] ? presetKey : 'high';
    this.quality = key;
    this.scene.metadata={...this.scene.metadata,graphicsQuality:key};
    const cfg = QUALITY_PRESETS[key];
    const engine = this.scene.getEngine();

    if (this.isHeadlessOrNull || !this.camera) return;

    // Disable implicit per-mouse-move CPU raycasting across 1000+ meshes (eliminates turn stutters!)
    this.scene.skipPointerMovePicking = true;

    const dpr = Math.min(window.devicePixelRatio || 1, key === 'ultra' ? 1.75 : key === 'high' ? 1.5 : key === 'medium' ? 1.25 : 1.0);
    engine.setHardwareScalingLevel(cfg.scaleFactor / dpr);
    if (!this.scene.metadata?.skyLighting) this.scene.environmentIntensity = cfg.envIntensity;
    this.scene.getMaterialByName('archSkyShader')?.setFloat('uVolumetricClouds', key === 'low' ? 0 : 1);

    if (shadowGenerator) {
      shadowGenerator.getShadowMap()?.resize(cfg.shadowSize);
      shadowGenerator.usePercentageCloserFiltering = cfg.shadowPCF;
      if (this.scene.metadata?.skyLighting) {
        shadowGenerator.bias = .0012;
        shadowGenerator.normalBias = .10 * 1024 / cfg.shadowSize;
      }
      shadowGenerator.filteringQuality = key === 'ultra'
        ? BABYLON.ShadowGenerator.QUALITY_MEDIUM
        : BABYLON.ShadowGenerator.QUALITY_LOW;
    }

    // Selective subtle Bloom + MSAA (no blur/haze)
    if (this.posterFinish) {
      this.posterFinish.dispose(this.camera);
      this.posterFinish = null;
    }
    if (this.pipeline) {
      this.pipeline.dispose();
      this.pipeline = null;
    }
    try {
      const pipe = new BABYLON.DefaultRenderingPipeline('nomadPipe', Boolean(cfg.bloom), this.scene, [this.camera]);
      pipe.samples = cfg.msaa;
      pipe.fxaaEnabled = cfg.msaa <= 1;
      pipe.imageProcessingEnabled = Boolean(this.scene.metadata?.skyLighting); // One final linear→display transform for the entire sky scene
      pipe.bloomEnabled = cfg.bloom;
      if (cfg.bloom) {
        pipe.bloomThreshold = 0.94;
        pipe.bloomWeight = 0.16;
        pipe.bloomKernel = key === 'ultra' ? 28 : 18;
        pipe.bloomScale = key === 'ultra' ? 0.35 : 0.25;
      }
      // Disable post-process sharpen to prevent texture shimmering/moire on tiled PBR surfaces
      pipe.sharpenEnabled = false;
      pipe.grainEnabled = false;
      pipe.chromaticAberrationEnabled = false;
      this.pipeline = pipe;
    } catch (_) {
      this.pipeline = null;
    }

    // SSAO2 for architectural & rock crevice depth (Ultra only on WebGL2)
    if (this.ssao) {
      this.ssao.dispose();
      this.ssao = null;
    }
    if(!cfg.ssao && this.scene.metadata?.skyLighting)this.scene.disablePrePassRenderer();
    if (cfg.ssao && engine.webGLVersion >= 2) {
      try {
        const ssao = new BABYLON.SSAO2RenderingPipeline('nomadSSAO', this.scene, { ssaoRatio: 0.4, blurRatio: 0.5 }, [this.camera], false);
        ssao.radius = 1.5;
        ssao.totalStrength = 0.55;
        ssao.expensiveBlur = false;
        ssao.samples = 8;
        ssao.maxZ = 200;
        // SSAO's pre-pass must not apply a second gamma conversion to PBR output.
        this.scene.enablePrePassRenderer().disableGammaTransform = true;
        this.ssao = ssao;
      } catch (_) {
        this.ssao = null;
      }
    }
    this.setPosterEnabled(this.posterEnabled);
  }

  setPosterEnabled(enabled) {
    this.posterEnabled = enabled;
    if (!enabled && this.posterFinish) {
      this.posterFinish.dispose(this.camera);
      this.posterFinish = null;
    }
    if (enabled && !this.posterFinish && this.pipeline?.imageProcessingEnabled) {
      this.posterFinish = createPosterFinish(this.scene, this.camera, this);
    }
  }

  /**
   * Adapts directional light tint/intensity and camera exposure for space, day/sunset, and night.
   */
  updateAtmosphereLighting(dt, world, context = {}) {
    const { inAtmo = false, atmoDensity = 0, sunElevation = 0.5, onAsteroid = false } = context;

    // 1. Exposure adaptation: slightly brighter at night or inside space shadow so nothing goes blind
    let targetExp = 1.08;
    if (onAsteroid) {
      targetExp = 1.14;
    } else if (inAtmo) {
      const nightFactor = Math.max(0, Math.min(1, -sunElevation * 2.2 + 0.25));
      targetExp = lerp(1.04, 1.24, nightFactor);
    } else {
      targetExp = 1.10;
    }
    this.currentExposure = lerp(this.currentExposure, targetExp, Math.min(1, dt * 2.4));
    if (this.scene.imageProcessingConfiguration) {
      this.scene.imageProcessingConfiguration.exposure = this.currentExposure;
    }

    // 2. Sun elevation color shift in atmosphere (golden sunset -> twilight blue -> night moonlight)
    if (world && world.sunDirLight && world.hemiLight) {
      if (inAtmo) {
        const dayT = Math.max(0, Math.min(1, (sunElevation + 0.15) / 0.65));
        const sunsetT = Math.max(0, 1 - Math.abs(sunElevation - 0.08) / 0.28);

        // Sun light tint: warm cream in day, rich amber-coral at sunset, cool moonlight at night
        const sunR = lerp(0.38, 1.0, dayT) + sunsetT * 0.12;
        const sunG = lerp(0.52, 0.89, dayT) - sunsetT * 0.14;
        const sunB = lerp(0.76, 0.74, dayT) - sunsetT * 0.28;
        world.sunDirLight.diffuse.set(
          Math.min(1, sunR),
          Math.max(0.25, Math.min(1, sunG)),
          Math.max(0.20, Math.min(1, sunB))
        );
        world.sunDirLight.intensity = lerp(0.95, 2.95, dayT);

        // Sky hemisphere light: keeps night readable in cold twilight blue without washing out day
        world.hemiLight.intensity = lerp(0.52, 0.42, dayT) + atmoDensity * 0.08;
        world.hemiLight.diffuse.set(
          lerp(0.28, 0.48, dayT),
          lerp(0.42, 0.60, dayT),
          lerp(0.62, 0.76, dayT)
        );
      } else {
        world.sunDirLight.diffuse.set(1.0, 0.90, 0.74);
        world.sunDirLight.intensity = 2.85;
        world.hemiLight.intensity = 0.44;
        world.hemiLight.diffuse.set(0.43, 0.60, 0.75);
      }
    }
  }

  dispose() {
    if (this.posterFinish) this.posterFinish.dispose(this.camera);
    if (this.ssao) this.ssao.dispose();
    if (this.pipeline) this.pipeline.dispose();
  }
}

/**
 * Raycasts from pivotPos toward desiredCam against solid world geometry (terrain, rocks, buildings)
 * and clamps the camera above local surface height so it never clips inside slopes or structures.
 */
export function resolveCameraCollision(scene, pivotPos, desiredCam, upVec, getMinHeightAtWorldPos = null, minDist = 1.45) {
  const toCam = desiredCam.subtract(pivotPos);
  const fullDist = toCam.length();
  if (fullDist < 0.01) return desiredCam.clone();

  const dir = toCam.scale(1 / fullDist);
  const ray = new BABYLON.Ray(pivotPos, dir, fullDist);
  const hit = scene.pickWithRay(ray, (mesh) => {
    if (!mesh || !mesh.isVisible || !mesh.isEnabled() || !mesh.checkCollisions) return false;
    for (let owner = mesh; owner; owner = owner.parent) {
      if (owner.metadata?.cameraIgnore) return false;
    }
    return true;
  });

  let safeDist = fullDist;
  if (hit && hit.hit && hit.distance > 0.25 && hit.distance < fullDist) {
    safeDist = Math.max(minDist, hit.distance - 0.48);
  }
  const resolved = pivotPos.add(dir.scale(safeDist));

  if (getMinHeightAtWorldPos) {
    const minPos = getMinHeightAtWorldPos(resolved);
    if (minPos) return minPos;
  }
  return resolved;
}
