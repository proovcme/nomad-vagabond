import {makeSolid} from '../collisions.js?v=mission1';

export function buildWindGenerator(scene, name, parent, position, materials) {
  const B=BABYLON;
  const {wire,timber,enamel}=materials;
  const box=(root,name,material,[x,y,z],[width,height,depth],solid=false)=>{
    const mesh=B.MeshBuilder.CreateBox(name,{width,height,depth},scene);
    mesh.parent=root;mesh.position.set(x,y,z);mesh.material=material;
    if(solid)makeSolid(mesh);
    return mesh;
  };
  const tower=new B.TransformNode(name,scene);
  tower.parent=parent;tower.position.copyFrom(position);
  box(tower,'windGeneratorFooting',enamel,[0,1.2,0],[6,2.4,6],true);
  for(const x of [-1.8,1.8])for(const z of [-1.8,1.8]){
    const foot=new B.Vector3(x,2.4,z),top=new B.Vector3(x*.35,21,z*.35);
    const leg=B.MeshBuilder.CreateTube('windGeneratorLatticeLeg',{path:[foot,top],radius:.18,tessellation:5},scene);
    leg.parent=tower;leg.material=wire;
  }
  for(const y of [5,10,15,20])box(tower,'windGeneratorBrace',wire,[0,y,0],[3.7-y*.10,.22,3.7-y*.10]);
  const turbineHead=new B.TransformNode('windGeneratorYaw',scene);
  turbineHead.parent=tower;turbineHead.position.y=21.4;
  box(turbineHead,'windGeneratorNacelle',enamel,[0,0,-.85],[1.1,1,2.4]);
  box(turbineHead,'windGeneratorTail',timber,[0,.58,-3.1],[.18,1.15,2.4]);
  const turbineRotor=new B.TransformNode('windGeneratorRotor',scene);
  turbineRotor.parent=turbineHead;turbineRotor.position.z=.8;
  const sails=[];
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4;
    const blade=box(null,'windGeneratorSail',timber,[-Math.sin(angle)*2.59,Math.cos(angle)*2.59,0],[.72,4.25,.12]);
    blade.rotation.set(0,.25,angle);
    sails.push(blade);
  }
  const rotorMesh=B.Mesh.MergeMeshes(sails,true,true);
  rotorMesh.parent=turbineRotor;rotorMesh.material=timber;
  const localWind=new B.Vector3(),worldToTower=new B.Matrix();
  return {
    root:tower,
    update(dt,wind){
      const speed=Math.hypot(wind.x,wind.z);
      if(speed>0){
        tower.computeWorldMatrix().invertToRef(worldToTower);
        B.Vector3.TransformNormalToRef(wind,worldToTower,localWind);
        turbineHead.rotation.y=Math.atan2(localWind.x,localWind.z);
      }
      turbineRotor.rotation.z+=dt*(this.generator?this.generator.rpm*Math.PI/30:.54*speed);
      return speed;
    },
  };
}

export function placeIslandWindGenerators(scene, island, sites, finishes) {
  const materials={wire:finishes.get('blue'),timber:finishes.get('timber'),enamel:finishes.get('ivory')};
  return sites.map(([x,z],i)=>{
    const position=new BABYLON.Vector3(x,island.generated.getHeight(x,z)-.35,z);
    return buildWindGenerator(scene,island.group.name+'WindGenerator'+i,island.group,position,materials);
  });
}
