#!/usr/bin/env python3
"""Παράγει/ενημερώνει το content/catalog.json από τον κατάλογο του CLAUDE.md §9.

Μόνο stdlib. Τρέχει με: python3 tools/build_catalog_from_claude_md.py

Merge (αν το catalog υπάρχει ήδη):
- προσθέτει νέα θέματα,
- ενημερώνει τίτλο, ετικέτα (importance) και σειρά (order) από το CLAUDE.md,
- ΚΡΑΤΑ status, summary, keywords, version, lastReviewed, updates (και ό,τι άλλο πεδίο υπάρχει).
- Θέματα που υπάρχουν στο catalog αλλά λείπουν από το CLAUDE.md ΔΕΝ σβήνονται (τα IDs είναι μόνιμα)·
  μπαίνουν στο τέλος της ενότητας και τυπώνεται προειδοποίηση.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CLAUDE_MD = ROOT / "CLAUDE.md"
CATALOG = ROOT / "content" / "catalog.json"

IMPORTANCE = {
    "Α": "essential", "A": "essential",   # ελληνικό / λατινικό
    "Χ": "useful", "X": "useful",
    "Π": "advanced",
}

SUBTITLES = {
    "00-reading-code": "Όσα χρειάζεσαι για να καταλαβαίνεις τον κώδικα που γράφει ο agent",
    "01-python": "Τα εργαλεία και οι πρακτικές της Python, και πώς δουλεύεις με τον agent",
    "02-llms": "Πώς δουλεύουν τα γλωσσικά μοντέλα και πώς τα χρησιμοποιείς σωστά",
    "03-rag": "Πώς απαντά ένα AI με βάση τα δικά σου έγγραφα",
    "04-system-design": "Πώς στήνεις μια εφαρμογή με AI που αντέχει φόρτο, κόστος και λάθη",
    "05-agents": "Πώς ένα AI χρησιμοποιεί εργαλεία, θυμάται και κάνει δουλειές μόνο του",
    "06-backend": "APIs, βάσεις δεδομένων και ό,τι τρέχει πίσω από την εφαρμογή",
    "07-evals": "Πώς μετράς αν η εφαρμογή με AI δουλεύει σωστά",
    "08-security": "Πώς προστατεύεις δεδομένα, χρήστες και εργαλεία από επιθέσεις και λάθη",
    "09-deployment": "Πώς βγάζεις την εφαρμογή στον αέρα και την κρατάς ζωντανή",
    "10-web-security": "Οι κλασικές επιθέσεις και άμυνες των web εφαρμογών, και τι ξεχνούν οι agents",
    "11-reliability-ops": "Πώς κρατάς την εφαρμογή ζωντανή: backups, παρακολούθηση, κλιμάκωση, περιστατικά",
    "12-frontend-product": "Όσα βλέπει και πληρώνει ο χρήστης: frontend, πληρωμές, email, νομικά",
}

# Σύνολα του CLAUDE.md §9.1: (Α, Χ, Π). Το script αποτυγχάνει αν δεν συμφωνούν.
EXPECTED = {
    "00-reading-code": (12, 1, 0),
    "01-python": (15, 37, 6),
    "02-llms": (8, 10, 8),
    "03-rag": (7, 8, 6),
    "04-system-design": (7, 17, 14),
    "05-agents": (12, 18, 13),
    "06-backend": (25, 53, 3),
    "07-evals": (6, 16, 11),
    "08-security": (11, 10, 3),
    "09-deployment": (4, 11, 12),
    "10-web-security": (15, 26, 3),
    "11-reliability-ops": (9, 27, 4),
    "12-frontend-product": (12, 31, 4),
}

SECTION_RE = re.compile(r"^###\s+(\d\d-[a-z0-9-]+)\s+—\s+(.+?)\s*$")
TOPIC_RE = re.compile(r"^-\s+(\S)\s*\|\s*([a-z0-9-]+)\s*\|\s*(.+?)\s*$")
SLUG_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def fail(msg):
    print("ΣΦΑΛΜΑ: " + msg)
    sys.exit(1)


def parse_claude_md():
    lines = CLAUDE_MD.read_text(encoding="utf-8").splitlines()
    start = None
    for i, line in enumerate(lines):
        if line.startswith("## 9."):
            start = i + 1
            break
    if start is None:
        fail("δεν βρέθηκε η ενότητα «## 9.» στο CLAUDE.md")

    sections = []
    cur = None
    for line in lines[start:]:
        if line.startswith("### 9.") or line.startswith("## "):
            break  # τέλος καταλόγου (π.χ. ### 9.1 Σύνολα)
        m = SECTION_RE.match(line)
        if m:
            cur = {"id": m.group(1), "title": m.group(2), "intro_title": None, "topics": []}
            sections.append(cur)
            continue
        if cur is None:
            continue
        if line.startswith("Εισαγωγικό:"):
            a, b = line.find("«"), line.rfind("»")
            if a < 0 or b <= a:
                fail("χαλασμένη γραμμή εισαγωγικού: " + line)
            cur["intro_title"] = line[a + 1:b].strip()
            continue
        m = TOPIC_RE.match(line)
        if m:
            label, slug, title = m.groups()
            if label not in IMPORTANCE:
                fail("άγνωστη ετικέτα «%s» στη γραμμή: %s" % (label, line))
            if not SLUG_RE.match(slug):
                fail("μη έγκυρο slug: " + slug)
            cur["topics"].append({"slug": slug, "title": title, "importance": IMPORTANCE[label]})
        elif line.startswith("- "):
            fail("γραμμή θέματος που δεν διαβάζεται: " + line)

    # έλεγχοι
    if len(sections) != len(EXPECTED):
        fail("βρέθηκαν %d ενότητες, αναμένονταν %d" % (len(sections), len(EXPECTED)))
    for s in sections:
        if s["id"] not in EXPECTED:
            fail("άγνωστη ενότητα " + s["id"])
        if not s["intro_title"]:
            fail("η ενότητα %s δεν έχει εισαγωγικό" % s["id"])
        slugs = [t["slug"] for t in s["topics"]]
        if len(slugs) != len(set(slugs)):
            fail("διπλό slug στην ενότητα " + s["id"])
        counts = tuple(sum(1 for t in s["topics"] if t["importance"] == k)
                       for k in ("essential", "useful", "advanced"))
        if counts != EXPECTED[s["id"]]:
            fail("%s: Α/Χ/Π = %s, το §9.1 λέει %s" % (s["id"], counts, EXPECTED[s["id"]]))
    return sections


def new_topic(sid, t, order):
    return {
        "id": "%s/%s" % (sid, t["slug"]),
        "title": t["title"],
        "importance": t["importance"],
        "order": order,
        "status": "empty",
        "summary": "",
        "keywords": [],
        "version": 1,
        "lastReviewed": None,
        "updates": [],
    }


def build(parsed, old):
    old_sections = {s.get("id"): s for s in (old or {}).get("sections", [])}
    out_sections = []
    for idx, s in enumerate(parsed):
        sid = s["id"]
        prev = old_sections.pop(sid, None) or {}
        section = dict(prev)
        section["id"] = sid
        section["order"] = int(sid[:2])
        section["title"] = s["title"]
        section["subtitle"] = prev.get("subtitle") or SUBTITLES[sid]

        intro = dict(prev.get("intro") or {})
        intro_defaults = {"status": "empty", "version": 1, "lastReviewed": None, "updates": []}
        intro["id"] = sid + "/_intro"
        intro["title"] = s["intro_title"]
        for k, v in intro_defaults.items():
            intro.setdefault(k, v)
        section["intro"] = {k: intro[k] for k in ["id", "title", "status", "version", "lastReviewed", "updates"]}
        section["intro"].update({k: v for k, v in intro.items() if k not in section["intro"]})

        old_topics = {t.get("id"): t for t in prev.get("topics", [])}
        topics = []
        for n, t in enumerate(s["topics"], start=1):
            tid = "%s/%s" % (sid, t["slug"])
            base = new_topic(sid, t, n)
            if tid in old_topics:
                kept = old_topics.pop(tid)
                merged = dict(base)
                for k, v in kept.items():
                    if k not in ("id", "title", "importance", "order"):
                        merged[k] = v
                topics.append(merged)
            else:
                topics.append(base)
        # θέματα που δεν υπάρχουν πια στο CLAUDE.md: δεν σβήνονται
        for tid, kept in old_topics.items():
            print("ΠΡΟΕΙΔΟΠΟΙΗΣΗ: το %s υπάρχει στο catalog αλλά όχι στο CLAUDE.md· κρατήθηκε στο τέλος" % tid)
            kept = dict(kept)
            kept["order"] = len(topics) + 1
            topics.append(kept)
        section["topics"] = topics
        ordered = {k: section[k] for k in ["id", "order", "title", "subtitle", "intro", "topics"]}
        ordered.update({k: v for k, v in section.items() if k not in ordered})
        out_sections.append(ordered)

    for sid, sec in old_sections.items():
        print("ΠΡΟΕΙΔΟΠΟΙΗΣΗ: η ενότητα %s υπάρχει στο catalog αλλά όχι στο CLAUDE.md· κρατήθηκε" % sid)
        out_sections.append(sec)

    result = dict(old or {})
    result["version"] = (old or {}).get("version", 1)
    result["sections"] = out_sections
    return {"version": result["version"], "sections": out_sections,
            **{k: v for k, v in result.items() if k not in ("version", "sections")}}


def main():
    parsed = parse_claude_md()
    old = None
    if CATALOG.exists():
        try:
            old = json.loads(CATALOG.read_text(encoding="utf-8"))
        except ValueError as e:
            fail("το υπάρχον catalog.json δεν είναι έγκυρο JSON (%s)· δεν το αγγίζω" % e)
    catalog = build(parsed, old)
    CATALOG.parent.mkdir(parents=True, exist_ok=True)
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    total_topics = sum(len(s["topics"]) for s in catalog["sections"])
    by_imp = {}
    for s in catalog["sections"]:
        for t in s["topics"]:
            by_imp[t["importance"]] = by_imp.get(t["importance"], 0) + 1
    print("Γράφτηκε %s" % CATALOG.relative_to(ROOT))
    print("Ενότητες: %d · Θέματα: %d · Α/Χ/Π: %d/%d/%d · Μαθήματα (με εισαγωγικά): %d" % (
        len(catalog["sections"]), total_topics,
        by_imp.get("essential", 0), by_imp.get("useful", 0), by_imp.get("advanced", 0),
        total_topics + len(catalog["sections"])))


if __name__ == "__main__":
    main()
