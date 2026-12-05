#!/usr/bin/env python3
"""Φτιάχνει σελίδα HTML προόδου από το content/catalog.json: ενότητες/θέματα, σημασία, και τελίτσα
ανά επίπεδο (1 Από το μηδέν, 2 Κανονικό, 3 Αναλυτικό).
Χρήση: python3 tools/progress_report.py [αρχείο-εξόδου.html]"""
import json, sys, html
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LABEL = {"essential": ("Απαραίτητο", "a"), "useful": ("Χρήσιμο", "x"), "advanced": ("Προχωρημένο", "p")}


def done_levels(e):
    st = e.get("status")
    return 3 if st == "ready" else (int(e.get("levelsReady", 0)) if st == "partial" else 0)


def dots(n):
    return "".join('<td class="d%s">%s</td>' % (" on" if n >= k else "", "●" if n >= k else "○") for k in (1, 2, 3))


def main(out):
    cat = json.loads((ROOT / "content" / "catalog.json").read_text(encoding="utf-8"))
    tot = [0, 0, 0]; total = 0
    blocks = []
    for s in sorted(cat["sections"], key=lambda x: x["order"]):
        rows = [(s["intro"], "Εισαγωγικό: " + s["intro"]["title"], "essential")] + \
               [(t, t["title"], t["importance"]) for t in s["topics"]]
        cnt = [0, 0, 0]; body = []
        for e, title, imp in rows:
            n = done_levels(e)
            for k in range(3):
                if n > k: cnt[k] += 1; tot[k] += 1
            total += 1
            lab, cls = LABEL[imp]
            body.append('<tr><td class="t">%s</td><td><span class="b %s">%s</span></td>%s</tr>'
                        % (html.escape(title), cls, lab, dots(n)))
        N = len(rows)
        blocks.append(
            '<details%s><summary><span class="sn">Ενότητα %d</span> %s<span class="cnt">%s</span></summary>'
            '<table><thead><tr><th>Μάθημα</th><th>Σημασία</th><th>Από το μηδέν</th><th>Κανονικό</th><th>Αναλυτικό</th></tr></thead>'
            '<tbody>%s</tbody></table></details>'
            % (" open" if any(cnt) else "", s["order"] + 1 if False else s["order"] + 1,
               html.escape(s["title"]),
               " · ".join("%d/%d" % (c, N) for c in cnt), "".join(body)))
    summ = "".join('<div class="k"><b>%d/%d</b><span>%s</span></div>' % (tot[i], total, n)
                   for i, n in enumerate(("Από το μηδέν", "Κανονικό", "Αναλυτικό")))
    page = PAGE.replace("{{SUMMARY}}", summ).replace("{{BLOCKS}}", "\n".join(blocks))
    Path(out).write_text(page, encoding="utf-8")
    print("OK", out, tot, total)


PAGE = """<!DOCTYPE html>
<html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Πρόοδος μαθημάτων: Vibe Coding From Zero to Hero</title>
<style>
:root{--bg:#fff;--fg:#1c1b19;--mu:#6b675f;--ln:#e6e2d8;--ac:#2f6f4e;--card:#f7f5ef}
@media(prefers-color-scheme:dark){:root{--bg:#161614;--fg:#eeece6;--mu:#a09b90;--ln:#33312c;--ac:#6fcf97;--card:#1f1e1b}}
*{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,sans-serif;background:var(--bg);color:var(--fg);padding:16px;max-width:760px;margin:auto}
h1{font-size:1.25rem;margin:0 0 4px}p.s{color:var(--mu);margin:0 0 14px;font-size:.9rem}
.sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.k{background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:10px;text-align:center}
.k b{display:block;font-size:1.15rem;color:var(--ac)}.k span{font-size:.78rem;color:var(--mu)}
details{border:1px solid var(--ln);border-radius:10px;margin-bottom:8px;background:var(--card)}
summary{padding:12px;cursor:pointer;min-height:44px;font-weight:600;list-style:none}
summary::-webkit-details-marker{display:none}.sn{color:var(--mu);font-weight:500;font-size:.8rem;margin-right:6px}
.cnt{float:right;color:var(--mu);font-weight:500;font-size:.78rem}
table{width:100%;border-collapse:collapse;font-size:.86rem}th{font-size:.7rem;color:var(--mu);text-align:center;padding:6px 3px;border-top:1px solid var(--ln)}th:first-child{text-align:left;padding-left:12px}
td{padding:7px 3px;border-top:1px solid var(--ln);text-align:center}td.t{text-align:left;padding-left:12px;width:42%}
.d{color:var(--mu);opacity:.5}.d.on{color:var(--ac);opacity:1}
.b{display:inline-block;font-size:.68rem;padding:2px 6px;border-radius:99px;white-space:nowrap;border:1px solid var(--ln)}
.b.a{color:#b54708}.b.x{color:#175cd3}.b.p{color:#6941c6}
@media(prefers-color-scheme:dark){.b.a{color:#f6a76b}.b.x{color:#7db0ff}.b.p{color:#b8a0f5}}
</style></head><body>
<h1>Πρόοδος μαθημάτων</h1>
<p class="s">● γραμμένο και ανεβασμένο · ○ δεν έχει γραφτεί ακόμα. Πάτα μια ενότητα για να ανοίξει.</p>
<div class="sum">{{SUMMARY}}</div>
{{BLOCKS}}
</body></html>
"""

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "progress.html")
