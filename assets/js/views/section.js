// views/section.js — σελίδα ενότητας: μία αριθμημένη λίστα μαθημάτων (το εισαγωγικό είναι το 1).
import { h, IMPORTANCE_LABELS } from '../dom.js?v=c20c7d17';
import { isDone, levelsDone } from '../state.js?v=c20c7d17';

/** Μετατρέπει lesson id "03-rag/chunking-strategies" σε hash route. */
export function lessonHref(lessonId) {
  const [sectionId, slug] = lessonId.split('/');
  return `#/l/${encodeURIComponent(sectionId)}/${encodeURIComponent(slug)}`;
}

export const OPEN_KEY = 'vczh.openSections';
let pendingScroll = null;

/** Η ενότητα ανοίγει στην αρχική και η σελίδα κατεβαίνει σε αυτή. */
export function requestOpen(sectionId) {
  try {
    const set = new Set(JSON.parse(sessionStorage.getItem(OPEN_KEY) || '[]'));
    set.add(sectionId);
    sessionStorage.setItem(OPEN_KEY, JSON.stringify([...set]));
  } catch { /* ignore */ }
  pendingScroll = sectionId;
}
export function takePendingScroll() { const v = pendingScroll; pendingScroll = null; return v; }

/** Δεν υπάρχει ξεχωριστή σελίδα ενότητας: το #/s/<id> στέλνει στην αρχική, στο σημείο της ενότητας. */
export function render({ catalog, params }) {
  const section = catalog.sections.find((s) => s.id === params.sectionId);
  if (section) requestOpen(section.id);
  return null; // ο router γυρίζει στην αρχική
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
        h('span', { class: 'lesson-row__head' },
          h('span', { class: 'lesson-row__title' }, entry.title),
          h('span', { class: 'lesson-row__tags' },
            stars(entry.id),
            h('span', { class: 'lesson-row__kind' }, isIntro ? 'Εισαγωγικό' : (IMPORTANCE_LABELS[entry.importance] || '')))),
        h('span', { class: entry.status === 'ready' ? 'lesson-row__desc' : 'lesson-row__desc soon' },
          entry.status === 'ready' ? (entry.summary || '') : 'Έρχεται σύντομα'),
      ),
    ));
}

const STAR_NAMES = { 1: 'Από το μηδέν', 2: 'Κανονικό', 3: 'Αναλυτικό' };

/** Πάντα 3 αστεράκια, ένα ανά επίπεδο: χρυσό αν ολοκληρώθηκε, αλλιώς μόνο το περίγραμμα. */
function stars(id) {
  const lv = levelsDone(id);
  const label = lv.length ? `Ολοκληρωμένα επίπεδα: ${lv.map((n) => STAR_NAMES[n]).join(', ')}` : 'Κανένα επίπεδο ολοκληρωμένο ακόμα';
  return h('span', { class: 'lesson-row__stars', 'aria-label': label },
    [1, 2, 3].map((n) => lv.includes(n)
      ? h('span', { class: 'star star--on', title: STAR_NAMES[n], 'aria-hidden': 'true' }, '★')
      : h('span', { class: 'star star--off', title: STAR_NAMES[n], 'aria-hidden': 'true' }, '☆')));
}
