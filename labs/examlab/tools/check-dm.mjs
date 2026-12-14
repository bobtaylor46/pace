// EXAMLAB // checks for the Discrete Math (DM) pack. Run: node labs/examlab/tools/check-dm.mjs
// 1) The pack's helpers reproduce the answers of the class slides (Ch3.1–3.5).
// 2) Every topic generator, at every difficulty, gives a question with one right answer and 3 different wrong ones.
// 3) Every LEARN animation renders and ends on the class answer.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
for (const f of ['../js/kit.js', '../packs/dm.js', '../packs/dm-anim.js']) {
  const p = path.join(here, f);
  vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
}
const D = window.DM;
let fails = 0, passes = 0;
const eq = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) passes++;
  else { fails++; console.log(`FAIL ${name}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`); }
};
const iter = (start, base, f, n) => { const s = []; base.forEach((v, i) => { s[start + i] = v; }); for (let k = start + base.length; k <= n; k++) s[k] = f(s, k); return s.slice(start, n + 1); };

// ── 3.1 ──
eq('3.1 squares S(q0..q2)', iter(0, [1], (s, n) => 4 * s[n - 1], 2), [1, 4, 16]);
eq('3.1 salary months 1–3', iter(1, [2000], (s, n) => Math.round(s[n - 1] * 1.1), 3), [2000, 2200, 2420]);
eq('3.1 S-numbers', iter(1, [1], (s, n) => s[n - 1] + 2 * n - 1, 7), [1, 4, 9, 16, 25, 36, 49]);
eq('3.1 odd numbers P(1..3)', iter(1, [1], (s, n) => 2 + s[n - 1], 3), [1, 3, 5]);
eq('3.1 perfect tree V(0..3)', iter(0, [1], (s, n) => 2 * s[n - 1] + 1, 3), [1, 3, 7, 15]);
eq('3.1 perfect tree vertices drawn', [0, 1, 2, 3].map((h) => D.size(D.perfect(h))), [1, 3, 7, 15]);
eq('3.1 complete graph E(1..5)', iter(1, [0], (s, n) => s[n - 1] + n - 1, 5), [0, 1, 3, 6, 10]);
eq('3.1 Fibonacci F(1..7)', iter(1, [1, 1], (s, n) => s[n - 1] + s[n - 2], 7), [1, 1, 2, 3, 5, 8, 13]);
eq('3.1 nobelium 2048 atoms: hours to one atom', iter(0, [2048], (s, n) => s[n - 1] / 2, 11).indexOf(1), 11);
// ── 3.2 ──
eq('3.2 triangular t(n) = (n² + n)/2 matches T', iter(1, [1], (s, n) => s[n - 1] + n, 8), [1, 2, 3, 4, 5, 6, 7, 8].map((n) => (n * n + n) / 2));
eq('3.2 preview 3, 7, 11, … = 4n − 1', iter(1, [3], (s, n) => s[n - 1] + 4, 7), [1, 2, 3, 4, 5, 6, 7].map((n) => 4 * n - 1));
eq('3.2 Q(n) = 2n + 3', iter(0, [3], (s, n) => s[n - 1] + 2, 6), [0, 1, 2, 3, 4, 5, 6].map((n) => 2 * n + 3));
// ── 3.3 ──
eq('3.3 H(2), H(3)', iter(1, [1], (s, n) => s[n - 1] + 6 * n - 6, 3).slice(1), [7, 19]);
eq('3.3 S (3, +3, +7): 6, 10, 9, 13, 17, 20 in; 4, 5, 8, 11 out', [6, 10, 9, 13, 17, 20, 4, 5, 8, 11].map((n) => D.inSet(3, 3, 7, n)), [true, true, true, true, true, true, false, false, false, false]);
eq('3.3 (ABC)ᴿ', D.revLines('ABC'), ['(ABC)ᴿ', 'C(AB)ᴿ', 'CB(A)ᴿ', 'CBA']);
eq('3.3 palindromes ABA, AA, AAAA; not AB', ['ABA', 'AA', 'AAAA', 'AB'].map(D.isPal), [true, true, true, false]);
// ── 3.4 ──
const kochPer = (n) => D.fr(3 * Math.pow(4, n - 1), Math.pow(3, n - 1));
eq('3.4 Koch perimeters K(1..3)', [1, 2, 3].map(kochPer), ['3', '4', '16/3']);
eq('3.4 Koch segments K(2)', D.kochPts(2).length, 12);
const X = [4]; for (let i = 0; i < 2; i++) X.push(X[X.length - 1] ** 2 + 6);
eq('3.4 set X: 4, 22, 490, all even', [X, X.every((x) => x % 2 === 0)], [[4, 22, 490], true]);
// ── 3.5 ──
eq('3.5 Sum(3, 1, 4, 2)', D.LISTF[0].f([3, 1, 4, 2]), 10);
const bst = D.bstOf(['zork', 'snork', 'gork', 'fork', 'pork', 'cork', 'bork'].sort());
eq('3.5 perfect BST: root, children', [bst.v, bst.l.v, bst.r.v], ['gork', 'cork', 'snork']);
eq('3.5 InOrder is sorted', D.ino(bst).map((x) => x.v).join(', '), 'bork, cork, fork, gork, pork, snork, zork');
eq('3.5 activity: pre-order gives gork, cork, bork, fork, snork, pork, zork', D.pre(bst).map((x) => x.v).join(', '), 'gork, cork, bork, fork, snork, pork, zork');
eq('3.5 T(X) = T(Xl), T(Xr), v', D.post(bst).map((x) => x.v).join(', '), 'bork, fork, cork, pork, zork, snork, gork');
const n = D.node, ex = n('×', n('÷', n('+', n(3), n(2)), n('−', n(12), n(3))), n('+', n(6), n(4)));
eq('3.5 [(3 + 2)/(12 − 3)]·(6 + 4)', Math.round(D.evalT(ex) * 9), 50);
eq('3.5 post-order', D.post(ex).map((x) => x.v).join(' '), '3 2 + 12 3 − ÷ 6 4 + ×');
eq('3.5 height of a 7-node perfect tree', D.height(D.perfect(2)), 2);

// ── generators ──
const pack = window.EXAM_PACKS.find((p) => p.id === 'dm');
const bad = /undefined|NaN|\[object|Infinity|null/;
for (const t of pack.topics) {
  if (!pack.units.some((u) => u.id === t.unit)) { fails++; console.log(`FAIL ${t.id}: unknown unit ${t.unit}`); }
  for (let d = 0; d <= 100; d += 4) {
    for (let rep = 0; rep < 12; rep++) {
      let q;
      try { q = t.gen(d); } catch (e) { fails++; console.log(`FAIL ${t.id} d=${d} threw: ${e.stack}`); break; }
      const wrong = [...new Set(q.w.map(String))].filter((x) => x !== String(q.a));
      if (wrong.length < 3) { fails++; console.log(`FAIL ${t.id} d=${d}: only ${wrong.length} distinct wrong answers\n   q=${q.q}\n   a=${q.a}\n   w=${JSON.stringify(q.w)}`); break; }
      const all = [q.q, q.fig || '', q.a, ...wrong.slice(0, 3), q.why].join(' ');
      if (bad.test(all)) { fails++; console.log(`FAIL ${t.id} d=${d}: bad text ${all.match(bad)[0]}\n${all.slice(0, 400)}`); break; }
      passes++;
    }
  }
}
// ── LEARN animations ──
const ends = window.DM_ANIM_ENDS || {};
let animated = 0;
for (const t of pack.topics) {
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
console.log(`${pack.topics.length} topics, ${animated} animated`);
console.log(`${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
