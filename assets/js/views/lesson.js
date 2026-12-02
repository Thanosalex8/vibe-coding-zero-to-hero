// views/lesson.js — σελίδα μαθήματος (CLAUDE.md §6.2–§6.5).
// Ροή: «Έρχεται σύντομα» (status ≠ ready) · φόρτωση content/<section>/<slug>.json · «Τι νέο σε αυτό το μάθημα» ·
// τρία επίπεδα σε μία σελίδα. Πρόοδος: μόνο ✓ «διαβάστηκε» (όταν φτάσεις στο τέλος του επιπέδου 1).
// Η διαδρομή ΔΕΝ είναι «live» στον router, ώστε να μη χάνονται απαντήσεις/πεδία.
import { h, importanceTag, breadcrumb as crumbs } from '../dom.js?v=381c6931';
import { inline, renderBlocks, renderBlock, safeUrl } from '../render.js?v=381c6931';
import * as S from '../state.js?v=381c6931';
import { lessonHref } from './section.js?v=381c6931';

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

// ---------- Είσοδοι από τον router ----------

/** #/l/<sectionId>/<slug> */
export async function render({ catalog, params }) {
  const section = catalog.sections.find((s) => s.id === params.sectionId);
  if (!section) return null;
  const id = `${params.sectionId}/${params.slug}`;
  const isIntro = params.slug === '_intro';
  const entry = isIntro ? section.intro : (section.topics || []).find((t) => t.id === id);
  if (!entry || entry.id !== id) return null;
  if (entry.status === 'ready') S.setLastOpened(id);

  if (entry.status !== 'ready') {
    return h('div', { class: 'view-lesson' },
      breadcrumb(section, entry.title),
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

function breadcrumb(section, title) {
  return crumbs([{ label: section.title, href: `#/s/${encodeURIComponent(section.id)}` }, ...(title ? [{ label: title }] : [])]);
}

function loadError(section, title) {
  return h('div', { class: 'view-lesson' },
    breadcrumb(section, title),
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

function lessonPage({ section, entry, lesson }) {
  const id = entry.id;
  const isIntro = lesson.kind === 'intro' || /\/_intro$/.test(id);
  const observers = [];
  let left = false;

  const root = h('div', { class: 'view-lesson' });

  // ----- «Τι νέο σε αυτό το μάθημα» -----
  function buildWhatsNew() {
    const updates = Array.isArray(lesson.updates) ? lesson.updates.filter((u) => u && Number.isFinite(Number(u.version))) : [];
    if (!updates.length) return null;
    updates.sort((a, b) => Number(b.version) - Number(a.version));
    const items = updates.map((u) => {
      const sources = (u.sources || []).map((s) => {
        const url = safeUrl(s && s.url);
        return h('li', null, url
          ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, s.title || url, h('span', { class: 'visually-hidden' }, ' (ανοίγει σε νέα καρτέλα)'), ' ↗')
          : (s && s.title) || '');
      });
      const reviews = (u.review || []).map((q) => questionCard(q).el);
      return h('article', { class: 'update' },
        h('div', { class: 'update__meta' },
          h('span', { class: 'update__ver' }, `Έκδοση ${Number(u.version)}`),
          u.date ? h('span', null, u.date) : null,
          h('span', { class: u.importance === 'major' ? 'imp-pill imp-pill--major' : 'imp-pill' }, u.importance === 'major' ? 'Σημαντική' : 'Μικρή')),
        u.summary ? h('p', { class: 'update__summary' }, inline(u.summary)) : null,
        u.changes && u.changes.length ? h('div', { class: 'update__changes' }, renderBlocks(u.changes)) : null,
        sources.length ? h('div', { class: 'update__sources' }, h('h4', null, 'Πηγές'), h('ul', null, sources)) : null,
        reviews.length ? h('div', { class: 'update__review' }, h('h4', null, 'Ερωτήσεις επανάληψης'), reviews) : null);
    });
    return h('details', { class: 'whatsnew', id: 'whats-new' },
      h('summary', { class: 'whatsnew__summary' }, h('span', { class: 'whatsnew__title' }, 'Τι νέο σε αυτό το μάθημα')),
      h('div', { class: 'whatsnew__body' }, items));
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

  // ----- Επίπεδα -----
  function exerciseCard(ex) {
    const hintBox = h('div', { class: 'ex__hint', hidden: true }, h('strong', null, 'Υπόδειξη: '), inline(ex.hint));
    const solBox = h('div', { class: 'ex__solution', hidden: true },
      h('div', { class: 'ex__sol-title' }, 'Παραδειγματική λύση'),
      renderBlocks(ex.solution));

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
      ex.code ? renderBlock({ type: 'code', ...ex.code }) : null,
      h('label', { class: 'ex__label', for: taId }, 'Η σκέψη σου (δεν αποθηκεύεται)'),
      h('textarea', { id: taId, class: 'ex__think', rows: '3', placeholder: 'Γράψε εδώ τι θα έκανες…' }),
      ex.hint ? hintBox : null,
      h('div', { class: 'ex__actions' }, ex.hint ? hintBtn : null, solBtn),
      solBox);
  }

  function quizBlock(questions) {
    const results = new Array(questions.length).fill(null);
    const summaryEl = h('div', { class: 'quiz__summary', 'aria-live': 'polite' });
    const cards = questions.map((q, i) => questionCard(q, (ok) => {
      results[i] = ok;
      if (results.every((r) => r !== null)) {
        const score = results.filter(Boolean).length;
        summaryEl.replaceChildren(
          h('p', { class: 'quiz__score' }, `Σκορ: ${score}/${questions.length}`),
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
    const sol = h('div', { class: 'ex__solution', hidden: true },
      h('div', { class: 'ex__sol-title' }, 'Μια καλή λύση'), renderBlocks(m.solution));
    const solBtn = h('button', { type: 'button', class: 'btn' }, 'Δείξε λύση');
    solBtn.addEventListener('click', () => { sol.hidden = false; solBtn.remove(); });
    return h('div', { class: 'mission card' },
      h('div', { class: 'mission__eyebrow' }, 'Πραγματικό σενάριο'),
      h('h4', { class: 'mission__title' }, inline(m.title)),
      renderBlocks(m.scenario),
      h('div', { class: 'mission__tasks-title' }, 'Τι έχεις να κάνεις'),
      h('ol', { class: 'blk-list mission__tasks' }, (m.tasks || []).map((t) => h('li', null, inline(t)))),
      h('textarea', { class: 'ex__think', rows: '3', 'aria-label': 'Οι σημειώσεις σου (δεν αποθηκεύονται)', placeholder: 'Οι σημειώσεις σου (δεν αποθηκεύονται)…' }),
      h('div', { class: 'ex__actions' }, solBtn),
      sol);
  }

  function sectionMapEl(map) {
    const entries = S.sectionEntries(section);
    const byId = new Map(entries.map((e) => [e.id, e]));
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

  /** Σημάδι «τέλος επιπέδου»: όταν φτάσεις εκεί, το επίπεδο παίρνει αστεράκι (το 1 δίνει και ✓ «διαβασμένο»). */
  function readMarker(n) {
    const marker = h('div', { class: 'level__end' }, h('span', null, `Τέλος επιπέδου ${n}`));
    if (S.levelsDone(id).includes(n)) return marker;
    if (typeof IntersectionObserver !== 'function') { S.markLevel(id, n); return marker; }
    const io = new IntersectionObserver((entries) => {
      if (left || !entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      S.markLevel(id, n);
    }, { threshold: 0.5 });
    io.observe(marker);
    observers.push(io);
    return marker;
  }

  function levelEl(lv) {
    const n = lv.level;
    const els = [];
    if (n === 1 && lv.analogy) els.push(part('Με μια εικόνα', renderBlocks(lv.analogy), 'part--analogy'));
    if (n === 1 && isIntro && Array.isArray(lv.sectionMap) && lv.sectionMap.length) {
      els.push(part('Ο χάρτης της ενότητας', sectionMapEl(lv.sectionMap), 'part--map'));
    }
    for (const [k, t] of POINTS) els.push(part(t, renderBlocks(lv[k]), `part--${k}`));
    if (n === 3) for (const [k, t] of L3_PARTS) els.push(part(t, renderBlocks(lv[k]), `part--${k}`));
    const exs = Array.isArray(lv.examples) ? lv.examples : [];
    if (exs.length) {
      els.push(part(exs.length > 1 ? 'Παραδείγματα' : 'Παράδειγμα', exs.map((ex) => h('div', { class: 'example' },
        ex.title ? h('h4', { class: 'example__title' }, inline(ex.title)) : null,
        renderBlocks(ex.blocks))), 'part--examples'));
    }
    const exercises = Array.isArray(lv.exercises) ? lv.exercises : [];
    if (exercises.length) els.push(part(exercises.length > 1 ? 'Ασκήσεις' : 'Άσκηση', exercises.map(exerciseCard), 'part--exercises'));
    if (Array.isArray(lv.quiz) && lv.quiz.length) els.push(part('Quiz', quizBlock(lv.quiz), 'part--quiz'));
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

  function levelsView() {
    const levels = (lesson.levels || []).slice().sort((a, b) => a.level - b.level);
    const byNum = new Map(levels.map((lv) => [lv.level, lv]));
    const maxAvail = Math.max(...levels.map((lv) => lv.level), 1);
    let shown = 1;
    const wrap = h('div', { class: 'levels' });
    const tail = h('div', { class: 'levels__tail' });
    if (byNum.has(1)) wrap.appendChild(levelEl(byNum.get(1)));

    function paintTail() {
      if (shown < maxAvail && byNum.has(shown + 1)) {
        tail.replaceChildren(h('button', {
          type: 'button', class: 'btn btn--deeper btn--block',
          onclick: () => {
            shown += 1;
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
  const n = S.sectionEntries(section).findIndex((e) => e.id === id) + 1;
  root.append(
    breadcrumb(section, lesson.title || entry.title),
    h('header', { class: 'lesson-head' },
      n > 0 ? h('p', { class: 'lesson-head__num' }, `Μάθημα ${n}`) : null,
      h('h1', { class: 'page-title' }, lesson.title || entry.title),
      h('div', { class: 'lesson-head__tags' },
        importanceTag(isIntro ? 'intro' : (lesson.importance || entry.importance)),
        lesson.lastReviewed ? h('span', { class: 'muted lesson-head__date' }, `Έλεγχος: ${lesson.lastReviewed}`) : null),
      lesson.summary ? h('p', { class: 'page-sub' }, inline(lesson.summary)) : null),
    ...[buildWhatsNew()].filter(Boolean), // το native append(null) γράφει το κείμενο «null»
    h('div', { class: 'lesson-main' }, levelsView()));

  window.addEventListener('hashchange', () => {
    left = true;
    observers.forEach((io) => io.disconnect());
  }, { once: true });

  return root;
}
