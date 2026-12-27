"""Mux the 900 in-engine frames, mechanical foley and the original cabaret recording."""
from array import array
import math
from pathlib import Path
import random
import subprocess
import wave

root = Path(__file__).resolve().parents[1]
folder = root / 'artifacts' / 'wardenclyffe'
frames = folder / 'frames'
if not all((frames / f'{i:04d}.jpg').exists() for i in range(900)):
    raise SystemExit('Run node scripts/film_wardenclyffe.cjs first')
rng = random.Random(1930)
rate = 48000
sin = math.sin
pi = math.pi

def cue(t, start, end, fade=.18):
    return max(0, min(1, (t-start)/fade, (end-t)/fade))

def ambience():
    data = array('h')
    air = bass = body = crackle = 0
    for i in range(30*rate):
        t = i/rate
        noise = 2*rng.random()-1
        air += .08*(noise-air)
        bass += .004*(noise-bass)
        body += .025*(noise-body)
        if t >= 25 and rng.random() < .0019:
            crackle = rng.random()
        crackle *= .995
        wind = cue(t,0,20,.43) + cue(t,24.7,30,.5)
        signal = wind*(bass*.54+air*.055)*(.83+.16*sin(2.2*t))
        # Moving air, propeller blade passages, wheel joints, the steam valve.
        for start,end,hz in [(2.75,8.35,47),(11.54,16.67,63),(16.67,20,106)]:
            if start<t<end:
                phase = 2*pi*hz*t+2*sin(4*t)
                signal += cue(t,start,end,.35)*(.062*sin(phase)+(.14+.096*sin(phase*2))*body)
        if 3.35<t<8.23:
            a = (t-3.35) % .32
            signal += .28*air*math.exp(-a*62)
        signal += cue(t,8.22,11.86)*(.11*air+.04*noise+.046*sin(2*pi*(88*t+7*(t-8)**2)))
        if t>=25:
            a = t-25
            signal += cue(t,25,30,.08)*(.12*body+.106*crackle*noise+.031*sin(2*pi*100*t))
            signal += math.exp(-a*1.6)*(.92*bass+.28*air)
        data.append(round(max(-.98,min(.98,signal))*32767))
    with wave.open(str(folder/'foley.wav'),'wb') as sound:
        sound.setparams((1,2,rate,0,'NONE','not compressed'))
        sound.writeframes(data.tobytes())

ambience()
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','30',
    '-i',str(frames/'%04d.jpg'),'-i',str(root/'assets/audio/blanche.mp3'),'-i',str(folder/'foley.wav'),
    '-filter_complex', '[0:v]scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fade=in:d=0.28,fade=out:st=29.50:d=0.5[v];'
    '[1:a]aresample=48000,adelay=3333:all=1,volume=0.77[m];[m][2:a]amix=inputs=2:normalize=0,alimiter=limit=0.92:latency=1,afade=out:st=29.68:d=0.32[a]',
    '-map','[v]','-map','[a]','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k',
    '-t','30','-movflags','+faststart','-metadata','title=Бродяга · Ворденклиф',str(folder/'Brodyaga-Wardenclyffe.mp4')],check=True)
