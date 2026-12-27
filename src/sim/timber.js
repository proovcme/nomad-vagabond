// @ts-check
/**
 * @typedef {import('./core.js').Simulation} Simulation
 * @typedef {{id:string,qty:number,path:readonly string[],waybill:number|null}} Lot
 */
// Quantities stay in the domain models. This book attributes the physical
// debit to the oldest lots in that store. Unidentified opening stock is
// explicitly labelled, never assigned to the next sawmill delivery.
export class TimberBook{
  /** @param {Simulation | undefined} sim */
  constructor(sim){
    this.sim=sim;this.serial=0;
    /** @type {WeakMap<object,Lot[]>} */ this.bins=new WeakMap();
    /** @type {Map<number,Lot[]>} */ this.products=new Map();
  }
  /** @param {object} bin */
  rows(bin){
    let rows=this.bins.get(bin);
    if(!rows){rows=[];this.bins.set(bin,rows)}
    return rows;
  }
  /** @param {object} bin @param {number} qty @param {string} source */
  add(bin,qty,source){
    if(!Number.isSafeInteger(qty)||qty<1)throw RangeError('non-integral lot');
    const id='Л-'+String(++this.serial).padStart(4,'0');
    this.rows(bin).push({id,qty,path:[source],waybill:null});
    this.sim?.emit({kind:'transfer',lot:id,qty,to:source,waybill:null});
    return id;
  }
  /** @param {object} bin */
  total(bin){return this.rows(bin).reduce((s,q)=>s+q.qty,0)}
  /** @param {object} bin @param {number} qty */
  debit(bin,qty){
    if(!Number.isSafeInteger(qty)||qty<0||qty>this.total(bin))throw RangeError('insufficient timber');
    const rows=this.rows(bin),out=[];
    while(qty){
      const first=rows[0],n=Math.min(qty,first.qty);
      out.push({...first,qty:n});first.qty-=n;qty-=n;
      if(!first.qty)rows.shift();
    }
    return out;
  }
  /** Apply AFTER a verified change in physical stock.
   * @param {object} from @param {object|null} to @param {number} qty
   * @param {number} remaining @param {string} label @param {number|null} bill */
  pass(from,to,qty,remaining,label,bill=null){
    if(!qty)return [];
    if(from===to||!Number.isSafeInteger(remaining)||remaining<0||!Number.isSafeInteger(qty)||qty<0)throw RangeError('invalid transfer');
    const gap=remaining+qty-this.total(from);
    // A legacy save or a scenario may inject stock without a receipt.
    if(gap>0)this.add(from,gap,'Остаток без накладной');
    if(gap<0)this.debit(from,-gap);
    const rows=this.debit(from,qty).map(q=>({...q,path:[...q.path,label],waybill:bill??q.waybill}));
    if(to)this.rows(to).push(...rows);
    for(const q of rows)this.sim?.emit({kind:'transfer',lot:q.id,qty:q.qty,to:label,waybill:q.waybill});
    return rows;
  }
  /** @param {object} bin @param {number} order */
  issue(bin,order){
    const rows=this.pass(bin,null,1,this.total(bin)-1,'Винт № '+order);
    this.products.set(order,rows);
    if(this.products.size>64)this.products.delete(this.products.keys().next().value);
  }
  /** @param {object} bin */
  describe(bin){
    return this.rows(bin).map(q=>q.id+' × '+q.qty+' · '+q.path.join(' → '));
  }
}
