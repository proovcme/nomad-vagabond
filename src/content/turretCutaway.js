import {fittings,plaque} from '../props/shipInteriors.js';
import {watch} from './shipService.js';

const ink='#142937',blue='#285166',steel='#668796',light='#85a3a9',
  cream='#ffedcd',gold='#f1ab40',ochre='#d88c34',rust='#c94d2c',sea='#37898c';

const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{const u=clamp(t);return u*u*(3-2*u)};

function buildRound(kit,r,len,dir=1){
  // Painted artillery shell + brass driving band + cream ogive nose.
  const body=len*.62,nose=len*.38;
  kit.pipe([0,0,0],[dir*body,0,0],r,rust);
  kit.pipe([dir*body*.14,0,0],[dir*body*.28,0,0],r*1.08,gold);
  kit.pipe([dir*body,0,0],[dir*(body+nose*.58),0,0],r*.84,cream);
  kit.oval(dir*(body+nose*.64),0,0,nose*.72,r*1.52,r*1.52,cream);
}

function buildCharge(kit,r,len,dir=1){
  // Cordite propellant silk bag with ochre lacing bands.
  kit.pipe([0,0,0],[dir*len,0,0],r*.92,cream);
  for(const f of [.2,.5,.8])kit.pipe([dir*len*f,0,0],[dir*len*(f+.09),0,0],r*.98,ochre);
}

/**
 * Full 3D cutaway of a warship gun turret, barbette, handling room,
 * shell & charge magazines, and animated ammunition hoist + breech rammer.
 *
 * All geometry sits behind `zPlane` so it integrates cleanly with longitudinal
 * clipping planes and never Z-fights with the clipped exterior shell.
 */
export function buildTurretCutaway(root,k,spec,motions,crew){
  const scene=root.getScene(),B=BABYLON;
  const {box,bar,pipe,hoop,oval}=k;
  const {
    id='A',
    a,b,           // horizontal bay bounds [a, b] inside hull
    yLow,yDeck,    // magazine floor and hull deck ceiling
    turretX,       // centerline X of turret/barbette
    turretY,       // base Y of rotating gun house (above deck)
    turretW=12,    // interior width of gun house along X
    turretH=3.8,   // interior height of gun house
    barbetteR=5.2, // half-width of exposed barbette trunk
    zPlane=0,      // longitudinal cut plane Z for hull bay (0 for centreline)
    turretZ=null,  // optional separate cut plane Z for offset deck gun house (e.g. carrier bow turret)
    dir=-1,        // firing direction along X (-1 = bow/-X, +1 = stern/+X)
    calibre=1,     // visual scale factor (1 = 18-in battleship, 0.72 = 8-in cruiser, 0.48 = destroyer)
    phaseOffset=0, // stagger cycle across multiple turrets
    cycleSeconds=11,
    plaqueTitle='БАШНЯ ГК',
    hasCrew=true,
    externalRecoil=null // optional fn(recoilAmount01) synced with exterior barrels
  }=spec;

  const w=b-a,h=yDeck-yLow,cx=(a+b)/2;
  const u=Math.min(1,h/4,w/6);
  const depth=Math.min(2.2,Math.max(1.1,2.0*calibre));
  const backZ=zPlane-depth;
  const midZ=zPlane-depth*.52;
  const shaftX=turretX-dir*Math.min(w*.08,0.85*calibre);
  const shaftW=Math.max(1.25,2.2*calibre);
  const base=yLow+.18*u;

  // 1. Armored hull bay envelope (below yDeck)
  box(cx,yLow+h/2,backZ,w-.16,h-.16,.12,ink);
  for(const X of [a+.11,b-.11])box(X,yLow+h/2,zPlane-depth*.5,.18,h-.08,depth,steel);
  box(cx,yLow+.09*u,zPlane-depth*.5,w-.1,.18*u,depth,steel);
  // Deck ceiling split around the central barbette hoist trunk
  const trunkL=Math.max(a+.2,shaftX-shaftW*.55);
  const trunkR=Math.min(b-.2,shaftX+shaftW*.55);
  if(trunkL>a+.3)box((a+trunkL)/2,yDeck-.09*u,zPlane-depth*.5,trunkL-a,.17*u,depth,cream);
  if(b>trunkR+.3)box((trunkR+b)/2,yDeck-.09*u,zPlane-depth*.5,b-trunkR,.17*u,depth,cream);

  // Vertical web frames on the back armor wall
  for(let X=a+.9;X<b-.5;X+=Math.max(1.4,2.1*calibre)){
    box(X,yLow+h/2,backZ+.13,.09,h-.34,.12,blue);
  }

  // Decide tiers: 3 tiers for tall capital hulls (h >= 10), 2 tiers for cruiser/destroyer
  const threeTier=h>=10;
  const yMid1=threeTier?yLow+h*.34:yLow+h*.54;
  const yMid2=threeTier?yLow+h*.67:yDeck;

  // Helper to draw a split intermediate deck with hoist opening
  function splitDeck(Y){
    if(trunkL>a+.25){
      box((a+trunkL)/2,Y,zPlane-depth*.5,trunkL-a-.06,.16,depth-.08,blue);
      box((a+trunkL)/2,Y+.06,zPlane-.05,trunkL-a-.1,.07,.09,gold);
    }
    if(b>trunkR+.25){
      box((trunkR+b)/2,Y,zPlane-depth*.5,b-trunkR-.06,.16,depth-.08,blue);
      box((trunkR+b)/2,Y+.06,zPlane-.05,b-trunkR-.1,.07,.09,gold);
    }
  }

  // Helper to draw side access ladders
  function sideLadder(X,y0,y1){
    for(const dx of [-.24,.24])pipe([X+dx,y0,zPlane-.18],[X+dx,y1,zPlane-.18],.045*Math.max(.7,calibre),steel);
    const step=Math.max(.34,.48*calibre);
    for(let y=y0+step;y<y1-.2;y+=step)box(X,y,zPlane-.18,.52,.055,.06,gold);
  }

  // 2. Lower Tier: Shell Magazine (Снарядный погреб)
  const shellY0=base,shellY1=yMid1-.1;
  const shellH=shellY1-shellY0;
  const rShell=Math.min(.27*calibre,shellH*.085);
  const lShell=Math.min(1.18*calibre,shellH*.36);

  function fillShellRacks(x0,x1,y0,y1){
    const span=x1-x0;
    if(span<1.1)return;
    const rows=Math.max(1,Math.min(3,Math.floor((y1-y0)/(lShell*1.25+.35))));
    const rowH=(y1-y0-.25)/rows;
    const pitch=Math.max(rShell*2.65,.52*calibre);
    const count=Math.floor((span-.4)/pitch);
    for(let r=0;r<rows;r++){
      const shelfY=y0+.14+r*rowH;
      box((x0+x1)/2,shelfY,midZ,span-.18,.1,depth*.72,steel);
      // Rack stanchions
      for(const sx of [x0+.18,x1-.18])box(sx,shelfY+rowH*.45,midZ,.09,rowH*.86,.14,blue);
      for(let i=0;i<count;i++){
        const X=x0+.28+(i+.5)*(span-.56)/Math.max(1,count);
        const hS=Math.min(lShell,rowH*.78);
        // Standing artillery shell
        pipe([X,shelfY+.06,midZ],[X,shelfY+.06+hS*.62,midZ],rShell,rust);
        pipe([X,shelfY+.06+hS*.14,midZ],[X,shelfY+.06+hS*.26,midZ],rShell*1.09,gold);
        pipe([X,shelfY+.06+hS*.62,midZ],[X,shelfY+.06+hS*.88,midZ],rShell*.78,cream);
        oval(X,shelfY+.06+hS*.92,midZ,rShell*1.45,hS*.22,rShell*1.45,cream);
      }
    }
  }

  function fillChargeRacks(x0,x1,y0,y1){
    const span=x1-x0;
    if(span<1.1)return;
    const rows=Math.max(1,Math.min(3,Math.floor((y1-y0)/(rShell*3.4+.3))));
    const rowH=(y1-y0-.22)/rows;
    const cLen=Math.min(1.35*calibre,(span-.5)/Math.max(1,Math.floor((span-.4)/(1.5*calibre))));
    const cols=Math.max(1,Math.floor((span-.35)/(cLen+.24)));
    for(let r=0;r<rows;r++){
      const shelfY=y0+.14+r*rowH;
      box((x0+x1)/2,shelfY,midZ,span-.18,.1,depth*.7,steel);
      for(let i=0;i<cols;i++){
        const X=x0+.26+(i+.5)*(span-.52)/cols;
        const cY=shelfY+rowH*.42;
        const cr=Math.min(rShell*1.08,rowH*.28);
        const half=Math.min(cLen*.42,(span-.6)/(cols*2.3));
        pipe([X-half,cY,midZ],[X+half,cY,midZ],cr,cream);
        for(const f of [-.55,0,.55])pipe([X+f*half-.05,cY,midZ],[X+f*half+.05,cY,midZ],cr*1.07,ochre);
        // Brass rack clips
        for(const s of [-1,1])box(X+s*half*.65,shelfY+rowH*.22,midZ,.07,rowH*.32,cr*1.6,gold);
      }
    }
  }

  splitDeck(yMid1);
  if(threeTier){
    // Bottom tier: shells on both sides of the hoist
    fillShellRacks(a+.32,trunkL-.28,shellY0,shellY1-.35);
    fillShellRacks(trunkR+.28,b-.32,shellY0,shellY1-.35);
    // Overhead shell-handling rail
    box((a+trunkL)/2,shellY1-.22,midZ,trunkL-a-.4,.12,.14,gold);
    box((trunkR+b)/2,shellY1-.22,midZ,b-trunkR-.4,.12,.14,gold);

    // Middle tier: powder/charge magazine
    splitDeck(yMid2);
    const chY0=yMid1+.1,chY1=yMid2-.12;
    fillChargeRacks(a+.32,trunkL-.28,chY0,chY1-.32);
    fillChargeRacks(trunkR+.28,b-.32,chY0,chY1-.32);
    // Red flash-tight transfer scuttles on hoist trunk
    for(const sx of [trunkL-.08,trunkR+.08]){
      box(sx,chY0+(chY1-chY0)*.42,zPlane-.28,.16,(chY1-chY0)*.48,.52,rust);
      box(sx,chY0+(chY1-chY0)*.42,zPlane-.12,.22,.16,.12,gold);
    }

    // Upper tier: Handling / working chamber (Перегрузочное отделение)
    const wkY0=yMid2+.1,wkY1=yDeck-.14;
    // Hydraulic accumulators on the left, transfer console & pipes on the right
    if(trunkL-a>2.2){
      const hx=(a+trunkL)/2;
      for(const dx of [-.65,.65]){
        pipe([hx+dx*calibre,wkY0+.15,midZ],[hx+dx*calibre,wkY1-.35,midZ],.34*calibre,sea);
        hoop(hx+dx*calibre,wkY0+(wkY1-wkY0)*.5,midZ,.74*calibre,.08*calibre,gold,'y');
      }
      pipe([hx-.65*calibre,wkY1-.45,midZ],[trunkL,wkY1-.45,midZ],.09*calibre,gold);
    }
    if(b-trunkR>2.2){
      const rx=(trunkR+b)/2;
      box(rx,wkY0+.75*calibre,midZ,Math.min(2.2,b-trunkR-.9),1.2*calibre,.7*calibre,blue);
      hoop(rx,wkY0+1.15*calibre,zPlane-.28,.55*calibre,.07*calibre,gold,'z');
      // Brass pressure gauge
      oval(rx,wkY0+1.75*calibre,midZ,.45*calibre,.45*calibre,.1,cream);
    }
    // Roller-path collar right under deck
    box(turretX,wkY1-.14,zPlane-depth*.42,Math.min(w-.6,barbetteR*1.95),.26,depth*.84,light);
    for(let rx=turretX-barbetteR*.85;rx<=turretX+barbetteR*.85;rx+=.85*calibre){
      if(rx>a+.3&&rx<b-.3)box(rx,wkY1-.14,zPlane-.06,.32*calibre,.16,.1,gold);
    }
    if(hasCrew&&b-trunkR>2.8&&crew){
      crew.push(watch(root,trunkR+.65,b-.75,wkY0+.06,zPlane-.22,'mechanic',(id.charCodeAt(0)%5)));
    }
  }else{
    // 2-tier layout (cruiser / carrier / destroyer):
    // Lower tier: shells on left, charges on right
    fillShellRacks(a+.28,trunkL-.24,shellY0,shellY1-.24);
    fillChargeRacks(trunkR+.24,b-.28,shellY0,shellY1-.24);
    // Upper tier: handling room + roller ring + hydraulics
    const wkY0=yMid1+.1,wkY1=yDeck-.14;
    if(trunkL-a>1.4){
      const hx=(a+trunkL)/2;
      pipe([hx,wkY0+.15,midZ],[hx,wkY1-.35,midZ],.3*calibre,sea);
      hoop(hx,wkY0+(wkY1-wkY0)*.5,midZ,.66*calibre,.07*calibre,gold,'y');
    }
    if(b-trunkR>1.4){
      const rx=(trunkR+b)/2;
      box(rx,wkY0+.55*calibre,midZ,Math.min(1.6,b-trunkR-.6),.9*calibre,.55*calibre,blue);
      hoop(rx,wkY0+.88*calibre,zPlane-.24,.44*calibre,.06*calibre,gold,'z');
    }
    box(turretX,wkY1-.12,zPlane-depth*.42,Math.min(w-.5,barbetteR*1.85),.22,depth*.8,light);
    if(hasCrew&&b-trunkR>2.4&&crew){
      crew.push(watch(root,trunkR+.5,b-.6,wkY0+.05,zPlane-.2,'mechanic',(id.charCodeAt(0)%5)));
    }
  }

  // Side access ladder along the far bulkhead
  if(w>5)sideLadder(a+.55,base,yDeck-.2);

  // 3. Exposed Barbette Interior (between yDeck and turretY, if any)
  if(turretY>yDeck+.18){
    const bh=turretY-yDeck;
    const bw=Math.min(w-.3,barbetteR*1.92);
    box(turretX,yDeck+bh/2,backZ+.16,bw,bh,.14,ink);
    for(const sx of [turretX-bw/2+.12,turretX+bw/2-.12]){
      box(sx,yDeck+bh/2,zPlane-depth*.45,.22,bh,depth*.88,steel);
    }
    // Horizontal ring stiffeners inside the exposed barbette
    const rings=Math.max(1,Math.floor(bh/1.4));
    for(let i=1;i<=rings;i++){
      const ry=yDeck+bh*i/(rings+1);
      box(turretX,ry,backZ+.28,bw-.3,.12,.22,blue);
    }
    // Turret training gear ring right beneath the gun house floor
    box(turretX,turretY-.12,zPlane-depth*.42,bw-.1,.24,depth*.85,gold);
  }

  // 4. Central Ammunition Hoist Shaft (runs unbroken from magazine floor to gun house!)
  const breechY=turretY+turretH*.57;
  const shaftTop=breechY-.18*calibre;
  const shaftH=shaftTop-base;
  // Back plate of hoist trunk
  box(shaftX,base+shaftH/2,zPlane-.52,shaftW,.01+shaftH,.1,ink);
  // Twin vertical guide rails with brass rack teeth
  for(const s of [-1,1]){
    const rx=shaftX+s*(shaftW*.44);
    box(rx,base+shaftH/2,zPlane-.28,.13*Math.max(.7,calibre),shaftH,.26,steel);
    box(rx,base+shaftH/2,zPlane-.13,.06*Math.max(.7,calibre),shaftH,.08,gold);
  }
  // Hoist cable pulley at top
  hoop(shaftX,shaftTop+.12,zPlane-.34,.42*calibre,.07*calibre,gold,'z');

  // 5. Cutaway Gun House Interior (Боевое отделение — sits inside clipped turret shell)
  const gz=turretZ??zPlane;
  const ghBackZ=gz-Math.min(depth*.85,1.55*calibre);
  const ghFloorY=turretY+.12;
  const ghRoofY=turretY+turretH-.16;
  // Gun house floor & rear armor lining
  box(turretX,ghFloorY,gz-depth*.44,turretW*.88,.18,depth*.86,steel);
  box(turretX,ghFloorY+.07,gz-.05,turretW*.86,.08,.09,gold);
  box(turretX,turretY+turretH*.48,ghBackZ,turretW*.84,turretH*.84,.12,ink);
  // Roof beam & sighting optics hood inside gun house
  box(turretX,ghRoofY,gz-depth*.42,turretW*.76,.14,depth*.76,blue);
  // Trunnion cheeks (gun mount pillars bolted to turret floor)
  const trunnionX=turretX+dir*turretW*.18;
  const trunnionH=breechY-ghFloorY;
  box(trunnionX,ghFloorY+trunnionH*.48,gz-.52,.85*calibre,trunnionH*.92,.62*calibre,blue);
  oval(trunnionX,breechY,gz-.22,.56*calibre,.56*calibre,.26*calibre,gold);
  // Elevating gear arc & handwheel below the breech
  hoop(trunnionX-dir*.95*calibre,breechY-.55*calibre,gz-.42,1.15*calibre,.12*calibre,gold,'z');
  hoop(trunnionX-dir*1.45*calibre,ghFloorY+.72*calibre,gz-.24,.58*calibre,.07*calibre,cream,'z');

  // Animated Breech & Recoil Cradle (moves backward along -dir on firing)
  const breechNode=new B.TransformNode('Turret breech '+id,scene);
  breechNode.parent=root;
  breechNode.position.set(trunnionX,breechY,gz-.36);
  const bk=fittings(scene,breechNode,'Breech assembly '+id);
  const breechLen=Math.min(turretW*.36,3.4*calibre);
  const breechR=.48*calibre;
  // Main gun cradle + breech ring
  bk.pipe([-dir*breechLen*.45,0,0],[dir*breechLen*.55,0,0],breechR,steel);
  bk.box(-dir*breechLen*.36,0,0,.62*calibre,breechR*2.35,breechR*2.1,blue);
  bk.hoop(-dir*breechLen*.46,0,0,breechR*2.15,.11*calibre,gold,'x');
  // Twin hydraulic recoil & recuperator cylinders above/below cradle
  for(const dy of [breechR*1.32,-breechR*1.28]){
    bk.pipe([-dir*breechLen*.38,dy,.06],[dir*breechLen*.52,dy,.06],breechR*.36,blue);
    bk.pipe([-dir*breechLen*.48,dy,.06],[dir*breechLen*.62,dy,.06],breechR*.18,gold);
  }
  bk.finish();

  // Animated Breech Block (slides down/open for loading, closes before firing)
  const blockNode=new B.TransformNode('Breech block '+id,scene);
  blockNode.parent=breechNode;
  const bl=fittings(scene,blockNode,'Breech block '+id);
  bl.box(-dir*(breechLen*.52),0,0,.32*calibre,breechR*1.85,breechR*1.65,gold);
  bl.box(-dir*(breechLen*.62),0,.08,.12*calibre,breechR*1.2,.14*calibre,rust);
  bl.finish();

  // Breech firing glow indicator (brief warm flash inside recoil housing on shot)
  const glowNode=new B.TransformNode('Firing flash '+id,scene);
  glowNode.parent=breechNode;
  const gl=fittings(scene,glowNode,'Firing flash '+id);
  gl.oval(dir*breechLen*.45,0,.18,.9*calibre,.65*calibre,.45*calibre,gold);
  gl.finish();
  glowNode.setEnabled(false);

  // Rear Rammer Housing + Animated Telescoping Rammer Rod
  const rammerRearX=turretX-dir*turretW*.36;
  box(rammerRearX,breechY,gz-.38,.75*calibre,.85*calibre,.65*calibre,blue);
  hoop(rammerRearX,breechY,gz-.18,.48*calibre,.08*calibre,gold,'z');
  const rammerNode=new B.TransformNode('Turret rammer '+id,scene);
  rammerNode.parent=root;
  rammerNode.position.set(rammerRearX,breechY,gz-.32);
  const rk=fittings(scene,rammerNode,'Rammer rod '+id);
  const rammerLen=Math.abs((trunnionX-dir*breechLen*.42)-rammerRearX);
  rk.pipe([0,0,0],[dir*rammerLen*.55,0,0],.12*calibre,gold);
  rk.box(dir*rammerLen*.56,0,0,.22*calibre,.46*calibre,.36*calibre,cream);
  rk.finish();

  // 6. Animated Hoist Cage + Shell & Propellant Charge
  const cageNode=new B.TransformNode('Ammunition hoist '+id,scene);
  cageNode.parent=root;
  const cageStartY=base+.45*calibre;
  const cageTopY=breechY-.18*calibre;
  cageNode.position.set(shaftX,cageStartY,zPlane-.24);
  const ck=fittings(scene,cageNode,'Hoist cage '+id);
  ck.box(0,-.14*calibre,0,shaftW*.74,.16*calibre,.58*calibre,ink);
  ck.box(0,-.04*calibre,0,shaftW*.7,.08*calibre,.56*calibre,gold);
  for(const s of [-1,1])ck.box(s*shaftW*.33,.32*calibre,0,.09*calibre,.92*calibre,.44*calibre,steel);
  ck.finish();

  // The shell + charge travelling in the hoist, then pushed horizontally into the breech!
  const roundNode=new B.TransformNode('Live round '+id,scene);
  roundNode.parent=root;
  const rnd=fittings(scene,roundNode,'Shell and charge '+id);
  const rRnd=Math.min(.24*calibre,breechR*.56);
  const lRnd=Math.min(1.15*calibre,breechLen*.42);
  buildRound(rnd,rRnd,lRnd,dir);
  // Charge sits right behind the shell when horizontal, or beside it
  const chOffset=-dir*(lRnd*.56);
  buildCharge(rnd,rRnd*.9,lRnd*.48,-dir);
  rnd.finish();
  void chOffset;

  // Plaques (kept clear of the hoist rails and roller-path collar)
  if(w>=5){
    const lh=Math.min(.72,h*.072,w*.068);
    const leftW=trunkL-a-.4,rightW=b-trunkR-.4;
    const labelX=leftW>=rightW?(a+trunkL)/2:(trunkR+b)/2;
    const labelMaxW=Math.max(leftW,rightW)*.92;
    if(threeTier){
      if(labelMaxW>2.4){
        plaque(scene,root,'Shell mag '+id,'СНАРЯДЫ',[labelX,yMid1-.22-lh*.5,zPlane-.04],0,Math.min(labelMaxW,lh*5.4),lh);
        plaque(scene,root,'Charge mag '+id,'ЗАРЯДЫ',[labelX,yMid2-.22-lh*.5,zPlane-.04],0,Math.min(labelMaxW,lh*5.0),lh);
      }
    }else if(labelMaxW>2.2){
      plaque(scene,root,'Mag '+id,'ПОГРЕБ',[labelX,yMid1-.22-lh*.5,zPlane-.04],0,Math.min(labelMaxW,lh*4.8),lh);
    }
    const th=Math.min(.72,turretH*.2,turretW*.072);
    if(labelMaxW>2.4){
      plaque(scene,root,'Turret '+id,plaqueTitle,[labelX,yDeck-.46-th*.5,zPlane-.04],0,Math.min(labelMaxW,th*5.8),th);
    }
  }

  // 7. Continuous & Sync-able Loading + Firing Cycle
  const recoilDist=Math.min(1.25*calibre,turretW*.12);
  let overridePhase=null;

  function applyPhase(p){
    // 0.00..0.12: load at magazine bottom
    // 0.12..0.46: hoist ascends to breech
    // 0.46..0.64: rammer pushes round into open breech, then retracts
    // 0.64..0.72: breech closes
    // 0.72..0.84: firing recoil & recovery
    // 0.80..0.98: empty hoist descends to magazine
    const ascend=ease((p-.12)/.34);
    const descend=ease((p-.80)/.18);
    const lift=ascend*(1-descend);
    const cageY=cageStartY+(cageTopY-cageStartY)*lift;
    cageNode.position.y=cageY;

    // Breech block: open from 0.36..0.65, closed otherwise
    const openIn=ease((p-.36)/.08);
    const closeOut=ease((p-.65)/.07);
    const openAmount=openIn*(1-closeOut);
    blockNode.position.y=-openAmount*breechR*1.65;

    // Rammer: extends 0.48..0.57, retracts 0.57..0.65
    const ramOut=ease((p-.48)/.09);
    const ramBack=ease((p-.57)/.08);
    const ram=ramOut*(1-ramBack);
    rammerNode.position.x=rammerRearX+dir*ram*(rammerLen*.58);

    // Round visibility & position
    const loaded=p>=.57;
    roundNode.setEnabled(!loaded);
    if(!loaded){
      const push=ease((p-.48)/.09);
      const rx=shaftX+dir*push*Math.abs(trunnionX-shaftX);
      const ry=p<.46?cageY+.24*calibre:breechY;
      const rz=p<.46?zPlane-.24:gz-.24;
      // Rotate from upright-ish in hoist to horizontal at breech
      const tilt=ease((p-.40)/.08);
      roundNode.position.set(rx,ry,rz);
      roundNode.rotation.z=(1-tilt)*(dir<0?-Math.PI*.5:Math.PI*.5);
    }

    // Recoil on shot (0.73..0.84)
    let kick=0;
    if(p>=.73&&p<.84){
      const s=(p-.73)/.11;
      kick=s<.22?ease(s/.22):1-ease((s-.22)/.78);
    }
    breechNode.position.x=trunnionX-dir*kick*recoilDist;
    glowNode.setEnabled(p>=.73&&p<.765);
    externalRecoil?.(kick);
  }

  applyPhase(phaseOffset%1);
  motions.push(t=>{
    const p=overridePhase!=null?overridePhase:((t/cycleSeconds+phaseOffset)%1);
    applyPhase(p);
  });

  return {
    setOverride(p){overridePhase=p;if(p!=null)applyPhase(p)},
    applyPhase,
    breechNode,
    cageNode,
    roundNode
  };
}

/**
 * Compact cutaway gun house (breech, recoil cylinders, rammer, short hoist feed)
 * for superfiring turrets perched above deckhouses (e.g. Destroyer B & X).
 */
export function buildGunHouse(root,k,spec,motions){
  const scene=root.getScene(),B=BABYLON;
  const {box,pipe,hoop,oval}=k;
  const {id='B',turretX,turretY,turretW=4.3,turretH=2.05,zPlane=0,dir=-1,calibre=.48,phaseOffset=.25,cycleSeconds=11}=spec;
  const depth=Math.min(1.6,Math.max(.9,1.8*calibre));
  const breechY=turretY+turretH*.57;
  const ghFloorY=turretY+.1;
  box(turretX,ghFloorY,zPlane-depth*.42,turretW*.86,.16,depth*.82,steel);
  box(turretX,ghFloorY+.06,zPlane-.05,turretW*.84,.07,.08,gold);
  box(turretX,turretY+turretH*.48,zPlane-depth*.82,turretW*.82,turretH*.82,.1,ink);
  const trunnionX=turretX+dir*turretW*.18;
  box(trunnionX,ghFloorY+(breechY-ghFloorY)*.48,zPlane-.46,.78*calibre,(breechY-ghFloorY)*.9,.52*calibre,blue);
  oval(trunnionX,breechY,zPlane-.2,.52*calibre,.52*calibre,.22*calibre,gold);
  hoop(trunnionX-dir*.88*calibre,breechY-.5*calibre,zPlane-.38,1.05*calibre,.11*calibre,gold,'z');
  const breechNode=new B.TransformNode('GunHouse breech '+id,scene);
  breechNode.parent=root;breechNode.position.set(trunnionX,breechY,zPlane-.32);
  const bk=fittings(scene,breechNode,'GunHouse breech '+id);
  const breechLen=Math.min(turretW*.36,3.2*calibre),breechR=.46*calibre;
  bk.pipe([-dir*breechLen*.45,0,0],[dir*breechLen*.55,0,0],breechR,steel);
  bk.box(-dir*breechLen*.36,0,0,.58*calibre,breechR*2.25,breechR*2.0,blue);
  bk.hoop(-dir*breechLen*.46,0,0,breechR*2.05,.1*calibre,gold,'x');
  for(const dy of [breechR*1.28,-breechR*1.24]){
    bk.pipe([-dir*breechLen*.36,dy,.05],[dir*breechLen*.5,dy,.05],breechR*.34,blue);
    bk.pipe([-dir*breechLen*.46,dy,.05],[dir*breechLen*.6,dy,.05],breechR*.17,gold);
  }
  bk.finish();
  const rammerRearX=turretX-dir*turretW*.36;
  box(rammerRearX,breechY,zPlane-.34,.68*calibre,.78*calibre,.56*calibre,blue);
  const rammerNode=new B.TransformNode('GunHouse rammer '+id,scene);
  rammerNode.parent=root;rammerNode.position.set(rammerRearX,breechY,zPlane-.28);
  const rk=fittings(scene,rammerNode,'GunHouse rammer '+id);
  const rammerLen=Math.abs((trunnionX-dir*breechLen*.42)-rammerRearX);
  rk.pipe([0,0,0],[dir*rammerLen*.55,0,0],.11*calibre,gold);
  rk.box(dir*rammerLen*.56,0,0,.2*calibre,.42*calibre,.32*calibre,cream);
  rk.finish();
  const roundNode=new B.TransformNode('GunHouse round '+id,scene);
  roundNode.parent=root;
  const rnd=fittings(scene,roundNode,'GunHouse round '+id);
  buildRound(rnd,.22*calibre,1.0*calibre,dir);
  rnd.finish();
  const recoilDist=Math.min(1.1*calibre,turretW*.12);
  motions.push(t=>{
    const p=(t/cycleSeconds+phaseOffset)%1;
    const ram=ease((p-.48)/.09)*(1-ease((p-.57)/.08));
    rammerNode.position.x=rammerRearX+dir*ram*(rammerLen*.56);
    const loaded=p>=.57;
    roundNode.setEnabled(!loaded&&p>=.35);
    if(!loaded){
      const lift=ease((p-.35)/.12),push=ease((p-.48)/.09);
      roundNode.position.set(turretX-dir*.35*calibre+dir*push*Math.abs(trunnionX-turretX),ghFloorY+.25+(breechY-ghFloorY-.25)*lift,zPlane-.22);
    }
    let kick=0;
    if(p>=.73&&p<.84){const s=(p-.73)/.11;kick=s<.22?ease(s/.22):1-ease((s-.22)/.78)}
    breechNode.position.x=trunnionX-dir*kick*recoilDist;
  });
}
