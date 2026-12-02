// views/home.js — αρχική: κάρτες ενοτήτων με μπάρα προόδου («διαβάστηκε»).
import { h, progressBar } from '../dom.js';
import { isDone, sectionEntries, summary } from '../state.js';
import { searchForm } from './search.js';
import { lessonHref } from './section.js';
import { newsTeaser } from './news.js';

export const title = 'Αρχική';

/** @param {{catalog: object}} ctx */
export async function render({ catalog }) {
  const sections = [...catalog.sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const total = summary(sections.flatMap(sectionEntries));
  const teaser = await newsTeaser(catalog);
  const next = pickNext(sections);

  return h('div', { class: 'view-home' },
    h('h1', { class: 'page-title' }, 'Από το Zero στο Hero'),
    h('p', { class: 'page-sub' },
      'Μάθε να σκέφτεσαι σαν αρχιτέκτονας λογισμικού όταν δουλεύεις με AI coding agents, χωρίς να γράφεις κώδικα.'),
    searchForm(),
    h('div', { class: 'card hero-total' },
      h('div', { class: 'card__eyebrow' }, 'Η πρόοδός σου'),
      progressBar(total.done, total.total, `${total.done} από ${total.total} μαθήματα διαβασμένα`)),
    h('div', { class: 'slot', id: 'daily-slot', 'aria-live': 'polite' }, next ? nextCard(next) : null),
    h('div', { class: 'slot', id: 'news-slot' }, teaser),
    h('h2', { class: 'section-heading' }, 'Ενότητες'),
    h('ul', { class: 'card-list card-list--grid' }, sections.map((s, i) => sectionCard(s, i + 1))),
  );
}

function sectionCard(section, n) {
  const sum = summary(sectionEntries(section));
  return h('li', null,
    h('a', { class: 'card', href: `#/s/${encodeURIComponent(section.id)}` },
      h('div', { class: 'card__eyebrow' }, `Ενότητα ${n}`),
      h('h3', { class: 'card__title' }, section.title),
      h('p', { class: 'card__text' }, section.subtitle || ''),
      progressBar(sum.done, sum.total, `${sum.done} από ${sum.total} διαβασμένα`),
      h('div', { class: 'card__meta' }, h('span', null, `${sum.total} μαθήματα`)),
    ));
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

function nextCard(d) {
  const soon = d.entry.status !== 'ready';
  return h('a', { class: 'card daily-card', href: lessonHref(d.entry.id) },
    h('div', { class: 'card__eyebrow' }, 'Συνέχισε από εδώ'),
    h('h3', { class: 'card__title' }, d.entry.title),
    h('p', { class: 'card__text' }, d.entry.summary || d.section.title),
    h('div', { class: 'card__meta' },
      h('span', null, d.section.title),
      soon ? h('span', { class: 'soon' }, 'Έρχεται σύντομα') : null));
}
