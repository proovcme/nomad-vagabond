"""Moss, dry grass and litter ground colour for the two wooded catchments."""
from pathlib import Path
from PIL import Image, ImageOps, ImageEnhance
folder=Path(__file__).resolve().parents[1]/'assets/textures/nomad'
base=Image.open(folder/'painted-meadow-v3.jpg').convert('L').resize((512,512))
grass=ImageOps.colorize(base,'#577747','#cdba65',mid='#91a55a',midpoint=128)
grain=Image.open(folder.parent.parent/'benchmark/textures/aerial_grass_rock/Diffuse.jpg').convert('L').resize((512,512))
grass=Image.blend(grass,ImageOps.colorize(ImageOps.autocontrast(grain),'#69774c','#dfd09a'),.32)
grass.save(folder/'woodland-floor.webp',quality=88)
