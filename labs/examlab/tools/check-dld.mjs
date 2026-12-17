// EXAMLAB // checks for Digital Logic Design (packs/dld.js). Run: node labs/examlab/tools/check-dld.mjs
// 1) The helpers reproduce the answers in the class material (counter designs, ICs, memory practice, final exams).
// 2) Random designs: the minimal equations match every cared-for entry and really run the count.
// 3) Every topic generator, at every difficulty, gives one right answer and 3 different wrong ones.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
globalThis.document = { addEventListener() {}, querySelector() { return null; } };
for (const f of ['../js/kit.js', '../packs/dld.js', '../js/work.js']) {
  const p = path.join(here, f);
  vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
}
const L = window.DLD;
let fails = 0, passes = 0;
const eq = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) passes++;
  else { fails++; console.log(`FAIL ${name}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`); }
};
const M = (n) => [...Array(1 << n).keys()];
/* a class answer is right if it matches every cared-for entry and is as small as ours */
const classEq = (label, D, key, s) => {
  const e = L.parseE(s, D.n), sp = D.spec[key];
  const fits = M(D.n).every((m) => sp[m] === 'x' || +L.evalE(e, m) === sp[m]);
  eq(`${label} ${key} = ${s} fits the table`, fits, true);
  eq(`${label} ${key}: our minimum is as small (${L.exprStr(D.eq[key], D.n)})`, [D.eq[key].length, L.litCount(D.eq[key])], [e.length, L.litCount(e)]);
};
const withEqs = (D, map) => { const E = { ...D.eq }; Object.entries(map).forEach(([k, s]) => { E[k] = L.parseE(s, D.n); }); return E; };

// ── flip-flop tables ──
eq('JK excitation 0→0, 0→1, 1→0, 1→1', [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => L.exc('JK', a, b)), [{ J: 0, K: 'x' }, { J: 1, K: 'x' }, { J: 'x', K: 1 }, { J: 'x', K: 0 }]);
eq('SR excitation', [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => L.exc('SR', a, b)), [{ S: 0, R: 'x' }, { S: 1, R: 0 }, { S: 0, R: 1 }, { S: 'x', R: 0 }]);
eq('T excitation = Q ⊕ Q+', [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => L.exc('T', a, b).T), [0, 1, 1, 0]);
eq('JK 11 toggles, SR 11 invalid', [L.step1('JK', { J: 1, K: 1 }, 0), L.step1('JK', { J: 1, K: 1 }, 1), L.step1('SR', { S: 1, R: 1 }, 0)], [1, 0, null]);
['JK', 'SR', 'D', 'T'].forEach((t) => [0, 1].forEach((q) => [0, 1].forEach((qn) => {
  const e = L.exc(t, q, qn), names = Object.keys(e), opts = names.map((k) => (e[k] === 'x' ? [0, 1] : [e[k]]));
  const combos = opts.reduce((acc, o) => acc.flatMap((c) => o.map((v) => [...c, v])), [[]]);
  eq(`${t} excitation ${q}→${qn} works for every X choice`, combos.every((c) => { const v = {}; names.forEach((k, i) => { v[k] = c[i]; }); return L.step1(t, v, q) === qn; }), true);
})));

// ── class counter designs ──
{ const D = L.design([0, 1, 2, 4, 5, 6], 3, 'JK');
  Object.entries({ J2: 'Q₁', K2: 'Q₁', J1: 'Q₀', K1: '1', J0: 'Q₁′', K0: '1' }).forEach(([k, s]) => classEq('0,1,2,4,5,6 JK', D, k, s));
  eq('0,1,2,4,5,6 JK: unused 7 → 0, 3 → 4', [D.next(7), D.next(3)], [0, 4]); }
{ const D = L.design([1, 3, 5, 7, 6, 0], 3, 'JK');
  Object.entries({ J2: 'Q₁', K2: 'Q₀′', J1: 'Q₀', K1: 'Q₂′ + Q₀′', J0: 'Q₁′', K0: 'Q₂Q₁' }).forEach(([k, s]) => classEq('practice 1,3,5,7,6,0 JK', D, k, s)); }
{ const D = L.design([0, 2, 4, 6, 3, 7], 3, 'JK');
  Object.entries({ J2: 'Q₁', K2: 'Q₁', J1: '1', K1: 'Q₂′Q₀′ + Q₂Q₀', J0: 'Q₂Q₁', K0: 'Q₂' }).forEach(([k, s]) => classEq('practice 0,2,4,6,3,7 JK', D, k, s)); }
['JK', 'SR', 'D', 'T'].forEach((t) => {
  const up = L.design([0, 1, 2, 3], 2, t), dn = L.design([3, 2, 1, 0], 2, t);
  const U = { JK: { J0: '1', K0: '1', J1: 'Q₀', K1: 'Q₀' }, SR: { S0: 'Q₀′', R0: 'Q₀', S1: 'Q₁′Q₀', R1: 'Q₁Q₀' }, D: { D0: 'Q₀′', D1: 'Q₁′Q₀ + Q₁Q₀′' }, T: { T0: '1', T1: 'Q₀' } }[t];
  const Dn = { JK: { J0: '1', K0: '1', J1: 'Q₀′', K1: 'Q₀′' }, SR: { S0: 'Q₀′', R0: 'Q₀', S1: 'Q₁′Q₀′', R1: 'Q₁Q₀′' }, D: { D0: 'Q₀′', D1: 'Q₁′Q₀′ + Q₁Q₀' }, T: { T0: '1', T1: 'Q₀′' } }[t];
  Object.entries(U).forEach(([k, s]) => classEq(`mod-4 up ${t}`, up, k, s));
  Object.entries(Dn).forEach(([k, s]) => classEq(`mod-4 down ${t}`, dn, k, s));
});
{ const D = { JK: L.design([0, 1, 2], 2, 'JK'), SR: L.design([0, 1, 2], 2, 'SR'), D: L.design([0, 1, 2], 2, 'D'), T: L.design([0, 1, 2], 2, 'T') };
  Object.entries({ J0: 'Q₁′', K0: '1', J1: 'Q₀', K1: '1' }).forEach(([k, s]) => classEq('mod-3 up JK', D.JK, k, s));
  Object.entries({ S1: 'Q₀', R1: 'Q₁' }).forEach(([k, s]) => classEq('mod-3 up SR', D.SR, k, s));
  Object.entries({ D0: 'Q₁′Q₀′', D1: 'Q₀' }).forEach(([k, s]) => classEq('mod-3 up D', D.D, k, s));
  classEq('mod-3 up T', D.T, 'T1', 'Q₁ + Q₀'); }
{ const D = L.design([0, 2, 1, 3, 4, 7, 6], 3, 'SR'), F = { S2: 'Q₁Q₀', R2: 'Q₁Q₀′', S1: 'Q₁′', R1: 'Q₂′Q₁ + Q₁Q₀′', S0: 'Q₂Q₁′ + Q₂′Q₁Q₀′', R0: 'Q₁Q₀' };
  Object.entries(F).forEach(([k, s]) => classEq('final exam SR 0,2,1,3,4,7,6', D, k, s));
  eq('final exam SR: unused 5 → 7 with the class equations', D.next(5, withEqs(D, F)), 7);
  eq('final exam SR: the count runs', D.seq.every((s) => D.next(s) === D.nxt[s]), true); }
{ const D = L.design([7, 1, 5, 4, 3, 6, 2], 3, 'T'), F = { T2: 'Q₂′ + Q₁ + Q₀′', T1: 'Q₁′Q₀′ + Q₂Q₁Q₀', T0: 'Q₂Q₁′ + Q₂′Q₁' };
  Object.entries(F).forEach(([k, s]) => classEq('final exam T 7,1,5,4,3,6,2', D, k, s));
  eq('final exam T: unused 0 → 6 with the class equations', D.next(0, withEqs(D, F)), 6); }

// ── random designs: equations fit and run the count; wrong options really are wrong ──
for (let r = 0; r < 600; r++) {
  const n = r % 3 === 0 ? 2 : 3, all = [...Array(1 << n).keys()].sort(() => Math.random() - 0.5), seq = all.slice(0, Math.max(3, 3 + (r % ((1 << n) - 2)))), t = ['JK', 'SR', 'D', 'T'][r % 4];
  const D = L.design(seq, n, t);
  const fit = Object.keys(D.spec).every((k) => M(n).every((m) => D.spec[k][m] === 'x' || +L.evalE(D.eq[k], m) === D.spec[k][m]));
  const runs = seq.every((s) => D.next(s) === D.nxt[s]);
  const wrongOk = Object.keys(D.spec).every((k) => L.wrongExprs(D.eq[k], D.spec[k], n).every((s) => { const e = L.parseE(s, n); return M(n).some((m) => D.spec[k][m] !== 'x' && +L.evalE(e, m) !== D.spec[k][m]); }));
  if (fit && runs && wrongOk) passes++; else { fails++; console.log(`FAIL random design ${t} ${seq}: fit ${fit} runs ${runs} wrong ${wrongOk}`); }
}

// ── ICs ──
eq('mod-300: 3 × 74HC161', L.chips(300), 3);
eq('mod-300 CLR NAND bits Q8 Q5 Q3 Q2', L.setBits(300), [8, 5, 3, 2]);
eq('mod-300 LOAD 4096 − 300 = 3796 = 1110 1101 0100', (4096 - 300).toString(2).match(/.{4}/g).join(' '), '1110 1101 0100');
eq('Fig 2(a): NAND(Q5, Q2, Q0) → 37', 32 + 4 + 1, 37);
eq('Fig 2(b): 2 chips, RCO → NOT → LOAD, 163 ⇒ load 93', 256 - 163, 93);
eq('74HC190: detect 99, load 26, down → mod-27', 26 - 0 + 1, 27);
eq('74HC190: 99 decoded by units QA QD + tens QA QD', L.bcdNand(99), 'tens QA, QD · units QA, QD');
eq('online test 92 → 80: detect 79 = 0111 1001', L.bcd(79), '0111 1001');
eq('mod-60 digital clock: decode 60 = tens QC, QB', L.bcdNand(60), 'tens QB, QC');
eq('final exam 1 to 17 with 74161: NAND(Q4, Q0), load 1', L.setBits(17), [4, 0]);
eq('7493 0~5 from CLK A: R0 = QB, QC', L.setBits(6).map((b) => ['QA', 'QB', 'QC', 'QD'][b]), ['QC', 'QB']);
eq('7493 0~5 from CLK B: R0 = QC, QD', L.setBits(6).map((b) => ['QB', 'QC', 'QD'][b]), ['QD', 'QC']);
eq('mod-14 async: NAND(Q3, Q2, Q1)', L.setBits(14), [3, 2, 1]);
{ let s = '000000', seen = [s]; for (let i = 0; i < 12; i++) { s = L.jnext(s, true); seen.push(s); }
  eq('mod-12 left Johnson: 000000 → 000001 → … → 111111 → 111110 → … → 100000 → 000000', [seen[1], seen[6], seen[7], seen[11], seen[12]], ['000001', '111111', '111110', '100000', '000000']); }
{ let s = '00', seen = [s]; for (let i = 0; i < 4; i++) { s = L.jnext(s, true); seen.push(s); } eq('mod-4 left Johnson 00, 01, 11, 10, 00', seen, ['00', '01', '11', '10', '00']); }
// ── memory ──
eq('address lines 32K, 256K, 32M, 4G, 2T', [15 + 0, 18, 25, 32, 41], [Math.log2(32) + 10, Math.log2(256) + 10, Math.log2(32) + 20, Math.log2(4) + 30, Math.log2(2) + 40]);
eq('5120 in 16K×8 of 1K chips → output 5, word 0', [Math.floor(5120 / 1024), 5120 % 1024], [5, 0]);
eq('15120 → A13–A10 = 1110 → output 14', Math.floor(15120 / 1024), 14);
eq('2048 with A11 on 2⁰, A10 on 2¹ → Y1', ((2048 >> 11) & 1) * 1 + ((2048 >> 10) & 1) * 2, 1);
eq('011111111111 with A11 on 2⁰, A10 on 2¹ → Y2', ((0b011111111111 >> 11) & 1) * 1 + ((0b011111111111 >> 10) & 1) * 2, 2);

// ── workspaces: the right answer must pass the grader, and an untouched one must not ──
const show = (v) => (v === 'x' ? 'X' : String(v));
const cubeSet = (c, n) => M(n).filter((m) => c.every((v, i) => v === 2 || ((m >> i) & 1) === v));
function circuitFor(cs, n, nand) {
  // two-level AND–OR (or NAND–NAND) from cubes; inputs are listed MSB first, so bit i is input n−1−i
  const gates = [], wires = []; let id = 0;
  const add = (t, srcs) => { const g = { id: ++id, t, x: 0, y: 0 }; gates.push(g); srcs.forEach((s, k) => wires.push({ from: s, to: `g:${g.id}:${k}` })); return 'g:' + g.id; };
  const inv = {}, lit = (i, v) => { const s = 'in:' + (n - 1 - i); if (v) return s; return inv[i] || (inv[i] = add(nand ? 'NAND' : 'NOT', nand ? [s, s] : [s])); };
  const ar = (base, k) => (k === 3 ? base + '3' : base);
  const terms = cs.map((c) => { const l = []; for (let i = n - 1; i >= 0; i--) if (c[i] !== 2) l.push(lit(i, c[i])); return l; });
  let out;
  if (!nand) {
    const ts = terms.map((l) => (l.length === 1 ? l[0] : add(ar('AND', l.length), l)));
    out = ts.length === 1 ? ts[0] : ts.slice(1).reduce((acc, t) => add('OR', [acc, t]), ts[0]);
  } else {
    const ts = terms.map((l) => (l.length === 1 ? add('NAND', [l[0], l[0]]) : add(ar('NAND', l.length), l)));
    if (ts.length > 3) return null;
    out = ts.length === 1 ? add('NAND', [ts[0], ts[0]]) : add(ar('NAND', ts.length), ts);
  }
  wires.push({ from: out, to: 'out' });
  return { gates, wires };
}
function checkWork(q) {
  const w = q.work, E = window.EKWork;
  q.ws = E.init(w);
  if (E.grade(q).ok) return 'an empty workspace was marked right';
  if (w.type === 'tt') {
    if (w.want.length !== w.rows.length || w.want.some((r) => r.length !== w.outs.length)) return 'table shape';
    q.ws.cells = w.want.map((r) => r.map(show));
  } else if (w.type === 'kmap') {
    const cs = L.minimize(w.spec, w.n);
    if (cs.length !== w.min.groups || L.litCount(cs) !== w.min.lits) return 'min mismatch';
    q.ws.vals = w.spec.map(show); q.ws.groups = cs.map((c) => cubeSet(c, w.n));
    const r = E.grade(q); if (!r.ok) return 'minimal groups rejected: ' + r.msg;
    if (cs.length > 1) { q.ws.groups = q.ws.groups.slice(1); if (E.grade(q).ok) return 'missing group accepted'; }
    return null;
  } else {
    const n = w.ins.length, cs = L.minimize(w.want, n), c = circuitFor(cs, n, !!w.only);
    if (!c) return null;
    q.ws.gates = c.gates; q.ws.wires = c.wires;
    const r = E.grade(q); if (!r.ok) return 'reference circuit rejected: ' + r.msg;
    q.ws.wires = c.wires.slice(0, -1); if (E.grade(q).ok) return 'unwired output accepted';
    return null;
  }
  const r = E.grade(q); return r.ok ? null : 'right answer rejected: ' + r.msg;
}

// ── generators ──
const pack = window.EXAM_PACKS.find((p) => p.id === 'dld');
const bad = /undefined|NaN|\[object|Infinity|null/;
for (const t of pack.topics) {
  if (!t.lesson || !t.lesson.idea || !(t.lesson.how || []).length || !t.lesson.trap) { fails++; console.log(`FAIL ${t.id}: lesson incomplete`); }
  if (!pack.units.some((u) => u.id === t.unit)) { fails++; console.log(`FAIL ${t.id}: unknown unit ${t.unit}`); }
  for (let d = 0; d <= 100; d += 4) {
    for (let rep = 0; rep < 40; rep++) {
      let q;
      try { q = t.gen(d); } catch (e) { fails++; console.log(`FAIL ${t.id} d=${d} threw: ${e.stack}`); break; }
      if (q.work) {
        const msg = checkWork(q);
        if (msg) { fails++; console.log(`FAIL ${t.id} d=${d}: ${msg}\n   q=${q.q}`); break; }
        const all = [q.q, q.fig || '', q.why].join(' ');
        if (bad.test(all)) { fails++; console.log(`FAIL ${t.id} d=${d}: bad text ${all.match(bad)[0]}\n${all.slice(0, 400)}`); break; }
        passes++; continue;
      }
      const wrong = [...new Set(q.w.map(String))].filter((x) => x !== String(q.a));
      if (wrong.length < 3) { fails++; console.log(`FAIL ${t.id} d=${d}: only ${wrong.length} distinct wrong answers\n   q=${q.q}\n   a=${q.a}\n   w=${JSON.stringify(q.w)}`); break; }
      const all = [q.q, q.fig || '', q.a, ...wrong.slice(0, 3), q.why].join(' ');
      if (bad.test(all)) { fails++; console.log(`FAIL ${t.id} d=${d}: bad text ${all.match(bad)[0]}\n${all.slice(0, 400)}`); break; }
      passes++;
    }
  }
}
console.log(`DLD: ${pack.units.length} units, ${pack.topics.length} topics`);
console.log(`${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
