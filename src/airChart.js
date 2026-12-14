import { FAIRWAY } from './content/fairway.js';
import { channelShoreNames } from './content/channelGeography.js';

// Printed route chart: north follows the compass (+Z), east is +X.
export function drawAirChart(canvas,world,ship,base){
  const w=window.innerWidth<620?440:680,h=430,ink='#233f47',red='#a23c27';
  canvas.width=w*2;canvas.height=h*2;
  const c=canvas.getContext('2d');c.setTransform(2,0,0,2,0,0);
  const islands=[...world.islands,...(world.woodlandIslands??[]).map(({root,island,name})=>({group:root,generated:island,name}))];
  const toChart=world.channel?.toChart||((x,z)=>[x,z]);
  const rimByIsland=new Map();
  for(const island of islands){
    const g=island.generated?.geometry;
    if(!g)continue;
    const rim=[],start=1+(g.rings-1)*g.segments;
    const B=BABYLON,matrix=island.group.computeWorldMatrix(true);
    for(let j=0;j<g.segments;j+=2){
      const {x,z}=B.Vector3.TransformCoordinates(B.Vector3.FromArray(g.top.positions,(start+j)*3),matrix);
      rim.push(toChart(x,z));
    }
    rimByIsland.set(island,rim);
  }
  const lights=[...islands.map(island=>island.lighthouseLandmark?.root).filter(Boolean),
    ...(world.channel?.navigationBeacons||[])];
  const patrol=world.airLine?.carrierGroup.ships.map(vessel=>vessel.getAbsolutePosition())||[];
  const bounds=[...islands.map(i=>i.group.getAbsolutePosition()),ship.group.position,...patrol,
    ...lights.map(light=>light.getAbsolutePosition())];
  if(world.missionTarget)bounds.push(world.missionTarget.position);
  const projected=[...bounds.map(p=>toChart(p.x,p.z)),...[...rimByIsland.values()].flat()];
  for(const coast of world.channel?.coasts||[])for(const point of coast)projected.push(toChart(...point));
  const xs=projected.map(p=>p[0]),zs=projected.map(p=>p[1]);
  const left=Math.min(...xs)-95,right=Math.max(...xs)+95,top=Math.max(...zs)+85,bottom=Math.min(...zs)-85;
  const scale=Math.min((w-110)/(right-left),(h-105)/(top-bottom));
  const px=x=>w*.5+(x-(left+right)*.5)*scale,py=z=>h*.49-(z-(top+bottom)*.5)*scale;
  const point=(x,z)=>{
    const [east,north]=toChart(x,z);
    return [px(east),py(north)];
  };
  const stroke=(points,color,width=1,close=false)=>{
    c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));
    if(close)c.closePath();c.strokeStyle=color;c.lineWidth=width;c.stroke();
  };
  const paper=c.createLinearGradient(0,0,w,h);
  paper.addColorStop(0,'#e7dfbd');paper.addColorStop(.42,'#faf1d6');paper.addColorStop(1,'#e6d3a9');
  c.fillStyle=paper;c.fillRect(0,0,w,h);
  const grid=scale<.13?500:200;
  for(let x=Math.floor(left/grid)*grid;px(x)<w-12;x+=grid)if(px(x)>12)stroke([[px(x),11],[px(x),h-12]],'#9aafa064',.7);
  for(let z=Math.floor(bottom/grid)*grid;py(z)>12;z+=grid)if(py(z)<h-12)stroke([[12,py(z)],[w-12,py(z)]],'#9aafa064',.7);
  c.strokeStyle=ink;c.lineWidth=1.4;c.strokeRect(6,6,w-12,h-12);c.lineWidth=.6;c.strokeRect(10,10,w-20,h-20);
  // An engraved title block and sheet divisions frame the navigation area.
  c.fillStyle='#f4e8cb';c.fillRect(14,14,146,42);
  c.font='bold 15px Georgia';c.fillStyle=ink;c.fillText(world.channel?'ЛА-МАНШ':'АРХИПЕЛАГ',21,33);
  c.font='10px monospace';c.fillStyle='#685c47';c.fillText(world.channel?'КАРТА ФАРВАТЕРОВ':'СЕКТОР '+world.seedStr,21,47);
  stroke([[19,53],[144,53]],'#977b50',.8);
  for(let j=1;j<8;j++){const xx=10+j*(w-20)/8;stroke([[xx,6],[xx,11]],ink,1);}
  for(let j=1;j<6;j++){const yy=10+j*(h-20)/6;stroke([[6,yy],[11,yy]],ink,1);}
  const labels=[{l:14,r:162,t:14,b:56},{l:w-48,r:w-12,t:14,b:62}];
  const label=(x,y,text,color,italic=false)=>{
    c.font=(italic?'italic ':'')+'bold 13px Georgia';const width=c.measureText(text).width;
    let best;
    for(const [dx,dy] of [[9,-9],[9,18],[-width-9,-9],[-width-9,18],[8,-27],[8,36],[-width-9,-27],
      [-width-9,36],[20,-43],[-width-20,-43],[20,52],[-width-20,52]]){
      const xx=Math.max(16,Math.min(w-width-16,x+dx)),yy=Math.max(26,Math.min(h-43,y+dy));
      const rect={l:xx-2,r:xx+width+2,t:yy-13,b:yy+2};
      if(!labels.some(r=>r.l<rect.r && r.r>rect.l && r.t<rect.b && r.b>rect.t)){best=[xx,yy,rect];break;}
    }
    if(!best)return;
    labels.push(best[2]);c.lineWidth=3;c.strokeStyle='#f4e9cd';c.strokeText(text,best[0],best[1]);
    c.fillStyle=color;c.fillText(text,best[0],best[1]);
  };
  if(world.channel){
    c.setLineDash([2.5,3.5]);
    for(const coast of world.channel.coasts)stroke(coast.map(p=>point(...p)),'#726c5087',1.15);
    c.setLineDash([]);
    for(const [index,position] of [[0,[-.68,51.01]],[1,[-.55,49.13]]]){
      const [x,y]=point(...world.channel.toWorld(position));
      label(x,y,channelShoreNames[index],'#6f6248',true);
    }
  }
  for(const island of islands){
    const center=island.group.getAbsolutePosition(),[x,y]=point(center.x,center.z),outline=rimByIsland.get(island);
    if(island===base){
      const [vx,vz]=toChart(Math.cos(island.group.rotation.y),-Math.sin(island.group.rotation.y));
      c.save();c.translate(x,y);c.rotate(Math.atan2(-vz,vx));
      c.beginPath();c.moveTo(-17,0);c.lineTo(-8,-4);c.lineTo(14,-3);c.lineTo(16,2);c.lineTo(-8,4);c.closePath();c.fillStyle=ink;c.fill();c.restore();
    }else if(outline){
      const rim=outline.map(([east,north])=>[px(east)-x,py(north)-y]);
      c.save();c.translate(x,y);
      for(const [size,fill,edge] of [[1.12,'#c2c9ac','#89998b'],[1,'#aeb48a','#526f65'],[.76,'#d2ca9d','#a3a37b'],[.44,'#e6d5a8','#b7ac85']]){
        stroke(rim.map(([a,b])=>[a*size,b*size]),edge,.85,true);c.fillStyle=fill;c.fill();c.stroke();
      }
      for(let j=2;j<rim.length;j+=3){
        const [rx,ry]=rim[j];
        if(ry<0 || rx< -5)continue;
        stroke([[rx*.93,ry*.93],[rx*1.13+1.4,ry*1.13+2.1]],'#797952',.56);
      }
      c.restore();
    }
    label(x,y,island.name,ink);
  }
  for(const light of lights){
    const worldPoint=light.getAbsolutePosition(),[x,y]=point(worldPoint.x,worldPoint.z);
    stroke([[x,y-4],[x+3.5,y],[x,y+4],[x-3.5,y]],red,1.3,true);
    c.fillStyle=red;c.fillRect(x-1,y-1,2,2);
  }
  if(world.channel?.industry){
    const {rig,dredger}=world.channel.industry;
    for(const site of [rig,dredger]){
      const pos=site.group.getAbsolutePosition(),[x,y]=point(pos.x,pos.z);
      if(site===rig){
        stroke([[x-5,y+4],[x,y-8],[x+5,y+4]],red,2);
        stroke([[x-6,y],[x+6,y]],red,1.5);
        stroke([[x-7,y+6],[x+7,y+6]],ink,2.4);
      }else{
        stroke([[x-7,y-1],[x-4,y+4],[x+4,y+4],[x+7,y-1]],ink,2,true);
        stroke([[x-3,y-2],[x-2,y-7],[x+6,y+1]],red,2);
      }
      label(x,y,site.name,red);
    }
  }
  const railways=world.channel?.railways||[];
  const railwayInk='#725232';
  for(const railway of railways){
    const ends=railway.stations.map(p=>point(p.x,p.z));
    stroke(ends,'#f4ead0',3.7);
    c.setLineDash([2,1.5]);stroke(ends,railwayInk,1.9);c.setLineDash([]);
    for(const [x,y] of ends){c.fillStyle=railwayInk;c.fillRect(x-1.9,y-1.9,3.8,3.8);}
  }
  const ferry=world.channel?.cableFerry;
  if(ferry){
    const p=ferry.cabin.position,[x,y]=point(p.x,p.z);
    stroke(ferry.ends.map(end=>point(end.x,end.z)),'#176e65',1.6);
    c.fillStyle='#176e65';c.fillRect(x-3,y-2,6,4);
    label(x,y,'Паром · '+ferry.manifest,'#176e65');
    c.font='11px Georgia';c.fillStyle='#176e65';
    c.fillText('Тросовая переправа · '+ferry.state+' · питание '+Math.round(ferry.power*100)+'%',22,h-48);
  }
  const packets=world.channel?.packetRoutes||[];
  for(const route of packets){
    const ports=route.stops.map(p=>point(p.x,p.z));
    c.setLineDash([3,3]);stroke(ports,'#376975',1.1,true);c.setLineDash([]);
    for(const [x,y] of ports){c.fillStyle='#376975';c.fillRect(x-2.4,y-2.4,4.8,4.8);}
  }
  for(const island of islands){
    if(!island.quay || !island.landingZone)continue;
    const runway=BABYLON.Vector3.TransformCoordinates(island.landingZone.localPos,island.group.computeWorldMatrix(true));
    const [x,y]=point(runway.x,runway.z);
    stroke([[x-5,y+2],[x+5,y-2]],red,2.2);
  }
  if(world.airLine){
    const ports=world.airLine.fields.ports.map(p=>point(p.x,p.z));
    c.setLineDash([7,4]);stroke(ports,red,1.7);c.setLineDash([]);
    for(const [x,y] of ports){c.fillStyle='#f3e8c9';c.fillRect(x-3.3,y-3.3,6.6,6.6);c.strokeStyle=red;c.strokeRect(x-3.3,y-3.3,6.6,6.6);}
    const quays=world.airLine.quays.map(q=>point(q.berth.x,q.berth.z));
    const berth=world.airLine.freightStatus;
    stroke(quays,'#325961',1);
    quays.forEach(([qx,qy],i)=>{
      const held=berth.port===i && berth.mode==='inspection';
      const colour=held?red:'#325961';
      c.fillStyle=colour;c.fillRect(qx-2.5,qy-2.5,5,5);
      if(held)label(qx,qy+11,'Досмотр',colour);
    });
    const coaster=world.airLine.harbourShips[0].position;
    c.beginPath();c.arc(...point(coaster.x,coaster.z),3.2,0,2*Math.PI);c.fillStyle='#325961';c.fill();
    for(const [i,position] of patrol.entries()){
      const [x,y]=point(position.x,position.z);
      stroke([[x-5,y],[x,y-3.5],[x+5,y],[x,y+3.5]],ink,1.4,true);
      if(i===0){
        c.beginPath();c.arc(x,y,325*scale,0,Math.PI*2);c.strokeStyle=red;c.lineWidth=1.4;
        c.setLineDash([3,2]);c.stroke();c.setLineDash([]);
        label(x,y,'«Чайка» · закрытая зона',red);
      }
    }
    const flight=world.airLine.planes[1].root.position;
    c.beginPath();c.arc(...point(flight.x,flight.z),3.2,0,2*Math.PI);c.fillStyle=red;c.fill();
  }
  const p=ship.group.position,[x,y]=point(p.x,p.z);
  c.save();c.translate(x,y);
  const f=ship.group.getDirection(new BABYLON.Vector3(0,0,-1));const [fx,fz]=toChart(f.x,f.z);c.rotate(Math.atan2(fx,fz));
  c.beginPath();for(const [i,[xx,yy]] of [[0,-8],[2,-2],[8,2],[8,4],[2,3],[1,7],[-1,7],[-2,3],[-8,4],[-8,2],[-2,-2]].entries())c[i?'lineTo':'moveTo'](xx,yy);
  c.closePath();c.strokeStyle='#fbf0d3';c.lineWidth=2.2;c.stroke();c.fillStyle=red;c.fill();c.restore();label(x,y,'Ваш борт',red,true);
  if(world.missionTarget){const t=world.missionTarget.position,[tx,ty]=point(t.x,t.z);
    stroke([[tx,ty-5],[tx+5,ty],[tx,ty+5],[tx-5,ty]],red,1.4,true);label(tx,ty,world.missionTarget.name,red,true);}
  c.save();c.translate(w-35,48);stroke([[0,-16],[-6,9],[0,4],[6,9],[0,-16]],ink,1.1);
  c.fillStyle=ink;c.beginPath();c.moveTo(0,-16);c.lineTo(-6,9);c.lineTo(0,4);c.fill();
  c.font='bold 11px Georgia';c.fillText('С',-4,-20);c.restore();
  c.font='12px Georgia';c.fillStyle=ink;
  // Four alternating engraved divisions; metres per sheet depend on its extent.
  const unit=Math.pow(10,Math.floor(Math.log10(80/scale)));
  const metres=unit*Math.max(1,Math.floor(80/scale/unit)),quarter=metres*scale/4;
  for(let i=0;i<4;i++){
    c.fillStyle=i%2?'#f6ebd1':ink;c.fillRect(22+i*quarter,h-30,quarter,4);
  }
  c.strokeStyle=ink;c.lineWidth=.8;c.strokeRect(22,h-30,4*quarter,4);
  c.fillStyle=ink;c.fillText('0',20,h-13);c.fillText(metres+' м',22+4*quarter-9,h-13);
  if(world.airLine){c.setLineDash([6,3]);stroke([[w-169,h-24],[w-142,h-24]],red,1.6);c.setLineDash([]);c.fillStyle=ink;
    c.fillText(`Рейс ${FAIRWAY.service.number} «${FAIRWAY.service.callsign}»`,w-136,h-20);}
  if(railways.length){
    c.setLineDash([2,1.5]);stroke([[w-169,h-41],[w-142,h-41]],railwayInk,1.9);c.setLineDash([]);
    c.fillStyle=ink;c.fillText('Железная дорога',w-136,h-37);
  }
  if(packets.length){
    c.setLineDash([3,3]);stroke([[w-169,h-57],[w-142,h-57]],'#376975',1.1);c.setLineDash([]);
    c.fillStyle=ink;c.fillText('Почтовые катера',w-136,h-53);
  }
  if(lights.length){
    const x=w-156,y=h-73;
    stroke([[x,y-4],[x+3.5,y],[x,y+4],[x-3.5,y]],red,1.3,true);
    c.fillStyle=red;c.fillRect(x-1,y-1,2,2);
    c.fillStyle=ink;c.fillText('Маяки',w-136,h-69);
  }
  c.setTransform(1,0,0,1,0,0);
}
