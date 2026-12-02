// progress.js — η μόνη «πρόοδος» της εφαρμογής: ποια μαθήματα έχεις διαβάσει (✓).
// Αποθηκεύεται ΜΟΝΟ στο localStorage της συσκευής (κλειδί vczh.progress.v2). Δεν υπάρχει λογαριασμός ή server.
// Σχήμα: { done: { "<lessonId>": "<ISO ημερομηνία>" } }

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
      if (parsed && typeof parsed.done === 'object' && parsed.done) return { done: { ...parsed.done } };
    } catch { /* χαλασμένα δεδομένα: ξεκινάμε καθαρά */ }
    return { done: {} };
  }

  function save() {
    try { storage?.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ιδιωτική περιήγηση: ισχύει μόνο τώρα */ }
  }

  return {
    isDone: (id) => Object.prototype.hasOwnProperty.call(data.done, id),
    /** Επιστρέφει true αν άλλαξε κάτι (πρώτη φορά). */
    markDone(id) {
      if (data.done[id]) return false;
      data.done[id] = now();
      save();
      listeners.forEach((fn) => { try { fn(); } catch (e) { console.warn('[progress]', e); } });
      return true;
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
export const subscribe = store.subscribe;
