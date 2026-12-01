// Δοκιμές για assets/js/mastery.js (CLAUDE.md §6.5).
// Τρέχουν με: node --test tools/tests/*.test.mjs   (ή: node tools/tests/mastery.test.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MASTERY_CONFIG, STAGES, computeLesson, summarize, placementScore, awardedPoints, stageFor,
} from '../../assets/js/mastery.js';

const ID = '03-rag/chunking-strategies';
const entry = (version = 1, updates = []) => ({ id: ID, version, updates });
const state = (over = {}) => ({
  placementPoints: null, placementSkipped: false, awarded: [], seenVersion: 1, maxLevel: 1,
  lastActivityAt: '2026-12-01T10:00:00.000Z', ...over,
});

test('MASTERY_CONFIG: αμετάβλητο, με τους αριθμούς του §6.5', () => {
  assert.ok(Object.isFrozen(MASTERY_CONFIG));
  assert.deepEqual(STAGES.map((s) => [s.key, s.min]), [['zero', 0], ['beginner', 20], ['basics', 40], ['capable', 60], ['hero', 85]]);
  assert.equal(MASTERY_CONFIG.placement.max, 60);
  assert.equal(MASTERY_CONFIG.nonHeroCap, 84);
  assert.deepEqual({ ...MASTERY_CONFIG.penalty }, { minor: 5, major: 15 });
});

test('stageFor: όρια σκαλιών', () => {
  assert.equal(stageFor(0).key, 'zero');
  assert.equal(stageFor(19).key, 'zero');
  assert.equal(stageFor(20).key, 'beginner');
  assert.equal(stageFor(59).key, 'basics');
  assert.equal(stageFor(60).key, 'capable');
  assert.equal(stageFor(84).key, 'capable');
  assert.equal(stageFor(85).key, 'hero');
});

test('τεστ κατάταξης: επίπεδο 1 + ένα επιπέδου 2 σωστά = 25 (Αρχάριος, ανοίγει στο επίπεδο 2)', () => {
  const pts = placementScore([
    { level: 1, correct: true }, { level: 2, correct: true }, { level: 2, correct: false }, { level: 3, correct: false },
  ]);
  assert.equal(pts, 25);
  const r = computeLesson(state({ placementPoints: pts }), entry());
  assert.equal(r.points, 25);
  assert.equal(r.stage.key, 'beginner');
  assert.equal(r.suggestedLevel, 2);
  assert.equal(r.completed, false);
});

test('τεστ κατάταξης: όριο 60, ποτέ Hero μόνο από το τεστ', () => {
  const all = [{ level: 1, correct: true }, { level: 2, correct: true }, { level: 2, correct: true }, { level: 3, correct: true }];
  assert.equal(placementScore(all), 60);
  assert.equal(placementScore([...all, ...all]), 60); // υπερβολικές απαντήσεις → οροφή
  assert.equal(placementScore([{ level: 1, correct: true }, { level: 1, correct: true }]), 20); // κυριολεκτικά «2 εύκολες»
  assert.equal(placementScore([{ level: 2, correct: true }, { level: 3, correct: true }]), 35);
  assert.equal(placementScore([]), 0);
  assert.equal(placementScore(null), 0);
  const r = computeLesson(state({ placementPoints: 60 }), entry());
  assert.equal(r.points, 60);
  assert.equal(r.stage.key, 'capable');
  assert.equal(r.suggestedLevel, 3);
  assert.equal(r.heroLocked, true);
});

test('ανέβασμα σε Ικανός: 25 + διάβασμα + quiz + ασκήσεις', () => {
  const awarded = ['read-1', 'read-2', 'q:l1-0', 'q:l1-1', 'ex:l2-e1=got', 'ex:l2-e2=partial', 'ex:l1-e1=no'];
  // 25 + 5 + 10 + 5 + 5 + 5 + 3 + 1 = 59
  let r = computeLesson(state({ placementPoints: 25, awarded }), entry());
  assert.equal(r.points, 59);
  assert.equal(r.stage.key, 'basics');
  assert.equal(r.completed, false);
  r = computeLesson(state({ placementPoints: 25, awarded: [...awarded, 'q:l2-0'] }), entry());
  assert.equal(r.points, 64);
  assert.equal(r.stage.key, 'capable');
  assert.equal(r.completed, true);
});

test('Hero μόνο με read-3 + mission· αλλιώς οροφή 84', () => {
  const many = ['read-1', 'read-2', 'q:l1-0', 'q:l1-1', 'q:l2-0', 'q:l2-1', 'q:l2-2', 'ex:l1-e1=got', 'ex:l2-e1=got'];
  // 60 + 15 + 25 + 10 = 110 raw
  let r = computeLesson(state({ placementPoints: 60, awarded: many }), entry());
  assert.equal(r.rawPoints, 110);
  assert.equal(r.points, 84);
  assert.equal(r.heroLocked, true);
  r = computeLesson(state({ placementPoints: 60, awarded: [...many, 'read-3'] }), entry());
  assert.equal(r.points, 84, 'μόνο read-3 δεν αρκεί');
  r = computeLesson(state({ placementPoints: 60, awarded: [...many, 'mission'] }), entry());
  assert.equal(r.points, 84, 'μόνο mission δεν αρκεί');
  r = computeLesson(state({ placementPoints: 60, awarded: [...many, 'read-3', 'mission'] }), entry());
  assert.equal(r.points, 100, 'οροφή 100');
  assert.equal(r.stage.key, 'hero');
  assert.equal(r.heroLocked, false);
});

const HERO = { placementPoints: 60, awarded: ['read-1', 'read-2', 'read-3', 'mission', 'q:l1-0'] }; // 60+5+10+10+15+5 = 105 → 100

test('ποινές: αδιάβαστη minor −5, major −15 και οροφή 84', () => {
  let r = computeLesson(state({ ...HERO, seenVersion: 1 }), entry(2, [{ version: 2, importance: 'minor' }]));
  assert.equal(r.points, 95);
  assert.equal(r.penalty, 5);
  assert.equal(r.stage.key, 'hero');
  assert.deepEqual(r.unseenUpdates, [{ version: 2, importance: 'minor' }]);

  r = computeLesson(state({ ...HERO, seenVersion: 1 }), entry(2, [{ version: 2, importance: 'major' }]));
  assert.equal(r.points, 84, '100 − 15 = 85, αλλά αδιάβαστη major → οροφή 84');
  assert.equal(r.stage.key, 'capable');
  assert.equal(r.heroLocked, true);
});

test('ποινές: μαζεύονται σιγά σιγά, κατώτατο 0, άγνωστη σημασία = minor', () => {
  const ups = [{ version: 2, importance: 'major' }, { version: 3, importance: 'major' }, { version: 4, importance: 'minor' }];
  let r = computeLesson(state({ placementPoints: 25, awarded: ['read-1', 'read-2', 'q:l1-0', 'q:l1-1'] }), entry(4, ups)); // 50
  assert.equal(r.points, 15); // 50 − 35
  assert.equal(r.penalty, 35);
  r = computeLesson(state({ placementPoints: 10 }), entry(4, ups));
  assert.equal(r.points, 0);
  r = computeLesson(state({ placementPoints: 30 }), entry(2, [{ version: 2, importance: 'weird' }]));
  assert.equal(r.points, 25);
});

test('επαναφορά: markSeen (seenVersion = τρέχουσα) σβήνει τις ποινές, review +5 η καθεμία', () => {
  const e = entry(3, [{ version: 2, importance: 'major' }, { version: 3, importance: 'minor' }]);
  const base = { placementPoints: 40, awarded: ['read-1', 'read-2'] }; // 55
  assert.equal(computeLesson(state({ ...base, seenVersion: 1 }), e).points, 35);
  assert.equal(computeLesson(state({ ...base, seenVersion: 2 }), e).points, 50, 'είδε μόνο τη 2');
  const r = computeLesson(state({ ...base, seenVersion: 3, awarded: [...base.awarded, 'rv:2-0', 'rv:3-0'] }), e);
  assert.equal(r.points, 65);
  assert.equal(r.penalty, 0);
  assert.deepEqual(r.unseenUpdates, []);
});

test('επαναφορά Hero μετά από major', () => {
  const e = entry(2, [{ version: 2, importance: 'major' }]);
  assert.equal(computeLesson(state({ ...HERO, seenVersion: 1 }), e).stage.key, 'capable');
  assert.equal(computeLesson(state({ ...HERO, seenVersion: 2 }), e).stage.key, 'hero');
});

test('ποινές μόνο σε μαθήματα που έχεις ξεκινήσει', () => {
  const e = entry(3, [{ version: 2, importance: 'major' }, { version: 3, importance: 'major' }]);
  const r = computeLesson({ placementPoints: null, placementSkipped: false, awarded: [], seenVersion: 0, maxLevel: 1, lastActivityAt: null }, e);
  assert.equal(r.started, false);
  assert.equal(r.penalty, 0);
  assert.equal(r.points, 0);
  assert.equal(r.unseenUpdates.length, 2, 'φαίνονται, αλλά δεν τιμωρούν');
  assert.equal(computeLesson(undefined, undefined).points, 0);
});

test('νέος χρήστης δεν τιμωρείται για παλιές ενημερώσεις (seenVersion = τρέχουσα στην έναρξη)', () => {
  const e = entry(3, [{ version: 2, importance: 'major' }, { version: 3, importance: 'minor' }]);
  const r = computeLesson(state({ seenVersion: 3, placementSkipped: true }), e);
  assert.equal(r.started, true);
  assert.equal(r.penalty, 0);
  assert.equal(r.heroLocked, true); // λόγω έλλειψης read-3/mission, όχι ποινής
});

test('κανένα πέσιμο λόγω χρόνου: 2 χρόνια χωρίς ενημερώσεις', () => {
  const s1 = state({ ...HERO, lastActivityAt: '2026-12-01T10:00:00.000Z' });
  const before = computeLesson(s1, entry());
  const realNow = Date.now;
  try {
    Date.now = () => Date.parse('2028-12-01T10:00:00.000Z');
    const after = computeLesson(s1, entry());
    assert.deepEqual(after, before);
    const ancient = computeLesson(state({ ...HERO, lastActivityAt: '2020-01-01T00:00:00.000Z' }), entry());
    assert.equal(ancient.points, 100);
  } finally {
    Date.now = realNow;
  }
});

test('awarded: διπλά μία φορά, άγνωστα αγνοούνται, άσκηση μετράει η πρώτη', () => {
  assert.equal(awardedPoints(['read-1', 'read-1', 'read-1']), 5);
  assert.equal(awardedPoints(['q:l2-0', 'q:l2-0']), 5);
  assert.equal(awardedPoints(['foo', 'read-4', 'q:l4-0', 'ex:l1-e1=maybe', 'rv:x-1', '', 42, null]), 0);
  assert.equal(awardedPoints(['ex:l1-e1=no', 'ex:l1-e1=got']), 1, 'μετράει μόνο το πρώτο κλειδί');
  assert.equal(awardedPoints(['ex:l1-e1=got', 'ex:l1-e2=partial', 'ex:l1-e3=no']), 9);
  assert.equal(awardedPoints(['mission', 'rv:2-0', 'rv:2-1']), 25);
  assert.equal(awardedPoints('read-1'), 0);
  const r = computeLesson(state({ placementPoints: 10, awarded: ['read-1', 'read-1'] }), entry());
  assert.equal(r.points, 15);
});

test('summarize: μέσος όρος, σκαλί, ολοκληρωμένα', () => {
  const entries = [{ id: 'a', version: 1, updates: [] }, { id: 'b', version: 1, updates: [] }, { id: 'c', version: 1, updates: [] }];
  const states = { a: state({ ...HERO }), b: state({ placementPoints: 20 }) };
  const s = summarize(entries, (id) => states[id] || null);
  assert.equal(s.total, 3);
  assert.equal(s.completedCount, 1);
  assert.equal(s.avgPoints, 40); // (100 + 20 + 0) / 3
  assert.equal(s.stage.key, 'basics');
  assert.deepEqual(summarize([], () => null), { avgPoints: 0, stage: STAGES[0], completedCount: 0, total: 0 });
});

test('qx:/rvx: (αποτυχημένη πρώτη προσπάθεια) δεν δίνουν πόντους', () => {
  assert.equal(awardedPoints(['qx:l2-0', 'rvx:2-0']), 0);
  assert.equal(awardedPoints(['q:l1-0', 'qx:l1-1', 'rvx:2-0']), 5);
  const r = computeLesson(state({ placementPoints: 25, awarded: ['qx:l1-0', 'rvx:2-0'] }), entry());
  assert.equal(r.rawPoints, 25);
});
