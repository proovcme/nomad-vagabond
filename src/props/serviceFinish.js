import {fieldRepairTexture} from './repairTexture.js';

// Wear is attached to the surface in model coordinates so it follows moving craft.
class ServiceFinish extends BABYLON.MaterialPluginBase {
  constructor(material, {kind, panels, repair, patchSize, tile, wear, center, wing, metal}) {
    super(material, 'ServiceFinish', 213, {SERVICE_FINISH:false}, true);
    const scene = material.getScene();
    this.atlas = fieldRepairTexture(scene);
    const path = './assets/textures/nomad/airframe-sheet.webp';
    this.sheet = scene.getTextureByName(path) || new BABYLON.Texture(path, scene);
    this.sheet.gammaSpace = false;
    this.panelSettings = [panels[0], panels[1], {ship:0, plane:1, cloth:2, biplane:3, dive:4}[kind], wear];
    this.repairSettings = [...repair, tile];
    this.skinSettings = [...patchSize, center, wing];
    this.metal = metal;
    this._enable(true);
  }
  getClassName() { return 'ServiceFinish'; }
  prepareDefines(defines) { defines.SERVICE_FINISH = true; }
  getUniforms() {
    const fields = ['servicePanels', 'serviceRepair', 'serviceSkin', 'serviceMaps'];
    return {
      ubo: fields.map(name => ({name, size:4, type:'vec4'})),
      fragment: fields.map(name => `uniform vec4 ${name};`).join('\n'),
    };
  }
  getActiveTextures(textures) { textures.push(this.sheet, this.atlas); }
  getSamplers(samplers) { samplers.push('serviceSheet', 'serviceAtlas'); }
  bindForSubMesh(buffer) {
    buffer.setTexture('serviceSheet', this.sheet);
    buffer.setTexture('serviceAtlas', this.atlas);
    buffer.updateFloat4('servicePanels', ...this.panelSettings);
    buffer.updateFloat4('serviceRepair', ...this.repairSettings);
    buffer.updateFloat4('serviceSkin', ...this.skinSettings);
    buffer.updateFloat4('serviceMaps', Number(this.sheet.isReady()), Number(this.atlas.isReady()), this.metal, 0);
  }
  getCustomCode(type) {
    if (type === 'vertex') return {
      CUSTOM_VERTEX_DEFINITIONS: `
        #ifdef SERVICE_FINISH
        varying vec3 servicePoint, serviceNormal;
        #endif
      `,
      CUSTOM_VERTEX_UPDATE_POSITION: `
        #ifdef SERVICE_FINISH
        servicePoint = positionUpdated;
        #ifdef NORMAL
        serviceNormal = normalUpdated;
        #else
        serviceNormal = vec3(0.,1.,0.);
        #endif
        #endif
      `,
    };
    if (type !== 'fragment') return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
        #ifdef SERVICE_FINISH
        varying vec3 servicePoint, serviceNormal;
        uniform sampler2D serviceSheet, serviceAtlas;
        float serviceChip, servicePatch, serviceCloth, serviceOxide, serviceBare;
        #endif
      `,
      CUSTOM_FRAGMENT_UPDATE_ALBEDO: `
        #ifdef SERVICE_FINISH
        {
        vec3 p = servicePoint;
        vec3 n = normalize(serviceNormal);
        bool ship = servicePanels.z < .5;
        bool envelope = servicePanels.z > 1.5 && servicePanels.z < 2.5;
        bool naval = servicePanels.z > 2.5;
        bool biplane = servicePanels.z > 2.5 && servicePanels.z < 3.5;
        bool wing = !ship && abs(p.x) > serviceSkin.w && abs(n.y) > .48;
        bool fabric = envelope || (biplane && (wing || p.z > -2.93));
        vec2 side = ship ? p.xy : p.zy;
        float across = ship ? p.z : p.x;
        float wall = ship ? abs(n.z) : abs(n.x);
        float mask = smoothstep(.27,.68,wall);
        float shell = ship || envelope ? 1. : max(smoothstep(.23,.50,p.y-serviceSkin.z+.68),float(wing));
        float strength = servicePanels.w*shell;
        vec2 plateUV = side;
        if (ship) plateUV.y = mix(p.z, p.y, smoothstep(.25,.62,wall));
        else if (wing) plateUV.y = p.x;
        else plateUV.y = atan(p.y-serviceSkin.z,p.x)*(.24+servicePanels.y*.31);
        vec3 sheet = mix(vec3(.5,0.,.55),texture2D(serviceSheet,plateUV/servicePanels.xy).rgb,serviceMaps.x);
        vec3 original = surfaceAlbedo;
        if (biplane && fabric) {
          float linen = smoothstep(.33,.61,dot(original,vec3(.22,.68,.10)));
          surfaceAlbedo *= mix(vec3(1.),vec3(.73,.76,.80),linen);
        }
        float seam = smoothstep(.53,.83,abs(sheet.r-.44)+sheet.g*.48);
        float sheen = (.77+.41*sheet.b+.19*smoothstep(-.45,.63,n.y));
        surfaceAlbedo *= mix(1.,sheen*(1.-seam*.24),strength);
        serviceCloth = float(fabric);
        float cowling = float(naval)*smoothstep(-3.74,-3.61,p.z)
          *(1.-smoothstep(-3.25,-3.02,p.z))*shell*(1.-smoothstep(.84,1.02,abs(p.x)));
        serviceBare = max(serviceMaps.z,cowling*.68);
        serviceChip = smoothstep(.23,.79,sheet.g)*strength*(1.-serviceCloth)*.60;
        serviceOxide = 0.;
        if (ship) {
          // Stagger the rows, then pick occasional seam ends that have shed paint.
          vec2 plate = p.xy/servicePanels.xy;
          float row = floor(plate.y);
          plate.x += mod(row,2.)*.48;
          vec2 cell = floor(plate);
          vec2 inset = fract(plate);
          float random = fract(sin(dot(cell+step(across,0.)*13.,vec2(127.1,311.7)))*43758.5453);
          float joint = max(1.-smoothstep(.003,.028,abs(inset.x-.012)),1.-smoothstep(.004,.027,inset.y));
          surfaceAlbedo *= (1.-joint*mask*.24)*mix(.88,1.09,random);
          float distanceBelow = 1.-inset.y;
          float falloff = exp(-distanceBelow*mix(3.9,12.,random));
          float streak = abs(inset.x-.08-(random-.5)*distanceBelow*.28);
          float thin = 1.-smoothstep(.018,.077+distanceBelow*.12,streak);
          serviceOxide = falloff*thin*smoothstep(.55,.94,random)*mask*(.36+.64*sheet.b)*strength;
          surfaceAlbedo = mix(surfaceAlbedo,toLinearSpace(vec3(.52,.26,.13)),serviceOxide*.89);
        }
        vec3 exposed = toLinearSpace(ship ? vec3(.43,.48,.50) : vec3(.69,.70,.66));
        surfaceAlbedo = mix(surfaceAlbedo,exposed,serviceChip);

        // One donor patch per side. Move the opposite repair along the hull or
        // fuselage so the silhouette never shows two matching plates.
        vec2 repair = side-serviceRepair.xy;
        repair.x += step(across,0.)*serviceSkin.x*1.92;
        repair /= serviceSkin.xy;
        repair.y -= repair.x*(across>0. ? .12 : -.19);
        vec2 patchUV = repair+.5;
        servicePatch = 0.;
        if (serviceMaps.y>.5 && abs(across)>serviceRepair.z &&
            all(greaterThan(patchUV,vec2(.01))) && all(lessThan(patchUV,vec2(.99)))) {
          float tile = serviceRepair.w;
          vec2 offset = vec2(mod(tile,2.),1.-floor(tile*.5));
          vec4 donor = texture2D(serviceAtlas,(patchUV+offset)*.5);
          servicePatch = donor.a*mask*shell;
          vec3 tint = fabric ? mix(original,toLinearSpace(donor.rgb),.68) : toLinearSpace(donor.rgb);
          surfaceAlbedo = mix(surfaceAlbedo,tint*(.81+.25*sheet.b),servicePatch*.91);
        }
        }
        #endif
      `,
      CUSTOM_FRAGMENT_UPDATE_METALLICROUGHNESS: `
        #ifdef SERVICE_FINISH
        {
        metallicRoughness.r = mix(max(serviceBare,serviceChip*.66)*(1.-serviceOxide),.48*(1.-serviceCloth),servicePatch);
        float finishRoughness = mix(.83,.53,serviceBare);
        metallicRoughness.g = mix(finishRoughness,.95,serviceCloth) + serviceOxide*.08;
        metallicRoughness.g = mix(metallicRoughness.g,mix(.66,.96,serviceCloth),servicePatch);
        }
        #endif
      `,
    };
  }
}

export function applyServiceFinish(material, {
  kind = 'ship', panels, repair, patchSize, tile = 3, wear = .84, center = 0, wing = 1.35, metal = .06,
}) {
  const engine = material.getScene().getEngine();
  if (!(engine instanceof BABYLON.NullEngine) && !material.pluginManager?.getPlugin('ServiceFinish')) {
    new ServiceFinish(material, {kind, panels, repair, patchSize, tile, wear, center, wing, metal});
  }
  return material;
}

export function paintShipSteel(scene, name, color, profile) {
  const existing = scene.getMaterialByName(name);
  if (existing) return existing;
  const B = BABYLON;
  const material = new B.PBRMaterial(name, scene);
  material.albedoColor = B.Color3.FromHexString(color).toLinearSpace();
  material.metallic = .08;
  material.roughness = .86;
  material.environmentIntensity = .91;
  material.specularIntensity = .51;
  return applyServiceFinish(material, profile);
}

// Shared by the active airframe, hangar fleet and deck aircraft.
export function finishNavalAircraft(material, variant) {
  const linen = variant === 'torpedo';
  material.environmentIntensity = .80;
  material.specularIntensity = linen ? .40 : .57;
  return applyServiceFinish(material, {
    kind:linen ? 'biplane' : 'dive', panels:[1.83,1.12], center:2, wing:1.32,
    repair:linen ? [-.12,2.11,.43] : [.72,2.03,.37], patchSize:[.98,.49],
    tile:linen ? 2 : 3, wear:linen ? .86 : .92,
  });
}
