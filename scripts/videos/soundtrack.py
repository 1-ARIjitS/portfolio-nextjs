"""Scores the background music for an explainer video from its cue timeline (written by capture.mjs).

usage: python3 soundtrack.py <cues.json> <style> <out.wav>
  style: transformer-post   D minor, 78 BPM, warm cinematic (pads, FM e-piano arpeggios, sub, shaker)
         transformer-arch   the same theme in E minor, 86 BPM, a more driving arpeggio
         rag                F major, 90 BPM, swung lo-fi (mellow keys, round bass, brushed kit)

Everything is synthesized here with numpy/scipy (wavetable and FM voices, ADSR envelopes, filters,
ping-pong delay, a synthetic stereo convolution reverb), so there are no samples and no licensing.
Sync: every scene gets a whole number of bars, with the tempo flexing a few percent per scene, so each
phrase ends on a turnaround chord that resolves on the downbeat of the scene cut. A riser and a soft duck
lead into every cut, caption beats get a quiet chime and element reveals a pitched pluck in key, both at
the exact cue times. Loudness is normalized afterwards by render.sh (-20 LUFS, -1.5 dBTP).
"""
import json
import sys

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
cues_path, STYLE, out_path = sys.argv[1:4]
meta = json.load(open(cues_path))
DUR = meta["duration"]
N = int(round(DUR * SR))
rng = np.random.default_rng(42)

PC = {"C": 0, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "Gb": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
nm = lambda s: 12 * (int(s[-1]) + 1) + PC[s[:-1]]
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
ch = lambda bass, *notes: {"bass": nm(bass), "notes": [nm(n) for n in notes]}
shift = lambda c, k: {"bass": c["bass"] + k, "notes": [n + k for n in c["notes"]]}

# ---------------------------------------------------------------- scores
# D minor theme: i – VI – III/5 – iv and i – iv – VI – VII, each phrase turned around on A7sus4.
D_MINOR = {
    "A": [ch("D2", "F3", "A3", "C4", "E4"), ch("Bb1", "F3", "A3", "C4", "D4"), ch("A1", "F3", "A3", "C4", "E4"), ch("G1", "G3", "Bb3", "D4", "F4")],
    "B": [ch("D2", "F3", "A3", "D4", "E4"), ch("G1", "F3", "Bb3", "D4", "G4"), ch("Bb1", "F3", "Bb3", "D4", "A4"), ch("C2", "E3", "G3", "C4", "G4")],
    "turn": ch("A1", "G3", "A3", "D4", "E4"),
    "motif": [nm("A4"), nm("G4"), nm("F4"), nm("D4")],
}
STYLES = {
    "transformer-post": dict(score=D_MINOR, key=0, bpm=78, arp=[0, 2, 1, 3, 2, 4, 3, 1], kit="cinematic", rt60=2.6),
    "transformer-arch": dict(score=D_MINOR, key=2, bpm=86, arp=[0, 1, 2, 4, 3, 1, 2, 4], kit="cinematic", rt60=2.2),
    "rag": dict(score={
        "A": [ch("F2", "A3", "C4", "E4", "G4"), ch("A1", "G3", "C4", "E4", "A4"), ch("D2", "F3", "C4", "E4", "A4"), ch("Bb1", "F3", "C4", "D4", "A4")],
        "B": [ch("D2", "F3", "A3", "C4", "E4"), ch("G1", "F3", "Bb3", "D4", "A4"), ch("Bb1", "F3", "A3", "D4", "A4"), ch("A1", "G3", "C4", "E4", "A4")],
        "turn": ch("C2", "F3", "Bb3", "D4", "G4"),
        "motif": [nm("C5"), nm("A4"), nm("G4"), nm("F4")],
    }, key=0, bpm=90, arp=None, kit="lofi", rt60=1.3),
}
S = STYLES[STYLE]
SC = {k: ([shift(c, S["key"]) for c in v] if k in "AB" else shift(v, S["key"]) if k == "turn" else [m + S["key"] for m in v]) for k, v in S["score"].items()}
TONIC = SC["A"][0]
BAR = 4 * 60 / S["bpm"]

# ---------------------------------------------------------------- form: bars locked to scene cuts
starts = meta["scenes"] + [DUR]
BARS = []
for i, (s0, s1) in enumerate(zip(starts[:-1], starts[1:])):
    # whole bars plus at most one 2-beat bar, so the local tempo stays close to nominal
    h = max(2, round((s1 - s0) / (BAR / 2)))
    beat = (s1 - s0) / (2 * h)
    sizes = [4] * (h // 2) + [2] * (h % 2)
    n = len(sizes)
    prog = SC["A" if i % 2 == 0 else "B"]
    last = i == len(starts) - 2
    chords = [prog[k % 4] for k in range(n - 1)] + [TONIC if last else SC["turn"]] if n > 1 else [prog[0]]
    t = s0
    for b, nb in enumerate(sizes):
        BARS.append(dict(t0=t, L=nb * beat, beats=nb, beat=beat, chord=chords[b], scene=i, b=b, n=n, last_scene=last))
        t += nb * beat
bar_t = np.array([b["t0"] for b in BARS])
bar_at = lambda t: BARS[max(0, np.searchsorted(bar_t, t + 1e-6) - 1)]
tempo_dev = max(abs(BAR / (4 * b["beat"]) - 1) for b in BARS)

# ---------------------------------------------------------------- buses and voices
bus = {k: np.zeros((N + SR * 4, 2)) for k in ("pad", "keys", "bass", "perc", "fx", "cue")}

def put(name, sig, t0, pan=0.0):
    i0 = int(round(t0 * SR))
    if sig.ndim == 1:
        sig = np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], 1)
    if i0 < 0:
        sig, i0 = sig[-i0:], 0
    i1 = min(len(bus[name]), i0 + len(sig))
    if i1 > i0:
        bus[name][i0:i1] += sig[: i1 - i0]

def adsr(n, a, d, s, r, hold):
    t = np.arange(n) / SR
    env = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip((t - hold) / r, 0, 1)
    return env * np.cos(rel * np.pi / 2) ** 2

TBL = 4096
_k = np.arange(1, 17)
SAW = (np.sin(2 * np.pi * np.outer(np.arange(TBL) / TBL, _k)) / _k).sum(1) * (2 / np.pi)

def saw(f, n, ph=0.0):
    return SAW[(((ph + f * np.arange(n) / SR) % 1) * TBL).astype(np.int64)]

def pad_voice(m, dur, attack, vel):
    n = int((dur + 1.4) * SR)
    f = hz(m)
    l = saw(f * 2 ** (-7 / 1200), n, rng.random()) + 0.6 * saw(f, n, rng.random())
    r = saw(f * 2 ** (7 / 1200), n, rng.random()) + 0.6 * saw(f, n, rng.random())
    env = adsr(n, attack, 1.2, 0.85, 1.3, dur)
    return np.stack([l, r], 1) * (env * vel)[:, None]

def epiano(m, dur, vel, bright=1.6, trem=0.0):
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    wob = 1 + 0.0012 * np.sin(2 * np.pi * 0.7 * t) if trem else 1  # slight tape wow for lo-fi
    phase = 2 * np.pi * f * np.cumsum(np.full(n, 1.0) * wob) / SR
    y = np.sin(phase + bright * vel * np.exp(-t / 0.28) * np.sin(phase))
    if f * 14 < 16000:
        y += 0.10 * vel * np.sin(14 * phase) * np.exp(-t / 0.015)  # tine attack
    env = np.minimum(1, t / 0.003) * np.exp(-t / (1.1 + 300 / f)) * np.cos(np.clip((t - dur) / 0.35, 0, 1) * np.pi / 2) ** 2
    if trem:
        env *= 1 - trem * (0.5 + 0.5 * np.sin(2 * np.pi * 4.6 * t))
    return y * env * vel

def chime(m, vel):
    t = np.arange(int(1.6 * SR)) / SR
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.18) + 0.12 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.06)
    return y * np.minimum(1, t / 0.002) * np.exp(-t / 0.55) * vel

def sub(m, dur, vel):
    n = int((dur + 0.5) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)
    return y * adsr(n, 0.09, 0.5, 0.8, 0.45, dur) * vel

def round_bass(m, dur, vel):
    n = int((dur + 0.3) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)))
    return y * adsr(n, 0.006, 0.45, 0.35, 0.12, dur) * vel

def noise(n, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), rng.standard_normal(n))

def kick(vel, soft=True):
    t = np.arange(int(0.5 * SR)) / SR
    f = 46 + 70 * np.exp(-t / 0.035)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.32 if soft else 0.22))
    return np.tanh(1.3 * y) * vel

def brush(vel, length=0.22):
    n = int(length * SR)
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.012) * np.exp(-t / (length / 3))
    return (noise(n, 1500, 7000) * 0.6 + 0.25 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05)) * env * vel

def hat(vel):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    return noise(n, 6500, 15000) * np.exp(-t / 0.022) * vel

def shaker(vel):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return noise(n, 3000, 8000) * np.minimum(1, t / 0.012) * np.exp(-t / 0.03) * vel

def riser(length, vel):
    n = int(length * SR)
    u = np.arange(n) / n
    tail = np.minimum(1, (n - np.arange(n)) / (0.008 * SR))
    return noise(n, 1200, 9000) * (u**3) * tail * vel

def boom(vel):
    t = np.arange(int(1.8 * SR)) / SR
    f = 40 + 28 * np.exp(-t / 0.12)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.7) + noise(len(t), 200, 2500) * 0.15 * np.exp(-t / 0.25)
    return y * vel

# ---------------------------------------------------------------- arrangement
cinematic = S["kit"] == "cinematic"
swing = lambda beat: 0.0 if cinematic else 0.16 * beat  # lo-fi: late off-beats
motif_count = 0
for bi, B in enumerate(BARS):
    t0, L, beat, c = B["t0"], B["L"], B["beat"], B["chord"]
    intro = B["scene"] == 0 and B["b"] == 0
    final = B["last_scene"] and B["b"] == B["n"] - 1
    downbeat = B["b"] == 0
    tones = sorted(c["notes"])
    # pads (cinematic: wavetable strings; lo-fi: quiet keys-pad) – faster swell on the scene downbeat
    pv = 0.05 if cinematic else 0.022
    for k, m in enumerate(tones):
        put("pad", pad_voice(m, L + (1.0 if final else 0), 1.2 if intro else 0.18 if downbeat else 0.5, pv), t0 - (0.04 if downbeat and not intro else 0))
    # low end
    if cinematic:
        put("bass", sub(c["bass"], L * 0.98 + (1.5 if final else 0), 0.16), t0)
    elif not intro:
        for pos, mm, d in ((0, c["bass"], 1.4), (1.5, c["bass"], 0.45), (2.5, c["bass"] + 7, 0.9), (3.5, c["bass"] + 12, 0.35)):
            if (final and pos > 0) or pos >= B["beats"]:
                continue
            put("bass", round_bass(mm, d * beat + (1.2 if final else 0), 0.20), t0 + pos * beat + (swing(beat) if pos % 1 else 0))
    # keys
    if final:
        for k, m in enumerate(tones + [tones[-1] + 12]):
            put("keys", epiano(m + 12 * cinematic, 3.5, 0.32, 1.2, 0.12 * (not cinematic)), t0 + 0.04 * k, pan=0.3 * (k % 2 * 2 - 1))
        continue
    if cinematic and not intro:
        pool = tones + [tones[1] + 12, tones[2] + 12]
        for s, idx in enumerate(S["arp"][: 2 * B["beats"]]):
            vel = (0.34 if s % 4 == 0 else 0.24) * (0.8 if B["b"] == B["n"] - 1 and s >= 6 else 1)
            put("keys", epiano(pool[idx] + 12, beat * 0.9, vel, 2.3), t0 + s * beat / 2, pan=0.35 * np.sin(s * 1.3))
    if not cinematic and not intro:
        for pos, length in ((0, 1.4), (1.5, 0.45), (2.5, 1.2)):  # comping: 1, and-of-2, and-of-3 (swung)
            if pos >= B["beats"]:
                continue
            when = t0 + pos * beat + (swing(beat) if pos % 1 else 0)
            for k, m in enumerate(tones):
                put("keys", epiano(m, length * beat, 0.26 if pos == 0 else 0.18, 1.1, 0.12), when + 0.008 * k, pan=0.4 * (k / 3 - 0.5))
    # the theme: a soft four-note motif on the second bar of each longer scene
    if B["b"] == 1 and B["n"] >= 3 and B["beats"] == 4:
        motif_count += 1
        rhythm = [0, 1.5, 2, 3] if cinematic else [0, 0.75, 1.5, 2.5]
        for k, (m, pos) in enumerate(zip(SC["motif"], rhythm)):
            put("keys", epiano(m + (12 if cinematic else 0), beat * (1.6 if k == 3 else 0.9), 0.30, 1.9 if cinematic else 1.2, 0.1 * (not cinematic)), t0 + pos * beat, pan=-0.2)
    # rhythm section
    if intro:
        continue
    for s in range(4 * B["beats"]):
        q = s / 4
        if cinematic:
            put("perc", shaker([0.17, 0.05, 0.10, 0.05][s % 4]), t0 + q * beat, pan=0.4)
            if s in (0, 8):
                put("perc", kick(0.16), t0 + q * beat)
        else:
            off = swing(beat) if s % 4 == 2 else 0
            if s % 2 == 0:
                put("perc", hat(0.20 if s % 4 == 0 else 0.13), t0 + q * beat + off, pan=0.3)
            if s in (0, 6):
                put("perc", kick(0.30), t0 + q * beat + off)
            if s in (4, 12):
                put("perc", brush(0.36), t0 + q * beat, pan=-0.15)
    # fill into the next scene: brush ghost notes (lo-fi) or a soft shaker crescendo (cinematic)
    if B["b"] == B["n"] - 1 and not B["last_scene"]:
        for g in range(4):
            when = t0 + (B["beats"] - 1) * beat + g * beat / 4
            put("perc", (brush(0.06 + 0.05 * g, 0.12) if not cinematic else shaker(0.10 + 0.07 * g)), when, pan=-0.2)

# transitions: riser + duck into every cut, a soft impact on the downbeat
duck = np.ones(len(bus["pad"]))
for cut in meta["scenes"][1:]:
    prev = bar_at(cut - 0.01)
    length = min(1.8, 0.6 * prev["L"])
    put("fx", riser(length, 0.16 if cinematic else 0.09), cut - length, pan=0.0)
    put("fx", boom(0.26) if cinematic else kick(0.26, soft=True), cut)
    i0, i1 = int((cut - 0.45) * SR), int(cut * SR)
    duck[i0:i1] = np.minimum(duck[i0:i1], 1 - 0.38 * np.sin(np.linspace(0, np.pi / 2, i1 - i0)))
    j1 = min(len(duck), i1 + int(0.25 * SR))
    duck[i1:j1] = np.minimum(duck[i1:j1], np.linspace(0.62, 1, j1 - i1))

# reveal cues: pitched plucks and chimes in the current chord, at the exact cue times
pick = 0
for cue in meta["cues"]:
    c = bar_at(cue["t"])["chord"]
    tones = sorted(c["notes"])
    if cue["kind"] == "pop":
        pick += 1
        m = tones[pick % len(tones)] + 24
        sig = chime(m, 0.30) if cinematic else epiano(m, 0.25, 0.30, 3.0)  # cinematic: glassy bell above the arps
        put("cue", sig, cue["t"], pan=0.5 * np.sin(pick * 2.1))
    elif cue["kind"] == "beat":
        put("cue", chime(tones[-1] + 24, 0.16 if cinematic else 0.12), cue["t"], pan=-0.3)

# ---------------------------------------------------------------- effects and mix
def pingpong(x, delay, fb, taps=6):
    y = np.zeros_like(x)
    mono = x.mean(1)
    d = int(delay * SR)
    for k in range(1, taps + 1):
        y[k * d:, k % 2] += mono[: len(mono) - k * d] * fb**k
    return sosfilt(butter(2, 3200, "low", fs=SR, output="sos"), y, axis=0)

def reverb_ir(rt60):
    n = int(min(3.5, rt60 * 1.3) * SR)
    t = np.arange(n) / SR
    nz = rng.standard_normal((n, 2))
    dark = sosfilt(butter(2, 2200, "low", fs=SR, output="sos"), nz, axis=0)
    w = np.clip(t / (rt60 * 0.45), 0, 1)[:, None]
    ir = ((1 - w) * nz + w * dark) * np.exp(-6.91 * t / rt60)[:, None]
    ir[: int(0.015 * SR)] = 0  # pre-delay
    for d, g in ((0.017, 0.5), (0.023, 0.4), (0.031, 0.33), (0.041, 0.27), (0.053, 0.2)):  # early reflections
        ir[int(d * SR)] += [g, g * 0.8] if d * 1000 % 2 else [g * 0.8, g]
    return ir / np.sqrt((ir**2).sum(0))

for k in ("pad", "keys"):
    bus[k] *= duck[:, None]
bus["pad"] = sosfilt(butter(2, [140, 3200 if cinematic else 2400], "band", fs=SR, output="sos"), bus["pad"], axis=0)  # bass owns the lows
bus["bass"] = sosfilt(butter(2, 500, "low", fs=SR, output="sos"), bus["bass"], axis=0)
bus["keys"] = sosfilt(butter(2, [90, 8500 if cinematic else 5500], "band", fs=SR, output="sos"), bus["keys"], axis=0)  # lo-fi: warmer keys
delay = pingpong(bus["keys"] + bus["cue"], 0.75 * 60 / S["bpm"], 0.38 if cinematic else 0.3)
send = 0.30 * bus["pad"] + 0.35 * bus["keys"] + 0.5 * bus["cue"] + 0.45 * bus["fx"] + 0.12 * bus["perc"] + 0.3 * delay
ir = reverb_ir(S["rt60"])
wet = np.stack([fftconvolve(send[:, j], ir[:, j])[: len(send)] for j in range(2)], 1)
mix = bus["pad"] + bus["keys"] + bus["bass"] + bus["perc"] + bus["fx"] + bus["cue"] + 0.35 * delay + (0.55 if cinematic else 0.38) * wet
mix = mix[:N]
mix = sosfilt(butter(2, 30, "high", fs=SR, output="sos"), mix, axis=0)
mix = sosfilt(butter(1, 14000, "low", fs=SR, output="sos"), mix, axis=0)
mix += 0.5 * sosfilt(butter(1, 2500, "high", fs=SR, output="sos"), mix, axis=0)  # gentle presence tilt

t = np.arange(N) / SR
mix *= (np.clip(t / 1.5, 0, 1) * np.cos(np.clip((t - (DUR - 3.0)) / 3.0, 0, 1) * np.pi / 2))[:, None]
# gentle look-ahead peak limiter so the later loudness normalization can stay linear
peak = maximum_filter1d(np.abs(mix).max(1), size=int(0.01 * SR))
thr = 4.0 * np.sqrt(np.mean(mix**2))  # allow ~12 dB of crest above the average level
gain = np.minimum(1, thr / np.maximum(peak, 1e-9))
gain = uniform_filter1d(maximum_filter1d(1 - gain, size=int(0.02 * SR)), size=int(0.05 * SR))
mix *= (1 - gain)[:, None]
mix *= 10 ** (-3 / 20) / np.max(np.abs(mix))
assert np.isfinite(mix).all() and np.max(np.abs(mix)) < 1
wavfile.write(out_path, SR, (mix * 32767).astype(np.int16))
print(f"{out_path}: {STYLE}, {DUR:.1f}s, {len(BARS)} bars, nominal {S['bpm']} BPM (max tempo flex {tempo_dev * 100:.1f}%), {len(meta['cues'])} cues, {motif_count} motif statements")
