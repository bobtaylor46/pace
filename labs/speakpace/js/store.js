/* SPEAKPACE // STORAGE  (localStorage key "speakpace.v1", schema v1)
 * {
 *   version: 1, answerMode: 'mic' | 'self' | 'type', pinyin: true, freeRoam: false,
 *   ui: { view: 'index' | 'level', level, phase: 'learn' | 'recognize' | 'arrange' | 'produce' | 'sprint', pattern },
 *   levels: { L1: { seen: { patternId: true }, recog: { best, runs }, arrange: { best, runs }, sprint: { best, runs, cleared } } },
 *   items: { 'L1:shi-de:0': { n, ok, last: [bool ≤ 5], ms: [latency ≤ 5], box: 0–5, due: 'YYYY-MM-DD' } },
 *     box/due = spaced review: right → next box (3, 7, 14, 30, 60 days), wrong → box 0 (back tomorrow).
 *     Items saved before review existed have no due date and count as due now.
 *   voice: { pick: 'recorded' or a speechSynthesis voice name (none = recorded), rate: 0.65–1 },
 *   vocab: { style: 'choose' | 'type' | 'aloud', dir, dirs: { 'en-zh' | 'zh-en': { level: 1–4 or a text id, active: [zh],
 *     words: { zh: { streak, n, ok, t, seen, known: already knew it, checked: said they don't } } } } },
 *   texts: { pinyin: 'off' | 'new' | 'all', list: [{ id, t, title, body, words: [[zh, py, en, [meanings]]], grammar, prog: { dir: { active, todo, go } },
 *     read: last reading aloud { t, score, words: [missed, not yet sent to practice] } }], aloud: false = open texts without the microphone,
 *     shelf: { id of a reading in js/content-readings3.js: { prog, read } } },
 *   arrange: { from: 'mine' | 'all', size, runs, best, made: [sentences pasted from an AI: { en, zh, tiles, pins, pid, alts }],
 *     items: { 'sentence without punctuation': { n, ok, last, t } } },
 *     (vocab, texts and arrange were added later: saves from before them simply start these empty)
 *   talk: { 'place:conversation': { n: times finished, best: share right the first time, said: the same without tiles } },
 *   log: [{ t, kind, level, label }], activity: { 'YYYY-MM-DD': { reps, ok } }
 * }
 */
(function () {
  const KEY = 'speakpace.v1';
  const fresh = () => ({ version: 1, answerMode: null, pinyin: true, freeRoam: false, ui: { view: 'index' }, voice: {}, levels: {}, items: {}, vocab: {}, texts: {}, arrange: {}, log: [], activity: {} });
  const valid = (s) => s && typeof s === 'object' && s.version === 1 && typeof s.items === 'object' && Array.isArray(s.log);

  let state;
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null'); state = valid(raw) ? Object.assign(fresh(), raw) : fresh(); } catch (e) { state = fresh(); }

  const dayKey = (t) => { const d = new Date(t == null ? Date.now() : t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  const INTERVALS = [1, 3, 7, 14, 30, 60]; // days until the next review, by box
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d.getTime()); };

  const Store = {
    get state() { return state; },
    dayKey,
    INTERVALS,
    isDue(it) { return !!it && it.n > 0 && (!it.due || it.due <= dayKey()); },
    save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); } },
    level(id) {
      const l = (state.levels[id] = state.levels[id] || {});
      l.seen = l.seen || {};
      l.recog = l.recog || { best: null, runs: 0 };
      l.arrange = l.arrange || { best: null, runs: 0 };
      l.sprint = l.sprint || { best: null, runs: 0, cleared: false };
      return l;
    },
    item(key) { return (state.items[key] = state.items[key] || { n: 0, ok: 0, last: [], ms: [] }); },
    record(key, ok, ms) {
      const it = Store.item(key);
      it.n++; if (ok) it.ok++;
      it.last = it.last.concat(ok).slice(-5);
      if (ms != null) it.ms = it.ms.concat(Math.round(ms)).slice(-5);
      it.box = ok ? Math.min((it.box || 0) + 1, INTERVALS.length - 1) : 0;
      it.due = addDays(INTERVALS[it.box]);
      Store.rep(ok);
    },
    // every single answer goes to the shared log (shared/pace-log.js)
    answer(part, ok, ms, asked, answered) { return window.PaceLog.add('speakpace', part, ok, ms, asked, answered); },
    // one practice answer of any kind, for today's count and the streak
    rep(ok) {
      const a = (state.activity[dayKey()] = state.activity[dayKey()] || { reps: 0, ok: 0 });
      a.reps++; if (ok) a.ok++;
    },
    log(kind, level, label) {
      state.log.unshift({ t: Date.now(), kind, level, label });
      if (state.log.length > 300) state.log.length = 300;
    },
    exportJSON() { return JSON.stringify(Object.assign({ app: 'SPEAKPACE', exportedAt: new Date().toISOString() }, state), null, 2); },
    importJSON(text) {
      const d = JSON.parse(text);
      if (!valid(d)) throw new Error('not a SPEAKPACE v1 export');
      delete d.app; delete d.exportedAt;
      state = Object.assign(fresh(), d);
      Store.save();
    },
    reset() { state = fresh(); Store.save(); window.PaceLog.clear('speakpace'); }
  };
  window.SPStore = Store;
})();
