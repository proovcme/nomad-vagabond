"""Bake the cold, burnished surface used by the Colossus hull and turrets."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

size = 512
rng = np.random.default_rng(1931)
steel = np.full((size, size, 3), (173, 186, 190), dtype=np.float32)
for grid, weight in [(6, 15), (24, 6), (117, 2)]:
    noise = Image.fromarray(rng.integers(0, 256, (grid, grid), dtype=np.uint8))
    cloud = np.asarray(noise.resize((size, size), Image.Resampling.BICUBIC)) / 255 - .5
    steel += cloud[:, :, None] * weight
steel += rng.normal(0, 1.7, (size, size, 1))
image = Image.fromarray(np.uint8(np.clip(steel, 0, 255)))
wear = Image.new('RGBA', image.size)
ink = ImageDraw.Draw(wear)
for _ in range(220):
    x, y = (int(v) for v in rng.integers(0, size, 2))
    end = x + int(rng.integers(10, 90))
    ink.line((x, y, end, y + int(rng.integers(-1, 2))), fill=(56, 69, 79, 30), width=1)
for x, y in [(0, 113), (187, 242), (429, 374)]:
    ink.line((x, y, x + 160, y + 3), fill=(231, 219, 194, 54), width=2)
    ink.line((x + 1, y + 3, x + 158, y + 6), fill=(110, 68, 54, 38), width=2)
wear = wear.filter(ImageFilter.GaussianBlur(.62))
image = Image.alpha_composite(image.convert('RGBA'), wear).convert('RGB')
image.save(Path(__file__).resolve().parents[1] / 'assets/textures/nomad/colossus-armor.webp', quality=88, method=5)
