import {fittings,plaque} from '../props/shipInteriors.js';

// Interpretive rooms. The project sheets give the envelope, not the equipment.
export const services={
  chain:['Цепной ящик','Под палубой свисают две ветви цепи. Внизу видны звенья на решётчатом настиле.'],
  water:['Форпик','В носовой оконечности видны поперечные связи, цистерна и уровнемер.'],
  pump:['Насосная','У трубопровода стоят два насоса с маховиками. Остановите ход, чтобы рассмотреть спицы.'],
  gear:['Шкиперская','На стеллажах уложены бухты троса, на стойках стоят вьюшки для швартовов.'],
  clinic:['Лазарет','Между койками стоят перегородки. У входа виден медицинский шкаф.'],
  galley:['Камбуз','Котлы стоят под вытяжным колпаком, рядом видны мойка и полки для посуды.'],
  vent:['Вентиляция','Вентиляторы и воздуховоды показаны в игровой реконструкции.'],
  uptake:['Дымоходы','Каналы от котельных сходятся под общей трубой. Их форма условная.'],
  shell:['Закрытый объём','Показаны только внешние границы. Внутреннее устройство в экспозиции не воспроизводится.'],
  aft:['Ахтерпик','Кормовая цистерна показана рядом с румпельным отделением.'],
  passage:['Переход','Между ярусами проложены трапы, под подволоком идут трубы.'],
  torpedo:['Торпедный погреб','На стеллажах уложены запасные торпеды с латунными обручами и хвостовым оперением, под подволоком проходит балка тали.']
};

export function serviceRoom(root,k,[a,b,y,top,type],motions){
  const scene=root.getScene(),{box,bar,pipe,hoop,oval}=k;
  const w=b-a,h=top-y,x=(a+b)/2,u=Math.min(1,h/3.2,w/4);
  const gold='#f5b143',cream='#ffedcd',blue='#285166',dark='#142937',sea='#37898c',rust='#c94d2c',steel='#85a3a9';
  const base=y+.18*u;
  box(x,y+h/2,-1.62*u,w-.17,h-.19*u,.12*u,dark);
  for(const X of [a+.1,b-.1])box(X,y+h/2,-.68*u,.15,h-.07*u,1.31*u,steel);
  for(const Y of [y+.09*u,top-.09*u])box(x,Y,-.75*u,w-.12,.17*u,1.46*u,blue);
  for(let X=a+.54*u;X<b-.23*u;X+=1.46*u)box(X,y+h/2,-1.49*u,.09*u,h-.39*u,.1*u,blue);
  function wheel(X,Y,r,fan){
    const hub=new BABYLON.TransformNode('Service rotor',scene);
    hub.parent=root;hub.position.set(X,Y,-.17*u);
    const rotor=fittings(scene,hub,'Service rotor vanes');
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4,c=Math.cos(t),s=Math.sin(t);
      if(fan)rotor.oval(c*r*.52,s*r*.52,0,.81*r,.29*r,.075*r,cream,t+.26);
      else rotor.bar([0,0,0],[c*r,s*r,0],.045*r,gold);
    }
    rotor.pipe([0,0,-.12*u],[0,0,.1*u],.21*r,rust);
    rotor.finish();
    hoop(X,Y,-.22*u,r*2,.124*r,fan?steel:rust,'z');
    motions.push(t=>hub.rotation.z=t*(fan?3.9:1.6));
  }
  if(type==='water'||type==='aft'){
    box(x,y+.39*h,-.91*u,w-.49*u,h*.66,.78*u,sea);
    box(x,y+.72*h,-.9*u,w-.47*u,.087*u,.87*u,'#9bebe0');
    for(let X=a+1.1*u;X<b-.5*u;X+=1.95*u){
      box(X,y+h/2,-.48*u,.09*u,h-.28*u,.19*u,blue);
      bar([X,base,-.48*u],[Math.min(b-.2,X+1.95*u),y+.32*h,-.48*u],.051*u,steel);
    }
    for(let j=1;j<10;j++)box(a+.67*u,y+h*j/11,-.26*u,(j%2?.48:.73)*u,.061*u,.06*u,cream);
    pipe([b-.71*u,base,-.35*u],[b-.71*u,top-.13*u,-.35*u],.095*u,gold);
  }else if(type==='chain'){
    const r=Math.min(.36*u,w/24);
    for(const s of [-1,1]){
      const X=x+s*.214*w;
      pipe([X,top-.16*h,-.69],[X,top-.13,-.69],r*1.72,steel);
      for(let j=0;j<Math.ceil(.61*h/(1.32*r));j++){
        hoop(X,top-.14*h-j*r*1.32,-.57,1.83*r,.43*r,j%2?steel:gold,j%2?'x':'z');
      }
    }
    for(let i=0;i<4;i++)for(let j=0;j<11-i;j++){
      const X=x+(j-(10-i)/2)*1.84*r;
      hoop(X,base+r*(1.3+i*1.19),-.75+i*.14,r*1.97,r*.47,(i+j)%3?steel:gold,'z');
    }
    box(x,base+.14,-.27,w-.49,.22,.46,rust);
  }else if(type==='pump'||type==='vent'){
    const fan=type==='vent',r=Math.min(w*.181,h*.298),Y=y+.45*h;
    for(const s of [-1,1]){
      const X=x+s*.224*w;
      box(X,base+.35*h,-.98,2.24*r,.68*h,.8,blue);
      pipe([X,Y,-.67],[X,Y,-.37],r*1.04,dark);
      wheel(X,Y,r,fan);
      if(!fan){
        pipe([X,base+.12,-.98],[X,top-.33,-.98],.163*u,sea);
        box(X,base+.17,-.63,2.5*r,.31,.94,steel);
      }
    }
    pipe([a+.17,top-.38*u,-.77],[b-.17,top-.38*u,-.77],.134*u,fan?steel:gold);
  }else if(type==='gear'){
    const count=Math.max(2,Math.floor(w/3)),d=Math.min(w/count*.78,h*.56);
    box(x,base+.36*u,-.71,w-.39,.18*u,1.18,steel);
    for(let i=0;i<count;i++){
      const X=a+w*(i+.5)/count,Y=base+.45*u+.5*d;
      for(let j=0;j<5;j++)hoop(X,Y,-.71,d*(1-.18*j),d*.088,i%2?gold:cream,'z');
      for(const sign of [-1,1])bar([X, Y,-.43],[X+sign*.42*d,base+.41*u,-.43],.069*u,rust);
      pipe([X,Y,-.78],[X,Y,-.24],d*.108,steel);
    }
  }else if(type==='clinic'||type==='galley'){
    const medic=type==='clinic';
    const rows=Math.max(1,Math.floor(h/2.9)),dy=h/rows;
    for(let j=0;j<rows;j++){
      const Y=y+j*dy;
      box(x,Y+.13,-.67,w-.3,.2,1.31,blue);
      box(x,Y+dy-.34,-.99,w-.43,.28,.7,cream);
      for(let X=a+1.67;X<b-1.6;X+=3.14){
        if(medic){
          for(let s of [-1,1])pipe([X+s,Y+.17,-.44],[X+s,Y+1.11,-.44],.063,steel);
          box(X,Y+.81,-.68,2.19,.25,.97,cream);
          box(X+.27,Y+.93,-.62,1.43,.32,1,sea);
          oval(X-.76,Y+1.06,-.73,.63,.24,.68,cream);
          box(X+1.37,Y+dy*.5,-.88,.085,dy-.55,1.1,steel);
        }else{
          box(X,Y+.68,-.86,2.88,.84,1.18,sea);
          for(const s of [-1,1]){
            pipe([X+s*.63,Y+1.08,-.83],[X+s*.63,Y+1.74,-.83],.51,steel);
            hoop(X+s*.63,Y+1.75,-.83,1.07,.084,gold,'y');
          }
          box(X,Y+dy-.67,-.73,2.74,.34,1.17,blue);
          pipe([X,Y+dy-.6,-.73],[X,Y+dy,-.73],.32,steel);
        }
      }
      if(medic){
        const X=b-1.32;
        box(X,Y+1.32,-.38,1.82,2.05,.51,cream);
        for(const s of [-1,1])box(X,Y+1.46,-.09,s>0?.37:1.23,s>0?1.23:.37,.065,rust);
      }
    }
  }else if(type==='passage'){
    for(let X=a+1.2;X<b-2;X+=4){
      for(const s of [-1,1])bar([X,base,-.67+s*.36],[X+1.41,top-.14,-.67+s*.36],.067,gold);
      for(let j=0;j<10;j++)box(X+j*.141,base+(h-.31)*j/10,-.67,.29,.097,.87,cream);
    }
  }else if(type==='uptake'){
    for(const s of [-1,1]){
      const X=x+s*2.15;
      pipe([x+s*6,y,-1.13],[X,y+h*.68,-1.13],1.09,rust);
      pipe([X,y+h*.68,-1.13],[X,top,-1.13],1.09,rust);
      for(let i=1;i<=5;i++)hoop(X,top-i*.77,-1.13,2.24,.088,gold,'y');
    }
  }else if(type==='shell'){
    const n=Math.ceil(w/2);
    const tones=['#213f51','#34596c','#447387','#558298','#4b778c','#3e637b','#324e63','#243d52','#1a3347'];
    for(let j=0;j<n;j++){
      const X=a+(j+.5)*w/n;
      box(X,y+h*.5,-.73,w/n-.051,h-.34,.24,tones[Math.round(j*8/(n-1))]);
      for(const t of [.09,.91])pipe([X,y+h*t,-.65],[X,y+h*t,-.5],.072,steel);
    }
    for(const f of [.06,.28,.58,.86,.96]){
      box(x,y+h*f,-.55,w-.21,.16,.15,steel);
      box(x,y+h*f-.14,-.46,w-.21,.083,.15,dark);
    }
    for(const X of [a+1.24,b-1.24]){
      box(X,y+h*.5,-.35,2.1,h-.39,.2,dark);
      for(const d of [-.54,.54])pipe([X+d,base,-.16],[X+d,top-.19,-.16],.08,steel);
      for(let j=0;j<23;j++)box(X,base+.25+.59*j,-.17,1.3,.069,.076,gold);
    }
    for(let j=0;j<4;j++){
      const Y=y+h*(.12+.226*j);
      box(x,Y,-.37,w-4.9,.18,.54,blue);
      for(const s of [-1,1]){
        const X=x+s*(w*.5-3.64);
        bar([X,Y,-.28],[X-s*1.05,Y-.96,-.28],.082,steel);
        box(X,Y+.21,-.19,.66,.16,.16,cream);
      }
    }
  }else if(type==='torpedo'){
    // Overhead loading rail + racks of spare torpedoes with brass warhead bands and red fins.
    box(x,top-.36*u,-.55*u,w-.45*u,.14*u,.22*u,gold);
    const rows=Math.max(2,Math.min(3,Math.floor((h-.7*u)/(.95*u))));
    const rowH=(h-.85*u)/rows;
    const tLen=Math.min(w*.74,4.8*u),tr=Math.min(.24*u,rowH*.28);
    for(let r=0;r<rows;r++){
      const ty=base+.32*u+r*rowH;
      // Cradle brackets
      for(const sx of [x-tLen*.3,x+tLen*.3])box(sx,ty-tr*.85,-.75*u,.14*u,tr*1.1,.85*u,steel);
      // Torpedo body
      pipe([x-tLen*.44,ty,-.75*u],[x+tLen*.38,ty,-.75*u],tr,steel);
      // Brass warhead band & cream nose
      pipe([x-tLen*.44,ty,-.75*u],[x-tLen*.28,ty,-.75*u],tr*1.06,gold);
      oval(x-tLen*.46,ty,-.75*u,tr*1.6,tr*1.85,tr*1.85,rust);
      // Tail cone & red stabilizing fins
      pipe([x+tLen*.38,ty,-.75*u],[x+tLen*.5,ty,-.75*u],tr*.58,blue);
      box(x+tLen*.46,ty,-.75*u,.36*u,tr*2.25,.08*u,rust);
      box(x+tLen*.51,ty,-.75*u,.1*u,tr*1.5,tr*1.5,gold);
    }
  }
  if(type!=='shell'&&w>5){
    const lh=Math.min(.85,h*.144,w*.093);
    plaque(scene,root,type+' '+a,services[type][0].toUpperCase(),[x,top-.14-lh*.5,-.038],0,Math.min(w*.89,lh*6.2),lh);
  }
}
