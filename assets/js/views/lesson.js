// views/lesson.js — σελίδα μαθήματος (CLAUDE.md §6.2–§6.5, PLAN 1.3/1.4).
// Ροή: «Έρχεται σύντομα» (status ≠ ready) · φόρτωση content/<section>/<slug>.json · κεφαλίδα με Zero→Hero
// (ζωντανή μέσω subscribe) · «Τι νέο σε αυτό το μάθημα» · τεστ κατάταξης στην πρώτη είσοδο · τρία επίπεδα.
// Όλη η πρόοδος περνά από το state.js (progress.js/mastery.js). Η διαδρομή ΔΕΝ είναι «live» στον router:
// δεν ξαναζωγραφίζεται σε κάθε πόντο, ώστε να μη χάνονται απαντήσεις/πεδία· ενημερώνουμε μόνο ό,τι αλλάζει.
import { h, importanceTag, stageBadge } from '../dom.js';
import { inline, renderBlocks, renderBlock, safeUrl } from '../render.js';
import * as S from '../state.js';
import { lessonHref } from './section.js';

const FIXTURE_URL = 'tools/fixtures/sample-lesson.json';

const LEVEL_NAMES = { 1: 'Από το μηδέν', 2: 'Κανονικό', 3: 'Αναλυτικό' };
const POINTS = [
  ['whatIs', 'Τι είναι'],
  ['whenNeeded', 'Πότε το χρειάζεσαι'],
  ['tellCode', 'Τι λες στο Code'],
  ['check', 'Τι ελέγχεις'],
];
const L3_PARTS = [
  ['pitfalls', 'Παγίδες'],
  ['agentMistakes', 'Τι κάνουν λάθος οι agents'],
  ['bestPractices', 'Καλές πρακτικές'],
];
const EX_TYPES = {
  architecture: 'Αρχιτεκτονική',
  prompt: 'Γράψε το prompt',
  'find-bug': 'Βρες το πρόβλημα',
  'ask-agent': 'Τι ρωτάς τον agent',
  predict: 'Τι θα τυπώσει;',
};
const DIFFICULTY = { 1: 'Εύκολη', 2: 'Μέτρια', 3: 'Δύσκολη' };
const SELF = [
  ['got', 'Το είχα'],
  ['partial', 'Περίπου'],
  ['no', 'Όχι'],
];

// ---------- Είσοδοι από τον router ----------

/** #/l/<sectionId>/<slug> */
export async function render({ catalog, params }) {
  const section = catalog.sections.find((s) => s.id === params.sectionId);
  if (!section) return null;
  const id = `${params.sectionId}/${params.slug}`;
  const isIntro = params.slug === '_intro';
  const entry = isIntro ? section.intro : (section.topics || []).find((t) => t.id === id);
  if (!entry || entry.id !== id) return null;

  if (entry.status !== 'ready') {
    return h('div', { class: 'view-lesson' },
      breadcrumb(section),
      h('header', { class: 'lesson-head' },
        h('h1', { class: 'page-title' }, entry.title),
        importanceTag(isIntro ? 'intro' : entry.importance)),
      h('div', { class: 'coming-soon' },
        h('div', { class: 'coming-soon__title' }, 'Έρχεται σύντομα'),
        h('p', null, 'Το μάθημα αυτό γράφεται. Δες στο μεταξύ τα υπόλοιπα της ενότητας.'),
        h('a', { class: 'btn', href: `#/s/${encodeURIComponent(section.id)}` }, 'Πίσω στην ενότητα')));
  }

  let lesson;
  try {
    lesson = await fetchJson(`content/${encodeURIComponent(section.id)}/${encodeURIComponent(params.slug)}.json`);
  } catch (err) {
    console.error(err);
    return loadError(section, entry.title);
  }
  return lessonPage({ catalog, section, entry, lesson });
}

/**
 * ΠΡΟΣΩΡΙΝΟ (μόνο localhost): #/fixture φορτώνει το tools/fixtures/sample-lesson.json.
 * #/fixture?intro → το ίδιο σαν εισαγωγικό, με δοκιμαστικό χάρτη ενότητας (sectionMap) στη μνήμη.
 */
export async function renderFixture({ catalog, query }) {
  let lesson;
  try {
    lesson = await fetchJson(FIXTURE_URL);
  } catch (err) {
    console.error(err);
    return h('div', { class: 'error-box', role: 'alert' }, h('p', null, 'Δεν φόρτωσε το fixture.'));
  }
  const sectionId = String(lesson.id || '').split('/')[0];
  const section = catalog.sections.find((s) => s.id === sectionId) || catalog.sections[0];
  if (query && query.has('intro')) {
    lesson = { ...lesson, kind: 'intro', levels: lesson.levels.map((lv) => ({ ...lv })) };
    lesson.levels[0].sectionMap = (section.topics || []).slice(0, 5).map((t, i) => ({
      id: t.id,
      role: i === 0 ? 'Από εδώ ξεκινάς: τι είναι ένα πρόγραμμα (δοκιμαστικό κείμενο).' : `Τι ρόλο παίζει το «${t.title}» στην ενότητα (δοκιμαστικό κείμενο).`,
    }));
  }
  const entry = {
    id: lesson.id,
    title: lesson.title,
    importance: lesson.importance,
    status: 'ready',
    version: lesson.version,
    updates: (lesson.updates || []).map((u) => ({ version: u.version, importance: u.importance })),
  };
  return lessonPage({ catalog, section, entry, lesson });
}

// ---------- Βοηθητικά ----------

async function fetchJson(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

function breadcrumb(section) {
  return h('p', { class: 'breadcrumb' }, h('a', { href: `#/s/${encodeURIComponent(section.id)}` }, `← ${section.title}`));
}

function loadError(section, title) {
  return h('div', { class: 'view-lesson' },
    breadcrumb(section),
    h('h1', { class: 'page-title' }, title),
    h('div', { class: 'error-box', role: 'alert' },
      h('p', null, 'Δεν φόρτωσε το μάθημα. Έλεγξε τη σύνδεσή σου.'),
      h('button', {
        type: 'button', class: 'btn btn--primary',
        onclick: () => window.dispatchEvent(new HashChangeEvent('hashchange')),
      }, 'Δοκίμασε ξανά')));
}

function part(title, content, cls) {
  const body = Array.isArray(content) ? content : [content];
  if (!body.filter(Boolean).length) return null;
  return h('div', { class: cls ? `part ${cls}` : 'part' }, h('h3', { class: 'part__title' }, title), ...body);
}

// ---------- Η σελίδα ----------

function lessonPage({ catalog, section, entry, lesson }) {
  const id = entry.id;
  const version = Number(entry.version) || Number(lesson.version) || 1;
  const isIntro = lesson.kind === 'intro' || /\/_intro$/.test(id);

  // seenVersion ΠΡΙΝ ανοίξει η σελίδα (για τα σήματα «Νέο»). Νέος χρήστης = έχει δει την τρέχουσα έκδοση.
  const before = S.lessonInfo(entry);
  const seenBefore = before.started ? (Number(S.getLessonState(id).seenVersion) || 0) : version;
  // Πρώτη είσοδος: ΠΡΙΝ από κάθε award/recordPlacement/setMaxLevel (αλλιώς τιμωρείται για παλιές ενημερώσεις).
  if (!before.started) S.startLesson(id, version);

  const blockCtx = { seenVersion: seenBefore };
  const firstTry = new Map(); // κλειδί πόντων → σωστή με την πρώτη (μόνο για αυτή την προβολή)
  const observers = [];
  let left = false;

  const root = h('div', { class: 'view-lesson' });
  const toastEl = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });

  const awarded = () => S.getLessonState(id).awarded || [];
  const has = (key) => awarded().includes(key);
  const awardOnce = (key) => { if (!has(key)) S.award(id, key); };

  // ----- Κεφαλίδα (Zero → Hero) -----
  const stageBox = h('div', { class: 'lesson-stage' });
  let lastPoints = null;
  let toastTimer = null;

  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2200);
  }

  function paintHeader() {
    const info = S.lessonInfo(entry);
    const pts = Math.round(info.points);
    if (lastPoints !== null && pts !== lastPoints) {
      const d = pts - lastPoints;
      toast(d > 0 ? `+${d} πόντοι · ${info.stage.label}` : `${d} πόντοι`);
    }
    lastPoints = pts;
    const stages = S.getStages();
    const next = stages.find((s) => (s.min ?? 0) > pts);
    const notes = [];
    if (info.unseenUpdates.length && info.penalty > 0) {
      notes.push(h('p', { class: 'lesson-stage__note lesson-stage__note--warn' },
        `Το μάθημα άλλαξε: −${info.penalty} πόντοι μέχρι να δεις τι νέο. `,
        h('button', { type: 'button', class: 'link-btn', onclick: () => openWhatsNew() }, 'Δες τι άλλαξε')));
    }
    if (info.heroLocked && pts >= 60 && !info.unseenUpdates.some((u) => u.importance === 'major')) {
      notes.push(h('p', { class: 'lesson-stage__note' }, 'Για Hero: διάβασε το επίπεδο 3 ως το τέλος και ολοκλήρωσε την αποστολή.'));
    }
    stageBox.replaceChildren(
      h('div', { class: 'lesson-stage__row' },
        h('span', { class: 'lesson-stage__label' }, 'Zero → Hero'),
        stageBadge(info.stage, pts)),
      h('div', {
        class: 'progress__bar lesson-stage__bar', role: 'progressbar',
        'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pts, 'aria-label': `${pts} από 100 πόντους`,
      }, h('div', { class: 'progress__fill', dataset: { stage: String(info.stage.index) }, style: { width: `${Math.max(0, Math.min(100, pts))}%` } })),
      h('div', { class: 'lesson-stage__next' },
        next ? `Επόμενο σκαλί: ${next.label} στους ${next.min}` : 'Είσαι στο ψηλότερο σκαλί.'),
      ...notes);
  }

  // ----- «Τι νέο σε αυτό το μάθημα» -----
  let whatsNew = null;
  function openWhatsNew() {
    if (!whatsNew) return;
    whatsNew.open = true;
    whatsNew.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function questionCard(q, onAnswer) {
    let answered = false;
    const feedback = h('div', { class: 'qcard__feedback', 'aria-live': 'polite' });
    const opts = (q.options || []).map((opt, j) => h('button', {
      type: 'button', class: 'qcard__opt', onclick: () => choose(j),
    }, h('span', { class: 'qcard__letter', 'aria-hidden': 'true' }, String.fromCharCode(913 + j)), h('span', null, inline(opt))));
    function choose(j) {
      if (answered) return;
      answered = true;
      const ok = j === q.correct;
      opts.forEach((b, k) => {
        b.disabled = true;
        if (k === q.correct) b.classList.add('is-right');
        else if (k === j) b.classList.add('is-wrong');
        if (k === j) b.setAttribute('aria-pressed', 'true');
      });
      feedback.replaceChildren(
        h('p', { class: ok ? 'qcard__verdict is-right' : 'qcard__verdict is-wrong' },
          ok ? '✓ Σωστό' : '✗ Όχι ακριβώς. Η σωστή απάντηση είναι σημειωμένη με πράσινο.'),
        q.explanation ? h('p', { class: 'qcard__expl' }, inline(q.explanation)) : null);
      onAnswer?.(ok);
    }
    function reset() {
      answered = false;
      opts.forEach((b) => { b.disabled = false; b.classList.remove('is-right', 'is-wrong'); b.removeAttribute('aria-pressed'); });
      feedback.replaceChildren();
    }
    const el = h('div', { class: 'qcard' },
      h('p', { class: 'qcard__q' }, inline(q.q)),
      h('div', { class: 'qcard__opts', role: 'group', 'aria-label': 'Επιλογές' }, opts),
      feedback);
    return { el, reset };
  }

  /** Πόντοι μόνο αν η ΠΡΩΤΗ προσπάθεια είναι σωστή. Η αποτυχημένη πρώτη αποθηκεύεται ως `qx:`/`rvx:` (§6.6)
   *  και μένει «χαμένη» και μετά από reload. */
  function firstTryAward(key, ok) {
    if (firstTry.has(key)) return;
    const missKey = key.replace(/^q:/, 'qx:').replace(/^rv:/, 'rvx:');
    if (has(missKey)) { firstTry.set(key, false); return; } // χαμένη πρώτη προσπάθεια από παλιότερη επίσκεψη
    firstTry.set(key, ok);
    if (ok) awardOnce(key);
    else awardOnce(missKey);
  }

  function buildWhatsNew() {
    const updates = Array.isArray(lesson.updates) ? lesson.updates.filter((u) => u && Number.isFinite(Number(u.version))) : [];
    if (!updates.length) return null;
    const seen = Number(S.getLessonState(id).seenVersion) || 0;
    const isUnread = (u) => Number(u.version) > seen;
    updates.sort((a, b) => (isUnread(b) - isUnread(a)) || (Number(b.version) - Number(a.version)));
    const unreadCount = updates.filter(isUnread).length;

    const countBadge = unreadCount ? h('span', { class: 'badge-fresh' }, `${unreadCount} αδιάβαστ${unreadCount === 1 ? 'η' : 'ες'}`) : null;
    const items = updates.map((u) => {
      const v = Number(u.version);
      const unreadBadge = isUnread(u) ? h('span', { class: 'badge-fresh' }, 'Αδιάβαστη') : null;
      const sources = (u.sources || []).map((s) => {
        const url = safeUrl(s && s.url);
        return h('li', null, url
          ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, s.title || url, h('span', { class: 'visually-hidden' }, ' (ανοίγει σε νέα καρτέλα)'), ' ↗')
          : (s && s.title) || '');
      });
      const reviews = (u.review || []).map((q, i) => questionCard(q, (ok) => firstTryAward(`rv:${v}-${i}`, ok)).el);
      return h('article', { class: isUnread(u) ? 'update is-unread' : 'update' },
        h('div', { class: 'update__meta' },
          h('span', { class: 'update__ver' }, `Έκδοση ${v}`),
          u.date ? h('span', null, u.date) : null,
          h('span', { class: u.importance === 'major' ? 'imp-pill imp-pill--major' : 'imp-pill' }, u.importance === 'major' ? 'Σημαντική' : 'Μικρή'),
          unreadBadge),
        u.summary ? h('p', { class: 'update__summary' }, inline(u.summary)) : null,
        u.changes && u.changes.length ? h('div', { class: 'update__changes' }, renderBlocks(u.changes)) : null,
        sources.length ? h('div', { class: 'update__sources' }, h('h4', null, 'Πηγές'), h('ul', null, sources)) : null,
        reviews.length ? h('div', { class: 'update__review' },
          h('h4', null, 'Ερωτήσεις επανάληψης'),
          h('p', { class: 'muted' }, 'Κάθε σωστή με την πρώτη: +5 πόντοι.'),
          reviews) : null);
    });

    const doneNote = h('p', { class: 'whatsnew__done', hidden: unreadCount > 0 }, '✓ Είσαι ενημερωμένος για όλες τις αλλαγές.');
    const seenBtn = unreadCount ? h('button', {
      type: 'button', class: 'btn btn--primary btn--block',
      onclick: () => {
        S.markSeen(id, version);
        root.querySelectorAll('.update.is-unread').forEach((el) => {
          el.classList.remove('is-unread');
          el.querySelector('.update__meta .badge-fresh')?.remove();
        });
        countBadge?.remove();
        seenBtn.remove();
        doneNote.hidden = false;
      },
    }, 'Τα διάβασα') : null;

    whatsNew = h('details', { class: 'whatsnew', id: 'whats-new', open: unreadCount > 0 },
      h('summary', { class: 'whatsnew__summary' },
        h('span', { class: 'whatsnew__title' }, 'Τι νέο σε αυτό το μάθημα'), countBadge),
      h('div', { class: 'whatsnew__body' },
        unreadCount ? h('p', { class: 'muted' }, 'Διάβασε τις αλλαγές, απάντησε τις ερωτήσεις και πάτα «Τα διάβασα» για να φύγει η ποινή.') : null,
        items, seenBtn, doneNote));
    return whatsNew;
  }

  // ----- Τεστ κατάταξης -----
  function placementView(onDone) {
    const qs = lesson.placement || [];
    const answers = [];
    const stage = h('div', { class: 'placement__stage' });
    const skipBtn = h('button', {
      type: 'button', class: 'btn btn--block',
      onclick: () => { S.recordPlacement(id, null); onDone(1); },
    }, 'Ξεκινάω από το μηδέν');

    function showQ(i) {
      const q = qs[i];
      const nextBtn = h('button', { type: 'button', class: 'btn btn--primary btn--block', hidden: true },
        i + 1 < qs.length ? 'Επόμενη ερώτηση' : 'Δες το αποτέλεσμα');
      nextBtn.addEventListener('click', () => (i + 1 < qs.length ? showQ(i + 1) : finish()));
      const card = questionCard(q, (ok) => {
        answers.push({ level: Number(q.level) || 1, correct: ok });
        nextBtn.hidden = false;
        nextBtn.focus({ preventScroll: true });
      });
      stage.replaceChildren(
        h('div', { class: 'placement__count' }, `Ερώτηση ${i + 1} από ${qs.length}`,
          h('span', { class: 'placement__lvl' }, ` · επίπεδο ${q.level}`)),
        card.el, nextBtn);
    }

    function finish() {
      const points = S.placementScore(answers);
      S.recordPlacement(id, points);
      const level = S.suggestedLevelFor(points);
      if (level > 1) S.setMaxLevel(id, level);
      const info = S.lessonInfo(entry);
      const right = answers.filter((a) => a.correct).length;
      skipBtn.remove();
      stage.replaceChildren(
        h('div', { class: 'placement__result' },
          h('p', { class: 'placement__score' }, `Σωστές ${right} από ${qs.length} · +${points} πόντοι`),
          h('p', null, 'Το σκαλί σου: ', stageBadge(info.stage, info.points)),
          h('p', null, `Ξεκινάς από το επίπεδο ${level}: «${LEVEL_NAMES[level]}».`,
            level > 1 ? ' Τα προηγούμενα επίπεδα μένουν διπλωμένα από πάνω, αν θέλεις να τα δεις.' : ''),
          h('button', { type: 'button', class: 'btn btn--primary btn--block', onclick: () => onDone(level) }, 'Ξεκίνα το μάθημα')));
    }

    showQ(0);
    return h('section', { class: 'placement', 'aria-labelledby': 'placement-title' },
      h('h2', { id: 'placement-title', class: 'placement__title' }, 'Πού βρίσκεσαι;'),
      h('p', null, `${qs.length} γρήγορες ερωτήσεις, για να ξεκινήσεις από το σωστό επίπεδο. Οι σωστές δίνουν πόντους (ως 60).`),
      stage,
      h('div', { class: 'placement__skip' },
        h('p', { class: 'muted' }, 'Ή προσπέρασέ το και ξεκίνα από την αρχή:'),
        skipBtn));
  }

  // ----- Επίπεδα -----
  function exerciseCard(ex) {
    const exKey = (v) => `ex:${ex.id}=${v}`;
    const prev = () => awarded().find((k) => k.startsWith(`ex:${ex.id}=`));
    const hintBox = h('div', { class: 'ex__hint', hidden: true }, h('strong', null, 'Υπόδειξη: '), inline(ex.hint));
    const selfBtns = SELF.map(([v, label]) => h('button', {
      type: 'button', class: 'btn self__btn', dataset: { v }, onclick: () => assess(v),
    }, label));
    const selfNote = h('p', { class: 'self__note', 'aria-live': 'polite' });
    const selfBox = h('div', { class: 'self' },
      h('p', { class: 'self__q' }, 'Πώς τα πήγες σε σχέση με τη λύση;'),
      h('div', { class: 'self__btns' }, selfBtns),
      selfNote);
    const solBox = h('div', { class: 'ex__solution', hidden: true },
      h('div', { class: 'ex__sol-title' }, 'Παραδειγματική λύση'),
      renderBlocks(ex.solution, blockCtx),
      selfBox);

    function lockSelf(v) {
      selfBtns.forEach((b) => {
        b.disabled = true;
        if (b.dataset.v === v) { b.classList.add('is-chosen'); b.setAttribute('aria-pressed', 'true'); }
      });
      const label = (SELF.find(([k]) => k === v) || [])[1] || v;
      selfNote.textContent = `Καταγράφηκε: «${label}».`;
    }
    function assess(v) {
      if (!prev()) S.award(id, exKey(v));
      lockSelf((prev() || '').split('=')[1] || v);
    }
    const p0 = prev();
    if (p0) lockSelf(p0.split('=')[1]);

    const hintBtn = h('button', { type: 'button', class: 'btn', 'aria-expanded': 'false' }, 'Υπόδειξη');
    hintBtn.addEventListener('click', () => {
      hintBox.hidden = !hintBox.hidden;
      hintBtn.setAttribute('aria-expanded', String(!hintBox.hidden));
    });
    const solBtn = h('button', { type: 'button', class: 'btn btn--primary' }, 'Δείξε λύση');
    solBtn.addEventListener('click', () => {
      solBox.hidden = false;
      solBtn.remove();
      solBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    const taId = `think-${ex.id}-${Math.random().toString(36).slice(2, 7)}`;
    return h('div', { class: 'ex card' },
      h('div', { class: 'ex__meta' },
        h('span', { class: 'ex__type' }, EX_TYPES[ex.type] || ex.type),
        h('span', { class: `ex__diff ex__diff--${ex.difficulty}` }, DIFFICULTY[ex.difficulty] || '')),
      h('p', { class: 'ex__q' }, inline(ex.question)),
      ex.code ? renderBlock({ type: 'code', ...ex.code }, blockCtx) : null,
      h('label', { class: 'ex__label', for: taId }, 'Η σκέψη σου (δεν αποθηκεύεται)'),
      h('textarea', { id: taId, class: 'ex__think', rows: '3', placeholder: 'Γράψε εδώ τι θα έκανες…' }),
      ex.hint ? hintBox : null,
      h('div', { class: 'ex__actions' }, ex.hint ? hintBtn : null, solBtn),
      solBox);
  }

  function quizBlock(questions, n) {
    const results = new Array(questions.length).fill(null);
    const summaryEl = h('div', { class: 'quiz__summary', 'aria-live': 'polite' });
    const best0 = S.getQuizBest(id, n);
    if (best0) summaryEl.append(h('p', { class: 'muted' }, `Καλύτερο σκορ μέχρι τώρα: ${best0.score}/${best0.total}`));
    const cards = questions.map((q, i) => questionCard(q, (ok) => {
      firstTryAward(`q:l${n}-${i}`, ok);
      results[i] = ok;
      if (results.every((r) => r !== null)) {
        const score = results.filter(Boolean).length;
        S.recordQuiz(id, n, score, questions.length);
        const best = S.getQuizBest(id, n);
        summaryEl.replaceChildren(
          h('p', { class: 'quiz__score' }, `Σκορ: ${score}/${questions.length}`,
            best ? h('span', { class: 'muted' }, ` · καλύτερο: ${best.score}/${best.total}`) : null),
          h('p', { class: 'muted' }, 'Πόντοι δίνονται μόνο για τις σωστές με την πρώτη προσπάθεια.'),
          h('button', {
            type: 'button', class: 'btn',
            onclick: () => { results.fill(null); cards.forEach((c) => c.reset()); summaryEl.replaceChildren(); cards[0]?.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
          }, 'Ξανά το quiz'));
      }
    }));
    return h('div', { class: 'quiz' }, cards.map((c, i) => h('div', { class: 'quiz__item' },
      h('div', { class: 'quiz__num' }, `Ερώτηση ${i + 1} από ${questions.length}`), c.el)), summaryEl);
  }

  function missionCard(m) {
    const doneBtn = h('button', { type: 'button', class: 'btn btn--primary btn--block' }, 'Ολοκλήρωσα την αποστολή');
    const setDone = () => { doneBtn.disabled = true; doneBtn.textContent = '✓ Η αποστολή ολοκληρώθηκε'; doneBtn.classList.add('is-done'); };
    if (has('mission')) setDone();
    doneBtn.addEventListener('click', () => { awardOnce('mission'); setDone(); });
    const sol = h('div', { class: 'ex__solution', hidden: true },
      h('div', { class: 'ex__sol-title' }, 'Μια καλή λύση'), renderBlocks(m.solution, blockCtx));
    const solBtn = h('button', { type: 'button', class: 'btn' }, 'Δείξε λύση');
    solBtn.addEventListener('click', () => { sol.hidden = false; solBtn.remove(); });
    return h('div', { class: 'mission card' },
      h('div', { class: 'mission__eyebrow' }, 'Πραγματικό σενάριο'),
      h('h4', { class: 'mission__title' }, inline(m.title)),
      renderBlocks(m.scenario, blockCtx),
      h('div', { class: 'mission__tasks-title' }, 'Τι έχεις να κάνεις'),
      h('ol', { class: 'blk-list mission__tasks' }, (m.tasks || []).map((t) => h('li', null, inline(t)))),
      h('textarea', { class: 'ex__think', rows: '3', 'aria-label': 'Οι σημειώσεις σου (δεν αποθηκεύονται)', placeholder: 'Οι σημειώσεις σου (δεν αποθηκεύονται)…' }),
      h('div', { class: 'ex__actions' }, solBtn),
      sol,
      h('p', { class: 'muted mission__pts' }, 'Όταν την κάνεις: +15 πόντοι.'),
      doneBtn);
  }

  function sectionMapEl(map) {
    const byId = new Map(S.sectionEntries(section).map((e) => [e.id, e]));
    return h('ol', { class: 'secmap' }, (map || []).map((m) => {
      const e = byId.get(m.id);
      const title = e ? e.title : m.id;
      return h('li', { class: 'secmap__item' },
        h('a', { class: 'secmap__link', href: lessonHref(m.id) }, title),
        e && e.importance ? importanceTag(e.importance) : null,
        e && e.status !== 'ready' ? h('span', { class: 'soon' }, 'Έρχεται σύντομα') : null,
        m.role ? h('p', { class: 'secmap__role' }, inline(m.role)) : null);
    }));
  }

  function readMarker(n) {
    const marker = h('div', { class: 'level__end' }, h('span', null, `Τέλος επιπέδου ${n}`));
    const key = `read-${n}`;
    if (has(key) || typeof IntersectionObserver !== 'function') return marker;
    const io = new IntersectionObserver((entries) => {
      if (left || !entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      awardOnce(key);
    }, { threshold: 0.5 });
    io.observe(marker);
    observers.push(io);
    return marker;
  }

  function levelEl(lv) {
    const n = lv.level;
    const els = [];
    if (n === 1 && lv.analogy) els.push(part('Με μια εικόνα', renderBlocks(lv.analogy, blockCtx), 'part--analogy'));
    if (n === 1 && isIntro && Array.isArray(lv.sectionMap) && lv.sectionMap.length) {
      els.push(part('Ο χάρτης της ενότητας', sectionMapEl(lv.sectionMap), 'part--map'));
    }
    for (const [k, t] of POINTS) els.push(part(t, renderBlocks(lv[k], blockCtx), `part--${k}`));
    if (n === 3) for (const [k, t] of L3_PARTS) els.push(part(t, renderBlocks(lv[k], blockCtx), `part--${k}`));
    const exs = Array.isArray(lv.examples) ? lv.examples : [];
    if (exs.length) {
      els.push(part(exs.length > 1 ? 'Παραδείγματα' : 'Παράδειγμα', exs.map((ex) => h('div', { class: 'example' },
        ex.title ? h('h4', { class: 'example__title' }, inline(ex.title)) : null,
        renderBlocks(ex.blocks, blockCtx))), 'part--examples'));
    }
    const exercises = Array.isArray(lv.exercises) ? lv.exercises : [];
    if (exercises.length) els.push(part(exercises.length > 1 ? 'Ασκήσεις' : 'Άσκηση', exercises.map(exerciseCard), 'part--exercises'));
    if (Array.isArray(lv.quiz) && lv.quiz.length) els.push(part('Quiz', quizBlock(lv.quiz, n), 'part--quiz'));
    if (n === 3 && lv.mission) els.push(part('Αποστολή', missionCard(lv.mission), 'part--mission'));

    return h('section', { class: `level level--${n}`, id: `level-${n}`, 'aria-labelledby': `level-${n}-title` },
      h('div', { class: 'level__head' },
        h('span', { class: 'level__num' }, `Επίπεδο ${n} από 3`),
        h('h2', { class: 'level__title', id: `level-${n}-title` }, LEVEL_NAMES[n] || '')),
      ...els,
      readMarker(n));
  }

  function nextLessonEl() {
    const list = S.sectionEntries(section);
    const i = list.findIndex((e) => e.id === id);
    const next = i >= 0 ? list[i + 1] : null;
    return h('div', { class: 'lesson-end card' },
      h('p', { class: 'lesson-end__title' }, 'Έφτασες στο τέλος του μαθήματος.'),
      next ? h('a', { class: 'btn btn--primary btn--block', href: lessonHref(next.id) }, `Επόμενο: ${next.title} →`) : null,
      h('a', { class: 'btn btn--block', href: `#/s/${encodeURIComponent(section.id)}` }, 'Πίσω στην ενότητα'));
  }

  function levelsView(openFrom) {
    const levels = (lesson.levels || []).slice().sort((a, b) => a.level - b.level);
    const byNum = new Map(levels.map((lv) => [lv.level, lv]));
    const maxAvail = Math.max(...levels.map((lv) => lv.level), 1);
    let shown = Math.min(Math.max(Number(S.getLessonState(id).maxLevel) || 1, openFrom), maxAvail);
    const wrap = h('div', { class: 'levels' });
    const tail = h('div', { class: 'levels__tail' });

    for (let n = 1; n <= shown; n += 1) {
      const lv = byNum.get(n);
      if (!lv) continue;
      if (n < openFrom) {
        const ph = h('div', { class: 'level-collapsed' },
          h('div', null,
            h('span', { class: 'level__num' }, `Επίπεδο ${n} από 3`),
            h('div', { class: 'level-collapsed__title' }, LEVEL_NAMES[n])));
        ph.appendChild(h('button', {
          type: 'button', class: 'btn',
          onclick: () => { const el = levelEl(lv); ph.replaceWith(el); },
        }, `Δες το επίπεδο ${n}`));
        wrap.appendChild(ph);
      } else {
        wrap.appendChild(levelEl(lv));
      }
    }

    function paintTail() {
      if (shown < maxAvail && byNum.has(shown + 1)) {
        tail.replaceChildren(h('button', {
          type: 'button', class: 'btn btn--deeper btn--block',
          onclick: () => {
            shown += 1;
            S.setMaxLevel(id, shown);
            const el = levelEl(byNum.get(shown));
            wrap.appendChild(el);
            paintTail();
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          },
        }, h('span', null, 'Πάμε πιο βαθιά ↓'), h('span', { class: 'btn__sub' }, `Επίπεδο ${shown + 1}: ${LEVEL_NAMES[shown + 1]}`)));
      } else {
        tail.replaceChildren(nextLessonEl());
      }
    }
    paintTail();
    return h('div', null, wrap, tail);
  }

  // ----- Συναρμολόγηση -----
  paintHeader();
  const mainArea = h('div', { class: 'lesson-main' });

  function showLevels(openFrom, scroll) {
    mainArea.replaceChildren(levelsView(openFrom));
    if (scroll) {
      const target = mainArea.querySelector(`#level-${openFrom}`) || mainArea;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  const st = S.getLessonState(id);
  const needsPlacement = S.isEngineReady() && st.placementPoints === null && !st.placementSkipped
    && Array.isArray(lesson.placement) && lesson.placement.length > 0;
  if (needsPlacement) {
    mainArea.appendChild(placementView((level) => showLevels(level, true)));
  } else {
    showLevels(st.placementPoints !== null && st.placementPoints !== undefined ? S.suggestedLevelFor(st.placementPoints) : 1, false);
  }

  root.append(
    breadcrumb(section),
    h('header', { class: 'lesson-head' },
      h('h1', { class: 'page-title' }, lesson.title || entry.title),
      h('div', { class: 'lesson-head__tags' },
        importanceTag(isIntro ? 'intro' : (lesson.importance || entry.importance)),
        lesson.lastReviewed ? h('span', { class: 'muted lesson-head__date' }, `Έλεγχος: ${lesson.lastReviewed}`) : null),
      lesson.summary ? h('p', { class: 'page-sub' }, inline(lesson.summary)) : null,
      stageBox),
    ...[buildWhatsNew()].filter(Boolean), // το native append(null) γράφει το κείμενο «null»
    mainArea,
    toastEl);

  // Ζωντανή ενημέρωση της κεφαλίδας· καθάρισμα όταν φύγουμε από τη σελίδα.
  const unsub = S.subscribe(() => {
    if (left || !root.isConnected) return;
    paintHeader();
  });
  window.addEventListener('hashchange', () => {
    left = true;
    unsub();
    observers.forEach((io) => io.disconnect());
    clearTimeout(toastTimer);
  }, { once: true });

  return root;
}
