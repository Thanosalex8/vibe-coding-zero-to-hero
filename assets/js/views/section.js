// views/section.js — σελίδα ενότητας: εισαγωγικό πρώτα, μετά τα θέματα κατά order.
import { h, importanceTag, progressBar, stageBadge } from '../dom.js';
import { lessonInfo, sectionEntries, summary } from '../state.js';

/** Μετατρέπει lesson id "03-rag/chunking-strategies" σε hash route. */
export function lessonHref(lessonId) {
  const [sectionId, slug] = lessonId.split('/');
  return `#/l/${encodeURIComponent(sectionId)}/${encodeURIComponent(slug)}`;
}

/** @param {{catalog: object, params: {sectionId: string}}} ctx */
export function render({ catalog, params }) {
  const section = catalog.sections.find((s) => s.id === params.sectionId);
  if (!section) return null; // ο router γυρίζει στην αρχική

  const entries = sectionEntries(section);
  const topics = entries.filter((e) => e !== section.intro);
  const sum = summary(entries);
  const done = Math.min(sum.completedCount, entries.length);

  const view = h('div', { class: 'view-section' },
    h('h1', { class: 'page-title' }, section.title),
    h('p', { class: 'page-sub' }, section.subtitle || ''),
    progressBar(done, entries.length, `${done} από ${entries.length} μαθήματα ολοκληρωμένα`),
    h('div', { class: 'card__meta' }, 'Πόσο Hero είσαι εδώ: ', stageBadge(sum.stage, sum.avgPoints)),
  );

  if (section.intro) {
    view.appendChild(h('h2', { class: 'section-heading' }, 'Ξεκίνα από εδώ'));
    view.appendChild(introCard(section.intro));
  }

  view.appendChild(h('h2', { class: 'section-heading' }, `Θέματα (${topics.length})`));
  // Χώρος για το φίλτρο «Μόνο τα Απαραίτητα» (βήμα 1.5).
  view.appendChild(h('div', { class: 'slot', id: 'filter-slot' }));
  view.appendChild(h('ol', { class: 'lesson-list', id: 'topic-list' },
    topics.map((t, i) => topicRow(t, i + 1))));

  return view;
}

function introCard(intro) {
  const info = lessonInfo(intro);
  return h('a', { class: 'card intro-card', href: lessonHref(intro.id), dataset: { importance: 'essential' } },
    h('div', { class: 'card__eyebrow' }, 'Εισαγωγικό μάθημα'),
    h('h3', { class: 'card__title' }, info.completed ? `✓ ${intro.title}` : intro.title),
    h('div', { class: 'card__meta' }, ...lessonMeta(intro, info)),
  );
}

function topicRow(topic, n) {
  const info = lessonInfo(topic);
  return h('li', { dataset: { importance: topic.importance } },
    h('a', { class: 'lesson-row', href: lessonHref(topic.id) },
      h('span', {
        class: info.completed ? 'lesson-row__num lesson-row__num--done' : 'lesson-row__num',
        'aria-label': info.completed ? 'Ολοκληρωμένο' : `Θέμα ${n}`,
      }, info.completed ? '✓' : String(n)),
      h('span', { class: 'lesson-row__body' },
        h('span', { class: 'lesson-row__title' }, topic.title),
        h('span', { class: 'lesson-row__meta' }, importanceTag(topic.importance), ...lessonMeta(topic, info)),
      ),
    ));
}

function lessonMeta(entry, info) {
  const parts = [];
  if (entry.status !== 'ready') parts.push(h('span', { class: 'soon' }, 'Έρχεται σύντομα'));
  if (info.started || info.points > 0) {
    parts.push(stageBadge(info.stage, info.points));
    parts.push(h('span', { class: 'level-reached' }, `Επίπεδο ${info.maxLevel || 1}/3`));
  } else {
    parts.push(stageBadge(info.stage, null));
  }
  if (info.unseenUpdates.length > 0) {
    const major = info.unseenUpdates.some((u) => u.importance === 'major');
    parts.push(h('span', { class: 'badge-new', title: 'Το μάθημα άλλαξε από την τελευταία φορά' },
      major ? '● Σημαντική ενημέρωση' : '● Ενημέρωση'));
  }
  return parts;
}
