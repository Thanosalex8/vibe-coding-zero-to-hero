// Δοκιμές για assets/js/progress.js (CLAUDE.md §6.6, §8).
// Τρέχουν με: node --test tools/tests/*.test.mjs   (ή: node tools/tests/progress.test.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as progress from '../../assets/js/progress.js';
import { createProgressStore, STORAGE_KEY } from '../../assets/js/progress.js';
import { computeLesson } from '../../assets/js/mastery.js';

const ID = '03-rag/chunking-strategies';

function fakeStorage(initial = {}) {
  const m = new Map(Object.entries(initial));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    _map: m,
  };
}

function clock(startIso = '2026-12-01T10:00:00.000Z', stepMs = 1000) {
  let t = Date.parse(startIso);
  return () => { const s = new Date(t).toISOString(); t += stepMs; return s; };
}

test('προεπιλογές για άγνωστο μάθημα', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  assert.deepEqual(s.getLessonState(ID), {
    placementPoints: null, placementSkipped: false, awarded: [], seenVersion: 0, maxLevel: 1, lastActivityAt: null,
  });
  assert.equal(s.getQuizBest(ID, 1), null);
  assert.deepEqual(s.getAllStates(), {});
});

test('αποθήκευση στο κλειδί vczh.progress.v1 με πεδίο version, και φόρτωμα ξανά', () => {
  const st = fakeStorage();
  const a = createProgressStore({ storage: st, now: clock() });
  a.startLesson(ID, 1);
  a.award(ID, 'read-1');
  const saved = JSON.parse(st.getItem(STORAGE_KEY));
  assert.equal(STORAGE_KEY, 'vczh.progress.v1');
  assert.equal(saved.version, 1);
  const b = createProgressStore({ storage: st, now: clock() });
  assert.deepEqual(b.getLessonState(ID).awarded, ['read-1']);
  assert.equal(b.getLessonState(ID).seenVersion, 1);
});

test('lastActivityAt ενημερώνεται σε κάθε ενέργεια', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock('2026-12-01T10:00:00.000Z', 60000) });
  s.startLesson(ID, 1);
  const t1 = s.getLessonState(ID).lastActivityAt;
  s.award(ID, 'read-1');
  const t2 = s.getLessonState(ID).lastActivityAt;
  s.award(ID, 'read-1'); // ήδη υπάρχει, αλλά είναι ενέργεια
  const t3 = s.getLessonState(ID).lastActivityAt;
  assert.ok(Date.parse(t2) > Date.parse(t1));
  assert.ok(Date.parse(t3) > Date.parse(t2));
  for (const fn of [() => s.setMaxLevel(ID, 2), () => s.markSeen(ID, 1), () => s.recordQuiz(ID, 1, 1, 2), () => s.recordPlacement(ID, 10)]) {
    const before = s.getLessonState(ID).lastActivityAt;
    fn();
    assert.ok(Date.parse(s.getLessonState(ID).lastActivityAt) > Date.parse(before));
  }
});

test('startLesson: seenVersion = τρέχουσα μόνο την πρώτη φορά (νέος χρήστης χωρίς ποινές)', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  const entryV3 = { id: ID, version: 3, updates: [{ version: 2, importance: 'major' }, { version: 3, importance: 'minor' }] };
  assert.equal(s.startLesson(ID, 3), true);
  assert.equal(s.getLessonState(ID).seenVersion, 3);
  s.recordPlacement(ID, 25);
  assert.equal(computeLesson(s.getLessonState(ID), entryV3).penalty, 0);
  assert.equal(computeLesson(s.getLessonState(ID), entryV3).points, 25);
});

test('startLesson ξανά μετά από νέα ενημέρωση ΔΕΝ σβήνει την ποινή', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  s.startLesson(ID, 1);
  s.recordPlacement(ID, 60);
  ['read-1', 'read-2', 'read-3', 'mission', 'q:l1-0'].forEach((k) => s.award(ID, k));
  const v2 = { id: ID, version: 2, updates: [{ version: 2, importance: 'major' }] };
  assert.equal(s.startLesson(ID, 2), false);
  assert.equal(s.getLessonState(ID).seenVersion, 1);
  const r = computeLesson(s.getLessonState(ID), v2);
  assert.equal(r.points, 84);
  assert.equal(r.heroLocked, true);
  // επαναφορά μέσω «Τι νέο»
  s.markSeen(ID, 2);
  s.award(ID, 'rv:2-0');
  assert.equal(computeLesson(s.getLessonState(ID), v2).points, 100);
  s.markSeen(ID, 1); // ποτέ προς τα κάτω
  assert.equal(s.getLessonState(ID).seenVersion, 2);
});

test('recordPlacement: μόνο η πρώτη φορά, null = «Ξεκινάω από το μηδέν», οροφή 60', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  assert.equal(s.recordPlacement('x', 999), true);
  assert.equal(s.getLessonState('x').placementPoints, 60);
  assert.equal(s.recordPlacement('x', 10), false);
  assert.equal(s.getLessonState('x').placementPoints, 60);
  s.recordPlacement('y', null);
  assert.equal(s.getLessonState('y').placementSkipped, true);
  assert.equal(s.getLessonState('y').placementPoints, null);
  assert.equal(s.recordPlacement('y', 40), false);
});

test('award: διπλό μετράει μία φορά, για άσκηση μόνο η πρώτη αυτοαξιολόγηση', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  s.startLesson(ID, 1);
  assert.equal(s.award(ID, 'q:l2-0'), true);
  assert.equal(s.award(ID, 'q:l2-0'), false);
  assert.equal(s.award(ID, 'ex:l2-e1=no'), true);
  assert.equal(s.award(ID, 'ex:l2-e1=got'), false);
  assert.equal(s.award(ID, ''), false);
  assert.deepEqual(s.getLessonState(ID).awarded, ['q:l2-0', 'ex:l2-e1=no']);
  assert.equal(computeLesson(s.getLessonState(ID), { version: 1, updates: [] }).points, 6);
});

test('setMaxLevel μόνο προς τα πάνω, recordQuiz κρατά το καλύτερο', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  s.setMaxLevel(ID, 3);
  s.setMaxLevel(ID, 2);
  assert.equal(s.getLessonState(ID).maxLevel, 3);
  s.recordQuiz(ID, 2, 1, 3);
  s.recordQuiz(ID, 2, 3, 3);
  s.recordQuiz(ID, 2, 2, 3);
  assert.deepEqual(s.getQuizBest(ID, 2), { score: 3, total: 3 });
  assert.equal(s.getQuizBest(ID, 1), null);
});

test('επιστρέφει αντίγραφα, όχι εσωτερικές αναφορές', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  s.award(ID, 'read-1');
  s.getLessonState(ID).awarded.push('mission');
  s.getAllStates()[ID].awarded.push('mission');
  s.exportAll().lessons[ID].awarded.push('mission');
  s.getOutbox()[0].args.push('x');
  assert.deepEqual(s.getLessonState(ID).awarded, ['read-1']);
  assert.deepEqual(s.getOutbox()[0].args, ['read-1']);
});

test('subscribe / unsubscribe, και κακός listener δεν σπάει τίποτα', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  const seen = [];
  s.subscribe(() => { throw new Error('boom'); });
  const off = s.subscribe((e) => seen.push(e.op));
  s.award(ID, 'read-1');
  off();
  s.award(ID, 'read-2');
  assert.deepEqual(seen, ['award']);
});

test('outbox: μία εγγραφή ανά ενέργεια, clearOutbox(n) σβήνει τις πρώτες n, επιβιώνει σε reload', () => {
  const st = fakeStorage();
  const s = createProgressStore({ storage: st, now: clock() });
  s.startLesson(ID, 1);
  s.award(ID, 'read-1');
  const read = s.getOutbox();
  assert.equal(read.length, 2);
  assert.deepEqual(read.map((e) => [e.lessonId, e.op]), [[ID, 'start'], [ID, 'award']]);
  s.award(ID, 'read-2'); // έρχεται ενώ «στέλνουμε»
  s.clearOutbox(read.length);
  assert.deepEqual(s.getOutbox().map((e) => e.args[0]), ['read-2']);
  assert.deepEqual(createProgressStore({ storage: st }).getOutbox().map((e) => e.op), ['award']);
  s.clearOutbox();
  assert.equal(s.getOutbox().length, 0);
  assert.equal(s.isOutboxOverflow(), false);
});

test('ασφάλεια αποθήκευσης: χωρίς storage, storage που πετάει, γεμάτο, χαλασμένο JSON', () => {
  // 1. χωρίς storage → μνήμη
  const mem = createProgressStore({ storage: null, now: clock() });
  mem.award(ID, 'read-1');
  assert.deepEqual(mem.getLessonState(ID).awarded, ['read-1']);
  assert.equal(mem.isPersistent(), false);

  // 2. storage που πετάει σε κάθε κλήση (ιδιωτική περιήγηση)
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } };
  const b = createProgressStore({ storage: broken, now: clock() });
  assert.doesNotThrow(() => b.award(ID, 'read-1'));
  assert.deepEqual(b.getLessonState(ID).awarded, ['read-1']);

  // 3. γεμάτο (QuotaExceeded στο setItem, το getItem δουλεύει)
  const full = fakeStorage();
  full.setItem = () => { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; };
  const f = createProgressStore({ storage: full, now: clock() });
  assert.doesNotThrow(() => f.award(ID, 'read-2'));
  assert.deepEqual(f.getLessonState(ID).awarded, ['read-2']);
  assert.equal(f.isPersistent(), false);

  // 4. χαλασμένο JSON → άδειο, με αντίγραφο διάσωσης
  const bad = fakeStorage({ [STORAGE_KEY]: '{oops' });
  const c = createProgressStore({ storage: bad, now: clock() });
  assert.deepEqual(c.getAllStates(), {});
  assert.equal(bad.getItem(`${STORAGE_KEY}.corrupt`), '{oops');

  // 5. σκουπίδια μέσα σε σωστό JSON → καθαρίζονται
  const junk = fakeStorage({ [STORAGE_KEY]: JSON.stringify({ version: 1, lessons: { [ID]: { placementPoints: 500, awarded: ['read-1', 7, 'read-1'], maxLevel: 9, seenVersion: -3, lastActivityAt: 'nope' } } }) });
  assert.deepEqual(createProgressStore({ storage: junk }).getLessonState(ID), {
    placementPoints: 60, placementSkipped: false, awarded: ['read-1'], seenVersion: 0, maxLevel: 3, lastActivityAt: null,
  });
});

function deviceA() {
  const s = createProgressStore({ storage: fakeStorage(), now: clock('2026-12-01T10:00:00.000Z') });
  s.startLesson(ID, 1);
  s.recordPlacement(ID, 25);
  ['read-1', 'q:l1-0', 'ex:l1-e1=partial', 'ex:l2-e1=no'].forEach((k) => s.award(ID, k));
  s.setMaxLevel(ID, 2);
  s.recordQuiz(ID, 1, 1, 2);
  s.recordQuiz(ID, 2, 3, 3);
  s.startLesson('other/lesson', 1);
  s.award('other/lesson', 'read-1');
  return s;
}
function deviceB() {
  const s = createProgressStore({ storage: fakeStorage(), now: clock('2027-03-01T10:00:00.000Z') });
  s.startLesson(ID, 2);
  s.recordPlacement(ID, null);
  ['read-1', 'read-2', 'ex:l1-e1=got', 'ex:l2-e1=partial', 'mission'].forEach((k) => s.award(ID, k));
  s.setMaxLevel(ID, 3);
  s.recordQuiz(ID, 1, 2, 2);
  s.recordQuiz(ID, 2, 1, 3);
  return s;
}

test('merge δύο συσκευών: προς τα πάνω, ίδιο αποτέλεσμα ανεξαρτήτως σειράς', () => {
  const a1 = deviceA(); const b1 = deviceB();
  const a2 = deviceA(); const b2 = deviceB();
  a1.importMerge(b1.exportAll()); // A ← B
  b2.importMerge(a2.exportAll()); // B ← A
  const x = a1.getLessonState(ID);
  const y = b2.getLessonState(ID);
  assert.deepEqual(x, y);
  assert.deepEqual(a1.exportAll(), b2.exportAll());
  assert.equal(x.placementPoints, 25);
  assert.equal(x.seenVersion, 2);
  assert.equal(x.maxLevel, 3);
  assert.equal(x.lastActivityAt.slice(0, 7), '2027-03');
  assert.deepEqual([...x.awarded].sort(), ['ex:l1-e1=got', 'ex:l2-e1=partial', 'mission', 'q:l1-0', 'read-1', 'read-2']);
  assert.deepEqual(a1.getQuizBest(ID, 1), { score: 2, total: 2 });
  assert.deepEqual(a1.getQuizBest(ID, 2), { score: 3, total: 3 });
  assert.deepEqual(b2.getQuizBest(ID, 2), { score: 3, total: 3 });
  const entry = { version: 2, updates: [{ version: 2, importance: 'minor' }] };
  assert.equal(computeLesson(x, entry).points, computeLesson(y, entry).points);
  assert.equal(computeLesson(x, entry).points, 25 + 5 + 10 + 5 + 5 + 3 + 15); // 68
  assert.deepEqual(b2.getLessonState('other/lesson').awarded, ['read-1']);
  // ξανά merge = καμία αλλαγή (idempotent), και το merge δεν γεμίζει το outbox
  const outLen = a1.getOutbox().length;
  assert.equal(a1.importMerge(b2.exportAll()), 0);
  assert.equal(a1.getOutbox().length, outLen);
  // μετά το merge, νέα αυτοαξιολόγηση για ήδη αξιολογημένη άσκηση απορρίπτεται
  assert.equal(a1.award(ID, 'ex:l2-e1=got'), false);
});

test('importMerge: άκυρη είσοδος δεν πετάει, μη έγκυρα πεδία καθαρίζονται', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  for (const bad of [null, 42, 'x', {}, { lessons: null }]) assert.equal(s.importMerge(bad), 0);
  s.importMerge({ version: 1, lessons: { [ID]: { placementPoints: 'abc', awarded: 'read-1', maxLevel: 2 } } });
  assert.deepEqual(s.getLessonState(ID).awarded, []);
  assert.equal(s.getLessonState(ID).placementPoints, null);
  assert.equal(s.getLessonState(ID).maxLevel, 2);
});

test('τα exports του §6.6 δουλεύουν χωρίς browser (μνήμη)', () => {
  const names = ['getLessonState', 'recordPlacement', 'award', 'setMaxLevel', 'markSeen', 'recordQuiz', 'getQuizBest',
    'getAllStates', 'subscribe', 'getOutbox', 'clearOutbox', 'exportAll', 'importMerge', 'startLesson'];
  for (const n of names) assert.equal(typeof progress[n], 'function', n);
  progress.startLesson('z/z', 1);
  progress.award('z/z', 'read-1');
  assert.deepEqual(progress.getLessonState('z/z').awarded, ['read-1']);
  assert.equal(progress.getOutbox().length, 2);
});

test('award: qx:/rvx: αποθηκεύονται μία φορά και επιβιώνουν', () => {
  const s = createProgressStore({ storage: fakeStorage(), now: clock() });
  s.startLesson(ID, 1);
  assert.equal(s.award(ID, 'qx:l2-0'), true);
  assert.equal(s.award(ID, 'qx:l2-0'), false);
  assert.equal(s.award(ID, 'rvx:2-0'), true);
  assert.deepEqual(s.getLessonState(ID).awarded, ['qx:l2-0', 'rvx:2-0']);
});
