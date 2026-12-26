import {flights,rescuePlane} from '../flight17/fleet.js';
import {couriers,reliant,rapide} from '../props/civilCouriers.js';
import {oddities,oddAircraft} from '../props/oddAircraft.js';
import {lineRecords,flightLine} from '../props/flightLine.js';
import {aircraft} from '../content/aircraftRecords.js';
import {zveno} from '../props/zveno.js';
import {akron} from '../props/akron.js';
import {flyingBoat,junkers,stipa} from '../props/historicAircraft.js';
import {racers,sportPlane} from '../props/sportAircraft.js';
export const planes=[...aircraft,...racers,...lineRecords,...oddities,...couriers,...flights];
export const builders={dox:flyingBoat,g38:junkers,stipa,zveno,akron,reliant,rapide,
  ...Object.fromEntries(flights.map(a=>[a.id,scene=>rescuePlane(scene,a)])),
  ...Object.fromEntries(oddities.map(a=>[a.id,scene=>oddAircraft(scene,a.id)])),
  ...Object.fromEntries(lineRecords.map(a=>[a.id,scene=>flightLine(scene,a)])),
  ...Object.fromEntries(racers.map(({id})=>[id,(scene,flight)=>sportPlane(scene,id,flight)]))};
export const airNames=Object.fromEntries(planes.map(v=>[v.id,v.name]));
export const seaNames={surcouf:'Сюркуф',tanker:'Танкер',submarine:'Линь',airship:'Почтальон',
  scout:'Шквал',torpedo_boat:'Стриж',destroyer:'Эсминец',tug:'Буксир',grain_tender:'Катер',supply:'Снабженец'};
