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

The music bed is ducked under the voice (sidechain from the voice envelope).
Two ways to lay it:
  * no "@music" cue: the track is looped with a crossfade, faded in and out;
  * Vox-style sections: the film pushes ["@music", t, offset] cues. At each one
    the bed stops 0.3 s early (a short drop, filled by the riser/hit cues) and
    restarts at `offset` seconds into the track (pick downbeats), so every
    chapter lands on the beat and the energy resets.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

SR = 48000
# level of each effect, dB below full scale after peak-normalising its file
LEVEL = {"whoosh": -20, "pop": -21, "marker": -24, "pulse": -15, "tens": -17, "drop": -15, "swell": -13,
         "hit": -11, "riser": -17}
# music balance, measured in RMS against the voice while it speaks (not by ear):
# ~8 dB under the voice while it speaks, ~3 dB under in the gaps. Promo pipelines
# found that 10 dB under reads as "there is no music"; an explainer sits a bit lower.
MUSIC_UNDER_DB, MUSIC_GAP_DB = 8.0, 3.0


def rms_db(x):
    return 20 * np.log10(max(1e-9, float(np.sqrt(np.mean(np.square(x, dtype=np.float64))))))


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
    sections = sorted([(t, g) for name, t, g in cues if name == "@music"])
    cues = [c for c in cues if c[0] != "@music"]
    for name, t, g in cues:
        if name not in cache:
            c = load(proj / "assets/sfx" / f"{name}.mp3")
            cache[name] = c / max(1e-6, np.abs(c).max()) * db(LEVEL.get(name, -20))
        place(fx, cache[name], t, g)

    m = proj / "assets/sfx/music.mp3"
    if m.exists():
        a = load(m); a /= max(1e-6, np.abs(a).max())
        def looped(off, n):   # n samples of the track from `off` s, looping back to 20 s
            out, pos = [], int(off * SR)
            while sum(len(x) for x in out) < n:
                out.append(a[pos:]); pos = 20 * SR
            return np.concatenate(out)[:n]
        if sections:
            bed = np.zeros((N, 2), np.float32)
            bounds = [t for t, _ in sections] + [N / SR]
            for k, (t0, off) in enumerate(sections):
                i0, i1 = int(t0 * SR), int(bounds[k + 1] * SR)
                last = k == len(sections) - 1
                cut = i1 if last else max(i0, i1 - int(0.3 * SR))   # the drop before the next hit
                seg = looped(off, cut - i0)
                fi, fo = min(len(seg), int(0.012 * SR)), min(len(seg), int(0.12 * SR))
                seg[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)[:, None]
                if not last: seg[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)[:, None]
                bed[i0:cut] = seg
        else:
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
        speech = sm > 0.5
        v_db = rms_db(vo[speech]) if speech.any() else -20.0
        b_db = rms_db(bed[bed.any(1)]) if bed.any() else -20.0
        under, alone = v_db - MUSIC_UNDER_DB - b_db, v_db - MUSIC_GAP_DB - b_db
        gain_db = alone + (under - alone) * sm
        g = db(gain_db)[:, None]
        t = np.arange(N) / SR
        fade = (1 if sections else np.clip(t / 1.5, 0, 1)) * np.clip((total - t) / 4.0, 0, 1)
        mus = bed * g * fade[:, None].astype(np.float32)
        gaps = (~speech) & mus.any(1)
        print(f"balance: voice {v_db:.1f} dB RMS, music under voice {rms_db(mus[speech]):.1f}, "
              f"in gaps {rms_db(mus[gaps]) if gaps.any() else float('nan'):.1f}")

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
