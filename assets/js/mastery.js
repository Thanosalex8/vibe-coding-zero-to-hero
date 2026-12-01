// mastery.js — μηχανή Zero→Hero (CLAUDE.md §6.5, συμβόλαιο §6.6).
//
// Καθαρές συναρτήσεις, χωρίς DOM, χωρίς Date, χωρίς αποθήκευση. Παίρνουν τα «ακατέργαστα» στοιχεία
// (progress.js → getLessonState) και την εγγραφή του catalog (version + updates) και υπολογίζουν
// πόντους/σκαλί. Τίποτα από αυτά δεν αποθηκεύεται (§8): έτσι ο συγχρονισμός δεν συγκρούεται ποτέ.
//
// ΚΑΜΙΑ πτώση λόγω χρόνου: το lastActivityAt δεν διαβάζεται καν για τον υπολογισμό.
//
// Αποφάσεις ερμηνείας (εκεί που το §6.5 αφήνει περιθώριο) — όλες ρυθμίζονται από το MASTERY_CONFIG:
//  1. Σειρά υπολογισμού: rawPoints (άθροισμα χωρίς οροφή) → οροφή 100 ή 84 (χωρίς read-3 + mission)
//     → αφαίρεση ποινών → οροφή 84 αν υπάρχει αδιάβαστη major → κατώτατο 0.
//     Έτσι: 100 πόντοι + μία αδιάβαστη minor = 95 (οι πόντοι πάνω από την οροφή δεν «απορροφούν» ποινές).
//  2. `penalty` = ονομαστικό άθροισμα ποινών (5 ανά minor, 15 ανά major), όχι η πραγματική απώλεια μετά τις οροφές.
//  3. Ενημέρωση με άγνωστη σημασία (`importance`) μετράει ως minor.
//  4. `heroLocked` = true όταν ισχύει οροφή 84 (λείπει read-3 ή mission, ή υπάρχει αδιάβαστη major).
//  5. `suggestedLevel` από τους τρέχοντες πόντους, με τα όρια του τεστ κατάταξης (<20 → 1, 20–59 → 2, ≥60 → 3).
//  6. `started` = έκανε/παρέλειψε το τεστ, ή έχει έστω ένα awarded, ή έχει lastActivityAt, ή seenVersion > 0.
//  7. Για άσκηση μετράει μόνο το ΠΡΩΤΟ κλειδί `ex:<id>=...` του πίνακα (το progress.js δεν δέχεται δεύτερο·
//     στο merge κρατά την καλύτερη αυτοαξιολόγηση, ώστε ο πίνακας να έχει πάντα ένα κλειδί ανά άσκηση).
//  8. Κλειδιά `rv:<version>-<i>` μετράνε +5 ακόμα κι αν η έκδοση δεν υπάρχει (πια) στο catalog.

export const MASTERY_CONFIG = Object.freeze({
  // Σκαλιά: ελάχιστοι πόντοι για να μπεις στο καθένα.
  stages: Object.freeze([
    Object.freeze({ key: 'zero', label: 'Zero', min: 0 }),
    Object.freeze({ key: 'beginner', label: 'Αρχάριος', min: 20 }),
    Object.freeze({ key: 'basics', label: 'Ξέρω τα βασικά', min: 40 }),
    Object.freeze({ key: 'capable', label: 'Ικανός', min: 60 }),
    Object.freeze({ key: 'hero', label: 'Hero', min: 85 }),
  ]),
  // Τεστ κατάταξης: πόντοι ανά σωστή ερώτηση κάθε επιπέδου, και μέγιστο.
  placement: Object.freeze({ perLevel: Object.freeze({ 1: 10, 2: 15, 3: 20 }), max: 60 }),
  // Προτεινόμενο επίπεδο ανοίγματος: <20 → 1, 20–59 → 2, ≥60 → 3.
  suggestedLevel: Object.freeze({ level2From: 20, level3From: 60 }),
  // Πόντοι ανά στοιχείο (μία φορά το καθένα).
  read: Object.freeze({ 1: 5, 2: 10, 3: 10 }),
  quiz: 5,
  exercise: Object.freeze({ got: 5, partial: 3, no: 1 }),
  mission: 15,
  review: 5,
  // Ποινές ανά αδιάβαστη ενημέρωση (άγνωστη σημασία = minor).
  penalty: Object.freeze({ minor: 5, major: 15 }),
  // Οροφές / όρια.
  maxPoints: 100,
  minPoints: 0,
  nonHeroCap: 84, // χωρίς read-3 + mission, ή με αδιάβαστη major
  heroRequires: Object.freeze(['read-3', 'mission']),
  completedFrom: 60, // «Ολοκληρωμένο» = σκαλί Ικανός ή πάνω
});

export const STAGES = MASTERY_CONFIG.stages;

const RE_READ = /^read-([123])$/;
const RE_QUIZ = /^q:l[123]-\d+$/;
const RE_EX = /^ex:([^=\s]+)=(got|partial|no)$/;
const RE_REVIEW = /^rv:\d+-\d+$/;

/** Σκαλί για δεδομένους πόντους → αντικείμενο του STAGES. */
export function stageFor(points) {
  let s = STAGES[0];
  for (const st of STAGES) if (points >= st.min) s = st;
  return s;
}

/** Πόντοι τεστ κατάταξης. answers = [{ level: 1|2|3, correct: bool }] → 0..60. */
export function placementScore(answers) {
  const cfg = MASTERY_CONFIG.placement;
  let sum = 0;
  for (const a of Array.isArray(answers) ? answers : []) {
    if (a && a.correct === true) sum += cfg.perLevel[a.level] || 0;
  }
  return Math.min(sum, cfg.max);
}

/** Πόντοι από τα κλειδιά awarded (§6.6). Άγνωστα αγνοούνται, διπλά μετράνε μία φορά. */
export function awardedPoints(awarded) {
  const C = MASTERY_CONFIG;
  const seen = new Set();
  const exSeen = new Set();
  let sum = 0;
  for (const key of Array.isArray(awarded) ? awarded : []) {
    if (typeof key !== 'string' || seen.has(key)) continue;
    seen.add(key);
    let m;
    if ((m = RE_READ.exec(key))) sum += C.read[m[1]] || 0;
    else if (RE_QUIZ.test(key)) sum += C.quiz;
    else if ((m = RE_EX.exec(key))) {
      if (exSeen.has(m[1])) continue; // μετράει μόνο η πρώτη αυτοαξιολόγηση
      exSeen.add(m[1]);
      sum += C.exercise[m[2]] || 0;
    } else if (key === 'mission') sum += C.mission;
    else if (RE_REVIEW.test(key)) sum += C.review;
  }
  return sum;
}

/** Ξεκίνησε το μάθημα; (ίδιος ορισμός με το progress.js → startLesson) */
export function isStarted(state) {
  const s = state || {};
  return (
    (s.placementPoints !== null && s.placementPoints !== undefined) ||
    s.placementSkipped === true ||
    (Array.isArray(s.awarded) && s.awarded.length > 0) ||
    Boolean(s.lastActivityAt) ||
    (Number(s.seenVersion) || 0) > 0
  );
}

/**
 * Υπολογισμός για ένα μάθημα.
 * @param state ακατέργαστη κατάσταση (progress.getLessonState)
 * @param catalogEntry εγγραφή catalog ({ version, updates: [{version, importance}] }) ή null
 */
export function computeLesson(state, catalogEntry) {
  const C = MASTERY_CONFIG;
  const s = state || {};
  const awarded = Array.isArray(s.awarded) ? s.awarded : [];
  const placement = Math.max(0, Math.min(Number(s.placementPoints) || 0, C.placement.max));
  const rawPoints = placement + awardedPoints(awarded);
  const started = isStarted(s);

  const seenVersion = Number(s.seenVersion) || 0;
  const updates = Array.isArray(catalogEntry && catalogEntry.updates) ? catalogEntry.updates : [];
  const unseenUpdates = updates
    .filter((u) => u && Number(u.version) > seenVersion)
    .map((u) => ({ version: Number(u.version), importance: u.importance === 'major' ? 'major' : 'minor' }))
    .sort((a, b) => a.version - b.version);

  // Ποινές μόνο σε μαθήματα που έχεις ξεκινήσει.
  const penalized = started ? unseenUpdates : [];
  const penalty = penalized.reduce((t, u) => t + (C.penalty[u.importance] || 0), 0);
  const hasUnseenMajor = penalized.some((u) => u.importance === 'major');

  const heroEligible = C.heroRequires.every((k) => awarded.includes(k));
  let points = Math.min(rawPoints, heroEligible ? C.maxPoints : C.nonHeroCap);
  points -= penalty;
  if (hasUnseenMajor) points = Math.min(points, C.nonHeroCap);
  points = Math.max(C.minPoints, Math.min(points, C.maxPoints));

  const sl = C.suggestedLevel;
  return {
    points,
    rawPoints,
    stage: stageFor(points),
    started,
    completed: points >= C.completedFrom,
    penalty,
    unseenUpdates,
    heroLocked: !heroEligible || hasUnseenMajor,
    suggestedLevel: points >= sl.level3From ? 3 : points >= sl.level2From ? 2 : 1,
  };
}

/**
 * Σύνοψη για ενότητα ή όλη την εφαρμογή.
 * @param entries εγγραφές catalog (θέματα + εισαγωγικά)
 * @param getState (id) → ακατέργαστη κατάσταση
 */
export function summarize(entries, getState) {
  const list = Array.isArray(entries) ? entries.filter(Boolean) : [];
  let sum = 0;
  let completedCount = 0;
  for (const e of list) {
    const r = computeLesson(typeof getState === 'function' ? getState(e.id) : null, e);
    sum += r.points;
    if (r.completed) completedCount += 1;
  }
  const avgPoints = list.length ? Math.round(sum / list.length) : 0;
  return { avgPoints, stage: stageFor(avgPoints), completedCount, total: list.length };
}
