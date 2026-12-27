// @ts-check
/**
 * @typedef {import('../sim/core.js').Movement['action']} Action
 * @typedef {{number:number,index:number,dir:number,lane:number} & ({passenger:true}|{passenger:false,slot:number,track:string})} Train
 * @typedef {{now:number,sections: Array<import('./telephoneLine.js').Pair & {code:string,phone:unknown}>}} Line
 * @typedef {{id:number,time:number,number:number,station:number,dir:number,kind:Action,path:string,lane:number|string,received?:number,by?:string,drawn?:boolean}} Mark
 */
const clerkStation=2,callDelay=.48,bookCapacity=180;
import {circuitFault} from './telephoneLine.js';

// The district clerk sits at Étretat. A signal box keeps its original
// observation time even if a call has to wait until the line is repaired.
/** @param {Line} line @param {number} index */
export function via(line,index){
  for(let i=Math.min(clerkStation,index);i<Math.max(clerkStation,index);i++){
    const b=line.sections[i];
    if(circuitFault(b)||b.phone)return b.code+' · '+(circuitFault(b)||'Линия занята');
  }
  return '';
}
export class TrainRegister{
  /** @param {Line} line */
  constructor(line){
    /** @type {import('../sim/core.js').Simulation|undefined} */
    this.sim=undefined;
    /** @type {Mark[]} */ this.entries=[];
    /** @type {Mark[]} */ this.pending=[];
    /** @type {Map<string,Mark>} */
    this.last=new Map();this.line=line;this.seq=0;this.hand=false;this.updated=0;this.clerk='';
  }
  /** @param {Train} d @param {Action} kind */
  enter(d,kind){
    const t=this.line.now;
    /** @type {Mark} */
    const mark={id:++this.seq,time:t,number:d.number,station:d.index,dir:d.dir,kind,
      path:d.passenger?'Э'+d.number:'Т'+d.slot,lane:d.passenger?d.lane+1:d.track};
    this.sim?.emit({kind:'movement',number:d.number,station:d.index,action:kind,observed:t});
    this.pending.push(mark);
    if(this.pending.length>bookCapacity)this.pending.shift();
  }
  advance(){
    const t=this.line.now;
    for(let i=0;i<this.pending.length;){
      const m=this.pending[i];
      if(t-m.time<callDelay||via(this.line,m.station)){i++;continue}
      this.pending.splice(i,1);
      const old=this.last.get(m.path);
      if(!old||old.id<m.id)this.last.set(m.path,m);
      m.received=t;m.by=this.clerk;m.drawn=!this.hand;
      this.entries.push(m);
      if(this.entries.length>bookCapacity)this.entries.shift();
      this.updated++;
    }
  }
  /** @param {number} id */
  sign(id){
    const m=this.entries.find(q=>q.id===id);
    if(!m||m.drawn)return;
    m.drawn=true;this.updated++;return m;
  }
  /** @param {string} path @param {number} start */
  marks(path,start){
    return this.entries.filter(q=>q.path===path&&q.drawn&&q.time>=start).sort((a,b)=>a.id-b.id);
  }
  /** @param {Train} d */
  location(d){
    const m=this.last.get(d.passenger?'Э'+d.number:'Т'+d.slot);
    if(!m)return null;
    return {i:m.station,dir:m.dir,enroute:m.kind==='отпр.',number:m.number,time:m.time};
  }
}
