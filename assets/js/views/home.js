// views/home.js — αρχική: κάρτες ενοτήτων με μπάρα προόδου («διαβάστηκε»).
import { h } from '../dom.js?v=9f33dd4b';
import { isDone, sectionEntries, summary } from '../state.js?v=9f33dd4b';
import { inline } from '../render.js?v=9f33dd4b';
import { lessonRow, OPEN_KEY, takePendingScroll } from './section.js?v=9f33dd4b';
import { lastOpened } from '../state.js?v=9f33dd4b';
import { newsTeaser } from './news.js?v=9f33dd4b';

export const title = 'Αρχική';

/** @param {{catalog: object}} ctx */
export async function render({ catalog }) {
  const sections = [...catalog.sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const total = summary(sections.flatMap(sectionEntries));
  const teaser = await newsTeaser(catalog);

  const target = takePendingScroll();
  if (target) setTimeout(() => { const el = document.getElementById(`sec-${target}`); if (el) el.scrollIntoView({ block: 'start' }); }, 60);

  const root = h('div', { class: 'view-home' },
    h('div', { class: 'home-total' },
      h('span', { class: 'home-total__label' }, `${total.done} από ${total.total} διαβασμένα`),
      h('span', { class: 'home-total__bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total.total, 'aria-valuenow': total.done, 'aria-label': 'Πρόοδος' },
        h('span', { class: 'home-total__fill', style: { width: `${total.total ? Math.round((total.done / total.total) * 100) : 0}%` } }))),
    h('div', { class: 'slot', id: 'news-slot' }, teaser),
    h('ul', { class: 'imp-legend', 'aria-label': 'Φίλτρο σημασίας μαθημάτων' },
      KINDS.map(([k, t]) => h('li', { class: `imp-legend__item imp-legend__item--${k}` },
        h('label', null,
          h('input', { type: 'checkbox', value: k, checked: loadKinds().has(k), onchange: () => applyKinds(root) }),
          h('span', null, t))))),
    h('ul', { class: 'section-rows' }, sections.map((s, i) => sectionRow(s, i + 1))),
  );
  applyKinds(root, false);
  return root;
}

// Φίλτρο σημασίας: τσεκαρισμένα = δείχνει μόνο αυτά· τίποτα τσεκαρισμένο = δείχνει όλα.
const KINDS = [['intro', 'Εισαγωγικό'], ['essential', 'Απαραίτητο'], ['useful', 'Χρήσιμο'], ['advanced', 'Για προχωρημένους']];
const KINDS_KEY = 'vczh.kindfilter';
const loadKinds = () => { try { return new Set(JSON.parse(sessionStorage.getItem(KINDS_KEY) || '[]')); } catch { return new Set(); } };
function applyKinds(root, save = true) {
  const boxes = [...root.querySelectorAll('.imp-legend input')];
  if (save) { try { sessionStorage.setItem(KINDS_KEY, JSON.stringify(boxes.filter((b) => b.checked).map((b) => b.value))); } catch { /* ignore */ } }
  const on = new Set(boxes.filter((b) => b.checked).map((b) => b.value));
  for (const li of root.querySelectorAll('.lesson-list li[data-kind]')) li.hidden = on.size > 0 && !on.has(li.dataset.kind);
}

const loadOpen = () => { try { return new Set(JSON.parse(sessionStorage.getItem(OPEN_KEY) || '[]')); } catch { return new Set(); } };
const saveOpen = (set) => { try { sessionStorage.setItem(OPEN_KEY, JSON.stringify([...set])); } catch { /* ignore */ } };

// Κάθε ενότητα ανοίγει στην ίδια σελίδα (accordion), σαν one page.
function sectionRow(section, n) {
  const sum = summary(sectionEntries(section));
  const open = loadOpen();
  const isOpen = open.has(section.id);
  const current = lastOpened();
  const panelId = `sec-panel-${section.id}`;
  const entries = sectionEntries(section);
  const panel = h('div', { class: 'section-panel', id: panelId, hidden: !isOpen },
    h('ol', { class: 'lesson-list' }, entries.map((e, i) => lessonRow(e, i + 1, e === section.intro, e === section.intro ? 'essential' : e.importance, e.id === current))));
  const btn = h('button', { type: 'button', class: 'section-row', 'aria-expanded': String(isOpen), 'aria-controls': panelId,
    onclick: () => {
      const now = btn.getAttribute('aria-expanded') !== 'true';
      // Ανοίγει μία ενότητα τη φορά: οι άλλες κλείνουν.
      const set = new Set(now ? [section.id] : []);
      saveOpen(set);
      if (now) {
        for (const other of btn.closest('.section-rows').querySelectorAll('.section-row[aria-expanded="true"]')) {
          if (other === btn) continue;
          other.setAttribute('aria-expanded', 'false');
          const op = document.getElementById(other.getAttribute('aria-controls'));
          if (op) op.hidden = true;
        }
      }
      btn.setAttribute('aria-expanded', String(now));
      panel.hidden = !now;
    } },
    h('span', { class: 'section-row__num' }, String(n)),
    h('span', { class: 'section-row__body' },
      h('span', { class: 'section-row__title' }, section.title),
      h('span', { class: 'section-row__meta' }, `${sum.done} από ${sum.total} διαβασμένα`),
      h('span', { class: 'section-row__bar', 'aria-hidden': 'true' },
        h('span', { class: 'section-row__fill', style: { width: `${sum.total ? Math.round((sum.done / sum.total) * 100) : 0}%` } }))),
    h('span', { class: 'section-row__chev', 'aria-hidden': 'true' }, '▾'));
  if (section.intro && section.intro.status === 'ready') loadRoles(section, panel);
  return h('li', { id: `sec-${section.id}`, class: 'section-item' }, btn, panel);
}

/** Η γραμμή «τι είναι το καθένα» (sectionMap του εισαγωγικού) κάτω από κάθε μάθημα. */
async function loadRoles(section, panel) {
  try {
    const [sid, slug] = section.intro.id.split('/');
    const res = await fetch(`content/${encodeURIComponent(sid)}/${encodeURIComponent(slug)}.json`, { cache: 'no-cache' });
    if (!res.ok) return;
    const lesson = await res.json();
    const map = (lesson.levels && lesson.levels[0] && lesson.levels[0].sectionMap) || [];
    for (const m of map) {
      if (!m.role) continue;
      const li = [...panel.querySelectorAll('li')].find((x) => x.dataset.lessonId === m.id);
      const body = li && li.querySelector('.lesson-row__body');
      if (body) body.appendChild(h('span', { class: 'lesson-row__role' }, inline(m.role)));
    }
  } catch { /* χωρίς τις γραμμές η λίστα δουλεύει κανονικά */ }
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
