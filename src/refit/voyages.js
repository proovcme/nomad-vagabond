// Stable ids double as repair log keys. The journal may replay any episode.
export const voyages=[
 ['signatures','Три подписи','Разъезд № 9','В фургоне у разъезда токарь готов расточить привод. Жаклин требует три подписи. Двое из его смены погибли под Ипром.'],
 ['earlycall','Время над банкой','Почтовый маяк','Маяк дал позывной за семь минут до подъёма антенны. Почтовый просит огня. Генератор один на полосу и охлаждение.'],
 ['sunforge','Солнечная паяльная','Стекольный остров','У корня фермы разошлась сталь. На скале по ночам плавят стекло. Угля туда не возят с весны.'],
 ['matches','Остров без спичек','Нижняя гряда','На двух островах погасли горелки. Вера грешит на воду в соляре. Врач настаивает, что мы уже час дышим чем-то чужим.'],
 ['friday','Карта, которую пришлют в пятницу','Плавучая почта','На лоции будущего года мы уже почтовая станция. У двух причалов видны огни. У третьего за бортом кто-то ровняет щебень.']
];
export const repairs=['refit',...voyages.map(v=>v[0])];
export const variants={
 refit:['hand','radio'],signatures:['cart','switch'],earlycall:['fly','moor'],
 sunforge:['beam','rivets'],matches:['stack','seal'],friday:['open','close']
};
export const logKey='nomad.yard.v1';
export function readLog(storage){
 const log={};
 try{
   storage??=localStorage;
   const data=JSON.parse(storage.getItem(logKey))||{};
   for(const id of repairs)if(variants[id].includes(data[id]))log[id]=data[id];
   if(!log.refit&&variants.refit.includes(storage.getItem('nomad.refit.log.v1')))log.refit=storage.getItem('nomad.refit.log.v1');
 }catch{}
 return log;
}
