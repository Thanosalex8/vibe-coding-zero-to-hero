"""Δοκιμές για τον validator και το sync_catalog σε μαθήματα με 1, 2 ή 3 επίπεδα (CLAUDE.md §6.7).

  python3 -m unittest discover -s tools/tests -p "test_*.py"
"""
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TOOLS = ROOT / "tools"
FIX = TOOLS / "fixtures"
sys.path.insert(0, str(TOOLS))

import sync_catalog  # noqa: E402
import validate_content as vc  # noqa: E402


def validate(*names):
    r = subprocess.run([sys.executable, str(TOOLS / "validate_content.py")] + [str(FIX / n) for n in names],
                       capture_output=True, text=True, cwd=ROOT)
    return r.returncode, r.stdout


def load(name):
    return json.loads((FIX / name).read_text(encoding="utf-8"))


class ValidatorFixtures(unittest.TestCase):
    def test_full_lesson_passes(self):
        code, out = validate("sample-lesson.json")
        self.assertEqual(code, 0, out)
        self.assertIn("Προειδοποιήσεις: 0", out)

    def test_partial_with_level_1_passes(self):
        code, out = validate("partial-lesson.json")
        self.assertEqual(code, 0, out)

    def test_partial_with_levels_1_2_passes(self):
        code, out = validate("partial-2-lesson.json")
        self.assertEqual(code, 0, out)

    def test_skipped_level_fails(self):
        # επίπεδα 1 και 3 χωρίς το 2: το δεύτερο πρέπει να είναι level 2
        code, out = validate("bad-partial-lesson.json")
        self.assertEqual(code, 1, out)
        self.assertIn('"level": 2', out)

    def test_bad_lesson_fails(self):
        code, out = validate("bad-lesson.json")
        self.assertEqual(code, 1, out)


class ValidatorCatalogMismatch(unittest.TestCase):
    def setUp(self):
        vc.R.errors.clear()
        vc.R.warnings.clear()

    def test_levels_ready_must_match_file(self):
        # το catalog λέει 1 επίπεδο, το αρχείο έχει 2
        vc.check_lesson(load("partial-2-lesson.json"), "t",
                        catalog_entry={"status": "partial", "levelsReady": 1})
        self.assertTrue(any("ακριβώς 1 επίπεδα" in e for e in vc.R.errors), vc.R.errors)

    def test_partial_without_levels_ready_fails(self):
        vc.catalog_entry_shape({"title": "x", "status": "partial", "summary": "", "keywords": [],
                                "importance": "essential", "version": 1, "lastReviewed": "2026-12-12",
                                "updates": []}, "t", False)
        self.assertTrue(any("levelsReady" in e for e in vc.R.errors), vc.R.errors)


class SyncCatalog(unittest.TestCase):
    def test_partial_status_and_levels_ready(self):
        want = sync_catalog.desired({}, load("partial-lesson.json"))
        self.assertEqual(want["status"], "partial")
        self.assertEqual(want["levelsReady"], 1)
        self.assertEqual(sync_catalog.desired({}, load("partial-2-lesson.json"))["levelsReady"], 2)

    def test_ready_has_no_levels_ready(self):
        want = sync_catalog.desired({}, load("sample-lesson.json"))
        self.assertEqual(want["status"], "ready")
        self.assertNotIn("levelsReady", want)

    def test_copies_summary_and_keywords_also_for_intros(self):
        lesson = dict(load("partial-lesson.json"), kind="intro")
        want = sync_catalog.desired({}, lesson)
        self.assertEqual(want["summary"], lesson["summary"])
        self.assertEqual(want["keywords"], lesson["keywords"])

    def test_missing_keywords_keep_catalog_ones(self):
        lesson = {k: v for k, v in load("partial-lesson.json").items() if k != "keywords"}
        self.assertNotIn("keywords", sync_catalog.desired({}, lesson))

    def test_repo_catalog_in_sync(self):
        r = subprocess.run([sys.executable, str(TOOLS / "sync_catalog.py"), "--check"],
                           capture_output=True, text=True, cwd=ROOT)
        self.assertEqual(r.returncode, 0, r.stdout)


if __name__ == "__main__":
    unittest.main()
