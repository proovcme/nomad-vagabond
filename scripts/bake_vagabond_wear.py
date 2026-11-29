"""Build the non-repeating service-wear mask in the Vagabond's hull coordinates."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

width, half = 2048, 512
rng = np.random.default_rng(1935)
x = np.linspace(-154, 86, width)[None, :]
y = np.linspace(40, -16, half)[:, None]
profiles = (
    [(-111, 2.3, 14, 2.9, .84), (-71, 3.2, 10, 3.1, .71),
     (-57, .2, 12, 2.7, .80), (-16, -1.8, 9, 2.0, .68), (31, -2.7, 15, 2.7, .77)],
    [(-128, 4.1, 9, 2.5, .83), (-100, 3.4, 16, 3.0, .78),
     (-82, -1.1, 8, 2.2, .93), (3, -1.9, 17, 2.7, .75), (49, -4.2, 12, 3.5, .84)],
)

def noise(w, h):
    cells = rng.integers(0, 255, (h, w), dtype=np.uint8)
    out = Image.fromarray(cells).resize((width, half), Image.Resampling.BICUBIC)
    return np.asarray(out, dtype=np.float32) / 255

def cloud(cx, cy, sx, sy):
    return np.exp(-(((x-cx)/sx)**2 + ((y-cy)/sy)**2))

def pixel(a, b):
    return ((a+154)*width/240, (40-b)*half/56)

rows = []
for index, spots in enumerate(profiles):
    coarse = noise(74, 53)
    mottling = noise(170, 108)
    rust = .025 + .12 * coarse
    for cx, cy, sx, sy, value in spots:
        # Oxidation collects at open seams and runs down the plates.
        seam = cloud(cx, cy-sy*.45, sx*.73, sy*.26)
        drops = np.exp(-np.maximum(0, cy-y)/3.0) * (y<cy)
        run = drops * np.exp(-((x-cx)/(sx*.60))**2)
        rust = np.maximum(rust, value*(seam*(.22+.62*mottling)+run*coarse**3*.48))
    rust = np.maximum(rust, cloud(-31, -7, 84, 1.3)*(.08+.37*coarse))

    runoff = Image.new('L', (width, half))
    draw = ImageDraw.Draw(runoff)
    for cx, cy, sx, _, value in spots:
        for _ in range(48):
            sx0 = cx + rng.normal(0, sx*.44)
            sy0 = cy + rng.normal(0, 1.45)
            length = rng.uniform(.90, 5.6)
            a, b = pixel(sx0, sy0), pixel(sx0+rng.uniform(-.30, .72), sy0-length)
            draw.line((a, b), fill=int(value*rng.uniform(25, 147)), width=int(rng.integers(1, 7)))
    streaks = np.asarray(runoff.filter(ImageFilter.GaussianBlur(.95)), dtype=np.float32) / 255
    soot = cloud(-37, 35.3, 18.5, 6.1)*(.70 if index == 0 else .49)
    soot += cloud((-48, -55)[index], 18, 17, 6.2)*.39
    deposits = np.maximum(streaks, soot*(.55+.66*coarse))
    paint = np.clip(.39 + .37*(noise(36, 26)-.5) + .34*cloud(-38, 7.5, 95, 4.2)
                    - .25*cloud(-66 if index else -108, 1, 27, 7), 0, 1)
    rows.append(np.stack((rust, deposits, paint), axis=-1))
data = (np.clip(np.vstack(rows), 0, 1)*255).astype(np.uint8)
target = Path(__file__).resolve().parents[1] / 'assets/textures/nomad/cruiser-service-wear.webp'
Image.fromarray(data).save(target, quality=91, method=5)
