import {node,kit,sand,gold,iron,ink} from '../park/eastKit.js';
import {shine} from '../under/town.js';

// One radial texture shared by all pools. No shadow maps per lamp.
export function illumination(root,life,views,homes,owned){
  const B=BABYLON,V=B.Vector3,scene=root.getScene(),lamps=[];
  const tex=new B.DynamicTexture('Свет на мостовой',128,scene,false);
  const c=tex.getContext(),glow=c.createRadialGradient(64,64,0,64,64,64);
  glow.addColorStop(0,'rgba(255,209,127,.77)');glow.addColorStop(.63,'rgba(248,143,42,.14)');glow.addColorStop(1,'rgba(247,153,39,0)');
  c.fillStyle=glow;c.fillRect(0,0,128,128);tex.hasAlpha=true;tex.update();owned.push(tex);
  const pool=new B.StandardMaterial('Тёплый круг',scene);
  pool.diffuseTexture=tex;pool.useAlphaFromDiffuseTexture=true;pool.emissiveTexture=tex;
  pool.disableLighting=true;pool.alphaMode=B.Engine.ALPHA_ADD;pool.disableDepthWrite=true;owned.push(pool);
  function street(base,n,residential){
    const poles=kit(base,'Чугунные столбы'),lights=node(base,'Линия освещения'),bulbs=kit(lights,'Опаловые плафоны');
    const count=residential?2:8;
    for(let i=0;i<count;i++){
      const x=residential?(i?8:-8):(i%4-1.5)*15,z=residential?5.84:i<4?12.4:-13.46;
      poles.pipe([x,0,z],[x,4.62,z],.081,ink);poles.pipe([x,0,z],[x,.63,z],.21,iron);
      poles.pipe([x,4.1,z],[x,4.21,z],.36,gold);
      poles.pipe([x,4.76,z],[x,4.91,z],.42,ink);
      bulbs.oval(x,4.49,z,.55,.61,.55,sand);
      const disc=B.MeshBuilder.CreateGround('Ореол',{width:residential?5.1:8.4,height:residential?3.6:5.11},scene);
      disc.position.set(x,.039,z-(residential?1.24:0));disc.material=pool;disc.parent=lights;disc.isPickable=false;
    }
    poles.finish();
    const m=shine(bulbs.finish(),'Молочное стекло',3.3,1.67,.41,owned);
    lamps.push(()=>{lights.setEnabled(n.lit.street>0);m.emissiveColor.set(4*n.lit.street,2.1*n.lit.street,.62*n.lit.street)});
  }
  const slots=[];
  for(const [i,n] of life.grid.nodes.entries()){
    const pad=node(root,'Районное освещение');
    pad.position.copyFrom(life.districts.rows[i].p);
    const home=homes[n.id]?.root;
    street(pad,n,false);
    const pane=node(pad,'Производственный свет'),f=kit(pane,'Фонари цеха');
    for(let j=0;j<4;j++)for(const d of [-1,1])f.box(13+d*(.87+1.41*j),3.49,-2.39,1.11,1.41,.054,sand);
    const glow=shine(f.finish(),'Окна мастерских',2,1.5,.4,owned);
    lamps.push(()=>{pane.setEnabled(n.lit.shop>0&&life.grid.local.connected('press/'+n.id));glow.emissiveColor.set(3*n.lit.shop,1.68*n.lit.shop,.69*n.lit.shop)});
    if(home){
      const hall=node(root,'Ночной двор');
      hall.position.copyFrom(home.computeWorldMatrix(true).getTranslation());hall.rotationQuaternion=home.absoluteRotationQuaternion.clone();
      street(hall,n,true);
      if(n.id!=='mine')for(let j=0;j<4;j++){
        const w=node(hall,'Ночная смена'),k=kit(w,'Окна');
        for(let l=2;l<=(n.id==='dover'||n.id==='boulogne'?4:2);l++){
          if(l>2&&(l+j+i)%3===1)continue;
          for(const d of [-1,1])k.box(-6+4*j+d*.81,l*3.25+1.39,.26,1.37,1.44,.031,sand);
        }
        shine(k.finish(),'Тёплый свет',1.72,.83,.26,owned);
        lamps.push(()=>w.setEnabled(n.lit.home>j/4&&life.grid.local?.connected(n.id)!==false));
      }
      slots.push(hall);
    }else slots.push(pad);
  }
  return (i,id)=>{
    const anchor=slots[i];
    views.lights=homes[life.grid.nodes[i].id]?[anchor,[0,7,0],[-14,11,29]]:[anchor,[1,4,0],[24,18,44]];
    for(const light of lamps)light();
  };
}
