"""Render Chapter 3 PlantUML and Mermaid sources to PNG via Kroki + Chrome."""
from __future__ import annotations

import re
import subprocess
import sys
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "nguon"
OUT = ROOT
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
TMP = ROOT / "_render"
SCALE = 2

MERMAID_INIT = """%%{init: {
  "theme": "base",
  "themeVariables": {
    "fontFamily": "Times New Roman",
    "fontSize": "16px",
    "primaryColor": "#ffffff",
    "primaryTextColor": "#111111",
    "primaryBorderColor": "#222222",
    "lineColor": "#222222",
    "secondaryColor": "#ffffff",
    "tertiaryColor": "#ffffff",
    "background": "#ffffff",
    "mainBkg": "#ffffff",
    "nodeBorder": "#222222",
    "clusterBkg": "#ffffff",
    "clusterBorder": "#222222",
    "titleColor": "#111111",
    "edgeLabelBackground": "#ffffff",
    "actorBkg": "#ffffff",
    "actorBorder": "#222222",
    "actorTextColor": "#111111",
    "actorLineColor": "#222222",
    "signalColor": "#222222",
    "signalTextColor": "#111111",
    "labelBoxBkgColor": "#ffffff",
    "labelBoxBorderColor": "#222222",
    "labelTextColor": "#111111",
    "noteBkgColor": "#ffffff",
    "noteBorderColor": "#222222",
    "noteTextColor": "#111111",
    "activationBkgColor": "#f4f4f4",
    "activationBorderColor": "#222222",
    "sequenceNumberColor": "#111111"
  },
  "sequence": {"diagramMarginX": 6, "diagramMarginY": 6, "actorMargin": 10, "width": 80, "height": 36, "boxMargin": 2, "boxTextMargin": 3, "noteMargin": 6, "messageMargin": 16, "mirrorActors": false},
  "flowchart": {"htmlLabels": true, "padding": 6, "nodeSpacing": 16, "rankSpacing": 18, "curve": "linear"}
}}%%
"""


def kroki(kind: str, source: str) -> str:
    req = urllib.request.Request(
        f"https://kroki.io/{kind}/svg",
        data=source.encode("utf-8"),
        headers={"Content-Type": "text/plain; charset=utf-8", "User-Agent": "thesis-diagrams"},
    )
    with urllib.request.urlopen(req, timeout=180) as response:
        body = response.read()
    text = body.decode("utf-8")
    if "<svg" not in text:
        raise RuntimeError(text[:500])
    return text


def svg_css_size(svg: str) -> tuple[float, float]:
    tag = re.search(r"<svg\b[^>]*>", svg)
    if not tag:
        raise RuntimeError("no svg tag")
    head = tag.group(0)
    width = re.search(r'\bwidth="([\d.]+)', head)
    height = re.search(r'\bheight="([\d.]+)', head)
    if width and height and not width.group(1).endswith("%"):
        return float(width.group(1)), float(height.group(1))
    view = re.search(r'viewBox="\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*"', head)
    if not view:
        view = re.search(r'viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"', svg)
    if not view:
        raise RuntimeError(head[:400])
    return float(view.group(1)), float(view.group(2))


def force_svg_size(svg: str, width: float, height: float) -> str:
    def repl(match: re.Match) -> str:
        tag = match.group(0)
        tag = re.sub(r'\s(width|height)="[^"]*"', "", tag)
        tag = tag[:-1] + f' width="{width:.0f}" height="{height:.0f}">'
        return tag

    return re.sub(r"<svg\b[^>]*>", repl, svg, count=1)


def rasterize(svg: str, png: Path, css_w: float, css_h: float) -> None:
    TMP.mkdir(parents=True, exist_ok=True)
    html_path = TMP / (png.stem + ".html")
    pad = 12
    page_w = int(css_w + pad * 2)
    page_h = int(css_h + pad * 2)
    sized = force_svg_size(svg, css_w, css_h)
    html_path.write_text(
        f"""<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  html, body {{ margin:0; padding:{pad}px; background:#fff; }}
  svg {{ display:block; }}
</style></head>
<body>{sized}</body></html>
""",
        encoding="utf-8",
    )
    png.parent.mkdir(parents=True, exist_ok=True)
    if png.exists():
        png.unlink()
    uri = html_path.resolve().as_uri()
    cmd = [
        str(CHROME),
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=" + str(SCALE),
        f"--window-size={page_w},{page_h}",
        "--default-background-color=FFFFFFFF",
        f"--screenshot={png}",
        uri,
    ]
    subprocess.run(cmd, check=True, capture_output=True)
    trim_padding(png)


def trim_padding(png: Path, pad: int = 18) -> None:
    im = Image.open(png).convert("RGB")
    pixels = im.load()
    w, h = im.size

    def white(x: int, y: int) -> bool:
        r, g, b = pixels[x, y]
        return r > 248 and g > 248 and b > 248

    top = 0
    while top < h and all(white(x, top) for x in range(0, w, 3)):
        top += 1
    bottom = h - 1
    while bottom > top and all(white(x, bottom) for x in range(0, w, 3)):
        bottom -= 1
    left = 0
    while left < w and all(white(left, y) for y in range(0, h, 3)):
        left += 1
    right = w - 1
    while right > left and all(white(right, y) for y in range(0, h, 3)):
        right -= 1
    cropped = im.crop((left, top, right + 1, bottom + 1))
    canvas = Image.new("RGB", (cropped.width + pad * 2, cropped.height + pad * 2), "white")
    canvas.paste(cropped, (pad, pad))
    canvas.save(png, "PNG")


def render_one(path: Path) -> None:
    source = path.read_text(encoding="utf-8")
    kind = "plantuml" if path.suffix == ".puml" else "mermaid"
    if kind == "mermaid":
        source = MERMAID_INIT + "\n" + source
    print(f"render {path.name} ...", flush=True)
    svg = kroki(kind, source)
    (TMP / (path.stem + ".svg")).write_text(svg, encoding="utf-8")
    css_w, css_h = svg_css_size(svg)
    print(f"  svg {css_w:.0f} x {css_h:.0f}", flush=True)
    rasterize(svg, OUT / (path.stem + ".png"), css_w, css_h)
    im = Image.open(OUT / (path.stem + ".png"))
    print(f"  png {im.width} x {im.height}", flush=True)


def main() -> None:
    TMP.mkdir(parents=True, exist_ok=True)
    wanted = set(sys.argv[1:])
    files = sorted(SRC.glob("H3-*.puml")) + sorted(SRC.glob("H3-*.mmd"))
    if wanted:
        files = [path for path in files if path.stem in wanted or path.name in wanted]
    for path in files:
        render_one(path)


if __name__ == "__main__":
    main()
