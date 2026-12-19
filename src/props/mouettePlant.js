import {fittings,plaque} from './shipInteriors.js';

const blue='#13394b',red='#bf4229',cream='#ffedbd',teal='#247673',steel='#66858b',
  gold='#eda337',wood='#a35f32',black='#172930',copper='#cc7641';
const tau=2*Math.PI;
export function mouettePlant(boat,d,pivot){
  const scene=boat.getScene();
  const panel=pivot(boat,'Inspection panels'),skin=fittings(scene,panel,'Starboard shell');
  const inside=pivot(boat,'Mouette machinery'),m=fittings(scene,inside,'Generator flat');
  // The straight part of the upper deck is split around the access trunk.
  d.rounded(0,-2.54,0,19.5,.24,6.6,red);
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      const a=(i-5.5)*Math.PI/12,x=s*(6.45+3.2*Math.cos(a)),z=3.2*Math.sin(a);
      d.box(x,-1.27,z,.2,2.38,.88,blue,-s*a);
      d.box(x,-.145,z,.248,.18,.89,cream,-s*a);
      d.box(x,-2.25,z,.233,.36,.88,red,-s*a);
    }
    const side=s>0?skin:d;
    side.box(0,-1.28,s*3.22,12.92,2.33,.16,blue);
    side.box(0,-.17,s*3.25,12.92,.17,.19,cream);
    side.box(0,-2.25,s*3.24,12.92,.36,.17,red);
    for(let i=-6;i<=6;i++){
      side.box(i,-1.34,s*3.303,.042,2.14,.033,steel);
      for(const y of [-.4,-1.99])side.oval(i,y,s*3.326,.069,.069,.049,gold);
    }
    for(let i=0;i<12;i++){
      const z=(i+.5)*3.3/12,w=6.45+Math.sqrt(3.3**2-z*z);
      d.box(s*(w+6.45)/2,-.08,z,w-6.45,.16,.28,blue);
      d.box(s*(w+6.45)/2,-.08,-z,w-6.45,.16,.28,blue);
    }
  }
  // Companion hatch beside the freight track, starboard of the ladder.
  d.box(-2.87,-.08,0,7.16,.16,6.6,blue);
  d.box(4.09,-.08,0,4.72,.16,6.6,blue);
  d.box(1.22,-.08,-.855,1.02,.16,4.89,blue);
  d.box(1.22,-.08,2.94,1.02,.16,.72,blue);
  for(const z of [1.6,2.57])d.box(1.22,.08,z,1.04,.16,.074,gold);
  for(const z of [1.8,2.36])m.pipe([1.62,-2.42,z],[1.62,.84,z],.032,cream);
  for(let i=0;i<10;i++)m.pipe([1.6,-2.25+i*.274,1.8],[1.6,-2.25+i*.274,2.36],.024,gold);
  // Saloon, clear passage between the bench and the stack casing.
  d.box(-7.3,1.38,1.18,.15,2.76,3.54,cream);
  d.box(1.51,1.38,.48,.14,2.76,2.05,cream);
  d.box(1.51,1.38,2.76,.14,2.76,.36,cream);
  d.box(1.51,2.52,2.04,.14,.53,1.08,cream);
  d.box(-2.88,2.91,1.18,9.23,.23,3.77,teal);
  for(let i=0;i<14;i++)d.box(-3.29,.016,-.382+i*.237,7.96,.032,.223,i%2?wood:'#b77548');
  for(const [part,z,start,end,n] of [[d,-.54,-7.3,-3.3,4],[d,-.54,-1.7,1.5,3],[skin,2.94,-7.3,1.5,9]]){
    const x=(start+end)/2,w=end-start;
    part.box(x,.51,z,w,1.02,.14,cream);
    part.box(x,.29,z,w,.53,.16,teal);
    part.box(x,1.04,z,w,.083,.24,wood);
    part.box(x,2.54,z,w,.55,.15,cream);
    part.box(x,2.26,z,w,.066,.19,gold);
    for(let i=0;i<=n;i++)part.box(start+w*i/n,1.64,z,.089,1.34,.157,cream);
  }
  d.box(-2.5,2.54,-.54,1.6,.55,.16,cream);
  const doors=[-1,1].map(s=>{
    const door=pivot(boat,'Sliding leaf',0,0,-.422);
    const leaf=fittings(scene,door,'Vestibule');
    leaf.box(0,.52,0,.79,1.04,.056,teal);
    leaf.box(0,2.18,0,.79,.17,.056,teal);
    for(const k of [-1,1])leaf.box(k*.354,1.55,0,.082,1.14,.056,teal);
    leaf.box(s*-.295,1,0,.037,.39,.11,gold);leaf.finish();
    return door;
  });
  for(const z of [-.01,2.47]){
    const x=z<1?-5.43:-5.04,w=z<1?3.26:4.08;
    d.box(x,.23,z,w,.42,.55,wood);
    d.box(x,.461,z,w,.105,.61,red);
    d.box(x,.79,z+(z<1?-.29:.29),w,.65,.11,red);
    for(let i=0;i<5;i++)d.box(x+w*(i/4-.5),.81,z+(z<1?-.22:.22),.043,.65,.065,gold);
    d.pipe([x-w/2,2.09,z],[x+w/2,2.09,z],.031,gold);
    for(const k of [-1,1])d.bar([x+k*w/2,2.09,z],[x+k*w/2,2.79,z],.024,steel);
  }
  for(const x of [-6.24,-4.41,-2.57]){
    d.pipe([x,2.64,1.2],[x,2.8,1.2],.067,gold);
    d.oval(x,2.57,1.2,.46,.23,.46,'#fff5b0');
    d.hoop(x,2.61,1.2,.44,.048,wood,'y');
  }
  d.pipe([-.84,0,1.38],[-.84,2.82,1.38],.74,teal);
  for(const y of [.15,1.06,2.02])d.hoop(-.84,y,1.38,1.5,.066,gold,'y');
  if(!(scene.getEngine() instanceof BABYLON.NullEngine)){
    plaque(scene,panel,'Ferry sign','LA MOUETTE',[-3,.66,3.038],0,4.86,.57,blue);
    plaque(scene,boat,'Port of registry','BOULOGNE',[-7.215,1.68,1.2],Math.PI/2,2.1,.54,blue);
  }
  skin.finish();
  // Six cylinder engine, a flywheel and a coaxial DC generator.
  for(const x of [-5.64,5.64]){
    m.box(x,-1.28,0,.15,2.26,6.33,teal);
    m.box(x,-1.39,.84,.19,1.87,.97,blue);
    for(const y of [-2.26,-.36])m.box(x,y,0,.24,.14,6.27,steel);
  }
  for(let i=-5;i<=5;i++){
    m.box(i,-.234,0,.096,.14,6.28,steel);
    m.box(i,-1.27,-3.1,.135,2.32,.11,steel);
    m.box(i,-2.39,1.29,.965,.06,2.32,steel);
    for(let j=0;j<4;j++)m.box(i+j*.223-.34,-2.35,1.31,.071,.02,2.24,blue);
  }
  for(const y of [-.66,-.91,-1.19])m.pipe([-5.61,y,-2.76],[5.61,y,-2.76],.079,copper);
  for(const z of [-1.23,-.19])m.box(-.16,-2.28,z,6.89,.31,.24,blue);
  m.box(-1.91,-1.76,-.71,3.22,.94,1.19,teal);
  m.box(-1.91,-1.31,-.71,3.37,.13,1.28,blue);
  for(let i=0;i<6;i++){
    const x=-3.22+i*.52;
    m.box(x,-1.018,-.71,.47,.49,.95,'#48a099');
    m.box(x,-.746,-.71,.49,.11,.99,steel);
    m.rounded(x,-.619,-.71,.435,.169,.38,blue);
    m.pipe([x,-1.06,-.22],[x,-1.06,.023],.094,copper);
    m.pipe([x,-1.72,-.128],[x,-1.72,-.064],.209,blue);
    m.hoop(x,-1.72,-.048,.35,.035,gold,'z');
    for(const s of [-1,1])m.pipe([x+s*.131,-1.34,-.16],[x+s*.131,-.735,-.16],.023,cream);
  }
  m.pipe([-3.37,-1.06,.04],[-.84,-1.06,.04],.125,copper);
  m.pipe([-.84,-1.06,.04],[-.84,-.64,1.38],.127,copper);
  m.pipe([-.84,-.66,1.38],[-.84,0,1.38],.141,copper);
  m.pipe([.54,-1.61,-.71],[2.98,-1.61,-.71],.633,teal);
  for(let i=0;i<=10;i++)m.hoop(.65+i*.22,-1.61,-.71,1.28,.074,i%5?steel:gold);
  m.box(2.28,-.85,-.71,.79,.31,.77,blue);
  for(const x of [-7,7]){
    m.pipe([2.28,-.55,-.71],[x,-.55,-.71],.059,black);
    m.pipe([x,-.55,-4.52],[x,-.55,4.52],.065,black);
  }
  for(const x of [3.65,4.37,5.09]){
    m.box(x,-1.35,-1.51,.7,1.91,.54,blue);
    for(const y of [-.74,-1.22]){
      m.pipe([x,y,-1.25],[x,y,-1.16],.175,gold);
      m.pipe([x,y,-1.16],[x,y,-1.15],.143,cream);
      m.bar([x,y,-1.14],[x+.06,y+.094,-1.14],.013,black);
    }
    for(let j=0;j<5;j++)m.box(x,-1.65-j*.099,-1.23,.46,.04,.05,steel);
  }
  m.finish();
  const fly=pivot(inside,'Diesel shaft',.075,-1.61,-.71);
  const crank=fittings(scene,fly,'Generator coupling');
  crank.pipe([-.48,0,0],[.55,0,0],.18,steel);
  crank.hoop(0,0,0,1.22,.186,red);
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    crank.bar([0,0,0],[0,.618*Math.cos(a),.618*Math.sin(a)],.05,gold);
  }
  crank.finish();
  const vanes=[];
  const screws=[-1,1].map(s=>{
    const z=s*1.25;
    d.pipe([8.97,-1.45,z],[10.62,-1.45,z],.295,teal);
    for(const x of [9.97,10.55])d.hoop(x,-1.45,z,2.09,.092,blue);
    for(let j=0;j<8;j++){
      const a=tau*j/8,y=-1.45+1.04*Math.cos(a),Z=z+1.04*Math.sin(a);
      d.pipe([9.97,y,Z],[10.55,y,Z],.034,gold);
      d.pipe([10.55,y,Z],[10.62,-1.45,z],.028,steel);
    }
    const vane=pivot(boat,'Slipstream rudder',10.81,-1.45,z);
    const blade=fittings(scene,vane,'Balanced vane');
    blade.box(.142,0,0,.48,1.67,.053,teal);
    blade.pipe([0,-1.03,0],[0,1.03,0],.05,gold);
    for(const y of [-.97,.97])d.bar([10.51,-1.45+y,z],[10.81,-1.45+y,z],.05,blue);
    blade.finish();vanes.push(vane);
    const hub=pivot(boat,'Cruising motor',10.26,-1.45,z);
    const screw=fittings(scene,hub,'Cruise propeller');
    screw.pipe([-.13,0,0],[.13,0,0],.322,gold);
    for(let j=0;j<4;j++){
      const a=tau*j/4,c=Math.cos(a),v=Math.sin(a);
      screw.bar([-.043,c*.26,v*.26],[.043,c*.83,v*.83],.089,steel);
      screw.bar([.043,c*.83,v*.83],[.066,c*.952,v*.952],.092,cream);
    }
    screw.finish();return hub;
  });
  return {panel,update(dt,drive,open,near){
    inside.setEnabled(near);
    fly.rotation.x=(fly.rotation.x+dt*drive.rpm*tau/60)%tau;
    screws.forEach((p,i)=>{
      const power=drive.disabled===i?0:drive.thrust;
      p.rotation.x=(p.rotation.x+(i?1:-1)*dt*power*17)%tau;
      vanes[i].rotation.y=drive.vane||0;
    });
    doors.forEach((door,i)=>door.position.x=-2.5+(i?1:-1)*(.4+.806*open));
  }};
}
