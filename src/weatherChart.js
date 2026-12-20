import {weatherName} from './channelAir.js';
import {settlements} from './channelLife.js';

export function weatherChart(panel,world,traffic,visit){
  const station=id=>id==='factory'?'Винтовые заводы':id==='convoy'?'Конвой':id==='cruiser'?'Бродяга':id==='carrier'?'Авианосец':id==='tower'?'Остров печати':id==='yard'?'Порт-Авал':settlements[id].name;
  const air=world.air,sites=Object.entries(traffic.stops);
  panel.innerHTML='<div class="synoptic"><h2>Карта ветров</h2><canvas aria-label="Ла-Манш. Выберите точку для измерения"></canvas>'+
    '<div class="key"><b>↗</b> Куда дует ветер　 <b>▲</b> Подъём　 <b>▼</b> Спуск　 <b>▧</b> Дождь</div></div>'+
    '<div class="soundings"><button class="scale">Приблизить</button><h3></h3>'+
    '<div class="layers">'+[50,120,280].map(y=>'<button data-h="'+y+'">'+y+' м</button>').join('')+'</div>'+
    '<section></section><button class="visit">Осмотреть в 3D ↗</button><div class="stations">'+sites.map(([key])=>'<button data-station="'+key+'">'+station(key)+'<span></span></button>').join('')+
    '</div><p>Коснитесь карты, чтобы измерить ветер. У скал сравните потоки на разных высотах. При шквале катера ждут у причала.</p></div>';
  const $=s=>panel.querySelector(s),canvas=$('canvas'),g=canvas.getContext('2d');
  const ink='#143e49',red='#b54224',cream='#fff0ce';
  const shores=air.islands.map(i=>{
    const ring=[];
    for(let k=i.outline.length-3*i.segments;k<i.outline.length;k+=3){
      const x=i.outline[k],z=i.outline[k+2];
      ring.push(air.chart({x:i.p.x+x*i.c+z*i.s,z:i.p.z+z*i.c-x*i.s}));
    }
    return {i,ring};
  });
  const field=document.createElement('canvas'),paint=field.getContext('2d');
  let y=120,probe,center,scale,zoom=false,last=-1,dirty=true;
  const sample={};
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect();
    probe=[center[0]+(e.clientX-r.left-r.width/2)/scale,center[1]-(e.clientY-r.top-r.height/2)/scale];
    dirty=true;
  };
  panel.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.matches('.visit')){visit(air.point(...probe,y));return}
    if(b.dataset.h)y=+b.dataset.h;
    if(b.dataset.station)probe=air.chart(traffic.stops[b.dataset.station]);
    if(b.matches('.scale'))zoom=!zoom;
    if(zoom&&!b.dataset.h)center=probe.slice();
    dirty=true;
  };
  function draw(){
    const t=world.simTime,W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const resized=canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr);
    if(!dirty&&!resized&&t-last<.12)return;
    dirty=false;last=t;
    if(resized){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
    g.setTransform(dpr,0,0,dpr,0,0);
    if(!zoom)center=[-1260,-1020];
    scale=zoom?Math.min(W/890,H/610):Math.min(W/4100,H/2790);
    const X=e=>W/2+(e-center[0])*scale,Y=n=>H/2-(n-center[1])*scale;
    const read=(x,z)=>air.sample(air.point(center[0]+(x-W/2)/scale,center[1]-(z-H/2)/scale,y),t,sample);
    g.fillStyle='#cee1d6';g.fillRect(0,0,W,H);
    // Wind and vertical velocity are evaluated on the selected horizontal slice.
    const step=Math.max(7,Math.round(W/90));
    const cols=Math.ceil(W/step),rows=Math.ceil(H/step);
    if(field.width!==cols||field.height!==rows){field.width=cols;field.height=rows}
    paint.clearRect(0,0,cols,rows);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const w=read((i+.5)*step,(j+.5)*step);
      paint.fillStyle='#244a6f';paint.globalAlpha=.34*w.rain+.17*w.cloud;
      paint.fillRect(i,j,1,1);
      if(Math.abs(w.lift)>.24){
        paint.fillStyle=w.lift>0?'#e26f32':'#1f7996';
        paint.globalAlpha=Math.min(.57,Math.abs(w.lift)*.18);
        paint.fillRect(i,j,1,1);
      }
    }
    g.drawImage(field,0,0,cols*step,rows*step);
    g.strokeStyle='#19414c2b';g.lineWidth=1;
    const grid=scale*(zoom?100:500);
    g.beginPath();
    for(let x=X(0)%grid;x<W;x+=grid){g.moveTo(x,0);g.lineTo(x,H)}
    for(let z=Y(0)%grid;z<H;z+=grid){g.moveTo(0,z);g.lineTo(W,z)}
    g.stroke();
    for(const {i,ring} of shores){
      g.beginPath();
      for(const [e,n] of ring)g.lineTo(X(e),Y(n));
      g.closePath();g.fillStyle='#f7dfaa';g.fill();g.strokeStyle=ink;g.lineWidth=1.5;g.stroke();
      if((W>520||zoom)&&i.rx>130&&i!==air.islands[0]&&i!==air.islands[1]){
        const [e,n]=air.chart(i.p);
        g.fillStyle=ink;g.textAlign='center';g.font='italic 13px Georgia';
        g.fillText(i.name,X(e),Y(n)+4);
      }
    }
    const pitch=W<500?34:43;
    for(let z=18;z<H;z+=pitch)for(let x=18;x<W;x+=pitch){
      const w=read(x,z);
      const a=w.from*Math.PI/180;
      g.save();g.translate(x,z);g.rotate(a+Math.PI/2);
      const length=Math.min(pitch*.79,10+w.speed*1.35);
      g.strokeStyle=w.lift>.7?red:w.lift<-.7?'#155ca2':w.rain>.3?'#fff5d5':'#2149519c';
      g.lineWidth=Math.abs(w.lift)>.7?2:1.45;
      g.translate(-length/2,0);
      g.beginPath();g.moveTo(0,0);g.lineTo(length,0);g.lineTo(length-5,-3);g.moveTo(length,0);g.lineTo(length-5,3);g.stroke();
      g.fillStyle=g.strokeStyle;g.beginPath();g.arc(length*((t*w.speed*.03+x*.11)%1),0,1.8,0,Math.PI*2);g.fill();g.restore();
    }
    for(const [id,p] of sites){
      const [e,n]=air.chart(p),x=X(e),z=Y(n),name=station(id);
      g.font=W<500?'bold 11px Arial':'bold 14px Arial';g.textAlign='center';
      const width=g.measureText(name).width+16;
      const labelX=Math.min(W-width/2-3,Math.max(width/2+3,x));
      if(x>=0&&x<W&&z>=0&&z<H){
        g.fillStyle=ink;g.fillRect(labelX-width/2,z-32,width,23);
        g.fillStyle=cream;g.fillText(name,labelX,z-16);
        g.fillStyle=ink;g.beginPath();g.arc(x,z,5,0,Math.PI*2);g.fill();
      }
      const w=air.sample(p,t,sample);
      const row=$('[data-station="'+id+'"] span');
      row.textContent=w.rain>.55?'Шквал':w.speed.toFixed(1)+' м/с';
      row.classList.toggle('storm',w.rain>.55);
    }
    const x=X(probe[0]),z=Y(probe[1]);
    g.lineWidth=2.5;g.strokeStyle=red;g.beginPath();g.arc(x,z,11,0,Math.PI*2);
    g.moveTo(x-17,z);g.lineTo(x+17,z);g.moveTo(x,z-17);g.lineTo(x,z+17);g.stroke();
    const w=read(x,z);
    g.fillStyle=ink;g.textAlign='left';g.font='bold 14px Arial';g.fillText('С ↑',13,24);
    $('.scale').textContent=zoom?'Весь пролив':'Приблизить';
    for(const b of panel.querySelectorAll('[data-h]'))b.setAttribute('aria-pressed',String(+b.dataset.h===y));
    $('h3').textContent=weatherName(w);
    $('section').innerHTML=[['Ветер от',Math.round(w.from)%360+'° · '+w.speed.toFixed(1)+' м/с'],
      ['Вертикаль',(w.y>0?'+':'')+w.y.toFixed(1)+' м/с'],['Температура',w.temperature.toFixed(1)+' °C'],
      ['Давление',Math.round(w.pressure)+' гПа'],['Плотность',w.density.toFixed(3)+' кг/м³']].map(([label,v])=>'<div>'+label+'<b>'+v+'</b></div>').join('');
  }
  return {open(p){probe=air.chart(p);center=probe.slice();zoom=false;dirty=true},draw};
}
