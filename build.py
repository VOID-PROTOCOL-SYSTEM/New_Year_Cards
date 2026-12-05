#!/usr/bin/env python3
"""Reads cards.json and writes index.html plus one folder per card (kaviya/index.html -> yoursite/kaviya/).
Re-run after editing cards.json, then: git add . && git commit -m update && git push
Set "siteUrl" in cards.json (e.g. "https://yourname.github.io/newyear/") so WhatsApp can show the preview image (og.jpg)."""
import json, html
from pathlib import Path
ROOT = Path(__file__).parent
cfg = json.loads((ROOT / "cards.json").read_text(encoding="utf-8"))
site = cfg.get("siteUrl", "").strip()
site = site.rstrip("/") + "/" if site else ""

PAGE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><meta name="theme-color" content="#05040d">
{meta}
<link rel="icon" href="{up}favicon.svg">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Monoton&family=Orbitron:wght@400;700;900&family=Rajdhani:wght@500;600&family=Share+Tech+Mono&display=swap">
<link rel="stylesheet" href="{up}assets/ny.css">
</head><body {body}><script src="{up}assets/ny.js"></script></body></html>
"""

def meta(title, desc, path):
    t, d = html.escape(title, True), html.escape(desc, True)
    m = f'<meta name="description" content="{d}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="{t}">\n<meta property="og:description" content="{d}">'
    if site:
        m += (f'\n<meta property="og:url" content="{site}{path}">\n<meta property="og:image" content="{site}og.jpg">'
              '\n<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
              '\n<meta name="twitter:card" content="summary_large_image">')
    return m

(ROOT / "index.html").write_text(PAGE.format(title="NEW YEAR // 2027", meta=meta("NEW YEAR // 2027", "A few cards. One midnight.", ""), up="", body='data-page="landing" data-base=""'), encoding="utf-8")
print("siteUrl:", site or "NOT SET -> link previews will have no image (set it in cards.json)")
if cfg.get("music"):
    print("music:", cfg["music"], "->", "found" if (ROOT / cfg["music"]).exists() else "MISSING (site works without it)")
for c in cfg["cards"]:
    d = ROOT / c["slug"]; d.mkdir(exist_ok=True)
    name, slug = html.escape(c["name"]), html.escape(c["slug"])
    (d / "index.html").write_text(PAGE.format(title=f"{c['name']} // NEW YEAR 2027", meta=meta(f"Something is waiting for you, {c['name']}", "A New Year card. It unlocks at midnight.", c["slug"] + "/"),
                                              up="../", body=f'data-page="card" data-card="{slug}" data-base="../"'), encoding="utf-8")
    v = ROOT / c["video"]; mb = v.stat().st_size / 1e6 if v.exists() else None
    print(f"{c['slug']}/  ->  video {'MISSING: ' + c['video'] if mb is None else f'{mb:.0f} MB'}")
    if mb and mb > 40:
        print(f"   tip: ffmpeg -i {c['video']} -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 128k -movflags +faststart new.mp4")
