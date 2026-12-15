"""Rebuild the optional mono radio clips with Piper (ru_RU-dmitri-medium) and ffmpeg."""
import json, pathlib, subprocess, sys, tempfile, wave
from piper_tts import PiperVoice

root = pathlib.Path(__file__).resolve().parents[1]
voice = PiperVoice.load(sys.argv[1])
scripts = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
  import {Meridian} from './src/meridian.js';
  import {bulletins} from './src/avalAir.js';
  const story=new Meridian();
  for(let t=1;t<=1200;t++)story.update(t,{aval:{installed:4},event(){}});
  story.log.forEach(({text},i)=>bulletins['wire-'+i]='Радиограмма. '+text);
  console.log(JSON.stringify(bulletins));
"""], cwd=root))
dest = root/'assets/audio/aval'
dest.mkdir(exist_ok=True, parents=True)
with tempfile.TemporaryDirectory() as tmp:
    wav = str(pathlib.Path(tmp)/'voice.wav')
    for name, line in scripts.items():
        line = line.replace('№ 12','номер двенадцать').replace('Порт-Авал,','Порт-Ава́л,').replace('Моро','Моро́')
        with wave.open(wav, 'wb') as out:
            voice.synthesize_wav(line, out)
        subprocess.run(['ffmpeg','-v','error','-y','-i',wav,'-af',
            'highpass=f=245,lowpass=f=3380,acompressor=threshold=0.11:ratio=3:makeup=1.6,alimiter=limit=0.87:level=0',
            '-ar','22050','-b:a','56k',str(dest/(name+'.mp3'))],check=True)
        print(name,flush=True)
