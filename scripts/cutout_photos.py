#!/usr/bin/env python3
"""Freistellen der 14 Studiofotos aus Motorradteile/ fuer Katalog, Hero und Detailseite.

Erzeugt transparente WebP-Dateien unter public/models/photos/<slug>.webp.

Pipeline:
1. Flood-Fill von den Bildraendern durch nahezu weisse, neutrale Pixel (Hintergrund).
2. Weicher Bodenschatten im unteren Bildband (nur neutrale, helle Pixel, an Hintergrund angeschlossen).
3. Innere Hintergrundreste (zwischen Rahmen/Motor/Raedern) gezielt ueber POCKETS-Seeds entfernen.
4. Innerhalb der beiden Radellipsen helle, neutrale Pixel entfernen (Zwischenraeume zwischen Speichen).
   Die Ellipsen wurden an den Raedern der Cutouts vermessen (Koordinaten in zugeschnittener Ansicht).
5. Kantenglaettung (GaussianBlur) und Entfaerbung gegen Weiss, Zuschnitt auf Inhalt.

Voraussetzungen: Python 3 mit Pillow und numpy.
"""
from __future__ import annotations

import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = ROOT / "Motorradteile"
OUT_DIR = ROOT / "public" / "models" / "photos"

# Slug -> Quelldatei relativ zu Motorradteile/
SOURCES: dict[str, str] = {
    "rieju-mrt-50-sm-pro": "rieju-mrt-50/01-mrt-50-sm-pro/images/2026-pro-hero-black.jpg",
    "rieju-mrt-50-sm-trophy-mirage": "rieju-mrt-50/02-mrt-50-sm-trophy-mirage/images/2026-mirage-hero-black.jpg",
    "rieju-mrt-50-sm-trophy": "rieju-mrt-50/03-mrt-50-sm-trophy/images/trophy-hero-white-red.jpg",
    "rieju-mrt-50-sm-matt-grey": "rieju-mrt-50/04-mrt-50-sm-matt-grey/images/2026-matt-grey-hero-orange.jpg",
    "rieju-mrt-50-sm-low": "rieju-mrt-50/05-mrt-50-sm-low/images/low-base-hero-white-red.jpg",
    "suzuki-gsx250r": "suzuki-250/01-suzuki-gsx250r/images/2026-gsx250r-qhv-studio-001.jpg",
    "suzuki-gixxer-sf-250": "suzuki-250/02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-studio-001.jpg",
    "suzuki-gixxer-250": "suzuki-250/03-suzuki-gixxer-250/images/2026-gixxer-250-kel-studio-001.jpg",
    "suzuki-v-strom-250sx": "suzuki-250/04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-studio-001.jpg",
    "yamaha-wr125r": "yamaha-125/01-yamaha-wr125r/images/2026-wr125r-icon-blue-studio-001.jpg",
    "yamaha-r125": "yamaha-125/02-yamaha-r125/images/2026-r125-icon-blue-studio-001.jpg",
    "yamaha-mt-125": "yamaha-125/03-yamaha-mt-125/images/2026-mt-125-ice-storm-studio-001.jpg",
    "yamaha-xsr125": "yamaha-125/04-yamaha-xsr125/images/2026-xsr125-legend-white-studio-001.jpg",
    "yamaha-yz125": "yamaha-125/05-yamaha-yz125/images/2026-yz125-icon-blue-studio-001.jpg",
}

# Radellipsen (cx, cy, rx, ry) in zugeschnittener Cutout-Ansicht (ohne 10px Rand).
WHEELS: dict[str, list[tuple[float, float, float, float]]] = {
    "rieju-mrt-50-sm-low": [(185.7, 503.9, 131.9, 159.5), (815.1, 567.5, 153.7, 173.6)],
    "rieju-mrt-50-sm-matt-grey": [(193.2, 519.3, 131.9, 148.1), (846.8, 574.4, 157.2, 167.6)],
    "rieju-mrt-50-sm-pro": [(197.7, 538.1, 128.0, 132.6), (857.5, 582.5, 157.1, 170.3)],
    "rieju-mrt-50-sm-trophy-mirage": [(194.8, 535.8, 127.7, 134.0), (853.5, 580.3, 158.0, 164.7)],
    "rieju-mrt-50-sm-trophy": [(194.4, 544.4, 125.5, 134.0), (834.2, 587.7, 155.6, 163.2)],
    "suzuki-gixxer-250": [(164.1, 400.2, 110.7, 95.1), (694.3, 398.2, 110.3, 97.5)],
    "suzuki-gixxer-sf-250": [(99.9, 186.3, 71.2, 76.9), (400.0, 181.0, 72.0, 82.0)],
    "suzuki-gsx250r": [(151.0, 321.2, 116.0, 114.4), (690.0, 314.0, 116.0, 114.0)],
    "suzuki-v-strom-250sx": [(154.3, 424.2, 105.5, 91.7), (685.4, 423.1, 112.6, 94.2)],
    "yamaha-mt-125": [(211.0, 702.6, 145.8, 155.2), (914.5, 739.7, 169.0, 182.1)],
    "yamaha-r125": [(245.2, 632.8, 136.5, 138.1), (934.1, 670.3, 157.4, 158.3)],
    "yamaha-wr125r": [(227.1, 719.3, 136.0, 155.9), (934.7, 746.5, 179.9, 194.9)],
    "yamaha-xsr125": [(226.6, 730.6, 137.4, 136.8), (930.0, 755.5, 166.4, 176.9)],
    "yamaha-yz125": [(176.1, 610.6, 152.7, 189.7), (895.5, 655.9, 187.2, 213.0)],
}

PAD = 10

# Innere Hintergrundreste (weisse/graue Flaechen, die vom Rand nicht erreichbar sind):
# Eintrag = (seed_x, seed_y, x0, y0, x1, y1) in Cutout-Koordinaten (inkl. 10-px-Rand).
# Per Flood-Fill durch helle, neutrale Pixel innerhalb des Rechtecks wird der Rest der
# eingeschlossenen Flaeche erfasst. So bleiben weisse Karosserieteile (Kotfluegel, Tank,
# Verkleidung, Dekore) unangetastet.
POCKETS: dict[str, list[tuple[int, int, int, int, int, int]]] = {
    "rieju-mrt-50-sm-low": [(673, 435, 310, 380, 740, 595)],
    "rieju-mrt-50-sm-matt-grey": [(680, 480, 315, 355, 760, 595)],
    "rieju-mrt-50-sm-pro": [(690, 480, 320, 365, 750, 600)],
    "rieju-mrt-50-sm-trophy": [(690, 480, 320, 375, 750, 600)],
    "rieju-mrt-50-sm-trophy-mirage": [(690, 470, 320, 360, 750, 595)],
    "suzuki-gixxer-250": [
        (583, 292, 515, 225, 640, 398),
        (613, 258, 515, 225, 640, 398),
        (165, 310, 120, 285, 205, 335),
        (288, 275, 255, 245, 325, 315),
        (302, 296, 255, 245, 325, 315),
        (433, 282, 410, 265, 460, 310),
    ],
    "suzuki-gsx250r": [
        (577, 256, 548, 215, 625, 340),
        (262, 235, 235, 205, 315, 260),
        (294, 236, 235, 205, 315, 260),
        (302, 318, 275, 300, 370, 360),
        (329, 337, 275, 300, 370, 360),
    ],
    "suzuki-v-strom-250sx": [
        (546, 337, 505, 265, 606, 412),
        (585, 276, 560, 240, 612, 312),
        (683, 329, 640, 305, 700, 350),
        (720, 332, 700, 308, 760, 355),
        (157, 338, 125, 320, 185, 355),
        (120, 345, 88, 322, 140, 366),
        (293, 325, 262, 306, 315, 342),
        (280, 303, 260, 285, 300, 320),
    ],
    "yamaha-r125": [
        (825, 67, 745, 15, 900, 150),
        (841, 507, 815, 470, 880, 550),
    ],
    "yamaha-yz125": [
        (768, 373, 730, 265, 858, 436),
        (815, 333, 730, 265, 858, 436),
        (150, 490, 100, 440, 205, 540),
        (295, 457, 270, 430, 320, 485),
    ],
}


def flood(cand: np.ndarray, seed_mask: np.ndarray) -> np.ndarray:
    h, w = cand.shape
    vis = np.zeros((h, w), dtype=bool)
    dq: deque[tuple[int, int]] = deque()
    ys, xs = np.where(seed_mask & cand)
    for y, x in zip(ys.tolist(), xs.tolist()):
        vis[y, x] = True
        dq.append((y, x))
    while dq:
        y, x = dq.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < h and 0 <= nx < w and not vis[ny, nx] and cand[ny, nx]:
                vis[ny, nx] = True
                dq.append((ny, nx))
    return vis


def dilate(mask: np.ndarray) -> np.ndarray:
    out = mask.copy()
    out[1:, :] |= mask[:-1, :]
    out[:-1, :] |= mask[1:, :]
    out[:, 1:] |= mask[:, :-1]
    out[:, :-1] |= mask[:, 1:]
    return out


def cutout(path: Path, slug: str) -> Image.Image:
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.int16)
    h, w, _ = rgb.shape
    mn = rgb.min(axis=2)
    chroma = rgb.max(axis=2) - mn
    rows = np.arange(h)[:, None] / h

    # 1. Hintergrund: Flood-Fill von den Raendern durch nahezu weisse, neutrale Pixel
    border = np.zeros((h, w), dtype=bool)
    border[0, :] = border[-1, :] = border[:, 0] = border[:, -1] = True
    bg = flood((mn >= 244) & (chroma <= 10), border)

    # 2. Bodenschatten: neutrales, helles Band im unteren Bereich, an Hintergrund angeschlossen
    cand2 = (mn >= 150) & (chroma <= 26) & (rows > 0.76) & (~bg)
    nb = np.zeros((h, w), dtype=bool)
    nb[1:, :] |= bg[:-1, :]
    nb[:-1, :] |= bg[1:, :]
    nb[:, 1:] |= bg[:, :-1]
    nb[:, :-1] |= bg[:, 1:]
    bg |= flood(cand2, nb & cand2)

    # 3. Innere Hintergrundreste gezielt ueber Seed-Punkte entfernen (Flood-Fill durch helle,
    #    neutrale Pixel, begrenzt auf das angegebene Rechteck). Weisse Karosserieteile
    #    werden nicht mehr pauschal geloescht.
    bbox0 = Image.fromarray((~bg).astype(np.uint8) * 255, "L").getbbox()
    assert bbox0 is not None
    base_x, base_y = max(0, bbox0[0] - PAD), max(0, bbox0[1] - PAD)
    cand3 = (mn >= 216) & (chroma <= 30) & (~bg)
    pocket = np.zeros((h, w), dtype=bool)
    for px, py, rx0, ry0, rx1, ry1 in POCKETS.get(slug, []):
        sx, sy = px + base_x, py + base_y
        rect = np.zeros((h, w), dtype=bool)
        rect[max(0, ry0 + base_y):min(h, ry1 + base_y), max(0, rx0 + base_x):min(w, rx1 + base_x)] = True
        sub = cand3 & rect
        if not (0 <= sx < w and 0 <= sy < h and sub[sy, sx]):
            print(f"Hinweis: Pocket-Seed ({px},{py}) fuer {slug} trifft kein Hintergrundpixel.", file=sys.stderr)
            continue
        seed = np.zeros((h, w), dtype=bool)
        seed[sy, sx] = True
        pocket |= flood(sub, seed)
    if pocket.any():
        bg |= pocket
        for px, py, rx0, ry0, rx1, ry1 in POCKETS.get(slug, []):
            rect = np.zeros((h, w), dtype=bool)
            rect[max(0, ry0 + base_y):min(h, ry1 + base_y), max(0, rx0 + base_x):min(w, rx1 + base_x)] = True
            dil = pocket & rect
            for _ in range(2):
                dil = dilate(dil)
            bg |= dil & rect & (~bg) & (mn >= 196) & (chroma <= 34)

    # Zuschnitt-Offset bestimmen (Radellipsen sind in zugeschnittenen Koordinaten angegeben)
    bbox = Image.fromarray((~bg).astype(np.uint8) * 255, "L").getbbox()
    assert bbox is not None
    x0, y0, x1, y1 = bbox
    offx = max(0, x0 - PAD)
    offy = max(0, y0 - PAD)

    # 4. Radellipsen: helle, neutrale Pixel zwischen Speichen entfernen
    #    (Ellipsen-Koordinaten beziehen sich auf den Inhalt ohne 10-px-Rand)
    yy, xx = np.mgrid[0:h, 0:w]
    for cx, cy, rx, ry in WHEELS[slug]:
        ccx, ccy = cx + offx + PAD, cy + offy + PAD
        inside = (((xx - ccx) / (rx * 0.99)) ** 2 + ((yy - ccy) / (ry * 0.99)) ** 2) <= 1.0
        hard = inside & (mn >= 204) & (chroma <= 34) & (~bg)
        bg |= hard
        # angrenzende helle Speichenkanten/Blaufärbung nur im Radbereich mitnehmen
        grow = hard.copy()
        for _ in range(2):
            grow = dilate(grow)
        bg |= grow & inside & (mn >= 180) & (chroma <= 48) & (~bg)

    # Gixxer SF 250: grauen Bodenschatten-Rest zwischen den Raedern entfernen (niedrig aufgeloestes Foto)
    if slug == "suzuki-gixxer-sf-250":
        outside = np.ones((h, w), dtype=bool)
        for cx, cy, rx, ry in WHEELS[slug]:
            ccx, ccy = cx + offx + PAD, cy + offy + PAD
            outside &= (
                ((xx - ccx) / (rx * 1.08)) ** 2 + ((yy - ccy) / (ry * 1.05)) ** 2
            ) > 1.0
        bg |= outside & (yy >= offy + PAD + 236) & (mn >= 100) & (chroma <= 45) & (~bg)

    # 5. Weiche Kante + Entfaerbung gegen Weiss
    alpha = (~bg).astype(np.float32)
    a_im = Image.fromarray((alpha * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.8))
    af = np.asarray(a_im).astype(np.float32) / 255.0
    af = np.clip((af - 0.18) / 0.72, 0, 1)
    out = rgb.astype(np.float32)
    mask = (af > 0.05) & (af < 0.98)
    a3 = af[..., None]
    decon = (out - (1 - a3) * 255.0) / np.maximum(a3, 0.15)
    out[mask] = np.clip(decon[mask], 0, 255)
    rgba = np.dstack([out, af * 255.0]).astype(np.uint8)
    res = Image.fromarray(rgba, "RGBA")
    bb = Image.fromarray((~bg).astype(np.uint8) * 255, "L").getbbox()
    assert bb is not None
    bx0, by0, bx1, by1 = bb
    return res.crop((max(0, bx0 - PAD), max(0, by0 - PAD), min(w, bx1 + PAD), min(h, by1 + PAD)))


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    slugs = sys.argv[1:] or sorted(SOURCES)
    for slug in slugs:
        src = ARCHIVE / SOURCES[slug]
        if not src.exists():
            print(f"FEHLT: {src}", file=sys.stderr)
            return 1
        img = cutout(src, slug)
        dest = OUT_DIR / f"{slug}.webp"
        img.save(dest, "WEBP", quality=92, method=6, exact=True)
        print(f"{slug}: {img.width}x{img.height}, {dest.stat().st_size // 1024} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
