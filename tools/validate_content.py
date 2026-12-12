#!/usr/bin/env python3
"""Validator περιεχομένου (CLAUDE.md §6.3, §6.4, §6.5, §7, §10). Μόνο stdlib, Python ≥ 3.9.

Χρήση:
  python3 tools/validate_content.py                 # όλο το repo: catalog, updates.json, όλα τα μαθήματα
  python3 tools/validate_content.py path/to/x.json  # ένα ή περισσότερα μεμονωμένα μαθήματα (π.χ. fixtures)

Exit code 1 αν βρεθεί έστω ένα σφάλμα. Οι προειδοποιήσεις δεν αλλάζουν το exit code.
"""
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
CATALOG = CONTENT / "catalog.json"
UPDATES = CONTENT / "updates.json"

STALE_DAYS = 183  # ~6 μήνες (§10)

SECTION_ID_RE = re.compile(r"^\d\d-[a-z0-9]+(-[a-z0-9]+)*$")
SLUG_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
URL_RE = re.compile(r"^https?://\S+$")
HTML_TAG_RE = re.compile(r"</?[A-Za-z][A-Za-z0-9-]*(\s[^<>]*)?/?>")
BACKTICK_RE = re.compile(r"`[^`]*`")

IMPORTANCE = ("essential", "useful", "advanced")
STATUS = ("empty", "partial", "ready")
UPDATE_IMPORTANCE = ("minor", "major")
EXERCISE_TYPES = ("architecture", "prompt", "find-bug", "ask-agent", "predict")
FOUR_POINTS = ("whatIs", "whenNeeded", "tellCode", "check")

# type -> (υποχρεωτικά, προαιρετικά). Το sinceVersion επιτρέπεται παντού.
BLOCKS = {
    "p": (("text",), ()),
    "list": (("items",), ("ordered",)),
    "term": (("term", "text"), ()),
    "tip": (("text",), ()),
    "flow": (("steps",), ("caption",)),
    "chat": (("lines",), ()),
    "prompt": (("text",), ("label",)),
    "redflag": (("text",), ()),
    "tradeoff": (("pros", "cons"), ("title",)),
    "table": (("headers", "rows"), ()),
    "code": (("lang", "code"), ("runnable", "lineNotes", "caption")),
    "diff": (("code",), ()),
}

LEVEL_KEYS = {
    1: {"level", "analogy", "whatIs", "whenNeeded", "tellCode", "check", "examples", "exercises", "quiz", "sectionMap"},
    2: {"level", "whatIs", "whenNeeded", "tellCode", "check", "examples", "exercises", "quiz"},
    3: {"level", "whatIs", "whenNeeded", "tellCode", "check", "pitfalls", "agentMistakes", "bestPractices",
        "examples", "exercises", "quiz", "mission"},
}
LESSON_KEYS = {"id", "kind", "title", "importance", "summary", "keywords", "version", "lastReviewed",
               "updates", "levels"}


class Report:
    def __init__(self):
        self.errors = []
        self.warnings = []

    def err(self, ctx, msg):
        self.errors.append("%s: %s" % (ctx, msg))

    def warn(self, ctx, msg):
        self.warnings.append("%s: %s" % (ctx, msg))


R = Report()


# ---------- βοηθητικά ----------

def load_json(path, ctx):
    def no_dupes(pairs):
        d = {}
        for k, v in pairs:
            if k in d:
                R.err(ctx, "διπλό κλειδί «%s» στο JSON" % k)
            d[k] = v
        return d
    try:
        return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=no_dupes)
    except ValueError as e:
        R.err(ctx, "μη έγκυρο JSON (%s)" % e)
    except OSError as e:
        R.err(ctx, "δεν διαβάζεται (%s)" % e)
    return None


def is_str(v):
    return isinstance(v, str) and v.strip() != ""


def is_int(v):
    return isinstance(v, int) and not isinstance(v, bool)


def parse_date(v):
    if not isinstance(v, str) or not DATE_RE.match(v):
        return None
    try:
        return date.fromisoformat(v)
    except ValueError:
        return None


def need_str(obj, key, ctx):
    if not is_str(obj.get(key)):
        R.err(ctx, "λείπει ή είναι κενό το πεδίο «%s»" % key)
        return False
    return True


def scan_html(value, ctx, parent=None):
    """Σφάλμα για HTML tags σε οποιοδήποτε κείμενο. Εξαιρούνται: το πεδίο code των blocks
    code/diff, τα url, και ό,τι βρίσκεται μέσα σε `backticks` (εκεί ο renderer το δείχνει ως κώδικα)."""
    if isinstance(value, str):
        stripped = BACKTICK_RE.sub("", value)
        m = HTML_TAG_RE.search(stripped)
        if m:
            R.err(ctx, "HTML tag «%s» μέσα σε κείμενο (επιτρέπονται μόνο **έντονα** και `κώδικας`)" % m.group(0))
    elif isinstance(value, list):
        for i, v in enumerate(value):
            scan_html(v, "%s[%d]" % (ctx, i), parent)
    elif isinstance(value, dict):
        is_code_block = value.get("type") in ("code", "diff")
        for k, v in value.items():
            if k in ("url", "lang", "id", "lessonId", "date", "lastReviewed"):
                continue
            if k == "code" and (is_code_block or isinstance(v, str)):
                continue
            scan_html(v, "%s.%s" % (ctx, k), value)


# ---------- blocks ----------

def check_block(b, ctx, lesson_version):
    if not isinstance(b, dict):
        R.err(ctx, "το block πρέπει να είναι αντικείμενο")
        return
    t = b.get("type")
    if t not in BLOCKS:
        R.err(ctx, "άγνωστος τύπος block «%s» (επιτρέπονται: %s)" % (t, ", ".join(BLOCKS)))
        return
    required, optional = BLOCKS[t]
    for k in required:
        if k not in b:
            R.err(ctx, "το block «%s» δεν έχει το υποχρεωτικό πεδίο «%s»" % (t, k))
    extra = set(b) - set(required) - set(optional) - {"type", "sinceVersion"}
    if extra:
        R.warn(ctx, "άγνωστα πεδία στο block «%s»: %s" % (t, ", ".join(sorted(extra))))

    if "sinceVersion" in b:
        sv = b["sinceVersion"]
        if not is_int(sv) or sv < 2 or (is_int(lesson_version) and sv > lesson_version):
            R.err(ctx, "sinceVersion=%r πρέπει να είναι ακέραιος από 2 ως την έκδοση του μαθήματος (%s)"
                  % (sv, lesson_version))

    for k in ("text", "term", "label", "title", "caption", "lang"):
        if k in b and not is_str(b[k]):
            R.err(ctx, "το πεδίο «%s» του block «%s» είναι κενό ή όχι κείμενο" % (k, t))
    if t == "list":
        items = b.get("items")
        if not isinstance(items, list) or not items or not all(is_str(x) for x in items):
            R.err(ctx, "το list χρειάζεται μη κενό items[] με κείμενα")
        if "ordered" in b and not isinstance(b["ordered"], bool):
            R.err(ctx, "το ordered πρέπει να είναι true/false")
    elif t == "flow":
        st = b.get("steps")
        if not isinstance(st, list) or len(st) < 2 or not all(isinstance(x, dict) and is_str(x.get("label")) and is_str(x.get("icon")) for x in st):
            R.err(ctx, "το flow χρειάζεται steps[] (≥2) με icon και label")
    elif t == "chat":
        ln = b.get("lines")
        if not isinstance(ln, list) or not ln or not all(isinstance(x, dict) and is_str(x.get("say")) and is_str(x.get("who")) for x in ln):
            R.err(ctx, "το chat χρειάζεται lines[] με who (emoji) και say")
    elif t == "tradeoff":
        for k in ("pros", "cons"):
            v = b.get(k)
            if not isinstance(v, list) or not v or not all(is_str(x) for x in v):
                R.err(ctx, "το tradeoff χρειάζεται μη κενό %s[] με κείμενα" % k)
    elif t == "table":
        h, rows = b.get("headers"), b.get("rows")
        if not isinstance(h, list) or not h or not all(isinstance(x, str) for x in h):
            R.err(ctx, "το table χρειάζεται headers[] με κείμενα")
        elif not isinstance(rows, list) or not rows:
            R.err(ctx, "το table χρειάζεται μη κενό rows[][]")
        else:
            for i, row in enumerate(rows):
                if not isinstance(row, list) or len(row) != len(h) or not all(isinstance(x, str) for x in row):
                    R.err(ctx, "η γραμμή %d του table πρέπει να έχει %d κείμενα (όσα τα headers)" % (i + 1, len(h)))
    elif t in ("code", "diff"):
        code = b.get("code")
        if not is_str(code):
            R.err(ctx, "το πεδίο code του block «%s» είναι κενό" % t)
            code = ""
        if t == "code":
            if "runnable" in b:
                if not isinstance(b["runnable"], bool):
                    R.err(ctx, "το runnable πρέπει να είναι true/false")
                elif b["runnable"] and b.get("lang") != "python":
                    R.err(ctx, "runnable: true επιτρέπεται μόνο με lang: \"python\"")
            if "lineNotes" in b:
                notes = b["lineNotes"]
                n_lines = len(code.splitlines()) if code else 0
                if not isinstance(notes, list):
                    R.err(ctx, "το lineNotes πρέπει να είναι λίστα")
                else:
                    for i, n in enumerate(notes):
                        if (not isinstance(n, dict) or not is_int(n.get("line")) or not is_str(n.get("note"))):
                            R.err(ctx, "lineNotes[%d]: χρειάζεται {line: ακέραιος, note: κείμενο}" % i)
                        elif not 1 <= n["line"] <= n_lines:
                            R.err(ctx, "lineNotes[%d]: η γραμμή %d δεν υπάρχει (ο κώδικας έχει %d γραμμές)"
                                  % (i, n["line"], n_lines))


def check_blocks(blocks, ctx, lesson_version, required=True):
    if not isinstance(blocks, list):
        R.err(ctx, "πρέπει να είναι λίστα από blocks")
        return
    if required and not blocks:
        R.err(ctx, "είναι κενό (χρειάζεται τουλάχιστον ένα block)")
    for i, b in enumerate(blocks):
        check_block(b, "%s[%d]" % (ctx, i), lesson_version)


# ---------- ερωτήσεις, ασκήσεις ----------

def check_question(q, ctx, ids):
    if not isinstance(q, dict):
        R.err(ctx, "η ερώτηση πρέπει να είναι αντικείμενο")
        return
    need_str(q, "q", ctx)
    opts = q.get("options")
    if not isinstance(opts, list) or not 3 <= len(opts) <= 4 or not all(is_str(o) for o in opts):
        R.err(ctx, "χρειάζονται 3–4 επιλογές (options) με κείμενο")
        n = len(opts) if isinstance(opts, list) else 0
    else:
        n = len(opts)
        if len(set(opts)) != n:
            R.err(ctx, "υπάρχουν ίδιες επιλογές")
    c = q.get("correct")
    if not is_int(c) or not 0 <= c < max(n, 1):
        R.err(ctx, "το correct=%r είναι εκτός ορίων (πρέπει 0..%d)" % (c, max(n - 1, 0)))
    need_str(q, "explanation", ctx)
    if "id" in q:
        add_id(q["id"], ctx, ids)


def check_quiz(quiz, ctx, ids, count=None, optional=False):
    if quiz is None and optional:
        return
    if not isinstance(quiz, list):
        R.err(ctx, "το quiz πρέπει να είναι λίστα")
        return
    if count is not None and len(quiz) != count:
        R.err(ctx, "χρειάζεται %d ερωτήσεις quiz, βρέθηκαν %d" % (count, len(quiz)))
    for i, q in enumerate(quiz):
        check_question(q, "%s[%d]" % (ctx, i), ids)


def add_id(v, ctx, ids):
    if not is_str(v):
        R.err(ctx, "το id είναι κενό ή όχι κείμενο")
        return
    if v in ids:
        R.err(ctx, "διπλό id «%s» (υπάρχει ήδη στο %s)" % (v, ids[v]))
    else:
        ids[v] = ctx


def check_exercise(e, ctx, ids, lesson_version):
    if not isinstance(e, dict):
        R.err(ctx, "η άσκηση πρέπει να είναι αντικείμενο")
        return
    if "id" not in e:
        R.err(ctx, "η άσκηση δεν έχει id")
    else:
        add_id(e["id"], ctx, ids)
    if e.get("type") not in EXERCISE_TYPES:
        R.err(ctx, "άγνωστος τύπος άσκησης «%s» (επιτρέπονται: %s)" % (e.get("type"), ", ".join(EXERCISE_TYPES)))
    if e.get("difficulty") not in (1, 2, 3):
        R.err(ctx, "το difficulty πρέπει να είναι 1, 2 ή 3")
    need_str(e, "question", ctx)
    need_str(e, "hint", ctx)
    if "solution" not in e:
        R.err(ctx, "η άσκηση δεν έχει solution")
    else:
        check_blocks(e["solution"], ctx + ".solution", lesson_version)
    if "code" in e:
        if not isinstance(e["code"], dict) or e["code"].get("type") != "code":
            R.err(ctx, "το code της άσκησης πρέπει να είναι block με type \"code\"")
        else:
            check_block(e["code"], ctx + ".code", lesson_version)


def check_count(lst, ctx, name, lo, hi=None):
    n = len(lst) if isinstance(lst, list) else 0
    if not isinstance(lst, list):
        R.err(ctx, "λείπει η λίστα «%s»" % name)
        return
    if n < lo or (hi is not None and n > hi):
        if hi is None:
            want = "τουλάχιστον %d" % lo
        elif lo == hi:
            want = "%d" % lo
        else:
            want = "%d–%d" % (lo, hi)
        R.err(ctx, "χρειάζονται %s %s, βρέθηκαν %d" % (want, name, n))


# ---------- μάθημα ----------

def check_level(lv, n, ctx, ids, lv_version, kind, catalog_section):
    if not isinstance(lv, dict):
        R.err(ctx, "το επίπεδο πρέπει να είναι αντικείμενο")
        return
    if lv.get("level") != n:
        R.err(ctx, "το επίπεδο στη θέση %d πρέπει να έχει \"level\": %d" % (n, n))
    extra = set(lv) - LEVEL_KEYS[n]
    if extra:
        R.warn(ctx, "άγνωστα πεδία: %s" % ", ".join(sorted(extra)))

    for k in FOUR_POINTS:
        if k not in lv:
            R.err(ctx, "λείπει το σημείο «%s» (§6.2)" % k)
        else:
            check_blocks(lv[k], "%s.%s" % (ctx, k), lv_version)
    if isinstance(lv.get("tellCode"), list) and lv["tellCode"] and \
            not any(isinstance(b, dict) and b.get("type") == "prompt" for b in lv["tellCode"]):
        R.warn(ctx, "το tellCode δεν έχει block «prompt»")
    if isinstance(lv.get("check"), list) and lv["check"] and \
            not any(isinstance(b, dict) and b.get("type") == "redflag" for b in lv["check"]):
        R.warn(ctx, "το check δεν έχει block «redflag»")

    # παραδείγματα
    examples = lv.get("examples")
    if n == 1:
        check_count(examples, ctx, "παράδειγμα (examples)", 1, 1)
    elif n == 2:
        check_count(examples, ctx, "παραδείγματα (examples)", 2, 3)
    elif examples is not None and not isinstance(examples, list):
        R.err(ctx, "το examples πρέπει να είναι λίστα")
    for i, ex in enumerate(examples if isinstance(examples, list) else []):
        ectx = "%s.examples[%d]" % (ctx, i)
        if not isinstance(ex, dict):
            R.err(ectx, "το παράδειγμα πρέπει να είναι αντικείμενο {title, blocks}")
            continue
        need_str(ex, "title", ectx)
        check_blocks(ex.get("blocks"), ectx + ".blocks", lv_version)

    # ασκήσεις
    exercises = lv.get("exercises")
    if n == 1:
        check_count(exercises, ctx, "άσκηση (exercises)", 1)
    elif n == 2:
        check_count(exercises, ctx, "ασκήσεις (exercises)", 2, 3)
    else:
        check_count(exercises, ctx, "ασκήσεις (exercises)", 2)
    for i, e in enumerate(exercises if isinstance(exercises, list) else []):
        check_exercise(e, "%s.exercises[%d]" % (ctx, i), ids, lv_version)

    # quiz
    if n == 1:
        check_quiz(lv.get("quiz"), ctx + ".quiz", ids, count=2)
    elif n == 2:
        check_quiz(lv.get("quiz"), ctx + ".quiz", ids, count=3)
    else:
        check_quiz(lv.get("quiz"), ctx + ".quiz", ids, optional=True)

    if n == 1:
        if "analogy" not in lv:
            R.err(ctx, "το επίπεδο 1 χρειάζεται analogy")
        else:
            check_blocks(lv["analogy"], ctx + ".analogy", lv_version)
        if "sectionMap" in lv:
            # καταργήθηκε 2026-12-03 (ο χάρτης της ενότητας είναι η σελίδα της ενότητας)· τα παλιά αρχεία το κρατούν, δεν ζητείται πια
            if kind == "intro":
                check_section_map(lv.get("sectionMap"), ctx + ".sectionMap", catalog_section)
            else:
                R.err(ctx, "sectionMap υπάρχει μόνο στα εισαγωγικά (kind: intro)")

    if n == 3:
        for k in ("pitfalls", "agentMistakes", "bestPractices"):
            if k not in lv:
                R.err(ctx, "το επίπεδο 3 χρειάζεται «%s»" % k)
            else:
                check_blocks(lv[k], "%s.%s" % (ctx, k), lv_version)
        m = lv.get("mission")
        mctx = ctx + ".mission"
        if not isinstance(m, dict):
            R.err(ctx, "το επίπεδο 3 χρειάζεται mission {title, scenario, tasks, solution}")
        else:
            need_str(m, "title", mctx)
            check_blocks(m.get("scenario"), mctx + ".scenario", lv_version)
            tasks = m.get("tasks")
            if not isinstance(tasks, list) or not tasks or not all(is_str(t) for t in tasks):
                R.err(mctx, "χρειάζεται μη κενό tasks[] με κείμενα")
            check_blocks(m.get("solution"), mctx + ".solution", lv_version)
            if "id" in m:
                add_id(m["id"], mctx, ids)


def check_section_map(smap, ctx, catalog_section):
    if not isinstance(smap, list):
        R.err(ctx, "το sectionMap πρέπει να είναι λίστα")
        return
    known = None
    if catalog_section is not None:
        known = {t.get("id") for t in catalog_section.get("topics", [])}
    seen = set()
    for i, e in enumerate(smap):
        ectx = "%s[%d]" % (ctx, i)
        if not isinstance(e, dict):
            R.err(ectx, "πρέπει να είναι {id, role}")
            continue
        need_str(e, "role", ectx)
        tid = e.get("id")
        if not is_str(tid):
            R.err(ectx, "λείπει το id")
            continue
        if tid in seen:
            R.err(ectx, "το θέμα «%s» εμφανίζεται δύο φορές στον χάρτη" % tid)
        seen.add(tid)
        if known is not None and tid not in known:
            R.err(ectx, "το sectionMap αναφέρεται σε θέμα που δεν υπάρχει στην ενότητα: «%s»" % tid)


def check_update(u, ctx, lesson_version, ids):
    if not isinstance(u, dict):
        R.err(ctx, "η ενημέρωση πρέπει να είναι αντικείμενο")
        return
    v = u.get("version")
    if not is_int(v) or v < 2:
        R.err(ctx, "το version της ενημέρωσης πρέπει να είναι ακέραιος ≥ 2")
    if parse_date(u.get("date")) is None:
        R.err(ctx, "χρειάζεται date σε μορφή YYYY-MM-DD")
    if u.get("importance") not in UPDATE_IMPORTANCE:
        R.err(ctx, "το importance πρέπει να είναι minor ή major")
    need_str(u, "summary", ctx)
    if "changes" not in u:
        R.err(ctx, "λείπουν οι αλλαγές (changes)")
    else:
        check_blocks(u["changes"], ctx + ".changes", lesson_version)
    src = u.get("sources")
    if not isinstance(src, list) or not src:
        R.err(ctx, "χρειάζεται τουλάχιστον μία πηγή (sources)")
    else:
        for i, s in enumerate(src):
            sctx = "%s.sources[%d]" % (ctx, i)
            if not isinstance(s, dict) or not isinstance(s.get("url"), str) or not URL_RE.match(s["url"]):
                R.err(sctx, "η πηγή χρειάζεται url που ξεκινά με http:// ή https://")
            elif not is_str(s.get("title")):
                R.warn(sctx, "η πηγή δεν έχει title")
    rev = u.get("review")
    if not isinstance(rev, list) or not 1 <= len(rev) <= 2:
        R.err(ctx, "χρειάζονται 1–2 ερωτήσεις επανάληψης (review)")
    else:
        for i, q in enumerate(rev):
            check_question(q, "%s.review[%d]" % (ctx, i), ids)


def check_lesson(data, ctx, catalog_section=None, expected_id=None, catalog_entry=None):
    """Επιστρέφει dict με id/version/updates για σύγκριση με catalog, ή None."""
    if not isinstance(data, dict):
        R.err(ctx, "το μάθημα πρέπει να είναι αντικείμενο JSON")
        return None
    extra = set(data) - LESSON_KEYS
    if extra:
        R.warn(ctx, "άγνωστα πεδία: %s" % ", ".join(sorted(extra)))

    lid = data.get("id")
    kind = data.get("kind")
    if not is_str(lid) or "/" not in lid:
        R.err(ctx, "χρειάζεται id της μορφής «NN-ενότητα/slug»")
    else:
        sec, _, slug = lid.partition("/")
        if not SECTION_ID_RE.match(sec):
            R.err(ctx, "μη έγκυρο id ενότητας στο «%s»" % lid)
        if slug == "_intro":
            if kind != "intro":
                R.err(ctx, "το _intro πρέπει να έχει \"kind\": \"intro\"")
        else:
            if not SLUG_RE.match(slug):
                R.err(ctx, "μη έγκυρο slug «%s» (πεζά αγγλικά με παύλες)" % slug)
            if kind != "topic":
                R.err(ctx, "μάθημα θέματος πρέπει να έχει \"kind\": \"topic\"")
        if expected_id and lid != expected_id:
            R.err(ctx, "το id «%s» δεν ταιριάζει με τη θέση του αρχείου (αναμενόταν «%s»)" % (lid, expected_id))
    if kind not in ("topic", "intro"):
        R.err(ctx, "το kind πρέπει να είναι topic ή intro")

    need_str(data, "title", ctx)
    need_str(data, "summary", ctx)
    imp = data.get("importance")
    if kind == "intro":
        if imp is not None and imp != "essential":
            R.err(ctx, "τα εισαγωγικά μετράνε ως Απαραίτητα· importance πρέπει να λείπει ή να είναι essential")
    elif imp not in IMPORTANCE:
        R.err(ctx, "το importance πρέπει να είναι essential, useful ή advanced")

    version = data.get("version")
    if not is_int(version) or version < 1:
        R.err(ctx, "το version πρέπει να είναι ακέραιος ≥ 1")
        version = None
    lr = parse_date(data.get("lastReviewed"))
    if lr is None:
        R.err(ctx, "χρειάζεται lastReviewed σε μορφή YYYY-MM-DD")
    else:
        age = (date.today() - lr).days
        if age > STALE_DAYS:
            R.warn(ctx, "lastReviewed %s: πάνω από 6 μήνες χωρίς έλεγχο, να μπει στην επόμενη έρευνα (§10)"
                   % data["lastReviewed"])
        elif age < 0:
            R.warn(ctx, "lastReviewed %s είναι στο μέλλον" % data["lastReviewed"])

    # keywords: ζουν στο αρχείο του μαθήματος και τα αντιγράφει στο catalog το tools/sync_catalog.py
    kw = data.get("keywords")
    if kw is None:
        R.warn(ctx, "λείπουν τα keywords (ελληνικά και αγγλικά· τα χρειάζεται η αναζήτηση)")
    elif not isinstance(kw, list) or not all(is_str(k) for k in kw):
        R.err(ctx, "το keywords πρέπει να είναι λίστα από κείμενα")
        kw = None
    elif not kw:
        R.warn(ctx, "τα keywords είναι κενά (τα χρειάζεται η αναζήτηση)")

    ids = {}

    # updates
    ups = data.get("updates")
    up_summary = []
    if not isinstance(ups, list):
        R.err(ctx, "το updates πρέπει να είναι λίστα (κενή στην έκδοση 1)")
        ups = []
    for i, u in enumerate(ups):
        check_update(u, "%s.updates[%d]" % (ctx, i), version, ids)
        if isinstance(u, dict) and is_int(u.get("version")):
            up_summary.append((u["version"], u.get("importance")))
    up_versions = [v for v, _ in up_summary]
    if len(up_versions) != len(set(up_versions)):
        R.err(ctx, "διπλή έκδοση στο updates[]")
    if version is not None:
        expected = max(up_versions) if up_versions else 1
        if version != expected:
            R.err(ctx, "version=%d αλλά η μεγαλύτερη έκδοση στο updates[] είναι %s"
                  % (version, expected if up_versions else "καμία (άρα πρέπει version=1)"))
        elif sorted(up_versions) != list(range(2, version + 1)):
            R.err(ctx, "το updates[] πρέπει να έχει μία εγγραφή για κάθε έκδοση 2..%d" % version)

    # levels
    levels = data.get("levels")
    expected_levels = 3
    if isinstance(catalog_entry, dict) and catalog_entry.get("status") == "partial" \
            and is_int(catalog_entry.get("levelsReady")):
        expected_levels = catalog_entry["levelsReady"]
    elif catalog_entry is None and isinstance(levels, list) and 1 <= len(levels) <= 3:
        # αρχείο εκτός catalog (π.χ. fixture): δεκτά 1..3 επίπεδα, με τη σειρά 1, 2, 3
        expected_levels = len(levels)
    if not isinstance(levels, list) or len(levels) != expected_levels:
        R.err(ctx, "χρειάζονται ακριβώς %d επίπεδα (levels)%s" % (
            expected_levels, " (όσα λέει το levelsReady του catalog)" if expected_levels != 3 else ""))
    else:
        for n, lv in enumerate(levels, start=1):
            check_level(lv, n, "%s.levels[%d]" % (ctx, n - 1), ids, version, kind, catalog_section)

    scan_html(data, ctx)

    return {
        "id": lid, "title": data.get("title"), "importance": imp, "kind": kind,
        "summary": data.get("summary"), "keywords": kw, "version": version, "lastReviewed": data.get("lastReviewed"),
        "updates": sorted(up_summary),
        "updates_full": {u["version"]: u for u in ups if isinstance(u, dict) and is_int(u.get("version"))},
    }


# ---------- catalog ----------

def catalog_entry_shape(e, ctx, is_intro):
    if not is_str(e.get("title")):
        R.err(ctx, "λείπει ο τίτλος")
    if e.get("status") not in STATUS:
        R.err(ctx, "το status πρέπει να είναι empty, partial ή ready")
    lr_ready = e.get("levelsReady")
    if e.get("status") == "partial":
        if lr_ready not in (1, 2) or isinstance(lr_ready, bool):
            R.err(ctx, "το status partial χρειάζεται levelsReady 1 ή 2")
    elif lr_ready is not None and not (e.get("status") == "ready" and lr_ready == 3):
        R.err(ctx, "το levelsReady επιτρέπεται μόνο με status partial (ή 3 με ready)")
    v = e.get("version")
    if not is_int(v) or v < 1:
        R.err(ctx, "το version πρέπει να είναι ακέραιος ≥ 1")
    lr = e.get("lastReviewed")
    if lr is not None and parse_date(lr) is None:
        R.err(ctx, "το lastReviewed πρέπει να είναι null ή YYYY-MM-DD")
    ups = e.get("updates")
    if not isinstance(ups, list):
        R.err(ctx, "το updates πρέπει να είναι λίστα")
    else:
        vs = []
        for i, u in enumerate(ups):
            if not isinstance(u, dict) or not is_int(u.get("version")) or u.get("importance") not in UPDATE_IMPORTANCE:
                R.err(ctx, "updates[%d]: χρειάζεται {version, importance: minor|major}" % i)
            else:
                vs.append(u["version"])
        if is_int(v) and v != (max(vs) if vs else 1):
            R.err(ctx, "version=%d αλλά η μεγαλύτερη έκδοση στο updates[] είναι %s" % (v, max(vs) if vs else "καμία"))
    if not is_intro:
        if e.get("importance") not in IMPORTANCE:
            R.err(ctx, "το importance πρέπει να είναι essential, useful ή advanced")
        if not isinstance(e.get("summary"), str):
            R.err(ctx, "το summary πρέπει να είναι κείμενο (κενό όσο δεν έχει γραφτεί)")
        kw = e.get("keywords")
        if not isinstance(kw, list) or not all(isinstance(k, str) for k in kw):
            R.err(ctx, "το keywords πρέπει να είναι λίστα από κείμενα")


def check_catalog(cat):
    """Επιστρέφει λίστα (section, [(entry, is_intro)]) ή None."""
    ctx = "catalog.json"
    if not isinstance(cat, dict) or not isinstance(cat.get("sections"), list):
        R.err(ctx, "χρειάζεται αντικείμενο με sections[]")
        return None
    if not is_int(cat.get("version")):
        R.err(ctx, "χρειάζεται version (ακέραιος)")
    all_ids, orders = set(), set()
    for si, s in enumerate(cat["sections"]):
        sctx = "%s → sections[%d]" % (ctx, si)
        if not isinstance(s, dict):
            R.err(sctx, "η ενότητα πρέπει να είναι αντικείμενο")
            continue
        sid = s.get("id")
        if not isinstance(sid, str) or not SECTION_ID_RE.match(sid):
            R.err(sctx, "μη έγκυρο id ενότητας %r" % sid)
            continue
        sctx = "%s → %s" % (ctx, sid)
        if sid in all_ids:
            R.err(sctx, "διπλή ενότητα")
        all_ids.add(sid)
        if not is_int(s.get("order")) or s["order"] in orders:
            R.err(sctx, "το order λείπει ή είναι διπλό")
        else:
            orders.add(s["order"])
        need_str(s, "title", sctx)
        need_str(s, "subtitle", sctx)
        intro = s.get("intro")
        if not isinstance(intro, dict):
            R.err(sctx, "λείπει το intro")
        else:
            if intro.get("id") != sid + "/_intro":
                R.err(sctx, "το intro.id πρέπει να είναι «%s/_intro»" % sid)
            catalog_entry_shape(intro, sctx + "/_intro", True)
            all_ids.add(intro.get("id"))
        topics = s.get("topics")
        if not isinstance(topics, list):
            R.err(sctx, "λείπει το topics[]")
            continue
        t_orders = []
        for ti, t in enumerate(topics):
            if not isinstance(t, dict):
                R.err(sctx, "topics[%d] δεν είναι αντικείμενο" % ti)
                continue
            tid = t.get("id")
            tctx = "%s → %s" % (ctx, tid)
            if not isinstance(tid, str) or not tid.startswith(sid + "/") or not SLUG_RE.match(tid[len(sid) + 1:]):
                R.err(sctx, "topics[%d]: μη έγκυρο id %r" % (ti, tid))
                continue
            if tid in all_ids:
                R.err(tctx, "διπλό id")
            all_ids.add(tid)
            catalog_entry_shape(t, tctx, False)
            if not is_int(t.get("order")) or t["order"] < 1:
                R.err(tctx, "το order πρέπει να είναι ακέραιος ≥ 1")
            else:
                t_orders.append(t["order"])
        if len(t_orders) != len(set(t_orders)):
            R.err(sctx, "διπλό order σε θέματα")
        elif sorted(t_orders) != list(range(1, len(t_orders) + 1)):
            R.warn(sctx, "τα order των θεμάτων δεν είναι 1..%d" % len(t_orders))
    return cat["sections"]


def compare(entry, info, ctx, is_intro):
    if info is None:
        return
    if entry.get("title") != info["title"]:
        R.err(ctx, "ο τίτλος διαφέρει: catalog «%s» ≠ αρχείο «%s»" % (entry.get("title"), info["title"]))
    if not is_intro and entry.get("importance") != info["importance"]:
        R.err(ctx, "η ετικέτα διαφέρει: catalog %s ≠ αρχείο %s" % (entry.get("importance"), info["importance"]))
    if entry.get("version") != info["version"]:
        R.err(ctx, "το version διαφέρει: catalog %s ≠ αρχείο %s" % (entry.get("version"), info["version"]))
    if entry.get("lastReviewed") != info["lastReviewed"]:
        R.err(ctx, "το lastReviewed διαφέρει: catalog %s ≠ αρχείο %s"
              % (entry.get("lastReviewed"), info["lastReviewed"]))
    cu = sorted((u.get("version"), u.get("importance")) for u in entry.get("updates") or [] if isinstance(u, dict))
    if cu != info["updates"]:
        R.err(ctx, "τα updates διαφέρουν: catalog %s ≠ αρχείο %s" % (cu, info["updates"]))
    # summary και keywords: και στα εισαγωγικά (η αρχική και η αναζήτηση τα δείχνουν και γι' αυτά)
    if not entry.get("summary"):
        R.warn(ctx, "το summary στο catalog είναι κενό (τρέξε tools/sync_catalog.py)")
    elif entry.get("summary") != info["summary"]:
        R.warn(ctx, "το summary στο catalog διαφέρει από του αρχείου (τρέξε tools/sync_catalog.py)")
    if not entry.get("keywords"):
        R.warn(ctx, "τα keywords στο catalog είναι κενά (τρέξε tools/sync_catalog.py)")
    elif info.get("keywords") is not None and entry.get("keywords") != info["keywords"]:
        R.warn(ctx, "τα keywords στο catalog διαφέρουν από του αρχείου (τρέξε tools/sync_catalog.py)")


# ---------- updates.json ----------

def check_updates_json(feed, lessons_index, catalog_index):
    ctx = "updates.json"
    if not isinstance(feed, list):
        R.err(ctx, "πρέπει να είναι λίστα")
        return
    seen, prev_date = set(), None
    for i, e in enumerate(feed):
        ectx = "%s[%d]" % (ctx, i)
        if not isinstance(e, dict):
            R.err(ectx, "πρέπει να είναι αντικείμενο")
            continue
        d = parse_date(e.get("date"))
        if d is None:
            R.err(ectx, "χρειάζεται date σε μορφή YYYY-MM-DD")
        elif prev_date is not None and d > prev_date:
            R.err(ectx, "η σειρά πρέπει να είναι νεότερη πρώτη")
        if d is not None:
            prev_date = d
        if e.get("importance") not in UPDATE_IMPORTANCE:
            R.err(ectx, "το importance πρέπει να είναι minor ή major")
        need_str(e, "summary", ectx)
        lid, v = e.get("lessonId"), e.get("version")
        key = (lid, v)
        if key in seen:
            R.err(ectx, "διπλή εγγραφή για %s έκδοση %s" % (lid, v))
        seen.add(key)
        if lid not in catalog_index:
            R.err(ectx, "το lessonId «%s» δεν υπάρχει στο catalog" % lid)
            continue
        info = lessons_index.get(lid)
        if info is None:
            R.err(ectx, "το μάθημα «%s» δεν έχει αρχείο, άρα δεν έχει ενημέρωση %s" % (lid, v))
            continue
        u = info["updates_full"].get(v)
        if u is None:
            R.err(ectx, "το μάθημα «%s» δεν έχει ενημέρωση με version %s" % (lid, v))
            continue
        if u.get("date") != e.get("date"):
            R.err(ectx, "η ημερομηνία διαφέρει από την ενημέρωση του μαθήματος (%s)" % u.get("date"))
        if u.get("importance") != e.get("importance"):
            R.err(ectx, "το importance διαφέρει από την ενημέρωση του μαθήματος (%s)" % u.get("importance"))
    for lid, info in lessons_index.items():
        for v in info["updates_full"]:
            if (lid, v) not in seen:
                R.warn(ctx, "λείπει εγγραφή για %s έκδοση %s" % (lid, v))


# ---------- main ----------

def load_catalog_optional():
    if not CATALOG.exists():
        return None
    return load_json(CATALOG, "catalog.json")


def single_files(paths):
    cat = load_catalog_optional()
    sections = {}
    entries = {}
    if isinstance(cat, dict):
        for s in cat.get("sections", []):
            if isinstance(s, dict):
                sections[s.get("id")] = s
                if isinstance(s.get("intro"), dict):
                    entries[s["intro"].get("id")] = (s["intro"], True)
                for t in s.get("topics", []):
                    if isinstance(t, dict):
                        entries[t.get("id")] = (t, False)
    for p in paths:
        path = Path(p).resolve()
        ctx = str(p)
        data = load_json(path, ctx)
        if data is None:
            continue
        lid = data.get("id") if isinstance(data, dict) else None
        sec = sections.get(lid.split("/")[0]) if isinstance(lid, str) else None
        entry_hint = entries.get(lid, (None, False))[0] if isinstance(lid, str) else None
        info = check_lesson(data, ctx, catalog_section=sec, catalog_entry=entry_hint)
        if info and lid in entries:
            entry, is_intro = entries[lid]
            compare(entry, info, ctx + " ↔ catalog", is_intro)
        elif info:
            print("Σημείωση: το %s δεν υπάρχει στο catalog· έλεγχος μόνο του αρχείου." % lid)


def whole_repo():
    if not CATALOG.exists():
        R.err("content/catalog.json", "δεν υπάρχει")
        return None
    cat = load_json(CATALOG, "catalog.json")
    sections = check_catalog(cat) if cat is not None else None
    if sections is None:
        return None

    catalog_index = {}
    lessons_index = {}
    totals = []
    expected_files = set()
    for s in sections:
        if not isinstance(s, dict) or not isinstance(s.get("id"), str):
            continue
        sid = s["id"]
        entries = []
        if isinstance(s.get("intro"), dict):
            entries.append((s["intro"], True))
        entries += [(t, False) for t in s.get("topics", []) if isinstance(t, dict)]
        n_ready = n_partial = n_empty = 0
        for entry, is_intro in entries:
            lid = entry.get("id")
            if not isinstance(lid, str) or "/" not in lid:
                continue
            catalog_index[lid] = entry
            rel = "content/%s.json" % lid
            path = ROOT / rel
            expected_files.add(path)
            status = entry.get("status")
            if status == "ready":
                n_ready += 1
            elif status == "partial":
                n_partial += 1
            else:
                n_empty += 1
            if path.exists():
                if status not in ("ready", "partial"):
                    R.err(rel, "το αρχείο υπάρχει αλλά στο catalog έχει status «%s» (πρέπει ready ή partial)" % status)
                data = load_json(path, rel)
                if data is None:
                    continue
                info = check_lesson(data, rel, catalog_section=s, expected_id=lid, catalog_entry=entry)
                if info:
                    lessons_index[lid] = info
                    compare(entry, info, rel + " ↔ catalog", is_intro)
            elif status in ("ready", "partial"):
                R.err(rel, "στο catalog είναι %s αλλά το αρχείο δεν υπάρχει" % status)
        totals.append((sid, len(entries), n_ready, n_partial, n_empty))

    # ορφανά αρχεία
    for d in sorted(p for p in CONTENT.iterdir() if p.is_dir()):
        for f in sorted(d.rglob("*.json")):
            if f not in expected_files:
                R.err(str(f.relative_to(ROOT)), "το αρχείο δεν αντιστοιχεί σε μάθημα του catalog")

    if UPDATES.exists():
        feed = load_json(UPDATES, "updates.json")
        if feed is not None:
            check_updates_json(feed, lessons_index, catalog_index)
    else:
        R.err("content/updates.json", "δεν υπάρχει (πρέπει να υπάρχει, έστω [])")
    return totals


def main(argv):
    totals = None
    if argv:
        single_files(argv)
    else:
        totals = whole_repo()

    for w in R.warnings:
        print("ΠΡΟΕΙΔΟΠΟΙΗΣΗ  " + w)
    for e in R.errors:
        print("ΣΦΑΛΜΑ  " + e)

    if totals:
        print()
        print("%-20s %10s %7s %8s %7s" % ("Ενότητα", "Μαθήματα", "ready", "partial", "empty"))
        for sid, n, r, pa, e in totals:
            print("%-20s %10d %7d %8d %7d" % (sid, n, r, pa, e))
        print("%-20s %10d %7d %8d %7d" % ("Σύνολο", sum(t[1] for t in totals), sum(t[2] for t in totals),
                                           sum(t[3] for t in totals), sum(t[4] for t in totals)))
    print()
    print("Σφάλματα: %d · Προειδοποιήσεις: %d" % (len(R.errors), len(R.warnings)))
    if R.errors:
        print("ΑΠΟΤΥΧΙΑ")
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
