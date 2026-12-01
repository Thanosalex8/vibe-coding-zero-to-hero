// views/placeholder.js — προσωρινές σελίδες #/search και #/news (γεμίζουν στο βήμα 1.5).
import { h } from '../dom.js';

export function renderSearch({ query }) {
  return h('div', { class: 'view-search' },
    h('h1', { class: 'page-title' }, 'Αναζήτηση'),
    query.get('q') ? h('p', { class: 'page-sub' }, `Αναζήτηση για: ${query.get('q')}`) : null,
    h('div', { class: 'coming-soon' },
      h('div', { class: 'coming-soon__title' }, 'Έρχεται σύντομα'),
      h('p', null, 'Η αναζήτηση στα μαθήματα ετοιμάζεται.')));
}

export function renderNews() {
  return h('div', { class: 'view-news' },
    h('h1', { class: 'page-title' }, 'Τι νέο'),
    h('div', { class: 'coming-soon' },
      h('div', { class: 'coming-soon__title' }, 'Έρχεται σύντομα'),
      h('p', null, 'Εδώ θα βλέπεις τις ενημερώσεις των μαθημάτων.')));
}
