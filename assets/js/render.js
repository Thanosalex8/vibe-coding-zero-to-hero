// render.js — blocks περιεχομένου (CLAUDE.md §7.4) → DOM, ΧΩΡΙΣ innerHTML.
// Όλο το κείμενο μπαίνει ως text nodes. Μορφοποίηση μόνο `**έντονα**` και `` `κώδικας` ``.
import { h } from './dom.js?v=563c1dbf';

/**
 * Inline μορφοποίηση: `κώδικας` και **έντονα** → DocumentFragment (text nodes, <code>, <strong>).
 * Ό,τι άλλο (π.χ. <b>, [link]) εμφανίζεται κατά λέξη.
 */
export function inline(text) {
  const frag = document.createDocumentFragment();
  const s = String(text ?? '');
  let bold = null;
  let buf = '';
  const target = () => bold || frag;
  const flush = () => {
    if (buf) { target().appendChild(document.createTextNode(buf)); buf = ''; }
  };
  let i = 0;
  while (i < s.length) {
    if (s[i] === '`') {
      const j = s.indexOf('`', i + 1);
      if (j > i + 1) {
        flush();
        target().appendChild(h('code', { class: 'ic' }, s.slice(i + 1, j)));
        i = j + 1;
        continue;
      }
    }
    if (s.startsWith('**', i)) {
      if (bold) { flush(); frag.appendChild(bold); bold = null; i += 2; continue; }
      if (s.indexOf('**', i + 2) > i + 2) { flush(); bold = document.createElement('strong'); i += 2; continue; }
    }
    buf += s[i];
    i += 1;
  }
  flush();
  if (bold) frag.appendChild(bold);
  return frag;
}

/** Μόνο http(s) URLs (για links από JSON). Αλλιώς null. */
export function safeUrl(url) {
  try {
    const u = new URL(String(url), location.href);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

/** Αντιγραφή στο πρόχειρο, με εφεδρεία για browsers χωρίς Clipboard API. → Promise<boolean> */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* πέφτουμε στην εφεδρεία */ }
  try {
    const ta = h('textarea', { readonly: true, 'aria-hidden': 'true', style: { position: 'fixed', top: '-1000px', opacity: '0' } });
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

// ---------- Blocks ----------

/**
 * @param {object[]} blocks
 * @param {{ seenVersion?: number }} [ctx] seenVersion: έκδοση που είχε δει ο χρήστης ΠΡΙΝ ανοίξει τη σελίδα
 *        (blocks με sinceVersion μεγαλύτερο παίρνουν σήμα «Νέο»).
 * @returns {Node[]}
 */
export function renderBlocks(blocks, ctx = {}) {
  return (Array.isArray(blocks) ? blocks : []).map((b) => renderBlock(b, ctx)).filter(Boolean);
}

export function renderBlock(b, ctx = {}) {
  if (!b || typeof b !== 'object') return null;
  const fn = RENDERERS[b.type];
  if (!fn) return null; // ο validator δεν αφήνει άγνωστους τύπους· εδώ απλώς τους αγνοούμε
  const el = fn(b);
  const seen = Number(ctx.seenVersion);
  if (Number.isFinite(seen) && Number(b.sinceVersion) > seen) {
    return h('div', { class: 'blk-new' },
      h('span', { class: 'badge-fresh', title: `Νέο στην έκδοση ${b.sinceVersion}` }, 'Νέο'),
      el);
  }
  return el;
}

const RENDERERS = {
  p: (b) => h('p', { class: 'blk-p' }, inline(b.text)),

  list: (b) => h(b.ordered ? 'ol' : 'ul', { class: 'blk-list' },
    (b.items || []).map((it) => h('li', null, inline(it)))),

  term: (b) => h('div', { class: 'blk-term' },
    h('dfn', { class: 'blk-term__name' }, b.term),
    h('span', { class: 'blk-term__text' }, inline(b.text))),

  tip: (b) => h('aside', { class: 'blk-tip' },
    h('span', { class: 'blk-label' }, 'Συμβουλή'),
    h('p', null, inline(b.text))),

  redflag: (b) => h('aside', { class: 'blk-redflag' },
    h('span', { class: 'blk-label' }, h('span', { 'aria-hidden': 'true' }, '🚩 '), 'Καμπανάκι'),
    h('p', null, inline(b.text))),

  flow: (b) => h('figure', { class: 'blk-flow' },
    h('ol', { class: 'blk-flow__steps' }, (b.steps || []).map((st) => h('li', { class: 'blk-flow__step' },
      h('span', { class: 'blk-flow__icon', 'aria-hidden': 'true' }, st.icon || '•'),
      h('span', { class: 'blk-flow__label' }, inline(st.label)),
      st.note ? h('span', { class: 'blk-flow__note' }, inline(st.note)) : null))),
    b.caption ? h('figcaption', { class: 'blk-flow__caption' }, inline(b.caption)) : null),

  chat: (b) => h('div', { class: 'blk-chat' }, (b.lines || []).map((ln, i) => h('div',
    { class: 'blk-chat__row' + (ln.side === 'right' || (!ln.side && i % 2) ? ' blk-chat__row--right' : '') },
    h('span', { class: 'blk-chat__who', 'aria-hidden': 'true' }, ln.who || '🙂'),
    h('div', { class: 'blk-chat__bubble' },
      ln.name ? h('span', { class: 'blk-chat__name' }, ln.name) : null,
      h('span', null, inline(ln.say)))))),

  prompt: renderPrompt,
  tradeoff: renderTradeoff,
  table: renderTable,
  code: renderCode,
  diff: renderDiff,
};

function renderPrompt(b) {
  const plain = String(b.text ?? '').replace(/\*\*/g, ''); // αντιγράφεται χωρίς τα ** (τα `…` μένουν)
  const btn = h('button', { type: 'button', class: 'btn btn--small' }, 'Αντιγραφή');
  const status = h('span', { class: 'visually-hidden', role: 'status' });
  btn.addEventListener('click', async () => {
    const ok = await copyText(plain);
    btn.textContent = ok ? 'Αντιγράφηκε ✓' : 'Δεν αντιγράφηκε';
    status.textContent = ok ? 'Το prompt αντιγράφηκε' : 'Η αντιγραφή απέτυχε· επίλεξε το κείμενο με το χέρι';
    setTimeout(() => { btn.textContent = 'Αντιγραφή'; }, 2000);
  });
  return h('div', { class: 'blk-prompt' },
    h('div', { class: 'blk-prompt__head' },
      h('span', { class: 'blk-label' }, b.label || 'Πες στο Code'),
      btn, status),
    h('p', { class: 'blk-prompt__text' }, inline(b.text)));
}

function renderTradeoff(b) {
  return h('div', { class: 'blk-tradeoff' },
    b.title ? h('div', { class: 'blk-tradeoff__title' }, inline(b.title)) : null,
    h('div', { class: 'blk-tradeoff__cols' },
      h('div', { class: 'blk-tradeoff__col blk-tradeoff__col--pro' },
        h('div', { class: 'blk-tradeoff__head' }, '+ Κερδίζεις'),
        h('ul', null, (b.pros || []).map((t) => h('li', null, inline(t))))),
      h('div', { class: 'blk-tradeoff__col blk-tradeoff__col--con' },
        h('div', { class: 'blk-tradeoff__head' }, '− Χάνεις'),
        h('ul', null, (b.cons || []).map((t) => h('li', null, inline(t)))))));
}

function renderTable(b) {
  return h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Πίνακας (σύρε οριζόντια)' },
    h('table', { class: 'blk-table' },
      h('thead', null, h('tr', null, (b.headers || []).map((c) => h('th', { scope: 'col' }, inline(c))))),
      h('tbody', null, (b.rows || []).map((row) => h('tr', null, (row || []).map((c) => h('td', null, inline(c))))))));
}

function renderCode(b) {
  if (b.lang === 'diff' && !b.lineNotes) return renderDiff(b); // code-block με lang diff → χρωματισμένο diff
  const lines = String(b.code ?? '').replace(/\n$/, '').split('\n');
  const notes = new Map();
  for (const n of Array.isArray(b.lineNotes) ? b.lineNotes : []) {
    if (n && Number.isInteger(n.line)) notes.set(n.line, (notes.get(n.line) ? `${notes.get(n.line)} ` : '') + (n.note ?? ''));
  }

  const lineEls = [];
  const noteEls = new Map();
  let active = null;

  function activate(n, scrollTarget) {
    const same = active === n;
    if (active != null) {
      lineEls[active - 1]?.classList.remove('is-active');
      lineEls[active - 1]?.setAttribute('aria-expanded', 'false');
      noteEls.get(active)?.classList.remove('is-active');
    }
    active = same ? null : n;
    if (active == null) return;
    lineEls[n - 1].classList.add('is-active');
    lineEls[n - 1].setAttribute('aria-expanded', 'true');
    const noteEl = noteEls.get(n);
    noteEl?.classList.add('is-active');
    const tgt = scrollTarget === 'line' ? lineEls[n - 1] : noteEl;
    tgt?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  const codeEl = h('code', { class: `lang-${b.lang || 'text'}` });
  lines.forEach((text, i) => {
    const n = i + 1;
    const hasNote = notes.has(n);
    const row = h('span', {
      class: hasNote ? 'code__line code__line--note' : 'code__line',
      dataset: { line: String(n) },
    },
      h('span', { class: 'code__ln', 'aria-hidden': 'true' }, String(n)),
      h('span', { class: 'code__txt' }, text || ' '));
    if (hasNote) {
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');
      row.setAttribute('aria-expanded', 'false');
      row.setAttribute('aria-label', `Γραμμή ${n}: δες την εξήγηση`);
      row.addEventListener('click', () => activate(n, 'note'));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(n, 'note'); }
      });
    }
    lineEls.push(row);
    codeEl.appendChild(row);
  });

  const fig = h('figure', { class: 'blk-code' },
    b.caption ? h('figcaption', { class: 'blk-code__caption' }, inline(b.caption)) : null,
    h('pre', { class: 'code', tabindex: '0' }, codeEl));

  if (notes.size) {
    const list = h('ol', { class: 'line-notes', 'aria-label': 'Εξήγηση γραμμή-γραμμή' });
    [...notes.keys()].sort((a, c) => a - c).forEach((n) => {
      const item = h('li', { class: 'line-notes__item' },
        h('button', { type: 'button', class: 'line-notes__btn', onclick: () => activate(n, 'line') },
          h('span', { class: 'line-notes__ln' }, `Γρ. ${n}`),
          h('span', { class: 'line-notes__text' }, inline(notes.get(n)))));
      noteEls.set(n, item);
      list.appendChild(item);
    });
    fig.appendChild(h('div', { class: 'line-notes__hint' }, 'Πάτα μια σημειωμένη γραμμή ή μια εξήγηση:'));
    fig.appendChild(list);
  }

  if (b.runnable && b.lang === 'python') fig.appendChild(runPanel(b.code));
  return fig;
}

function runPanel(code) {
  const btn = h('button', { type: 'button', class: 'btn btn--run' }, h('span', { 'aria-hidden': 'true' }, '▶'), ' Τρέξε');
  const status = h('div', { class: 'run__status', role: 'status', 'aria-live': 'polite' });
  const out = h('div', { class: 'run__out', hidden: true });
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    out.hidden = true;
    out.replaceChildren();
    status.replaceChildren(h('span', { class: 'spinner', 'aria-hidden': 'true' }), ' Ξεκινάει…');
    let r;
    try {
      const { runPython } = await import('./pyrunner.js?v=563c1dbf');
      r = await runPython(code, {
        onStatus: (msg) => {
          if (!msg) { status.replaceChildren(); return; }
          const busy = !/Έτοιμο/.test(msg);
          status.replaceChildren(busy ? h('span', { class: 'spinner', 'aria-hidden': 'true' }) : null, ` ${msg}`);
        },
      });
    } catch (err) {
      r = { stdout: '', stderr: '', error: (err && err.message) || 'Κάτι πήγε στραβά.' };
    }
    status.replaceChildren();
    const parts = [];
    if (r.stdout) parts.push(h('pre', { class: 'run__stdout' }, r.stdout));
    if (r.stderr) parts.push(h('pre', { class: 'run__stderr' }, r.stderr));
    if (r.error) parts.push(h('pre', { class: 'run__error' }, r.error));
    if (!parts.length) parts.push(h('p', { class: 'run__empty' }, 'Ο κώδικας έτρεξε χωρίς να τυπώσει τίποτα.'));
    out.replaceChildren(h('div', { class: 'run__label' }, 'Έξοδος'), ...parts);
    out.hidden = false;
    btn.disabled = false;
    btn.replaceChildren(h('span', { 'aria-hidden': 'true' }, '▶'), ' Τρέξε ξανά');
  });
  return h('div', { class: 'run' }, btn, status, out);
}

function renderDiff(b) {
  const lines = String(b.code ?? '').replace(/\n$/, '').split('\n');
  const codeEl = h('code', null);
  for (const line of lines) {
    let cls = 'diff__ctx';
    if (line.startsWith('+++') || line.startsWith('---')) cls = 'diff__file';
    else if (line.startsWith('@@')) cls = 'diff__hunk';
    else if (line.startsWith('+')) cls = 'diff__add';
    else if (line.startsWith('-')) cls = 'diff__del';
    codeEl.appendChild(h('span', { class: `diff__line ${cls}` }, line || ' '));
  }
  return h('figure', { class: 'blk-diff' },
    h('figcaption', { class: 'blk-diff__legend' },
      h('span', { class: 'diff__key diff__key--del' }, '− αφαιρέθηκε'),
      h('span', { class: 'diff__key diff__key--add' }, '+ προστέθηκε')),
    h('pre', { class: 'code code--diff', tabindex: '0' }, codeEl));
}
