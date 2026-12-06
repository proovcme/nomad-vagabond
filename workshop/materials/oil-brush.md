# Фактура масляной краски

Исходный образец `oil-brush-source.png` создан встроенным ImageGen. Команда `python3 scripts/bake_oil_paint.py` собирает из него линейную карту пигмента и рельефа `assets/textures/nomad/oil-brush.webp`.

## Промпт

```text
Create one square, full-bleed, seamless-style game texture source swatch of hand painted oil pigment, viewed flat and straight on, intended to be processed as a height and pigment-density map. Paint over the entire image in nearly monochrome neutral gray and warm gray, equal value throughout the sheet with no global illumination, no shading of the flat support plane, no vignetting. The brushwork should look like genuine overlapping thin and medium oil paint dragged with flat bristle brushes, in long, mostly horizontal but gently changing directions. Broad softly blended body paint fields, occasional clearly identifiable irregular chisel brush ends, narrower striated streaks visible inside the broad marks, sparse knife ridges and dragged brush hairs. Long bristle stroke groups, with variable gaps, a range of sizes and no regular rows or repetition. Moderate local contrast and no pure black or pure white. Organic, confident painterly application with quiet areas. Uniform coverage to edges, no photograph of any object, no paint puddles, no dramatic lighting, no texture of burlap threads, no metallic sheen, no perspective, no corners, no border, no typography, no visible cracks, no paint drips, no separate swatches. For art direction, think of subtle visible brushwork in an illustrated interwar aviation poster rather than abstract expressionism. Deliver only the seamless-style material image.
```
