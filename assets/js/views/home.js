// views/home.js — αρχική: κάρτες ενοτήτων με μπάρα προόδου («διαβάστηκε»).
import { h } from '../dom.js?v=d09a8a47';
import { isDone, sectionEntries, summary } from '../state.js?v=d09a8a47';
import { newsTeaser } from './news.js?v=d09a8a47';

export const title = 'Αρχική';

/** @param {{catalog: object}} ctx */
export async function render({ catalog }) {
  const sections = [...catalog.sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const total = summary(sections.flatMap(sectionEntries));
  const teaser = await newsTeaser(catalog);

  return h('div', { class: 'view-home' },
    h('div', { class: 'home-total' },
      h('span', { class: 'home-total__label' }, `${total.done} από ${total.total} διαβασμένα`),
      h('span', { class: 'home-total__bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total.total, 'aria-valuenow': total.done, 'aria-label': 'Πρόοδος' },
        h('span', { class: 'home-total__fill', style: { width: `${total.total ? Math.round((total.done / total.total) * 100) : 0}%` } }))),
    h('div', { class: 'slot', id: 'news-slot' }, teaser),
    h('ul', { class: 'section-rows' }, sections.map((s, i) => sectionRow(s, i + 1))),
  );
}

function sectionRow(section, n) {
  const sum = summary(sectionEntries(section));
  return h('li', null,
    h('a', { class: 'section-row', href: `#/s/${encodeURIComponent(section.id)}` },
      h('span', { class: 'section-row__num' }, String(n)),
      h('span', { class: 'section-row__body' },
        h('span', { class: 'section-row__title' }, section.title),
        h('span', { class: 'section-row__meta' }, `${sum.done} από ${sum.total} διαβασμένα`),
        h('span', { class: 'section-row__bar', 'aria-hidden': 'true' },
          h('span', { class: 'section-row__fill', style: { width: `${sum.total ? Math.round((sum.done / sum.total) * 100) : 0}%` } })))));
}

// ---------- Επόμενο μάθημα ----------

const IMPORTANCE_ORDER = ['essential', 'useful', 'advanced'];

/**
 * Το πρώτο αδιάβαστο μάθημα: πρώτα Απαραίτητα (το εισαγωγικό μετράει ως Απαραίτητο), μετά Χρήσιμα, μετά Για προχωρημένους.
 * Προτιμάμε έτοιμα μαθήματα· αν δεν υπάρχει κανένα, δείχνουμε και «Έρχεται σύντομα».
 */
export function pickNext(sections) {
  const rows = sections.flatMap((s) => sectionEntries(s).map((entry) => ({ entry, section: s, isIntro: entry === s.intro })));
  const importanceOf = (r) => (r.isIntro ? 'essential' : r.entry.importance);
  for (const onlyReady of [true, false]) {
    const pool = rows.filter((r) => !onlyReady || r.entry.status === 'ready');
    for (const imp of IMPORTANCE_ORDER) {
      const next = pool.find((r) => importanceOf(r) === imp && !isDone(r.entry.id));
      if (next) return next;
    }
  }
  return null;
}
