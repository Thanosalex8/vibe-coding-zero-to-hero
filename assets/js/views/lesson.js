// views/lesson.js — PLACEHOLDER (βήμα 1.2). Ο πλήρης renderer μαθήματος έρχεται στο βήμα 1.3
// και αντικαθιστά αυτό το αρχείο, κρατώντας την ίδια υπογραφή: export function render(ctx) → Node | Promise<Node> | null.
import { h, importanceTag } from '../dom.js';

/** @param {{catalog: object, params: {sectionId: string, slug: string}}} ctx */
export function render({ catalog, params }) {
  const section = catalog.sections.find((s) => s.id === params.sectionId);
  if (!section) return null;
  const id = `${params.sectionId}/${params.slug}`;
  const isIntro = params.slug === '_intro';
  const entry = isIntro ? section.intro : (section.topics || []).find((t) => t.id === id);
  if (!entry) return null;

  return h('div', { class: 'view-lesson' },
    h('p', { class: 'breadcrumb' }, h('a', { href: `#/s/${encodeURIComponent(section.id)}` }, `← ${section.title}`)),
    h('header', { class: 'lesson-head' },
      h('h1', { class: 'page-title' }, entry.title),
      importanceTag(isIntro ? 'intro' : entry.importance)),
    entry.status === 'ready'
      ? h('p', { class: 'empty-note' }, 'Το μάθημα θα εμφανίζεται εδώ.')
      : h('div', { class: 'coming-soon' },
          h('div', { class: 'coming-soon__title' }, 'Έρχεται σύντομα'),
          h('p', null, 'Το μάθημα αυτό γράφεται. Δες στο μεταξύ τα υπόλοιπα της ενότητας.'),
          h('a', { class: 'btn', href: `#/s/${encodeURIComponent(section.id)}` }, 'Πίσω στην ενότητα')),
  );
}
