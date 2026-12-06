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
        hit = cloud(cx, cy, sx, sy) * value
        rust = np.maximum(rust, hit*(.48+.89*coarse)+hit**2*mottling*.21)
    rust = np.maximum(rust, cloud(-31, -7, 84, 2.4)*(.08+.41*coarse))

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


def bake_painted_hull():
    """Port and starboard paint maps. R oxide, G seams and run-off, B enamel value."""
    paint = np.random.default_rng(1937)
    charts = []
    for spots in profiles:
        rows = [40, 35, 29, 23, 18, 12, 8.6, 5.3, 2.1, -1.6, -5.3, -9.1, -12.9, -16.3]
        enamel = np.full((half, width), .53, dtype=np.float32)
        engrave = np.zeros_like(enamel)
        for top, bottom in zip(rows, rows[1:]):
            row = (y <= top) & (y > bottom)
            lap = np.exp(-((y-top)/.075)**2) + .21*np.exp(-((y-top+.22)/.17)**2)
            seam = np.broadcast_to(lap*.44, enamel.shape).copy()
            joints = np.r_[-172., -154. + np.cumsum(paint.uniform(8.7, 18.5, 23)), 172.]
            for left, right in zip(joints, joints[1:]):
                panel = (x >= left) & (x < right)
                value = paint.uniform(.39, .66)
                enamel = np.where(row & panel, value + .074*(y-bottom)/(top-bottom), enamel)
                seam += np.exp(-((x-left)/.085)**2)*.38
                inset = np.exp(-((x-left-.28)/.16)**2)
                rivet = np.exp(-((np.mod(y-top+.19,.44)-.22)/.095)**2)*inset
                seam += rivet*.25
            engrave = np.where(row, seam, engrave)
        # Two directions of dry paint with very different scales.
        enamel += .042*(noise(52, 102)-.5) + .029*(noise(18, 45)-.5)
        enamel += .024*(noise(230, 155)-.5)

        oxide = np.zeros_like(enamel)
        for cx, cy, length, _, value in spots:
            for _ in range(7):
                tx = cx + paint.uniform(-length*.38,length*.38)
                ty = cy + paint.uniform(-1.6,1.2)
                smear = cloud(tx, ty, paint.uniform(.22,1.15), paint.uniform(.15,.55)) * value
                tail = cloud(tx+.17, ty-1.1, paint.uniform(.12,.28), paint.uniform(.7,1.7))
                oxide = np.maximum(oxide, smear + tail*.26)
                engrave += tail*.084
        oxide *= .58 + noise(92, 83)*.42
        charts.append(np.stack((oxide, engrave, enamel), axis=-1))
    packed = np.uint8(np.clip(np.vstack(charts), 0, 1)*255)
    Image.fromarray(packed).save(target.with_name('cruiser-painted-wear.webp'), lossless=True, method=5)


bake_painted_hull()
