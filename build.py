#!/usr/bin/env python3
"""Reads cards.json and writes one folder per card:  kaviya/index.html  ->  yoursite/kaviya/
Re-run after editing cards.json.  Then: git add . && git commit -m update && git push"""
import json, html
from pathlib import Path
ROOT = Path(__file__).parent
cfg = json.loads((ROOT / "cards.json").read_text(encoding="utf-8"))
STUB = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{name} // NEW YEAR 2027</title><meta name="theme-color" content="#05040d">
<meta property="og:title" content="Something is waiting for you, {name}"><meta property="og:description" content="Unlocks at midnight.">
<link rel="icon" href="../favicon.svg">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Monoton&family=Orbitron:wght@400;700;900&family=Rajdhani:wght@500;600&family=Share+Tech+Mono&display=swap">
<link rel="stylesheet" href="../assets/ny.css">
</head><body data-page="card" data-card="{slug}" data-base="../"><script src="../assets/ny.js"></script></body></html>
"""
if cfg.get("music"):
    print(f"music: {cfg['music']} ->", "found" if (ROOT / cfg["music"]).exists() else "MISSING (the site works without it)")
for c in cfg["cards"]:
    d = ROOT / c["slug"]; d.mkdir(exist_ok=True)
    (d / "index.html").write_text(STUB.format(name=html.escape(c["name"]), slug=html.escape(c["slug"])), encoding="utf-8")
    v = ROOT / c["video"]
    mb = v.stat().st_size / 1e6 if v.exists() else None
    print(f"{c['slug']}/  ->  video {'MISSING: ' + c['video'] if mb is None else f'{mb:.0f} MB'}")
    if mb and mb > 40:
        print(f"   tip: ffmpeg -i {c['video']} -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 128k -movflags +faststart new.mp4")
