"""Make the terraced chalk texture and local-language terminal plaques."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

out = Path(__file__).resolve().parents[1] / "assets/textures/nomad"
rock = Image.open(out / "viaduct-rock.webp").convert("L")
rock = ImageOps.autocontrast(rock.filter(ImageFilter.GaussianBlur(1.35)), cutoff=2)
ImageOps.colorize(rock, "#cec9bd", "#fffbeb", mid="#f0e9d8").save(
    out / "channel-chalk.webp", quality=89
)
ground = Image.open(out / "woodland-floor.webp").convert("L").resize((512, 512))
ImageOps.colorize(ground, "#b1b0a4", "#fff9e4", mid="#e5e3cc").save(
    out / "channel-ground.webp", quality=89
)


def plaque(name, caption, side):
    image = Image.new("RGB", (768, 112), "#163d50")
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((4, 4, 763, 107), radius=7, outline="#d4ad64", width=4)
    draw.line((48, 78, 250, 78), fill="#dfc17c", width=2)
    draw.line((518, 78, 720, 78), fill="#dfc17c", width=2)
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", 42)
        small = ImageFont.truetype("DejaVuSans.ttf", 17)
    except OSError:
        font = ImageFont.truetype("Arial Bold.ttf", 42)
        small = ImageFont.truetype("Arial.ttf", 17)
    draw.text((384, 40), name, anchor="mm", font=font, fill="#f4e1b5")
    draw.text((384, 80), caption, anchor="mm", font=small, fill="#f4e1b5")
    image.save(out / f"airfield-{side}.webp", quality=93)


plaque("DOVER", "AERODROME", "west")
plaque("BOULOGNE-SUR-MER", "AÉRODROME", "east")
