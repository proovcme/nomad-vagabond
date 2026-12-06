"""Pack the oil brush swatch into linear pigment and relief channels."""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'workshop/materials/oil-brush-source.png'
TARGET = ROOT / 'assets/textures/nomad/oil-brush.webp'
SIZE = 1024


def centred(values, percentile):
    spread = np.percentile(np.abs(values), percentile)
    if spread == 0:
        return np.full_like(values, .5)
    return .5 + .42 * np.clip(values / spread, -1, 1)


def main():
    with Image.open(SOURCE) as image:
        swatch = ImageOps.fit(image.convert('L'), (SIZE, SIZE), Image.Resampling.LANCZOS)
    pigment = np.asarray(swatch.filter(ImageFilter.GaussianBlur(2.4)), dtype=np.float32)
    background = np.asarray(swatch.filter(ImageFilter.GaussianBlur(78)), dtype=np.float32)
    brush_ridges = np.asarray(swatch.filter(ImageFilter.GaussianBlur(.7)), dtype=np.float32) - pigment
    density = centred(pigment - background, 96)
    relief = centred(brush_ridges, 96)
    packed = np.stack((density, relief, np.zeros_like(density)), axis=-1)
    Image.fromarray(np.rint(packed * 255).astype(np.uint8)).save(TARGET, lossless=True, method=5)


if __name__ == '__main__':
    main()
