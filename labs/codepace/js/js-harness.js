/* JavaScript side of the checker. Runs inside a Web Worker (see runners.js) and in Node (tools/verify.js).
 * cpExecute({ code, mode, tests, stdin, check }) → { stdout, error, tests: [{ group, name, pass, msg }] }
 * Test helpers: eq, near, raises, rejects (async), run, lines.
 */
(function () {
  function harness(scope) {
    'use strict';
    const realSetTimeout = setTimeout;
    const realClearTimeout = clearTimeout;
    const RUN_SETTLE_MS = 8000;
    const MAX_OUT = 20000;

    class AssertionError extends Error {
      constructor(msg) { super(msg); this.name = 'AssertionError'; }
    }

    function show(v, depth) {
      depth = depth || 0;
      if (typeof v === 'string') return JSON.stringify(v);
      if (v === undefined) return 'undefined';
      if (v === null || typeof v === 'number' || typeof v === 'boolean') return String(v);
      if (typeof v === 'bigint') return v + 'n';
      if (typeof v === 'function') return '[function ' + (v.name || 'anonymous') + ']';
      if (typeof v === 'symbol') return v.toString();
      if (depth > 4) return '…';
      if (Array.isArray(v)) return '[' + v.map((x) => show(x, depth + 1)).join(', ') + ']';
      if (v instanceof Map) return 'Map {' + Array.from(v).map(([k, x]) => show(k, depth + 1) + ' => ' + show(x, depth + 1)).join(', ') + '}';
      if (v instanceof Set) return 'Set {' + Array.from(v).map((x) => show(x, depth + 1)).join(', ') + '}';
      if (v instanceof Error) return v.name + ': ' + v.message;
      if (typeof v.then === 'function') return '[Promise]';
      const name = v.constructor && v.constructor !== Object ? v.constructor.name + ' ' : '';
      return name + '{' + Object.keys(v).map((k) => k + ': ' + show(v[k], depth + 1)).join(', ') + '}';
    }

    function deepEq(a, b) {
      if (a === b || (a !== a && b !== b)) return true;
      if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
      if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
      if (a instanceof Map) {
        if (a.size !== b.size) return false;
        for (const [k, v] of a) if (!b.has(k) || !deepEq(v, b.get(k))) return false;
        return true;
      }
      if (a instanceof Set) {
        if (a.size !== b.size) return false;
        for (const v of a) if (!b.has(v)) return false;
        return true;
      }
      const ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEq(a[k], b[k]));
    }

    function eq(actual, expected) {
      if (!deepEq(actual, expected)) throw new AssertionError('expected ' + show(expected) + ', got ' + show(actual));
    }

    function near(actual, expected, tol) {
      tol = tol == null ? 1e-6 : tol;
      if (typeof actual !== 'number' || Math.abs(actual - expected) > tol) throw new AssertionError('expected about ' + expected + ', got ' + show(actual));
    }

    function raises(Err, fn) {
      let result;
      try {
        result = fn();
      } catch (e) {
        if (e instanceof Err) return e;
        throw new AssertionError('expected ' + Err.name + ', got ' + (e instanceof Error ? e.name + ': ' + e.message : show(e)));
      }
      if (result && typeof result.then === 'function') throw new AssertionError('got a Promise; expected ' + Err.name + ' to be thrown synchronously');
      throw new AssertionError('expected ' + Err.name + ' to be thrown, but nothing was thrown');
    }

    async function rejects(Err, promiseOrFn) {
      try {
        await (typeof promiseOrFn === 'function' ? promiseOrFn() : promiseOrFn);
      } catch (e) {
        if (e instanceof Err) return e;
        throw new AssertionError('expected rejection with ' + Err.name + ', got ' + (e instanceof Error ? e.name + ': ' + e.message : show(e)));
      }
      throw new AssertionError('expected the promise to reject with ' + Err.name + ', but it resolved');
    }

    function fmt(e, codeLines) {
      if (!(e instanceof Error)) return 'Uncaught (thrown value): ' + show(e);
      let msg = e.message ? e.name + ': ' + e.message : e.name;
      if (e.name === 'AssertionError') msg = e.message || 'assertion failed';
      const m = /<anonymous>:(\d+):\d+/.exec(e.stack || '');
      if (m) {
        const ln = Number(m[1]) - 2;
        if (ln >= 1 && ln <= codeLines) msg += ' (your line ' + ln + ')';
      }
      return msg;
    }

    function makeConsole(sink) {
      const write = (...a) => sink(a.map((x) => (typeof x === 'string' ? x : show(x))).join(' ') + '\n');
      return { log: write, info: write, warn: write, error: write, debug: write, table: write };
    }

    const PARAMS = ['console', 'input', 'setTimeout', 'clearTimeout', 'eq', 'near', 'raises', 'rejects', 'run', 'lines'];
    function compileUser(code, tail) {
      // "use strict" sits on line 1 so stack line numbers map to the user's lines (+2 for the wrapper).
      return new Function(...PARAMS, '"use strict";' + code + '\n;' + (tail || ''));
    }

    function trackedTimers() {
      const live = new Set();
      return {
        live,
        set(fn, ms, ...args) {
          const id = realSetTimeout(() => { live.delete(id); fn(...args); }, ms);
          live.add(id);
          return id;
        },
        clear(id) { realClearTimeout(id); live.delete(id); }
      };
    }

    const tick = (ms) => new Promise((r) => realSetTimeout(r, ms || 0));

    function runProgram(code, inputs, timers) {
      let out = '';
      const feed = inputs.slice();
      const input = () => {
        if (!feed.length) throw new Error('the program asked for more input than was provided');
        return feed.shift();
      };
      let err = null, value;
      const t = timers || trackedTimers();
      try {
        value = compileUser(code)(makeConsole((s) => { out += s; }), input, t.set, t.clear, eq, near, raises, rejects);
      } catch (e) {
        err = e;
      }
      return { get out() { return out; }, err, value };
    }

    async function cpExecute(job) {
      const code = job.code;
      const tests = typeof job.tests === 'string' ? JSON.parse(job.tests) : (job.tests || []);
      const n = code.split('\n').length;
      const res = { stdout: '', error: null, tests: [] };
      try {
        compileUser(code);
      } catch (e) {
        res.error = fmt(e, n);
        return res;
      }

      if (!job.check) {
        // RUN: execute, then let pending timers / promises finish so async output shows up.
        const timers = trackedTimers();
        let asyncErr = null;
        const onRej = (ev) => { asyncErr = ev.reason; if (ev.preventDefault) ev.preventDefault(); };
        if (scope.addEventListener) scope.addEventListener('unhandledrejection', onRej);
        const r = runProgram(code, job.stdin ? job.stdin.split('\n') : [], timers);
        const deadline = Date.now() + RUN_SETTLE_MS;
        await tick();
        while (timers.live.size && Date.now() < deadline) await tick(10);
        await tick();
        if (scope.removeEventListener) scope.removeEventListener('unhandledrejection', onRej);
        res.stdout = r.out;
        const err = r.err || asyncErr;
        if (err) res.error = fmt(err, n);
        if (res.stdout.length > MAX_OUT) res.stdout = res.stdout.slice(0, MAX_OUT) + '\n… output truncated';
        return res;
      }

      const run = (inputs) => {
        const r = runProgram(code, (inputs || []).map(String));
        if (r.err) throw r.err;
        return r.out;
      };
      const lines = (inputs) => {
        const t = run(inputs).trim();
        return t ? t.split('\n').map((l) => l.replace(/\s+$/, '')) : [];
      };

      if (job.mode === 'module') {
        const first = runProgram(code, []);
        res.stdout = first.out;
        if (first.err) {
          const msg = 'your code crashed before the tests ran: ' + fmt(first.err, n);
          res.error = msg;
          res.tests = tests.map(([group, name]) => ({ group, name, pass: false, msg }));
          return res;
        }
      }

      for (const [group, name, src] of tests) {
        try {
          if (job.mode === 'module') {
            const fn = compileUser(code, 'return (async () => {\n' + src + '\n})();');
            await fn(makeConsole(() => {}), () => { throw new Error('input() is not available in module mode'); },
              realSetTimeout, realClearTimeout, eq, near, raises, rejects, run, lines);
          } else {
            await new Function('eq', 'near', 'raises', 'rejects', 'run', 'lines', 'return (async () => {\n' + src + '\n})();')(eq, near, raises, rejects, run, lines);
          }
          res.tests.push({ group, name, pass: true, msg: '' });
        } catch (e) {
          res.tests.push({ group, name, pass: false, msg: fmt(e, job.mode === 'module' ? n : 0) });
        }
      }
      return res;
    }

    scope.cpExecute = cpExecute;
  }

  const src = '(' + harness.toString() + ')(self);';
  if (typeof window !== 'undefined') window.CP_JS_HARNESS = src;
})();
