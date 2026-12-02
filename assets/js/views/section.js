// views/section.js — σελίδα ενότητας: μία αριθμημένη λίστα μαθημάτων (το εισαγωγικό είναι το 1).
import { h, IMPORTANCE_LABELS, progressBar, breadcrumb } from '../dom.js?v=a83cccb0';
import { isDone, lastOpened, levelsDone, sectionEntries, summary } from '../state.js?v=a83cccb0';

/** Μετατρέπει lesson id "03-rag/chunking-strategies" σε hash route. */
export function lessonHref(lessonId) {
  const [sectionId, slug] = lessonId.split('/');
  return `#/l/${encodeURIComponent(sectionId)}/${encodeURIComponent(slug)}`;
}

/** @param {{catalog: object, params: {sectionId: string}}} ctx */
export function render({ catalog, params }) {
  const section = catalog.sections.find((s) => s.id === params.sectionId);
  if (!section) return null; // ο router γυρίζει στην αρχική

  // Μία λίστα: το εισαγωγικό είναι το Μάθημα 1, μετά τα θέματα (2, 3, …).
  const entries = sectionEntries(section);
  const sum = summary(entries);
  const importanceOf = (e) => (e === section.intro ? 'essential' : e.importance);

  const view = h('div', { class: 'view-section' },
    breadcrumb([{ label: section.title }]),
    h('h1', { class: 'page-title' }, section.title),
    h('p', { class: 'page-sub' }, section.subtitle || ''),
    progressBar(sum.done, sum.total, `${sum.done} από ${sum.total} μαθήματα διαβασμένα`),
  );

  const current = lastOpened();
  const list = h('ol', { class: 'lesson-list', id: 'topic-list' }, entries.map((e, i) => lessonRow(e, i + 1, e === section.intro, importanceOf(e), e.id === current)));
  view.appendChild(list);

  return view;
}

export function lessonRow(entry, n, isIntro, importance, isCurrent) {
  const done = isDone(entry.id);
  return h('li', { dataset: { importance, kind: isIntro ? 'intro' : importance, lessonId: entry.id } },
    h('a', { class: isCurrent ? 'lesson-row lesson-row--current' : 'lesson-row', href: lessonHref(entry.id), 'aria-current': isCurrent ? 'true' : null },
      h('span', {
        class: done ? 'lesson-row__num lesson-row__num--done' : 'lesson-row__num',
        'aria-label': done ? `Μάθημα ${n}, διαβασμένο` : `Μάθημα ${n}`,
      }, String(n)),
      h('span', { class: 'lesson-row__body' },
        h('span', { class: 'lesson-row__title' }, entry.title),
        h('span', { class: 'lesson-row__meta' },
          h('span', { class: 'visually-hidden' }, isIntro ? 'Εισαγωγικό' : (IMPORTANCE_LABELS[entry.importance] || '')),
          entry.status !== 'ready' ? h('span', { class: 'soon' }, 'Έρχεται σύντομα') : null,
          stars(entry.id)),
      ),
    ));
}

const STAR_NAMES = { 1: 'Από το μηδέν', 2: 'Κανονικό', 3: 'Αναλυτικό' };

/** Ένα αστεράκι για κάθε επίπεδο που έχεις ολοκληρώσει. Κανένα κενό αστεράκι. */
function stars(id) {
  const lv = levelsDone(id);
  if (!lv.length) return null;
  return h('span', { class: 'lesson-row__stars', 'aria-label': `Ολοκληρωμένα επίπεδα: ${lv.map((n) => STAR_NAMES[n]).join(', ')}` },
    lv.map((n) => h('span', { class: 'star', title: STAR_NAMES[n], 'aria-hidden': 'true' }, '★')));
}
