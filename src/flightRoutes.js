// Airspace reserved around terrain. Ground movement still uses the triangle solver.
const aircraftName=/^(passenger(?:Feeder|Express)|pcaCourier|doxOceanLiner|skySupplyAirship|contractScout|parkedAircraft)/;
const transportName=/^(passengerRunway|airfieldAccessPier|(?:east|west)(?:Airfield|FlourQuay|EngineeringQuay)|civilCoaster|industrialTug|carrier|Patrol|fleetCarrier|fleetTorpedoBoat|fleetDestroyer)/;

function meshBounds(mesh,padding=0){
  mesh.computeWorldMatrix(true);
  const {minimumWorld,maximumWorld}=mesh.getBoundingInfo().boundingBox;
  return {name:mesh.name,minX:minimumWorld.x-padding,maxX:maximumWorld.x+padding,
    minZ:minimumWorld.z-padding,maxZ:maximumWorld.z+padding,bottom:minimumWorld.y-padding,top:maximumWorld.y+padding};
}

function horizontalInterval(a,b,box,r){
  let low=0,high=1;
  for(const [key,min,max] of [['x',box.minX-r,box.maxX+r],['z',box.minZ-r,box.maxZ+r]]){
    const start=a[key],delta=b[key]-start;
    if(Math.abs(delta)<.00001){if(start<min||start>max)return null;continue;}
    const near=(min-start)/delta,far=(max-start)/delta;
    low=Math.max(low,Math.min(near,far));high=Math.min(high,Math.max(near,far));
    if(low>high)return null;
  }
  return [low,high];
}

function crosses(a,b,box,r,vertical){
  const range=horizontalInterval(a,b,box,r);
  if(!range)return false;
  const x=a.y+(b.y-a.y)*range[0],y=a.y+(b.y-a.y)*range[1];
  return Math.min(x,y)<box.top+vertical&&Math.max(x,y)>box.bottom-vertical;
}

export class ArchipelagoFlightRoutes {
  constructor(world){
    this.world=world;
    const base=world.vagabondBase.group;
    const moving=new Set();
    this.terrain=[];
    for(const {node,orbitRx,orbitRz,bobAmp} of world.floatingOrbiters){
      const meshes=node.getChildMeshes().filter(mesh=>mesh.checkCollisions&&mesh.getTotalVertices()>0);
      if(node.checkCollisions)meshes.unshift(node);
      if(!meshes.length)continue;
      const p=node.computeWorldMatrix(true).getTranslation();
      const bounds=meshes.map(mesh=>{moving.add(mesh);return meshBounds(mesh);});
      const rx=Math.max(...bounds.map(b=>Math.max(p.x-b.minX,b.maxX-p.x)));
      const rz=Math.max(...bounds.map(b=>Math.max(p.z-b.minZ,b.maxZ-p.z)));
      const radius=Math.hypot(rx,rz);
      this.terrain.push({name:node.name,minX:p.x-radius-2*orbitRx,maxX:p.x+radius+2*orbitRx,
        minZ:p.z-radius-2*orbitRz,maxZ:p.z+radius+2*orbitRz,
        bottom:Math.min(...bounds.map(b=>b.bottom))-bobAmp-7,top:Math.max(...bounds.map(b=>b.top))+bobAmp+11});
    }
    for(const mesh of world.scene.meshes){
      if(!mesh.checkCollisions||!mesh.getTotalVertices()||moving.has(mesh)||mesh.isDescendantOf(base)||aircraftName.test(mesh.name)||transportName.test(mesh.name))continue;
      const box=meshBounds(mesh,3);
      if(/(?:forest|industrial|ind|generatedIsland).*terrain|Meadow|HeadlandCollision/i.test(mesh.name))box.top+=14;
      this.terrain.push(box);
    }
    this.carrier=world.scene.getMeshByName('cfLoftedMainHull');
    this.carrierGroup=base;
    this.dynamic=[];
    this.refreshCarrier();
  }

  refreshCarrier(){
    if(!this.carrier)return;
    const base=this.carrierGroup.computeWorldMatrix(true).getTranslation();
    const hull=meshBounds(this.carrier,5);
    hull.top=Math.max(hull.top,base.y+56);
    hull.name='moving carrier';
    this.dynamic[0]=hull;
  }

  /** Reserve an entire corridor, including the wing envelope and space to climb. */
  build(pointAt,{name,radius,clearance,loop=false,segments=160,grade=.34}){
    const B=BABYLON;
    const points=Array.from({length:segments+1},(_,i)=>pointAt(i/segments));
    const distance=[0],floors=points.map(p=>p.y);
    const obstacles=[...this.terrain,...this.dynamic];
    for(let i=0;i<segments;i++){
      const a=points[i],b=points[i+1];
      distance.push(distance[i]+Math.hypot(b.x-a.x,b.z-a.z));
      for(const box of obstacles){
        if(box.top+clearance<=Math.min(a.y,b.y)||!horizontalInterval(a,b,box,radius))continue;
        if(Math.max(a.y,b.y)+clearance<box.bottom-16)continue;
        const floor=box.top+clearance;
        floors[i]=Math.max(floors[i],floor);floors[i+1]=Math.max(floors[i+1],floor);
      }
    }
    const full=distance.at(-1);
    for(let i=0;i<=segments;i++){
      for(let j=0;j<=segments;j++){
        let delta=Math.abs(distance[i]-distance[j]);
        if(loop)delta=Math.min(delta,full-delta);
        points[i].y=Math.max(points[i].y,floors[j]-grade*delta);
      }
    }
    const at=(t,result)=>{
      const phase=loop?(t%1+1)%1:Math.max(0,Math.min(1,t));
      const sample=phase*segments,i=Math.min(segments-1,Math.floor(sample));
      B.Vector3.LerpToRef(points[i],points[i+1],sample-i,result);return result;
    };
    return {name,radius,clearance,loop,segments,points,at,floorRange:[Math.min(...points.map(p=>p.y)),Math.max(...points.map(p=>p.y))]};
  }

  pose(route,phase,root,pitchLimit=.40){
    const B=BABYLON;
    const p=route.at(phase,root.position);
    const a=route.at(phase-.003,this.prev??=B.Vector3.Zero()),b=route.at(phase+.003,this.next??=B.Vector3.Zero());
    const tangent=b.subtractToRef(a,this.tangent??=B.Vector3.Zero());
    // The archipelago's carrier can move into a reserved lane after departure.
    // Start the climb ahead of its hull instead of letting an NPC cross it.
    for(const obstacle of this.dynamic){
      const distance=Math.max(obstacle.minX-p.x,p.x-obstacle.maxX,obstacle.minZ-p.z,p.z-obstacle.maxZ,0);
      if(p.y<obstacle.top+route.clearance&&p.y+route.clearance>obstacle.bottom&&distance<route.radius+46){
        const u=Math.max(0,Math.min(1,1-(distance-route.radius)/46));
        p.y+=(obstacle.top+route.clearance-p.y)*u*u*(3-2*u);
      }
    }
    const gate=route.loop?1:Math.min(1,phase*9,(1-phase)*9);
    this.world.railAirspace?.route(root,route.radius,route.clearance,Math.max(0,gate));
    const angle=Math.atan2(tangent.y,Math.hypot(tangent.x,tangent.z));
    root.rotation.x=Math.max(-pitchLimit,Math.min(pitchLimit,angle));
    root.rotation.y=Math.atan2(-tangent.x,-tangent.z);
  }

  blocking(a,b,radius=6,clearance=4){
    return this.world.railAirspace?.crossing(a,b,radius,clearance)||this.dynamic.find(box=>crosses(a,b,box,radius,clearance))||this.terrain.find(box=>crosses(a,b,box,radius,clearance));
  }

  steer(position,heading,radius=7){
    const B=BABYLON;
    const distance=56;
    const hit=this.blocking(position,position.add(heading.scale(distance)),radius,5);
    if(!hit)return heading;
    const options=[heading.add(new B.Vector3(0,.9,0)).normalize()];
    for(const angle of [Math.PI/3,-Math.PI/3,Math.PI*.72,-Math.PI*.72]){
      const c=Math.cos(angle),s=Math.sin(angle);
      options.push(new B.Vector3(heading.x*c+heading.z*s,Math.max(.18,heading.y),heading.z*c-heading.x*s).normalize());
    }
    const escape=options.find(dir=>!this.blocking(position,position.add(dir.scale(distance)),radius,5));
    return escape||new B.Vector3(0,1,0);
  }

  moveAircraft(position,direction,distance,radius=7){
    const target=position.add(direction.scale(distance));
    if(!this.blocking(position,target,radius,5)||!this.world.scene.collisionWorld)return target;
    return this.world.scene.collisionWorld.move(position,target,'aircraft');
  }
}

export function orbitRoute(space,name,center,side,axis,rx,rz,height,radius){
  return space.build(u=>{
    const a=u*Math.PI*2;
    const p=center.add(side.scale(Math.cos(a)*rx)).addInPlace(axis.scale(Math.sin(a)*rz));
    p.y+=height+Math.sin(a*2)*5;
    return p;
  },{name,radius,clearance:12,loop:true});
}

export function shuttleRoutes(space,fields){
  return fields.ports.map((from,index)=>{
    const sign=index?-1:1,to=fields.ports[1-index],{axis,side}=fields;
    const length=Math.hypot(to.x-from.x,to.z-from.z);
    const options={name:index?'Ласточка · запад':'Ласточка · восток',radius:8.3,clearance:7,grade:.46,segments:112};
    const bend=(u,range)=>{
      const a=Math.min(1,u/range),b=Math.min(1,(1-u)/range);
      return a*a*(3-2*a)*b*b*(3-2*b);
    };
    let best=null;
    for(const offset of [0,48,-48,85,-85,130,-130,185,-185,240,-240]){
      const route=space.build(u=>{
        const travel=24+(length-48)*u;
        const lateral=-4*sign+offset*bend(u,.18);
        const p=from.add(axis.scale(sign*travel)).addInPlace(side.scale(lateral));
        p.y+=1.83+(to.y-from.y)*u+32*Math.sin(Math.PI*u);
        return p;
      },options);
      const thresholdRise=Math.max(route.points[0].y-from.y-1.83,route.points.at(-1).y-to.y-1.83);
      const score=thresholdRise+Math.abs(offset)*.005;
      if(!best||score<best.score)best={route,score};
      if(thresholdRise<.04)return route;
    }
    return best.route;
  });
}
