"""Bake a looping matte mineral wash for the painted island materials."""
from pathlib import Path

import numpy as np
from PIL import Image


SIZE = 512
Y, X = np.indices((SIZE, SIZE), dtype=np.float32) / SIZE


def wash(rng, columns, rows, x=X, y=Y):
    lattice = rng.uniform(-1, 1, (rows, columns))
    u, v = x * columns, y * rows
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    a, b = u - i, v - j
    a, b = a*a*(3-2*a), b*b*(3-2*b)
    lo = lattice[j % rows, i % columns]*(1-a) + lattice[j % rows, (i+1) % columns]*a
    hi = lattice[(j+1) % rows, i % columns]*(1-a) + lattice[(j+1) % rows, (i+1) % columns]*a
    return lo*(1-b) + hi*b


def main():
    rng = np.random.default_rng(1936)
    bend = wash(rng, 4, 3) * .026
    ribs = wash(rng, 9, 3, X + bend)
    pale = wash(rng, 5, 5, X - bend)
    flakes = wash(rng, 24, 13, X + bend)
    fine = wash(rng, 27, 55)
    erosion = np.maximum(0, -ribs-.22)**1.5 * np.clip(.55 + pale*.85, 0, 1)
    paint = .82 + .052*ribs + .035*pale + .011*flakes + .009*fine - .064*erosion
    gray = Image.fromarray(np.uint8(np.clip(paint, 0, 1)*255))
    target = Path(__file__).resolve().parents[1] / 'assets/textures/nomad/painted-cliff.webp'
    gray.convert('RGB').save(target, quality=91, method=5)


if __name__ == '__main__':
    main()
