#!/usr/bin/env python3
"""Planches du storyboard (réel calendrier mictionnel) à partir d'images clés.

    npx hyperframes snapshot --at 0,4.0,7.0,13.5,23.6,28.0,34.6,38.6,44.5,51.2,56.5,58.8,62.6,66.6,74.0,79.0,86.8,96.5 --no-end -o <kf>
    python3 storyboard/make_planches.py <kf>
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

kf = Path(sys.argv[1]); here = Path(__file__).parent
font = here.parent / "assets/fonts/nhg-display-65.otf"
F = ImageFont.truetype(str(font), 30); FS = ImageFont.truetype(str(font), 24)
frames = sorted(kf.glob("frame-*.png"), key=lambda p: int(p.name.split("-")[1]))
P = [
    ("1 · Accroche et question", "Huit mictions par jour puis « Que lire en premier ? » · la feuille monte dans le cadre (dolly)", [0, 1, 2]),
    ("2 · Le nombre seul ne tranche pas", "vessie / boissons = deux parties du schéma · compteur 8 · repère 5 à 7 (bande)", [3, 4, 5]),
    ("3 · Calendrier 1 : boissons d'abord", "la jauge se remplit vite, gros volumes, urgenturie 0 · cadre violet sur Boissons", [6, 7, 8]),
    ("4 · Calendrier 2 : rewind, même feuille", "petits volumes, jauge violet profond (urgenturie), fuites · push-in sur la vessie : signal / pleine", [9, 10, 11, 12]),
    ("5 · Limite, à retenir, fin", "retour plan large, limite · takeover violet : 1, 2, 3 · carte de fin", [13, 14, 15, 16, 17]),
]
for k, (t, sub, idx) in enumerate(P, 1):
    w = 360; ims = [Image.open(frames[i]).convert("RGB").resize((w, 640)) for i in idx]
    W = 40 + len(ims) * (w + 20) + 20; sheet = Image.new("RGB", (W, 800), "#f6f8fb"); d = ImageDraw.Draw(sheet)
    d.text((40, 30), t, font=F, fill="#000"); d.text((40, 72), sub, font=FS, fill="#262023")
    for j, (im, i) in enumerate(zip(ims, idx)):
        x = 40 + j * (w + 20); sheet.paste(im, (x, 120)); d.rectangle([x, 120, x + w - 1, 759], outline="#e5e7eb")
        d.text((x, 768), frames[i].stem.split("-at-")[1], font=FS, fill="#999")
    sheet.save(here / f"planche-{k}.png")
    print(here / f"planche-{k}.png")
