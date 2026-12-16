"""Reusable brand asset pipeline generating transparent HA/Android/PWA icons & TV banner from one master image."""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw


def _to_transparent_emblem(src: Image.Image) -> Image.Image:
    """Convert near-white background into smooth alpha transparency and crop tightly."""
    rgba = src.convert("RGBA")
    px = rgba.load()
    if px is None:
        return rgba
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            pixel = px[x, y]
            if not isinstance(pixel, tuple) or len(pixel) < 4:
                continue
            r, g, b, a = pixel[:4]
            if r > 240 and g > 240 and b > 240:
                px[x, y] = (r, g, b, 0)
            elif r > 220 and g > 220 and b > 220:
                lum = (r + g + b) / 3.0
                alpha = int(max(0, min(255, (245.0 - lum) * 10)))
                px[x, y] = (r, g, b, min(a, alpha))
    bbox = rgba.getbbox()
    return rgba.crop(bbox) if bbox else rgba


def _fit_square(img: Image.Image, size: int, bg: tuple[int, int, int, int], pad_ratio: float = 0.12) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), bg)
    target = int(size * (1.0 - 2 * pad_ratio))
    resized = img.copy()
    resized.thumbnail((target, target), Image.Resampling.LANCZOS)
    ox = (size - resized.width) // 2
    oy = (size - resized.height) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def _fit_banner(img: Image.Image, width: int, height: int, bg: tuple[int, int, int, int] | None) -> Image.Image:
    canvas = Image.new("RGBA", (width, height), bg or (0, 0, 0, 0))
    if bg is not None:
        draw = ImageDraw.Draw(canvas)
        draw.rounded_rectangle([0, 0, width - 1, height - 1], radius=16, outline=(30, 215, 96, 90), width=2)
    target_h = int(height * 0.72)
    resized = img.copy()
    resized.thumbnail((int(width * 0.72), target_h), Image.Resampling.LANCZOS)
    ox = (width - resized.width) // 2
    oy = (height - resized.height) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def generate_all(source_path: Path, addon_dir: Path, integration_dir: Path | None) -> None:
    emblem = _to_transparent_emblem(Image.open(source_path))
    transparent = (0, 0, 0, 0)
    white = (255, 255, 255, 255)
    tv_bg = (14, 17, 24, 255)

    # 1. HA Add-on root + static
    _fit_square(emblem, 256, transparent).save(addon_dir / "icon.png")
    _fit_banner(emblem, 512, 256, None).save(addon_dir / "logo.png")
    static_dir = addon_dir / "app" / "static"
    if static_dir.is_dir():
        _fit_square(emblem, 512, white).save(static_dir / "icon.png")
        _fit_banner(emblem, 512, 256, None).save(static_dir / "logo.png")

    # 2. PWA public (white background for icon.png, transparent logo.png)
    web_pub = addon_dir / "web" / "public"
    web_pub.mkdir(parents=True, exist_ok=True)
    _fit_square(emblem, 512, white).save(web_pub / "icon.png")
    _fit_banner(emblem, 512, 256, None).save(web_pub / "logo.png")

    # 3. Android AIO mipmaps + TV banner
    res_dir = addon_dir / "android-tv" / "app" / "src" / "main" / "res"
    for density, px in [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]:
        d = res_dir / f"mipmap-{density}"
        d.mkdir(parents=True, exist_ok=True)
        _fit_square(emblem, px, transparent, pad_ratio=0.08).save(d / "ic_launcher.png")
    drawable = res_dir / "drawable"
    drawable.mkdir(parents=True, exist_ok=True)
    _fit_banner(emblem, 320, 180, tv_bg).save(drawable / "tv_banner.png")

    # 4. HA Integration brand
    if integration_dir and integration_dir.is_dir():
        brand = integration_dir / "custom_components" / "revera" / "brand"
        brand.mkdir(parents=True, exist_ok=True)
        _fit_square(emblem, 256, transparent).save(brand / "icon.png")
        _fit_banner(emblem, 512, 256, None).save(brand / "logo.png")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--addon-dir", default=Path(__file__).resolve().parents[1], type=Path)
    parser.add_argument("--integration-dir", default=None, type=Path)
    args = parser.parse_args()
    generate_all(args.source, args.addon_dir, args.integration_dir)
    print("Generated all brand assets successfully.")
