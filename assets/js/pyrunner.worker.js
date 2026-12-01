// pyrunner.worker.js — module Web Worker που φορτώνει το Pyodide και τρέχει κώδικα.
// Το χρησιμοποιεί μόνο το pyrunner.js. Μηνύματα:
//   ← { type: 'init', indexURL }          → { type: 'ready' } | { type: 'loadError', detail }
//   ← { type: 'run', id, code }           → { type: 'stdout'|'stderr', id, text }* , { type: 'done', id, error }

let pyodide = null;
let runCode = null;     // Python συνάρτηση _vc_run(src) → traceback (str) ή None
let currentId = null;

// Κώδικας Python που στήνεται μία φορά μετά τη φόρτωση.
const SETUP = String.raw`
import builtins, linecache, sys, traceback

_VC_FILE = "<κώδικας>"

class InputNotSupportedError(RuntimeError):
    pass

def _vc_input(prompt=""):
    raise InputNotSupportedError(
        "Το input() δεν δουλεύει εδώ: τα παραδείγματα τρέχουν χωρίς πληκτρολόγιο. "
        "Βάλε την τιμή απευθείας στον κώδικα, π.χ. name = \"Μαρία\" αντί για name = input()."
    )

builtins.input = _vc_input

def _vc_format(e):
    te = traceback.TracebackException(type(e), e, e.__traceback__)
    # Κρύβουμε τα frames του runner (<pyrunner>), κρατάμε του χρήστη και της stdlib.
    te.stack = traceback.StackSummary.from_list(
        [f for f in te.stack if f.filename not in ("<pyrunner>", "<exec>")]
    )
    return "".join(te.format())

def _vc_run(src):
    # Καθαρό namespace σε κάθε εκτέλεση: τα παραδείγματα δεν επηρεάζουν το ένα το άλλο.
    ns = {"__name__": "__main__", "__builtins__": builtins}
    linecache.cache[_VC_FILE] = (len(src), None, src.splitlines(True), _VC_FILE)
    try:
        code = compile(src, _VC_FILE, "exec")
        exec(code, ns)
    except SystemExit as e:
        if e.code not in (None, 0):
            return "SystemExit: " + str(e.code) + "\n"
    except BaseException as e:
        return _vc_format(e)
    finally:
        try:
            sys.stdout.flush()
            sys.stderr.flush()
        except Exception:
            pass
    return None
`;

function makeWriter(kind) {
  const decoder = new TextDecoder('utf-8');
  return {
    write(buf) {
      const text = decoder.decode(buf, { stream: true });
      if (text && currentId !== null) postMessage({ type: kind, id: currentId, text });
      return buf.length;
    },
  };
}

async function init(indexURL) {
  try {
    // Module worker + dynamic import του pyodide.mjs (στη δοκιμή το importScripts του pyodide.js
    // απέτυχε στο Browser pane, ενώ το import() δούλεψε).
    const { loadPyodide } = await import(indexURL + 'pyodide.mjs');
    pyodide = await loadPyodide({ indexURL });
    pyodide.setStdout(makeWriter('stdout'));
    pyodide.setStderr(makeWriter('stderr'));
    // Αν κάποιος κώδικας διαβάσει stdin με άλλο τρόπο (π.χ. sys.stdin.read()), παίρνει EOF αντί να κολλήσει.
    pyodide.setStdin({ stdin: () => null });
    pyodide.runPython(SETUP, { filename: '<pyrunner>' });
    runCode = pyodide.globals.get('_vc_run');
    postMessage({ type: 'ready' });
  } catch (err) {
    postMessage({ type: 'loadError', detail: String((err && err.message) || err) });
  }
}

function run(id, code) {
  currentId = id;
  let error = null;
  try {
    const r = runCode(code);
    error = r === undefined || r === null ? null : String(r);
  } catch (err) {
    error = String((err && err.message) || err);
  }
  postMessage({ type: 'done', id, error });
  currentId = null;
}

self.onmessage = (e) => {
  const m = e.data || {};
  if (m.type === 'init') init(m.indexURL);
  else if (m.type === 'run') run(m.id, m.code);
};
