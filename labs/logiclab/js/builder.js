/* LOGICLAB // BUILDER: difficulty that builds up from how fast and how well you answer.
 *
 * Every exercise has a ladder of levels; a level is two steps wide.
 *   right, within the target time  → one step up
 *   right, but slower              → stay
 *   wrong                          → one step down
 * Target time = the level's base time × your own pace. Pace is learned from your last right answers (all levels), so a
 * careful reader gets a longer target and it tightens as they speed up. Nothing is cut off when the time runs out.
 * The place on the ladder is saved. After days away you restart a little lower (see REST).
 *
 * Saved per exercise: { step, pace: [time ÷ base time of the last right answers], at: ms, best: highest level }
 * No page access here, so tools/check.js can run it.
 */
(function (root) {
  'use strict';
  const STEPS = 2;          // steps per level
  const KEEP = 16;          // right answers that decide your pace
  const MIN = 4;            // fewer than this: the base time is used as it is
  const ROOM = 1.15;        // the target is a little longer than your usual time
  const PACE = [0.5, 1.6];  // the target never leaves this range of the base time
  const REST = [[30, 6], [14, 4], [7, 2], [1, 1]]; // [days away, steps lower]

  const logic = (facts, o) => Object.assign({ facts, flip: true, mix: true, side: false }, o);
  const grid = (axes, rules, choices, base) => ({ axes, rules, choices, base });
  const list = (span, order) => ({ span, order });

  const LADDERS = {
    // base = seconds for one question
    transitive: [
      logic(2, { flip: false, mix: false }), logic(2), logic(3, { flip: false }), logic(3),
      logic(4, { flip: false }), logic(4), logic(4, { side: true }), logic(5), logic(5, { side: true }),
      logic(6), logic(6, { side: true }), logic(7, { side: true })
    ].map((l) => Object.assign(l, {
      base: 4 + l.facts * 3.5 + (l.side ? 3 : 0),
      text: `${l.facts} facts` + (l.side ? ', one off to the side' : !l.mix ? ', in order' : !l.flip ? ', shuffled' : ', worded both ways')
    })),
    // rules: easy = a row or column stays the same · all · hard = it changes in every square
    matrices: [
      grid(1, 'easy', 4, 8), grid(1, 'all', 4, 9), grid(2, 'easy', 4, 11), grid(2, 'all', 4, 13), grid(2, 'hard', 6, 16),
      grid(3, 'easy', 6, 17), grid(3, 'all', 6, 21), grid(3, 'hard', 6, 25), grid(4, 'all', 6, 29), grid(4, 'hard', 6, 34)
    ].map((l) => Object.assign(l, {
      text: `${l.axes} pattern${l.axes > 1 ? 's' : ''} at once` + (l.rules === 'hard' ? ', all moving' : '') + `, ${l.choices} choices`
    })),
    // base = seconds for one card · streak = right cards in a row before the rule changes, [from, to]
    ruleshift: [
      { rules: 2, streak: [4, 4], hint: true, base: 4 }, { rules: 3, streak: [4, 4], hint: true, base: 4 },
      { rules: 3, streak: [3, 5], hint: true, base: 4 }, { rules: 3, streak: [3, 5], hint: false, base: 4 },
      { rules: 3, streak: [3, 4], hint: false, base: 3.5 }, { rules: 4, streak: [4, 4], hint: true, base: 5 },
      { rules: 4, streak: [3, 5], hint: false, base: 5 }, { rules: 4, streak: [3, 4], hint: false, base: 4.5 }
    ].map((l) => Object.assign(l, {
      text: `${l.rules} possible rules` + (l.streak[0] !== l.streak[1] ? ', changing at any time' : '') + (l.hint ? '' : ', no hints')
    })),
    // base = seconds for one item: its true/false question and typing it back
    stackspan: [
      list(3, 'forward'), list(3, 'reverse'), list(4, 'forward'), list(4, 'reverse'), list(5, 'forward'), list(5, 'reverse'),
      list(6, 'forward'), list(6, 'reverse'), list(7, 'forward'), list(7, 'reverse'), list(8, 'forward'), list(8, 'reverse')
    ].map((l, i) => Object.assign(l, {
      base: l.order === 'reverse' ? 6.5 : 5.5,
      show: 1300 - i * 40, // ms each item stays on screen
      text: `${l.span} items, ${l.order === 'reverse' ? 'backwards' : 'same order'}`
    }))
  };

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const median = (a) => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const top = (drill) => LADDERS[drill].length * STEPS - 1;

  /* Saved data → clean data, or null. */
  function sanitize(drill, raw) {
    if (!raw || typeof raw !== 'object' || !Number.isFinite(raw.step)) return null;
    return {
      step: clamp(Math.round(raw.step), 0, top(drill)),
      pace: (Array.isArray(raw.pace) ? raw.pace : []).filter((x) => Number.isFinite(x) && x > 0).slice(-KEEP),
      at: Number.isFinite(raw.at) ? raw.at : 0,
      best: clamp(Math.round(raw.best) || 0, 0, LADDERS[drill].length)
    };
  }

  /* First time with the builder: begin near where the runs from before it ended, instead of at the bottom. */
  function seed(drill, sessions) {
    const old = (sessions || []).filter((s) => s.drill === drill).slice(-5);
    if (!old.length) return 0;
    if (drill === 'matrices') return 2 * STEPS;
    if (drill === 'ruleshift') return STEPS;
    const reached = Math.max(...old.map((s) => s.ceiling || 0));
    const i = LADDERS[drill].findIndex((l) => (l.facts || l.span) >= reached);
    return (i < 0 ? 0 : i) * STEPS;
  }

  const DAY = 86400000;
  const dayNo = (t) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };

  /* One run of an exercise. save(state) is called after every change. */
  function start(drill, saved, sessions, save, now) {
    const t = now || Date.now();
    const clean = sanitize(drill, saved);
    const state = clean || { step: seed(drill, sessions), pace: [], at: 0, best: 0 };
    const away = clean && clean.at ? Math.max(0, dayNo(t) - dayNo(clean.at)) : 0;
    const drop = (REST.find(([d]) => away >= d) || [0, 0])[1];
    state.step = Math.max(0, state.step - drop);
    const ladder = LADDERS[drill];
    let from = 0, high = 0;

    const run = {
      drill, away, size: ladder.length, state,
      get level() { return Math.floor(state.step / STEPS) + 1; },
      get half() { return state.step % STEPS; },   // steps already made inside this level
      get at() { return ladder[run.level - 1]; },
      get from() { return from; },
      get high() { return high; },                 // highest level answered correctly in this run
      get pace() { return state.pace.length < MIN ? 1 : clamp(median(state.pace) * ROOM, PACE[0], PACE[1]); },
      /* target in ms for n units (a question, a card, or n list items) */
      target(n) { return Math.round(run.at.base * run.pace * (n || 1) * 2) * 500; },
      /* a right answer took ms: remember it for the pace */
      learn(ms, n) { state.pace = state.pace.concat(Math.round((ms / 1000 / (run.at.base * (n || 1))) * 1000) / 1000).slice(-KEEP); },
      cleared() { high = Math.max(high, run.level); state.best = Math.max(state.best, run.level); },
      /* d = 1, 0 or -1. Returns { d, level: how the level itself changed } */
      move(d, when) {
        const was = run.level, step = state.step;
        state.step = clamp(state.step + d, 0, top(drill));
        state.at = when || Date.now();
        if (save) save({ step: state.step, pace: state.pace.slice(), at: state.at, best: state.best });
        return { d: state.step - step, level: run.level - was };
      },
      /* the usual case: one answer */
      answer(ok, ms, n) {
        const target = run.target(n), inTime = ms <= target;
        if (ok) { run.cleared(); run.learn(ms, n); }
        return Object.assign(run.move(ok ? (inTime ? 1 : 0) : -1), { ok, inTime, target });
      }
    };
    from = run.level;
    return run;
  }

  const api = { STEPS, LADDERS, sanitize, seed, start };
  root.LLBuilder = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
