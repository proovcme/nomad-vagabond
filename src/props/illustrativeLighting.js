// Keep the scene lights and shadows. Shape their existing PBR diffuse term
// before fog and tone mapping, so this works in flight and under local lamps.
const shapeAttribute = 'nomadLightShape';

export function attachIllustrationShape(mesh, field) {
  if (!mesh?.getScene().metadata?.authoredLight) return;
  const positions = mesh.getVerticesData('position');
  const normals = mesh.getVerticesData('normal');
  if (!positions || !normals) return;
  const values = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i += 3) {
    values.set(field(positions[i], positions[i + 1], positions[i + 2], normals[i + 1]), i);
  }
  mesh.setVerticesData(shapeAttribute, values, false, 3);
}

class IllustrativeLighting extends BABYLON.MaterialPluginBase {
  constructor(material, amount, root) {
    super(material, 'IllustrativeLighting', 225, {
      ILLUSTRATIVE_LIGHTING:false, ILLUSTRATION_BRUSH:false, ILLUSTRATION_SHIP:false, ILLUSTRATION_STROKES:false,
      ILLUSTRATION_SHAPE:false, PRINT_MASONRY:false, PRINT_MASK:false, PRINT_ROCK:false, PRINT_PLATE:false, PRINT_VEHICLE:false,
    }, true);
    this.sun = material.getScene().getLightByName('archSunLight');
    this.finishName = material.name;
    this.amount = amount;
    this.root = root;
    this.authoredShape = !root || material.name === 'cfCruiserHullMat';
    this._enable(true);
  }

  prepareDefines(defines, scene, mesh) {
    defines.ILLUSTRATIVE_LIGHTING = !this.root || mesh?.isDescendantOf(this.root);
    defines.ILLUSTRATION_BRUSH = defines.ILLUSTRATIVE_LIGHTING && scene.metadata?.paintedIllustration === true;
    defines.ILLUSTRATION_SHIP = defines.ILLUSTRATION_BRUSH && Boolean(this.root);
    defines.ILLUSTRATION_STROKES = defines.ILLUSTRATION_BRUSH && scene.metadata?.brushLighting === true;
    const detail = defines.ILLUSTRATION_BRUSH && scene.metadata.graphicsQuality !== 'low';
    const name = mesh?.name || '';
    const town = detail && (mesh?.metadata?.portTown || /^(bellevue|northlight)_/.test(name));
    defines.PRINT_ROCK = !!town && name.endsWith('Strata');
    defines.PRINT_MASONRY = !!town && !/Strata|Gardens|Joinery|Envelope/.test(name);
    defines.PRINT_MASK = defines.PRINT_MASONRY && mesh.isVerticesDataPresent('nomadMasonry');
    defines.PRINT_PLATE = detail && /^(flotilla enamel|Liner plate|Liner enamel)$/.test(this.finishName);
    defines.PRINT_VEHICLE = detail && /^(channel1938 enamel|Osa enamel)$/.test(this.finishName);
    defines.ILLUSTRATION_SHAPE = defines.ILLUSTRATION_BRUSH && this.authoredShape && !!mesh?.isVerticesDataPresent(shapeAttribute);
  }

  getAttributes(attributes, scene, mesh) {
    if (mesh?.isVerticesDataPresent('nomadMasonry')) attributes.push('nomadMasonry');
    if (scene.metadata?.authoredLight && this.authoredShape && mesh?.isVerticesDataPresent(shapeAttribute)) {
      attributes.push(shapeAttribute);
    }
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
        #ifdef PRINT_MASK
        attribute float nomadMasonry;
        varying float masonryWeight;
        #endif
        #ifdef ILLUSTRATION_SHAPE
        attribute vec3 nomadLightShape;
        varying vec3 illustrationShape;
        #endif
        #ifdef ILLUSTRATION_BRUSH
        varying vec3 illustrationPoint;
        #endif
      `,
      CUSTOM_VERTEX_UPDATE_POSITION: `
        #ifdef PRINT_MASK
        masonryWeight = nomadMasonry;
        #endif
        #ifdef ILLUSTRATION_SHAPE
        illustrationShape = nomadLightShape;
        #endif
        #ifdef ILLUSTRATION_BRUSH
        illustrationPoint = positionUpdated;
        #endif
      `,
    };
    if (type !== 'fragment') return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
        #ifdef PRINT_MASK
        varying float masonryWeight;
        #endif
        #ifdef ILLUSTRATION_SHAPE
        varying vec3 illustrationShape;
        #endif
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

        #if defined(PRINT_MASONRY) || defined(PRINT_PLATE) || defined(PRINT_VEHICLE) || defined(PRINT_ROCK)
        // Model-space projection keeps the engraving attached to moving parts.
        float etchedSurface(vec3 point, vec3 base) {
          vec3 axis = abs(cross(dFdx(point),dFdy(point)));
          bool topFace = axis.y > max(axis.x,axis.z);
          vec2 uv = topFace ? point.xz : (axis.x > axis.z ? point.zy : point.xy);
          #ifdef PRINT_ROCK
            float rise = point.y + point.x*.15 + point.z*.064 + 1.7*brushWash(point.xz*.08);
            float bed = rise*.35 + .38*brushWash(point.xy*.22);
            float grain = brushHash(vec2(floor(bed),2.));
            float crack = 1.-smoothstep(.012,.06+fwidth(bed),abs(fract(bed)-.5));
            return topFace ? 1. : 1.+(.25*(grain-.5)-.28*crack)*(1.-smoothstep(.15,.55,fwidth(bed)));
          #else
            #ifdef PRINT_MASONRY
              vec2 pitch = topFace ? vec2(.64,.39) : vec2(.54,.235);
              float ink = topFace ? .92 : .24+.48*smoothstep(.04,.31,base.r-base.g);
              #ifdef PRINT_MASK
              ink *= masonryWeight;
              #endif
            #elif defined(PRINT_PLATE)
              vec2 pitch = topFace ? vec2(3.2,.38) : vec2(3.95,1.28);
              float ink = .7;
            #else
              vec2 pitch = vec2(1.12,.64);
              float ink = .55;
            #endif
            vec2 grid = uv/pitch;
            vec2 footprint = max(fwidth(grid),vec2(.0001));
            float fade = 1.-smoothstep(.22,.62,max(footprint.x,footprint.y));
            grid.x += mod(floor(grid.y),2.)*.5;
            vec2 cell = fract(grid);
            vec2 gap = min(cell,1.-cell)*pitch;
            vec2 width = footprint*pitch;
            float line = min(gap.x,gap.y);
            float blur = max(width.x,width.y);
            #ifdef PRINT_MASONRY
              float cut = .018;
            #else
              float cut = pitch.y*.015;
            #endif
            float joint = 1.-smoothstep(cut*.32,cut+blur,line);
            float light = 1.-smoothstep(0.,cut+blur,abs(cell.y*pitch.y-cut*1.6));
            float tone = (light*.54-joint*.78)*min(1.,cut*2./blur);
            #if defined(PRINT_PLATE) || defined(PRINT_VEHICLE)
              float stepSize = pitch.x/12.;
              vec2 head = vec2((fract(grid.x*12.)-.5)*stepSize, gap.y-cut*3.1);
              tone += (1.-smoothstep(cut*.6,cut*1.39+blur,length(head)))*min(1.,cut/blur)*.93;
            #endif
            return 1.+fade*ink*(tone+.21*(brushHash(floor(grid))-.5));
          #endif
        }
        #endif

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
        #ifdef ILLUSTRATION_SHAPE
        // Signed distances interpolate around the model. The same curves
        // then control both the daylight threshold and the large pigment masses.
        float inkWidth = max(.13, fwidth(illustrationShape.x)*.80);
        float shapeLit = smoothstep(-inkWidth,inkWidth,illustrationShape.x);
        float edgeWidth = max(.22,fwidth(illustrationShape.y)*.86);
        float shapedEdge = smoothstep(-edgeWidth,edgeWidth,illustrationShape.y);
        float shapeWeight = illustrationShape.z*inkStrength*mix(.44,1.,keyVisibility);
        inkFacing += (shapeLit-.5)*.49*illustrationShape.z;
        #endif
        #ifdef ILLUSTRATION_BRUSH
        #ifdef ILLUSTRATION_SHAPE
        float brushDetail = 1.-shapeWeight*.87;
        #else
        float brushDetail = 1.;
        #endif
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
        float laidPigment = brushPigment(brushPoint)*brushDetail;
        #ifdef ILLUSTRATION_STROKES
        float stroke = dryBrush(brushPoint)*brushDetail;
        float wash = (brushWash(brushPoint*vec2(.28,.28))-.5)*brushDetail;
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
        #ifndef ILLUSTRATION_SHIP
        // A broken ivory stroke on the sun-facing crown of the cowling.
        // Keep it thin where the cylinder turns away from the viewer.
        float crown = abs(inkFacing-.76);
        float feather = max(.018,fwidth(inkFacing));
        float gleam = 1.-smoothstep(.012,.036+feather,crown);
        float roundBody = 1.-smoothstep(.54,.89,abs(illustrationPoint.x));
        finalDiffuse += vec3(.55,.36,.19)*gleam*roundBody*redPaint*keyVisibility
                      * inkStrength*(.67+wash)*min(1.,.048/feather);
        #endif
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
        #if defined(PRINT_MASONRY) || defined(PRINT_PLATE) || defined(PRINT_VEHICLE) || defined(PRINT_ROCK)
        pigment *= etchedSurface(illustrationPoint,surfaceAlbedo);
        #endif
        #ifdef ILLUSTRATION_SHAPE
        #ifdef ILLUSTRATION_SHIP
        vec3 shapeInk = mix(vec3(.68,.75,.93),vec3(1.05,1.10,1.12),shapeLit);
        shapeInk = mix(shapeInk,vec3(1.47,1.37,1.18),shapedEdge*.91);
        #else
        vec3 shapeInk = mix(vec3(.79,.48,.56),vec3(1.07,1.19,1.21),shapeLit);
        shapeInk = mix(shapeInk,vec3(1.16,1.43,1.30),shapedEdge*.72);
        #endif
        pigment *= mix(vec3(1.),shapeInk,shapeWeight);
        #endif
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
