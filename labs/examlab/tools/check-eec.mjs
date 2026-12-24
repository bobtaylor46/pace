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
for (const f of ['../js/kit.js', '../packs/eec-kit.js', '../packs/eec.js', '../packs/eec-anim.js', '../packs/eec-demo.js', '../packs/eec-demo5.js', '../packs/eec-demo6.js']) {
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
// ── LEARN pattern demos: every number set, hand-worked answer against the circuit solver ──
const CLASS = { load: 8.4, ammeter: 9, phono: 999, invsat: -10 };
// Ch5: the answers printed on the slides, by the labels in run.chk
const CLASS5 = {
  homv: { V_out: 2 }, homi: { 'Iₒ': 3 }, supvi: { 'V′': 4, 'V″': 2, 'Vₒ': 6 }, sup3: { 1: -1.5, 2: -1.5, 'Iₒ': -3 }, supt: { 'V′': 18 / 7 }, trn1: { 'circuit 0': 8 },
  thone: { V_OC: 6, R_TH: 5, 'Vₒ': 1 }, thtwo: { V_OC: 16, R_TH: 8, 'Vₒ': 8 }, thtall: { V_OC: 32 / 3, R_TH: 10 / 3 }, thneg: { V_OC: -6, R_TH: 2, 'Vₒ': -3 },
  norton: { I_SC: 2, R_TH: 3, 'Vₒ': 4 / 3 }, thfloat: { R_TH: 1.5 }, thtwist: { V_OC: (-8 / (8 + 8 / 6)) * (6 + 24 / 6), R_TH: 8 / 7 }, dep3: { V_OC: 0, R_TH: 10 / 7 }, dep2: { V_OC: 0, R_TH: 14 / 15 }, dep4: { R_TH: 2 },
  mix50: { V_OC: -6, I_SC: -18, R_TH: 1 / 3 }, mix51: { V_OC: 3 / 8, I_SC: 0.5, R_TH: 3 / 4 }, mix52: { V_OC: 11, I_SC: 5.5, 'Vₒ': 8.25 }, mix54: { V_OC: 12, I_SC: 12 / 7, R_TH: 7 },
  max59: { V_OC: 10, R_TH: 6, P: 25 / 6 }, max60: { V_OC: 8, I_SC: 4, 'R at R_L': 6, P: 8 / 3 }
};
// Ch6: the same, by unit of the demo (mA, V, mV, µC, µJ, …)
const CLASS6 = {
  slopec: { 'piece 1': 20, 'piece 2': -60, 'piece 3': 0 }, slopel: { 'piece 1': 100, 'piece 2': -100 }, slopeflat: { 'piece 1': 100, 'piece 2': -50, 'piece 3': 0, 'piece 4': -50 },
  tolc: { 'piece 1': 300, 'piece 3': -600, 'piece 5': 300 }, toll: { 'piece 3': -2000, 'piece 4': 1000 }, bounce: { 'piece 2': 0.1, 'piece 4': -0.1 },
  areac: { 'v(2)': 4, 'v(4)': 0 }, areal: { 'i(2)': 42, 'i(3)': 42 }, enc: { q: 60, w: 1440 }, enl: { w: -2 }, power: { 'p before': 64, 'p after': -32, w: 32 }, qcv: { v: 5000 },
  dc2: { V_A: 16.2, V_C2: 10.8, I_L1: -1.2, I_L2: 1.8 }, cser: { Ceq: 1, v0: -3 }, cpar: { Ceq: 15 }, cmix: { Ceq: 1.5 }, lser: { Leq: 7 }, lpar: { Leq: 2, i0: -1 },
  ctwist: { Ceq: 32 / 3 }, ltwist: { Leq: 4.4 }, lwrap: { Leq: 66 / 7 }, samq: { C: 60 }, share: { V: 1.65 }, dram: { t: 1.5 }, ride: { C: 5000 / 3 },
  integ: { 'vo(100)': -2, 'vo(200)': 0, 'vo(300)': -2, 'vo(400)': 0 }, diffr: { 'piece 1': -4, 'piece 2': 4 }, design: { R2: 20 }
};
for (const d of pack.demos || []) {
  d.sets.forEach((set, k) => {
    const name = `demo ${d.id} set ${k}`;
    let run;
    try { run = d.make(set); } catch (e) { fails++; console.log(`FAIL ${name} threw: ${e.stack}`); return; }
    const pairs = run.chk || [['answer', run.ans, E.solve(run.net).v[run.out]]];
    for (const [what, a, v] of pairs) { if (!(Math.abs(v - a) <= 1e-5 * Math.max(1, Math.abs(a)))) { fails++; console.log(`FAIL ${name} ${what}: worked ${a}, solver ${v}`); } else passes++; }
    if (k === 0 && CLASS[d.id] != null) near(`${name} class answer`, run.final, CLASS[d.id]);
    if (k === 0) for (const [what, v] of Object.entries(CLASS5[d.id] || CLASS6[d.id] || {})) near(`${name} slide ${what}`, (run.chk.find((c) => c[0] === what) || [0, NaN])[1], v);
    const phases = d.phases || pack.demoGroups.find((g) => g.id === d.group).phases, seen = run.frames.map((f) => phases.indexOf(f.phase));
    if (seen.some((x, i) => x < 0 || (i && x < seen[i - 1])) || new Set(seen).size !== phases.length) { fails++; console.log(`FAIL ${name}: phases ${run.frames.map((f) => f.phase)}`); } else passes++;
    const badF = run.frames.findIndex((f) => !f.note || /undefined|NaN|\[object|Infinity/.test(f.fig + f.note + f.work.join(' ')));
    if (badF >= 0) { fails++; console.log(`FAIL ${name} frame ${badF}: bad text`); } else passes++;
  });
}
near('demo realinv = slide 12 gain', +pack.demos.find((d) => d.id === 'realinv').make(pack.demos.find((d) => d.id === 'realinv').sets[0]).ans.toFixed(7), -4.9996994);
console.log(`${pack.demos.length} pattern demos, ${pack.demos.reduce((s, d) => s + d.sets.length, 0)} number sets`);
console.log(`${pack.topics.length} topics, ${animated} animated`);
console.log(`${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
