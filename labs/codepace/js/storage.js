/* CODEPACE // STORAGE  (localStorage, schema v1)
 * {
 *   version: 1, track: 'python', freeRoam: false, ui: { view, level, phase, item },
 *   tracks: { <trackId>: { levels: { <levelId>: LevelState } } },
 *   log: [{ t, track, level, kind, label, attempts }],
 *   activity: { 'YYYY-MM-DD': { checks, passes } }
 * }
 * LevelState = { seen: {idx: true}, quiz: { passed, picks: {q: opt} },
 *   drills: { <id>: { code, passed, attempts, fails } },
 *   project: { code, passed, attempts, fails, best: [bool...], last: [bool...],
 *             pattern: { picked, spotted } },
 *   stdin: { <key>: text }, cleared }
 */
(function () {
  const KEY = 'codepace.v1';
  const MAX_LOG = 400;

  function fresh() {
    return { version: 1, track: 'python', freeRoam: false, ui: { view: 'dashboard' }, tracks: {}, log: [], activity: {} };
  }

  function valid(s) {
    return s && typeof s === 'object' && s.version === 1 && typeof s.tracks === 'object' && Array.isArray(s.log);
  }

  let state;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    state = valid(raw) ? raw : fresh();
  } catch (e) {
    state = fresh();
  }

  let saveTimer = null;
  function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); }
  }

  const Store = {
    get state() { return state; },
    save: saveNow,
    saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); },

    level(trackId, levelId) {
      const t = (state.tracks[trackId] = state.tracks[trackId] || { levels: {} });
      const l = (t.levels[levelId] = t.levels[levelId] || {});
      l.seen = l.seen || {};
      l.quiz = l.quiz || { passed: false, picks: {} };
      l.drills = l.drills || {};
      l.project = l.project || { code: null, passed: false, attempts: 0, fails: 0, best: [], last: [] };
      l.stdin = l.stdin || {};
      return l;
    },

    drill(trackId, levelId, drillId) {
      const l = Store.level(trackId, levelId);
      return (l.drills[drillId] = l.drills[drillId] || { code: null, passed: false, attempts: 0, fails: 0 });
    },

    dayKey(t) {
      const d = new Date(t == null ? Date.now() : t);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },

    /* Per-day counters for the activity chart: field is 'checks' or 'passes'. */
    bump(field) {
      const a = (state.activity = state.activity || {});
      const e = (a[Store.dayKey()] = a[Store.dayKey()] || { checks: 0, passes: 0 });
      e[field] = (e[field] || 0) + 1;
      Store.saveSoon();
    },

    log(entry) {
      state.log.unshift(Object.assign({ t: Date.now(), track: state.track }, entry));
      if (state.log.length > MAX_LOG) state.log.length = MAX_LOG;
      saveNow();
    },

    exportJSON() {
      return JSON.stringify(Object.assign({ exportedAt: new Date().toISOString(), app: 'CODEPACE' }, state), null, 2);
    },

    importJSON(text) {
      const data = JSON.parse(text);
      if (!valid(data)) throw new Error('not a CODEPACE v1 export');
      delete data.exportedAt;
      delete data.app;
      state = data;
      saveNow();
    },

    reset() {
      state = fresh();
      saveNow();
    }
  };

  window.addEventListener('beforeunload', () => { if (saveTimer) saveNow(); });
  window.CPStore = Store;
})();
