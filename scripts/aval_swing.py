"""Render the Bluebird trio's 'Восемь минут' with numpy and ffmpeg."""
import pathlib, subprocess
import numpy as np

rate = 22050
beat = 60/134
rng = np.random.default_rng(411)
song = np.zeros(round(rate*beat*128))

def note(pos, midi, beats, part, gain=1):
    length = beats*beat
    t = np.arange(round(length*rate))/rate
    phase = 2*np.pi*440*2**((midi-69)/12)*t
    if part == 'brush':
        voice = np.diff(rng.standard_normal(len(t)+1))*.13*np.exp(-25*t)
    elif part == 'bass':
        voice = (.66*np.sin(phase)+.28*np.sin(2*phase)+.13*np.sin(3*phase))*np.exp(-5*t)
    elif part == 'keys':
        voice = (.24*np.sin(phase+.6*np.exp(-6*t)*np.sin(2*phase))+.08*np.sin(phase*2.003))*np.exp(-6*t)
    else:
        phase += .14*np.sin(31*t)-.85*(1-np.exp(-65*t))
        voice = .29*np.tanh(1.7*np.sin(phase)+.36*np.sin(2*phase)+.25*np.sin(3*phase))
        voice *= (.75+.25*np.exp(-4*t))*np.minimum(t/.027,1)
    start = round(rate*(pos*beat+rng.uniform(-.007,.007)))
    at = (start+np.arange(len(t)))%len(song)
    song[at] += voice*gain*np.clip(np.minimum(t/.004,(length-t)/.034),0,1)

# AABA. Last note of each bass figure approaches the next root.
chords = [
    ([38,42,45,46],[54,59,61,64]),([47,45,42,41],[54,57,63,67]),
    ([40,43,47,44],[55,59,62,66]),([45,40,43,39],[55,59,61,66]),
    ([38,42,45,46],[54,59,61,64]),([47,42,41,39],[54,57,63,67]),
    ([40,43,45,49],[55,59,62,64]),([38,45,40,39],[54,57,59,64])]
bridge = [
    ([42,45,49,46],[57,61,64,68]),chords[1],chords[2],chords[3],
    ([43,47,50,48],[54,59,62,69]),([43,46,50,49],[55,58,62,64]),
    ([42,45,47,46],[54,57,61,64]),chords[3]]
tunes = [
    [66,69,71,73,76,74,71,69], [69,71,72,73,75,78,76,75],
    [76,74,71,69,67,66,64,62], [64,67,69,71,73,76,74,71],
    [69,66,62,64,66,69,71,74], [75,78,81,78,76,75,73,71],
    [67,69,71,74,73,71,69,67], [66,69,74,71,69,66,64,61]]
rhythms = [[0,2,3,4,7],[1,2,3,5,6],[0,2,3,4,5,6,7],[0,3,4,6],[0,1,2,5,6]]
for bar in range(32):
    b = bar%8
    bass, keys = (bridge if bar//8==2 else chords)[b]
    for i, pitch in enumerate(bass):
        p = bar*4+i
        note(p,pitch,1,'bass')
        note(p,0,.4,'brush',.64 if i%2 else .33)
        if i%2:
            note(p+.65,0,.35,'brush',.45)
    for i in ([0,1.66,3] if bar%2 else [.66,2.66]):
        for key in keys:
            note(bar*4+i,key,.9,'keys',.7)
    line = tunes[b] if bar//8!=2 else [[69,73,76,78,80,81,80,78],[78,75,71,69,66,63,66,69],
        tunes[2],tunes[3],[71,74,78,81,78,74,71,69],[70,74,76,79,76,74,70,67],tunes[4],tunes[3]][b]
    rhythm = rhythms[(bar+bar//8)%5] if b!=7 else [0,1,2,6,7]
    times = [i//2+.65*(i%2) for i in rhythm]+[4]
    for i, start, end in zip(rhythm,times,times[1:]):
        note(bar*4+start,line[i],(end-start)*(.73 if i%2 else .94),'horn',1 if i%2 else .9)
out = pathlib.Path(__file__).resolve().parents[1]/'assets/audio/aval/bluebird.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-',
    '-af','highpass=f=105,lowpass=f=3900,volume=0.67','-b:a','64k',str(out)],input=np.tanh(song).astype('f4').tobytes(),check=True)
