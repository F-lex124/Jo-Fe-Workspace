#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Erzeugt die Übersichtsbilder (Deckblatt + 4 Kontaktbögen) aus manifest.json / den Archivbildern.
Hinweis: Auf dem Build-Rechner sind keine Unicode-Schriften installiert; alle Texte werden
deshalb vor dem Zeichnen in ASCII transliteriert (ä→ae, ö→oe, ü→ue, ³→3, ·→| usw.)."""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / '00-uebersicht'
OUT.mkdir(exist_ok=True)
M = json.load(open(ROOT / 'manifest.json', encoding='utf-8'))

_TRANS = str.maketrans({
    'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'Ä': 'Ae', 'Ö': 'Oe', 'Ü': 'Ue', 'ß': 'ss',
    '³': '3', '²': '2', '·': '|', '–': '-', '—': '-', '×': 'x',
    '„': '"', '“': '"', '”': '"', '’': "'", '→': '->', '′': "'", '″': '"',
})

def de(s):
    s = s.translate(_TRANS)
    return s.encode('ascii', 'replace').decode('ascii')

FONT_CANDIDATES = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    '/usr/share/fonts/truetype/freefont/FreeSans.ttf',
]
FONT_BOLD = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf',
]

def font(size, bold=False):
    for p in (FONT_BOLD if bold else []) + FONT_CANDIDATES:
        try:
            return ImageFont.truetype(p, size)
        except Exception:
            pass
    return ImageFont.load_default()

def text(d, xy, s, **kw):
    d.text(xy, de(s), **kw)

def contain(im, box, bg=(255, 255, 255)):
    w, h = box
    canvas = Image.new('RGB', (w, h), bg)
    if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
        im = im.convert('RGBA')
        base = Image.new('RGBA', im.size, bg + (255,))
        base.alpha_composite(im)
        src = base.convert('RGB')
    else:
        src = im.convert('RGB')
    src.thumbnail((w - 8, h - 8), Image.LANCZOS)
    canvas.paste(src, ((w - src.size[0]) // 2, (h - src.size[1]) // 2))
    return canvas

# ---------------------------------------------------------------- Deckblatt
cards = [
    ('Suzuki GSX250R', '01-suzuki-gsx250r/images/2026-gsx250r-qhv-studio-001.jpg',
     '248 cm³ · 2-Zylinder · 18 kW (24 PS)', '181 kg · 790 mm Sitz · 15 L', 'Triton Blue Metallic No.2 (QHV)'),
    ('Suzuki Gixxer SF 250', '02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-studio-001.jpg',
     '249 cm³ · 1-Zylinder, ölgekühlt · 19 kW (26 PS)', '158 kg (JP) · 800 mm Sitz · 12 L', 'Triton Blue / Pearl Glacier White (AGQ)'),
    ('Suzuki Gixxer 250', '03-suzuki-gixxer-250/images/2026-gixxer-250-kel-studio-001.jpg',
     '249 cm³ · 1-Zylinder, ölgekühlt · 19 kW (26 PS)', '154 kg (JP) · 800 mm Sitz · 12 L', 'Glass Sparkle Black / Triton Blue (KEL)'),
    ('Suzuki V-Strom 250SX', '04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-studio-018.jpg',
     '249 cm³ · 1-Zylinder, ölgekühlt · 19 kW (26 PS)', '164 kg (JP) · 835 mm Sitz · 12 L', 'Champion Yellow No.2 / Glass Sparkle Black (BT1)'),
]
W, H = 2280, 900
cover = Image.new('RGB', (W, H), (255, 255, 255))
d = ImageDraw.Draw(cover)
d.rectangle([0, 0, W, 124], fill=(22, 28, 36))
text(d, (40, 24), 'Suzuki 250 cm³ – Modellvergleich 2026', font=font(40, True), fill=(255, 255, 255))
text(d, (42, 78), 'GSX250R · Gixxer SF 250 · Gixxer 250 · V-Strom 250SX   |   Referenzarchiv für 3D-Modellierung · Stand 27.12.2026',
     font=font(21), fill=(215, 222, 230))
gap = 24
cw = (W - 5 * gap) // 4
x = gap
for name, rel, l1, l2, col in cards:
    im = Image.open(ROOT / rel)
    tile = contain(im, (cw, 470), (255, 255, 255))
    cover.paste(tile, (x, 150))
    d.rectangle([x, 150, x + cw - 1, 150 + 470], outline=(220, 224, 228), width=2)
    text(d, (x + 10, 636), name, font=font(28, True), fill=(20, 24, 30))
    text(d, (x + 10, 678), l1, font=font(19), fill=(45, 52, 62))
    text(d, (x + 10, 706), l2, font=font(19), fill=(45, 52, 62))
    text(d, (x + 10, 738), col, font=font(19, True), fill=(25, 70, 140))
    x += cw + gap
d.line([gap, 800, W - gap, 800], fill=(210, 215, 220), width=2)
text(d, (gap, 816), 'Fünf Collagenbilder = vier Modelle: GSX250R (Bild 1) · Gixxer SF 250 in DDG (Bild 2, Fehllabel „GSK250R“) und AGQ (Bild 3) · Gixxer 250 (Bild 4) · V-Strom 250SX (Bild 5).',
     font=font(21), fill=(30, 36, 44))
text(d, (gap, 848), 'Die gezeigten Motorräder sind offizielle Werksmotive (Fotos Suzuki / Suzuki Indien / Suzuki Japan, 2026) und urheberrechtlich geschützt – nur zur internen Modellierungsreferenz.',
     font=font(17), fill=(110, 118, 128))
cover.save(OUT / 'vergleich-4-modelle.jpg', 'JPEG', quality=90, optimize=True)

# ---------------------------------------------------------------- Kontaktbögen
COLS = 6
TW, IH, CAP = 390, 262, 34
PAD = 16
for idx, model in enumerate(M['modelle'], 1):
    files = sorted(model['bilder'])
    rows = math.ceil(len(files) / COLS)
    head = 86
    Wt = COLS * TW + 2 * PAD
    Ht = head + rows * (IH + CAP + 8) + PAD
    sheet = Image.new('RGB', (Wt, Ht), (255, 255, 255))
    dr = ImageDraw.Draw(sheet)
    dr.rectangle([0, 0, Wt, 70], fill=(22, 28, 36))
    text(dr, (PAD, 14), f"Kontaktbogen {idx:02d} – {model['name']}  ({len(files)} Bilder)", font=font(27, True), fill=(255, 255, 255))
    text(dr, (PAD, 46), 'Archiv Motorradteile/suzuki-250 · ' + model['ordner'] + '/images · Stand 27.12.2026',
         font=font(15), fill=(205, 212, 220))
    for k, rel in enumerate(files):
        p = ROOT / rel
        col = k % COLS
        row = k // COLS
        x = PAD + col * TW
        y = head + row * (IH + CAP + 8)
        tile = contain(Image.open(p), (TW - 10, IH), (243, 244, 246))
        sheet.paste(tile, (x + 5, y))
        dr.rectangle([x + 5, y, x + TW - 6, y + IH], outline=(220, 224, 228), width=1)
        label = Path(rel).name
        text(dr, (x + 8, y + IH + 7), label, font=font(14), fill=(25, 30, 38))
    sheet.save(OUT / f"kontaktbogen-{idx:02d}-{model['id']}.jpg", 'JPEG', quality=88, optimize=True)
    print('geschrieben:', f"kontaktbogen-{idx:02d}-{model['id']}.jpg", sheet.size, len(files))
print('Deckblatt:', cover.size)
