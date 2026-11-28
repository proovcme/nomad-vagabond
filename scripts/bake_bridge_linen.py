"""Paint the tethered balloons' tailored linen panels. U wraps around the cell."""
from pathlib import Path
import math
import random
from PIL import Image, ImageDraw

w,h=512,768
image=Image.new('RGB',(w,h))
draw=ImageDraw.Draw(image)
rng=random.Random(1932)
for x in range(w):
    panel=x*16/w
    bulge=math.sin(math.pi*(panel%1))
    light=.91+.09*bulge+.012*math.sin(int(panel)*3.7)
    draw.line((x,0,x,h),fill=tuple(int(c*light) for c in (242,219,167)))
for y in (75,91,637,653):
    draw.rectangle((0,y,w,y+7),fill='#ab4e37')
for y in (155,310,465,600):
    draw.line((0,y,w,y),fill='#aa9570',width=2)
for x in range(0,w,32):
    draw.line((x,0,x,h),fill='#aa946f')
    for y in range(1,h,8):
        draw.line((x+2,y,x+2,y+3),fill='#f8e6ba')
for _ in range(18000):
    x,y=rng.randrange(w),rng.randrange(h)
    draw.point((x,y),fill=tuple(max(0,c-8) for c in image.getpixel((x,y))))
image.save(Path(__file__).resolve().parents[1]/'assets/textures/nomad/bridge-linen.webp',quality=91)
