import {finishBatch,gauge} from './eastFinish.js';
import {fittings,plaque} from '../props/shipInteriors.js';
export const ink='#183446',iron='#47667a',red='#bb3d26',sand='#f2dbac',gold='#ecaa35',sea='#2c7776',glass='#244958',rust='#955333';
export function kit(root,name,kind='plate'){
  const f=fittings(root.getScene(),root,name),finish=f.finish;
  f.root=root;
  // A porthole needs a smooth silhouette, not 24 sides round its thin rim.
  f.hoop=(x,y,z,diameter,thickness,color,axis='x')=>{
    const segments=diameter<.85?16:32;
    const rings=Array.from({length:segments+1},(_,i)=>{
      const a=i*Math.PI*2/segments;
      return Array.from({length:6},(_,j)=>{
        const b=j*Math.PI/3,r=(diameter+thickness*Math.cos(b))*.5;
        const u=r*Math.cos(a),v=r*Math.sin(a),w=.5*thickness*Math.sin(b);
        return axis==='x'?[x+w,y+u,z+v]:axis==='y'?[x+v,y+w,z+u]:[x+u,y+v,z+w];
      });
    });
    loft(f,rings.reverse(),color);
  };
  f.finish=()=>finishBatch(finish,root.getScene(),kind);
  return f;
}
// Rings in local space, with shared normals along the fairing.
export function loft(f,rings,tone){
  const B=BABYLON,positions=rings.flat(2),indices=[],normals=[],m=rings[0].length;
  for(let i=1;i<rings.length;i++)for(let j=0;j<m;j++){
    const a=(i-1)*m+j,b=(i-1)*m+(j+1)%m;
    indices.push(a,a+m,b,a+m,b+m,b);
  }
  B.VertexData.ComputeNormals(positions,indices,normals);
  f.shape({positions,normals,indices},0,0,0,tone);
}
export function hull(f,frames,tone){
  loft(f,frames.map(([x,y,h,w])=>Array.from({length:32},(_,i)=>{
    const a=i*Math.PI/16;
    return [x,y+h*Math.cos(a),w*Math.sin(a)];
  })),tone);
}
export function node(root,name,x=0,y=0,z=0){
  const n=new BABYLON.TransformNode(name,root.getScene());n.parent=root;n.position.set(x,y,z);return n;
}
export function sign(root,label,x,y,z,w,h){
  if(!(root.getScene().getEngine() instanceof BABYLON.NullEngine))
    plaque(root.getScene(),root,label,label,[x,y,z],0,w,h,ink);
}
export function rail(f,x,y,z,L){
  f.pipe([x-L/2,y+1,z],[x+L/2,y+1,z],.05,sand);
  for(let i=0;i<=Math.ceil(L/3);i++)f.box(x-L/2+i*L/Math.ceil(L/3),y+.51,z,.085,1.02,.085,red);
}
export function consoleDesk(f,x,y,z,labels=['ТОК','МАСЛО','ВАЛ'],units=[]){
  const hands=[];
  f.box(x,y+.46,z+.26,1.93,.77,.1,ink);
  for(let j=0;j<7;j++){
    f.box(x-.68+j*.228,y+.7,z+.325,.145,.05,.024,j%3?gold:red);
    f.pipe([x-.68+j*.228,y+.53,z+.33],[x-.68+j*.228,y+.44,z+.43],.021,iron);
    f.oval(x-.68+j*.228,y+.44,z+.43,.064,.06,.045,sand);
  }
  f.box(x,y+.43,z,1.9,.86,.54,sea);
  f.box(x,y+.88,z,2,.07,.63,rust);
  for(let i=-1;i<=1;i++){
    const a=x+i*.54;
    f.pipe([a,y+1.09,z],[a,y+1.09,z+.15],.174,gold);
    hands.push(gauge(f.root,labels[i+1],units[i+1]||'× 10',.157,a,y+1.09,z+.16,Math.PI));
    f.hoop(a,y+1.09,z+.16,.334,.021,iron,'z');
    f.pipe([a-.2,y+.92,z+.21],[a-.2,y+1.03,z+.31],.018,ink);
    f.oval(a-.2,y+1.03,z+.31,.07,.07,.07,red);
  }
  return (...numbers)=>hands.forEach((g,i)=>g?.(numbers[i]));
}
export function girder(f,x,y,z,h,w){
  for(const a of [-1,1])for(const b of [-1,1]){
    f.box(x+a*w,y+h/2,z+b*w,.32,h,.32,ink);
    const n=Math.ceil(h/5);
    for(let i=0;i<n;i++){
      const lo=y+h*i/n,hi=y+h*(i+1)/n;
      f.bar([x+a*w,lo,z+b*w],[x-a*w,hi,z+b*w],.083,iron);
      f.bar([x+a*w,lo,z+b*w],[x+a*w,hi,z-b*w],.083,iron);
    }
  }
}
export function engine(f,x,y,z,l=4){
  f.box(x,y+.24,z,l,.48,1.55,ink);
  f.pipe([x-l/2,y+.72,z],[x+l/2,y+.72,z],.51,sea);
  for(let i=0;i<6;i++){
    const a=x+l*(i-2.5)/7;
    f.pipe([a,y+.71,z],[a,y+1.6,z],.22,iron);
    f.pipe([a,y+1.54,z],[a,y+1.72,z],.25,red);
    f.pipe([a,y+1.3,z],[a,y+1.3,z+.68],.07,gold);
  }
  f.pipe([x-l/2,y+1.3,z+.65],[x+l/2,y+1.3,z+.65],.12,rust);
  f.hoop(x+l*.49,y+.78,z,1.45,.16,gold);
}
// Local metres, camera on the +Z side. The same row carries a shell,
// section camera and eye point on its own (possibly moving) frame.
export function station(root,cover,outer,cut,first,extra){
  return {root,cover,views:{outer:[root,...outer],cut:[root,...cut],first,...extra}};
}
