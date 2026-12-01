// views/home.js — αρχική: κάρτες ενοτήτων με μπάρα προόδου και σκαλί «πόσο Hero».
import { h, progressBar, stageBadge } from '../dom.js';
import { sectionEntries, summary } from '../state.js';

export const title = 'Αρχική';

/** @param {{catalog: object}} ctx */
export function render({ catalog }) {
  const sections = [...catalog.sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return h('div', { class: 'view-home' },
    h('h1', { class: 'page-title' }, 'Από το Zero στο Hero'),
    h('p', { class: 'page-sub' },
      'Μάθε να σκέφτεσαι σαν αρχιτέκτονας λογισμικού όταν δουλεύεις με AI coding agents, χωρίς να γράφεις κώδικα.'),
    // Χώροι για το βήμα 1.5: «Μάθημα της ημέρας» και «Τι νέο».
    h('div', { class: 'slot', id: 'daily-slot', 'aria-live': 'polite' }),
    h('div', { class: 'slot', id: 'news-slot' }),
    h('h2', { class: 'section-heading' }, 'Ενότητες'),
    h('ul', { class: 'card-list card-list--grid' }, sections.map(sectionCard)),
  );
}

function sectionCard(section) {
  const entries = sectionEntries(section);
  const sum = summary(entries);
  const total = entries.length;
  const done = Math.min(sum.completedCount, total);
  const num = String(section.order ?? '').padStart(2, '0');

  return h('li', null,
    h('a', { class: 'card', href: `#/s/${encodeURIComponent(section.id)}` },
      h('div', { class: 'card__eyebrow' }, `Ενότητα ${num}`),
      h('h3', { class: 'card__title' }, section.title),
      h('p', { class: 'card__text' }, section.subtitle || ''),
      progressBar(done, total, `${done} από ${total} ολοκληρωμένα`),
      h('div', { class: 'card__meta' },
        h('span', null, `${total} μαθήματα`),
        stageBadge(sum.stage, sum.avgPoints)),
    ));
}
