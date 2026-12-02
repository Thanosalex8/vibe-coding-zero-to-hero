// views/section.js — σελίδα ενότητας: μία αριθμημένη λίστα μαθημάτων (το εισαγωγικό είναι το 1).
import { h, importanceTag, progressBar } from '../dom.js';
import { isDone, sectionEntries, summary } from '../state.js';

/** Μετατρέπει lesson id "03-rag/chunking-strategies" σε hash route. */
export function lessonHref(lessonId) {
  const [sectionId, slug] = lessonId.split('/');
  return `#/l/${encodeURIComponent(sectionId)}/${encodeURIComponent(slug)}`;
}

const FILTER_KEY = 'vczh.filter.essentialOnly';
function loadEssentialOnly() {
  try { return localStorage.getItem(FILTER_KEY) === '1'; } catch { return false; }
}
function saveEssentialOnly(on) {
  try { localStorage.setItem(FILTER_KEY, on ? '1' : '0'); } catch { /* ιδιωτική περιήγηση */ }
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
    h('h1', { class: 'page-title' }, section.title),
    h('p', { class: 'page-sub' }, section.subtitle || ''),
    progressBar(sum.done, sum.total, `${sum.done} από ${sum.total} μαθήματα διαβασμένα`),
  );

  const heading = h('h2', { class: 'section-heading' });
  const list = h('ol', { class: 'lesson-list', id: 'topic-list' }, entries.map((e, i) => lessonRow(e, i + 1, e === section.intro, importanceOf(e))));
  const essentialCount = entries.filter((e) => importanceOf(e) === 'essential').length;
  const apply = (on) => {
    list.querySelectorAll('li').forEach((li) => { li.hidden = on && li.dataset.importance !== 'essential'; });
    heading.textContent = on ? `Μαθήματα (${essentialCount} Απαραίτητα από ${entries.length})` : `Μαθήματα (${entries.length})`;
  };
  const filterBtn = h('button', { type: 'button', class: 'btn btn--small filter-btn', 'aria-pressed': 'false' }, 'Μόνο τα Απαραίτητα');
  filterBtn.addEventListener('click', () => {
    const on = filterBtn.getAttribute('aria-pressed') !== 'true';
    filterBtn.setAttribute('aria-pressed', String(on));
    saveEssentialOnly(on);
    apply(on);
  });
  const initial = loadEssentialOnly();
  filterBtn.setAttribute('aria-pressed', String(initial));
  apply(initial);

  view.appendChild(heading);
  view.appendChild(h('div', { class: 'slot', id: 'filter-slot' }, filterBtn));
  view.appendChild(list);

  return view;
}

function lessonRow(entry, n, isIntro, importance) {
  const done = isDone(entry.id);
  return h('li', { dataset: { importance } },
    h('a', { class: 'lesson-row', href: lessonHref(entry.id) },
      h('span', {
        class: done ? 'lesson-row__num lesson-row__num--done' : 'lesson-row__num',
        'aria-label': done ? 'Διαβασμένο' : `Μάθημα ${n}`,
      }, done ? '✓' : String(n)),
      h('span', { class: 'lesson-row__body' },
        h('span', { class: 'lesson-row__title' }, entry.title),
        h('span', { class: 'lesson-row__meta' },
          importanceTag(isIntro ? 'intro' : entry.importance),
          entry.status !== 'ready' ? h('span', { class: 'soon' }, 'Έρχεται σύντομα') : null),
      ),
    ));
}
