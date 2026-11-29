// Keep the scene lights and shadows. Shape their existing PBR diffuse term
// before fog and tone mapping, so this works in flight and under local lamps.
class IllustrativeLighting extends BABYLON.MaterialPluginBase {
  constructor(material, amount, root) {
    super(material, 'IllustrativeLighting', 225, {ILLUSTRATIVE_LIGHTING:false}, true);
    this.sun = material.getScene().getLightByName('archSunLight');
    this.amount = amount;
    this.root = root;
    this._enable(true);
  }

  prepareDefines(defines, scene, mesh) {
    defines.ILLUSTRATIVE_LIGHTING = !this.root || mesh?.isDescendantOf(this.root);
  }

  getUniforms() {
    return {
      ubo:[{name:'illustrationKey',size:4,type:'vec4'}],
      fragment:'uniform vec4 illustrationKey;',
    };
  }

  bindForSubMesh(buffer) {
    const sun = this.sun;
    const direction = sun?.direction;
    const daylight = direction ? Math.min(1, Math.max(0, (sun.intensity-.55)/2.25)) : 0;
    buffer.updateFloat4('illustrationKey', -(direction?.x ?? 0), -(direction?.y ?? 1),
      -(direction?.z ?? 0), this.amount*daylight);
  }

  getCustomCode(type) {
    if (type !== 'fragment') return null;
    return {
      CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION: `
        #if defined(ILLUSTRATIVE_LIGHTING) && !defined(UNLIT)
        // The geometric normal keeps the broad ink bands steady. Normal maps
        // and wear still act on the original diffuse and specular underneath.
        #ifdef NORMAL
        vec3 inkNormal = normalize(vNormalW);
        float inkFacing = dot(inkNormal, illustrationKey.xyz);
        #else
        float inkFacing = 0.;
        #endif
        float inkStrength = illustrationKey.w;
        float illumination = dot(max(diffuseBase,vec3(0.)),vec3(.23,.67,.10)) * vLightingIntensity.x;
        float outside = smoothstep(.14,.83,illumination);
        float terminator = smoothstep(.08,.27,inkFacing) * outside;
        float fullLight = smoothstep(.38,.72,inkFacing) * outside;
        float redPaint = smoothstep(.025,.20,surfaceAlbedo.r-max(surfaceAlbedo.b,surfaceAlbedo.g));
        vec3 shadowInk = mix(vec3(.53,.73,1.12),vec3(.85,.52,.65),redPaint);
        vec3 middleInk = mix(vec3(.81,.91,1.07),vec3(1.21,.79,.70),redPaint);
        vec3 litInk = mix(vec3(1.17,1.08,.92),vec3(1.26,.98,.74),redPaint);
        vec3 ink = mix(mix(shadowInk*.69,middleInk*1.08,terminator),litInk*1.16,fullLight);

        // Ambient keeps lettering and panel seams readable on the unlit side.
        finalDiffuse *= mix(vec3(1.),ink,inkStrength);
        #ifdef REFLECTION
        finalIrradiance *= mix(vec3(1.),mix(shadowInk*.86,vec3(1.),fullLight),inkStrength*.70);
        finalRadianceScaled *= 1.-inkStrength*.41;
        #endif
        #ifdef SPECULARTERM
        finalSpecularScaled *= 1.-inkStrength*.48;
        #endif

        // A narrow pigment highlight follows the sun-facing silhouette. Its
        // color comes from the paint, so red enamel doesn't turn white.
        #ifdef NORMAL
        float rim = pow(1.-clamp(abs(dot(inkNormal,viewDirectionW)),0.,1.),3.);
        float rimLight = rim*smoothstep(.12,.65,inkFacing)*outside;
        float warmEdge = (smoothstep(.09,.21,inkFacing)-smoothstep(.25,.43,inkFacing))*outside;
        finalDiffuse += surfaceAlbedo * litInk * inkStrength * (.42*rimLight+.16*warmEdge);
        #endif
        #endif
      `,
    };
  }
}

export function applyIllustrativeLighting(material, amount, root = null) {
  if (material.getScene().getEngine() instanceof BABYLON.NullEngine) return;
  if (!material.pluginManager?.getPlugin('IllustrativeLighting')) {
    new IllustrativeLighting(material, amount, root);
  }
}
