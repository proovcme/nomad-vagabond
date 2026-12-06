// Keep the scene lights and shadows. Shape their existing PBR diffuse term
// before fog and tone mapping, so this works in flight and under local lamps.
class IllustrativeLighting extends BABYLON.MaterialPluginBase {
  constructor(material, amount, root) {
    super(material, 'IllustrativeLighting', 225, {
      ILLUSTRATIVE_LIGHTING:false, ILLUSTRATION_BRUSH:false, ILLUSTRATION_SHIP:false,
    }, true);
    this.sun = material.getScene().getLightByName('archSunLight');
    this.amount = amount;
    this.root = root;
    this._enable(true);
  }

  prepareDefines(defines, scene, mesh) {
    defines.ILLUSTRATIVE_LIGHTING = !this.root || mesh?.isDescendantOf(this.root);
    defines.ILLUSTRATION_BRUSH = defines.ILLUSTRATIVE_LIGHTING && scene.metadata?.paintedIllustration === true;
    defines.ILLUSTRATION_SHIP = defines.ILLUSTRATION_BRUSH && Boolean(this.root);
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
    if (type === 'vertex') return {
      CUSTOM_VERTEX_DEFINITIONS: `
        #ifdef ILLUSTRATION_BRUSH
        varying vec3 illustrationPoint;
        #endif
      `,
      CUSTOM_VERTEX_UPDATE_POSITION: `
        #ifdef ILLUSTRATION_BRUSH
        illustrationPoint = positionUpdated;
        #endif
      `,
    };
    if (type !== 'fragment') return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
        #ifdef ILLUSTRATION_BRUSH
        varying vec3 illustrationPoint;

        float brushHash(vec2 p) {
          vec3 q = fract(vec3(p.xyx)*.1031);
          q += dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }

        float brushWash(vec2 p) {
          vec2 cell = floor(p);
          vec2 t = smoothstep(vec2(0.),vec2(1.),fract(p));
          return mix(mix(brushHash(cell),brushHash(cell+vec2(1.,0.)),t.x),
                     mix(brushHash(cell+vec2(0.,1.)),brushHash(cell+1.),t.x),t.y);
        }

        // Long, irregular pigment deposits run along the airframe. Use a
        // second, broader wash to vary their width, ends and value.
        float brushPigment(vec2 p) {
          vec2 footprint = fwidth(p);
          float coverage = 1.-smoothstep(.22,.62,max(footprint.x,footprint.y));
          float wash = brushWash(p*vec2(.57,.34));
          float stroke = brushWash(p+vec2(wash*1.72,wash*.73));
          return coverage*((smoothstep(.19,.83,stroke)-.5)*.72+(wash-.5)*.36);
        }
        #endif
      `,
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
        float keyVisibility = smoothstep(.20,.82,illumination);
        #ifdef ILLUSTRATION_BRUSH
        #ifdef ILLUSTRATION_SHIP
        vec2 brushPoint = vec2(illustrationPoint.x*.65, illustrationPoint.y*1.53+illustrationPoint.z*.96);
        #else
        vec2 brushPoint = vec2(illustrationPoint.z*3.1, illustrationPoint.x*7.2+illustrationPoint.y*5.2);
        #endif
        float laidPigment = brushPigment(brushPoint);
        float paintedFacing = inkFacing + laidPigment*.10;
        float transition = min(.12,fwidth(paintedFacing));
        float middle = smoothstep(.04-transition,.15+transition,paintedFacing)*keyVisibility;
        float sunFace = smoothstep(.38-transition,.49+transition,paintedFacing)*keyVisibility;
        #else
        float middle = smoothstep(.025,.19,inkFacing) * keyVisibility;
        float sunFace = smoothstep(.35,.59,inkFacing) * keyVisibility;
        #endif
        float redPaint = smoothstep(.20,.61,(surfaceAlbedo.r-max(surfaceAlbedo.b,surfaceAlbedo.g))/max(.065,surfaceAlbedo.r));
        float bluePaint = smoothstep(.18,.55,(surfaceAlbedo.b-surfaceAlbedo.r)/max(.035,surfaceAlbedo.b));

        // Each material has a shadow, a half-tone, and a sunlit ink. Modulate
        // the original albedo so the rivet pattern, livery and weathering survive.
        vec3 shaded = mix(vec3(.39,.48,.66),vec3(.27,.43,.77),bluePaint);
        shaded = mix(shaded,vec3(.59,.24,.38),redPaint);
        vec3 turned = mix(vec3(.91,.94,1.04),vec3(.91,1.07,1.28),bluePaint);
        turned = mix(turned,vec3(1.01,.43,.36),redPaint);
        vec3 sunlit = mix(vec3(1.32,1.15,.84),vec3(1.42,1.39,1.23),bluePaint);
        sunlit = mix(sunlit,vec3(1.23,1.28,.82),redPaint);
        vec3 ramp = mix(mix(shaded,turned,middle),sunlit,sunFace);

        // Paint the diffuse component directly. A shadowed face carries no
        // artificial key light, and indoor lamps keep their own illumination.
        float exterior = smoothstep(.09,.38,illumination);
        float amount = inkStrength*mix(.43,.95,exterior);
        float keyWeight = smoothstep(.07,.78,illumination);
        float lightDetail = clamp(illumination*.21+.85,.88,1.38);
        vec3 paintedDiffuse = surfaceAlbedo*ramp*keyWeight*lightDetail*ambientOcclusionForDirectDiffuse;
        finalDiffuse = mix(finalDiffuse,paintedDiffuse,amount);
        #ifdef REFLECTION
        finalIrradiance *= mix(vec3(1.),mix(shaded*.83,vec3(1.),sunFace),inkStrength*.83);
        finalRadianceScaled *= 1.-inkStrength*.63;
        #endif
        #ifdef SPECULARTERM
        vec3 enamelGlint = mix(vec3(1.07,.91,.68),vec3(1.12,.55,.34),redPaint);
        finalSpecularScaled *= mix(vec3(1.),enamelGlint*.43,inkStrength);
        #endif

        #ifdef NORMAL
        float rim = pow(1.-clamp(abs(dot(inkNormal,viewDirectionW)),0.,1.),2.5);
        float warmEdge = (smoothstep(.10,.23,inkFacing)-smoothstep(.30,.52,inkFacing))*keyVisibility;
        float rimLight = rim*smoothstep(.10,.56,inkFacing)*keyVisibility;
        vec3 edgeInk = mix(vec3(1.47,1.27,.90),vec3(1.36,.78,.50),redPaint);
        finalDiffuse += surfaceAlbedo*edgeInk*inkStrength*(.69*rimLight+.21*warmEdge);
        #ifdef ILLUSTRATION_BRUSH
        vec3 sunStroke = mix(surfaceAlbedo,toLinearSpace(vec3(.89,.74,.50)),.32);
        finalDiffuse += sunStroke*inkStrength*rimLight*(.32+laidPigment*.16);
        #endif
        #endif

        // Opaque pigment grades the whole lit surface, including scattered light.
        // Distinguish warm vermilion from dark, slightly desaturated naval blue.
        float paintedFace = max(sunFace,middle*.55);
        vec3 blueBody = mix(vec3(.56,.62,.61),vec3(.95,.86,.69),paintedFace);
        vec3 redBody = mix(vec3(.88,.66,.78),vec3(1.10,1.48,.75),paintedFace);
        vec3 bodyInk = mix(vec3(1.),blueBody,bluePaint);
        bodyInk = mix(bodyInk,redBody,redPaint);
        vec3 pigment = mix(vec3(1.),bodyInk,inkStrength);
        #ifdef ILLUSTRATION_BRUSH
        // Let pigment remain visible on large shadow shapes as well as lit plates.
        float strokeWeight = inkStrength*smoothstep(.03,.46,illumination);
        vec3 strokeTint = mix(vec3(.48,.66,1.),vec3(1.13,.91,.58),sunFace);
        pigment *= vec3(1.) + strokeTint * laidPigment * inkStrength*.23;
        finalDiffuse += surfaceAlbedo*strokeTint*laidPigment*strokeWeight*.17;
        #ifdef SPECULARTERM
        finalSpecularScaled *= 1.-inkStrength*.51;
        #endif
        #endif
        finalDiffuse *= pigment;
        finalAmbient *= pigment;
        #ifdef REFLECTION
        finalIrradiance *= pigment;
        finalRadianceScaled *= pigment;
        #endif
        #ifdef SPECULARTERM
        finalSpecularScaled *= pigment;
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
