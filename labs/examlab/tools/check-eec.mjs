// EXAMLAB // checks for the Electric Circuits (EEC) pack. Run: node labs/examlab/tools/check-eec.mjs
// 1) The circuit solver reproduces the answers of the class slides (Ch4–Ch6).
// 2) Every topic generator, at every difficulty, gives a question with one right answer and 3 different wrong ones.
// 3) Every LEARN animation renders and ends on the class answer.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
for (const f of ['../js/kit.js', '../packs/eec-kit.js', '../packs/eec.js', '../packs/eec-anim.js']) {
  const p = path.join(here, f);
  if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
}
const E = window.EEC;
let fails = 0, passes = 0;
const near = (name, got, want) => {
  const ok = Array.isArray(want) ? want.every((w, i) => Math.abs(got[i] - w) < 1e-6 * Math.max(1, Math.abs(w))) : Math.abs(got - want) < 1e-6 * Math.max(1, Math.abs(want));
  if (ok) passes++; else { fails++; console.log(`FAIL ${name}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`); }
};
const sh = (...parts) => ({ at: 'shunt', parts }), se = (p) => Object.assign({ at: 'series' }, p);
const R = (v, x) => Object.assign({ k: 'R', v }, x || {}), V = (v, x) => Object.assign({ k: 'V', v }, x || {}), I = (v, dir, x) => Object.assign({ k: 'I', v, dir }, x || {});
const out = { at: 'out' };

// ── Ch5 slides ──
near('Ch5 s9 homogeneity: Vout', E.ladderRun([sh(V(12)), se(R(2)), sh(R(3)), se(R(4)), sh(R(2)), out], 'open').vout, 2);
const s15 = [sh(R(1)), se(R(2)), sh(I(2, 'up', { id: 'i' })), se(V(3, { pol: -1, id: 'v' })), sh(R(6)), out];
near('Ch5 s15 superposition: total', E.ladderRun(s15, 'open').vout, 6);
near('Ch5 s15 current source alone', E.ladderRun(s15, 'open', { kill: true, keep: 'i' }).vout, 4);
near('Ch5 s15 voltage source alone', E.ladderRun(s15, 'open', { kill: true, keep: 'v' }).vout, 2);
const s36 = [sh(V(12)), se(R(3)), sh(R(6)), se(R(2)), sh(I(2, 'up')), se(R(4)), sh(R(8)), out];
near('Ch5 s36 Vo', E.ladderRun(s36, 'open').vout, 8);
const th37 = E.thevenin(s36.slice(0, 6).concat([out]));
near('Ch5 s37 Thevenin of part A (V, R)', [th37.voc, th37.rth], [16, 8]);
const s35 = [sh(V(12)), se(R(6)), sh(R(6)), se(R(2)), out], th35 = E.thevenin(s35);
near('Ch5 s35 Voc, Rth', [th35.voc, th35.rth], [6, 5]);
near('Ch5 s35 Vo with 1k', E.ladderRun(s35, 'load', { load: 1 }).vout, 1);
const s39 = [sh(V(6)), se(R(6)), sh(R(3), V(12, { pol: -1 })), se(R(2)), sh(R(4)), out];
near('Ch5 s39 Vo', E.ladderRun(s39, 'open').vout, -3);
const th39 = E.thevenin([sh(V(6)), se(R(6)), sh(R(3), V(12, { pol: -1 })), out]);
near('Ch5 s39 Vth, Rth', [th39.voc, th39.rth], [-6, 2]);
near('Ch5 s40 Vo (Norton)', E.ladderRun([sh(V(12)), se(R(3)), sh(I(2, 'down')), se(R(4)), sh(R(2)), out], 'open').vout, 4 / 3);
const s47 = [sh({ k: 'E', gain: 2, ctrl: { i: 'x' } }), se(R(2)), sh(R(1, { id: 'x' })), se(R(3)), sh(R(2)), out];
near('Ch5 s47 dependent only: Rth = 10/7', E.thevenin(s47).rth, 10 / 7);
near('Ch5 s44 formula a=1 R1=2 R2=3', E.thevenin([sh(R(2), { k: 'E', gain: 1, ctrl: { i: 'x' } }), sh(R(3, { id: 'x' })), out]).rth, 1.5);
// ── Ch6 slides ──
const s21 = [sh(V(9)), se(R(6)), se({ k: 'L', id: 'L1' }), sh({ k: 'C', id: 'C1' }), sh(I(3, 'up')), se(R(3)), se({ k: 'L', id: 'L2' }), sh({ k: 'C', id: 'C2' }), sh(R(6))];
const r21 = E.ladderRun(s21, 'open');
near('Ch6 s21 IL1, IL2, VC1, VC2', [r21.iThrough('L1'), r21.iThrough('L2'), r21.vAcross('C1'), r21.vAcross('C2')], [-1.2, 1.8, 16.2, 10.8]);
const P7 = E.pwl([[0, 0], [6, 24], [8, 0], [10, 0]]);
near('Ch6 s7 i = C dv/dt (5 µF)', [5 * P7.slope(3), 5 * P7.slope(7)], [20, -60]);
near('Ch6 s22 v = L di/dt (10 mH)', 10 * E.pwl([[0, 0], [2, 20], [4, 0]]).slope(1), 100);
near('Ch6 s23 inductor 0.1 H, i(0) = 2 A, 2 V for 2 s', 2 + E.pwl([[0, 0], [0, 2], [2, 2], [2, 0], [4, 0]]).area(3) / 0.1, 42);
near('Ch6 s37 Ceq', E.ladderEq([{ at: 'in' }, se({ v: 3 }), se({ v: 12 }), sh({ v: 6 }, { v: 3 }), sh({ v: 2 })], 'C'), 1.5);
near('Ch6 s43 Leq', E.ladderEq([{ at: 'in' }, se({ v: 2 }), sh({ v: 6 }), sh({ v: 4 })], 'L'), 4.4);
near('Ch6 s44 Leq', E.ladderEq([{ at: 'in' }, se({ v: 6 }), sh({ v: 6 }), sh({ v: 6 }, { v: 2 })], 'L'), 66 / 7);
near('Ch6 s51 integrator at 0.1 s (RC = 1 ms)', -E.pwl([[0, 0], [0, 20], [100, 20], [100, -20], [200, -20]]).area(100) / 1000, -2);

// ── generators ──
const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'eec');
if (!pack) { console.log('FAIL no eec pack'); process.exit(1); }
const bad = /undefined|NaN|\[object|Infinity|null/;
for (const t of pack.topics) {
  if (!pack.units.some((u) => u.id === t.unit)) { fails++; console.log(`FAIL ${t.id}: unknown unit ${t.unit}`); }
  for (let d = 0; d <= 100; d += 4) {
    for (let rep = 0; rep < 12; rep++) {
      let q;
      try { q = t.gen(d); } catch (e) { fails++; console.log(`FAIL ${t.id} d=${d} threw: ${e.stack}`); break; }
      const wrong = [...new Set(q.w.map(String))].filter((x) => x !== String(q.a));
      if (wrong.length < 3) { fails++; console.log(`FAIL ${t.id} d=${d}: only ${wrong.length} distinct wrong answers\n   a=${q.a}\n   w=${JSON.stringify(q.w)}`); break; }
      const all = [q.q, q.fig || '', q.a, ...wrong.slice(0, 3), q.why].join(' ');
      if (bad.test(all)) { fails++; console.log(`FAIL ${t.id} d=${d}: bad text ${all.match(bad)[0]}\n${all.slice(0, 500)}`); break; }
      passes++;
    }
  }
}
// ── LEARN animations ──
const ends = window.EEC_ANIM_ENDS || {};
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
