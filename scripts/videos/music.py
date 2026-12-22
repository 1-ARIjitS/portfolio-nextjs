# /// script
# dependencies = ["pedalboard", "numpy"]
# ///
"""Fits a recording to a video so that its last chord falls exactly as the closing card comes up.

usage: uv run music.py <recording> <from> <to> <timing.json> <out.wav>
<from> and <to> are the seconds of the recording to use. The tempo is nudged (Rubber Band, pitch unchanged) by the few
per cent it takes; the piano then rings on through the closing card.
"""
import json
import sys

import numpy as np
from pedalboard import time_stretch
from pedalboard.io import AudioFile

source, start, end, timing, target = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), json.load(open(sys.argv[4])), sys.argv[5]
RATE = 48000
ENTER = 0.5  # a breath, then the piano

with AudioFile(source).resampled_to(RATE) as f:
    f.seek(int(start * RATE))
    audio = f.read(int((end - start) * RATE))

# the last chord: the latest clear jump in loudness that is still music and not the strings ringing on
hop = RATE // 100
level = np.array([np.sqrt(np.mean(audio[:, i : i + 2 * hop] ** 2)) for i in range(0, audio.shape[1] - 2 * hop, hop)])
db = 20 * np.log10(level + 1e-6)
rise = db[4:] - db[:-4]
jumps = [i for i in range(5, len(rise) - 5) if rise[i] > 4.5 and rise[i] == rise[max(0, i - 25) : i + 25].max() and db[i + 4] > db.max() - 18]
last = (jumps[-1] + 2) / 100

land = timing["end"] + 0.35  # just after the card has started to rise
factor = last / (land - ENTER)
fitted = time_stretch(audio, RATE, stretch_factor=factor, high_quality=True) if abs(factor - 1) > 0.004 else audio

out = np.zeros((2, int(timing["duration"] * RATE)), dtype=np.float32)
at = int(ENTER * RATE)
n = min(fitted.shape[1], out.shape[1] - at)
out[:, at : at + n] = fitted[:, :n]
fade_in, fade_out = int(0.05 * RATE), int(1.4 * RATE)
out[:, at : at + fade_in] *= np.linspace(0, 1, fade_in)
out[:, -fade_out:] *= np.cos(np.linspace(0, np.pi / 2, fade_out)) ** 2
with AudioFile(target, "w", RATE, 2, bit_depth=24) as f:
    f.write(out)
print(f"{target}: last chord at {last:.1f} s of {end - start:.1f}, tempo ×{factor:.3f}, lands at {land:.1f} s; ends {timing['duration']} s")
