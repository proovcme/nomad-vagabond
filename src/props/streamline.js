import {fittings,plaque} from './shipInteriors.js';
import {applyIllustrativeLighting} from './illustrativeLighting.js';

// Two interwar additions on existing terraces. The old town, quays and
// historical landmarks keep their silhouettes. Each building is a single batch.
export function portTerminal(scene,block,dover,shadow){
  const B=BABYLON;
  const root=new B.TransformNode(block.name+' terminal',scene);root.parent=block;
  const name=dover?'Dover air station':'Boulogne maritime hotel';
  const k=fittings(scene,root,name),{box,bar,pipe,hoop}=k;
  const chalk='#ffedc5',sand='#d6b57f',sill='#c88646',ruby='#bd4328',gold='#feb441',
    sea='#266173',ink='#143845',lit='#ffcb6e',glass='#428491',plinth='#867055';
  const w=dover?18.4:23.6,d=dover?9.5:9.12;
  box(0,-4.88,0,w+.52,9.95,d+.84,plinth);
  box(0,.19,0,w+.62,.28,d+.94,sand);
  // Bullnose wings have continuous glazing across their curved ends.
  function band(y,h,width,depth,c){
    k.rounded(0,y,0,width,h,depth,c);
  }
  for(let j=0;j<(dover?3:4);j++){
    const y=.33+j*2.52,depth=d-1.6,width=w-.4-j*.34;
    band(y+.45,.9,width,depth,j===0?sea:chalk);
    band(y+.96,.12,width+.22,depth+.22,dover?ruby:sill);
    band(y+1.55,1.06,width-.027,depth-.027,ink);
    band(y+2.3,.44,width,depth,chalk);
    band(y+2.41,.2,width+.42,depth+.42,chalk);
    for(const s of [-1,1]){
      const l=(width-depth)/2;
      for(let u=-Math.floor(l);u<l-.45;u++){
        box(u+.46,y+1.56,s*depth/2,.83,.87,.054,(u+2*j)%7?glass:lit);
        box(u+.91,y+1.56,s*(depth/2+.033),.08,1.08,.12,sand);
      }
      for(let i=-3;i<=3;i++){
        const a=i*Math.PI/6;
        box(s*(l+depth/2*Math.cos(a)),y+1.55,depth/2*Math.sin(a),.13,1.15,.12,chalk);
      }
    }
  }
  const cap=dover?7.89:10.41;
  band(cap+.11,.22,w-1.26,d-2.28,ruby);
  band(cap+.34,.24,w-1.41,d-2.41,chalk);
  const x=dover?-3:0;
  // Fluted lift tower, stepped cornice, backlit clock and radial brass fan.
  for(const [width,depth,h,c] of [[4.62,d,cap+.76,sand],[3.77,d+.18,cap+1.56,chalk],
    [2.77,d+.29,cap+2.27,sea],[1.68,d+.38,cap+2.78,ink]]){
    box(x,h/2+.28+width*.04,0,width,h-width*.08,depth,c);
    box(x,h+.31,0,width+.14,.14,depth+.15,gold);
  }
  for(const s of [-1,1]){
    const z=s*(d/2+.26);
    for(let i=-2;i<=2;i++){
      const height=cap-1.6-Math.abs(i)*.57;
      box(x+i*.61,2+height*.5,z,.21,height,.2,i?chalk:gold);
    }
    const cy=cap+.45;
    pipe([x,cy,z],[x,cy,z+s*.24],1.22,ink);
    hoop(x,cy,z+s*.26,2.25,.13,gold,'z');
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(x+.88*Math.cos(a),cy+.88*Math.sin(a),z+s*.27,.11,.11,.11,chalk);
    }
    for(const [dx,dy] of [[.33,.56],[-.65,.21]])bar([x,cy,z+s*.3],[x+dx,cy+dy,z+s*.3],.059,chalk);
    box(x,1.47,z,2.91,2.25,.25,ink);
    for(const dx of [-.92,0,.92])box(x+dx,1.44,z+.17*s,.76,1.93,.11,glass);
    box(x,2.74,z,5.19,.25,1.41,ruby);
    for(let i=-4;i<=4;i++)bar([x,2.89,z+s*.31],[x+i*.43,4.25-.055*i*i,z+s*.32],.065,gold);
    for(let i=0;i<3;i++)box(x,.36+.11*i,z+s*(.69-i*.15),4.6-.25*i,.13,1.09,sand);
    plaque(scene,root,name+' sign '+s,dover?'DOVER':'HÔTEL', [x,2.8,z+s*.74],s===1?0:Math.PI,4.72,.87,sea);
  }
  pipe([x,cap+3.04,0],[x,cap+6.78,0],.07,ink);
  for(let i=0;i<9;i++)box(x+i*.23,cap+6.22+.12*Math.sin(i),0,.23,.92,.11,i<3?sea:i<6?chalk:ruby);
  k.finish();
  const mesh=scene.getMeshByName(name);
  applyIllustrativeLighting(mesh.material,.7,root);
  shadow?.addShadowCaster(mesh,false);
  block.isVisible=false;
}
