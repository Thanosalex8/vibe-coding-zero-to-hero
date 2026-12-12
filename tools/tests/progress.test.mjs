// Δοκιμές για assets/js/progress.js (μόνο ✓ «διαβάστηκε», localStorage).
// Τρέχουν με: node --test tools/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgressStore, STORAGE_KEY } from '../../assets/js/progress.js';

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

test('άγνωστο μάθημα: δεν είναι διαβασμένο', () => {
  const s = createProgressStore({ storage: fakeStorage() });
  assert.equal(s.isDone(ID), false);
  assert.deepEqual(s.doneIds(), []);
});

test('markDone: μία φορά, αποθηκεύεται και ειδοποιεί', () => {
  const st = fakeStorage();
  const s = createProgressStore({ storage: st, now: () => '2026-12-02T10:00:00.000Z' });
  let calls = 0;
  s.subscribe(() => { calls += 1; });
  assert.equal(s.markDone(ID), true);
  assert.equal(s.markDone(ID), false);
  assert.equal(calls, 1);
  assert.equal(s.isDone(ID), true);
  assert.deepEqual(JSON.parse(st.getItem(STORAGE_KEY)), { done: { [ID]: '2026-12-02T10:00:00.000Z' } });
});

test('επαναφορά από το storage και καθάρισμα του παλιού κλειδιού', () => {
  const st = fakeStorage({
    [STORAGE_KEY]: JSON.stringify({ done: { [ID]: 'x' } }),
    'vczh.progress.v1': '{"old":true}',
  });
  const s = createProgressStore({ storage: st });
  assert.equal(s.isDone(ID), true);
  assert.equal(st.getItem('vczh.progress.v1'), null);
});

test('χαλασμένα δεδομένα ή χωρίς storage δεν σπάνε τίποτα', () => {
  assert.equal(createProgressStore({ storage: fakeStorage({ [STORAGE_KEY]: '{oops' }) }).isDone(ID), false);
  const s = createProgressStore({ storage: null });
  assert.equal(s.markDone(ID), true);
  assert.equal(s.isDone(ID), true);
});

test('seenVersion: undefined πριν ανοίξεις το μάθημα, μετά η έκδοση που είδες', () => {
  const storage = fakeStorage();
  const s = createProgressStore({ storage });
  assert.equal(s.seenVersion('a/b'), undefined);
  s.setSeen('a/b', 2);
  assert.equal(s.seenVersion('a/b'), 2);
  assert.equal(createProgressStore({ storage }).seenVersion('a/b'), 2);
  s.setSeen('a/b', 'x');
  assert.equal(s.seenVersion('a/b'), 2);
});
