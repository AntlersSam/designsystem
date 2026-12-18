#!/usr/bin/env python3
"""Planches contact d'un film rendu, pour la vérification visuelle.

    python3 planches.py <film.mp4> <dossier_sortie> [--fps 1] [--debut 0] [--fin 0]

Extrait N images par seconde, les numérote avec leur horodatage et les
assemble en planches (6x4 pour du 16:9, 8x3 pour du 9:16). Affiche la liste
des planches et l'intervalle de temps de chacune. Le zoom sur un cas douteux
se fait ensuite avec `--zoom t x y l h` (pleine résolution, une image).
"""
import argparse, json, os, subprocess, sys


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height:format=duration", "-of", "json", path],
        capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    s = j["streams"][0]
    return s["width"], s["height"], float(j["format"]["duration"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("film")
    ap.add_argument("sortie")
    ap.add_argument("--fps", type=float, default=None)
    ap.add_argument("--debut", type=float, default=0)
    ap.add_argument("--fin", type=float, default=0)
    ap.add_argument("--zoom", nargs=5, type=float, metavar=("T", "X", "Y", "L", "H"))
    a = ap.parse_args()
    os.makedirs(a.sortie, exist_ok=True)
    w, h, dur = probe(a.film)
    vertical = h > w

    if a.zoom:
        t, x, y, l, hh = a.zoom
        f = os.path.join(a.sortie, f"zoom_{t:07.2f}_{int(x)}_{int(y)}.png")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", a.film,
                        "-frames:v", "1", "-vf", f"crop={int(l)}:{int(hh)}:{int(x)}:{int(y)}", f],
                       check=True)
        print(f)
        return

    fps = a.fps or (2.0 if vertical else 1.0)
    cols, rows = (8, 3) if vertical else (6, 4)
    tw = 360 if vertical else 640
    fin = a.fin or dur
    per = cols * rows
    step = per / fps
    t = a.debut
    i = 0
    while t < fin:
        n = min(per, int((fin - t) * fps + 0.999))
        f = os.path.join(a.sortie, f"planche_{i:03d}.png")
        vf = (f"fps={fps},scale={tw}:-1,"
              "drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=18:fontcolor=white:"
              f"box=1:boxcolor=black@0.6,setpts=PTS-STARTPTS,tile={cols}x{rows}")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-copyts", "-i", a.film,
                        "-t", str(n / fps), "-vf", vf, "-frames:v", "1", f], check=True)
        print(f"{f}\t{t:7.1f} s → {min(t + step, fin):7.1f} s")
        t += step
        i += 1


if __name__ == "__main__":
    sys.exit(main())
