// Short air-valve attack and pressure fall. All voices go through the
// existing master and obey the same mute switch as the engines.
const horns={
  steam:[.99,308,391,462],diesel:[.72,216,272],bus:[.46,385,490],
  electric:[.57,528,531],ship:[1.22,104,138]
};
export function hornType(id){
  if(/^(rail(cab|cut)?|orecar|local(train|cab|cut))$/.test(id))return 'steam';
  if(/^(goods(pilot|cab|cut|deck)?|express(cab|cut)?|shunt|moyse(cab|cut)|salon)$/.test(id))return 'diesel';
  if(id==='pneurail'||/^mich(eline|cab|cut)$/.test(id))return 'bus';
  if(['electric','emucab','emucut','pantograph'].includes(id))return 'electric';
  if(['oiltrain','oilcab','oilcut','pour'].includes(id))return 'diesel';
  if(id==='kempmagnet'||/^kemp(er|cab|cut)$/.test(id))return 'electric';
  if(/^sky(helm|rail|cut|lock)$/.test(id))return 'ship';
}
export function blow(audio,id){
  const type=hornType(id);
  if(!type||!audio||audio.muted)return;
  audio.init();
  const ctx=audio.ctx;
  if(!ctx||ctx.currentTime<audio.nextHorn)return;
  const [length,...pipes]=horns[type],t=ctx.currentTime,end=t+length;
  audio.nextHorn=t+.35;
  const valve=ctx.createGain(),level=.32/pipes.length;
  valve.connect(audio.masterGain);
  valve.gain.setValueAtTime(0,t);
  valve.gain.linearRampToValueAtTime(level,t+.068);
  valve.gain.linearRampToValueAtTime(level*.81,end-.09);
  valve.gain.exponentialRampToValueAtTime(.0001,end+.16);
  for(const [i,hz] of pipes.entries()){
    const reed=ctx.createOscillator();
    reed.type=type==='steam'||i?'sine':'triangle';
    reed.frequency.setValueAtTime(hz*.9,t);
    reed.frequency.exponentialRampToValueAtTime(hz,t+.055+.01*i);
    reed.frequency.setValueAtTime(hz*.997,end-.11);
    reed.frequency.exponentialRampToValueAtTime(hz*.92,end+.09);
    reed.connect(valve);reed.start(t);reed.stop(end+.18);
  }
  if(type==='steam'&&audio.noiseBuffer){
    const jet=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    jet.buffer=audio.noiseBuffer;filter.type='bandpass';filter.frequency.value=1460;
    jet.connect(filter).connect(valve);jet.start(t);jet.stop(end+.18);
  }
}
