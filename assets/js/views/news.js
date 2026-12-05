// views/news.js — «Τι νέο»: ροή από content/updates.json (νεότερη πρώτη) + μικρή ένδειξη για την αρχική.
import { h, breadcrumb } from '../dom.js?v=58c2710f';
import { lessonHref } from './section.js?v=58c2710f';

const UPDATES_URL = 'content/updates.json';
let cache = null;

/** Φορτώνει (μία φορά) το updates.json. Σε αποτυχία → []. */
export async function loadUpdates() {
  if (cache) return cache;
  try {
    const res = await fetch(UPDATES_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache = Array.isArray(data) ? [...data].sort((a, b) => String(b.date).localeCompare(String(a.date))) : [];
  } catch (err) {
    console.warn('[news]', err);
    return []; // δεν κάνουμε cache το σφάλμα
  }
  return cache;
}

function titleOf(catalog, lessonId) {
  for (const s of catalog.sections) {
    if (s.intro && s.intro.id === lessonId) return s.intro.title;
    const t = (s.topics || []).find((x) => x.id === lessonId);
    if (t) return t.title;
  }
  return lessonId;
}

function formatDate(iso) {
  const [y, m, d] = String(iso).split('-');
  return y && m && d ? `${d}/${m}/${y}` : String(iso);
}

function newsItem(catalog, u) {
  const major = u.importance === 'major';
  return h('li', { class: 'news-item' },
    h('div', { class: 'news-item__head' },
      h('span', { class: 'news-item__date' }, formatDate(u.date)),
      h('span', { class: major ? 'badge-new' : 'tag' }, major ? 'Σημαντική' : 'Μικρή')),
    h('a', { class: 'news-item__title', href: lessonHref(u.lessonId) }, titleOf(catalog, u.lessonId)),
    h('p', { class: 'news-item__text' }, u.summary || ''));
}

export async function renderNews({ catalog }) {
  const updates = await loadUpdates();
  return h('div', { class: 'view-news' },
    breadcrumb([{ label: 'Τι νέο' }]),
    h('h1', { class: 'page-title' }, 'Τι νέο'),
    h('p', { class: 'page-sub' }, 'Οι ενημερώσεις των μαθημάτων, νεότερες πρώτα.'),
    updates.length === 0
      ? h('div', { class: 'coming-soon' },
        h('div', { class: 'coming-soon__title' }, 'Δεν υπάρχουν ενημερώσεις ακόμα'),
        h('p', null, 'Όταν αλλάξει κάποιο μάθημα, θα το δεις εδώ.'))
      : h('ul', { class: 'news-list' }, updates.map((u) => newsItem(catalog, u))));
}

/** Μικρή κάρτα για την αρχική: οι 3 τελευταίες ενημερώσεις. Κενό → δεν δείχνει τίποτα. */
export async function newsTeaser(catalog) {
  const updates = await loadUpdates();
  if (updates.length === 0) return null;
  return h('section', { class: 'news-teaser' },
    h('h2', { class: 'section-heading' }, 'Τι νέο'),
    h('ul', { class: 'news-list' }, updates.slice(0, 3).map((u) => newsItem(catalog, u))),
    h('a', { class: 'btn btn--small', href: '#/news' }, 'Όλες οι ενημερώσεις'));
}
