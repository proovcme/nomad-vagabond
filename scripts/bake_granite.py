"""Tileable rose granite: feldspar crystals, quartz clusters and mica on a mottled ground."""
from pathlib import Path
import random
from PIL import Image, ImageDraw, ImageOps
rng=random.Random(1927)
size=512
def periodic_noise(n):
    base=Image.new('L',(n,n))
    base.putdata([rng.randrange(30,225) for _ in range(n*n)])
    tiled=Image.new('L',(n*3,n*3))
    for i in range(3):
        for j in range(3):
            tiled.paste(base,(i*n,j*n))
    return tiled.resize((3*size,3*size),Image.Resampling.BICUBIC).crop((size,size,2*size,2*size))
grain=Image.blend(periodic_noise(9),periodic_noise(50),.49)
stone=ImageOps.colorize(grain,'#877e86','#f2c6a7')
draw=ImageDraw.Draw(stone)
for _ in range(14100):
    x,y=rng.randrange(size),rng.randrange(size)
    r=rng.choices([1,2,3,5],[4,3,2,1])[0]
    color=rng.choice(('#ffd9bc','#f4c1a0','#db9e8b','#f8e8cf','#b3aead','#655f63'))
    for dx in ([0,-size] if x+r*2>=size else [0]):
        for dy in ([0,-size] if y+r*2>=size else [0]):
            a,b=x+dx,y+dy
            draw.polygon([(a,b+r),(a+r,b),(a+2*r,b+1),(a+r,b+2*r)],fill=color)
stone.save(Path(__file__).resolve().parents[1]/'assets/textures/nomad/rose-granite.webp',quality=94)
