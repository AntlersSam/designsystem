#!/usr/bin/env python3
"""Hey Lilie — final audio mix: voice-over + ducked music bed + sound effects.

    python3 mix.py <project> <video.mp4> [-o out.mp4]

Reads
  index.html             the <audio> tags build.py wrote (voice clips and their start times)
  .qa/sfx.json           sound cues the film pushed to window.HL_SFX: [name, time, gain]
                         (written by qa.mjs)
  assets/sfx/<name>.mp3  one file per cue name, plus music.mp3 for the bed
Writes the mixed track into a copy of the video (video stream copied, AAC 192k),
loudness-normalised for YouTube (-16 LUFS integrated, -1.5 dBTP).

The music is looped with a crossfade when it is shorter than the film, faded in
and out, and ducked under the voice (sidechain from the voice envelope).
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

SR = 48000
# level of each effect, dB below full scale after peak-normalising its file
LEVEL = {"whoosh": -20, "pop": -21, "marker": -24, "pulse": -15, "tens": -17, "drop": -15, "swell": -13}
MUSIC_UNDER_VOICE, MUSIC_ALONE = -27.0, -19.0   # dB of the (peak-normalised) bed


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def db(x): return 10 ** (x / 20)


def place(bus, clip, t, g=1.0):
    i = int(round(t * SR))
    if i >= len(bus): return
    n = min(len(clip), len(bus) - i)
    if i < 0: clip, n, i = clip[-i:], n + i, 0
    bus[i:i + n] += clip[:n] * g


def main(proj, video, out):
    proj = Path(proj)
    html = (proj / "index.html").read_text()
    total = float(re.search(r'data-hl-root[^>]*data-duration="([\d.]+)"', html).group(1))
    N = int(total * SR) + SR
    vo, fx, mus = np.zeros((N, 2), np.float32), np.zeros((N, 2), np.float32), np.zeros((N, 2), np.float32)

    for src, start in re.findall(r'<audio[^>]*src="([^"]+)"[^>]*data-start="([\d.]+)"', html):
        place(vo, load(proj / src), float(start))

    cache = {}
    cues = json.loads((proj / ".qa/sfx.json").read_text()) if (proj / ".qa/sfx.json").exists() else []
    for name, t, g in cues:
        if name not in cache:
            c = load(proj / "assets/sfx" / f"{name}.mp3")
            cache[name] = c / max(1e-6, np.abs(c).max()) * db(LEVEL.get(name, -20))
        place(fx, cache[name], t, g)

    m = proj / "assets/sfx/music.mp3"
    if m.exists():
        a = load(m); a /= max(1e-6, np.abs(a).max())
        xf = 4 * SR
        bed = a.copy()
        while len(bed) < N:       # loop from 20 s in, crossfaded, so the intro is heard once
            nxt = a[20 * SR:]
            ramp = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
            bed[-xf:] = bed[-xf:] * (1 - ramp) + nxt[:xf] * ramp
            bed = np.concatenate([bed, nxt[xf:]])
        bed = bed[:N]
        # sidechain: voice envelope (50 ms window), attack fast, release slow
        env = np.abs(vo).max(1)
        w = int(0.05 * SR)
        env = np.convolve(env, np.ones(w) / w, "same")
        on = (env > 0.01).astype(np.float32)
        hop = SR // 100
        o = on[::hop]
        sm = np.zeros_like(o)
        for i in range(1, len(o)):   # 10 ms steps: attack 60 ms, release 600 ms
            k = 0.16 if o[i] > sm[i - 1] else 0.0165
            sm[i] = sm[i - 1] + (o[i] - sm[i - 1]) * k
        sm = np.interp(np.arange(N), np.arange(len(sm)) * hop, sm).astype(np.float32)
        gain_db = MUSIC_ALONE + (MUSIC_UNDER_VOICE - MUSIC_ALONE) * sm
        g = db(gain_db)[:, None]
        t = np.arange(N) / SR
        fade = np.clip(t / 1.5, 0, 1) * np.clip((total - t) / 4.0, 0, 1)
        mus = bed * g * fade[:, None].astype(np.float32)

    mix = vo + fx + mus
    wav = Path(out).with_suffix(".mix.f32")
    wav.write_bytes(mix[: int(total * SR)].astype(np.float32).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(wav),
                    "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", str(out)], check=True)
    wav.unlink()
    print(f"{out}: {len(cues)} sound cues, music {'on' if m.exists() else 'off'}")


if __name__ == "__main__":
    a = sys.argv[1:]
    out = a[a.index("-o") + 1] if "-o" in a else str(Path(a[1]).with_name(Path(a[1]).stem + "-mix.mp4"))
    main(a[0], a[1], out)
