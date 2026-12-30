import {listen} from '../rail/telephone.js';

// Receiver headphones, isolated from the rest of the world ambience.
export function headphones(audio){
  let voice=0,hum;
  function stop(){
    if(!hum)return;
    const {gain,osc}=hum,t=gain.context.currentTime;
    gain.gain.setTargetAtTime(0,t,.04);
    for(const o of osc)o.stop(t+.2);
    hum=null;
  }
  return {dispose:stop,update(w,id,dt){
    const c=audio?.ctx;
    const on=c?.state==='running'&&!audio.muted&&dt>0;
    const distant=w.raid.horizon.obscure&&['apron','nightCab','earDesk','fair','boulogne','mirrors','filterRoom'].includes(id);
    const level=distant?(id==='earDesk'?.46:.18):id==='earDesk'&&w.busy?w.level:0;
    if(on&&level>.001){
      if(!hum){
        const gain=c.createGain();gain.gain.value=0;gain.connect(audio.masterGain);
        const osc=[78,80.3,159.4].map(f=>{
          const o=c.createOscillator();o.frequency.value=f;o.type='sine';o.connect(gain);o.start();return o;
        });
        hum={gain,osc};
      }
      hum.gain.gain.setTargetAtTime(.17*level,c.currentTime,distant?.86:.22);
    }else stop();
    if(voice===w.voice)return;
    voice=w.voice;
    if(!on||!w.channel||!['vectorDesk','nightCab','interceptor','filterRoom'].includes(id))return;
    audio.playRadioSquelch?.();
    listen(audio,[{train:0,code:'.-',voice:w.radio.replace(/(\d{3})°/,(_,n)=>n.split('').join(' '))}],0,true);
  }};
}
