// @ts-check
/**
 * @typedef {'rail'|'yard'|'mine'|'dover'|'boulogne'|'rig'} District
 * @typedef {'water'|'heat'|'power'|'rail'|'industry'|'freight'|'military'|'ports'|'signals'|'defence'} Desk
 * @typedef {{kind:'report',desk:Desk,district:District,from:string,body:string,type:string,station?:number,view?:string}} Message
 * @typedef {{kind:'movement',number:number,station:number,action:'стоит'|'приб.'|'отпр.',observed:number}} Movement
 * @typedef {{kind:'transfer',lot:string,qty:number,to:string,waybill:number|null}} Transfer
 * @typedef {{kind:'order',stage:'sent'|'confirmed'|'cancelled'|'executed',number:number,source:string,text:string}} Order
 * @typedef {{kind:'chronicle',text:string}} Chronicle
 * @typedef {Message|Movement|Transfer|Order|Chronicle} EventData
 * @typedef {Readonly<EventData & {seq:number,time:number}>} Entry
 * @typedef {(entry:Entry)=>void} Consumer
 */
/** @type {ReadonlySet<District>} */
const districts=new Set(['rail','yard','mine','dover','boulogne','rig']);
export const desks=Object.freeze({
  water:'Водокачка',heat:'Котельная',power:'Электросети',rail:'Движение',industry:'Цехи',
  freight:'Грузы',military:'Гарнизоны',ports:'Порты',signals:'Связь',defence:'ПВО'
});
/** @type {readonly Desk[]} */
export const sheets=Object.freeze(/** @type {Desk[]} */(Object.keys(desks)));

/** One instance per world. No DOM, engine, wall clock or module-global store. */
export class Simulation{
  /** @param {()=>number} clock @param {number} capacity */
  constructor(clock,capacity=512){
    if(!Number.isSafeInteger(capacity)||capacity<=0)throw RangeError('event capacity');
    this.clock=clock;this.capacity=capacity;this.sequence=0;
    /** @type {Entry[]} */ this.events=[];
    /** @type {Set<Consumer>} */ this.listeners=new Set();
    /** @type {Set<District>} */ this.disconnected=new Set();
    /** @type {Entry[]} */ this.queue=[];
    this.delivering=false;
  }
  /** @param {Consumer} consumer */
  subscribe(consumer){
    this.listeners.add(consumer);
    return ()=>this.listeners.delete(consumer);
  }
  /** @param {EventData} data */
  emit(data){
    const time=this.clock();
    if(!Number.isFinite(time))throw RangeError('simulation clock');
    // Legacy producers are JavaScript. Reject malformed envelopes before
    // advancing the sequence number or delivering to a clerk.
    switch(data.kind){
      case 'report':
        if(!Object.hasOwn(desks,data.desk)||!districts.has(data.district)||!data.from||!data.body||!data.type||(data.view!=null&&!/^[a-zA-Z]+(-[0-9]+)?$/.test(data.view)))throw TypeError('invalid report');
        break;
      case 'transfer':
        if(!data.lot||!data.to||!Number.isSafeInteger(data.qty)||data.qty<=0)throw TypeError('invalid transfer');
        break;
      case 'movement':
        if(!Number.isSafeInteger(data.station)||data.station<0||!Number.isFinite(data.observed)||!['стоит','приб.','отпр.'].includes(data.action))throw TypeError('invalid movement');
        break;
      case 'order':
        if(!data.source||!data.text||!['sent','confirmed','cancelled','executed'].includes(data.stage))throw TypeError('invalid order');
        break;
      case 'chronicle':
        if(typeof data.text!=='string')throw TypeError('invalid chronicle');
        break;
      default:throw TypeError('unknown event');
    }
    const entry=Object.freeze({...data,seq:++this.sequence,time});
    this.events[(entry.seq-1)%this.capacity]=entry;
    this.queue.push(entry);
    if(this.delivering)return;
    this.delivering=true;
    try{
      while(this.queue.length){
        const next=this.queue.shift();
        if(next)for(const listener of this.listeners)listener(next);
      }
    }finally{this.delivering=false}
  }
  /** @param {number} after */
  since(after=0){
    const rows=[];
    for(let i=Math.max(0,this.sequence-this.capacity,after);i<this.sequence;i++)rows.push(this.events[i%this.capacity]);
    return rows;
  }
  /** @param {Desk} desk @param {District} district @param {string} from @param {string} body @param {string} type @param {number} [station] @param {string} [view] */
  report(desk,district,from,body,type,station,view){
    this.emit({kind:'report',desk,district,from,body,type,station,view});
  }
}
