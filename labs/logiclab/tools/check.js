// Checks LOGICLAB: every question has exactly one right answer at every level, and the builder moves as described.
// Usage: node tools/check.js
const B = require('../js/builder.js'), P = require('../js/puzzles.js');
let checks = 0, bad = 0;
const ok = (c, m) => { checks++; if (!c && bad++ < 20) console.log('FAIL', m); };
const FWD = ['IS LEFT OF', 'IS ABOVE', 'OCCURS BEFORE', 'IS FASTER THAN'];

// Logic: work it out from the printed facts alone. "a before b" must be true if a path of facts leads from a to b.
B.LADDERS.transitive.forEach((lv, i) => {
  let maybes = 0;
  for (let r = 0; r < 1500; r++) {
    const q = P.transitive(lv), next = {};
    const pair = (s) => (FWD.includes(s.rel) ? [s.a, s.b] : [s.b, s.a]);
    q.premises.forEach((p) => { const [a, b] = pair(p); (next[a] = next[a] || []).push(b); });
    const leads = (a, b) => (next[a] || []).some((x) => x === b || leads(x, b));
    const must = q.options.filter((o) => leads(...pair(o)));
    ok(q.premises.length === lv.facts && q.options.length === 4, `logic ${i + 1}: size`);
    ok(must.length === 1 && must[0] === q.options[q.correctIdx], `logic ${i + 1}: ${must.length} answers must be true`);
    ok(new Set(q.options.map((o) => pair(o).join())).size === 4, `logic ${i + 1}: two choices say the same`);
    maybes += q.options.some((o) => !leads(...pair(o)) && !leads(...pair(o).reverse()));
  }
  ok(maybes === (lv.side ? 1500 : 0), `logic ${i + 1}: choices that can't be known`);
});

// Grids: the right choice completes the grid, and no other choice looks the same.
const key = (c) => [c.shape, c.count, c.fillMode, c.rotation].join('|');
B.LADDERS.matrices.forEach((lv, i) => {
  for (let r = 0; r < 1500; r++) {
    const q = P.matrix(lv);
    ok(q.options.length === lv.choices && new Set(q.options.map(key)).size === lv.choices, `grid ${i + 1}: choices`);
    ok(key(q.options[q.correctIdx]) === key(q.cells[8]) && q.activeAxes.length === lv.axes, `grid ${i + 1}: answer`);
  }
});

// Cards: every rule points to its own box.
P.RS_RULES.forEach((rule) => { for (let r = 0; r < 500; r++) { const c = P.card(rule, true); ok(new Set(Object.values(c.targetByRule)).size === 4 && c.correctBin === c.targetByRule[rule], 'card'); } });

// Builder
const DAY = 86400000, T = new Date(2026, 5, 15, 12).getTime();
for (const drill of Object.keys(B.LADDERS)) {
  const size = B.LADDERS[drill].length;
  let saved = null;
  const go = (s, at) => B.start(drill, s, [], (x) => { saved = x; }, at);
  let run = go(null, T);
  ok(run.level === 1, `${drill}: starts at 1`);
  ok(run.answer(true, run.target()).d === 1 && run.half === 1, `${drill}: in time goes up`);
  ok(run.answer(true, run.target() + 1).d === 0, `${drill}: slow stays`);
  ok(run.answer(false, 10).d === -1, `${drill}: wrong goes down`);
  ok(run.answer(false, 10).d === 0 && run.level === 1, `${drill}: stops at the bottom`);
  for (let i = 0; i < 60; i++) run.answer(true, 100);
  ok(run.level === size && run.pace === 0.5, `${drill}: reaches the top, pace at its limit`);
  ok(JSON.parse(JSON.stringify(saved)).step === size * 2 - 1, `${drill}: saved`);
  // a slow but right player still climbs, because the target learns their pace
  run = go(null, T);
  for (let i = 0; i < 40; i++) run.answer(true, run.at.base * 1400);
  ok(run.level === size, `${drill}: 1.4× slower player reached ${run.level}`);
  // someone who can only do level 4 settles around it
  run = go(null, T);
  const seen = [];
  for (let i = 0; i < 200; i++) { run.answer(run.level <= 4, run.at.base * 700); if (i > 50) seen.push(run.level); }
  ok(Math.min(...seen) >= 4 && Math.max(...seen) <= 5, `${drill}: settles at ${Math.min(...seen)}–${Math.max(...seen)}`);
  const at = (days) => go({ step: 9, pace: [], at: T, best: 5 }, T + days * DAY).state.step;
  ok([0, 1, 6, 7, 14, 30, 400].map(at).join() === '9,8,8,7,5,3,3', `${drill}: rest ${[0, 1, 6, 7, 14, 30, 400].map(at)}`);
  ok(B.sanitize(drill, { step: 999, pace: ['x', -1, 1], at: 'no' }).step === size * 2 - 1 && B.sanitize(drill, {}) === null, `${drill}: bad data`);
}
ok(B.seed('transitive', [{ drill: 'transitive', ceiling: 5 }]) === 14 && B.seed('stackspan', [{ drill: 'stackspan', ceiling: 5 }]) === 8, 'seed from older runs');
console.log(`${checks - bad}/${checks} checks ok`);
process.exitCode = bad ? 1 : 0;
