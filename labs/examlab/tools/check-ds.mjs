// EXAMLAB // checks for the Data Structures pack. Run: node labs/examlab/tools/check-ds.mjs
// 1) Every solver reproduces the answer of the matching question in the course's 60-question practice paper.
// 2) Every topic generator, at every difficulty, gives a question with one right answer and 3 different wrong ones.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
for (const f of ['../js/kit.js', '../packs/ds-solve.js', '../packs/ds.js', '../packs/ds-anim.js']) {
  const p = path.join(here, f);
  if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
}
const S = window.DS_SOLVE;
let fails = 0, passes = 0;
const eq = (name, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) passes++; else { fails++; console.log(`FAIL ${name}\n   got  ${g}\n   want ${w}`); }
};

// ── practice paper ──
eq('Q3 binary search', S.binarySearch([3, 8, 12, 17, 23, 31, 40, 46, 52], 31).seen, [23, 40, 31]);
eq('Q4 binary search miss', S.binarySearch([4, 9, 15, 21, 28, 33, 47, 50, 62, 71], 30).seen, [28, 50, 33]);
eq('Q6 naive search', (({ pos, comps }) => [pos, comps])(S.naiveSearch('ABAABAB', 'ABAB')), [3, 11]);
eq('Q7 brackets', (({ kind, ch, top }) => [kind, ch, top])(S.brackets('{[()](}')), ['mismatch', '}', '(']);
eq('Q8 circular queue', (({ front, rear }) => [front, rear])(S.circularQueue(6, [['enq'], ['enq'], ['enq'], ['enq'], ['deq'], ['deq'], ['enq'], ['enq'], ['enq']])), [2, 1]);
eq('Q9 stack order', S.runLinear([['push', 1], ['push', 2], ['push', 3], ['pop'], ['push', 4], ['popAll']], 'stack'), [3, 4, 2, 1]);
const t14 = { v: 'E', l: { v: 'B', l: null, r: { v: 'D', l: { v: 'A' }, r: null } }, r: { v: 'G', l: { v: 'F' }, r: { v: 'C' } } };
eq('Q14 inorder', S.ino(t14).join(' '), 'B A D E F G C');
eq('Q18 level queue after G', S.levelQueueAfter(t14, 3).queue, ['D', 'F', 'C']);
eq('Q19 rebuild → postorder', S.post(S.buildFromPreIn('KDBFMP'.split(''), 'BDFKMP'.split(''))).join(' '), 'B F D P M K');
eq('Q20 BST search', S.bstSearch(S.bstInsert([40, 20, 60, 10, 30, 50, 25]), 27).path, [40, 20, 30, 25]);
eq('Q21 BST predecessor', S.maxOf(S.bstFind(S.bstInsert([60, 25, 80, 10, 40, 70, 90, 15, 30, 50]), 25).l), 15);
eq('Q22 BST chain', S.bstSearch(S.bstInsert([12, 25, 31, 44, 58, 63, 79]), 79).path.length, 7);
eq('Q23 max-heap check', [[84, 61, 77, 35, 52, 70, 48], [84, 61, 77, 35, 66, 70, 48], [77, 84, 61, 35, 52, 48, 40], [84, 77, 61, 35, 52, 70, 48]].map((a) => S.isHeap(a)), [true, false, false, false]);
eq('Q24 heap insert', S.heapInsert([92, 68, 81, 40, 55, 73, 30], 75).h, [92, 75, 81, 68, 55, 73, 30, 40]);
eq('Q25 heap remove', S.heapPop([95, 60, 85, 20, 55, 70, 40]).h, [85, 60, 70, 20, 55, 40]);
eq('Q26 build heap', S.buildHeap([10, 40, 25, 70, 55, 35]).h, [70, 55, 35, 40, 10, 25]);
const g28 = S.adjOf('ABCDEFG'.split(''), [['A', 'B'], ['A', 'D'], ['B', 'C'], ['B', 'E'], ['C', 'G'], ['D', 'E'], ['E', 'F'], ['G', 'F']].map(([a, b]) => ({ a, b })));
eq('Q28 DFS', S.dfs(g28, 'A').join(' '), 'A B C G F E D');
eq('Q29 BFS queue after 3', S.bfs(g28, 'A', { after: 3 }).snap, ['C', 'E']);
const g30 = { P: ['Q', 'R'], Q: ['P', 'S'], R: ['P', 'S', 'T'], S: ['Q', 'R', 'U'], T: ['R', 'U'], U: ['S', 'T', 'V'], V: ['U'] };
eq('Q30 BFS steps', S.bfs(g30, 'P').dist.V, 4);
eq('Q31 islands', S.islands([[1, 1, 0, 0, 1], [0, 1, 0, 1, 1], [0, 0, 1, 0, 0], [1, 0, 0, 1, 1]]).count, 5);
const w32 = { S: [['A', 5], ['B', 2]], A: [['S', 5], ['B', 1], ['C', 3]], B: [['S', 2], ['A', 1], ['C', 7], ['D', 9]], C: [['A', 3], ['B', 7], ['D', 1]], D: [['B', 9], ['C', 1]] };
const dj = S.dijkstra(['S', 'A', 'B', 'C', 'D'], w32, 'S');
eq('Q32 Dijkstra table after B', ((d) => [d.A, d.C, d.D])(dj.table[2].dist), [3, 9, 11]);
eq('Q33 Dijkstra order', dj.order.join(' '), 'S B A C D');
eq('Q36 insertion sort', S.insertionAfter([7, 4, 9, 3, 6], 3), [3, 4, 7, 9, 6]);
eq('Q37 merge', S.mergeSteps([3, 8, 10], [1, 4, 9, 12], 4), [1, 3, 4, 8]);
eq('Q38 partition', S.partition([6, 2, 9, 4, 1, 5]).b, [2, 4, 1, 5, 9, 6]);
eq('Q41 meetings', (({ ok, a, b }) => [ok, a, b])(S.overlapCheck([[13, 15], [9, 10], [14, 16], [10, 12]])), [false, [14, 16], [13, 15]]);
eq('Q42 rooms', S.rooms([[9, 11], [10, 12], [11, 13], [10, 14]]), 3);
eq('Q43 Kruskal', S.kruskal('ABCDE'.split(''), [['A', 'B', 3], ['A', 'C', 1], ['B', 'C', 2], ['B', 'D', 6], ['C', 'D', 5], ['D', 'E', 4], ['C', 'E', 7]].map(([a, b, w]) => ({ a, b, w }))).total, 12);
eq('Q45 kth largest', S.kthLargest([6, 1, 8, 3, 9, 5], 3), { heap: [6, 8, 9], ans: 6 });
eq('Q46 heap sort step', S.heapSortSteps([8, 6, 7, 2, 5, 3], 1).h, [7, 6, 3, 2, 5, 8]);
eq('Q47 alerts', S.alerts([105, 140, 118, 126], 125), { sent: [105, 118], looks: 3 });
const e48 = [['B', 'A'], ['B', 'D'], ['C', 'D'], ['A', 'E'], ['D', 'E'], ['E', 'F']];
eq('Q48 topological', ['BCADEF', 'CBDAFE', 'BCDEAF', 'ABCDEF'].map((o) => S.validOrder(o.split(''), e48)), [true, false, false, false]);
eq('Q50 cycle', S.kahn(['X', 'Y', 'Z'], [['X', 'Y'], ['Y', 'Z'], ['Z', 'X']]).order, []);
eq('Q53 chaining', S.chaining(7, [14, 23, 9, 30, 11, 18])[2], [23, 9, 30]);
eq('Q54 probing', S.probing(7, [10, 17, 24, 5, 12]).t.indexOf(12), 0);
eq('Q56 two sum', S.twoSum([5, 1, 9, 6, 4], 10), [1, 2]);
eq('Q59 window', S.longestNoRepeat('xabbacd'), 4);

// ── W12 / W13 slide examples ──
eq('W12 insertion 5 2 8 1', S.insertionAfter([5, 2, 8, 1], 3), [1, 2, 5, 8]);
eq('W12 insert 1 into 2 5 8 → moves', S.insertShifts([2, 5, 8], 1), 3);
eq('W12 4 reversed → moves', S.insertionMoves([4, 3, 2, 1]), 6);
eq('W12 merge 1 3 6 + 2 4', S.mergeSteps([1, 3, 6], [2, 4], 5), [1, 2, 3, 4, 6]);
eq('W12 merge from the back', S.mergeBack([1, 3, 6], [2, 4]), { writes: [6, 4, 3, 2], stay: [1] });
eq('W12 partition 5 2 8 1 6', S.partition([5, 2, 8, 1, 6]).b, [5, 2, 1, 6, 8]);
eq('W12 meetings (1,4)(6,8)(3,5)', S.overlapCheck([[1, 4], [6, 8], [3, 5]]).ok, false);
eq('W12 back-to-back', S.overlapCheck([[1, 4], [4, 6]]).ok, true);
eq('W12 two equal meetings', S.overlapCheck([[2, 5], [2, 5]]).ok, false);
eq('W12 rooms', S.rooms([[1, 4], [3, 5], [6, 8]]), 2);
eq('W12 Kruskal', S.kruskal('ABCD'.split(''), [['A', 'B', 1], ['B', 'C', 2], ['A', 'C', 3], ['C', 'D', 4], ['B', 'D', 5]].map(([a, b, w]) => ({ a, b, w }))).total, 7);
eq('W12 closest pair', S.closestPair([40, 12, 31, 15, 50]).gap, 3);
eq('W13 2nd largest', S.kthLargest([5, 2, 9, 1, 7], 2), { heap: [7, 9], ans: 7 });
eq('W13 gate after 5 2 9', S.kthLargest([5, 2, 9], 2).heap, [5, 9]);
eq('W13 max-heap bug', S.kthMaxHeapBug([5, 2, 9, 1, 7], 2), [1, 2]);
eq('W13 ties 5 5 3', S.kthLargest([5, 5, 3], 2).ans, 5);
eq('W13 build 5 2 9 1 7', S.buildHeap([5, 2, 9, 1, 7]).h, [9, 7, 5, 1, 2]);
eq('W13 insert 8', S.heapInsert([9, 7, 5, 1, 2], 8).h, [9, 7, 8, 1, 2, 5]);
eq('W13 remove top', S.heapPop([9, 7, 5, 1, 2]).h, [7, 2, 5, 1]);
eq('W13 heap sort trace', [1, 2, 3, 4].map((k) => S.heapSortSteps([9, 7, 5, 1, 2], k).h), [[7, 2, 5, 1, 9], [5, 2, 1, 7, 9], [2, 1, 5, 7, 9], [1, 2, 5, 7, 9]]);
eq('W13 alerts stream', S.alertStream([120, 150, 135], [100, 130, 140, 160]), [[], [120], [135], [150]]);
eq('W13 alerts equal level', S.alertStream([120, 120], [125]), [[120, 120]]);
eq('W13 course orders', [['P', 'M', 'DS', 'DB', 'AL'], ['M', 'P', 'DS', 'AL', 'DB'], ['P', 'DS', 'AL', 'M', 'DB']].map((o) => S.validOrder(o, [['P', 'DS'], ['DS', 'DB'], ['DS', 'AL'], ['M', 'AL']])), [true, true, false]);
eq('W13 last stone', S.lastStone([5, 2, 9, 1, 7]).left, 0);

// ── generators ──
const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'ds');
if (pack) {
  const bad = /undefined|NaN|\[object|Infinity(?!<)/;
  for (const t of pack.topics) {
    for (let d = 0; d <= 100; d += 4) {
      for (let rep = 0; rep < 12; rep++) {
        let q;
        try { q = t.gen(d); } catch (e) { fails++; console.log(`FAIL ${t.id} d=${d} threw: ${e.stack}`); break; }
        const wrong = [...new Set(q.w.map(String))].filter((x) => x !== String(q.a));
        if (wrong.length < 3) { fails++; console.log(`FAIL ${t.id} d=${d}: only ${wrong.length} distinct wrong answers\n   a=${q.a}\n   w=${JSON.stringify(q.w)}`); break; }
        const all = [q.q, q.fig || '', q.a, ...wrong.slice(0, 3), q.why].join(' ');
        if (bad.test(all)) { fails++; console.log(`FAIL ${t.id} d=${d}: bad text ${all.match(bad)[0]}\n${all.slice(0, 400)}`); break; }
        passes++;
      }
    }
  }
  // ── LEARN animations: every frame renders, and the last frame states the class answer ──
  const ends = { binsearch: 'found</b> after 3', naive: 'position 3</b>, after 11', stackorder: '3 4 2 1', circqueue: 'F = 2, R = 1', llreverse: 'head = prev = 4', traversal: 'B A D E F G C', levelqueue: 'E B G D F C A', rebuild: 'B F D P M K', bstsearch: '40 → 20 → 30 → 25', bstdelete: '40 is the new root', heapinsert: '92 75 81 68 55 73 30 40', heapdelete: '85 60 70 20 55 40', buildheap: '70 55 35 40 10 25', dfsorder: 'A B C G F E D', bfsqueue: 'A B D C E G F', islands: '5 islands', dijkstraorder: 'S B A C D', insertion: '4 moves', merge: '1 2 3 4 6', mergeback: '1 2 3 4 6', partition: '5 2 1 6 8', rooms: '2 rooms', sortfirst: 'difference <b>3', kruskal: 'total <b>7', kthgate: '<b>7</b>', heapsort: '1 2 5 7 9', laststone: 'answer <b>0', topo: 'P, M, DS, DB, AL', cycle: 'no order exists', twosum: 'indexes 1 and 2', window: '<b>4</b>', meetings: 'no overlap', brackets: 'not balanced', chaining: 'one chain', probing: 'slot <b>0', deletion: 'found' };
  let animated = 0;
  for (const t of pack.topics) {
    if (!t.anim) continue;
    animated++;
    let fr;
    try { fr = t.anim(); } catch (e) { fails++; console.log(`FAIL anim ${t.id} threw: ${e.stack}`); continue; }
    if (!Array.isArray(fr) || fr.length < 2) { fails++; console.log(`FAIL anim ${t.id}: ${fr && fr.length} frames`); continue; }
    const badF = fr.findIndex((f) => !f.note || /undefined|NaN|\[object/.test((f.fig || '') + f.note));
    if (badF >= 0) { fails++; console.log(`FAIL anim ${t.id} frame ${badF}: ${(fr[badF].fig || '').slice(0, 200)} ${fr[badF].note}`); continue; }
    if (ends[t.id] && !fr[fr.length - 1].note.includes(ends[t.id])) { fails++; console.log(`FAIL anim ${t.id} ends with: ${fr[fr.length - 1].note}`); continue; }
    passes++;
  }
  console.log(`${animated} topics animated`);
  console.log(`${pack.topics.length} topics`);
}
console.log(`${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
