// progress.js — τοπική πρόοδος (CLAUDE.md §6.5, συμβόλαιο §6.6, merge §8).
//
// Αποθηκεύει ΜΟΝΟ τα ακατέργαστα στοιχεία ανά μάθημα στο localStorage (κλειδί `vczh.progress.v1`).
// Πόντοι/σκαλί ΔΕΝ αποθηκεύονται· τα υπολογίζει το mastery.js κάθε φορά.
//
// Ασφάλεια αποθήκευσης: αν το localStorage λείπει, πετάει (ιδιωτική περιήγηση) ή γεμίσει (QuotaExceeded),
// η εφαρμογή συνεχίζει με την πρόοδο στη μνήμη. Τίποτα εδώ δεν πετάει exception προς τα views.
//
// Κανόνας συνέπειας: κάθε τοπική αλλαγή πάει μόνο «προς τα πάνω» (max, ένωση, OR), όπως και το merge.
// Έτσι το importMerge δίνει ίδιο αποτέλεσμα όποια σειρά κι αν έχουν οι συσκευές.
//
// ΣΗΜΑΝΤΙΚΟ για το UI (1.3): στην πρώτη είσοδο σε μάθημα καλείς `startLesson(id, catalogEntry.version)`
// ΠΡΙΝ από recordPlacement/award, ώστε το seenVersion να γίνει η τρέχουσα έκδοση και οι παλιές
// ενημερώσεις να μην τιμωρούν νέο χρήστη. Ο συγχρονισμός (4.3) καλό είναι να κάνει pull πριν από αυτό.
//
// Outbox: κάθε αλλαγή προσθέτει μία εγγραφή { seq, at, lessonId, op, args } (για το sync.js, §8).
// `clearOutbox(n)` σβήνει τις πρώτες n εγγραφές (n = getOutbox().length → όσες διάβασες· χωρίς όρισμα → όλες).

import { MASTERY_CONFIG, isStarted } from './mastery.js';

export const STORAGE_KEY = 'vczh.progress.v1';
export const DATA_VERSION = 1;
const MAX_OUTBOX = 5000; // προστασία: πάνω από αυτό κρατάμε τις νεότερες και σημαδεύουμε overflow

const RE_EX = /^ex:([^=\s]+)=(got|partial|no)$/;

// ---------- βοηθητικά ----------

function defaultLesson() {
  return { placementPoints: null, placementSkipped: false, awarded: [], seenVersion: 0, maxLevel: 1, lastActivityAt: null, quiz: {} };
}

function toInt(v, min, max, fallback) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function validIso(v) {
  return typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : null;
}

function laterIso(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  const ta = Date.parse(a);
  const tb = Date.parse(b);
  if (ta !== tb) return ta > tb ? a : b;
  return a > b ? a : b; // ίδια στιγμή, διαφορετική γραφή: σταθερή επιλογή
}

/** true αν το quiz-σκορ a είναι καλύτερο από το b (ποσοστό, μετά σκορ, μετά σύνολο). */
function quizBetter(a, b) {
  if (!b) return true;
  const l = a.score * b.total;
  const r = b.score * a.total;
  if (l !== r) return l > r;
  if (a.score !== b.score) return a.score > b.score;
  return a.total > b.total;
}

const exRank = (val) => MASTERY_CONFIG.exercise[val] ?? -1;

/** Ένα κλειδί ανά άσκηση (το καλύτερο), μοναδικά, ταξινομημένα: κανονική μορφή για το merge. */
function canonicalAwarded(keys) {
  const best = new Map();
  const out = new Set();
  for (const k of keys) {
    if (typeof k !== 'string' || !k) continue;
    const m = RE_EX.exec(k);
    if (m) {
      const cur = best.get(m[1]);
      if (!cur || exRank(m[2]) > exRank(cur)) best.set(m[1], m[2]);
    } else out.add(k);
  }
  for (const [id, val] of best) out.add(`ex:${id}=${val}`);
  return [...out].sort();
}

/** Καθαρίζει μία εγγραφή μαθήματος από ό,τι κι αν διαβάστηκε (αποθήκη ή import). */
function sanitizeLesson(raw) {
  const d = defaultLesson();
  if (!raw || typeof raw !== 'object') return d;
  d.placementPoints = raw.placementPoints === null || raw.placementPoints === undefined
    ? null : toInt(raw.placementPoints, 0, MASTERY_CONFIG.placement.max, null);
  d.placementSkipped = raw.placementSkipped === true;
  d.awarded = Array.isArray(raw.awarded) ? [...new Set(raw.awarded.filter((k) => typeof k === 'string' && k))] : [];
  d.seenVersion = toInt(raw.seenVersion, 0, Number.MAX_SAFE_INTEGER, 0);
  d.maxLevel = toInt(raw.maxLevel, 1, 3, 1);
  d.lastActivityAt = validIso(raw.lastActivityAt);
  if (raw.quiz && typeof raw.quiz === 'object') {
    for (const lvl of ['1', '2', '3']) {
      const q = raw.quiz[lvl];
      if (!q) continue;
      const total = toInt(q.total, 1, 10000, null);
      if (total === null) continue;
      const score = toInt(q.score, 0, total, 0);
      d.quiz[lvl] = { score, total };
    }
  }
  return d;
}

function mergeLesson(a, b) {
  const out = defaultLesson();
  const pa = a.placementPoints;
  const pb = b.placementPoints;
  out.placementPoints = pa === null ? pb : pb === null ? pa : Math.max(pa, pb);
  out.placementSkipped = a.placementSkipped || b.placementSkipped;
  out.awarded = canonicalAwarded([...a.awarded, ...b.awarded]);
  out.seenVersion = Math.max(a.seenVersion, b.seenVersion);
  out.maxLevel = Math.max(a.maxLevel, b.maxLevel);
  out.lastActivityAt = laterIso(a.lastActivityAt, b.lastActivityAt);
  for (const lvl of ['1', '2', '3']) {
    const qa = a.quiz[lvl];
    const qb = b.quiz[lvl];
    if (qa && qb) out.quiz[lvl] = { ...(quizBetter(qa, qb) ? qa : qb) };
    else if (qa || qb) out.quiz[lvl] = { ...(qa || qb) };
  }
  return out;
}

function sameLesson(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Ελέγχει ότι η αποθήκη δουλεύει. Επιστρέφει την αποθήκη ή null. */
function probeStorage(storage) {
  try {
    if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') return null;
    const t = '__vczh_probe__';
    storage.setItem(t, '1');
    storage.removeItem(t);
    return storage;
  } catch {
    // Γεμάτη αποθήκη: μπορεί ακόμα να διαβάζεται. Τη κρατάμε για ανάγνωση αν getItem δουλεύει.
    try { storage.getItem(STORAGE_KEY); return storage; } catch { return null; }
  }
}

// ---------- factory ----------

/**
 * Δημιουργεί ανεξάρτητη αποθήκη προόδου (για δοκιμές: δύο «συσκευές»).
 * @param {object} [opts]
 * @param {Storage|null} [opts.storage] αποθήκη τύπου localStorage (null = μόνο μνήμη)
 * @param {() => string} [opts.now] ρολόι, επιστρέφει ISO string
 * @param {boolean} [opts.listenStorageEvents] συγχρονισμός μεταξύ καρτελών (window 'storage')
 */
export function createProgressStore(opts = {}) {
  const storage = probeStorage(opts.storage === undefined ? null : opts.storage);
  const now = typeof opts.now === 'function' ? opts.now : () => new Date().toISOString();
  const listeners = new Set();
  let persistent = Boolean(storage);
  let data = load();

  function emptyData() {
    return { version: DATA_VERSION, lessons: {}, outbox: [], outboxSeq: 0, outboxOverflow: false };
  }

  function migrate(parsed) {
    // Μελλοντικά: if (parsed.version === 1) { ...μετατροπή σε 2... }
    const d = emptyData();
    if (!parsed || typeof parsed !== 'object') return d;
    if (parsed.lessons && typeof parsed.lessons === 'object') {
      for (const [id, rec] of Object.entries(parsed.lessons)) d.lessons[id] = sanitizeLesson(rec);
    }
    if (Array.isArray(parsed.outbox)) d.outbox = parsed.outbox.filter((e) => e && typeof e === 'object');
    d.outboxSeq = toInt(parsed.outboxSeq, 0, Number.MAX_SAFE_INTEGER, d.outbox.length);
    d.outboxOverflow = parsed.outboxOverflow === true;
    return d;
  }

  function load() {
    if (!storage) return emptyData();
    let text = null;
    try { text = storage.getItem(STORAGE_KEY); } catch { return emptyData(); }
    if (!text) return emptyData();
    try {
      return migrate(JSON.parse(text));
    } catch {
      // Χαλασμένο JSON: κρατάμε αντίγραφο για διάσωση και ξεκινάμε από άδειο.
      try { storage.setItem(`${STORAGE_KEY}.corrupt`, text); } catch { /* τίποτα */ }
      return emptyData();
    }
  }

  function save() {
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(data));
      persistent = true;
    } catch {
      persistent = false; // γεμάτη/κλειστή αποθήκη: συνεχίζουμε στη μνήμη
    }
  }

  function notify(event) {
    for (const fn of [...listeners]) {
      try { fn(event); } catch { /* ένας κακός listener δεν σπάει τους άλλους */ }
    }
  }

  function rec(id) {
    if (!data.lessons[id]) data.lessons[id] = defaultLesson();
    return data.lessons[id];
  }

  function enqueue(lessonId, op, args) {
    data.outboxSeq += 1;
    data.outbox.push({ seq: data.outboxSeq, at: now(), lessonId, op, args });
    if (data.outbox.length > MAX_OUTBOX) {
      data.outbox.splice(0, data.outbox.length - MAX_OUTBOX);
      data.outboxOverflow = true; // το sync πρέπει να στείλει όλη την κατάσταση (exportAll)
    }
  }

  /** Κοινή ροή για κάθε ενέργεια: εφαρμογή, lastActivityAt, outbox, αποθήκευση, ειδοποίηση. */
  function act(id, op, args, mutate) {
    if (typeof id !== 'string' || !id) return false;
    const r = rec(id);
    const changed = mutate(r) === true;
    r.lastActivityAt = laterIso(r.lastActivityAt, now());
    enqueue(id, op, args); // και χωρίς αλλαγή: το lastActivityAt άλλαξε
    save();
    notify({ lessonId: id, op, changed });
    return changed;
  }

  function publicState(r) {
    return {
      placementPoints: r.placementPoints,
      placementSkipped: r.placementSkipped,
      awarded: [...r.awarded],
      seenVersion: r.seenVersion,
      maxLevel: r.maxLevel,
      lastActivityAt: r.lastActivityAt,
    };
  }

  const api = {
    getLessonState(id) {
      return publicState(data.lessons[id] || defaultLesson());
    },

    getAllStates() {
      const out = {};
      for (const [id, r] of Object.entries(data.lessons)) out[id] = publicState(r);
      return out;
    },

    /**
     * Πρώτη είσοδος σε μάθημα: αν δεν έχει ξεκινήσει, seenVersion = τρέχουσα έκδοση (οι παλιές
     * ενημερώσεις δεν τιμωρούν νέο χρήστη). Αν έχει ήδη ξεκινήσει, ΔΕΝ αγγίζει το seenVersion.
     * Επιστρέφει true αν ήταν η πρώτη φορά.
     */
    startLesson(id, currentVersion) {
      return act(id, 'start', [currentVersion], (r) => {
        if (isStarted(r)) return false;
        r.seenVersion = Math.max(r.seenVersion, toInt(currentVersion, 0, Number.MAX_SAFE_INTEGER, 0));
        return true;
      });
    },

    /** Αποτέλεσμα τεστ κατάταξης (null = «Ξεκινάω από το μηδέν»). Μετράει μόνο η πρώτη φορά. */
    recordPlacement(id, points) {
      return act(id, 'placement', [points], (r) => {
        if (r.placementPoints !== null || r.placementSkipped) return false;
        if (points === null || points === undefined) { r.placementSkipped = true; return true; }
        const p = toInt(points, 0, MASTERY_CONFIG.placement.max, null);
        if (p === null) return false;
        r.placementPoints = p;
        return true;
      });
    },

    /** Προσθέτει κλειδί awarded (§6.6), μία φορά. Για άσκηση δέχεται μόνο την πρώτη αυτοαξιολόγηση. */
    award(id, key) {
      if (typeof key !== 'string' || !key) return false;
      return act(id, 'award', [key], (r) => {
        if (r.awarded.includes(key)) return false;
        const m = RE_EX.exec(key);
        if (m && r.awarded.some((k) => k.startsWith(`ex:${m[1]}=`))) return false;
        r.awarded.push(key);
        return true;
      });
    },

    setMaxLevel(id, level) {
      return act(id, 'maxLevel', [level], (r) => {
        const l = toInt(level, 1, 3, 1);
        if (l <= r.maxLevel) return false;
        r.maxLevel = l;
        return true;
      });
    },

    /** «Τι νέο» διαβάστηκε: seenVersion = max(τρέχον, version) → οι ποινές φεύγουν. */
    markSeen(id, version) {
      return act(id, 'seen', [version], (r) => {
        const v = toInt(version, 0, Number.MAX_SAFE_INTEGER, 0);
        if (v <= r.seenVersion) return false;
        r.seenVersion = v;
        return true;
      });
    },

    /** Κρατά το καλύτερο σκορ quiz ανά επίπεδο. */
    recordQuiz(id, level, score, total) {
      return act(id, 'quiz', [level, score, total], (r) => {
        const lvl = String(toInt(level, 1, 3, 1));
        const t = toInt(total, 1, 10000, null);
        if (t === null) return false;
        const cand = { score: toInt(score, 0, t, 0), total: t };
        if (!quizBetter(cand, r.quiz[lvl] || null)) return false;
        r.quiz[lvl] = cand;
        return true;
      });
    },

    /** → { score, total } ή null */
    getQuizBest(id, level) {
      const q = data.lessons[id] && data.lessons[id].quiz[String(level)];
      return q ? { ...q } : null;
    },

    subscribe(fn) {
      if (typeof fn !== 'function') return () => {};
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    getOutbox() {
      return data.outbox.map((e) => ({ ...e, args: Array.isArray(e.args) ? [...e.args] : e.args }));
    },

    /** Σβήνει τις πρώτες `upToIndex` εγγραφές (αποκλειστικό όριο). Χωρίς όρισμα: όλες. */
    clearOutbox(upToIndex) {
      const n = upToIndex === undefined ? data.outbox.length : toInt(upToIndex, 0, data.outbox.length, 0);
      if (n <= 0) return;
      data.outbox.splice(0, n);
      if (data.outbox.length === 0) data.outboxOverflow = false;
      save();
    },

    /** true αν χάθηκαν εγγραφές outbox (όριο MAX_OUTBOX): το sync στέλνει όλο το exportAll(). */
    isOutboxOverflow() {
      return data.outboxOverflow;
    },

    /** Αντίγραφο όλης της προόδου για συγχρονισμό/backup: { version, lessons: { id: {..., quiz} } }. */
    exportAll() {
      return JSON.parse(JSON.stringify({ version: DATA_VERSION, lessons: data.lessons }));
    },

    /**
     * Merge προς τα πάνω (§8): max placement/maxLevel/seenVersion, ένωση awarded (μία αυτοαξιολόγηση ανά
     * άσκηση: η καλύτερη), πιο πρόσφατο lastActivityAt, OR placementSkipped, καλύτερο σκορ quiz.
     * Δεν γράφει στο outbox. Επιστρέφει πόσα μαθήματα άλλαξαν.
     */
    importMerge(incoming) {
      if (!incoming || typeof incoming !== 'object' || !incoming.lessons || typeof incoming.lessons !== 'object') return 0;
      let changedCount = 0;
      for (const [id, raw] of Object.entries(incoming.lessons)) {
        if (typeof id !== 'string' || !id) continue;
        const mine = sanitizeLesson(data.lessons[id]);
        const merged = mergeLesson(mine, sanitizeLesson(raw));
        if (!data.lessons[id] || !sameLesson(sanitizeLesson(data.lessons[id]), merged)) {
          data.lessons[id] = merged;
          changedCount += 1;
        }
      }
      if (changedCount) {
        save();
        notify({ lessonId: null, op: 'import', changed: true });
      }
      return changedCount;
    },

    /** Αν η πρόοδος γράφεται στην αποθήκη (false = μόνο μνήμη, π.χ. γεμάτο localStorage). */
    isPersistent() {
      return persistent;
    },

    /** Ξαναδιαβάζει την αποθήκη (π.χ. αλλαγή από άλλη καρτέλα) και ειδοποιεί. */
    reload() {
      data = load();
      notify({ lessonId: null, op: 'reload', changed: true });
    },
  };

  if (opts.listenStorageEvents && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('storage', (e) => { if (e.key === STORAGE_KEY) api.reload(); });
  }

  return api;
}

// ---------- προεπιλεγμένη αποθήκη (localStorage του browser) ----------

let defaultStore = null;

function store() {
  if (!defaultStore) {
    let ls = null;
    try { ls = typeof window !== 'undefined' ? window.localStorage : null; } catch { ls = null; }
    defaultStore = createProgressStore({ storage: ls, listenStorageEvents: true });
  }
  return defaultStore;
}

export const getLessonState = (id) => store().getLessonState(id);
export const getAllStates = () => store().getAllStates();
export const startLesson = (id, currentVersion) => store().startLesson(id, currentVersion);
export const recordPlacement = (id, points) => store().recordPlacement(id, points);
export const award = (id, key) => store().award(id, key);
export const setMaxLevel = (id, level) => store().setMaxLevel(id, level);
export const markSeen = (id, version) => store().markSeen(id, version);
export const recordQuiz = (id, level, score, total) => store().recordQuiz(id, level, score, total);
export const getQuizBest = (id, level) => store().getQuizBest(id, level);
export const subscribe = (fn) => store().subscribe(fn);
export const getOutbox = () => store().getOutbox();
export const clearOutbox = (upToIndex) => store().clearOutbox(upToIndex);
export const isOutboxOverflow = () => store().isOutboxOverflow();
export const exportAll = () => store().exportAll();
export const importMerge = (data) => store().importMerge(data);
export const isPersistent = () => store().isPersistent();
