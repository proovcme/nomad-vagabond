// Pulses are scheduled against the audio clock so a long frame cannot
// merge the three beats of the passenger code into a single click.
export function listen(audio,events,number,active){
  const ctx=audio?.ctx;
  let start=ctx?.currentTime||0;
  for(const event of events.splice(0)){
    if(!active||event.train!==number||!ctx||ctx.state!=='running'||audio.muted)continue;
    const {code,voice}=event,morse=/[.-]/.test(code[0]);
    const pulse=(f,time,len,vol)=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.value=f;osc.connect(gain);gain.connect(audio.masterGain);
      gain.gain.setValueAtTime(vol,time);gain.gain.exponentialRampToValueAtTime(.0001,time+len);
      osc.start(time);osc.stop(time+len+.01);
    };
    for(const c of code){
      if(morse){
        const len=c==='.'?.09:.27;
        pulse(733,start,len,.087);pulse(279,start,.035,.075);start+=len+.07;
      }else if(Number(c)){
        for(let i=0;i<Number(c);i++){
          for(const f of [902,1464,2154])pulse(f,start,.49,.048);
          start+=.19;
        }
      }else start+=c===' '?.56:.29;
    }
    if(voice&&globalThis.speechSynthesis){
      const v=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('ru'));
      if(v){
        const line=new SpeechSynthesisUtterance(voice);line.lang='ru-RU';line.voice=v;line.volume=.55;
        speechSynthesis.speak(line);
      }
    }
  }
}
