#!/usr/bin/env python3
"""Βάζει ?v=<hash> στα CSS/JS (index.html + imports), ώστε ο browser να φορτώνει πάντα τα νέα αρχεία.
Το hash βγαίνει από το περιεχόμενο των αρχείων (όχι από το git), άρα αλλάζει μόνο όταν αλλάζει κάτι.
Τρέχει πριν από κάθε commit που αγγίζει assets/ ή index.html:  python3 tools/stamp_assets.py"""
import hashlib, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = sorted((ROOT / "assets/js").glob("**/*.js"))
CSS = sorted((ROOT / "assets/css").glob("*.css"))
# imports, δυναμικά imports και new URL('./x.js', import.meta.url) (π.χ. ο Web Worker του pyrunner)
IMPORT = re.compile(r"""((?:from\s+|import\(\s*|new URL\(\s*)['"]\.{1,2}/[^'"?]+\.js)(?:\?v=[0-9a-f]+)?(['"])""")
ASSET = re.compile(r"""((?:href|src)="assets/[^"?]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(")""")

def clean(text):
    return re.sub(r"\?v=[0-9a-f]{8}", "", text)

h = hashlib.sha1()
for f in CSS + JS:
    h.update(f.name.encode()); h.update(clean(f.read_text("utf-8")).encode())
v = h.hexdigest()[:8]

changed = []
for f in JS:
    s = f.read_text("utf-8")
    n = IMPORT.sub(lambda m: f"{m.group(1)}?v={v}{m.group(2)}", s)
    if n != s: f.write_text(n, "utf-8"); changed.append(f.name)
idx = ROOT / "index.html"
s = idx.read_text("utf-8")
n = ASSET.sub(lambda m: f"{m.group(1)}?v={v}{m.group(2)}", s)
if n != s: idx.write_text(n, "utf-8"); changed.append("index.html")
print(f"v={v} · άλλαξαν: {', '.join(changed) or 'τίποτα'}")
