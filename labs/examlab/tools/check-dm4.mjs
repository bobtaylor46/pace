// EXAMLAB // checks for Discrete Math chapter 4 (packs/dm4.js). Run: node labs/examlab/tools/check-dm4.mjs
// 1) The helpers reproduce the answers of the class slides (Ch4.1–4.4).
// 2) Every chapter-4 topic generator, at every difficulty, gives one right answer and 3 different wrong ones.
// 3) Every chapter-4 LEARN animation renders and ends on the class answer.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
for (const f of ['../js/kit.js', '../packs/dm.js', '../packs/dm-anim.js', '../packs/dm4.js']) {
  const p = path.join(here, f);
  vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
}
const D4 = window.DM4, { C, P, fact } = D4;
let fails = 0, passes = 0;
const eq = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) passes++;
  else { fails++; console.log(`FAIL ${name}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`); }
};

// ── 4.1 ──
eq('4.1 binary / ternary strings of length 4', [2 ** 4, 3 ** 4], [16, 81]);
eq('4.1 Illinois plates 26³·10³ + 26²·10⁴', 26 ** 3 * 10 ** 3 + 26 ** 2 * 10 ** 4, 24336000);
const C4 = D4.GRAPHS[0];
eq('4.1 4-cycle, 4 colours = 84 (brute force)', D4.colorings(4, C4.e, 4), 84);
eq('4.1 4-cycle by cases 4·3·2·2 + 4·3·3', 4 * 3 * 2 * 2 + 4 * 3 * 3, 84);
D4.GRAPHS.forEach((g) => [3, 4, 5].forEach((k) => {
  const prod = { 'a path': k * (k - 1) ** 3, 'a triangle with a tail': k * (k - 1) * (k - 2) * (k - 1), 'a 4-cycle with a diagonal': k * (k - 1) * (k - 2) ** 2, 'a star': k * (k - 1) ** 3, 'a 4-cycle': k * (k - 1) * (k - 2) ** 2 + k * (k - 1) ** 2, 'a house (square with a roof)': k * (k - 1) * (k - 2) * ((k - 1) + (k - 2) * (k - 2)) }[g.nm];
  eq(`4.1 ${g.nm}, ${k} colours: hand formula = brute force`, D4.colorings(g.ids.length, g.e, k), prod);
}));
eq('4.1 magnets P(26, 3), C(26, 3)', [P(26, 3), C(26, 3)], [15600, 2600]);
eq('4.1 MATER, MAMMA', [D4.arrangements('MATER'), D4.arrangements('MAMMA')], [120, 10]);
eq('4.1 K8 edges', C(8, 2), 28);
eq('4.1 quinary: strings, distinct digits, 3-sets', [5 ** 4, P(5, 4), C(5, 3)], [625, 120, 10]);
eq('4.1 7 tacos of 3 types', C(9, 2), 36);
// ── 4.2 ──
eq('4.2 OATS strings P(4, 3); subsets C(5, 3)', [P(4, 3), C(5, 3)], [24, 10]);
eq('4.2 urn: 10 balls, 4 drawn', [10 ** 4, P(10, 4), C(10, 4)], [10000, 5040, 210]);
eq('4.2 GOURMAND, OGGOGOGG', [D4.arrangements('GOURMAND'), D4.arrangements('OGGOGOGG')], [40320, 56]);
eq('4.2 8 bones, 5 dogs', C(12, 4), 495);
const PK = D4.POKER;
eq('4.2 poker counts', [C(52, 5), 4 * C(13, 5), 10 * 4 ** 5, 13 * C(4, 3) * 12 * C(4, 2), C(13, 2) * C(4, 2) ** 2 * 44, 13 * 48, 13 * C(4, 3) * C(12, 2) * 16, 13 * C(4, 2) * C(12, 3) * 64], [PK.all[1], PK.flush[1], PK.straight[1], PK.full[1], PK.two[1], PK.four[1], PK.three[1], PK.pair[1]]);
eq('4.2 C(n, k) = C(n, n − k); Pascal', [C(20, 17) === C(20, 3), C(10, 4) === C(9, 3) + C(9, 4)], [true, true]);
// ── 4.3 ──
eq('4.3 tournament 270 players', 270 - 1, 269);
eq('4.3 campfire 10 people = 10!/20', fact(10) / 20, 181440);
eq('4.3 LAKER, RAKER, RARER', [D4.arrangements('LAKER'), D4.arrangements('RAKER'), D4.arrangements('RARER')], [120, 60, 20]);
eq('4.3 HOPELESSNESS = 12!/(3!·4!) (3 E, 4 S)', D4.arrangements('HOPELESSNESS'), fact(12) / (fact(3) * fact(4)));
// ── 4.4 ──
eq('4.4 two dice total 8', D4.diceWays(6, 8), 5);
eq('4.4 two 4-sided dice total 5', D4.diceWays(4, 5), 4);
eq('4.4 10 flips, 3 heads', [C(10, 3), 2 ** 10], [120, 1024]);
eq('4.4 3 boys of 10/20 ≈ 0.105', Math.round((C(10, 3) / C(20, 3)) * 1000) / 1000, 0.105);
eq('4.4 E(heads in 3 flips) = 1.5', (0 * 1 + 1 * 3 + 2 * 3 + 3 * 1) / 8, 1.5);
eq('4.4 T→B 4 east, 3 south', C(7, 4), 35);

// ── generators ──
const pack = window.EXAM_PACKS.find((p) => p.id === 'dm');
const mine = new Set(['c1', 'c2', 'c3', 'c4']);
const topics = pack.topics.filter((t) => mine.has(t.unit));
const bad = /undefined|NaN|\[object|Infinity|null/;
for (const t of topics) {
  for (let d = 0; d <= 100; d += 4) {
    for (let rep = 0; rep < 25; rep++) {
      let q;
      try { q = t.gen(d); } catch (e) { fails++; console.log(`FAIL ${t.id} d=${d} threw: ${e.stack}`); break; }
      const wrong = [...new Set(q.w.map(String))].filter((x) => x !== String(q.a));
      if (wrong.length < 3) { fails++; console.log(`FAIL ${t.id} d=${d}: only ${wrong.length} distinct wrong answers\n   q=${q.q}\n   a=${q.a}\n   w=${JSON.stringify(q.w)}`); break; }
      const all = [q.q, q.fig || '', q.a, ...wrong.slice(0, 3), q.why].join(' ');
      if (bad.test(all)) { fails++; console.log(`FAIL ${t.id} d=${d}: bad text ${all.match(bad)[0]}\n${all.slice(0, 400)}`); break; }
      if (/^-|−\d+$/.test(String(q.a)) && !/gain/.test(q.q)) { fails++; console.log(`FAIL ${t.id} d=${d}: negative answer ${q.a}\n   q=${q.q}`); break; }
      passes++;
    }
  }
}
// ── LEARN animations ──
const ends = window.DM4_ANIM_ENDS || {};
let animated = 0;
for (const t of topics) {
  if (!t.anim) continue;
  animated++;
  let fr;
  try { fr = t.anim(); } catch (e) { fails++; console.log(`FAIL anim ${t.id} threw: ${e.stack}`); continue; }
  if (!Array.isArray(fr) || fr.length < 2) { fails++; console.log(`FAIL anim ${t.id}: ${fr && fr.length} frames`); continue; }
  const badF = fr.findIndex((f) => !f.note || /undefined|NaN|\[object/.test((f.fig || '') + f.note));
  if (badF >= 0) { fails++; console.log(`FAIL anim ${t.id} frame ${badF}: ${(fr[badF].fig || '').slice(0, 200)} ${fr[badF].note}`); continue; }
  if (ends[t.id] && !fr[fr.length - 1].note.includes(ends[t.id])) { fails++; console.log(`FAIL anim ${t.id} ends with: ${fr[fr.length - 1].note}\n   want: ${ends[t.id]}`); continue; }
  passes++;
}
console.log(`chapter 4: ${pack.units.filter((u) => mine.has(u.id)).length} units, ${topics.length} topics, ${animated} animated; pack now ${pack.topics.length} topics`);
console.log(`${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
