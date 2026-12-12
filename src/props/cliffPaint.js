export function paintedCliffTexture(scene) {
  const path = './assets/textures/nomad/painted-cliff.webp';
  const existing = scene.getTextureByName(path);
  if(existing)return existing;
  const B = BABYLON;
  const texture = new B.Texture(path,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE);
  texture.uScale = .58;
  texture.vScale = .75;
  texture.anisotropicFilteringLevel = 8;
  return texture;
}

let CliffLight;

export function applyCliffLight(material,scene) {
  if(!scene.metadata?.paintedIllustration || scene.getEngine() instanceof BABYLON.NullEngine
    || material.pluginManager?.getPlugin('CliffLight'))return;

  // Island geometry is also imported by the offline validator before Babylon loads.
  CliffLight ??= class CliffLight extends BABYLON.MaterialPluginBase {
    constructor(material) {
      super(material,'CliffLight',222,{CLIFF_LIGHT:false},true);
      this.sun = material.getScene().getLightByName('archSunLight');
      this._enable(true);
    }
    prepareDefines(defines) { defines.CLIFF_LIGHT = true; }
    getUniforms() {
      return {
        ubo:[{name:'cliffSun',size:4,type:'vec4'}],
        fragment:'uniform vec4 cliffSun;',
      };
    }
    bindForSubMesh(buffer) {
      const sun = this.sun;
      const ray = sun?.direction;
      const day = Math.max(0,Math.min(1,((sun?.intensity ?? 0)-.58)/2.05));
      buffer.updateFloat4('cliffSun',-(ray?.x ?? 0),-(ray?.y ?? 1),-(ray?.z ?? 0),day);
    }
    getCustomCode(type) {
      if(type!=='fragment')return null;
      return {CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION:`
        #if defined(CLIFF_LIGHT) && defined(NORMAL) && !defined(UNLIT)
        // Work from the geometric face, so dry paint and small veins cannot
        // scatter the light into a mottled pattern.
        vec3 cliffNormal = normalize(vNormalW);
        float facing = dot(cliffNormal,cliffSun.xyz);
        float width = clamp(fwidth(facing),.025,.16);
        float turning = smoothstep(-.03-width,.16+width,facing);
        float exposed = smoothstep(.40-width,.59+width,facing);
        vec3 shadowInk = vec3(.61,.74,.91);
        vec3 halfInk = vec3(.91,.91,.93);
        vec3 sunlightInk = vec3(1.02,.97,.86);
        vec3 faceInk = mix(mix(shadowInk,halfInk,turning),sunlightInk,exposed);
        // Long, intermittent seams in the sediment. Let subpixel seams
        // dissolve into the larger shadow wash on distant silhouettes.
        vec3 p = vPositionW * vec3(.064,.12,.064);
        float layer = p.y+.18*p.x-.21*p.z+.23*sin(p.x*1.6+p.z)+.061*sin(p.x*4.3-p.z*3.1);
        float blur = fwidth(layer);
        float coverage = (1.-smoothstep(.10,.48,blur))*(1.-abs(cliffNormal.y));
        float vein = 1.-smoothstep(.009,.051+blur,abs(fract(layer)-.5));
        float bed = sin(floor(layer)*4.91+p.z*.46+p.x*.86);
        faceInk *= 1.+coverage*(bed*.09-vein*(.16+bed*.16));
        finalDiffuse *= mix(vec3(1.),faceInk,cliffSun.w);
        finalAmbient *= mix(vec3(1.),faceInk,cliffSun.w*.86);
        #ifdef REFLECTION
        finalIrradiance *= mix(vec3(1.),faceInk,cliffSun.w*.89);
        finalRadianceScaled *= 1.-cliffSun.w*.55;
        #endif
        #ifdef SPECULARTERM
        finalSpecularScaled *= 1.-cliffSun.w*.65;
        #endif
        #endif
      `};
    }
  };
  new CliffLight(material);
}
