#!/usr/bin/env python3
"""Ποιο είναι το επόμενο πακέτο μαθημάτων για γράψιμο (Φάση 3, PLAN.md).

Μόνο stdlib. Η πηγή αλήθειας είναι το content/catalog.json: δεν υπάρχουν λίστες που μπορούν να ξεπεραστούν.

  python3 tools/next_batch.py --status
      πίνακας: για κάθε επίπεδο × σημασία, πόσα μαθήματα είναι γραμμένα από τα συνολικά

  python3 tools/next_batch.py --level 1 --importance essential [--size 8] [--sections 10,12,06]
      το επόμενο πακέτο (ένα section τη φορά, εισαγωγικό πρώτα) που δεν έχει ακόμα γραφτεί στο επίπεδο αυτό

«Γραμμένο στο επίπεδο N» = status ready (τα 3 επίπεδα) ή status partial με levelsReady >= N.
Το εισαγωγικό μετράει ως Απαραίτητο. Προτεραιότητα ενοτήτων (αλλάζει με --sections): PRIORITY παρακάτω.
"""
import argparse
import json
import sys
from pathlib import Path

CATALOG = Path(__file__).resolve().parent.parent / "content" / "catalog.json"
IMPORTANCE = ["essential", "useful", "advanced"]
LABEL = {"essential": "Απαραίτητα", "useful": "Χρήσιμα", "advanced": "Για προχωρημένους"}
PRIORITY = ["10", "12", "06", "01", "08", "05", "03", "04", "07", "09", "11", "00", "02"]


def levels_written(entry):
    st = entry.get("status")
    if st == "ready":
        return 3
    if st == "partial":
        return int(entry.get("levelsReady", 0))
    return 0


def lessons(cat):
    out = []
    for s in cat["sections"]:
        e = s["intro"]
        out.append({"section": s["id"], "id": e["id"], "title": e["title"], "importance": "essential",
                    "written": levels_written(e)})
        for t in s["topics"]:
            out.append({"section": s["id"], "id": t["id"], "title": t["title"], "importance": t["importance"],
                        "written": levels_written(t)})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--status", action="store_true")
    ap.add_argument("--level", type=int, choices=[1, 2, 3])
    ap.add_argument("--importance", choices=IMPORTANCE)
    ap.add_argument("--size", type=int, default=8)
    ap.add_argument("--sections", help="προτεραιότητα ενοτήτων, π.χ. 10,12,06 (οι υπόλοιπες ακολουθούν)")
    a = ap.parse_args()
    items = lessons(json.loads(CATALOG.read_text(encoding="utf-8")))

    if a.status or not (a.level and a.importance):
        print("Γραμμένα μαθήματα ανά επίπεδο και σημασία (γραμμένα / σύνολο):")
        print("%-20s %12s %12s %12s" % ("", "Επίπεδο 1", "Επίπεδο 2", "Επίπεδο 3"))
        for imp in IMPORTANCE:
            tot = [x for x in items if x["importance"] == imp]
            cells = ["%d/%d" % (sum(1 for x in tot if x["written"] >= n), len(tot)) for n in (1, 2, 3)]
            print("%-20s %12s %12s %12s" % (LABEL[imp], *cells))
        return

    order = [p.zfill(2) for p in (a.sections.split(",") if a.sections else PRIORITY)]
    rank = {p: i for i, p in enumerate(order)}
    todo = [x for x in items if x["importance"] == a.importance and x["written"] < a.level]
    if not todo:
        print("Τέλος: όλα τα %s είναι γραμμένα μέχρι το επίπεδο %d." % (LABEL[a.importance], a.level))
        return
    if a.level > 1:
        # το επίπεδο N γράφεται μόνο πάνω σε μάθημα που έχει ήδη το N-1
        blocked = [x for x in todo if x["written"] < a.level - 1]
        todo = [x for x in todo if x["written"] >= a.level - 1]
        if blocked:
            print("Προσοχή: %d μαθήματα δεν έχουν ακόμα το επίπεδο %d και παραλείπονται (π.χ. %s)." %
                  (len(blocked), a.level - 1, blocked[0]["id"]))
        if not todo:
            print("Δεν υπάρχει τίποτα έτοιμο για επίπεδο %d σε αυτή τη σημασία." % a.level)
            return
    first = min(todo, key=lambda x: rank.get(x["section"][:2], 99))["section"]
    batch = [x for x in todo if x["section"] == first][:a.size]
    left = len([x for x in todo if x["section"] == first]) - len(batch)
    print("Πακέτο: επίπεδο %d · %s · ενότητα %s (%d μαθήματα, %d ακόμα μετά από αυτό στην ενότητα)" %
          (a.level, LABEL[a.importance], first, len(batch), left))
    for x in batch:
        print("  %s  [%s]  %s" % (x["id"], "έχει επίπ. %d" % x["written"] if x["written"] else "κενό", x["title"]))
    print("Σύνολο που μένει σε αυτή τη φάση: %d μαθήματα" % len(todo))


if __name__ == "__main__":
    main()
