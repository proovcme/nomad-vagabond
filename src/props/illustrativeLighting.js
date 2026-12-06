// Keep the scene lights and shadows. Shape their existing PBR diffuse term
// before fog and tone mapping, so this works in flight and under local lamps.
const oilTexturePath = './assets/textures/nomad/oil-brush.webp';

class IllustrativeLighting extends BABYLON.MaterialPluginBase {
  constructor(material, amount, root) {
    super(material, 'IllustrativeLighting', 225, {
      ILLUSTRATIVE_LIGHTING:false, ILLUSTRATION_BRUSH:false, ILLUSTRATION_SHIP:false, ILLUSTRATION_STROKES:false,
      ILLUSTRATION_OIL:false,
    }, true);
    this.sun = material.getScene().getLightByName('archSunLight');
    this.amount = amount;
    this.root = root;
    const scene = material.getScene();
    if (scene.metadata?.oilPaint) {
      this.oilTexture = scene.getTextureByName(oilTexturePath);
      if (!this.oilTexture) {
        this.oilTexture = new BABYLON.Texture(oilTexturePath, scene, false, true, BABYLON.Texture.TRILINEAR_SAMPLINGMODE);
        this.oilTexture.gammaSpace = false;
        this.oilTexture.wrapU = this.oilTexture.wrapV = BABYLON.Texture.MIRROR_ADDRESSMODE;
        this.oilTexture.anisotropicFilteringLevel = 4;
      }
    }
    this._enable(true);
  }

  prepareDefines(defines, scene, mesh) {
    defines.ILLUSTRATIVE_LIGHTING = !this.root || mesh?.isDescendantOf(this.root);
    defines.ILLUSTRATION_BRUSH = defines.ILLUSTRATIVE_LIGHTING && scene.metadata?.paintedIllustration === true;
    defines.ILLUSTRATION_SHIP = defines.ILLUSTRATION_BRUSH && Boolean(this.root);
    defines.ILLUSTRATION_STROKES = defines.ILLUSTRATION_BRUSH && scene.metadata?.brushLighting === true;
    defines.ILLUSTRATION_OIL = defines.ILLUSTRATION_BRUSH && Boolean(this.oilTexture);
  }

  getSamplers(samplers) {
    if (this.oilTexture) samplers.push('illustrationOil');
  }

  getActiveTextures(textures) {
    if (this.oilTexture) textures.push(this.oilTexture);
  }

  getUniforms() {
    return {
      ubo:[{name:'illustrationKey',size:4,type:'vec4'}, {name:'illustrationOilReady',size:1,type:'float'}],
      fragment:'uniform vec4 illustrationKey;\nuniform float illustrationOilReady;',
    };
  }

  bindForSubMesh(buffer) {
    const sun = this.sun;
    const direction = sun?.direction;
    const daylight = direction ? Math.min(1, Math.max(0, (sun.intensity-.55)/2.25)) : 0;
    buffer.updateFloat4('illustrationKey', -(direction?.x ?? 0), -(direction?.y ?? 1),
      -(direction?.z ?? 0), this.amount*daylight);
    if (this.oilTexture) {
      buffer.setTexture('illustrationOil', this.oilTexture);
      buffer.updateFloat('illustrationOilReady', Number(this.oilTexture.isReady() && !this.oilTexture.loadingError));
    }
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

        #ifdef ILLUSTRATION_OIL
        uniform sampler2D illustrationOil;
        float oilRelief;
        #endif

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

        #ifdef ILLUSTRATION_STROKES
        // Tapered, staggered strokes have a dry edge and overlap much larger
        // washes. Model-local coordinates keep them fixed as the camera moves.
        float dryBrush(vec2 point) {
          vec2 footprint = fwidth(point);
          float coverage = 1.-smoothstep(.095,.33,max(footprint.x,footprint.y));
          // Keep strokes in irregular groups with bare paint between them.
          coverage *= smoothstep(.32,.68,brushWash(point*vec2(.34,.23)));
          float row = floor(point.y);
          float drift = brushHash(vec2(row, 17.));
          point.x = point.x*(.72+.57*drift)+drift;
          float pressure = brushHash(vec2(floor(point.x), row));
          vec2 cell = fract(point);
          float lengthMask = smoothstep(.015,.23,cell.x)*(1.-smoothstep(.55+.27*pressure,.985,cell.x));
          float wobble = (brushWash(vec2(point.x*5.,row+7.))-.5)*.27;
          float offset = abs(cell.y-.49-wobble);
          float edge = (.09+.21*pressure)*lengthMask;
          return lengthMask*(1.-smoothstep(edge-.025-footprint.y,edge+.055+footprint.y,offset))*coverage;
        }
        #endif
        #endif
      `,
      CUSTOM_FRAGMENT_UPDATE_ALBEDO: `
        #ifdef ILLUSTRATION_OIL
        // The hull is brushed along the strakes. The shorter airframe
        // chart follows the chord of the wings and the length of the fuselage.
        vec3 oilPoint = illustrationPoint;
        #ifdef ILLUSTRATION_SHIP
        vec2 oilUV = vec2(oilPoint.x*.008 + oilPoint.y*.003, oilPoint.y*.043 + oilPoint.z*.012);
        #else
        vec2 oilUV = vec2(oilPoint.z*.19 + oilPoint.x*.028, oilPoint.y*.49 + oilPoint.x*.31);
        #endif
        vec2 oilSample = (texture2D(illustrationOil, oilUV).rg - .5) * illustrationOilReady;
        float warmPigment = smoothstep(.02,.20,surfaceAlbedo.r-surfaceAlbedo.b);
        vec3 coat = mix(vec3(.79,1.08,1.25),vec3(1.16,.85,.66),warmPigment);
        surfaceAlbedo *= vec3(1.) + coat*(oilSample.x*.92 + oilSample.y*.16);
        oilRelief = oilSample.y;
        #endif
      `,
      CUSTOM_FRAGMENT_BEFORE_LIGHTS: `
        #if defined(ILLUSTRATION_OIL) && defined(NORMAL)
        vec3 oilDx = dFdx(vPositionW), oilDy = dFdy(vPositionW);
        vec3 oilTangent = cross(oilDy, normalW), oilBitangent = cross(normalW, oilDx);
        float oilArea = dot(oilDx, oilTangent);
        vec3 bristles = (oilTangent*dFdx(oilRelief) + oilBitangent*dFdy(oilRelief))*sign(oilArea)/max(abs(oilArea),.00001);
        #ifdef ILLUSTRATION_SHIP
        const float reliefDepth = .041;
        #else
        const float reliefDepth = .006;
        #endif
        normalW = normalize(normalW - bristles*min(reliefDepth,.105/max(length(bristles),.001)));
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
        float redPaint = smoothstep(.20,.61,(surfaceAlbedo.r-max(surfaceAlbedo.b,surfaceAlbedo.g))/max(.065,surfaceAlbedo.r));
        float bluePaint = smoothstep(.18,.55,(surfaceAlbedo.b-surfaceAlbedo.r)/max(.035,surfaceAlbedo.b));
        #ifdef ILLUSTRATION_BRUSH
        #ifdef ILLUSTRATION_SHIP
        #ifdef ILLUSTRATION_STROKES
        vec2 brushPoint = vec2(illustrationPoint.x*.22 + illustrationPoint.y*.06, illustrationPoint.y*.66 + illustrationPoint.z*.23);
        #else
        vec2 brushPoint = vec2(illustrationPoint.x*.65, illustrationPoint.y*1.53+illustrationPoint.z*.96);
        #endif
        #elif defined(ILLUSTRATION_STROKES)
        vec2 brushPoint = vec2(illustrationPoint.z*1.84 + illustrationPoint.x*.28, illustrationPoint.x*3.25 + illustrationPoint.y*3.68);
        #else
        vec2 brushPoint = vec2(illustrationPoint.z*3.1, illustrationPoint.x*7.2+illustrationPoint.y*5.2);
        #endif
        float laidPigment = brushPigment(brushPoint);
        #ifdef ILLUSTRATION_STROKES
        float stroke = dryBrush(brushPoint);
        float wash = brushWash(brushPoint*vec2(.28,.28))-.5;
        float paintedFacing = inkFacing + wash*mix(.34,.17,redPaint) + laidPigment*.07;
        float transition = mix(.029,.059,redPaint) + min(.11, fwidth(paintedFacing)*.75);
        float middle = smoothstep(.13-transition,.13+transition,paintedFacing)*keyVisibility;
        float sunFace = smoothstep(.47-transition,.47+transition,paintedFacing)*keyVisibility;
        float rubbedEdge = (1.-smoothstep(.030,.18,abs(paintedFacing-.43)))*keyVisibility;
        #else
        float paintedFacing = inkFacing + laidPigment*.10;
        float transition = min(.12,fwidth(paintedFacing));
        float middle = smoothstep(.04-transition,.15+transition,paintedFacing)*keyVisibility;
        float sunFace = smoothstep(.38-transition,.49+transition,paintedFacing)*keyVisibility;
        #endif
        #else
        float middle = smoothstep(.025,.19,inkFacing) * keyVisibility;
        float sunFace = smoothstep(.35,.59,inkFacing) * keyVisibility;
        #endif
        // Each material has a shadow, a half-tone, and a sunlit ink. Modulate
        // the original albedo so the rivet pattern, livery and weathering survive.
        vec3 shaded = mix(vec3(.39,.48,.66),vec3(.27,.43,.77),bluePaint);
        shaded = mix(shaded,vec3(.59,.24,.38),redPaint);
        vec3 turned = mix(vec3(.91,.94,1.04),vec3(.91,1.07,1.28),bluePaint);
        turned = mix(turned,vec3(1.01,.43,.36),redPaint);
        vec3 sunlit = mix(vec3(1.32,1.15,.84),vec3(1.42,1.39,1.23),bluePaint);
        sunlit = mix(sunlit,vec3(1.23,1.28,.82),redPaint);
        #ifdef ILLUSTRATION_STROKES
        // Cooler opaque shadow paint and warm diffuse highlights. Specular
        // reflection is suppressed separately to keep the value steps matte.
        shaded = mix(vec3(.43,.58,.77),vec3(.31,.53,.88),bluePaint);
        shaded = mix(shaded,vec3(.54,.30,.39),redPaint);
        turned = mix(turned,vec3(.80,.98,1.20),bluePaint);
        sunlit = mix(sunlit,vec3(1.55,1.52,1.25),bluePaint);
        sunlit = mix(sunlit,vec3(1.27,1.62,1.04),redPaint);
        #endif
        vec3 ramp = mix(mix(shaded,turned,middle),sunlit,sunFace);

        // Paint the diffuse component directly. A shadowed face carries no
        // artificial key light, and indoor lamps keep their own illumination.
        float exterior = smoothstep(.09,.38,illumination);
        float amount = inkStrength*mix(.43,.95,exterior);
        float keyWeight = smoothstep(.07,.78,illumination);
        float lightDetail = clamp(illumination*.21+.85,.88,1.38);
        #ifdef ILLUSTRATION_STROKES
        amount = inkStrength*mix(.49,1.08,exterior);
        lightDetail = 1.05 + wash*.25 + stroke*.14;
        #endif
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
        #ifdef ILLUSTRATION_STROKES
        finalDiffuse += surfaceAlbedo*edgeInk*inkStrength*(.18*rimLight+.14*warmEdge);
        #else
        finalDiffuse += surfaceAlbedo*edgeInk*inkStrength*(.69*rimLight+.21*warmEdge);
        #endif
        #ifdef ILLUSTRATION_BRUSH
        vec3 sunStroke = mix(surfaceAlbedo,toLinearSpace(vec3(.89,.74,.50)),.32);
        #ifdef ILLUSTRATION_STROKES
        finalDiffuse += sunStroke*inkStrength*(.09*rimLight + rubbedEdge*stroke*mix(.25,.086,redPaint));
        #else
        finalDiffuse += sunStroke*inkStrength*rimLight*(.32+laidPigment*.16);
        #endif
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
        #ifdef ILLUSTRATION_STROKES
        pigment *= vec3(1.)+strokeTint*(wash*.22+(stroke-.12)*mix(.19,.064,redPaint))*inkStrength;
        #endif
        #ifdef SPECULARTERM
        #ifdef ILLUSTRATION_STROKES
        finalSpecularScaled *= 1.-inkStrength*.87;
        #else
        finalSpecularScaled *= 1.-inkStrength*.51;
        #endif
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
