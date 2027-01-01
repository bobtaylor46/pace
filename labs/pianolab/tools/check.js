// Checks MOVING SCORE: the music of every level, the accidentals in each bar, and how the level moves.
// Usage: node labs/pianolab/tools/check.js
const G = require('../js/game.js');
let checks = 0, bad = 0;
const ok = (c, m) => { checks++; if (!c && bad++ < 20) console.log('FAIL', m); };

G.LEVELS.forEach((l, i) => {
  const st = { d: null }, seen = new Set();
  let acc = 0, n = 0;
  for (let b = 0; b < 800; b++) {
    const ns = G.bar(l, b * 4, st, () => 0, (m) => m === 72), says = {};
    let at = b * 4;
    ns.forEach((x) => {
      ok(x.beat === at, `level ${i + 1}: notes follow each other`); at += x.len;
      ok(x.d >= l.lo && x.d <= l.hi, `level ${i + 1}: ${x.L}${x.o} is out of range`);
      ok(x.m !== 72, `level ${i + 1}: uses a key that may not sound`);
      if (x.sign) says[x.d] = { '♯': 1, '♭': -1, '♮': 0 }[x.sign];
      ok((says[x.d] || 0) === x.a, `level ${i + 1}: the page doesn't say ${x.L}${x.o} with ${x.a}`); // read as a player reads it
      ok(x.m === G.midi(x.d, x.a), `level ${i + 1}: key`);
      seen.add(x.d); n++; acc += x.a ? 1 : 0;
    });
    ok(at === b * 4 + 4, `level ${i + 1}: a bar is 4 beats`);
  }
  const all = l.hi - l.lo + 1 - (l.lo <= 35 && l.hi >= 35 && !l.acc ? 1 : 0);
  ok(seen.size === all, `level ${i + 1}: ${seen.size} of ${all} notes come up`);
  ok(Math.abs(acc / n - l.acc) < .05, `level ${i + 1}: share of sharps and flats ${acc / n}`);
});

// The place on the ladder settles where about 80% is right, whoever plays.
[3, 9, 15].forEach((skill) => {
  let p = 0, streak = 0, sum = 0, k = 0;
  for (let i = 0; i < 20000; i++) {
    const right = Math.random() < 1 / (1 + Math.exp((p - skill) * 1.2));
    streak = right ? streak + 1 : 0; p = G.move(p, right, streak);
    if (i > 2000) { sum += p; k++; }
  }
  ok(Math.abs(sum / k - skill) < 1.8, `a player at ${skill} settles at ${(sum / k).toFixed(1)}`);
});
let p = 0; for (let i = 1; i <= 400; i++) p = G.move(p, true, i); ok(p === G.TOP, 'always right ends at the top');
for (let i = 0; i < 100; i++) p = G.move(p, false, 0); ok(p === 0, 'always wrong ends at the bottom');
for (let q = 0; q < G.TOP; q += .1) ['treble', 'bass', 'grand'].forEach((c) => { const s = G.setting(q, c); ok(s.level.clef === c && s.bpm >= 38 && s.bpm <= 150, `tempo ${s.bpm} at ${q.toFixed(1)} ${c}`); });
for (let q = .1; q < G.TOP; q += .1) { const bpm = (x) => G.setting(x, G.LEVELS[Math.floor(x)].clef).bpm; ok(Math.abs(bpm(q) - bpm(q - .1)) < 20, `tempo jumps at ${q}`); }
[null, 5, { p: 'x' }, { p: 99, rounds: [null, {}], lag: 3 }, { p: -4, input: 'drum' }].forEach((r) => { const c = G.clean(r); ok(c.p >= 0 && c.p <= G.TOP && Array.isArray(c.rounds) && !c.rounds.length && Number.isFinite(c.lag.mic), 'damaged data is repaired'); });
console.log(`${checks - bad}/${checks} checks ok`);
process.exit(bad ? 1 : 0);
