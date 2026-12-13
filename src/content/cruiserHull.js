import {buildStern} from './cruiserStern.js';
import {fittings,plaque} from '../props/shipInteriors.js';
import {installLiftPropellers} from '../props/liftPropellers.js';

export const galleries=Array.from({length:3},(_,j)=>({
  x:-13.63+j*.15,y:10.51+2.42*j,w:13.42-j*.72,
}));
export const deck=10.22, hangar=3.38, liftX=-27, cargoX=24;
export const cargoZ=-7.7;
export const wells=[[liftX,13,0,11.7],[cargoX,4.2,cargoZ,3.2]];
const ink='#152e3f',navy='#214661',blue='#35607b',steel='#658598',cream='#ffe2a1',
  ochre='#e8972d',red='#bc3924',wood='#ae7040',teal='#1c4855',black='#14232f';

// Fair curves sampled from the profile and plan on S-511-4. Local -X is
// forward, the hangar sole is the datum shared with the playable ship.
// Each station has x, half breadth, sheer, bottom and bilge breadth.
const stations=[
  [-112,.09,6.85,6.73,.02],[-111.3,.96,6.7,2.4,.15],[-110.3,1.35,6.57,-1.7,.35],
  [-110,1.5,6.51,-8.92,.47],[-108,1.94,6.35,-9.41,.7],[-103,2.66,5.81,-9.55,1.05],
  [-95,3.8,5.07,-9.6,1.9],[-86,5.04,4.54,-9.6,3.1],[-75,6.71,4,-9.6,4.65],
  [-65,8.48,3.63,-9.6,6.44],[-52,10.48,3.38,-9.6,8.27],[-41,11.8,3.38,-9.6,9.12],
  [-21,12.25,3.38,-9.6,9.43],[8,12.25,3.38,-9.6,9.5],[29,11.98,3.38,-9.6,9.34],
  [48,11.6,3.38,-9.6,8.4],[53,11.49,3.38,-8.8,7.74],[61,11.33,3.38,-6.18,6.77],
  [71,11.1,3.38,-4.25,5.4],[84.7,10.85,3.38,-1.96,2.56],[85.8,10.74,3.38,2.9,1.3]
];

export function atlasHull(scene,ship,{stairs=false}={}){
  const B=BABYLON,V=B.Vector3,root=ship.group;
  const outer=new B.TransformNode('Removable plating',scene);outer.parent=root;
  const k=fittings(scene,outer,'Hull trim');
  const {box,bar,pipe}=k;
  // Closed ribbons share identical station edges all around the hull.
  function skin(name,rows,color,parent=outer){
    const m=B.MeshBuilder.CreateRibbon(name,{pathArray:rows.map(r=>r.map(p=>V.FromArray(p))),sideOrientation:B.Mesh.DOUBLESIDE},scene);
    const mat=new B.PBRMaterial(name+' paint',scene);
    mat.albedoColor=B.Color3.FromHexString(color).toLinearSpace();
    mat.metallic=.1;mat.roughness=.81;m.material=mat;m.parent=parent;
    return m;
  }
  // Cap the two narrow ends where the centre plane cuts the skin.
  const ends=new B.TransformNode('Sawn peaks',scene);ends.parent=root;
  for(const rows of [stations.slice(0,9),[[82,0,3.38,-2.41],...stations.slice(-2)]]){
    const edge=f=>rows.map(([x,,y,b])=>[x,b+(y-b)*f,-.67]);
    skin('Peak frame',[edge(0),edge(.075)],'#893729',ends);
    skin('Peak ceiling',[edge(.075),edge(.98)],'#213e4d',ends);
    skin('Sawn deck',[edge(.98),edge(1)],cream,ends);
    const web=fittings(scene,ends,'Fore and aft framing');
    for(let i=1;i<rows.length;i++){
      const [x,,top,bottom]=rows[i-1],[x1,,top1,bottom1]=rows[i];
      const count=Math.ceil((x1-x)/1.53);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count,h=top+(top1-top)*t,k=bottom+(bottom1-bottom)*t;
        web.box(x+t*(x1-x),(h+k)*.5,-.058,.11,(h-k)*.93,.057,steel);
      }
      for(const f of [.09,.42,.71,.96]){
        web.bar([x,bottom+(top-bottom)*f,-.072],[x1,bottom1+(top1-bottom1)*f,-.072],.069,f===.09?ochre:steel);
      }
    }
    if(rows[0][0]<0){
      for(const y of [-7.93,-4.73,-.93,2.38]){
        web.box(-92.42,y,-.235,34.84,.22,.35,ink);
        web.box(-92.42,y+.061,-.053,34.8,.079,.082,cream);
      }
      for(const x of [-106,-99,-92,-85,-78]){
        web.box(x,-2.36,-.227,.25,12.58,.29,steel);
        for(const y of [-7.78,-4.58,-.78,2.55]){
          web.bar([x,y,-.138],[x+1.23,y+1.18,-.138],.084,steel);
          web.pipe([x,y+.56,-.075],[x,y+.56,-.012],.073,cream);
        }
      }
    }
    web.finish();
  }
  const chine=(s,h,w)=>s.map(([x,z,y,b,r])=>[x,b+(y-b)*h,z*w+r*(1-w)]);
  const mirror=path=>path.map(([x,y,z])=>[x,y,-z]);
  const top=chine(stations,1,1);
  const bottom=stations.map(([x,,y,b,r])=>[x,b,.49*r]);
  const stem=chine(stations,.75,.49);
  const belt=chine(stations,.43,.08);
  const boot=chine(stations,.395,.065);
  const bilge=chine(stations,.19,.015);
  const keel=stations.map(([x,,y,b,r])=>[x,b+(y-b)*.048,.82*r]);
  // Print the glazing on the shell itself. UVs follow the rising sheer so
  // the brass rims cannot separate from the plating, even at grazing angles.
  const tw=Math.min(8192,scene.getEngine().getCaps().maxTextureSize||4096),th=256;
  const ports=new B.DynamicTexture('Painted scuttles',{width:tw,height:th},scene,true);
  const g=ports.getContext();
  g.fillStyle=blue;g.fillRect(0,0,tw,th);
  g.scale(tw/200,th/6);
  for(let x=-104;x<82;x+=2.13){
    for(const [r,c] of [[.224,'#b99958'],[.182,'#102937']]){
      g.fillStyle=c;g.beginPath();g.arc(x+113,1.42,r,0,Math.PI*2);g.fill();
    }
    g.fillStyle='#849fa2';g.fillRect(x+112.89,1.31,.17,.052);
  }
  ports.update();ports.anisotropicFilteringLevel=8;
  ports.wrapU=ports.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  for(const path of [p=>p,mirror]){
    const side=skin('Freeboard',[path(top),path(stem)],'#ffffff');
    const uv=[...top,...stem].flatMap(([x,y],i)=>[(x+113)/200,1-(top[i%top.length][1]-y)/6]);
    side.setVerticesData(B.VertexBuffer.UVKind,uv.concat(uv));
    side.material.albedoTexture=ports;
    skin('Midbody',[path(stem),path(belt)],navy);
    skin('Boot stripe',[path(belt),path(boot)],cream);
    skin('Antifouling',[path(boot),path(bilge),path(keel),path(bottom)],red);
  }
  skin('Flat keel',[bottom,mirror(bottom)],'#792e29');
  // The aft run rises well above the deep, narrow rudder.
  const fin=[ [71,-3.69],[71.42,-9.54],[77.55,-9.54],[77.88,-7.14],
    [74.18,-6.57],[74.18,-3.21],[71,-3.69] ];
  const rim=fin.map(([x,y])=>[x,y,.27]);
  skin('Rudder edge',[rim,mirror(rim)],'#822e29');
  for(const path of [rim,mirror(rim)])
    skin('Rudder face',[path,path.map(([, ,z])=>[72.1,-7.42,z])],red);
  pipe([73.12,-6.72,0],[73.12,-2.82,0],.37,'#812f2b');
  for(const i of [0,stations.length-1]){
    const end=[top,stem,belt,boot,bilge,keel,bottom].map(r=>r[i]);
    skin('Transom',[end,mirror(end)],navy);
  }
  skin('Foredeck',[top.slice(0,12),mirror(top.slice(0,12))],wood);
  // Both planes stop at the lift wells. The tray sits below hangar
  // level so a descending car never competes with the floor beneath.
  const sides=top.slice(11);
  const inner=sides.map(([x,y])=>[x,y,9.5]);
  skin('Side deck',[sides,inner],steel);
  skin('Side deck opposite',[mirror(inner),mirror(sides)],steel);
  function slabs(a,b,span,emit,holes=wells){
    for(const [x,w,z,d] of holes){
      const l=x-w/2,r=x+w/2;
      emit(a,l,-span,span);
      emit(l,r,-span,z-d/2);emit(l,r,z+d/2,span);
      a=r;
    }
    emit(a,b,-span,span);
  }
  slabs(-41,85.71,9.5,(a,b,c,d)=>box((a+b)/2,hangar-.23,(c+d)/2,b-a,.46,d-c,steel));
  for(const [x,w,z,d] of wells)box(x,hangar-.735,z,w,.17,d,ink);
  const line=(path,r,c)=>{for(let i=1;i<path.length;i++)pipe(path[i-1],path[i],r,c)};
  for(const side of [-1,1]){
    const edge=top.map(([x,y,z])=>[x,y,z*side]);
    line(edge,.15,cream);
    for(let i=1;i<edge.length;i++){
      const a=V.FromArray(edge[i-1]),b=V.FromArray(edge[i]);
      const n=Math.ceil((b.x-a.x)/2.13);
      for(let j=0;j<n;j++){
        const {x,y,z}=V.Lerp(a,b,(j+.5)/n);
        if(x<-106||x>83)continue;
        pipe([x,y-.095,z],[x,y+.84,z],.042,steel);
      }
    }
    for(const dy of [.4,.82])line(edge.map(([x,y,z])=>[x,y+dy,z]),.04,cream);
    // Recessed gallery below the outboard deck edge.
    const z=side*9.07;
    box(21.54,6.37,z,126.7,6.14,.26,navy);
    box(21.54,8.59,z+side*.17,126.7,.91,.16,black);
    box(21.54,7.66,z+side*.26,126.7,.16,.41,ochre);
    for(let j=0;j<31;j++){
      const x=-40+j*4.1;
      box(x,6.51,z+side*.22,.19,6.21,.31,steel);
      bar([x,7.71,z],[x,9.54,12.36*side],.12,steel);
      for(let u=0;u<3;u++)box(x+.67+u*1.22,8.56,z+side*.27,1.06,.55,.09,(u+j)%7?steel:cream);
      if(j%4===0){
        box(x+1.93,5.41,z+side*.23,3.36,3.97,.14,ink);
        for(let l=0;l<7;l++)box(x+1.93,3.86+l*.49,z+side*.35,3.24,.39,.1,blue);
      }
    }
  }
  box(84.94,6.51,0,.37,6.08,18.63,navy);
  box(-41.92,6.49,0,.4,6.33,18.62,blue);
  // Raised break between the open foredeck and the front of the hangar.
  box(-47.51,4.43,0,10.74,2.34,13.2,blue);
  box(-47.51,5.69,0,10.81,.18,13.46,wood);
  for(const side of [-1,1]){
    box(-47.51,5.58,side*6.66,10.75,.09,.13,cream);
    for(let i=0;i<5;i++){
      const x=-51.95+2.18*i;
      box(x,4.48,side*6.62,1.45,.65,.056,ink);
      box(x,4.85,side*6.66,1.58,.09,.16,steel);
    }
  }
  // Open the two real lift wells, including the painted surface.
  slabs(-42,86.8,12.7,(a,b,c,d)=>{
    box((a+b)/2,deck-.546,(c+d)/2,b-a,.748,d-c,navy);
    box((a+b)/2,deck-.086,(c+d)/2,b-a,.172,d-c,'#495d68');
  },stairs?[wells[0],[.5,11,7.3,2.4],wells[1]]:wells);
  for(const s of [-1,1]){
    for(const [a,b] of s<0?[[-41.9,21.9],[26.1,86.7]]:stairs?[[-41.9,-9.6],[-6.4,-5.1],[6.1,86.7]]:[[-41.9,86.7]])
      box((a+b)/2,deck+.024,s*7.42,b-a,.048,.16,cream);
    box(22.4,deck-.18,s*12.69,128.56,.22,.11,ochre);
    for(let x=-41;x<86;x+=2)box(x,deck+.018,s*11.8,.17,.036,1.25,cream);
    for(const x of [48,52,56,60,64,68])box(x,deck+.034,s*3.65,.098,.08,7.3,black);
  }
  for(let x=-40;x<80;x+=4)if((x<-34||x>-20)&&!(x>=48&&x<=68))box(x,deck+.035,0,2,.07,.19,cream);
  for(let i=-4;i<=4;i++)box(83,deck+.04,i*1.48,4.83,.08,.72,cream);
  // Teak seams run along the sheer. A raised lip collects the handrail.
  for(let i=1;i<11;i++){
    const [a,za,ya]=stations[i-1],[b,zb,yb]=stations[i];
    for(let z=.245;z<za-.18;z+=.49)for(const side of [1,-1])
      bar([a,ya+.006,z*side],[b,yb+.006,z*side],.039,'#764c39');
  }
  for(const s of [-1,1]){
    for(const x of [-40,30,74]){
      box(x,5.77,s*10.41,6.6,.21,2.1,steel);
      for(const q of [-1,1]){
        bar([x+2.42*q,5.8,s*9.3],[x+2.42*q,4,s*11.18],.096,cream);
        pipe([x+3.1*q,5.85,s*11.28],[x+3.1*q,6.76,s*11.28],.059,ochre);
      }
      pipe([x-3.1,6.74,s*11.28],[x+3.1,6.74,s*11.28],.064,cream);
    }
    for(const x of [-34,-26,13,22,55,66]){
      box(x,4.61,s*10.33,6.21,.86,1.76,cream);
      box(x,5.06,s*10.33,6.34,.14,1.83,red);
      box(x,5.17,s*10.33,5.77,.12,1.4,wood);
      for(const u of [-2.46,2.46]){
        bar([x+u,3.54,s*10.32],[x+u,6.68,s*9.5],.1,steel);
        bar([x+u,6.65,s*9.5],[x+u,6.7,s*10.61],.094,steel);
        pipe([x+u,6.7,s*10.59],[x+u,5.12,s*10.59],.046,ink);
      }
    }
  }
  k.finish();
  // A single short island, with a paired uptake within a common casing.
  const island=new B.TransformNode('Island',root.getScene());island.parent=root;
  const t=fittings(scene,island,'Bridge wings');
  function terrace(x,y,w,d,h,c){
    t.rounded(x,y,-10.64,w,h,d,c);
  }
  // Stepped galleries flanking the funnel, on the outboard side.
  for(const [x,w,h] of [[-26.25,10.51,2.45],[11.74,15.92,2.62],[8.93,9.73,5.22]]){
    const y=h>4?12.96:10.11,dh=h>4?h-2.74:h+.11;
    terrace(x,y+dh/2,w,3.98,dh,blue);
    terrace(x,y+dh-.62,w+.09,4.19,.76,teal);
    terrace(x,y+dh+.12,w+.31,4.48,.24,cream);
    for(const side of [-1,1])for(let i=1;i<w-1;i+=1.1)
      t.box(x-w/2+i,y+dh-.62,-10.64+side*2.11,.087,.79,.087,ochre);
    for(const u of [-.27,.27])t.pipe([x+w*u,y+dh+.13,-10.64],[x+w*u,y+dh+.95,-10.64],.61,steel);
  }
  terrace(-6.05,10.21,29,5.6,.65,navy);
  // The cutaway retains the far windows, with the decks cut back
  // separately so their solid caps never intersect the interior fittings.
  const glazing=new B.TransformNode('Gallery envelope',scene);
  glazing.parent=island;
  const walls=fittings(scene,glazing,'Gallery sides');
  for(const {x,y,w} of galleries){
    walls.rounded(x,y+.52,-10.64,w,1.04,4.41,cream);
    walls.rounded(x,y+1.54,-10.64,w-.16,1.06,4.26,teal);
    walls.rounded(x,y+2.19,-10.64,w+.56,.36,4.76,cream);
    walls.rounded(x,y+2.41,-10.64,w+.51,.12,4.74,ochre);
    for(const s of [-1,1])for(let f=-4;f<=4;f++)walls.box(x+f*.87,y+1.58,-10.64+2.14*s,.083,1.07,.076,ochre);
  }
  walls.finish();
  terrace(-13.23,18.48,11.86,3.98,1.48,blue);
  terrace(-13.23,19.28,12.12,4.15,.12,cream);
  for(const x of [-15.6,-8.2,7.15]){
    const y=x>0?15.56:19.23;
    t.pipe([x,y,-10.64],[x,y+2.6,-10.64],1.22,cream);
    t.hoop(x,y+2.42,-10.64,2.49,.14,ochre,'y');
    t.pipe([x,y+2.6,-10.64],[x,y+3.26,-10.64],.74,navy);
  }
  t.pipe([-6.72,10.2,-11],[-6.72,34.32,-11],.19,ink);
  for(const y of [23,25.15])t.bar([-6.72,y,-15.5],[-6.72,y,-6.5],.1,ink);
  for(const end of [[-17.72,19.92,-11.06],[10.78,15.62,-11.55]])t.bar([-6.72,32.28,-11],end,.036,black);
  for(let j=0;j<16;j++)t.box(-6.6+j*.31,33.08+.19*Math.sin(j*.52),-11+.19*Math.sin(j*.59),.31,1.86,.11,j<6?teal:red);
  for(const [y,h,c] of [[10.25,.78,ink],[11.03,9.69,ochre],[20.72,.92,red],[21.64,.49,cream],[22.13,1.48,ink]])
    terrace(-1.61,y+h/2,9.72,3.88,h,c);
  for(const y of [11.54,15.92,19.94,23.47])terrace(-1.61,y,9.85,4.04,.11,navy);
  for(const x of [-3.88,.65]){
    t.pipe([x,23.6,-10.64],[x,23.81,-10.64],1.62,black);
    t.hoop(x,23.8,-10.64,3.24,.13,steel,'y');
  }
  for(const side of [-1,1]){
    const z=-10.64+2.06*side;
    for(const x of [-4.47,1.26]){
      t.pipe([x,10.48,z],[x,22.07,z],.081,cream);
      for(let j=0;j<7;j++)t.box(x,11+j*1.65,z,.24,.086,.34,steel);
    }
    for(let j=0;j<8;j++){
      t.pipe([-20.06+j*1.81,10.48,z+.53*side],[-20.06+j*1.81,11.43,z+.53*side],.044,ochre);
    }
    t.pipe([-20.1,11.42,z+.53*side],[-7.39,11.42,z+.53*side],.043,cream);
  }
  t.finish();
  // Stylised, closed deck silhouettes. The shot is a theatrical cue.
  const turret=new B.TransformNode('Forecastle',scene);turret.parent=root;
  const a=fittings(scene,turret,'Deck silhouettes');
  for(const [x,y,r] of [[-62,4,4.3],[-50.5,5.82,2.2]]){
    a.pipe([x,3.41,0],[x,y+.5,0],r,ink);
    a.hoop(x,y+.55,0,r*2,.21,ochre,'y');
    const corner=[[-1,-.46],[-.65,-.88],[.65,-.88],[1,-.51],[1,.51],[.65,.88],[-.65,.88],[-1,.46],[-1,-.46]];
    const rim=(h,d)=>corner.map(([u,v])=>[x+u*r*d,y+h*r,v*r*d]);
    skin('Deckhouse',[rim(.08,1),rim(.71,.95),rim(.88,.81)],blue,turret);
    skin('Deckhouse roof',[rim(.88,.81),rim(.88,0)],steel,turret);
    for(const h of [.19,.72]){
      const points=rim(h,h<.2?1:.95);
      for(let j=1;j<points.length;j++)a.bar(points[j-1],points[j],.064,h<.2?ink:steel);
    }
    if(x>-55)a.pipe([x,y+1.15,0],[x-5.7,y+1.45,0],.17,ink);
  }
  a.finish();
  const recoil=new B.TransformNode('Animated silhouette',scene);recoil.parent=turret;
  const guns=fittings(scene,recoil,'Silhouette');
  for(const z of [-1.4,0,1.4])guns.pipe([-65,5.82,z],[-73.83,6.47,z],.24,ink);
  guns.finish();
  plaque(scene,outer,'Name','БРОДЯГА',[-21,5.94,9.54],0,12.6,1.94);
  const mount=new B.StandardMaterial('Enamel',scene);mount.diffuseColor.set(.045,.1,.15);
  const blade=new B.StandardMaterial('Ash',scene);
  ship.liftDrive=installLiftPropellers(root,[-57,-3,49].map(x=>({x,y:-11.35,offset:12.51,radius:5.2,anchorY:-4.6,anchorZ:7})),{mount,blade},{cowled:true});
  ship.stern=buildStern(scene,root);
  ship.liftDrive.speed=ship.liftDrive.power=0;
  return {outer,recoil,island,glazing,turret,ends};
}
