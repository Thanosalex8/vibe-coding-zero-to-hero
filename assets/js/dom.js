// dom.js — μικρός βοηθός για δημιουργία στοιχείων ΧΩΡΙΣ innerHTML.
// Όλα τα strings μπαίνουν ως text nodes (ασφαλές για κείμενο από JSON).

/**
 * h('a', { class: 'card', href: '#/' }, 'κείμενο', otherNode)
 * - attrs: class, dataset ({...}), on<Event> (συνάρτηση), hidden/άλλα boolean, υπόλοιπα ως attributes.
 * - children: string/number → text node, Node → ως έχει, null/false → παραλείπεται, πίνακες → flatten.
 */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    }
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else if (c instanceof Node) el.appendChild(c);
    else el.appendChild(document.createTextNode(String(c)));
  }
}

/** Escape για τις (σπάνιες) περιπτώσεις που χρειάζεται string HTML. */
export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export const IMPORTANCE_LABELS = {
  essential: 'Απαραίτητο',
  useful: 'Χρήσιμο',
  advanced: 'Για προχωρημένους',
};

/** Ετικέτα σημασίας (essential/useful/advanced/intro). */
export function importanceTag(importance) {
  if (importance === 'intro') return h('span', { class: 'tag tag--intro' }, 'Εισαγωγικό');
  const label = IMPORTANCE_LABELS[importance] || importance;
  return h('span', { class: `tag tag--${importance}` }, label);
}

/** Ένδειξη σκαλιού: χρωματιστή κουκκίδα + όνομα (+ πόντοι). */
export function stageBadge(stage, points) {
  return h('span', { class: 'stage', dataset: { stage: String(stage.index) }, title: 'Σκαλί Zero → Hero' },
    stage.label,
    points != null ? h('span', { class: 'stage__pts' }, ` · ${Math.round(points)}/100`) : null);
}

/** Μπάρα προόδου done/total. */
export function progressBar(done, total, label) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return h('div', { class: 'progress' },
    h('div', { class: 'progress__bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done, 'aria-label': label },
      h('div', { class: 'progress__fill', style: { width: `${pct}%` } })),
    h('div', { class: 'progress__label' }, label));
}
