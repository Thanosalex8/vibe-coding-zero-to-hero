// views/home.js — αρχική: κάρτες ενοτήτων με μπάρα προόδου και σκαλί «πόσο Hero».
import { h, progressBar, stageBadge } from '../dom.js';
import { lessonInfo, sectionEntries, summary } from '../state.js';
import { searchForm } from './search.js';
import { lessonHref } from './section.js';
import { newsTeaser } from './news.js';

export const title = 'Αρχική';

/** @param {{catalog: object}} ctx */
export async function render({ catalog }) {
  const sections = [...catalog.sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const all = sections.flatMap(sectionEntries);
  const total = summary(all);
  const teaser = await newsTeaser(catalog);
  const daily = pickDaily(sections);

  return h('div', { class: 'view-home' },
    h('h1', { class: 'page-title' }, 'Από το Zero στο Hero'),
    h('p', { class: 'page-sub' },
      'Μάθε να σκέφτεσαι σαν αρχιτέκτονας λογισμικού όταν δουλεύεις με AI coding agents, χωρίς να γράφεις κώδικα.'),
    searchForm(),
    h('div', { class: 'card hero-total' },
      h('div', { class: 'card__eyebrow' }, 'Πόσο Hero είσαι συνολικά'),
      progressBar(Math.min(total.completedCount, total.total), total.total,
        `${Math.min(total.completedCount, total.total)} από ${total.total} μαθήματα ολοκληρωμένα`),
      h('div', { class: 'card__meta' }, stageBadge(total.stage, total.avgPoints))),
    h('div', { class: 'slot', id: 'daily-slot', 'aria-live': 'polite' }, daily ? dailyCard(daily) : null),
    h('div', { class: 'slot', id: 'news-slot' }, teaser),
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

// ---------- Μάθημα της ημέρας (§6.5) ----------

const IMPORTANCE_ORDER = ['essential', 'useful', 'advanced'];

/**
 * Σειρά: (1) ξεκινημένο μάθημα με αδιάβαστη σημαντική ενημέρωση, (2) πρώτο μη ολοκληρωμένο Απαραίτητο
 * (εισαγωγικά μαζί) κατά σειρά, (3) Χρήσιμο, (4) Για προχωρημένους.
 * Προτιμάμε έτοιμα μαθήματα (status ready)· αν δεν υπάρχει κανένα, δείχνουμε και «Έρχεται σύντομα».
 * Το `started` ελέγχεται ΜΟΝΟ στον κανόνα (1): το unseenUpdates γεμίζει και σε μη ξεκινημένα.
 */
export function pickDaily(sections) {
  const rows = sections.flatMap((s) => sectionEntries(s).map((entry) => ({
    entry, section: s, info: lessonInfo(entry), isIntro: entry === s.intro,
  })));
  const importanceOf = (r) => (r.isIntro ? 'essential' : r.entry.importance);
  for (const onlyReady of [true, false]) {
    const pool = rows.filter((r) => !onlyReady || r.entry.status === 'ready');
    const stale = pool.find((r) => r.info.started && r.info.unseenUpdates.some((u) => u.importance === 'major'));
    if (stale) return { ...stale, reason: 'update' };
    for (const imp of IMPORTANCE_ORDER) {
      const next = pool.find((r) => importanceOf(r) === imp && !r.info.completed);
      if (next) return { ...next, reason: 'next' };
    }
  }
  return null;
}

function dailyCard(d) {
  const soon = d.entry.status !== 'ready';
  return h('a', { class: 'card daily-card', href: lessonHref(d.entry.id) },
    h('div', { class: 'card__eyebrow' }, 'Μάθημα της ημέρας'),
    h('h3', { class: 'card__title' }, d.entry.title),
    h('p', { class: 'card__text' },
      d.reason === 'update'
        ? 'Το μάθημα άλλαξε από την τελευταία φορά. Δες τι νέο υπάρχει.'
        : (d.entry.summary || d.section.title)),
    h('div', { class: 'card__meta' },
      h('span', null, d.section.title),
      soon ? h('span', { class: 'soon' }, 'Έρχεται σύντομα') : stageBadge(d.info.stage, d.info.points)));
}
