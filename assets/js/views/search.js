// views/search.js — #/search?q=… και η φόρμα αναζήτησης (κοινή με την αρχική).
import { h, importanceTag, breadcrumb } from '../dom.js?v=c20c7d17';
import { buildIndex, search } from '../search.js?v=c20c7d17';
import { lessonHref } from './section.js?v=c20c7d17';

let indexCache = null;
let indexFor = null;
function getIndex(catalog) {
  if (indexFor !== catalog) { indexCache = buildIndex(catalog); indexFor = catalog; }
  return indexCache;
}

/** Φόρμα αναζήτησης: submit → #/search?q=… */
export function searchForm(value = '') {
  const input = h('input', {
    type: 'search', class: 'search-input', name: 'q', value, placeholder: 'Αναζήτηση μαθήματος…',
    'aria-label': 'Αναζήτηση μαθήματος', autocomplete: 'off', enterkeyhint: 'search',
  });
  return h('form', {
    class: 'search-form', role: 'search',
    onsubmit: (e) => {
      e.preventDefault();
      const q = input.value.trim();
      location.hash = q ? `#/search?q=${encodeURIComponent(q)}` : '#/search';
    },
  }, input, h('button', { type: 'submit', class: 'btn btn--primary' }, 'Αναζήτηση'));
}

export function render({ catalog, query }) {
  const q = (query.get('q') || '').trim();
  const view = h('div', { class: 'view-search' },
    breadcrumb([{ label: 'Αναζήτηση' }]),
    h('h1', { class: 'page-title' }, 'Αναζήτηση'),
    searchForm(q));
  if (!q) {
    view.appendChild(h('p', { class: 'page-sub' }, 'Γράψε μια λέξη, ελληνικά ή αγγλικά (π.χ. «διανύσματα», «cache»).'));
    return view;
  }
  const results = search(getIndex(catalog), q);
  view.appendChild(h('p', { class: 'page-sub', role: 'status' },
    results.length ? `${results.length} ${results.length === 1 ? 'αποτέλεσμα' : 'αποτελέσματα'} για «${q}»` : `Κανένα αποτέλεσμα για «${q}».`));
  if (results.length === 0) {
    view.appendChild(h('div', { class: 'coming-soon' },
      h('p', null, 'Δοκίμασε μια πιο σύντομη λέξη ή τον αγγλικό όρο.')));
    return view;
  }
  view.appendChild(h('ul', { class: 'lesson-list' }, results.slice(0, 60).map((r) =>
    h('li', null,
      h('a', { class: 'lesson-row', href: lessonHref(r.entry.id) },
        h('span', { class: 'lesson-row__body' },
          h('span', { class: 'lesson-row__title' }, r.entry.title),
          h('span', { class: 'lesson-row__meta' },
            importanceTag(r.isIntro ? 'intro' : r.entry.importance),
            h('span', null, r.sectionTitle),
            r.entry.status !== 'ready' ? h('span', { class: 'soon' }, 'Έρχεται σύντομα') : null),
          r.entry.summary ? h('span', { class: 'card__text' }, r.entry.summary) : null))))));
  return view;
}
