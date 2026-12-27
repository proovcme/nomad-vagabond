import { makeSolid } from './collisions.js?v=mission1';
import { installThrustPropellers } from './props/liftPropellers.js';
import { applyServiceFinish } from './props/serviceFinish.js';

// Flocks of sky seabirds / albatrosses & windblown foliage across the Sky Archipelago.
export class SkyLife {
  constructor(scene, base, forest) {
    this.scene = scene;
    this.base = base;
    this.forest = forest;
    this.time = 0;
    this.birds = [];
    const B = BABYLON;

    const bodyMat = new B.StandardMaterial('skyBirdBodyMat', scene);
    bodyMat.diffuseColor = B.Color3.FromHexString('#f2ebdc');
    bodyMat.emissiveColor = B.Color3.FromHexString('#4a3e2e');
    bodyMat.specularColor.set(0.1, 0.1, 0.1);
    bodyMat.backFaceCulling = false;

    const wingTipMat = new B.StandardMaterial('skyBirdWingTipMat', scene);
    wingTipMat.diffuseColor = B.Color3.FromHexString('#263d48');
    wingTipMat.emissiveColor = B.Color3.FromHexString('#12222c');
    wingTipMat.specularColor.set(0, 0, 0);
    wingTipMat.backFaceCulling = false;

    const forestPos = forest?.group?.position ? forest.group.position.clone() : new B.Vector3(340, 85, -260);
    const basePos = base?.group?.position ? base.group.position.clone() : new B.Vector3(0, 35, 0);

    // 5 distinct flocks across the archipelago so the sky feels alive everywhere
    const flocks = [
      // Flock 0: Circling Vagabond Bastion & runway approach
      { center: basePos.add(new B.Vector3(12, 34, -28)), count: 5, rMin: 38, rMax: 78, speed: 0.22, scale: 1.35, dir: 1 },
      // Flock 1: Wheeling thermal flock along the flight corridor between Vagabond & Forest Island
      { center: new B.Vector3(165, 82, -135), count: 4, rMin: 55, rMax: 105, speed: 0.18, scale: 1.55, dir: -1 },
      // Flock 2: Soaring over Emerald Cliff (Forest Island) waterfall & ancient ruins
      { center: forestPos.add(new B.Vector3(0, 48, 0)), count: 4, rMin: 46, rMax: 88, speed: 0.20, scale: 1.40, dir: 1 },
      // Flock 3: High-altitude albatrosses gliding above the archipelago
      { center: new B.Vector3(55, 118, -75), count: 3, rMin: 75, rMax: 135, speed: 0.15, scale: 1.85, dir: 1 },
    ];

    // Single master bird mesh instanced across all 16 soaring seabirds (1 draw call instead of 80!)
    const masterBird = new B.Mesh('skyBirdMaster', scene);
    const bvd = new B.VertexData();
    bvd.positions = [
      0, 0.04, -0.95,    -0.22, 0.0, -0.15,   0.22, 0.0, -0.15,
      0, 0.12, -0.10,    -0.32, 0.02, 0.85,   0.32, 0.02, 0.85,
      // Left gull wing (swept graceful dihedral)
      -0.14, 0.03, -0.36, -1.25, 0.18, -0.14, -2.25, 0.04, 0.36, -1.15, 0.08, 0.42, -0.14, 0.02, 0.36,
      // Right gull wing
       0.14, 0.03, -0.36,  1.25, 0.18, -0.14,  2.25, 0.04, 0.36,  1.15, 0.08, 0.42,  0.14, 0.02, 0.36,
    ];
    bvd.indices = [
      0, 1, 3,  0, 3, 2,  0, 2, 1,  1, 4, 3,  3, 4, 5,  3, 5, 2,
      6, 9, 7,  6, 10, 9,  7, 9, 8,
      11, 12, 14,  11, 14, 15,  12, 13, 14,
    ];
    bvd.normals = [];
    B.VertexData.ComputeNormals(bvd.positions, bvd.indices, bvd.normals);
    bvd.applyToMesh(masterBird);
    masterBird.material = bodyMat;
    masterBird.isPickable = false;
    masterBird.setEnabled(false);

    let birdIdx = 0;
    for (const fl of flocks) {
      for (let i = 0; i < fl.count; i++) {
        const idx = birdIdx++;
        const root = masterBird.createInstance(`skyBird_${idx}`);
        root.scaling.setAll(fl.scale * (0.88 + (idx % 4) * 0.08));
        root.isPickable = false;

        const frac = i / Math.max(1, fl.count);
        const radius = fl.rMin + (fl.rMax - fl.rMin) * ((i * 0.618034) % 1);
        this.birds.push({
          root,
          wings: [],
          phase: frac * Math.PI * 2 + idx * 0.73,
          center: fl.center.clone().add(new B.Vector3(0, (i % 5) * 3.2, 0)),
          radius,
          speed: fl.speed * (0.88 + (i % 3) * 0.11),
          dir: fl.dir,
          eccentricity: 0.78 + (idx % 3) * 0.16,
        });
      }
    }

    this._buildSupplyAirship();
    if (scene.getEngine() instanceof B.NullEngine) return;
    const tex = new B.DynamicTexture('autumnLeafSprite', { width: 64, height: 64 }, scene, false);
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, 64, 64);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(32, 3); ctx.lineTo(39, 19); ctx.lineTo(54, 10); ctx.lineTo(48, 28);
    ctx.lineTo(62, 32); ctx.lineTo(44, 42); ctx.lineTo(37, 54); ctx.lineTo(33, 44);
    ctx.lineTo(30, 61); ctx.lineTo(28, 43); ctx.lineTo(13, 49); ctx.lineTo(20, 35);
    ctx.lineTo(4, 24); ctx.lineTo(24, 22);
    ctx.closePath();
    ctx.fill();
    tex.update();
    tex.hasAlpha = true;

    const leaves = new B.ParticleSystem('windblownAutumnLeaves', 96, scene);
    leaves.particleTexture = tex;
    leaves.emitter = base.group;
    leaves.isLocal = false;
    leaves.blendMode = B.ParticleSystem.BLENDMODE_STANDARD;
    leaves.minSize = 0.15;
    leaves.maxSize = 0.34;
    leaves.minLifeTime = 4.5;
    leaves.maxLifeTime = 8.0;
    leaves.emitRate = 9;
    leaves.minEmitPower = 0.8;
    leaves.maxEmitPower = 1.8;
    leaves.direction1 = new B.Vector3(1.2, -0.4, -0.3);
    leaves.direction2 = new B.Vector3(2.4, -0.05, 0.8);
    leaves.gravity = new B.Vector3(0.10, -0.11, 0.05);
    leaves.minAngularSpeed = -2.4;
    leaves.maxAngularSpeed = 2.4;
    leaves.minInitialRotation = 0;
    leaves.maxInitialRotation = 6.28;
    leaves.color1 = new B.Color4(1, 0.55, 0.10, 0.92);
    leaves.color2 = new B.Color4(0.38, 0.88, 0.28, 0.85);
    leaves.colorDead = new B.Color4(0.9, 0.38, 0.05, 0);
    let n = 0;
    leaves.startPositionFunction = (_m, p) => {
      const slot = n++ % 3;
      const s = slot === 0
        ? new B.Vector3(-22, 29, -22.5)
        : slot === 1
          ? new B.Vector3(-4, 29, 23.5)
          : new B.Vector3(16, 26, -14.0);
      s.x += (Math.random() - 0.5) * 8;
      s.z += (Math.random() - 0.5) * 8;
      B.Vector3.TransformCoordinatesToRef(s, base.group.getWorldMatrix(), p);
    };
    leaves.start();
    this.leaves = leaves;

    // Sunlit golden floating dust motes / sky pollen drifting gently around the active camera
    const moteTex = new B.DynamicTexture('skySunMoteTex', { width: 32, height: 32 }, scene, false);
    const mCtx = moteTex.getContext();
    mCtx.clearRect(0, 0, 32, 32);
    const mGrad = mCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
    mGrad.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
    mGrad.addColorStop(0.45, 'rgba(255, 214, 130, 0.45)');
    mGrad.addColorStop(1, 'rgba(255, 200, 110, 0)');
    mCtx.fillStyle = mGrad;
    mCtx.fillRect(0, 0, 32, 32);
    moteTex.update();
    moteTex.hasAlpha = true;

    const motes = new B.ParticleSystem('skySunMotes', 140, scene);
    motes.particleTexture = moteTex;
    motes.emitter = new B.Vector3(0, 45, 0);
    motes.isLocal = false;
    motes.blendMode = B.ParticleSystem.BLENDMODE_ADD;
    motes.minSize = 0.08;
    motes.maxSize = 0.24;
    motes.minLifeTime = 3.5;
    motes.maxLifeTime = 6.5;
    motes.emitRate = 24;
    motes.minEmitPower = 0.4;
    motes.maxEmitPower = 1.6;
    motes.direction1 = new B.Vector3(0.8, 0.2, -0.5);
    motes.direction2 = new B.Vector3(1.8, 0.6, 0.6);
    motes.color1 = new B.Color4(1.0, 0.90, 0.62, 0.65);
    motes.color2 = new B.Color4(0.95, 0.82, 0.55, 0.45);
    motes.colorDead = new B.Color4(1.0, 0.78, 0.40, 0);
    motes.startPositionFunction = (_m, p) => {
      const anchor = scene.activeCamera?.position || base.group.position;
      p.set(
        anchor.x + (Math.random() - 0.5) * 90,
        anchor.y + (Math.random() - 0.5) * 45,
        anchor.z + (Math.random() - 0.5) * 90
      );
    };
    motes.start();
    this.motes = motes;

  }

  _buildSupplyAirship() {
    const scene=this.scene, B=BABYLON;
    // 1. Living Interbellum Supply & Mail Airship «Альбатрос» (painted crimson-and-cream zeppelin with props & resupply!)
    const airshipRoot = new B.TransformNode('skySupplyAirshipAlbatross', scene);
    const creamMat = new B.PBRMaterial('albatrossCreamMat', scene);
    creamMat.albedoColor = B.Color3.White();
    creamMat.metallic = 0.04; creamMat.roughness = 0.93;
    applyServiceFinish(creamMat,{
      kind:'cloth',panels:[7.6,2.9],repair:[-4.6,1.6,3.6],patchSize:[4.35,2.25],tile:2,wear:.59,wing:20,
    });
    const crimsonMat = new B.PBRMaterial('albatrossCrimsonMat', scene);
    crimsonMat.albedoColor = B.Color3.FromHexString('#c64832').toLinearSpace();
    crimsonMat.metallic = 0.05; crimsonMat.roughness = 0.89;
    const brassMat = new B.PBRMaterial('albatrossBrassMat', scene);
    brassMat.albedoColor = B.Color3.FromHexString('#cfa04e').toLinearSpace();
    brassMat.metallic = 0.62; brassMat.roughness = 0.58;
    const woodSteelMat = new B.PBRMaterial('albatrossGondolaMat', scene);
    woodSteelMat.albedoColor = B.Color3.FromHexString('#586776').toLinearSpace();
    woodSteelMat.metallic = 0.19; woodSteelMat.roughness = 0.83;
    applyServiceFinish(woodSteelMat,{
      kind:'plane',panels:[3.75,1.82],repair:[4.6,-7.92,1.75],patchSize:[2.15,1.19],tile:3,center:-7.8,
    });
    const winGlowMat = new B.StandardMaterial('albatrossWindowGlowMat', scene);
    winGlowMat.emissiveColor = B.Color3.FromHexString('#342e23');
    winGlowMat.disableLighting = true;

    const creamParts = [], crimsonParts = [], brassParts = [], gondolaParts = [], glowParts = [];
    const addP = (arr, m, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      m.position.set(px, py, pz); m.rotation.set(rx, ry, rz); m.scaling.set(sx, sy, sz);
      m.computeWorldMatrix(true); arr.push(m);
    };
    // Longer forebody and tapered afterbody, with markings in the fabric itself.
    const positions=[],normals=[],indices=[],uvs=[],colors=[];
    const round=64,stride=round+1,profile=[[-28.1,.015],[-27.73,1.12],[-26.65,2.45],[-24.22,4.21],[-20.5,5.73],
      [-15.7,6.59],[-9,6.91],[-1.2,6.63],[6.3,6.04],[13.3,4.95],[19.4,3.56],[24.2,1.96],[27.7,.41],[28.35,.018]];
    const linen=B.Color3.FromHexString('#cebd8d').toLinearSpace();
    const oxblood=B.Color3.FromHexString('#924234').toLinearSpace();
    const blue=B.Color3.FromHexString('#263f4c').toLinearSpace();
    for(const [row,[z,radius]] of profile.entries())for(let k=0;k<=round;k++){
      const a=k*Math.PI*2/round,s=Math.sin(a);
      const rib=1+.006*Math.cos(a*16);
      positions.push(Math.cos(a)*radius*rib,s*radius*.91*rib,z);
      uvs.push((z+28.1)/56.45,k/round);
      const tone=(1-.025*(row%2))*(.955+.045*Math.cos(a*16));
      const cloth=s<-.735?blue:s<-.650?oxblood:linen;
      colors.push(cloth.r*tone,cloth.g*tone,cloth.b*tone,1);
      if(row&&k<round){
        const at=row*stride+k,next=at+1;
        indices.push(at,next,at-stride,next,next-stride,at-stride);
      }
    }
    for(let k=1;k<round-1;k++){
      const tail=(profile.length-1)*stride;
      indices.push(0,k,k+1,tail,tail+k+1,tail+k);
    }
    B.VertexData.ComputeNormals(positions,indices,normals);
    if(normals[3*(stride*6+16)+1]<0){
      for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
      B.VertexData.ComputeNormals(positions,indices,normals);
    }
    const envelope=new B.Mesh('albFrameSkin',scene),skin=new B.VertexData();
    Object.assign(skin,{positions,indices,normals,uvs,colors});skin.applyToMesh(envelope);
    creamParts.push(envelope);
    if(!(scene.getEngine() instanceof B.NullEngine)){
      const lettering=new B.DynamicTexture('albatrossFabricLettering',{width:1024,height:512},scene,true);
      const ctx=lettering.getContext();
      ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,512);
      ctx.fillStyle='#354349';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold 25px Arial';
      // A wrapped UV reverses the local up direction on the opposite side.
      ctx.save();
      ctx.translate(408,297);
      ctx.scale(1,-1);
      ctx.fillText('АЛЬБАТРОС',0,0);
      ctx.fillText('05',242,0);
      ctx.restore();
      ctx.save();
      ctx.translate(408,471);
      ctx.scale(-1,1);
      ctx.fillText('АЛЬБАТРОС',0,0);
      ctx.fillText('05',-242,0);
      ctx.restore();
      lettering.update();
      creamMat.albedoTexture=lettering;
    }

    for(let i=0;i<4;i++){
      const sail=[[-.36,2.46,17.4],[-.18,8.65,20.1],[-.13,8.21,23.2],[-.26,2.24,27.37]];
      const panelData=new B.VertexData();
      const faces=[...sail,...sail.map(([x,y,z])=>[-x,y,z])].flat(),faceNormals=[];
      const triangles=[0,1,2,0,2,3,4,6,5,4,7,6];
      for(let j=0;j<4;j++){
        const next=(j+1)%4;
        triangles.push(next,j,j+4,next,j+4,next+4);
      }
      B.VertexData.ComputeNormals(faces,triangles,faceNormals);
      const panel=new B.Mesh('albRudderPanel',scene);
      Object.assign(panelData,{positions:faces,indices:triangles,normals:faceNormals});
      panelData.applyToMesh(panel);
      addP(crimsonParts,panel,0,0,0,0,0,i*Math.PI/2);
    }
    addP(brassParts,B.MeshBuilder.CreateCylinder('albMooringRing',{diameterTop:.32,diameterBottom:.62,height:.82,tessellation:14},scene),0,0,-28.14,-Math.PI*.5);
    // Underslung Interbellum passenger/supply gondola + warm cabin windows + engine struts
    const gondola=B.MeshBuilder.CreateLathe('albGondola',{shape:[
      [0,-11.2],[.82,-10.95],[1.42,-10.2],[1.95,-8.7],[2.08,-6.5],[2.08,5.3],[1.82,7.7],[.58,9.64],[0,9.9],
    ].map(([r,z])=>new B.Vector3(r,z,0)),tessellation:20},scene);
    addP(gondolaParts,gondola,0,-7.25,-.3,Math.PI/2,0,0,1,1,.71);
    for(const side of [-1,1]){
      for(const z of [-8.9,-7.15,-5.42,-3.6,-1.8]){
        const x=side*(z< -8?1.96:2.075);
        addP(brassParts,B.MeshBuilder.CreateCylinder('albWindowBezel',{height:.08,diameter:1.04,tessellation:12},scene),x,-7.03,z,0,0,Math.PI/2,.58,1,1.27);
        addP(glowParts,B.MeshBuilder.CreateCylinder('albWindowGlass',{height:.075,diameter:.86,tessellation:12},scene),x+side*.052,-7.03,z,0,0,Math.PI/2,.58,1,1.27);
      }
      addP(brassParts,B.MeshBuilder.CreateBox('albCargoHatchRail',{width:.075,height:.091,depth:4.45},scene),side*2.07,-6.78,3.22);
      addP(gondolaParts,B.MeshBuilder.CreateBox('albCargoDoor',{width:.14,height:1.42,depth:3.68},scene),side*2.01,-7.49,3.24);
    }
    // Twin outboard engine nacelles + spinning props
    for (const side of [-1, 1]) {
      addP(gondolaParts, B.MeshBuilder.CreateBox(`albStrut_${side}`, { width: 4.4, height: 0.45, depth: 0.7 }, scene), side * 4.2, -7.4, 2.5);
      addP(gondolaParts, B.MeshBuilder.CreateCylinder(`albPod_${side}`, { diameterTop: 1.42, diameterBottom: 1.92, height: 4.5, tessellation: 16 }, scene), side * 6.4, -7.4, 2.5, Math.PI * 0.5);
      addP(brassParts,B.MeshBuilder.CreateCylinder('albNacelleCollar',{diameter:1.48,height:.19,tessellation:16},scene),side*6.4,-7.4,4.8,Math.PI/2);
    }
    installThrustPropellers(airshipRoot,[-6.4,6.4].map(x=>({x,y:-7.4,z:5.12,radius:2.15})), woodSteelMat);
    const finalizePart = (arr, name, mat, solid=false) => {
      const m = B.Mesh.MergeMeshes(arr, true, true, undefined, false, false);
      if (m) { m.name = name; m.parent = airshipRoot; m.material = mat; m.isPickable = false; if (solid) makeSolid(m); }
    };
    finalizePart(creamParts, 'skySupplyAirshipHull', creamMat,true);
    finalizePart(crimsonParts, 'skySupplyAirshipTrim', crimsonMat);
    finalizePart(brassParts, 'skySupplyAirshipBrass', brassMat);
    finalizePart(gondolaParts, 'skySupplyAirshipGondola', woodSteelMat,true);
    finalizePart(glowParts, 'skySupplyAirshipWindows', winGlowMat);
    this._horizonBarge = airshipRoot;
    this._supplyCooldown = 0;

    // HUD supply-airship marker (non-intrusive gold anchor icon when within 1200m)
    if (!(scene.getEngine() instanceof B.NullEngine) && typeof document !== 'undefined') {
      this._airshipMarker = document.createElement('div');
      this._airshipMarker.style.cssText = 'position:fixed;transform:translate(-50%,-50%);color:#f6d98c;text-shadow:0 1px 4px #000c;font:600 11px/1.2 sans-serif;white-space:nowrap;pointer-events:none;z-index:21;display:none;';
      document.body.appendChild(this._airshipMarker);
    }

    scene.onDisposeObservable.addOnce(() => { this._airshipMarker?.remove(); });
  }

  update(dt, { airLine = null, sampleWind = null, playerPos = null, camera = null, isPlaying = false, ship = null, construction = null, ui = null, audio = null } = {}, railAirspace) {
    this.time += dt;
    if (this._supplyCooldown > 0) this._supplyCooldown = Math.max(0, this._supplyCooldown - dt);
    if (this._horizonBarge && !this._horizonBarge.isDisposed()) {
      const port=airLine?.fields.ports[0];
      let underWay=1;
      if(port){
        const cycle=Math.floor(this.time/148),phase=this.time%148;
        underWay=Math.min(1,Math.max(0,(phase-8)/8),(148-phase)/8);
        const a=Math.max(0,phase-8)*Math.PI*2/140;
        // Turn west of the Boulogne throat, leaving the low mooring leg clear.
        const reach=railAirspace?177:260;
        this._horizonBarge.position.set(port.x+28+reach*(1-Math.cos(a)),
          port.y+23+32*(1-Math.cos(a)),port.z+38+190*Math.sin(a));
        this._horizonBarge.rotation.y=Math.atan2(-reach*Math.sin(a),-190*Math.cos(a));
        if(phase<8 && cycle!==this._loadedCycle){
          airLine.ledger.loadAirship();this._loadedCycle=cycle;
        }
      }else{
        const a=this.time*.032+.7;
        this._horizonBarge.position.set(440*Math.cos(a),96+5*Math.sin(this.time*.42),440*Math.sin(a));
        this._horizonBarge.rotation.y=Math.atan2(Math.sin(a),-Math.cos(a));
      }
      if(sampleWind){
        const barge=this._horizonBarge,wind=sampleWind(barge.position);
        barge.position.addInPlace(wind.scale(1.65*underWay));
        barge.rotation.y+=wind.z*.024*underWay;
        barge.rotation.x=wind.y*.032;
        barge.rotation.z=wind.x*.011;
      }
      railAirspace?.guide(this._horizonBarge.position,this._horizonBarge.rotation.y,'supply');
      if (isPlaying && playerPos) {
        const dist = BABYLON.Vector3.Distance(playerPos, this._horizonBarge.position);
        if (dist < 78 && this._supplyCooldown <= 0 && (!airLine || airLine.ledger.issueKit())) {
          this._supplyCooldown = 45;
          if (ship) {
            ship.hull = ship.maxHull || 100;
            if (typeof ship.torpedoes === 'number') ship.torpedoes = Math.max(ship.torpedoes, 4);
            if (typeof ship.missiles === 'number') ship.missiles = Math.max(ship.missiles, 8);
          }
          if (construction) {
            construction.addSalvage(35);
            construction.saveState?.();
          }
          audio?.playObjective?.();
          ui?.showToast?.('⚓ Дирижабль «Альбатрос»: борт отремонтирован, боезапас пополнен, +35 лома!', 4600);
        }
        if (this._airshipMarker && camera && dist < 1300) {
          const eng = this.scene.getEngine();
          const w = eng.getRenderWidth(), h = eng.getRenderHeight();
          const proj = BABYLON.Vector3.Project(
            this._horizonBarge.position.add(new BABYLON.Vector3(0, 14, 0)),
            BABYLON.Matrix.Identity(),
            this.scene.getTransformMatrix(),
            camera.viewport.toGlobal(w, h)
          );
          if (proj.z >= 0 && proj.z <= 1 && proj.x > 20 && proj.x < w - 20 && proj.y > 20 && proj.y < h - 20) {
            this._airshipMarker.style.display = 'block';
            this._airshipMarker.style.left = `${proj.x}px`;
            this._airshipMarker.style.top = `${proj.y}px`;
            this._airshipMarker.textContent = `⚓ «Альбатрос» · ${Math.round(dist)} м` + (airLine ? ` · комплектов: ${airLine.ledger.airshipKits}` : '');
          } else {
            this._airshipMarker.style.display = 'none';
          }
        } else if (this._airshipMarker) {
          this._airshipMarker.style.display = 'none';
        }
      } else if (this._airshipMarker) {
        this._airshipMarker.style.display = 'none';
      }
    }

    for (const bird of this.birds) {
      const angle = this.time * bird.speed * bird.dir + bird.phase;
      const rx = bird.radius;
      const rz = bird.radius * bird.eccentricity;
      const x = Math.cos(angle) * rx;
      const z = Math.sin(angle) * rz;
      const bobY = Math.sin(angle * 2.0 + bird.phase) * 4.2;

      bird.root.position.set(
        bird.center.x + x,
        bird.center.y + bobY,
        bird.center.z + z
      );

      // Tangent velocity vector so bird faces its exact flight direction (-Z forward)
      const vx = -Math.sin(angle) * rx * bird.dir;
      const vz = Math.cos(angle) * rz * bird.dir;
      bird.root.rotation.y = Math.atan2(-vx, -vz);
      bird.root.rotation.z = -bird.dir * 0.22 * (1.0 + 0.35 * Math.cos(angle * 2.0));
      bird.root.rotation.x = Math.cos(angle * 2.0 + bird.phase) * 0.08;

      // Alternate between rhythmic wing-flapping and thermal gliding
      const flapCycle = Math.sin(this.time * 0.85 + bird.phase * 1.3);
      const flapAmp = flapCycle > -0.25 ? 0.38 : 0.07;
      const flapWave = Math.sin(this.time * 5.4 + bird.phase * 2.1);
      const outerWave = Math.sin(this.time * 5.4 + bird.phase * 2.1 - 0.65);
      for (const wing of bird.wings) {
        wing.innerPivot.rotation.z = wing.side * flapWave * flapAmp;
        wing.outerPivot.rotation.z = wing.side * outerWave * (flapAmp * 0.85);
      }
    }
  }
}
