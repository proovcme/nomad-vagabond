import {openRange} from '../meridian/ports.js';
import {oceanPorts} from './atlantic.js';
import {buildGeneratedIsland} from '../islandGenerator.js';
import {survey} from '../refit/anchorages.js';
import {names} from './exchange.js';

const stations=[
 ['tyne',-425,54,-520,202,113,'heath'],
 ['dogger',980,8,-1300,123,88,'shingle'],
 ['esbjerg',1265,67,-3040,210,120,'fields'],
 ['helgoland',-380,108,-2300,143,108,'downs']
];
export function* buildNorth(world,sea='north'){
 if(sea==='andes'||sea==='pacific'){openRange(world,sea);yield;return}
 const atlantic=sea===true||sea==='atlantic';
 const B=BABYLON;
 world.atlantic=atlantic;world.northern=true;
 const points=atlantic?oceanPorts:stations;
 world.northOrigin=new B.Vector3(...points[0].slice(1,4));world.northPorts=[];
 for(const [id,x,y,z,radiusX,radiusZ,coast] of points){
  const group=new B.TransformNode(names[id],world.scene);
  group.position.set(x,y,z);
  const generated=buildGeneratedIsland(world.scene,{seed:id,radiusX,radiusZ,depth:84,coast,coastSide:-1,quayApron:true,granite:true,fractured:true,parent:group});
  world.islands.push({group,generated,name:names[id]});
  const port=survey(id,names[id],group,generated);
  const post=port.end+23;
  port.box={x:11.92,z:post,y:port.surface(11.92,post)};
  world.northPorts.push(port);
  yield;
 }
}
