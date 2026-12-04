#!/usr/bin/env python3
"""Analyse a track once and write its beat times so the site can pulse exactly on the beat.
   pip install librosa     then:     python make_beats.py videos/background.mp3
   Writes videos/background.beats.json (set "beats" in cards.json to point at it)."""
import sys, json, warnings, numpy as np, librosa
warnings.filterwarnings("ignore")
src = sys.argv[1] if len(sys.argv) > 1 else "videos/background.mp3"
y, sr = librosa.load(src, sr=22050, mono=True); hop = 256
env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
tempo, beats = librosa.beat.beat_track(onset_envelope=env, sr=sr, hop_length=hop, tightness=400)
bt = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
lo = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop, fmax=160)      # bass-only onset strength = how hard the hit is
t = librosa.frames_to_time(np.arange(len(lo)), sr=sr, hop_length=hop)
s = np.array([lo[(t > g - .06) & (t < g + .06)].max() for g in bt]); s = np.clip(s / np.percentile(s, 90), 0, 1)
out = src.rsplit(".", 1)[0] + ".beats.json"
json.dump({"bpm": round(float(np.atleast_1d(tempo)[0]), 1), "duration": round(len(y) / sr, 2),
           "beats": [[round(float(g), 3), round(float(v), 2)] for g, v in zip(bt, s)]}, open(out, "w"), separators=(",", ":"))
print(f"{len(bt)} beats, ~{float(np.atleast_1d(tempo)[0]):.0f} BPM -> {out}")
