/* CAREERPACE // STORAGE  (localStorage key "careerpace.v1", schema v1)
 * {
 *   version: 1,
 *   target: { label, date: 'YYYY-MM-DD' },          // e.g. "Summer 2027 internships", the date applications open
 *   projects: [{ id, name, pitch, stack, repo, demo, notes, archived,
 *                ms: { runs, readme, results, published }   // each: null or epoch ms when it was done
 *                created, updated }],
 *   apps: [{ id, company, role, link, deadline: 'YYYY-MM-DD' | '', status, notes,
 *            history: [{ s, t }], created, updated }],
 *   log: [{ t, kind: 'project'|'milestone'|'app'|'status'|'target', label }],
 *   ui: { view }
 * }
 */
(function () {
  const KEY = 'careerpace.v1';
  const MAX_LOG = 300;

  const MILESTONES = [
    { id: 'runs', label: 'RUNS END-TO-END', desc: 'Clone, install, run: it works on a fresh machine without you explaining anything.' },
    { id: 'readme', label: 'README', desc: 'Problem, approach, results, how to run. A recruiter understands it in 30 seconds.' },
    { id: 'results', label: 'RESULTS & DEMO', desc: 'Numbers or visuals: metrics, before/after images, a GIF or a short video.' },
    { id: 'published', label: 'PUBLISHED', desc: 'Public repo, pinned on GitHub, linked from your CV / LinkedIn.' }
  ];

  const STATUSES = [
    { id: 'wishlist', label: 'WISHLIST', active: true },
    { id: 'applied', label: 'APPLIED', active: true },
    { id: 'oa', label: 'ONLINE ASSESSMENT', active: true },
    { id: 'interview', label: 'INTERVIEW', active: true },
    { id: 'offer', label: 'OFFER', active: false },
    { id: 'rejected', label: 'CLOSED', active: false }
  ];

  const fresh = () => ({ version: 1, target: { label: '', date: '' }, projects: [], apps: [], log: [], ui: { view: 'overview' } });
  const valid = (s) => s && typeof s === 'object' && s.version === 1 && Array.isArray(s.projects) && Array.isArray(s.apps);

  function normalize(s) {
    s.target = Object.assign({ label: '', date: '' }, s.target || {});
    s.log = Array.isArray(s.log) ? s.log : [];
    s.ui = s.ui || { view: 'overview' };
    s.projects.forEach((p) => { p.ms = Object.assign({ runs: null, readme: null, results: null, published: null }, p.ms || {}); });
    s.apps.forEach((a) => { a.history = Array.isArray(a.history) ? a.history : []; if (!STATUSES.some((x) => x.id === a.status)) a.status = 'wishlist'; });
    return s;
  }

  let state;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    state = valid(raw) ? normalize(raw) : fresh();
  } catch (e) {
    state = fresh();
  }

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const Store = {
    MILESTONES,
    STATUSES,
    get state() { return state; },
    uid,
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { console.warn('save failed', e); return false; }
    },
    log(kind, label) {
      state.log.unshift({ t: Date.now(), kind, label });
      if (state.log.length > MAX_LOG) state.log.length = MAX_LOG;
    },
    exportJSON() {
      return JSON.stringify(Object.assign({ app: 'CAREERPACE', exportedAt: new Date().toISOString() }, state), null, 2);
    },
    importJSON(text) {
      const data = JSON.parse(text);
      if (!valid(data)) throw new Error('not a CAREERPACE v1 export');
      delete data.app;
      delete data.exportedAt;
      state = normalize(data);
      Store.save();
    },
    reset() { state = fresh(); Store.save(); }
  };

  window.CareerStore = Store;
})();
