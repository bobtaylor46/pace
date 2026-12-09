/* CODEPACE // RUNNERS
 * One runner per language. Every runner exposes the same interface:
 *   status            'idle' | 'loading' | 'ready' | 'error'
 *   onStatus(fn)      subscribe to status changes
 *   ensure()          start loading the runtime (returns a promise)
 *   exec({ code, mode, tests, stdin, check }) → Promise<{ stdout, error, tests:[{group,name,pass,msg}], timedOut? }>
 *     mode  'program' (stdin-driven script) | 'module' (tests call your functions)
 *     tests [[group, name, source], ...] in the runner's own language
 * Add a language by registering a runner here and a track in js/tracks/.
 */
(function () {
  const TIMEOUT_MS = 12000;

  function makeStatus(runner) {
    const subs = [];
    runner.status = 'idle';
    runner.detail = '';
    runner.onStatus = (fn) => { subs.push(fn); fn(runner.status, runner.detail); };
    runner.setStatus = (s, detail = '') => {
      runner.status = s;
      runner.detail = detail;
      subs.forEach((fn) => fn(s, detail));
    };
  }

  function blobWorker(src) {
    return new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
  }

  /* ─────────────── PYTHON (Pyodide / CPython compiled to WebAssembly) ─────────────── */
  const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  const PY_WORKER_SRC = `
let py = null;
self.onmessage = async (e) => {
  const m = e.data;
  if (m.type === 'init') {
    try {
      importScripts(m.url + 'pyodide.js');
      py = await loadPyodide({ indexURL: m.url });
      py.runPython(m.harness);
      self.postMessage({ type: 'ready', version: py.version });
    } catch (err) {
      self.postMessage({ type: 'fail', error: String((err && err.message) || err) });
    }
    return;
  }
  if (m.type === 'exec') {
    let fn = null;
    try {
      fn = py.globals.get('cp_execute');
      const out = fn(m.code, m.mode, m.tests, m.stdin, m.check);
      self.postMessage({ type: 'result', id: m.id, result: JSON.parse(out) });
    } catch (err) {
      self.postMessage({ type: 'result', id: m.id, result: { stdout: '', error: 'Runtime error: ' + ((err && err.message) || err), tests: [] } });
    } finally {
      if (fn) fn.destroy();
    }
  }
};`;

  const python = { name: 'python' };
  makeStatus(python);
  let worker = null;
  let ready = null;
  let pending = null;   // { id, resolve, timer }
  let queue = Promise.resolve();
  let seq = 0;
  let mainPy = null;    // fallback when Workers are unavailable (no timeout protection)

  function bootMainThread() {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = PYODIDE_URL + 'pyodide.js';
      s.onload = () => window.loadPyodide({ indexURL: PYODIDE_URL }).then((p) => {
        p.runPython(window.CP_PY_HARNESS);
        mainPy = p;
        resolve();
      }, reject);
      s.onerror = () => reject(new Error('could not download the Python runtime (offline?)'));
      document.head.appendChild(s);
    });
  }

  python.ensure = function () {
    if (ready) return ready;
    python.setStatus('loading', 'BOOTING PYTHON RUNTIME');
    ready = new Promise((resolve, reject) => {
      let w;
      try {
        w = blobWorker(PY_WORKER_SRC);
      } catch (err) {
        bootMainThread().then(resolve, reject);
        return;
      }
      worker = w;
      w.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'ready') resolve();
        else if (m.type === 'fail') reject(new Error(m.error));
        else if (m.type === 'result' && pending && pending.id === m.id) {
          clearTimeout(pending.timer);
          const p = pending;
          pending = null;
          p.resolve(m.result);
        }
      };
      w.onerror = (ev) => {
        ev.preventDefault();
        if (python.status === 'loading') {
          w.terminate();
          worker = null;
          bootMainThread().then(resolve, reject);
        }
      };
      w.postMessage({ type: 'init', url: PYODIDE_URL, harness: window.CP_PY_HARNESS });
    }).then(
      () => python.setStatus('ready', mainPy ? 'PYTHON READY (MAIN THREAD)' : 'PYTHON READY'),
      (err) => {
        ready = null;
        python.setStatus('error', 'RUNTIME FAILED: ' + err.message);
        throw err;
      }
    );
    return ready;
  };

  function execOnce(job) {
    const testsJson = JSON.stringify(job.tests || []);
    if (mainPy) {
      const fn = mainPy.globals.get('cp_execute');
      try {
        return Promise.resolve(JSON.parse(fn(job.code, job.mode, testsJson, job.stdin || '', !!job.check)));
      } finally {
        fn.destroy();
      }
    }
    return new Promise((resolve) => {
      const id = ++seq;
      const timer = setTimeout(() => {
        // Runaway code: kill the interpreter and boot a fresh one.
        pending = null;
        if (worker) worker.terminate();
        worker = null;
        ready = null;
        python.ensure().catch(() => {});
        resolve({
          stdout: '', tests: [], timedOut: true,
          error: `TIMEOUT: stopped after ${TIMEOUT_MS / 1000}s. Look for an infinite loop or a loop that never reaches its exit condition.`
        });
      }, TIMEOUT_MS);
      pending = { id, resolve, timer };
      worker.postMessage({ type: 'exec', id, code: job.code, mode: job.mode, tests: testsJson, stdin: job.stdin || '', check: !!job.check });
    });
  }

  python.exec = function (job) {
    const run = () => python.ensure().then(() => execOnce(job), (err) => ({ stdout: '', tests: [], error: 'Python runtime unavailable: ' + err.message + '. An internet connection is needed the first time.' }));
    const p = queue.then(run, run);
    queue = p.catch(() => {});
    return p;
  };

  /* ─────────────── JAVASCRIPT (native, sandboxed in a fresh worker per run) ───────────────
   * The checker itself lives in js/js-harness.js so Node can reuse it (tools/verify.js). */
  const JS_WORKER_SRC = () => window.CP_JS_HARNESS +
    '\nself.onmessage = async (e) => { self.postMessage(await self.cpExecute(e.data)); };';

  const javascript = { name: 'javascript' };
  makeStatus(javascript);
  javascript.ensure = () => { javascript.setStatus('ready', 'JAVASCRIPT READY (NATIVE)'); return Promise.resolve(); };
  javascript.exec = (job) => new Promise((resolve) => {
    javascript.ensure();
    const w = blobWorker(JS_WORKER_SRC());
    const timer = setTimeout(() => {
      w.terminate();
      resolve({ stdout: '', tests: [], timedOut: true, error: `TIMEOUT: stopped after ${TIMEOUT_MS / 1000}s. Look for an infinite loop or a promise that never settles.` });
    }, TIMEOUT_MS);
    w.onmessage = (e) => { clearTimeout(timer); w.terminate(); resolve(e.data); };
    w.onerror = (ev) => {
      ev.preventDefault();
      clearTimeout(timer);
      w.terminate();
      resolve({ stdout: '', tests: [], error: 'Runtime error: ' + (ev.message || 'worker failed') });
    };
    w.postMessage({ code: job.code, mode: job.mode, tests: job.tests || [], stdin: job.stdin || '', check: !!job.check });
  });

  window.CP_RUNNERS = { python, javascript };
})();
