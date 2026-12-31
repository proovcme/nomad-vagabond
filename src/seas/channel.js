// Port operations travel without Babylon nodes. The same ledger, tenders,
// railway, bakery, refinery and Atlantic line run on either side of the strait.
import {PortLedger} from '../portLedger.js';
import {ChannelLife} from '../channelLife.js';
import {ChannelPress} from '../channelPress.js';
import {AtlanticLine} from '../atlanticLine.js';
import {BunkerRun} from '../park/bunker.js';
import {coasterVisitAt} from '../content/fairway.js';

const fields=(o,names)=>Object.fromEntries(names.split(' ').map(k=>[k,o[k]]));
const ledgerKeys='grain flour millParts portFlour spares kits airshipKits cargo shipCargo nextHarvest nextMilling nextShift lastDelivery';
const lifeKeys='now sites history water';
const tenderKeys='hold delay waiting mail detained disabled';
const pressKeys='half phase issues pending number serialFinished nextColumn stock wagon pit hoist mined backlog repaired inspections lostTime missing cut terminal repairDue keyPrinted relief shortage';
const services=['meridian','aval','post','bunker','atlantic'];

export function inland(saved){
 const ledger=new PortLedger(),life=ledger.life=new ChannelLife(ledger,0);
 life.press=new ChannelPress(life,{phase:80,run:170});
 life.atlantic=new AtlanticLine();
 life.bunker=new BunkerRun();
 life.cloudAtWell=t=>.5+.32*Math.sin(t/59);
 restoreHome(ledger,saved);
 return ledger;
}
export function homeRecord(ledger){
 const {life}=ledger;
 return {ledger:fields(ledger,ledgerKeys),life:fields(life,lifeKeys),press:fields(life.press,pressKeys),
  vessels:life.vessels.map(v=>fields(v,tenderKeys)),...Object.fromEntries(services.map(k=>[k,life[k]]))};
}
export function restoreHome(ledger,saved){
 if(!saved)return;
 const {life}=ledger;
 Object.assign(ledger,saved.ledger);
 // The rendered workers keep references to their sites.
 const {sites,...clock}=saved.life;
 Object.assign(life,clock);
 for(const id of Object.keys(sites))Object.assign(life.sites[id],sites[id]);
 for(const [i,v] of life.vessels.entries())Object.assign(v,saved.vessels[i]);
 Object.assign(life.press,saved.press);
 for(const k of services)if(k!=='atlantic')Object.assign(life[k],saved[k]);
 const {groups,...service}=saved.atlantic;
 Object.assign(life.atlantic,service);
 for(const [i,g] of groups.entries())Object.assign(life.atlantic.groups[i],g);
}
export function freightTick(ledger,t){
 ledger.update(t);
 const visit=coasterVisitAt(t),work=visit.start+visit.inspection;
 if(Math.ceil(work+8)===t)ledger.unload(!!visit.port,'shipCargo');
 if(Math.ceil(work+11)===t)ledger.load(!!visit.port,'shipCargo');
 const phase=(t+26)%68,from=Math.floor((t+26)/68)%2;
 if(phase===61)ledger.unload(1-from);
 if(phase===5)ledger.load(from);
}
