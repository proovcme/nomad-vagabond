import { channelCoasts } from './channelCoasts.js';

export const channelPorts = [
  { city: 'Дувр', quay: 'Адмиралтейская гавань', airfield: 'Дуврский аэродром', coordinates: [1.313, 51.125] },
  { city: 'Булонь-сюр-Мер', quay: 'Порт Булони', airfield: 'Аэродром Булони', coordinates: [1.605, 50.725] },
];

export const channelShoreNames = ['Английский берег', 'Французский берег'];

export const channelHeadlands = [
  { name: 'Остров Уайт', point: [-1.54, 50.67], bearing: [-1.30, 50.70], shore: 0, rock: 'chalk', surface: 'downs', size: [162, 79], height: 52, depth: 125, airstrip: {z:8,length:110,width:16}, lighthouse: true, stacks: [[-151,-48,.64],[-172,-57,.54],[-190,-64,.50]] },
  { name: 'Бичи-Хед', point: [.235, 50.737], bearing: [.41, 50.82], shore: 0, rock: 'chalk', surface: 'downs', size: [159, 67], height: 78, depth: 84, hamlet: true },
  { name: 'Дандженесс', point: [.975, 50.916], bearing: [.74, 50.94], shore: 0, rock: 'shingle', surface: 'shingle', size: [122, 74], height: 33, depth: 49 },
  { name: 'Мыс Ла-Аг', point: [-1.91, 49.70], bearing: [-1.63, 49.65], shore: 1, rock: 'granite', surface: 'heath', size: [134, 69], height: 63, depth: 104, lighthouse: true },
  { name: 'Барфлёр', point: [-1.263, 49.695], bearing: [-1.24, 49.59], shore: 1, rock: 'granite', surface: 'heath', size: [95, 52], height: 47, depth: 76 },
  { name: 'Этрета', point: [.205, 49.706], bearing: [.43, 49.80], shore: 1, rock: 'chalk', surface: 'fields', size: [151, 76], height: 89, depth: 118, stacks: [[-93,74,.68]] },
  { name: 'Дьеп', point: [1.079, 49.926], bearing: [1.32, 50.025], shore: 1, rock: 'chalk', surface: 'fields', size: [132, 68], height: 69, depth: 92, airstrip: {z:17,length:98,width:15} },
];

// A similarity transform keeps the coast's shape and fixes the two operational port islands.
export function projectChannel(dover, boulogne) {
  const [[lon,lat],[otherLon,otherLat]]=channelPorts.map(({coordinates})=>coordinates);
  const longitudeScale=Math.cos((lat+otherLat)*Math.PI/360);
  const east=(otherLon-lon)*longitudeScale, north=otherLat-lat;
  const dx=boulogne.x-dover.x, dz=boulogne.z-dover.z;
  const lengthSquared=east*east+north*north;
  const a=(dx*east+dz*north)/lengthSquared, b=(dz*east-dx*north)/lengthSquared;
  const scale=Math.hypot(a,b);
  const toWorld=([lng,latitude])=>{
    const x=(lng-lon)*longitudeScale, z=latitude-lat;
    return [dover.x+a*x-b*z,dover.z+b*x+a*z];
  };
  const toChart=(x,z)=>[(a*x+b*z)/scale,(a*z-b*x)/scale];
  return {toWorld,toChart,coasts:channelCoasts.map(coast=>coast.map(toWorld))};
}
