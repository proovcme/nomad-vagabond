"""Draw a tile of weathered deck planking for the two capital ships."""
from pathlib import Path
import random
from PIL import Image, ImageDraw, ImageFilter

size = 512
rng = random.Random(37)
image = Image.new('RGB',(size,size))
paint = ImageDraw.Draw(image)
for row in range(23):
    top, bottom = row*size//23, (row+1)*size//23
    start = -rng.randrange(170)
    while start < size:
        stop = start + rng.randrange(125,220)
        value = rng.randrange(-13,14)
        colour = tuple(v+value for v in (147,118,87))
        paint.rectangle((start,top,stop-1,bottom-1),fill=colour)
        paint.line((start,top,start,bottom),fill=(88,72,59))
        paint.line((start+1,top,start+1,bottom-1),fill=tuple(min(255,v+11) for v in colour))
        for _ in range(56):
            x=rng.randint(start,stop)
            y=rng.randrange(top,bottom)
            d=rng.randrange(-11,13)
            paint.line((x,y,min(stop-1,x+rng.randrange(5,71)),y),fill=tuple(v+d for v in colour))
        for x in (start+5,stop-6):
            for y in (top+4,bottom-5):
                paint.rectangle((x,y,x+1,y+1),fill=(82,71,55))
        start = stop
    paint.line((0,top,size-1,top),fill=(73,64,55))
    paint.line((0,top+1,size-1,top+1),fill=(175,149,113))
faded=Image.new('RGB',(size,size))
patches=ImageDraw.Draw(faded)
for _ in range(120):
    x,y=rng.randrange(size),rng.randrange(size)
    value=rng.randrange(20,137)
    patches.ellipse((x,y,x+rng.randrange(14,125),y+rng.randrange(5,31)),fill=(value,value,value))
weather=faded.getchannel('R').filter(ImageFilter.GaussianBlur(12))
image=Image.composite(Image.new('RGB',(size,size),(158,144,113)),image,weather)
image.save(Path(__file__).resolve().parents[1]/'assets/textures/nomad/fleet-deck-teak.webp',quality=86,method=5)
