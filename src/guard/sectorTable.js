import {course} from './listening.js';

const cream='#f7e4b7',orange='#ffb557',ice='#89e4de',red='#ff846a';
export function sectorTable(c,s){
  const w=s.wave,t=s.age;
  const text=(x,y,n,value,color=cream,max=425)=>{
    c.font='bold '+n+'px Georgia';c.fillStyle=color;c.fillText(value,x,y,max);
  };
  const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
  const line=(x,y,u,v,col,width=2)=>{
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  };
  const xy=p=>[287+p.x*.075,278-p.z*.075];
  rect(0,0,1024,512,'#10252b');
  rect(12,65,544,431,'#17363a');
  text(27,44,31,'ГРУППА    /    ПЕРЕХВАТ');
  text(585,43,27,s.result?w.brief:'ПОСТЫ   •   01 — 06',orange);
  for(let i=0;i<13;i++)line(24+i*43,70,24+i*43,495,'#285257',1);
  for(let i=0;i<10;i++)line(16,87+i*43,554,87+i*43,'#285257',1);
  c.save();c.beginPath();c.rect(12,65,544,431);c.clip();
  // Divide the sheet by the same nearest-station geometry as handover.
  for(const a of w.stations){
    const [x,y]=xy(a);
    for(const b of w.stations)if(a.row.i<b.row.i){
      const [u,v]=xy(b),mx=(x+u)/2,my=(y+v)/2;
      let start=-50,end=50;
      for(const other of w.stations)if(other!==a&&other!==b){
        const [px,py]=xy(other);
        const d=(px-x)*(v-y)-(py-y)*(u-x),l=((px-u)*(px-x)+(py-v)*(py-y))/2;
        if(d>0)end=Math.min(end,l/d);
        else if(d<0)start=Math.max(start,l/d);
        else if(l<0)end=start;
      }
      if(start<end)line(mx+start*(v-y),my-start*(u-x),mx+end*(v-y),my-end*(u-x),'#597474');
    }
    const col=!a.row.wired?red:a===w.chosen.owner?orange:cream;
    rect(x-5,y-5,10,10,col);text(x+9,y+6,17,'0'+(a.row.i+1),col);
  }
  for(const g of w.groups)if(!g.outcome&&g.fix&&t-g.fix.at<14){
    const color=t-g.fix.at>7?red:g===w.chosen?orange:cream;
    for(const f of g.history){const [x,y]=xy(f);rect(x-2,y-2,4,4,color)}
    const [x,y]=xy(g.fix);text(x+10,y-10,23,g.id,color);
    line(x,y-8,x-7,y+6,color,3);line(x,y-8,x+7,y+6,color,3);line(x-7,y+6,x+7,y+6,color,3);
  }
  const a=s.watch.pilot,[x,y]=xy(a),angle=a.heading*Math.PI/180;
  c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.strokeStyle=ice;c.lineWidth=3;c.stroke();
  line(x,y,x+28*Math.sin(angle),y-28*Math.cos(angle),ice,3);text(x-67,y+5,20,'Сова',ice);c.restore();
  for(const [i,g] of w.groups.entries()){
    const y=70+i*94,f=g.fix,b=g.owner,p=g.pending?.to;
    const age=f&&Math.floor(t-f.at);
    rect(573,y,435,86,g===w.chosen?'#33534c':'#153338');
    const station=b?'0'+(b.row.i+1)+'   '+b.row.n.name:'поиск';
    text(585,y+32,26,g.id+'    /    '+(g.outcome||station),g===w.chosen?orange:cream,407);
    text(586,y+68,22,g.outcome?g.goal.row.n.name:p?'→  '+p.row.n.name+'   ·   приём':!b?.row.wired?'Нет связи':!f||age>=7?'Нет засечки':f.source+'    ·    '+age+' с    /    '+Math.round(f.y)+' м',p?orange:ice,404);
  }
  text(586,389,25,'Сова    /    '+course(a.heading)+'    ·    '+Math.round(a.y)+' м',ice);
  text(586,433,24,s.result?s.note:a.loss||(!w.connected?'Радиоканал закрыт':s.watch.radio||'Вызов'),cream,409);
  text(586,478,23,w.chosen.pending?'Ожидается приём цели':a.manual?'Ведёт пилот':'Ведёт экипаж',orange);
}
