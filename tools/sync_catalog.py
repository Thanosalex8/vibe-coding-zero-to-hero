#!/usr/bin/env python3
"""Ενημερώνει το content/catalog.json από τα αρχεία μαθημάτων (CLAUDE.md §6.7).

Για κάθε μάθημα που υπάρχει ως αρχείο: status (1-2 επίπεδα → partial + levelsReady, 3 → ready),
summary, version, lastReviewed, updates (μόνο έκδοση + σημασία). Τα keywords δεν αγγίζονται
(ζουν μόνο στο catalog). Τρέχει μετά από κάθε μάθημα/επίπεδο και μετά από κάθε merge.

  python3 tools/sync_catalog.py          # εφαρμογή
  python3 tools/sync_catalog.py --check  # μόνο αναφορά, δεν γράφει (exit 1 αν υπάρχουν διαφορές)
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "content" / "catalog.json"


def desired(entry, lesson, is_intro):
    n = len(lesson.get("levels", []))
    out = {"version": lesson.get("version", 1), "lastReviewed": lesson.get("lastReviewed"),
           "updates": [{"version": u["version"], "importance": u["importance"]}
                       for u in lesson.get("updates", [])]}
    if n >= 3:
        out["status"] = "ready"
    elif n >= 1:
        out["status"] = "partial"
        out["levelsReady"] = n
    else:
        out["status"] = "empty"
    if not is_intro:
        out["summary"] = lesson.get("summary", "")
    return out


def main(argv):
    check = "--check" in argv
    cat = json.loads(CATALOG.read_text(encoding="utf-8"))
    changed = []
    for s in cat["sections"]:
        entries = [(s["intro"], True)] + [(t, False) for t in s["topics"]]
        for entry, is_intro in entries:
            path = ROOT / "content" / (entry["id"] + ".json")
            if not path.exists():
                continue
            lesson = json.loads(path.read_text(encoding="utf-8"))
            want = desired(entry, lesson, is_intro)
            if want["status"] != "partial":
                entry.pop("levelsReady", None) if entry.get("levelsReady") is not None else None
            diff = {k: v for k, v in want.items() if entry.get(k) != v}
            if diff:
                changed.append((entry["id"], sorted(diff)))
                entry.update(want)
    for lid, keys in changed:
        print("%s: %s" % (lid, ", ".join(keys)))
    print("Αλλαγές: %d" % len(changed))
    if changed and not check:
        CATALOG.write_text(json.dumps(cat, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Το catalog.json ενημερώθηκε.")
    return 1 if (changed and check) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
