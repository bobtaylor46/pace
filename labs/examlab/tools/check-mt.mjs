// EXAMLAB // checks for the Motion Tracking pack. Run: node labs/examlab/tools/check-mt.mjs
// 1) The solvers reproduce the answer key of the notes. 2) Every generator, at every difficulty, gives a sound question.
// 3) Every animation frame renders.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
for (const f of ['../js/kit.js', '../packs/mt-solve.js', '../packs/mt.js', '../packs/mt-anim.js']) { const p = path.join(here, f); vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p }); }
const S = window.MT_SOLVE;
let fails = 0, passes = 0;
const fail = (m) => { fails++; console.log('FAIL ' + m); };
const eq = (name, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) passes++; else fail(`${name}\n   got  ${g}\n   want ${w}`); };

eq('3.1', S.absdiff([[200, 200, 35, 90]], [[198, 30, 210, 90]]), [[2, 170, 175, 0]]);
eq('3.3', [S.minus(30, 200), S.minus(210, 35)], [0, 175]);
eq('4.1', S.threshold([[12, 80, 81, 170]], 80), [[0, 0, 255, 255]]);
eq('4.2', S.threshold([[30, 115, 116, 200]], 115, true), [[255, 255, 0, 0]]);
eq('5.1', S.and([[0, 0, 255, 255]], [[0, 255, 0, 255]]), [[0, 0, 0, 255]]);
eq('6.1', S.mean([100, 100, 100, 100, 190, 100, 100, 100, 100]), 110);
const canvas = (w, h) => Array.from({ length: h + 14 }, (_, r) => Array.from({ length: w + 14 }, (_, c) => (r >= 7 && r < 7 + h && c >= 7 && c < 7 + w ? 255 : 0)));
const white = (m) => m.flat().filter(Boolean).length;
eq('6.3', [[2, 2], [60, 60], [200, 3], [5, 5], [4, 40]].map(([w, h]) => white(S.open(canvas(w, h), 5))), [0, 3600, 0, 25, 0]);
eq('6.5', white(S.close(canvas(2, 2), 5)), 4);
eq('7.1', S.center({ x: 270, y: 200, width: 80, height: 100 }), { x: 310, y: 250 });
eq('7.2', S.biggest([40, 7994, 310]).rows.map((r) => [r.best, r.bestArea]), [[0, 40], [1, 7994], [1, 7994]]);
eq('7.3', S.biggest([]).best, -1);
eq('7.5', S.edges([{ x: 10, y: 40 }, { x: 35, y: 20 }, { x: 50, y: 60 }]), { left: 10, right: 50, top: 20, bottom: 60 });
eq('8.2 shared', S.pictures([['new', 'a', 50], ['share', 'b', 'a'], ['set', 'a', 200]])('b'), 200);
eq('8.2 clone', S.pictures([['new', 'a', 50], ['clone', 'b', 'a'], ['set', 'a', 200]])('b'), 50);
eq('9.1', S.distance({ x: 100, y: 250 }, { x: 130, y: 290 }), 50);
eq('9.2', S.speed(50, 10, 30), 150);

const pack = window.EXAM_PACKS.find((p) => p.id === 'mt'), bad = /undefined|NaN|\[object|Infinity|\bnull\b/;
eq('units', pack.units.length, 9);
pack.units.forEach((u) => { if (!pack.topics.some((t) => t.unit === u.id)) fail(`unit ${u.id} is empty`); });
eq('unique ids', new Set(pack.topics.map((t) => t.id)).size, pack.topics.length);
for (const t of pack.topics) {
  if (!pack.units.some((u) => u.id === t.unit)) fail(`${t.id}: no unit ${t.unit}`);
  if (bad.test(JSON.stringify(t.lesson))) fail(`${t.id}: bad lesson text`);
  for (let d = 0, stop = false; d <= 100 && !stop; d += 2) for (let rep = 0; rep < 30; rep++) {
    let q; stop = true;
    try { q = t.gen(d); } catch (e) { fail(`${t.id} d=${d} threw ${e.stack}`); break; }
    if (q.work) {
      const w = q.work;
      if (bad.test(q.q + q.why + JSON.stringify(w))) { fail(`${t.id} d=${d}: bad text ${q.why}`); break; }
      if (w.type === 'tt' && (w.want.length !== w.rows.length || w.want.some((r) => r.length !== w.outs.length || r.some((v) => v !== 0 && v !== 1)) || w.rows.some((r) => r.length !== w.cols.length))) { fail(`${t.id} d=${d}: table shape`); break; }
    } else {
      const wrong = [...new Set(q.w.map(String))].filter((x) => x !== String(q.a));
      if (wrong.length < 3) { fail(`${t.id} d=${d}: ${wrong.length} wrong answers for ${q.a}: ${q.w}`); break; }
      const all = [q.q, q.fig || '', q.a, ...wrong, q.why].join(' ');
      if (bad.test(all)) { fail(`${t.id} d=${d}: bad text ${all.match(bad)[0]} ${all.slice(0, 300)}`); break; }
    }
    passes++; stop = false;
  }
}
const pool = pack.topics.filter((t) => t.anim);
pool.forEach((t) => t.anim().forEach((f, i) => { if (!f.note || bad.test(f.fig + f.note)) fail(`anim ${t.id} frame ${i}`); else passes++; }));
console.log(`${pack.topics.length} topics, ${pool.length} animated\n${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
