import {collars} from './repair.js';
import {coastalCliffGeometry} from '../props/railViaduct.js';
import {fittings} from '../props/shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';

export function reef(scene,root,run){
  const B=BABYLON,V=B.Vector3,rock=new B.TransformNode('Немая банка',scene);
  const gold='#ce8e43',red='#b94729',cream='#ecd9ac',iron='#274048';
  const g=fittings(scene,rock,'Обнажения базальта');
  let seed=341;
  function roll(){seed=seed*16807%2147483647;return seed/2147483647}
  // Broken basalt columns, with a low central saddle under the keel.
  for(const [x,y,z,r] of [[0,-13,0,9],[-117,17,-52,17],[99,32,-92,25],[-134,-11,75,15],[54,-28,89,13],[-285,69,-345,44],[102,49,-410,56]]){
    const extent=x?r*1.37:9;
    const edge=Array.from({length:64},(_,i)=>{
      const a=i*Math.PI/32,w=extent*(1+.11*Math.sin(a*7)+.09*Math.cos(a*3));
      return [Math.sin(a)*w,-r*(.43+.22*roll()),Math.cos(a)*w];
    });
    const data=coastalCliffGeometry(seed,extent,r*3.4,edge,'granite');
    const center=data.positions.length/3;
    data.positions.push(0,-r*.23,0);data.normals.push(0,1,0);data.colors.push(.24,.18,.13,1);data.uvs.push(0,0);
    for(let i=0;i<64;i++)data.indices.push(center,i+1,i);
    const cliff=new B.Mesh('Немая банка · гранит',scene);
    Object.assign(new B.VertexData(),data).applyToMesh(cliff);
    cliff.material=new B.StandardMaterial('Полевой шпат',scene);
    cliff.material.backFaceCulling=false;cliff.material.specularColor.setAll(.03);
    cliff.parent=rock;cliff.position.set(x,y,z);cliff.isPickable=false;
    for(let i=0;i<36;i++){
      const a=i*2.4,u=Math.sqrt(i/36)*r;
      const top=y-u*(x?.52:.3)-roll()*r*.27,w=r*(.14+roll()*.17);
      const px=x+Math.sin(a)*u,pz=z+Math.cos(a)*u;
      g.shape(B.VertexData.CreateCylinder({diameterTop:2*w,diameterBottom:w*2.3,height:r*.95,tessellation:6}),px,top-r*.475,pz,['#4d5152','#655c50','#343f42','#605d57'][i%4]);
      g.shape(B.VertexData.CreateCylinder({diameter:2*w,height:.37,tessellation:6}),px,top+.08,pz,i%3?'#928263':'#aaa287');

    }
  }
  for(const side of [-1,1]){
    g.box(0,-12.1,side*3,11,.83,1.3,'#513424');
    for(let i=-2;i<=2;i++)g.box(2*i,-11.43,side*3,1.3,.52,1.4,'#a77342');
  }
  // Old survey beacon left by the last party to sound the bank.
  for(const s of [-1,1])for(const z of [-1,1]){
    g.bar([99+s*3,25,-92+z*3],[99+s,56,-92+z],.34,red);
    for(let i=0;i<6;i++)g.bar([99+s*1.6,32+i*4,-92+z*1.6],[99-s*1.6,36+i*4,-92+z*1.6],.15,iron);
  }
  g.box(99,56,-92,6,.37,6,red);g.pipe([99,56,-92],[99,58,-92],1.2,cream);
  g.finish();
  const cable=fittings(scene,rock,'Концы на берег');
  for(const sign of [-1,1])for(const z of [-1,1]){
    cable.pipe([sign*57,1,7*z],[sign*4,-12,4*z],.126,'#6a4328');
  }
  const lines=cable.finish();
  const jig=fittings(scene,root,'Ремонтная люлька');
  jig.box(-3,-8.4,18.3,6,.19,2.1,'#986239');
  for(const x of [-5.7,-.3]){
    for(const z of [17.4,19.2])jig.pipe([x,-8.5,z],[x,1.6,8.5],.059,iron);
    jig.pipe([x,-8.47,19.2],[x,-7.3,19.2],.062,gold);
  }
  jig.pipe([-5.7,-7.3,19.2],[-.3,-7.3,19.2],.06,gold);
  for(const x of [-5,-4.45])jig.box(x,-8.05,18.6,.48,.56,.52,red);
  const platform=jig.finish();
  const collar=collars(scene,root);
  const worker=buildGroundCrew(root,'Вера · моторист',7,'mechanic',{flags:false});
  worker.root.position.set(-2.51,-8.31,18.52);worker.root.rotation.y=Math.PI;
  const original=root.liftDrive.rotors.map(w=>w.shaft);
  root.liftDrive.rotors.forEach((w,i)=>w.shaft=run.rotors[i]);
  return {
    rock,
    step(t){
      lines.setEnabled(run.lashed);collar.setEnabled(run.bushed);
      worker.root.setEnabled(!run.diesel);platform.setEnabled(!run.diesel);
      if(!run.diesel)poseGroundCrew(worker,t,0,true,{lean:.32,lookDown:.45});
      root.liftDrive.power=root.liftDrive.speed=1;
    },
    dispose(){
      root.liftDrive.rotors.forEach((w,i)=>w.shaft=original[i]);
      for(const m of [rock,platform,collar])m.dispose(false,true);
      worker.root.dispose();
    }
  };
}
