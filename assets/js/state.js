// state.js — ΤΟ ΜΟΝΑΔΙΚΟ σημείο όπου τα views μιλούν με την πρόοδο (progress.js) και τη μηχανή Zero→Hero (mastery.js).
// Τα δύο modules (βήμα 1.4, API του CLAUDE.md §6.6) φορτώνονται δυναμικά. Αν λείπουν ή αποτύχουν,
// δίνουμε ουδέτερες τιμές (0 πόντοι, Zero), ώστε η εφαρμογή να δουλεύει πριν και μετά το 1.4.

// Ουδέτερα σκαλιά (ίδια ονόματα με το §6.5). Αν φορτωθεί το mastery.js, χρησιμοποιούνται τα δικά του STAGES.
const FALLBACK_STAGES = [
  { key: 'zero', label: 'Zero', min: 0 },
  { key: 'beginner', label: 'Αρχάριος', min: 20 },
  { key: 'basics', label: 'Ξέρω τα βασικά', min: 40 },
  { key: 'capable', label: 'Ικανός', min: 60 },
  { key: 'hero', label: 'Hero', min: 85 },
];

let progress = null; // module progress.js ή null
let mastery = null;  // module mastery.js ή null
let loadPromise = null;

/** Φορτώνει (μία φορά) progress.js + mastery.js. Δεν πετάει ποτέ. */
export function initState() {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const [p, m] = await Promise.all([import('./progress.js'), import('./mastery.js')]);
        if (typeof p.getLessonState === 'function' && typeof m.computeLesson === 'function') {
          progress = p;
          mastery = m;
        }
      } catch (err) {
        // Αναμενόμενο πριν από το βήμα 1.4: δουλεύουμε με ουδέτερες τιμές.
        progress = null;
        mastery = null;
      }
      return isEngineReady();
    })();
  }
  return loadPromise;
}

export function isEngineReady() {
  return Boolean(progress && mastery);
}

export function getStages() {
  const s = mastery && Array.isArray(mastery.STAGES) && mastery.STAGES.length ? mastery.STAGES : FALLBACK_STAGES;
  return s;
}

/** Κανονικοποιεί ό,τι επιστρέφει το mastery για σκαλί (αντικείμενο ή key) σε { key, label, index }. */
export function normalizeStage(stage, points = 0) {
  const stages = getStages();
  let idx = -1;
  if (stage && typeof stage === 'object') {
    idx = stages.findIndex((s) => s.key === stage.key);
    if (idx < 0 && stage.label) idx = stages.findIndex((s) => s.label === stage.label);
  } else if (typeof stage === 'string') {
    idx = stages.findIndex((s) => s.key === stage || s.label === stage);
  }
  if (idx < 0) {
    // από τους πόντους
    idx = 0;
    stages.forEach((s, i) => { if ((points || 0) >= (s.min ?? 0)) idx = i; });
  }
  const s = stages[idx] || FALLBACK_STAGES[0];
  return { key: s.key, label: s.label, index: Math.min(idx, 4) };
}

function neutralLessonState() {
  return { placementPoints: null, placementSkipped: false, awarded: [], seenVersion: 0, maxLevel: 1, lastActivityAt: null };
}

function neutralLesson() {
  return {
    points: 0, rawPoints: 0, stage: normalizeStage(null, 0), started: false, completed: false,
    penalty: 0, unseenUpdates: [], heroLocked: false, suggestedLevel: 1, maxLevel: 1,
  };
}

/** Ακατέργαστη κατάσταση μαθήματος (§6.6), ή ουδέτερη. */
export function getLessonState(id) {
  if (!progress) return neutralLessonState();
  try { return { ...neutralLessonState(), ...progress.getLessonState(id) }; } catch { return neutralLessonState(); }
}

/** Υπολογισμένη εικόνα μαθήματος: πόντοι, σκαλί, completed, αδιάβαστες ενημερώσεις, maxLevel. */
export function lessonInfo(entry) {
  if (!isEngineReady()) return neutralLesson();
  try {
    const st = getLessonState(entry.id);
    const r = mastery.computeLesson(st, entry) || {};
    const points = Number(r.points) || 0;
    return {
      ...neutralLesson(),
      ...r,
      points,
      stage: normalizeStage(r.stage, points),
      unseenUpdates: Array.isArray(r.unseenUpdates) ? r.unseenUpdates : [],
      maxLevel: st.maxLevel || 1,
    };
  } catch {
    return neutralLesson();
  }
}

/** Όλα τα μαθήματα μιας ενότητας (εισαγωγικό πρώτο, μετά θέματα κατά order). */
export function sectionEntries(section) {
  const topics = [...(section.topics || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return section.intro ? [section.intro, ...topics] : topics;
}

/** Σύνοψη για ενότητα ή όλη την εφαρμογή: { avgPoints, stage, completedCount, total }. */
export function summary(entries) {
  const neutral = { avgPoints: 0, stage: normalizeStage(null, 0), completedCount: 0, total: entries.length };
  if (!isEngineReady() || typeof mastery.summarize !== 'function') return neutral;
  try {
    const r = mastery.summarize(entries, (id) => getLessonState(id)) || {};
    const avg = Number(r.avgPoints) || 0;
    return {
      avgPoints: avg,
      stage: normalizeStage(r.stage, avg),
      completedCount: Number(r.completedCount) || 0,
      total: Number(r.total) || entries.length,
    };
  } catch {
    return neutral;
  }
}

/** Ειδοποίηση σε αλλαγή προόδου. Επιστρέφει unsubscribe. */
export function subscribe(fn) {
  if (!progress || typeof progress.subscribe !== 'function') return () => {};
  try { return progress.subscribe(fn) || (() => {}); } catch { return () => {}; }
}

/** Πρόσβαση στα modules για τα επόμενα βήματα (1.3/1.5): null αν δεν έχουν φορτωθεί. */
export function engine() {
  return { progress, mastery };
}

// ---------- Ενέργειες προόδου (βήμα 1.3/1.4, σελίδα μαθήματος) ----------
// Λεπτά περιτυλίγματα του progress.js / mastery.js. Χωρίς engine → no-op (επιστρέφουν false/null).

function call(mod, name, ...args) {
  if (!mod || typeof mod[name] !== 'function') return undefined;
  try { return mod[name](...args); } catch (err) { console.warn(`[state] ${name}:`, err); return undefined; }
}

/** Πρώτη είσοδος: seenVersion = τρέχουσα έκδοση (ο νέος χρήστης δεν τιμωρείται για παλιές ενημερώσεις). */
export const startLesson = (id, version) => call(progress, 'startLesson', id, version) === true;
/** points: number ή null (= «Ξεκινάω από το μηδέν»). */
export const recordPlacement = (id, points) => call(progress, 'recordPlacement', id, points) === true;
export const award = (id, key) => call(progress, 'award', id, key) === true;
export const setMaxLevel = (id, level) => call(progress, 'setMaxLevel', id, level) === true;
export const markSeen = (id, version) => call(progress, 'markSeen', id, version) === true;
export const recordQuiz = (id, level, score, total) => call(progress, 'recordQuiz', id, level, score, total) === true;
export const getQuizBest = (id, level) => call(progress, 'getQuizBest', id, level) || null;

/** Πόντοι τεστ κατάταξης από answers = [{ level, correct }]. */
export function placementScore(answers) {
  const r = call(mastery, 'placementScore', answers);
  return Number.isFinite(r) ? r : 0;
}

/** Προτεινόμενο επίπεδο για δεδομένους πόντους τεστ (όρια του mastery.js: <20 → 1, 20–59 → 2, ≥60 → 3). */
export function suggestedLevelFor(placementPoints) {
  const r = call(mastery, 'computeLesson',
    { placementPoints: placementPoints ?? null, placementSkipped: false, awarded: [], seenVersion: 0, maxLevel: 1, lastActivityAt: null },
    null);
  return r && [1, 2, 3].includes(r.suggestedLevel) ? r.suggestedLevel : 1;
}
