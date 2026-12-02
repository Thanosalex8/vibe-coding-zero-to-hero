// app.js — εκκίνηση της εφαρμογής, φόρτωση catalog, hash router, θέμα, κουμπί «πίσω».
// Διαδρομές (CLAUDE.md §4): #/  ·  #/s/<sectionId>  ·  #/l/<sectionId>/<slug>  ·  #/search?q=…  ·  #/news
import { h } from './dom.js?v=4305794d';
import { subscribe } from './state.js?v=4305794d';
import * as homeView from './views/home.js?v=4305794d';
import * as sectionView from './views/section.js?v=4305794d';
import * as lessonView from './views/lesson.js?v=4305794d';
import * as searchView from './views/search.js?v=4305794d';
import { renderNews } from './views/news.js?v=4305794d';

const CATALOG_URL = 'content/catalog.json'; // σχετικό path (το site ζει σε υποφάκελο στο Pages)
const THEME_KEY = 'vczh.theme';
const THEME_COLORS = { light: '#f7f7f5', dark: '#16171a' };
const APP_TITLE = 'Vibe Coding: From Zero to Hero';

const main = document.getElementById('main');
const backBtn = document.getElementById('back-btn');
const themeBtn = document.getElementById('theme-btn');

let catalog = null;
let current = null;    // { name, params, query, parent }
let renderSeq = 0;     // για να αγνοούνται παλιά async renders

// ---------- Router ----------

const ROUTES = [
  { name: 'home', re: /^\/?$/, view: homeView.render, live: true },
  { name: 'section', re: /^\/s\/([^/]+)\/?$/, keys: ['sectionId'], view: sectionView.render, live: true },
  { name: 'lesson', re: /^\/l\/([^/]+)\/([^/]+)\/?$/, keys: ['sectionId', 'slug'], view: lessonView.render },
  { name: 'search', re: /^\/search\/?$/, view: searchView.render },
  { name: 'news', re: /^\/news\/?$/, view: renderNews },
];

// ΠΡΟΣΩΡΙΝΟ (βήμα 1.3): #/fixture δείχνει το tools/fixtures/sample-lesson.json, ΜΟΝΟ σε localhost.
// Αφαιρείται μαζί με το renderFixture του views/lesson.js όταν δεν χρειάζεται πια.
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  ROUTES.push({ name: 'fixture', re: /^\/fixture\/?$/, view: lessonView.renderFixture });
}

function parseHash() {
  const raw = location.hash.replace(/^#/, '');
  const qi = raw.indexOf('?');
  const path = qi >= 0 ? raw.slice(0, qi) : raw;
  const query = new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : '');
  for (const r of ROUTES) {
    const m = path.match(r.re);
    if (!m) continue;
    const params = {};
    (r.keys || []).forEach((k, i) => {
      try { params[k] = decodeURIComponent(m[i + 1]); } catch { params[k] = m[i + 1]; }
    });
    return { route: r, params, query };
  }
  return null;
}

/** Η «γονική» σελίδα για το κουμπί πίσω. */
function parentHref(name, params) {
  if (name === 'lesson') return `#/s/${encodeURIComponent(params.sectionId)}`;
  return '#/';
}

function goHome() {
  // replace: η άγνωστη διαδρομή να μη μένει στο ιστορικό
  location.replace(`${location.pathname}${location.search}#/`);
}

async function renderRoute({ keepScroll = false } = {}) {
  const parsed = parseHash();
  if (!parsed) { goHome(); return; }
  const { route, params, query } = parsed;
  const seq = ++renderSeq;

  let node;
  try {
    node = await route.view({ catalog, params, query });
  } catch (err) {
    console.error(err);
    node = errorBox('Κάτι πήγε στραβά στην εμφάνιση αυτής της σελίδας.');
  }
  if (seq !== renderSeq) return; // ήρθε νεότερη πλοήγηση
  if (!node) { goHome(); return; }

  main.replaceChildren(node);
  current = { name: route.name, params, live: Boolean(route.live) };

  backBtn.hidden = route.name === 'home';
  document.querySelectorAll('.header-actions a[href]').forEach((a) => {
    if (a.getAttribute('href') === `#/${route.name}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  const h1 = main.querySelector('h1');
  document.title = route.name === 'home' || !h1 ? APP_TITLE : `${h1.textContent} · Vibe Coding`;

  if (!keepScroll) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function errorBox(message, retry) {
  return h('div', { class: 'error-box', role: 'alert' },
    h('p', null, message),
    retry ? h('button', { type: 'button', class: 'btn btn--primary', onclick: retry }, 'Δοκίμασε ξανά') : null);
}

// ---------- Θέμα (φωτεινό/σκοτεινό) ----------

function effectiveTheme() {
  const set = document.documentElement.getAttribute('data-theme');
  if (set === 'light' || set === 'dark') return set;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', THEME_COLORS[theme]));
  themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Φωτεινό θέμα' : 'Σκοτεινό θέμα');
  themeBtn.title = themeBtn.getAttribute('aria-label');
}

function initTheme() {
  const t = effectiveTheme();
  themeBtn.setAttribute('aria-label', t === 'dark' ? 'Φωτεινό θέμα' : 'Σκοτεινό θέμα');
  themeBtn.title = themeBtn.getAttribute('aria-label');
  themeBtn.addEventListener('click', () => {
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* ιδιωτική περιήγηση: ισχύει μόνο τώρα */ }
  });
}

// ---------- Εκκίνηση ----------

async function loadCatalog() {
  const res = await fetch(CATALOG_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`catalog.json: HTTP ${res.status}`);
  return res.json();
}

async function start() {
  initTheme();
  backBtn.addEventListener('click', () => {
    if (current) location.hash = parentHref(current.name, current.params);
  });

  try {
    catalog = await loadCatalog();
  } catch (err) {
    console.error(err);
    main.replaceChildren(errorBox('Δεν φόρτωσαν τα μαθήματα. Έλεγξε τη σύνδεσή σου.', () => location.reload()));
    return;
  }

  window.addEventListener('hashchange', () => renderRoute());
  // Αλλαγή προόδου → ξαναζωγραφίζουμε αρχική/ενότητα χωρίς να χαθεί η θέση στη σελίδα.
  subscribe(() => { if (current && current.live) renderRoute({ keepScroll: true }); });

  if (!location.hash || location.hash === '#') goHome();
  renderRoute();
}

start();
