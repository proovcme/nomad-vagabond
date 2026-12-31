// Fixed manifests on the triangular run. The mail escort shuttles between
// charts and competes with the northern line for Dover's spare parts.
export const exportsByPort={
 horta:{sell:'cable',buy:'coffee'},dakar:{sell:'oil',buy:'cable'},belem:{sell:'coffee',buy:'oil'}
};
const west={horta:'dakar',dakar:'belem',belem:'horta'};
export const oceanKind=r=>r.packet==='mail'?(r.from==='dover'?'spares':'coffee'):exportsByPort[r.from]?.sell;
export const nextCall=r=>r.packet==='mail'?r.from:west[r.to];

export function restorePackets(s){
 if(s.ocean)return;
 s.ocean={laid:0,pressed:0,roasted:0,landed:0};
 s.horta={cable:6,coffee:4,spares:2};
 s.dakar={oil:7,cable:3};
 s.belem={coffee:7,oil:3};
 s.dover.coffee=0;
 for(const [name,from,delay,duration] of [['Азор','horta',13,97],['Арава','dakar',29,103],['Пара','belem',42,113],['Иволга','dover',63,151]]){
  const mail=from==='dover';
  s.routes.push({name,from,to:mail?'horta':west[from],depart:s.now+delay,duration,
   packet:mail?'mail':'triangle',serial:0,load:null});
 }
}
export function packetWork(s,t){
 // Imported consumables keep the local cable works, oil press and
 // coffee drying sheds running. The remaining inputs are local crops.
 const {horta:h,dakar:d,belem:b,ocean:o}=s;
 if(t%79===0&&d.cable>2)d.cable--; // mooring gear
 if(t%77===0&&b.oil>2)b.oil--; // generators
 if(t%90===0&&h.spares>2)h.spares--; // radio maintenance
 if(t%71===0&&h.coffee&&h.cable<=9){
  h.coffee--;h.cable+=2;o.laid+=2;
  if(h.spares){h.spares--;h.cable++;o.laid++}
 }
 if(t%67===0&&d.cable&&d.oil<=9){d.cable--;d.oil+=3;o.pressed+=3}
 if(t%61===0&&b.oil&&b.coffee<=9){b.oil--;b.coffee+=3;o.roasted+=3}
 if(t%82===0&&s.dover.coffee){s.dover.coffee--;o.landed++}
}
export function westLog(s){
 const pause=(ok,stock,kind)=>stock>9?'полон склад':ok?'смена идёт':'ждут '+kind;
 return '<b>АТЛАНТИКА · ПОЧТОВЫЕ КАРАВАНЫ</b><p>Орта · кабельная мастерская · '+pause(s.horta.coffee,s.horta.cable,'кофе для смены')+
 ' · запчастей из Дувра '+s.horta.spares+' · бухт изготовлено '+s.ocean.laid+
 '<br>Дакар · маслобойня · '+pause(s.dakar.cable,s.dakar.oil,'кабель')+' · бочек '+s.ocean.pressed+
 '<br>Белен · сушильни · '+pause(s.belem.oil,s.belem.coffee,'масло для двигателей')+' · мешков '+s.ocean.roasted+
 '<br>Дувр · кофе выдано командам '+s.ocean.landed+'</p>';
}
