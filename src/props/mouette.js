// Port-Aval ferry. The forward end is -X, passenger and vehicle gates to -Z.
// Static fittings share the ferry hull batch. The helm and four gauge needles have separate pivots.
import {fittings,plaque} from './shipInteriors.js';
const brass='#e3a442',red='#b43825',ivory='#ffedbd',teal='#237775',blue='#163b4b',dark='#122834',
 steel='#627f87',wood='#955834',copper='#c07743',rubber='#242a2d';
export function dressMouette(boat,d,pivot){
  const scene=boat.getScene();
  function rail(x0,z0,x1,z1,y){
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/1.15);
    for(let i=0;i<=n;i++){
      const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;
      d.pipe([x,y,z],[x,y+.94,z],.029,ivory);
      d.pipe([x,y,z],[x,y+.13,z],.051,teal);
    }
    for(const dy of [.42,.91])d.pipe([x0,y+dy,z0],[x1,y+dy,z1],dy>.7?.037:.019,dy>.7?wood:steel);
  }
  for(const z of [-3.32,3.32]){
    for(const x of [-5.62,-.43,5.92]){
      d.hoop(x,-.34,z,.54,.129,rubber,'z');
      for(const s of [-1,1])d.pipe([x+s*.21,-.19,z],[x+s*.28,.14,z*.93],.026,wood);
    }
    d.box(0,-.84,z,13.2,.06,.052,teal);
    for(const x of [-6.25,6.55]){
      d.box(x,.052,z*.88,.69,.1,.38,dark);
      for(const s of [-1,1]){
        d.pipe([x+s*.16,.05,z*.88],[x+s*.16,.34,z*.88],.067,steel);
        d.pipe([x+s*.16,.29,z*.88],[x+s*.16,.34,z*.88],.103,brass);
      }
    }
  }
  for(const s of [-1,1]){
    let x=s*6.41,z=-3.12;
    for(let i=1;i<=8;i++){
      const a=i*Math.PI/8,X=s*(6.41+3.06*Math.sin(a)),Z=-3.12*Math.cos(a);
      rail(x,z,X,Z,0);x=X;z=Z;
    }
  }
  rail(1.02,3.12,6.42,3.12,0);
  rail(-6.42,-3.12,-3.76,-3.12,0);
  rail(-1.22,-3.12,1.3,-3.12,0);
  for(let i=0;i<14;i++){
    const z=-2.84+i*.43;
    d.box(4.09,.009,z,4.78,.015,.394,i%2?wood:'#ae7044');
  }
  for(const x of [1.71,6.51])d.box(x,.025,0,.115,.049,6.21,brass);
  for(let i=0;i<9;i++)d.box(-2.51,.017,-.81-i*.277,1.89,.034,.186,steel);
  for(const x of [-5.77,-.53]){
    d.hoop(x,1.39,-.81,.69,.143,red,'z');
    for(const s of [-1,1]){
      d.oval(x+s*.34,1.39,-.81,.183,.116,.172,ivory);
      d.oval(x,1.39+s*.34,-.81,.125,.183,.172,ivory);
    }
  }
  // Wheelhouse and flying deck. Aft access via a ladder alongside the stack.
  for(const s of [-1,1]){
    if(s<0)d.box(-6.77,3.45,1,.09,.86,3.03,red);
    else for(const k of [-1,1])d.box(-3.23,3.45,1+k*.99,.09,.86,1.04,red);
    for(let i=-2;i<=2;i++)if(i||s<0)d.box(-5+s*1.79,4.32,1+i*.747,.115,.98,.068,ivory);
    for(let i=-2;i<=2;i++)d.box(-5+i*.873,4.32,1+s*1.51,.065,.98,.108,ivory);
    d.box(-5,3.45,1+s*1.49,3.6,.86,.12,red);
    d.box(-5,3.86,1+s*1.56,3.77,.074,.12,wood);
    d.box(-5+s*1.86,3.86,1,.127,.074,3.21,wood);
    d.oval(-5.96,5.17,1+s*1.44,.24,.23,.26,s>0?'#64bfa0':'#ff6234');
    d.pipe([1.66,.08,.51+s*.31],[1.66,3.74,.51+s*.31],.034,ivory);
    d.pipe([-5,5.12,1+s*1.51],[-5,7.36,1],.017,steel);
    rail(-2.9,1.24+s*1.58,.05,1.24+s*1.58,3.03);
  }
  for(let i=0;i<11;i++)d.pipe([1.68,.22+i*.28,.2],[1.68,.22+i*.28,.82],.026,brass);
  for(let i=0;i<12;i++)d.box(-5,3.049,-.34+i*.243,3.48,.043,.233,i%2?'#b97d4a':wood);
  d.pipe([-5,5,1],[-5,7.71,1],.06,wood);
  d.pipe([-5,6.83,-.44],[-5,6.83,2.44],.038,blue);
  d.pipe([-5,7.29,1],[0,5.5,1.38],.013,steel);
  d.oval(-5,7.71,1,.16,.26,.16,brass);
  for(const y of [3.34,4.34,5.12,5.34])d.hoop(-.84,y,1.38,1.51,.07,dark,'y');
  d.pipe([-.84,5.38,1.38],[-.84,5.47,1.38],.61,dark);
  d.pipe([-.84,3.27,.53],[-.84,5.12,.53],.068,copper);
  for(let i=0;i<5;i++)d.box(-.84,3.42+i*.18,.59,.78,.073,.22,blue);
  const needles=[];
  // Faces look aft. Inner needles indicate lift and altitude, outer pair
  // repeat the gangway and helm so the captain can watch the pier.
  for(const z of [.02,1.98]){
    d.box(-6.37,3.49,z,.55,.86,.81,teal);
    d.box(-6.37,3.935,z,.64,.06,.86,wood);
    d.box(-6.37,4.104,z,.24,.315,.79,dark);
    d.box(-6.37,4.275,z,.29,.032,.83,wood);
    for(const s of [-1,1]){
      const Z=z+s*.194;
      d.pipe([-6.24,4.11,Z],[-6.19,4.11,Z],.149,brass);
      d.pipe([-6.19,4.11,Z],[-6.18,4.11,Z],.131,ivory);
      for(let j=-5;j<=5;j++){
        const a=j*.42;
        d.pipe([-6.176,4.11+.084*Math.cos(a),Z+.084*Math.sin(a)],
          [-6.176,4.11+.116*Math.cos(a),Z+.116*Math.sin(a)],.006,j===5?red:dark);
      }
      const axle=pivot(boat,'Telegraph',-6.16,4.11,Z);
      const hand=fittings(scene,axle,'Needle');
      hand.box(0,.039,0,.012,.133,.012,red);
      hand.oval(0,0,0,.032,.038,.038,blue);hand.finish();
      needles.push(axle);
      for(let i=0;i<3;i++)d.box(-6.083,3.68-i*.058,Z,.018,.024,.284,dark);
      d.pipe([-6.1,3.97,Z],[-6.03,4.03,Z],.019,brass);
      d.oval(-6.03,4.03,Z,.065,.065,.065,s>0?red:teal);
    }
  }
  d.pipe([-6.1,3.07,1],[-6.1,3.86,1],.113,teal);
  d.pipe([-6.41,3.87,1],[-5.82,3.87,1],.105,brass);
  const helm=pivot(boat,'Mouette helm',-5.83,3.87,1),h=fittings(scene,helm,'Mahogany spokes');
  h.hoop(0,0,0,.68,.052,wood);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,y=Math.sin(a),z=Math.cos(a);
    h.pipe([0,0,0],[0,.44*y,.44*z],.018,brass);
    h.pipe([0,.36*y,.36*z],[0,.46*y,.46*z],.034,wood);
  }
  h.pipe([-.07,0,0],[.07,0,0],.082,brass);h.finish();
  if(!(scene.getEngine() instanceof BABYLON.NullEngine))
    plaque(scene,boat,'Route indication','BOULOGNE    •    PORT-AVAL',[-5,3.47,2.585],0,3.19,.47,blue);
  return {helm,update(turn,open,lift){
    helm.rotation.x=turn*2.7;
    needles[0].rotation.x=1.96-3.92*open;
    needles[1].rotation.x=lift*3.94-1.97;
    needles[2].rotation.x=boat.position.y/82-1.98;
    needles[3].rotation.x=turn*2.53;
  }};
}
export function fanCage(d,r,x,z){
  for(const y of [-.94,-.39])d.hoop(x,y,z,2.62,.057,teal,'y');
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,X=x+1.31*Math.sin(a),Z=z+1.31*Math.cos(a);
    d.pipe([X,-.94,Z],[X,-.39,Z],.037,steel);
    d.pipe([X,-.39,Z],[x,-.27,z],.022,steel);
  }
  d.pipe([x,-1.02,z],[x,-.22,z],.26,blue);
  r.pipe([0,-.12,0],[0,.12,0],.34,brass);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    r.box(.72*Math.cos(a),0,-.72*Math.sin(a),1,.071,.18,steel,a);
    r.box(1.12*Math.cos(a),0,-1.12*Math.sin(a),.13,.078,.19,ivory,a);
  }
}
