// progress.js — η μόνη «πρόοδος» της εφαρμογής: ποια μαθήματα έχεις διαβάσει (✓).
// Αποθηκεύεται ΜΟΝΟ στο localStorage της συσκευής (κλειδί vczh.progress.v2). Δεν υπάρχει λογαριασμός ή server.
// Σχήμα: { done: { "<lessonId>": "<ISO ημερομηνία>" }, last?: "<lessonId>", levels?: { "<lessonId>": [1,2,3] },
//          seen?: { "<lessonId>": <έκδοση> } } — το last είναι το τελευταίο μάθημα που άνοιξες, το seen η έκδοση
//          κάθε μαθήματος την τελευταία φορά που το άνοιξες (για το σήμα «Νέο» στα blocks με sinceVersion, §7.4).

export const STORAGE_KEY = 'vczh.progress.v2';
const OLD_KEY = 'vczh.progress.v1'; // παλιό σύστημα πόντων: σβήνεται

/** Δημιουργεί store. Με `storage` (π.χ. ψεύτικο) για δοκιμές. */
export function createProgressStore({ storage = defaultStorage(), now = () => new Date().toISOString() } = {}) {
  const listeners = new Set();
  let data = load();

  function load() {
    try { storage?.removeItem(OLD_KEY); } catch { /* αγνοείται */ }
    try {
      const parsed = JSON.parse(storage?.getItem(STORAGE_KEY) || 'null');
      if (parsed && typeof parsed.done === 'object' && parsed.done) {
      const out = { done: { ...parsed.done } };
      if (typeof parsed.last === 'string') out.last = parsed.last;
      if (parsed.levels && typeof parsed.levels === 'object') out.levels = { ...parsed.levels };
      if (parsed.seen && typeof parsed.seen === 'object') out.seen = { ...parsed.seen };
      return out;
      }
    } catch { /* χαλασμένα δεδομένα: ξεκινάμε καθαρά */ }
    return { done: {} };
  }

  function save() {
    try { storage?.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ιδιωτική περιήγηση: ισχύει μόνο τώρα */ }
  }

  function markDone(id) {
    if (data.done[id]) return false;
    data.done[id] = now();
    save();
    listeners.forEach((fn) => { try { fn(); } catch (e) { console.warn('[progress]', e); } });
    return true;
  }

  return {
    isDone: (id) => Object.prototype.hasOwnProperty.call(data.done, id),
    /** Επιστρέφει true αν άλλαξε κάτι (πρώτη φορά). */
    markDone,
    /** Επίπεδα (1–3) που έχεις ολοκληρώσει σε ένα μάθημα. Το ✓ «διαβάστηκε» ισοδυναμεί με επίπεδο 1. */
    levelsDone(id) {
      const set = new Set((data.levels && data.levels[id]) || []);
      if (Object.prototype.hasOwnProperty.call(data.done, id)) set.add(1);
      return [...set].sort();
    },
    markLevel(id, n) {
      if (n === 1) return markDone(id);
      const cur = (data.levels && data.levels[id]) || [];
      if (cur.includes(n)) return false;
      data.levels = { ...(data.levels || {}), [id]: [...cur, n].sort() };
      save();
      listeners.forEach((fn) => { try { fn(); } catch (e) { console.warn('[progress]', e); } });
      return true;
    },
    last: () => data.last ?? null,
    setLast(id) {
      if (data.last === id) return;
      data.last = id;
      save();
    },
    /** Η έκδοση του μαθήματος την τελευταία φορά που το άνοιξες, ή undefined αν δεν το έχεις ανοίξει. */
    seenVersion(id) {
      const v = data.seen && data.seen[id];
      return Number.isInteger(v) && v >= 1 ? v : undefined;
    },
    setSeen(id, version) {
      if (!Number.isInteger(version) || (data.seen && data.seen[id] === version)) return;
      data.seen = { ...(data.seen || {}), [id]: version };
      save();
    },
    doneIds: () => Object.keys(data.done),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}

function defaultStorage() {
  try { return window.localStorage; } catch { return null; }
}

const store = createProgressStore();
export const isDone = store.isDone;
export const markDone = store.markDone;
export const doneIds = store.doneIds;
export const levelsDone = store.levelsDone;
export const markLevel = store.markLevel;
export const last = store.last;
export const setLast = store.setLast;
export const seenVersion = store.seenVersion;
export const setSeen = store.setSeen;
export const subscribe = store.subscribe;
