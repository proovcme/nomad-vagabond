// All coordinates in island metres. X follows the shop aisle, +Z faces the pier.
// Each viewpoint has its own exterior, working section and pedestrian start.
export const stops={
  works:['Завод','Королевские винтовые заводы',[-2,5,-2],[72,79,159],[-2,6,-6],[13,101,108],[-54,21,0]],
  wood:['01 · Дерево','Сушильня и лопастной цех',[-54,5,-3],[-37,17,32],[-54,3,-8],[-46,14,21],[-56,1,.72]],
  forge:['02 · Металл','Литейная и карусельный станок',[-18,4,0],[-5,14,34],[-18,3,-8],[-9,14,18],[-22,1,.34]],
  fit:['03 · Баланс','Сборочная башня', [18,9,-7],[38,24,29],[18,4,-10],[24,18,14],[13,1,.39]],
  gallery:['Мостик','Галерея ОТК',[18,7,-14],[4,25,-49],[18,6,-14],[6,22,6],[18.37,-16.48,.24]],
  stand:['04 · Проба','Стенд № 4 · круг 40 м',[67,7,0],[103,32,41],[67,4,0],[77,6.1,13],[41.59,-.04,Math.PI/2]],
  dock:['05 · Мол','Отгрузка в Порт-Авал',[-43,3,44],[-15,26,93],[-42,2,47],[-38,15,68],[-41,35,3.54]],
  barge:['Лихтер','«Шпиндель» · ходовая рубка',[0,1.8,0],[24,16,-32],[8,1,0],[17,9,10],[-11,.18,Math.PI]],
  town:['06 · Смена','Рабочая улица · столовая',[-15,4,-39],[8,23,-90],[-14,1,-39],[-14,39,-60],[-13,-36,.63]]
};
// Walkable surface with a continuous through aisle, open loading doors, a
// perimeter path, and isolated machine foundations. Walls and openings
// below are also used by the mesh builders.
export const centres=[-54,-18,18];
export const walls=[];
for(const x of centres)for(const z of [-24,10])for(const side of [-1,1])
  walls.push([x+side*10,z,16,.52]);
for(const x of [-72,-36,0,36])for(const [z,d] of [[-13,22],[6,8]])walls.push([x,z,.48,d]);
export const houses=[[-55,30,10,'ОБЩЕЖИТИЕ'],[-31,9,7,'АМБУЛАТОРИЯ'],[2,8,7,'ПОЧТА'],[24,24,7,'ШКОЛА']];
export const benches=[];
for(const [x,w,,name] of houses){
  walls.push([x,-45,w,.45]);
  for(const d of [-1,1]){
    walls.push([x+d*(w/2-.17),-40,.34,10],[x+d*(w/4+.56),-35,w/2-1.12,.42]);
    for(let i=2.24;i<w/2-.7;i+=3.14)for(const z of [-38.4,-42.43])
      benches.push([x+i*d,z,1.64,2.1,name]);
  }
}
export const machinePads=[
  [-63,-10,11,13],[-48,-10,15,11],[-64,5.6,11,5],[-45,5.6,10,5],
  [-28,-11,11,14],[-13,-11,14,13],[-28,6,9,5],[-8,6,10,5],
  [18,-12,21,18],[6,6,6,5],[29,6,9,5],
  [41,-4.88,10,.26],[41,4.88,10,.26],[45.9,0,.24,10],[43.92,0,1.14,5.57],
  [-66,33,12,11],[-33,34,10,9],[-11,34,11,10],
  ...benches,
  [-23,-40,.35,12],[-3,-40,.35,12],[-13,-46,20,.32],
  [-13,-44.16,16.3,1.34],[41,3.86,4.3,1.66],[41,-3.86,4.3,1.66],
  ...[-52,-20,4,22].map(a=>[a,-3.42,2.12,.84]),
  ...Array.from({length:9},(_,i)=>[-72+13*i,24.16,1.15,.62]),
  ...[-56,-30].map(a=>[a,39,2.7,2.7]),
  [-19,-34,8,.35],[-7,-34,8,.35],[-18,-40,5,4],[-8,-40,5,4]
];
export function passable(x,z){
  if(x<-79||x>80||z<-49||z>40||Math.hypot(x-67,z)<20.9)return false;
  for(const block of [walls,machinePads])for(const [a,b,w,d] of block)
    if(Math.abs(x-a)<w*.5+.32&&Math.abs(z-b)<d*.5+.32)return false;
  return true;
}
export function locationAt(x,z){
  if(z>24)return 'dock';
  if(z<-27)return 'town';
  if(x>36)return 'stand';
  return x<-36?'wood':x<0?'forge':'fit';
}

// The inspection bridge crosses above the ground passage. At the landing
// height, the walking surface changes without teleporting between cameras.
export const stair={x:32,start:-3,end:-16,count:40,height:7.2};
export function stepHeight(x,z,previous){
  const lane=Math.abs(x-stair.x)<=.93;
  if(previous>0||lane&&z>=stair.end&&z<=stair.start){
    if(previous>stair.height-.24&&x>=3.75&&x<=32.93&&z>=-18.86&&z<=-16)
      return stair.height;
    if(lane&&z>=stair.end&&z<=stair.start){
      const h=stair.height*(z-stair.start)/(stair.end-stair.start);
      return Math.abs(h-previous)<.23?h:null;
    }
    if(previous>.23||z<stair.start)return null;
  }
  if(Math.abs(x-stair.x)<1.5&&z<stair.start&&z>=stair.end)return null;
  return passable(x,z)?0:null;
}
