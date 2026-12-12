// pyrunner.js — εκτέλεση Python στον browser με Pyodide (CLAUDE.md §4, PLAN 1.6).
//
// Η Python τρέχει σε Web Worker (pyrunner.worker.js), ώστε:
//  - η σελίδα να μην παγώνει όσο τρέχει ο κώδικας,
//  - να μπορούμε να σταματήσουμε έναν άπειρο βρόχο (terminate του worker μετά από χρονικό όριο).
// Το Pyodide φορτώνεται ΜΟΝΟ στην πρώτη κλήση runPython (lazy), μία φορά (κοινό promise).

// Επαληθευμένο 2026-12-01: GitHub releases pyodide/pyodide (latest = 314.0.8) + jsdelivr απαντά 200.
export const PYODIDE_VERSION = '314.0.8';
export const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

// Μετρημένο 2026-12-01 (pyodide.asm.wasm + python_stdlib.zip + pyodide.asm.mjs + lock): ~13 MB.
const MSG_LOADING = 'Φορτώνει η Python (~13 MB, μόνο την πρώτη φορά)…';
const MSG_RELOADING = 'Ξαναξεκινάει η Python…';
const MSG_RUNNING = 'Τρέχει…';
const MSG_DONE = 'Έτοιμο.';

const DEFAULT_TIMEOUT_MS = 10000; // όριο εκτέλεσης (όχι φόρτωσης)
const LOAD_TIMEOUT_MS = 120000;   // όριο φόρτωσης σε αργό δίκτυο

const ERR_OFFLINE =
  'Δεν μπόρεσε να φορτώσει η Python. Χρειάζεται σύνδεση στο internet την πρώτη φορά ' +
  '(κατεβαίνει από το CDN jsdelivr). Έλεγξε τη σύνδεσή σου και πάτα ξανά «Τρέξε».';

let worker = null;        // ο τρέχων worker
let readyPromise = null;  // κοινό promise φόρτωσης (ένα για όλα τα κουμπιά)
let loaded = false;       // true όταν το Pyodide είναι έτοιμο στον worker
let everLoaded = false;   // για το μήνυμα «Ξαναξεκινάει» μετά από timeout
let queue = Promise.resolve(); // οι εκτελέσεις τρέχουν μία-μία
let nextId = 1;
const pending = new Map(); // id → { resolve, out, err }

export function isPyodideLoaded() {
  return loaded;
}

function killWorker() {
  if (worker) worker.terminate();
  worker = null;
  readyPromise = null;
  loaded = false;
}

function onWorkerMessage(e) {
  const m = e.data || {};
  const job = pending.get(m.id);
  if (!job) return;
  if (m.type === 'stdout') job.out.push(m.text);
  else if (m.type === 'stderr') job.err.push(m.text);
  else if (m.type === 'done') {
    pending.delete(m.id);
    job.resolve({ stdout: job.out.join(''), stderr: job.err.join(''), error: m.error || null });
  }
}

// Ξεκινά (αν χρειάζεται) τον worker και περιμένει να φορτώσει το Pyodide.
function ensureReady(onStatus) {
  if (readyPromise) return readyPromise;
  onStatus?.(everLoaded ? MSG_RELOADING : MSG_LOADING);

  readyPromise = new Promise((resolve, reject) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false && !everLoaded) {
      reject(new Error(ERR_OFFLINE));
      return;
    }
    let w;
    try {
      w = new Worker(new URL('./pyrunner.worker.js?v=f1401363', import.meta.url), { type: 'module' });
    } catch (_) {
      reject(new Error('Ο browser σου δεν υποστηρίζει την εκτέλεση Python εδώ (Web Worker).'));
      return;
    }
    worker = w;
    const timer = setTimeout(() => reject(new Error(ERR_OFFLINE)), LOAD_TIMEOUT_MS);
    w.onmessage = (e) => {
      const m = e.data || {};
      if (m.type === 'ready') {
        clearTimeout(timer);
        loaded = true;
        everLoaded = true;
        w.onmessage = onWorkerMessage;
        resolve();
      } else if (m.type === 'loadError') {
        clearTimeout(timer);
        console.warn('[pyrunner] αποτυχία φόρτωσης Pyodide:', m.detail);
        reject(new Error(ERR_OFFLINE));
      }
    };
    w.onerror = (ev) => {
      clearTimeout(timer);
      console.warn('[pyrunner] σφάλμα worker:', ev.message);
      reject(new Error(ERR_OFFLINE));
    };
    w.postMessage({ type: 'init', indexURL: PYODIDE_INDEX_URL });
  }).catch((err) => {
    killWorker(); // την επόμενη φορά ξαναδοκιμάζει από την αρχή
    throw err;
  });
  return readyPromise;
}

async function runOne(ready, code, onStatus, timeoutMs) {
  try {
    await ready;
    // Αν στο μεταξύ ένας προηγούμενος κώδικας έληξε (timeout), ο worker ξαναφτιάχνεται.
    if (!worker || !loaded) await ensureReady(onStatus);
  } catch (err) {
    onStatus?.('');
    return { stdout: '', stderr: '', error: err.message || ERR_OFFLINE };
  }

  onStatus?.(MSG_RUNNING);
  const id = nextId++;
  const w = worker;
  const result = await new Promise((resolve) => {
    const job = { out: [], err: [], resolve: null };
    const timer = setTimeout(() => {
      // Ο κώδικας δεν τελείωσε: σταματάμε τον worker (π.χ. άπειρος βρόχος).
      pending.delete(id);
      killWorker();
      resolve({
        stdout: job.out.join(''),
        stderr: job.err.join(''),
        error:
          `Ο κώδικας σταμάτησε γιατί έτρεχε πάνω από ${Math.round(timeoutMs / 1000)} δευτερόλεπτα ` +
          '(μήπως έχει άπειρο βρόχο, π.χ. ένα while που δεν τελειώνει ποτέ;).',
      });
    }, timeoutMs);
    job.resolve = (r) => { clearTimeout(timer); resolve(r); };
    pending.set(id, job);
    w.onerror = (ev) => {
      // Απρόσμενο κρασάρισμα του worker κατά την εκτέλεση.
      if (!pending.has(id)) return;
      pending.delete(id);
      clearTimeout(timer);
      killWorker();
      resolve({ stdout: job.out.join(''), stderr: job.err.join(''),
        error: 'Η Python σταμάτησε απρόσμενα. Πάτα ξανά «Τρέξε». ' + (ev.message || '') });
    };
    w.postMessage({ type: 'run', id, code: String(code ?? '') });
  });
  onStatus?.(MSG_DONE);
  return result;
}

/**
 * Τρέχει κώδικα Python σε καθαρό namespace.
 * @param {string} code
 * @param {{ onStatus?: (msg: string) => void, timeoutMs?: number }} [opts]
 * @returns {Promise<{ stdout: string, stderr: string, error: string|null }>}
 */
export async function runPython(code, { onStatus, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  // Η φόρτωση ξεκινά αμέσως και είναι κοινή για όλα τα κουμπιά· η εκτέλεση μπαίνει σε σειρά.
  const ready = ensureReady(onStatus);
  ready.catch(() => {});
  const run = queue.then(() => runOne(ready, code, onStatus, timeoutMs));
  queue = run.catch(() => {});
  return run;
}
