import {wireless} from './navigation.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {fittings,plaque} from '../props/shipInteriors.js';

const ink='#142c38',blue='#2b5362',teal='#49777a',cream='#f3dfb2',
  brass='#e69b36',wood='#995637',red='#be3726',paper='#ffe8a6';

// The centreline of the island is outboard of the main section. Dimensions
// of the three galleries are shared with the envelope in cruiserHull.
export const islandZ=-10.64;
export function buildBridge(scene,parent,cycle,galleries){
  const root=new BABYLON.TransformNode('Island section',scene);
  root.parent=parent;root.position.z=islandZ;
  const kit=fittings(scene,root,'Wheelhouse and galleries');
  const {box,bar,pipe,hoop}=kit;
  const radio=wireless(root,-14.5,galleries[0].y+.171,0,.91);
  const needles=[];
  const front=(x,y,z,r,c)=>pipe([x,y,z-.06],[x,y,z],r,c);
  function repeater(x,y,z,channel){
    front(x,y,z,.265,brass);
    front(x,y,z+.04,.22,cream);
    for(let i=-4;i<=4;i++){
      const a=i*.47;
      front(x+.17*Math.sin(a),y+.17*Math.cos(a),z+.075,.016,i===4?red:ink);
    }
    const needle=new BABYLON.TransformNode('Bridge '+channel,scene);
    needle.parent=root;needle.position.set(x,y,z+.082);
    const hand=fittings(scene,needle,'Repeater '+channel);
    hand.bar([0,-.045,0],[0,.16,0],.017,red);
    hand.pipe([0,0,.01],[0,0,.05],.039,ink);
    hand.finish();
    needles.push(()=>needle.rotation.z=1.88-3.76*cycle[channel]);
  }
  for(const [j,{x,w,y}] of galleries.entries()){
    const floor=y+.15;
    const left=x-w/2+.045,right=x+w/2-.045;
    // Leave the companionway clear through the intermediate decks.
    for(const [a,b] of j?[[left,-10.2],[-8.41,right]]:[[left,right]]){
      box((a+b)/2,y-.01,-.83,b-a,.329,1.77,ink);
      box((a+b)/2,y-.154,.081,b-a+.11,.148,.09,cream);
    }
    if(j)box(-9.305,y+.052,-1.43,1.75,.18,.32,blue);
    box(x,y+.123,.08,w-.14,.063,.071,brass);
    box(x,y+1.12,-1.765,w-.42,2.184,.054,blue);
    box(x,y+.59,-1.62,w-1.6,.786,.087,teal);
    for(let i=-4;i<=4;i++){
      box(x+i*.94,y+1.54,-1.67,.88,.94,.068,blue);
      bar([x+i*.94-.31,y+1.18,-1.58],[x+i*.94+.21,y+1.89,-1.58],.031,teal);
      box(x+i*.94+.47,y+1.54,-1.54,.069,1.07,.093,cream);
    }
    box(x,y+1.025,-1.48,w-1.94,.085,.23,wood);
    for(const s of [-1,1]){
      box(x+s*(w/2-.155),y+1.19,-.815,.14,2.16,1.726,cream);
      box(x+s*(w/2-.155),y+1.17,.085,.075,2.06,.091,red);
      box(x+s*2.83,y+1.957,-.86,1.12,.084,.44,paper);
    }
    // A continuous stair trunk at the after end. Each flight meets the
    // next landing on the opposite side.
    if(j<2){
      const start=j?-8.59:-10.08,dx=j?-1.49:1.49;
      for(const z of [-1.12,-.32]){
        bar([start,floor,z],[start+dx,floor+2.42,z],.05,blue);
        pipe([start,floor+.72,z],[start+dx,floor+3.14,z],.029,brass);
        for(const t of [0,.5,1])pipe([start+t*dx,floor+t*2.42,z],[start+t*dx,floor+t*2.42+.72,z],.025,brass);
      }
      for(let i=1;i<=9;i++){
        const rise=i*2.42/9;
        // Seat the treads below the sill and top coaming.
        const inset=i===7?.106:i===3||i===8?.064:0;
        box(start+i*dx/9,floor+rise-inset,-.72,.224,.059,.76,wood);
      }
    }
    // Radio racks, chart drawers, bridge console and engine repeaters.
    if(!j)continue;
    const desk=j===2?-12.6:-13.65;
    box(desk,floor+.42,-.98,2.95,.84,.84,wood);
    box(desk,floor+.895,-.93,3.14,.124,1.06,cream);
    for(let k=-1;k<=1;k++)for(let row=0;row<3;row++){
      const cx=desk+k*.96,cy=floor+.17+row*.244;
      box(cx,cy,-.51,.894,.195,.11,blue);
      box(cx,cy,-.424,.24,.055,.08,brass);
    }
    if(j===1){
      box(desk,floor+.979,-.895,1.88,.028,.76,paper);
      for(const u of [-1,1])pipe([desk+u*.88,floor+1.04,-1.27],[desk+u*.88,floor+1.04,-.52],.067,cream);
      bar([desk+.93,floor+.99,-1],[desk+.54,floor+1.58,-1],.046,ink);
      box(desk+.46,floor+1.55,-1,.4,.16,.28,brass);
    }else{
      box(desk,floor+1.29,-1.06,2.52,.68,.44,ink);
      for(let k=0;k<3;k++)repeater(desk+(k-1)*.76,floor+1.28,-.81,['steam','shaft','load'][k]);
    }
    const name=['РАДИОРУБКА','ШТУРМАНСКАЯ','ХОДОВАЯ РУБКА'][j];
    plaque(scene,root,name,name,[desk,floor+.47,-.35],0,2.44,.45);
    if(j<2){
      for(const dx of [-.61,.61]){
        const a=-17.32+dx;
        box(a,floor+.839,-1.05,1.18,1.685,.84,blue);
        for(let r=0;r<4;r++){
          const yy=floor+.207+.381*r;
          box(a,yy,-.595,1.084,.331,.085,j?wood:ink);
          if(j)box(a,yy,-.505,.42,.074,.108,brass);
          else{
            front(a-.32,yy,-.47,.098,cream);
            front(a+.3,yy,-.47,.081,brass);
            box(a,yy,-.488,.27,.12,.064,teal);
          }
        }
      }
    }
  }
  // Wheel, binnacle with compensating spheres and paired brass telegraphs.
  const floor=galleries[2].y+.16;
  const wheelX=-16.21,wy=floor+1.02;
  pipe([wheelX,floor,-1.08],[wheelX,wy,-1.08],.156,blue);
  pipe([wheelX,wy,-1.14],[wheelX,wy,-.31],.13,brass);
  const wheel=new BABYLON.TransformNode('Cruiser wheel',scene);
  wheel.parent=root;wheel.position.set(wheelX,wy,-.42);
  const spokes=fittings(scene,wheel,'Helm spokes');
  spokes.hoop(0,0,0,1.04,.086,wood,'z');
  spokes.hoop(0,0,.012,.93,.025,brass,'z');
  for(let i=0;i<8;i++){
    const t=i*Math.PI/4;
    spokes.pipe([0,0,0],[.65*Math.cos(t),.65*Math.sin(t),0],.031,wood);
    spokes.oval(.513*Math.cos(t),.513*Math.sin(t),.06,.091,.091,.098,brass);
  }
  spokes.finish();
  for(const [x,r] of [[-17.91,.198],[-14.99,.1],[-10.86,.1]]){
    pipe([x,floor,-.72],[x,floor+1.07,-.72],r,brass);
    for(const [yy,d] of [[.11,.27],[.84,.18]])pipe([x,floor+yy-.07,-.72],[x,floor+yy,-.72],d,ink);
    if(r>.15){
      pipe([x,floor+1.01,-.72],[x,floor+1.33,-.72],.315,wood);
      hoop(x,floor+1.35,-.72,.58,.087,brass,'y');
      for(const s of [-1,1])front(x+s*.405,floor+1.135,-.63,.118,s<0?red:teal);
    }else repeater(x,floor+1.24,-.58,'load');
  }
  // Keep the paired live ducts visible in front of the lining.
  box(-1.61,17.1,-1.52,7.88,12.53,.129,ink);
  for(const x of [-3.88,.65]){
    for(const y of [11.77,14.18,16.59,19,22.26]){
      hoop(x,y,0,2.16,.093,brass,'y');
      for(const s of [-1,1])bar([x+s*1.04,y,0],[x+s*1.49,y-.48,-.98],.049,teal);
    }
  }
  for(const s of [-1,1])pipe([-1.61+s*.414,10.62,-.68],[-1.61+s*.414,23.5,-.68],.045,cream);
  for(let i=0;i<35;i++)bar([-2.03,10.85+i*.363,-.68],[-1.19,10.85+i*.363,-.68],.033,brass);
  kit.finish();
  const watch=['porter','dispatch','marshal'].map((role,i)=>{
    const person=buildGroundCrew(root,'Watch '+role,i,role);
    person.root.position.set([-11.31,-15.65,-15.58][i],galleries[i].y+.158,i===2?-1.27:-.79);
    person.root.rotation.y=-1.24;
    return person;
  });
  let elapsed=0;
  return {root,wheel,update(dt){
    elapsed+=dt;
    if(!root.isEnabled())return;
    radio(elapsed);
    for(const move of needles)move();
    watch.forEach((person,i)=>poseGroundCrew(person,elapsed+i,0,i===2));
  }};
}
