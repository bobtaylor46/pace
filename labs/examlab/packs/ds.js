/* EXAMLAB // DATA STRUCTURES (CSIEB0100) · final exam pack.
 * Units follow the course: Weeks 3–8 (Part 1 of the practice paper), then Weeks 11, 12, 13 and 14.
 * Every topic = a short lesson + gen(d): a fresh question at difficulty d (0–100). d grows the input
 * (more nodes, longer arrays, more steps) and switches on the trickier variants. Answers and traces come
 * from packs/ds-solve.js. gen returns { q, fig, a, w: [wrong...], why } (HTML strings). */
(function () {
  'use strict';
  const { int, pick, chance, shuffle, sample, range, distinct, lerp, tier, LETTERS, esc, code, c, arr, table, grid, graphSvg, ring, treeSvg } = window.EK;
  const S = window.DS_SOLVE;
  const J = (a, sep) => a.join(sep == null ? ' ' : sep);
  const L = (a) => J(a, ', ');
  const andList = (a) => (a.length === 1 ? a[0] : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
  /* Make sure there are 3 distinct wrong answers: keep asking more() for candidates. */
  const fill = (a, w, more) => {
    const out = [];
    const add = (x) => { const s = String(x); if (s !== String(a) && !out.includes(s)) out.push(s); };
    w.forEach(add);
    for (let i = 0; out.length < 3 && i < 80; i++) add(more(i));
    return out;
  };
  const swapAt = (a, i) => { const b = a.slice(); const j = (i + 1) % b.length; [b[i], b[j]] = [b[j], b[i]]; return b; };
  const randSwap = (a) => swapAt(a, int(0, a.length - 2));

  /* Random binary tree with letter labels (shape from a random BST). */
  const randTree = (n) => {
    const shape = S.bstInsert(shuffle(range(1, n)));
    const labels = sample(LETTERS.slice(0, Math.max(n + 3, 10)), n);
    let i = 0;
    const relabel = (x) => (x ? { v: labels[i++], l: relabel(x.l), r: relabel(x.r) } : null);
    return relabel(shape);
  };
  /* Connected graph: ids placed on a ring, each new node linked to one of the 2 before it, plus extra edges between near nodes. */
  const randGraph = (ids, extra, wmax) => {
    const n = ids.length, key = (a, b) => (a < b ? a + b : b + a), have = new Set(), edges = [];
    const add = (i, j) => { const a = ids[i], b = ids[j], k = key(a, b); if (i === j || have.has(k)) return false; have.add(k); edges.push({ a, b, w: wmax ? int(1, wmax) : undefined }); return true; };
    for (let i = 1; i < n; i++) add(i, int(Math.max(0, i - 2), i - 1));
    for (let t = 0, made = 0; made < extra && t < 60; t++) { const i = int(0, n - 1), j = (i + int(2, 3)) % n; if (add(i, j)) made++; }
    return edges;
  };
  const adjList = (adj) => code(Object.keys(adj).map((k) => `${k}: ${adj[k].join(', ') || '(none)'}`).join('\n'));

  const units = [
    { id: 'u1', name: 'BIG-O, ARRAYS, SEARCH', week: 'W3–4' },
    { id: 'u2', name: 'STACKS AND QUEUES', week: 'W5' },
    { id: 'u3', name: 'LINKED LISTS', week: 'W6' },
    { id: 'u4', name: 'TREES', week: 'W7' },
    { id: 'u5', name: 'BST AND HEAPS', week: 'W8' },
    { id: 'u6', name: 'GRAPHS: DFS, BFS, DIJKSTRA', week: 'W11' },
    { id: 'u7', name: 'SORTING AND THE MST', week: 'W12' },
    { id: 'u8', name: 'HEAPS AT WORK, ORDER OF WORK', week: 'W13' },
    { id: 'u9', name: 'HASH TABLES', week: 'W14' },
    { id: 'u10', name: 'PICK THE TOOL', week: 'ALL' }
  ];

  const topics = [];
  const T = (o) => topics.push(o);

  /* ═════════ W3–4 · Big-O, arrays, search ═════════ */
  const BIG = ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'];
  const LOOPS = [
    [0, 'for (i = 0; i < n; ++i)\n    work();', 'O(n)', 'One loop, n turns.'],
    [0, 'for (i = 0; i < n; ++i)\n    for (j = 0; j < n; ++j)\n        work();', 'O(n²)', 'n turns, each with n turns inside: n × n.'],
    [0, 'for (i = 0; i < 100; ++i)\n    work();', 'O(1)', 'The loop runs 100 times whatever n is: a constant.'],
    [1, 'for (i = 1; i < n; i = i * 2)\n    work();', 'O(log n)', 'i doubles: 1, 2, 4, 8 … It reaches n after about log₂ n turns.'],
    [1, 'for (i = n; i >= 1; i = i / 2)\n    work();', 'O(log n)', 'i halves each turn: about log₂ n turns.'],
    [1, 'for (i = 0; i < n; ++i)\n    for (j = 1; j < n; j = j * 2)\n        work();', 'O(n log n)', 'The outer loop runs n times; the inner one doubles j, so log n times: n × log n.'],
    [2, 'for (i = 0; i < n; ++i)\n    for (j = 0; j < i; ++j)\n        work();', 'O(n²)', '0 + 1 + 2 + … + (n − 1) = n(n − 1)/2 turns. Drop the constant: n².'],
    [2, 'for (i = 1; i < n; i = i * 2)\n    for (j = 0; j < n; ++j)\n        work();', 'O(n log n)', 'log n outer turns, n inner turns each.'],
    [2, 'for (i = 0; i * i < n; ++i)\n    work();', 'O(√n)', 'The loop stops when i² reaches n, so after about √n turns.'],
    [2, 'for (i = 0; i < n; ++i)\n    for (j = 0; j < n; ++j)\n        for (k = 0; k < n; ++k)\n            work();', 'O(n³)', 'Three nested loops of n turns each.'],
    [3, 'for (i = 1; i < n; i = i * 2)\n    for (j = 0; j < i; ++j)\n        work();', 'O(n)', 'The inner loop runs 1 + 2 + 4 + … + (about n) times. That sum is less than 2n: O(n), not n log n.'],
    [3, 'for (i = 0; i < n; ++i)\n    for (j = 0; j < n; j = j + 2)\n        work();', 'O(n²)', 'j steps by 2, so n/2 inner turns. n × n/2: the /2 is a constant, so O(n²).'],
    [3, 'for (i = 0; i < n; ++i)\n    work();\nfor (j = 0; j < n; ++j)\n    for (k = 0; k < n; ++k)\n        work();', 'O(n²)', 'Two loops one after the other: n + n². The larger term wins: O(n²).'],
    [3, 'for (i = n; i > 0; i = i / 2)\n    for (j = 0; j < n; ++j)\n        work();', 'O(n log n)', 'The outer loop halves i (log n turns); the inner loop is n each time.']
  ];
  T({
    id: 'bigo', unit: 'u1', name: 'Growth of a loop (Big-O)',
    lesson: { idea: 'Big-O says how the work grows with n. Count how many times the innermost line runs, then keep only the largest term.', how: ['A loop that adds 1 to i runs n times: O(n).', 'A loop that doubles or halves i runs log n times.', 'Nested loops multiply. Loops one after the other add, and the larger one wins.'], trap: 'An inner loop that depends on i (j < i) can change the total: 1 + 2 + 4 + … < 2n.' },
    gen(d) {
      const t = tier(d, 4);
      const pool = LOOPS.filter((x) => (chance(0.3) ? x[0] <= t : x[0] === t));
      const [, src, ans, why] = pick(pool.length ? pool : LOOPS);
      const i = BIG.indexOf(ans);
      const near = BIG.filter((x) => x !== ans).sort((a, b) => Math.abs(BIG.indexOf(a) - i) - Math.abs(BIG.indexOf(b) - i)).slice(0, 4);
      return { q: 'How does the number of calls to work() grow with n?', fig: code(src), a: ans, w: sample(near, 3), why };
    }
  });

  const COUNTERS = [
    [0, (n) => `for (i = n; i >= 1; i = i / 2)\n    work();`, (n) => { let k = 0; for (let i = n; i >= 1; i = Math.floor(i / 2)) k++; return k; }, (n) => 'i = ' + (() => { const s = []; for (let i = n; i >= 1; i = Math.floor(i / 2)) s.push(i); return s.join(', '); })(), () => pick([16, 32, 64, 128])],
    [0, (n) => `for (i = 1; i < n; i = i * 2)\n    work();`, (n) => { let k = 0; for (let i = 1; i < n; i *= 2) k++; return k; }, (n) => 'i = ' + (() => { const s = []; for (let i = 1; i < n; i *= 2) s.push(i); return s.join(', '); })() + ` (then i reaches ${(() => { let i = 1; while (i < n) i *= 2; return i; })()}, not < ${n})`, () => pick([16, 32, 64])],
    [1, (n) => `for (i = n; i >= 1; i = i / 2)\n    work();`, (n) => { let k = 0; for (let i = n; i >= 1; i = Math.floor(i / 2)) k++; return k; }, (n) => 'integer division: i = ' + (() => { const s = []; for (let i = n; i >= 1; i = Math.floor(i / 2)) s.push(i); return s.join(', '); })(), () => int(20, 200)],
    [1, (n) => `for (i = 0; i < n; ++i)\n    for (j = 0; j < i; ++j)\n        work();`, (n) => (n * (n - 1)) / 2, (n) => `0 + 1 + … + ${n - 1} = ${n}·${n - 1}/2`, () => int(5, 12)],
    [2, (n) => `for (i = 0; i < n; ++i)\n    for (j = 1; j < n; j = j * 2)\n        work();`, (n) => { let k = 0; for (let j = 1; j < n; j *= 2) k++; return n * k; }, (n) => { let k = 0; for (let j = 1; j < n; j *= 2) k++; return `${n} outer turns × ${k} inner turns (j = 1, 2, 4 … < ${n})`; }, () => pick([8, 10, 16, 20, 32])],
    [2, (n) => `for (i = 1; i <= n; ++i)\n    for (j = i; j <= n; ++j)\n        work();`, (n) => (n * (n + 1)) / 2, (n) => `${n} + ${n - 1} + … + 1 = ${n}·${n + 1}/2`, () => int(5, 12)],
    [3, (n) => `for (i = 1; i < n; i = i * 2)\n    for (j = 0; j < i; ++j)\n        work();`, (n) => { let k = 0; for (let i = 1; i < n; i *= 2) k += i; return k; }, (n) => { const s = []; for (let i = 1; i < n; i *= 2) s.push(i); return `${s.join(' + ')}`; }, () => pick([16, 20, 32, 50, 64])],
    [3, (n) => `for (i = n; i > 0; i = i / 2)\n    for (j = 0; j < i; ++j)\n        work();`, (n) => { let k = 0; for (let i = n; i > 0; i = Math.floor(i / 2)) k += i; return k; }, (n) => { const s = []; for (let i = n; i > 0; i = Math.floor(i / 2)) s.push(i); return s.join(' + '); }, () => pick([16, 20, 24, 32, 40])]
  ];
  T({
    id: 'loopcount', unit: 'u1', name: 'Count the calls exactly',
    lesson: { idea: 'Sometimes the exam wants the exact number of calls, not the Big-O. Write the values the loop variable takes, then count.', how: ['Write i for each turn: 64, 32, 16, 8, 4, 2, 1 → 7 turns.', 'Check the stop rule carefully: < or <=, > or >=.', 'For nested loops, add the inner counts turn by turn.'], trap: 'Off by one: i = n down to 1 by halving gives log₂ n + 1 turns, not log₂ n.' },
    gen(d) {
      const t = tier(d, 4);
      const pool = COUNTERS.filter((x) => x[0] === t);
      const [, src, count, trace, pickN] = pick(pool);
      const n = pickN();
      const ans = count(n);
      const w = fill(ans, [ans - 1, ans + 1, n, Math.floor(n / 2), Math.round(Math.log2(n))], (i) => ans + (i % 2 ? i + 2 : -(i + 2)));
      return { q: `How many times is work() called when n = ${n}? (Division is integer division.)`, fig: code(src), a: String(ans), w, why: `${esc(trace(n))}. That is <b>${ans}</b> calls.` };
    }
  });

  T({
    id: 'binsearch', unit: 'u1', name: 'Binary search trace',
    lesson: { idea: 'Binary search halves the part that can still hold the target. lo and hi mark that part; mid = lo + (hi − lo) / 2, rounded down.', how: ['Compare a[mid] with the target.', 'Too small: lo = mid + 1. Too big: hi = mid − 1.', 'Stop when found, or when lo > hi (not found).'], trap: 'Round mid down, and move lo/hi past mid (mid ± 1), not onto it.' },
    gen(d) {
      const n = lerp(d, 7, 15);
      const a = sample(range(1, n * 6), n).sort((x, y) => x - y);
      let t, absent = d >= 40 && chance(0.5);
      if (absent) { const gaps = range(a[0] + 1, a[n - 1] - 1).filter((x) => !a.includes(x)); t = gaps.length ? pick(gaps) : a[0] - 1; } else t = pick(a);
      const res = S.binarySearch(a, t);
      const f = (r) => L(r.seen) + (r.found ? '' : '. Then lo > hi: not found');
      const up = S.binarySearch(a, t, true);
      const w = fill(f(res), [f(up), L(res.seen.slice(0, -1)) + (res.found ? '' : '. Then lo > hi: not found'), f({ seen: res.seen.concat(a.find((x) => !res.seen.includes(x) && Math.abs(x - t) < 15) || a[0]), found: res.found }), L(a.slice(0, res.seen.length))], (i) => L(shuffle(res.seen)) + (i % 2 ? '' : '. Then lo > hi: not found'));
      return {
        q: `Binary search looks for <b>${t}</b> in this sorted array (indexes 0 to ${n - 1}). It starts with lo = 0 and hi = ${n - 1}; mid = lo + (hi − lo) / 2, rounded down. Which values are compared with ${t}, in order?`,
        fig: arr(a, { idx: true }), a: f(res), w,
        why: table(['lo', 'hi', 'mid', 'a[mid]', 'result'], res.rows) + (res.found ? '' : `<p>lo is now past hi: ${t} is not in the array.</p>`)
      };
    }
  });

  T({
    id: 'address', unit: 'u1', name: 'Address of a 2-D array element',
    lesson: { idea: 'A 2-D array is one long row of memory. Row-major stores row after row; column-major stores column after column.', how: ['Row-major: address = base + (i × columns + j) × size.', 'Column-major: address = base + (j × rows + i) × size.', 'Indexes start at 0.'], trap: 'Do not forget × size (bytes per item), and use the number of columns for row-major.' },
    gen(d) {
      const R = int(3, 6), C = int(4, 8), base = pick([1000, 2000, 4000]), s = d < 60 ? 4 : pick([4, 8]);
      const i = int(1, R - 1), j = int(1, C - 1), col = d >= 70 && chance(0.5);
      const rowA = base + (i * C + j) * s, colA = base + (j * R + i) * s;
      const ans = col ? colA : rowA;
      const w = fill(ans, [col ? rowA : colA, base + (col ? j * R + i : i * C + j), base + ((col ? j * R + i : i * C + j) + 1) * s, base + (i * R + j) * s], (k) => ans + (k + 1) * s * (k % 2 ? 1 : -1));
      return {
        q: `<code>${s === 4 ? 'int' : 'double'} a[${R}][${C}]</code> has ${R} rows and ${C} columns, stored ${col ? 'column after column (column-major)' : 'row after row (row-major)'}. a[0][0] is at address ${base}, and one item takes ${s} bytes. What is the address of a[${i}][${j}]?`,
        a: String(ans), w,
        why: col ? `Column-major: ${base} + (${j} × ${R} + ${i}) × ${s} = ${base} + ${j * R + i} × ${s} = <b>${ans}</b>.` : `Row-major: ${base} + (${i} × ${C} + ${j}) × ${s} = ${base} + ${i * C + j} × ${s} = <b>${ans}</b>.`
      };
    }
  });

  T({
    id: 'naive', unit: 'u1', name: 'Naive string search',
    lesson: { idea: 'Naive search tries the pattern at position 0, 1, 2 … and compares letter by letter until a letter differs.', how: ['Count every comparison, including the one that fails.', 'A full match costs as many comparisons as the pattern is long.', 'Stop at the first position that matches.'], trap: 'The failing comparison counts too.' },
    gen(d) {
      const al = d < 60 ? 'AB' : 'ABC', pl = lerp(d, 3, 4), tl = lerp(d, 6, 11);
      let text, pat, r;
      for (let tries = 0; tries < 40; tries++) {
        pat = range(1, pl).map(() => pick(al)).join('');
        const p = int(1, tl - pl);
        const t = range(1, tl).map(() => pick(al));
        for (let k = 0; k < pl; k++) t[p + k] = pat[k];
        text = t.join('');
        r = S.naiveSearch(text, pat);
        if (r.pos >= 1) break;
      }
      const st = (p, n) => `At position ${p}, after ${n} comparisons.`;
      const w = fill(st(r.pos, r.comps), [st(r.pos, r.comps - 1), st(r.pos, r.pos + pl), st(r.pos + 1, r.comps), st(r.pos, pl)], (i) => st(Math.max(0, r.pos - 1 + (i % 3)), r.comps + i + 1));
      return { q: `Naive search looks for <b>${pat}</b> in the text <b>${text}</b>, as in class: it tries position 0, then 1, and so on, comparing letter by letter until a letter differs. Where does it find the word, and how many letter comparisons does it make in total?`, fig: arr(text.split(''), { idx: true }), a: st(r.pos, r.comps), w, why: table(['position', 'comparisons', 'result'], r.rows) + `<p>Total: <b>${r.comps}</b> comparisons.</p>` };
    }
  });

  /* ═════════ W5 · stacks and queues ═════════ */
  T({
    id: 'stackorder', unit: 'u2', name: 'Stack and queue order',
    lesson: { idea: 'A stack hands back the newest item first (LIFO: last in, first out). A queue hands back the oldest first (FIFO: first in, first out).', how: ['Write the box contents after every step.', 'pop takes the top of the stack: the last item pushed that is still there.', 'dequeue takes the front of the queue: the oldest item still there.'], trap: 'After a pop, the next push lands on top of what is left, not where the popped item was.' },
    gen(d) {
      const n = lerp(d, 3, 7), kind = d < 25 ? 'stack' : pick(['stack', 'queue']);
      const vals = sample(range(1, 9), n), ops = [];
      let inBox = 0;
      vals.forEach((v, i) => { ops.push(['push', v]); inBox++; while (i < n - 1 && inBox > 0 && chance(d < 50 ? 0.3 : 0.45)) { ops.push(['pop']); inBox--; } });
      ops.push(['popAll']);
      const out = S.runLinear(ops, kind), other = S.runLinear(ops, kind === 'stack' ? 'queue' : 'stack');
      const word = kind === 'stack' ? ['push', 'pop'] : ['enqueue', 'dequeue'];
      const box = [], rows = [];
      ops.forEach((o) => {
        if (o[0] === 'push') { box.push(o[1]); rows.push([`${word[0]}(${o[1]})`, '', J(box) || '(empty)']); }
        else { const many = o[0] === 'popAll'; do { if (!box.length) break; const x = kind === 'stack' ? box.pop() : box.shift(); rows.push([`${word[1]}()`, x, J(box) || '(empty)']); } while (many && box.length); }
      });
      const a = J(out);
      const w = fill(a, [J(other), J(vals), J(vals.slice().reverse())], () => J(randSwap(out)));
      return {
        q: `Starting with an empty ${kind}, these steps run. In what order do the items come out?`,
        fig: code(ops.map((o) => (o[0] === 'push' ? `${word[0]}(${o[1]})` : o[0] === 'pop' ? `${word[1]}()` : `${word[1]}() until empty`)).join('\n')),
        a, w, why: table(['step', 'comes out', `${kind} (${kind === 'stack' ? 'top on the right' : 'front on the left'})`], rows)
      };
    }
  });

  const OPEN = '([{', CLOSE = ')]}';
  const bracketText = (r) => (r.kind === 'ok' ? 'Balanced: every bracket finds its partner and the stack ends empty.' : r.kind === 'empty' ? `Not balanced: ${r.ch} at position ${r.p} finds the stack empty.` : r.kind === 'left' ? `Not balanced: ${r.n} opening bracket${r.n > 1 ? 's are' : ' is'} still on the stack at the end.` : `Not balanced: ${r.ch} at position ${r.p} finds ${r.top} on top.`);
  T({
    id: 'brackets', unit: 'u2', name: 'Bracket matching with a stack',
    lesson: { idea: 'Push every opening bracket. For a closing bracket, pop and check that the popped bracket is its partner.', how: ['( [ { : push.', ') ] } : the stack must not be empty, and the top must be the matching opener.', 'At the end the stack must be empty.'], trap: 'Three different failures: wrong partner on top, empty stack at a closer, openers left over at the end.' },
    gen(d) {
      const pairs = lerp(d, 3, 7);
      const gen = (k) => { if (!k) return ''; const inner = int(0, k - 1), t = int(0, d < 40 ? 1 : 2); return OPEN[t] + gen(inner) + CLOSE[t] + gen(k - 1 - inner); };
      let s = gen(pairs).split('');
      const mode = pick(d < 30 ? ['ok', 'swap', 'swap', 'drop'] : ['ok', 'swap', 'drop', 'extra', 'swap']);
      if (mode === 'swap') { const idx = range(0, s.length - 1).filter((i) => CLOSE.includes(s[i])); const i = pick(idx); s[i] = pick(CLOSE.split('').filter((x) => x !== s[i])); }
      else if (mode === 'drop') { const idx = range(0, s.length - 1).filter((i) => CLOSE.includes(s[i])); s.splice(pick(idx), 1); }
      else if (mode === 'extra') s.splice(int(0, s.length), 0, pick(CLOSE));
      const str = s.join('');
      const r = S.brackets(str);
      r.p = r.rows.length;
      const a = bracketText(r);
      const w = fill(a, [bracketText({ kind: 'ok' }), bracketText({ kind: 'left', n: 1 }), r.kind === 'mismatch' ? bracketText({ kind: 'empty', ch: r.ch, p: r.p }) : bracketText({ kind: 'left', n: 2 })], (i) => {
        const p = int(1, str.length), ch = str[p - 1];
        return CLOSE.includes(ch) ? bracketText({ kind: 'mismatch', ch, p, top: pick(OPEN.split('')) }) : bracketText({ kind: 'left', n: (i % 3) + 1 });
      });
      return { q: 'A stack checks this bracket string, left to right (positions start at 1). What happens?', fig: arr(s, { idx: true, base: 1 }), a, w, why: table(['char', 'action', 'stack after (top on the right)'], r.rows) };
    }
  });

  T({
    id: 'circqueue', unit: 'u2', name: 'Circular queue: front and rear',
    lesson: { idea: 'In class, a circular queue for c items uses c + 1 boxes. front is the box of the first item; rear is the next free box. Both start at 0.', how: ['enqueue: put the item at rear, then rear = (rear + 1) mod (c + 1).', 'dequeue: front = (front + 1) mod (c + 1).', 'Empty when front == rear; full when (rear + 1) mod (c + 1) == front.'], trap: 'Wrap with mod c + 1 (the number of boxes), not mod c.' },
    gen(d) {
      const c = int(3, d < 50 ? 5 : 7), boxes = c + 1, steps = lerp(d, 5, 14), ops = [];
      let size = 0, v = 10;
      for (let i = 0; i < steps; i++) {
        const canIn = size < c, canOut = size > 0;
        if (canIn && (!canOut || chance(0.6))) { ops.push(['enq', v]); v += 10; size++; } else { ops.push(['deq']); size--; }
      }
      const r = S.circularQueue(boxes, ops), wrongMod = S.circularQueue(c, ops);
      const f = (x, y) => `front = ${x}, rear = ${y}`;
      const a = f(r.front, r.rear);
      const w = fill(a, [f(wrongMod.front, wrongMod.rear), f(r.rear, r.front), f(r.front, (r.rear + boxes - 1) % boxes), f((r.front + 1) % boxes, r.rear)], (i) => f((r.front + i + 1) % boxes, (r.rear + i) % boxes));
      return {
        q: `A circular queue holds up to <b>${c}</b> items, using ${boxes} boxes (0 to ${c}) as in class. front and rear both start at 0. After these steps, what are front and rear?`,
        fig: code(ops.map((o) => (o[0] === 'enq' ? `enqueue(${o[1]})` : 'dequeue()')).join('\n')), a, w,
        why: `<p>Every move wraps with mod ${boxes}.</p>` + table(['step', 'front', 'rear'], r.rows)
      };
    }
  });

  /* ═════════ W6 · linked lists ═════════ */
  const LL_CODE = [
    [0, 'insert a new node <b>n</b> right after node <b>p</b>', 'n.next = p.next;\np.next = n;', ['p.next = n;\nn.next = p.next;', 'p.next = n;', 'n.next = p;\np.next = n;', 'n.next = p.next.next;\np.next = n;']],
    [0, 'delete the node right after node <b>p</b>', 'p.next = p.next.next;', ['p = p.next.next;', 'p.next = p.next;', 'p.next.next = p.next;', 'p.next = null;']],
    [0, 'insert a new node <b>n</b> at the front of the list', 'n.next = head;\nhead = n;', ['head = n;\nn.next = head;', 'head.next = n;', 'n.next = head.next;\nhead = n;']],
    [1, 'delete the first node of the list', 'head = head.next;', ['head.next = head.next.next;', 'head = null;', 'head.next = head;']],
    [1, 'append a new node <b>n</b> at the end, when <b>tail</b> points to the last node', 'tail.next = n;\ntail = n;', ['tail = n;\ntail.next = n;', 'n.next = tail;\ntail = n;', 'tail.next = n;', 'tail = n;']],
    [2, 'insert <b>n</b> after <b>p</b> in a DOUBLY linked list (p is not the last node)', 'n.prev = p;\nn.next = p.next;\np.next.prev = n;\np.next = n;', ['p.next = n;\nn.prev = p;\nn.next = p.next;\np.next.prev = n;', 'n.prev = p;\nn.next = p.next;\np.next = n;\np.next.prev = n;', 'n.prev = p;\nn.next = p.next;\np.next = n;']],
    [2, 'delete node <b>p</b> from a DOUBLY linked list (p is in the middle)', 'p.prev.next = p.next;\np.next.prev = p.prev;', ['p.prev.next = p.next;', 'p.next = p.prev;\np.prev = p.next;', 'p.prev = p.next;\np.next.prev = p;']],
    [3, 'walk to the LAST node (the list is not empty)', 'p = head;\nwhile (p.next != null)\n    p = p.next;', ['p = head;\nwhile (p != null)\n    p = p.next;', 'p = head;\nwhile (p.next.next != null)\n    p = p.next;', 'p = head.next;\nwhile (p != null)\n    p = p.next;']],
    [3, 'walk to the node BEFORE the last one (the list has at least 2 nodes)', 'p = head;\nwhile (p.next.next != null)\n    p = p.next;', ['p = head;\nwhile (p.next != null)\n    p = p.next;', 'p = head;\nwhile (p != null)\n    p = p.next;', 'p = head.next;\nwhile (p.next != null)\n    p = p.next;']]
  ];
  T({
    id: 'llcode', unit: 'u3', name: 'Linked-list pointer code',
    lesson: { idea: 'Changing a linked list is about the order of pointer moves. Never cut a link before something else holds the rest of the list.', how: ['Insert after p: first n.next = p.next, then p.next = n.', 'Delete after p: p.next = p.next.next.', 'Doubly linked: fix both next and prev, and read p.next before you change it.'], trap: 'p.next = n first loses the rest of the list: n.next = p.next would then point n at itself.' },
    gen(d) {
      const t = tier(d, 4);
      const pool = LL_CODE.filter((x) => x[0] === t || (chance(0.25) && x[0] < t));
      const [, task, right, wrongs] = pick(pool.length ? pool : LL_CODE.filter((x) => x[0] === t));
      return { q: `Which code will ${task} correctly?`, a: right, w: sample(wrongs, 3), why: `<p>The right order:</p>${code(right)}<p>Check each wrong version by drawing the boxes: it either loses the rest of the list, points a node at itself, or stops one node too early or too late.</p>`, codeOptions: true };
    }
  });

  T({
    id: 'llreverse', unit: 'u3', name: 'Reverse a linked list in place',
    lesson: { idea: 'Reversing walks the list once with three pointers: prev (the reversed part), cur (the next node to flip), next (the rest, saved before the flip).', how: ['next = cur.next (save the rest).', 'cur.next = prev (flip the arrow).', 'prev = cur; cur = next (step forward).'], trap: 'Save cur.next before flipping it, or the rest of the list is lost.' },
    gen(d) {
      const n = lerp(d, 4, 8), vals = sample(LETTERS.slice(0, 12), n), k = int(1, n - 1);
      const st = (kk) => `prev: ${J(vals.slice(0, kk).reverse(), ' → ')}; cur at ${kk < n ? vals[kk] : 'null'}`;
      const a = st(k);
      const w = fill(a, [st(k - 1 || 2), st(Math.min(n, k + 1)), `prev: ${J(vals.slice(0, k), ' → ')}; cur at ${vals[k]}`, `prev: ${J(vals.slice(0, k + 1).reverse(), ' → ')}; cur at ${vals[k]}`], (i) => st(((k + i) % (n - 1)) + 1));
      const rows = range(1, k).map((i) => [i, J(vals.slice(0, i).reverse(), ' → '), i < n ? vals[i] : 'null']);
      return {
        q: `The list ${J(vals, ' → ')} is reversed with the loop below. prev starts as null and cur at ${vals[0]}. What do prev and cur look like after <b>${k}</b> turn${k > 1 ? 's' : ''} of the loop?`,
        fig: code('while (cur != null) {\n    next = cur.next;\n    cur.next = prev;\n    prev = cur;\n    cur = next;\n}'), a, w,
        why: table(['turn', 'prev (reversed part)', 'cur'], rows)
      };
    }
  });

  const COSTS = [
    [0, 'reading the item at index k of an array', 'O(1)'],
    [0, 'reading the k-th item of a singly linked list', 'O(n)'],
    [0, 'adding an item at the front of a singly linked list', 'O(1)'],
    [0, 'adding an item at the front of an array (everything shifts)', 'O(n)'],
    [1, 'appending at the end of a singly linked list that keeps only a head pointer', 'O(n)'],
    [1, 'appending at the end of a singly linked list that keeps a tail pointer', 'O(1)'],
    [1, 'finding a value in an unsorted array', 'O(n)'],
    [1, 'finding a value in a sorted array with binary search', 'O(log n)'],
    [2, 'deleting the LAST node of a singly linked list, even with a tail pointer', 'O(n)'],
    [2, 'deleting the last node of a doubly linked list with a tail pointer', 'O(1)'],
    [2, 'inserting a value into a sorted array so it stays sorted', 'O(n)'],
    [2, 'deleting a node from a doubly linked list when you already hold a pointer to it', 'O(1)'],
    [3, 'finding a value in a sorted singly linked list', 'O(n)'],
    [3, 'appending to a dynamic array that doubles when full (cost averaged over many appends)', 'O(1)'],
    [3, 'merging two sorted linked lists of n nodes each into one sorted list', 'O(n)'],
    [3, 'reversing a singly linked list in place', 'O(n)']
  ];
  T({
    id: 'costtable', unit: 'u3', name: 'Array vs linked list costs',
    lesson: { idea: 'An array jumps straight to any index but must shift to insert. A linked list inserts by relinking but must walk to find a spot.', how: ['Array: index O(1); insert or delete in the middle O(n).', 'Linked list: walk O(n); relink at a known spot O(1).', 'Singly linked lists cannot step back, so removing the last node needs the one before it.'], trap: 'A tail pointer makes appending O(1), but not deleting the last node of a singly linked list.' },
    gen(d) {
      const t = tier(d, 4);
      const pool = COSTS.filter((x) => x[0] <= t && x[0] >= t - 1);
      const [, what, ans] = pick(pool);
      const wrong = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'].filter((x) => x !== ans);
      return { q: `What is the cost of ${what}?`, a: ans, w: sample(wrong, 3), why: `${esc(what[0].toUpperCase() + what.slice(1))}: <b>${ans}</b>.` };
    }
  });

  /* ═════════ W7 · trees ═════════ */
  const ORDERS = { preorder: S.pre, inorder: S.ino, postorder: S.post, 'level order': S.level };
  T({
    id: 'traversal', unit: 'u4', name: 'Tree traversals',
    lesson: { idea: 'The three walks differ only in when you write the node: before (pre), between (in) or after (post) its two subtrees. Level order reads row by row.', how: ['Preorder: node, left, right.', 'Inorder: left, node, right.', 'Postorder: left, right, node.', 'Level order: a queue, top row to bottom, left to right.'], trap: 'The root is FIRST in preorder and LAST in postorder.' },
    gen(d) {
      const n = lerp(d, 5, 11), root = randTree(n);
      const kinds = d < 30 ? ['preorder', 'inorder', 'postorder'] : Object.keys(ORDERS);
      const k = pick(kinds), a = J(ORDERS[k](root));
      const w = fill(a, Object.keys(ORDERS).filter((x) => x !== k).map((x) => J(ORDERS[x](root))), () => J(randSwap(ORDERS[k](root))));
      return { q: `What is the <b>${k}</b> of this binary tree?`, fig: treeSvg(root), a, w, why: `<p>${k === 'preorder' ? 'Node first, then the left subtree, then the right.' : k === 'inorder' ? 'Left subtree, then the node, then the right subtree.' : k === 'postorder' ? 'Both subtrees first, the node last.' : 'Row by row, left to right.'}</p><p>${k}: <b>${a}</b></p>` };
    }
  });

  T({
    id: 'treefacts', unit: 'u4', name: 'Binary tree facts',
    lesson: { idea: 'A few counting rules answer most fact questions about binary trees.', how: ['n nodes have n − 1 edges and n + 1 empty (null) child links.', 'A full binary tree (every node has 0 or 2 children) with L leaves has L − 1 inner nodes.', 'With levels numbered 1 (root) to h, there are at most 2^h − 1 nodes.', 'Stored in an array with the root at index 1: children of i are 2i and 2i + 1, the parent is i / 2 rounded down.'], trap: 'Read how the question numbers levels and indexes: from 0 or from 1.' },
    gen(d) {
      const t = tier(d, 5), kind = pick(range(0, Math.min(5, t + 2)));
      if (kind === 0) { const n = int(6, 40); return { q: `A binary tree has ${n} nodes. How many edges does it have?`, a: String(n - 1), w: [String(n), String(n + 1), String(2 * n)], why: `Every node except the root has exactly one edge up to its parent: ${n} − 1 = <b>${n - 1}</b>.` }; }
      if (kind === 1) { const n = int(5, 30); return { q: `A binary tree has ${n} nodes. How many of its child links are empty (null)?`, a: String(n + 1), w: [String(n - 1), String(n), String(2 * n)], why: `${n} nodes have 2 × ${n} = ${2 * n} links; ${n - 1} of them are edges, so ${2 * n} − ${n - 1} = <b>${n + 1}</b> are null.` }; }
      if (kind === 2) { const i = int(3, 30), ask = pick(['left child', 'right child', 'parent']); const ans = ask === 'left child' ? 2 * i : ask === 'right child' ? 2 * i + 1 : Math.floor(i / 2); return { q: `A complete binary tree is stored in an array with the root at index 1. What is the index of the ${ask} of the node at index ${i}?`, a: String(ans), w: fill(ans, [2 * i + 1, 2 * i, 2 * i + 2, Math.floor((i - 1) / 2), 2 * i - 1].filter((x) => x !== ans), (k) => ans + k + 1), why: `Root at 1: children of i are 2i and 2i + 1, the parent is i / 2 rounded down. Here: <b>${ans}</b>.` }; }
      if (kind === 3) { const h = int(3, 7), ans = 2 ** h - 1; return { q: `Levels are numbered 1 (the root) to ${h}. At most how many nodes can a binary tree with ${h} levels hold?`, a: String(ans), w: [String(2 ** h), String(2 ** (h - 1)), String(2 ** (h + 1) - 1)], why: `1 + 2 + 4 + … + 2^${h - 1} = 2^${h} − 1 = <b>${ans}</b>.` }; }
      if (kind === 4) { const L = int(4, 30); return { q: `A full binary tree (every node has 0 or 2 children) has ${L} leaves. How many nodes does it have in total?`, a: String(2 * L - 1), w: [String(2 * L), String(L - 1), String(2 * L + 1)], why: `A full tree has L − 1 inner nodes, so ${L} + ${L - 1} = <b>${2 * L - 1}</b>.` }; }
      const root = randTree(lerp(d, 6, 12));
      const height = (x) => (x ? 1 + Math.max(height(x.l), height(x.r)) : 0), leaves = (x) => (!x ? 0 : !x.l && !x.r ? 1 : leaves(x.l) + leaves(x.r));
      if (chance(0.5)) { const ans = leaves(root); return { q: 'How many leaves does this tree have?', fig: treeSvg(root), a: String(ans), w: fill(ans, [ans - 1, ans + 1, S.size(root) - ans], (k) => ans + k + 2), why: `Leaves are the nodes with no children: <b>${ans}</b>.` }; }
      const h = height(root) - 1;
      return { q: 'The height of a tree is the number of EDGES on its longest path from the root down to a leaf. What is the height of this tree?', fig: treeSvg(root), a: String(h), w: fill(h, [h + 1, h - 1, h + 2], (k) => h + k + 3), why: `The longest root-to-leaf path has ${h + 1} nodes, so <b>${h}</b> edges.` };
    }
  });

  T({
    id: 'rebuild', unit: 'u4', name: 'Rebuild a tree from two traversals',
    lesson: { idea: 'Preorder (or postorder) tells you the root; inorder splits the rest into the left and right subtrees.', how: ['The first item of the preorder is the root (the last one in postorder).', 'Find it in the inorder: everything left of it is the left subtree, everything right is the right subtree.', 'Repeat on each part, then read the order you were asked for.'], trap: 'Take the subtree sizes from the inorder, then cut the preorder into the same sizes.' },
    gen(d) {
      const n = lerp(d, 5, 10), root = randTree(n), fromPost = d >= 60 && chance(0.5);
      const pre = S.pre(root), ino = S.ino(root), post = S.post(root);
      const a = J(fromPost ? pre : post);
      const w = fill(a, [J(S.level(root)), J(fromPost ? post : pre), J(fromPost ? S.pre(S.mirror(root)) : S.post(S.mirror(root))), J(ino.slice().reverse())], () => J(randSwap(fromPost ? pre : post)));
      return {
        q: fromPost ? `A binary tree has postorder <b>${J(post)}</b> and inorder <b>${J(ino)}</b>. What is its preorder?` : `A binary tree has preorder <b>${J(pre)}</b> and inorder <b>${J(ino)}</b>. What is its postorder?`,
        a, w, why: `<p>The ${fromPost ? 'last postorder item' : 'first preorder item'}, <b>${root.v}</b>, is the root; the inorder puts ${J(S.ino(root.l)) || 'nothing'} on its left and ${J(S.ino(root.r)) || 'nothing'} on its right. Repeating gives this tree:</p>${treeSvg(root)}<p>${fromPost ? 'Preorder' : 'Postorder'}: <b>${a}</b></p>`
      };
    }
  });

  T({
    id: 'levelqueue', unit: 'u4', name: 'Level-order queue',
    lesson: { idea: 'Level order uses a queue: take the front node out, write it, and add its children (left, then right) at the back.', how: ['Start with only the root in the queue.', 'Each turn: dequeue one node, enqueue its left child, then its right child.', 'The queue always holds the end of one row and the start of the next.'], trap: 'Children go to the BACK of the queue, after everything already waiting.' },
    gen(d) {
      const n = lerp(d, 6, 12), root = randTree(n);
      const k = int(2, Math.max(2, Math.min(n - 2, lerp(d, 3, 7))));
      const r = S.levelQueueAfter(root, k);
      const f = (q) => (q.length ? J(q) : '(empty)');
      const a = f(r.queue);
      const w = fill(a, [f(S.levelQueueAfter(root, k - 1).queue), f(S.levelQueueAfter(root, k + 1).queue), f(S.levelQueueAfter(root, k, true).queue)], (i) => f(sample(S.level(root).slice(1), Math.max(1, r.queue.length + (i % 3) - 1))));
      const rows = range(1, k).map((i) => { const x = S.levelQueueAfter(root, i); return [i, x.taken, f(x.queue)]; });
      return { q: `Level order runs on this tree with a queue (left child added before right). The queue starts with ${root.v}. What is in the queue, front first, right after the <b>${k}${k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'}</b> node has been taken out and its children added?`, fig: treeSvg(root), a, w, why: table(['turn', 'taken out', 'queue after (front first)'], rows) };
    }
  });

  /* ═════════ W8 · BST and heaps ═════════ */
  const cloneT = (x) => (x ? { v: x.v, l: cloneT(x.l), r: cloneT(x.r) } : null);
  // Delete as in class: two children → copy in the largest key of the left subtree (or, with succ, the smallest of the right).
  const bstDelete = (root, key, succ) => {
    const del = (n, k) => {
      if (!n) return null;
      if (k < n.v) { n.l = del(n.l, k); return n; }
      if (k > n.v) { n.r = del(n.r, k); return n; }
      if (!n.l) return n.r;
      if (!n.r) return n.l;
      if (succ) { const m = S.minOf(n.r); n.v = m; n.r = del(n.r, m); } else { const m = S.maxOf(n.l); n.v = m; n.l = del(n.l, m); }
      return n;
    };
    return del(cloneT(root), key);
  };
  const randBst = (n, d) => { let keys; do { keys = distinct(n, 1, 99); } while (keys.length < n); return { keys, root: S.bstInsert(keys) }; };

  T({
    id: 'bstsearch', unit: 'u5', name: 'BST search path',
    lesson: { idea: 'In a binary search tree, everything left of a node is smaller and everything right is larger, so a search goes down one path.', how: ['Compare with the node: smaller → go left, larger → go right.', 'Stop when you find it, or when you step into an empty spot (not there).', 'Build the tree first if you are given an insertion order: each key walks down the same way.'], trap: 'A missing key still visits every node on the way down to where it would be.' },
    gen(d) {
      const n = lerp(d, 6, 11), { keys, root } = randBst(n);
      const all = S.ino(root), miss = d >= 40 && chance(0.5);
      const deep = all.filter((x) => S.bstSearch(root, x).path.length >= 3);
      let t = pick(deep.length ? deep : all.filter((x) => x !== root.v));
      if (miss) { const gaps = range(2, 98).filter((x) => !all.includes(x) && S.bstSearch(root, x).path.length >= 2); t = pick(gaps); }
      const r = S.bstSearch(root, t);
      const a = L(r.path) + (r.found ? '' : ' (then an empty spot: not found)');
      const sorted = all.slice().sort((x, y) => x - y);
      const w = fill(a, [L(r.path.slice(0, -1)) + (r.found ? '' : ' (then an empty spot: not found)'), L(keys.slice(0, r.path.length)), L(sorted.filter((x) => (miss ? x < t : x <= t)).slice(-r.path.length))], () => L(shuffle(r.path)) + (r.found ? '' : ' (then an empty spot: not found)'));
      return { q: `These keys are inserted, in this order, into an empty binary search tree: <b>${L(keys)}</b>. Searching for <b>${t}</b>, which keys are compared, in order?`, a, w, why: `${treeSvg(root)}<p>${r.path.map((x, i) => (i === r.path.length - 1 && r.found ? `${x} = ${t}: found` : `${t} ${t < x ? '<' : '>'} ${x}: go ${t < x ? 'left' : 'right'}`)).join('<br>')}${r.found ? '' : '<br>That spot is empty: not found.'}</p>` };
    }
  });

  T({
    id: 'bstdelete', unit: 'u5', name: 'BST delete (two children)',
    lesson: { idea: 'Deleting a node with two children: in class, copy in its inorder PREDECESSOR (the largest key of its left subtree), then delete that key from the left subtree.', how: ['No child: just remove it.', 'One child: the child takes its place.', 'Two children: go left once, then right as far as you can. That key replaces the deleted one.'], trap: 'Do not use the successor (smallest of the right) when the class rule says predecessor.' },
    gen(d) {
      let keys, root, two;
      for (let i = 0; i < 50; i++) { ({ keys, root } = randBst(lerp(d, 7, 12))); two = []; (function f(x) { if (!x) return; if (x.l && x.r) two.push(x.v); f(x.l); f(x.r); })(root); if (two.length) break; }
      const k = pick(two), node = S.bstFind(root, k), pred = S.maxOf(node.l), succ = S.minOf(node.r);
      if (d < 50) {
        const a = String(pred);
        return { q: `Delete <b>${k}</b> from this binary search tree, as in class (two children: use the inorder predecessor). Which key takes its place?`, fig: treeSvg(root), a, w: fill(a, [succ, node.l.v, node.r.v], (i) => S.ino(root)[i]), why: `${k} has two children. Go left to ${node.l.v}, then right as far as possible: <b>${pred}</b>, the largest key smaller than ${k}.` };
      }
      const after = bstDelete(root, k), withSucc = bstDelete(root, k, true);
      const a = J(S.level(after));
      const w = fill(a, [J(S.level(withSucc)), J(S.level(root).filter((x) => x !== k)), J(S.pre(after))], () => J(randSwap(S.level(after))));
      return { q: `Delete <b>${k}</b> from this binary search tree, as in class (two children: use the inorder predecessor). What is the level order of the tree afterwards?`, fig: treeSvg(root), a, w, why: `<p>The predecessor of ${k} is <b>${pred}</b> (left once, then right to the end). It moves up into ${k}'s place:</p>${treeSvg(after)}` };
    }
  });

  T({
    id: 'bstchain', unit: 'u5', name: 'BST shape and search cost',
    lesson: { idea: 'The shape of a BST depends on the insertion order. Sorted input makes a chain, and a search on a chain costs O(n).', how: ['Draw the tree from the insertion order.', 'A search costs one comparison per level it goes down.', 'Balanced: about log₂ n levels. Chain: n levels.'], trap: 'A BST is only O(log n) when it is balanced; the worst case is O(n).' },
    gen(d) {
      const n = lerp(d, 5, 10), shape = pick(d < 40 ? ['up', 'down', 'random'] : ['up', 'down', 'zig', 'random']);
      let keys = distinct(n, 1, 99).sort((x, y) => x - y);
      if (shape === 'down') keys.reverse();
      if (shape === 'zig') { const lo = keys.slice(), z = []; while (lo.length) { z.push(lo.shift()); if (lo.length) z.push(lo.pop()); } keys = z; }
      if (shape === 'random') keys = shuffle(keys);
      const root = S.bstInsert(keys), t = pick(keys), path = S.bstSearch(root, t).path;
      const a = String(path.length);
      return { q: `Keys inserted in this order into an empty BST: <b>${L(keys)}</b>. How many key comparisons does a search for <b>${t}</b> make (counting the one that finds it)?`, a, w: fill(a, [Math.ceil(Math.log2(n + 1)), keys.indexOf(t) + 1, n, path.length - 1], (i) => path.length + i + 1), why: `${treeSvg(root)}<p>Path: ${L(path)}, so <b>${a}</b> comparisons.</p>` };
    }
  });

  const randHeap = (n, min) => S.buildHeap(distinct(n, 1, 99), min).h;
  T({
    id: 'isheap', unit: 'u5', name: 'Is it a heap?',
    lesson: { idea: 'A max-heap array (root first) keeps every parent ≥ its children. Position i (from 1) has children 2i and 2i + 1.', how: ['Check each parent against its two children.', 'One broken pair is enough to say no.', 'A min-heap is the same with ≤.'], trap: 'Siblings may come in any order. Only parent vs child matters.' },
    gen(d) {
      const n = lerp(d, 6, 10), min = d >= 60 && chance(0.4), good = randHeap(n, min);
      const bad = new Set();
      for (let i = 0; bad.size < 3 && i < 200; i++) { const b = good.slice(); const x = int(1, n - 1), y = chance(0.6) ? Math.floor((x - 1) / 2) : int(0, n - 1); [b[x], b[y]] = [b[y], b[x]]; if (!S.isHeap(b, min)) bad.add(J(b)); }
      const a = J(good);
      return { q: `Which array (root first) is a valid <b>${min ? 'min' : 'max'}-heap</b>?`, a, w: [...bad], why: `<p>In <b>${a}</b> every parent is ${min ? '≤' : '≥'} its children. Each other array has a parent ${min ? 'larger' : 'smaller'} than one of its children.</p>` };
    }
  });

  T({
    id: 'heapinsert', unit: 'u5', name: 'Heap insert (sift up)',
    lesson: { idea: 'Insert = put the new key in the next free spot (end of the array), then swap it up while it beats its parent.', how: ['Append at the end.', 'Parent of position i (from 1) is i / 2 rounded down.', 'Max-heap: swap while the key is larger than its parent.'], trap: 'Stop as soon as the parent wins. The rest of the array does not move.' },
    gen(d) {
      const n = lerp(d, 5, 10), min = d >= 60 && chance(0.4), h = randHeap(n, min);
      const x = int(1, 99), r = S.heapInsert(h, x, min), a = J(r.h);
      const one = h.concat([x]); if (one.length > 1) { const p = Math.floor((one.length - 2) / 2); if (min ? x < one[p] : x > one[p]) [one[one.length - 1], one[p]] = [one[p], one[one.length - 1]]; }
      const w = fill(a, [J(h.concat([x])), J(one), J(h.concat([x]).sort((p, q) => (min ? p - q : q - p))), J([x].concat(h))], () => J(randSwap(r.h)));
      return { q: `Insert <b>${x}</b> into this ${min ? 'min' : 'max'}-heap (array, root first). What does the array look like afterwards?`, fig: arr(h, { idx: true, base: 1 }), a, w, why: `<p>${x} goes to the end (position ${h.length + 1}), then:</p><p>${r.rows.join('<br>')}</p><p>Result: <b>${a}</b></p>` };
    }
  });

  T({
    id: 'heapdelete', unit: 'u5', name: 'Heap delete root (sift down)',
    lesson: { idea: 'Removing the root: move the LAST key into the root spot, then swap it down with its larger child (max-heap) while it is smaller.', how: ['Take out the root; the last key moves to the top.', 'Compare with both children; swap with the larger one.', 'Stop when it is ≥ both children, or has none.'], trap: 'Swap with the LARGER child in a max-heap; the smaller one would break the heap.' },
    gen(d) {
      const n = lerp(d, 6, 11), min = d >= 60 && chance(0.4), h = randHeap(n, min);
      const r = S.heapPop(h, min), a = J(r.h);
      const w = fill(a, [J(S.heapPop(h, min, true).h), J([h[h.length - 1]].concat(h.slice(1, -1))), J(h.slice(1)), J(r.h.slice().sort((p, q) => (min ? p - q : q - p)))], () => J(randSwap(r.h)));
      return { q: `Remove the root of this ${min ? 'min' : 'max'}-heap (array, root first). What does the array look like afterwards?`, fig: arr(h, { idx: true, base: 1 }), a, w, why: `<p>${h[0]} leaves; the last key ${h[h.length - 1]} moves to the root, then:</p><p>${r.rows.join('<br>') || 'nothing to sink'}</p><p>Result: <b>${a}</b></p>` };
    }
  });

  T({
    id: 'buildheap', unit: 'u5', name: 'Build a heap bottom-up',
    lesson: { idea: 'Building a heap in O(n): sift DOWN every parent, starting from the last parent (position n / 2) back to the root.', how: ['The last parent is at position n / 2 (rounded down, counting from 1).', 'Sift each one down, moving toward the root.', 'This is not the same as inserting the keys one by one.'], trap: 'Inserting one by one (sift up) often gives a different, also valid, heap. The class method is bottom-up.' },
    gen(d) {
      const n = lerp(d, 5, 10), min = d >= 60 && chance(0.4);
      let a0, r, ins;
      for (let i = 0; i < 30; i++) { a0 = distinct(n, 1, 99); r = S.buildHeap(a0, min); ins = S.heapByInserts(a0, min); if (J(ins) !== J(r.h)) break; }
      const a = J(r.h);
      const w = fill(a, [J(ins), J(a0.slice().sort((p, q) => (min ? p - q : q - p))), J(randSwap(r.h))], () => J(randSwap(r.h)));
      return { q: `Build a <b>${min ? 'min' : 'max'}-heap</b> from this array with the bottom-up method from class. What is the resulting array?`, fig: arr(a0, { idx: true, base: 1 }), a, w, why: `<p>${r.rows.join('<br>')}</p><p>Result: <b>${a}</b></p><p>Inserting the keys one at a time would give ${J(ins)} instead.</p>` };
    }
  });

  /* ═════════ W11 · graphs ═════════ */
  const graphQ = (d, opt) => {
    const o = opt || {}, n = lerp(d, o.min || 5, o.max || 8), ids = LETTERS.slice(0, n);
    const edges = randGraph(ids, lerp(d, 1, o.extra || 4), o.w);
    return { ids, edges, adj: S.adjOf(ids, edges), fig: graphSvg(ring(ids), edges) };
  };
  T({
    id: 'adjmatrix', unit: 'u6', name: 'Adjacency matrix and degrees',
    lesson: { idea: 'An adjacency matrix has a 1 at row u, column v when u and v are linked. An undirected edge shows up twice (u,v and v,u).', how: ['Undirected: number of 1s = 2 × edges.', 'Directed: number of 1s = edges.', 'Degree of a node = the 1s in its row. All degrees add up to 2 × edges (handshake rule).'], trap: 'Do not count an undirected edge once in the matrix.' },
    gen(d) {
      const g = graphQ(d), E = g.edges.length, kind = pick(d < 40 ? [0, 1] : [0, 1, 2, 3]);
      if (kind === 0) return { q: `This undirected graph is stored as an adjacency matrix. How many 1s does the matrix hold?`, fig: g.fig, a: String(2 * E), w: fill(2 * E, [E, E + g.ids.length, 2 * E + g.ids.length], (i) => 2 * E + i + 1), why: `${E} edges, each written twice: <b>${2 * E}</b>.` };
      if (kind === 1) { const u = pick(g.ids), deg = g.adj[u].length; return { q: `What is the degree of node <b>${u}</b>?`, fig: g.fig, a: String(deg), w: fill(deg, [deg + 1, deg - 1, E], (i) => deg + i + 2), why: `${u} is linked to ${L(g.adj[u])}: degree <b>${deg}</b>.` }; }
      if (kind === 2) { const sum = 2 * E; return { q: `What is the sum of the degrees of all the nodes in this graph?`, fig: g.fig, a: String(sum), w: fill(sum, [E, sum + 1, g.ids.length * 2], (i) => sum + i + 2), why: `Each edge adds 1 to the degree of both ends: 2 × ${E} = <b>${sum}</b>.` }; }
      const M = g.ids.map((r) => g.ids.map((c) => (g.adj[r].includes(c) ? 1 : 0)));
      const u = pick(g.ids), a = L(g.adj[u]);
      return { q: `Here is a graph as an adjacency matrix (rows and columns ${L(g.ids)}). Which nodes are neighbours of <b>${u}</b>?`, fig: EK.table([''].concat(g.ids), M.map((row, i) => [`<b>${g.ids[i]}</b>`].concat(row))), a, w: fill(a, g.ids.filter((x) => x !== u).map((x) => L(g.adj[x])).filter(Boolean), () => L(sample(g.ids.filter((x) => x !== u), Math.max(1, g.adj[u].length)).sort())), why: `Read row ${u}: the 1s are under <b>${a}</b>.` };
    }
  });

  T({
    id: 'dfsorder', unit: 'u6', name: 'DFS visiting order',
    lesson: { idea: 'Depth-first search goes as deep as it can, then backs up. In class, neighbours are tried in alphabetical order, and a node is marked when it is visited.', how: ['Visit the node, mark it.', 'Go to its first unmarked neighbour (alphabetical) and repeat from there.', 'When a node has no unmarked neighbours, back up to the previous node.'], trap: 'Back up only as far as the first node that still has an unmarked neighbour.' },
    gen(d) {
      const g = graphQ(d), s = d < 50 ? 'A' : pick(g.ids), a = J(S.dfs(g.adj, s));
      const w = fill(a, [J(S.bfs(g.adj, s).order), J(S.dfs(g.adj, s, true)), J(S.dfsStack(g.adj, s))], () => J(randSwap(S.dfs(g.adj, s))));
      return { q: `DFS starts at <b>${s}</b>, taking neighbours in alphabetical order. In what order are the nodes visited?`, fig: g.fig + adjList(g.adj), a, w, why: `<p>Go deep: from each node take the first unvisited neighbour; back up when there is none.</p><p>Order: <b>${a}</b></p>` };
    }
  });

  T({
    id: 'bfsqueue', unit: 'u6', name: 'BFS queue contents',
    lesson: { idea: 'Breadth-first search uses a queue and visits the graph in layers: 1 step away, then 2 steps, and so on. In class, a node is marked when it ENTERS the queue.', how: ['Put the start in the queue and mark it.', 'Take the front node out; add each unmarked neighbour (alphabetical) to the back and mark it right away.', 'Repeat until the queue is empty.'], trap: 'Mark on entering the queue, not on leaving it, or a node can be queued twice.' },
    gen(d) {
      const g = graphQ(d, { extra: 5 }), s = d < 50 ? 'A' : pick(g.ids), k = int(2, Math.max(2, Math.min(g.ids.length - 2, 4)));
      const r = S.bfs(g.adj, s, { after: k }), f = (q) => (q && q.length ? J(q) : '(empty)');
      const a = f(r.snap);
      const w = fill(a, [f(S.bfs(g.adj, s, { after: k, lateMark: true }).snap), f(S.bfs(g.adj, s, { after: k - 1 }).snap), f(S.bfs(g.adj, s, { after: k + 1 }).snap), f(r.order.slice(k, k + 3))], () => f(shuffle(r.order.slice(k)).slice(0, Math.max(1, (r.snap || []).length))));
      return { q: `BFS starts at <b>${s}</b>, adding neighbours in alphabetical order and marking a node when it enters the queue. What is in the queue (front first) right after the <b>${k}${k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'}</b> node has been taken out and its neighbours added?`, fig: g.fig + adjList(g.adj), a, w, why: table(['taken out', 'added', 'queue after'], r.rows) };
    }
  });

  T({
    id: 'bfsdist', unit: 'u6', name: 'Fewest steps (BFS)',
    lesson: { idea: 'When every edge costs the same, BFS finds the fewest steps: the layer a node is first reached in is its distance.', how: ['Layer 0: the start. Layer 1: its neighbours. Layer 2: their new neighbours…', 'The first time BFS reaches a node is already the shortest way there.', 'Cost: O(V + E).'], trap: 'DFS may find a path, but not the shortest one.' },
    gen(d) {
      const g = graphQ(d, { min: 6, max: 10, extra: 4 }), s = 'A';
      const r = S.bfs(g.adj, s), far = g.ids.filter((x) => r.dist[x] >= 2), t = pick(far.length ? far : g.ids.slice(1));
      const ans = r.dist[t], dfsIdx = S.dfs(g.adj, s).indexOf(t);
      const layers = {}; g.ids.forEach((x) => { (layers[r.dist[x]] = layers[r.dist[x]] || []).push(x); });
      return { q: `What is the fewest number of edges on a path from <b>${s}</b> to <b>${t}</b>?`, fig: g.fig, a: String(ans), w: fill(ans, [ans + 1, ans - 1, dfsIdx, r.order.indexOf(t)], (i) => ans + i + 2), why: `<p>BFS layers from ${s}:</p>${table(['steps', 'nodes'], Object.keys(layers).map((k) => [k, L(layers[k])]))}<p>${t} is in layer <b>${ans}</b>.</p>` };
    }
  });

  T({
    id: 'islands', unit: 'u6', name: 'Count islands (flood fill)',
    lesson: { idea: 'Each island is a group of 1-cells joined up, down, left or right. Scan the grid; at every unvisited 1, count an island and flood-fill it with DFS so it is not counted again.', how: ['Scan row by row.', 'At an unvisited 1: islands + 1, then DFS/BFS over its 1-neighbours, marking them visited.', 'Cost: O(rows × columns).'], trap: 'Diagonal cells do NOT join, unless the question says so.' },
    gen(d) {
      const R = lerp(d, 4, 7), C = lerp(d, 5, 8);
      let g, r, r8;
      for (let i = 0; i < 40; i++) { g = range(1, R).map(() => range(1, C).map(() => (chance(0.45) ? 1 : 0))); r = S.islands(g); r8 = S.islands(g, true); if (r.count >= 2 && (d < 40 || r8.count !== r.count)) break; }
      const ones = g.flat().filter((x) => x === 1).length;
      return { q: 'In this grid, 1 is land and 0 is water. Land cells join only up, down, left and right. How many islands are there?', fig: grid(g, (y, x, v) => (v ? 'land' : '')), a: String(r.count), w: fill(r.count, [r8.count, r.count + 1, r.count - 1, ones], (i) => r.count + i + 2), why: `<p>Each island in its own number:</p>${grid(r.label.map((row) => row.map((v) => v || '·')), (y, x, v) => (v !== '·' ? 'land' : ''))}<p><b>${r.count}</b> islands. Counting diagonals as joined would give ${r8.count}.</p>` };
    }
  });

  const wGraph = (d) => {
    for (let tries = 0; tries < 60; tries++) {
      const n = lerp(d, 5, 7), ids = ['S'].concat(LETTERS.slice(0, n - 1));
      const edges = randGraph(ids, lerp(d, 2, 5), 9), wadj = {};
      ids.forEach((i) => { wadj[i] = []; });
      edges.forEach((e) => { wadj[e.a].push([e.b, e.w]); wadj[e.b].push([e.a, e.w]); });
      Object.keys(wadj).forEach((k) => wadj[k].sort((x, y) => (x[0] < y[0] ? -1 : 1)));
      const r = S.dijkstra(ids, wadj, 'S');
      const direct = ids.filter((x) => x !== 'S' && wadj.S.some((p) => p[0] === x));
      const improves = ids.some((x) => { const dd = wadj.S.find((p) => p[0] === x); return dd && dd[1] > r.dist[x]; });
      if (!r.ties && (d < 40 || improves)) return { ids, edges, wadj, r, fig: graphSvg(ring(ids), edges) };
    }
    return null;
  };
  T({
    id: 'dijkstratable', unit: 'u6', name: 'Dijkstra: the table',
    lesson: { idea: 'Dijkstra keeps a best-known time for every node. Each round it FINISHES the unfinished node with the smallest time, then tries to improve its neighbours.', how: ['Start: S = 0, everything else ∞.', 'Finish the smallest unfinished node u.', 'For each neighbour v: if time(u) + w < time(v), write the smaller time (relax).', 'Only works with non-negative weights. O((V + E) log V) with a min-heap.'], trap: 'A node first reached through a long edge can get a smaller time later: keep relaxing until it is finished.' },
    gen(d) {
      let g; do { g = wGraph(d); } while (!g);
      const k = int(2, Math.min(3, g.ids.length - 2)), row = g.r.table[k].dist;
      const show = g.ids.filter((x) => x !== 'S'), f = (dist) => show.map((x) => `${x} = ${dist[x] === Infinity ? '∞' : dist[x]}`).join(', ');
      const a = f(row);
      const w = fill(a, [f(S.dijkstraNoRelax(g.ids, g.wadj, 'S', k)), f(g.r.table[k - 1].dist), f(g.r.table[k + 1].dist), f(g.r.dist)], (i) => f(Object.fromEntries(show.map((x, j) => [x, row[x] === Infinity ? Infinity : row[x] + ((i + j) % 3 === 0 ? 1 : 0)]))));
      return { q: `Dijkstra runs from <b>S</b>. What are the best-known times right after the first <b>${k}</b> nodes have been finished (S counts as the first)?`, fig: g.fig, a, w, why: table(['finished', ...show], g.r.table.slice(0, k + 1).map((t) => [t.finished, ...show.map((x) => (t.dist[x] === Infinity ? '∞' : t.dist[x]))])) };
    }
  });

  T({
    id: 'dijkstraorder', unit: 'u6', name: 'Dijkstra: finishing order',
    lesson: { idea: 'Nodes are finished in order of their final shortest time from the start.', how: ['Run the table: each round finish the smallest unfinished time.', 'The finishing order is the order of shortest distances.', 'A node with a big direct edge can still be finished early through a cheaper detour.'], trap: 'The order is NOT the order nodes are first reached (that is BFS thinking).' },
    gen(d) {
      let g; do { g = wGraph(d); } while (!g);
      const a = J(g.r.order);
      const byDirect = ['S'].concat(g.ids.filter((x) => x !== 'S').sort((x, y) => { const dx = g.wadj.S.find((p) => p[0] === x), dy = g.wadj.S.find((p) => p[0] === y); return (dx ? dx[1] : 99) - (dy ? dy[1] : 99) || (x < y ? -1 : 1); }));
      const w = fill(a, [J(S.bfs(S.adjOf(g.ids, g.edges), 'S').order), J(byDirect), J(g.ids)], () => J(['S'].concat(randSwap(g.r.order.slice(1)))));
      return { q: `Dijkstra runs from <b>S</b>. In what order are the nodes finished?`, fig: g.fig, a, w, why: `${table(['finished', ...g.ids.filter((x) => x !== 'S')], g.r.table.map((t) => [t.finished, ...g.ids.filter((x) => x !== 'S').map((x) => (t.dist[x] === Infinity ? '∞' : t.dist[x]))]))}<p>Order: <b>${a}</b></p>` };
    }
  });

  /* ═════════ W12 · sorting, meetings, MST ═════════ */
  T({
    id: 'pairs', unit: 'u7', name: 'Counting pairs',
    lesson: { idea: 'Comparing every item with every other item once makes n(n − 1) / 2 pairs. That is why the simple way (check every pair) is O(n²). The W12 idea: sort first, then only n − 1 neighbour checks are needed.', how: ['First item: n − 1 partners. Second: n − 2 new ones. … Sum: n(n − 1) / 2.', '3 meetings: 3 pairs. 1000 meetings: 499,500 pairs.', 'Ordered pairs (A then B is not B then A): n(n − 1).'], trap: 'Do not count a pair twice, and do not pair an item with itself.' },
    gen(d) {
      const n = lerp(d, 5, 40) + int(0, 5), what = pick(['people shake hands, each pair once', 'meetings are checked against each other, each pair once', 'numbers are compared, each pair once', 'teams play each other once']);
      const ans = (n * (n - 1)) / 2;
      return { q: `${n} ${what}. How many pairs is that?`, a: String(ans), w: fill(ans, [n * (n - 1), n * n, (n * (n + 1)) / 2, n - 1], (i) => ans + n + i), why: `${n} × ${n - 1} / 2 = <b>${ans}</b>.` };
    }
  });

  T({
    id: 'insertion', unit: 'u7', name: 'Insertion sort passes',
    lesson: { idea: 'Insertion sort keeps a sorted part on the left. Each pass takes the next item and shifts every larger item one place right, then drops the item into the gap. Class example: 5 2 8 1 → 2 5 8 1 → 2 5 8 1 → 1 2 5 8.', how: ['Pass 1 inserts the 2nd item, pass 2 the 3rd, and so on.', 'Only the left part changes; the right part waits untouched.', 'Best case (already sorted): O(n). Usual and worst: O(n²). Stable, in place.', 'Selection sort is a cousin: find the smallest, swap it to the front. O(n²) always, not stable.'], trap: 'Selection sort (swap the smallest into place) gives different middle steps.' },
    gen(d) {
      const n = lerp(d, 5, 8), a0 = distinct(n, 1, 50), k = int(1, Math.min(n - 2, lerp(d, 2, 5)));
      const a = J(S.insertionAfter(a0, k));
      const w = fill(a, [J(S.selectionAfter(a0, k)), J(S.insertionAfter(a0, k - 1 || 2)), J(S.insertionAfter(a0, k + 1))], () => J(randSwap(S.insertionAfter(a0, k))));
      return { q: `Insertion sort (ascending) runs on this array. What does it look like after <b>${k}</b> pass${k > 1 ? 'es' : ''}?`, fig: arr(a0), a, w, why: table(['pass', 'array'], range(1, k).map((i) => [i, J(S.insertionAfter(a0, i))])) };
    }
  });

  T({
    id: 'insertmoves', unit: 'u7', name: 'Insertion sort: how many items move',
    lesson: { idea: 'When insertion sort inserts x, every item in the sorted part that is LARGER than x shifts one place right. So the moves for one insert = how many sorted items are larger than x.', how: ['Sorted part 2 5 8, next item 1: 2, 5 and 8 are larger → 3 moves.', 'Whole sort: total moves = number of pairs that are out of order.', 'Already sorted: 0 moves (best case O(n)). Reversed: every pair is out of order → n(n − 1)/2 moves (4 items → 6).'], trap: 'Count the items LARGER than x, not the smaller ones, and an equal item does not move (that keeps it stable).' },
    gen(d) {
      const mode = d < 35 ? 0 : d < 60 ? pick([0, 1, 1]) : pick([0, 1, 1, 2]);
      if (mode === 0) {
        const k = lerp(d, 3, 7), all = distinct(k + 1, 1, 40), part = all.slice(0, k).sort((x, y) => x - y), x = all[k], ans = S.insertShifts(part, x);
        return { q: `Insertion sort: the sorted part is <b>${J(part)}</b> and the next item is <b>${x}</b>. How many items move one place right to make room?`, a: String(ans), w: fill(ans, [k - ans, k, ans + 1, Math.max(0, ans - 1)], (i) => ans + i + 2), why: `<p>Items larger than ${x}: ${part.filter((y) => y > x).join(', ') || 'none'} → <b>${ans}</b>. ${x} then drops into the gap.</p>` };
      }
      if (mode === 1) {
        const n = lerp(d, 4, 7), a0 = distinct(n, 1, 30), ans = S.insertionMoves(a0);
        const rows = range(1, n - 1).map((i) => { const left = S.insertionAfter(a0, i - 1).slice(0, i); return [a0[i], J(left), S.insertShifts(left, a0[i])]; });
        return { q: `Insertion sort (ascending) sorts this whole array. How many single moves (an item shifting one place right) happen in total?`, fig: arr(a0), a: String(ans), w: fill(ans, [(n * (n - 1)) / 2, n - 1, ans + 1, Math.max(0, ans - 1)], (i) => ans + i + 2), why: table(['insert', 'sorted part before', 'moves'], rows) + `<p>Total: <b>${ans}</b> (one for every pair that is out of order).</p>` };
      }
      const n = lerp(d, 4, 9), a0 = range(1, n).reverse(), ans = (n * (n - 1)) / 2;
      return { q: `Insertion sort runs on ${n} items in reverse order (${J(a0)}). How many single moves happen in total?`, a: String(ans), w: fill(ans, [n - 1, n * n, n * (n - 1), n], (i) => ans + i + 1), why: `<p>Every item shifts past all the items before it: 0 + 1 + … + ${n - 1} = ${n} × ${n - 1} / 2 = <b>${ans}</b>. This is the worst case, O(n²).</p>` };
    }
  });

  T({
    id: 'merge', unit: 'u7', name: 'Merging two sorted lists',
    lesson: { idea: 'Merge looks at the front of both sorted lists and takes the smaller one, again and again. Class example: A = 1 3 6, B = 2 4 → 1 2 3 4 6.', how: ['Compare the two fronts; take the smaller; move that list forward.', 'When one list runs out, copy the rest of the other.', 'Merging n items costs O(n).', 'Merge sort: split in half, sort each half, merge. log₂ n levels (8 items → 3 levels), O(n) work per level → O(n log n). Stable, but needs a second array.'], trap: 'Merge does not alternate between the lists; it always takes the smaller front.' },
    gen(d) {
      const na = lerp(d, 3, 5), nb = lerp(d, 3, 6), all = distinct(na + nb, 1, 60);
      const A = all.slice(0, na).sort((x, y) => x - y), B = all.slice(na).sort((x, y) => x - y), k = int(3, na + nb - 2);
      const out = S.mergeSteps(A, B, k), a = J(out);
      const alt = []; for (let i = 0; alt.length < k; i++) { if (i < A.length) alt.push(A[i]); if (i < B.length && alt.length < k) alt.push(B[i]); }
      const w = fill(a, [J(A.concat(B).slice(0, k)), J(alt), J(S.mergeSteps(A, B, k + 1)), J(S.mergeSteps(A, B, k - 1))], () => J(randSwap(out)));
      return { q: `Merge the sorted lists A = [${L(A)}] and B = [${L(B)}]. What are the first <b>${k}</b> items written out?`, a, w, why: `<p>Each step takes the smaller front: ${out.map((x) => `${x} (${A.includes(x) ? 'A' : 'B'})`).join(', ')}.</p>` };
    }
  });

  T({
    id: 'mergeback', unit: 'u7', name: 'Merge from the back (in place)',
    lesson: { idea: 'LeetCode 88: A has free places at its back, B must go into A. Fill A from the BACK, always writing the LARGER of the two last items. Class example: A = 1 3 6 _ _, B = 2 4 → writes 6, 4, 3, 2; 1 is already in place.', how: ['Pointers on the last real item of A, the last item of B, and the last free place.', 'Write the larger of the two items into the free place; move that pointer and the write pointer left.', 'Stop when B is used up: what is left of A is already in place.', 'O(m + n) time, no second array.'], trap: 'From the back you take the LARGER item. Filling from the front would overwrite A\'s items before they are read.' },
    gen(d) {
      let A, B, r;
      for (let i = 0; i < 40; i++) {
        const na = lerp(d, 3, 5), nb = lerp(d, 2, 4), all = distinct(na + nb, 1, 30);
        A = all.slice(0, na).sort((x, y) => x - y); B = all.slice(na).sort((x, y) => x - y); r = S.mergeBack(A, B);
        if (r.writes.length >= 3) break;
      }
      const a = J(r.writes), allDesc = A.concat(B).sort((x, y) => y - x), bug = S.mergeBack(A, B, true).writes;
      const w = fill(a, [J(allDesc), J(S.mergeSteps(A, B, r.writes.length)), J(bug), J(B.slice().reverse().concat(A.slice().reverse()).slice(0, r.writes.length))], () => J(randSwap(r.writes)));
      const blanks = B.map(() => '_');
      let i = A.length - 1, j = B.length - 1; const rows = [];
      r.writes.forEach((x, k) => { rows.push([A.length + B.length - 1 - k, `${i >= 0 ? A[i] : '–'} vs ${B[j]}`, x]); if (i >= 0 && A[i] === x) i--; else j--; });
      return { q: `A = [${L(A.concat(blanks))}] has ${B.length} free places at the back. B = [${L(B)}]. Merge B into A from the back, always writing the larger item. Which numbers are written, in order, until B is used up?`, a, w, why: table(['write into place', 'compare', 'written'], rows) + `<p>B is used up${r.stay.length ? `; ${L(r.stay)} ${r.stay.length === 1 ? 'is' : 'are'} already in place` : ''}.</p>` };
    }
  });

  T({
    id: 'partition', unit: 'u7', name: 'Quicksort partition',
    lesson: { idea: 'In class, the pivot is the LAST item. Walk left to right: every item smaller than the pivot is swapped with the first larger item before it. Finally the pivot is swapped with the first larger item. Class example: 5 2 8 1 6 → 5 2 1 6 8 (pivot 6 is now in its final place).', how: ['Keep a boundary: items left of it are smaller than the pivot.', 'Smaller item found: swap it to the boundary, move the boundary right.', 'At the end, swap the pivot into the boundary spot. It is now in its final place.', 'Quick sort then sorts the two sides. Usual O(n log n); worst O(n²) on an already sorted array. In place, not stable.'], trap: 'Do not forget the final pivot swap.' },
    gen(d) {
      const n = lerp(d, 5, 8);
      let a0, r;
      for (let i = 0; i < 30; i++) { a0 = distinct(n, 1, 30); r = S.partition(a0); if (r.at > 0 && r.at < n - 1) break; }
      const a = J(r.b), p = a0[n - 1];
      const stable = a0.slice(0, -1).filter((x) => x < p).concat([p], a0.slice(0, -1).filter((x) => x > p));
      const w = fill(a, [J(S.partition(a0, true).b), J(stable), J(a0.slice().sort((x, y) => x - y))], () => J(randSwap(r.b)));
      return { q: `Partition this array as in class (pivot = the last item, ${p}). What does the array look like after the partition?`, fig: arr(a0), a, w, why: `<p>${r.rows.join('<br>')}</p>` };
    }
  });

  const SORTFACTS = [
    [0, 'Which sort is stable?', 'Merge sort', ['Quicksort', 'Heap sort', 'Selection sort']],
    [0, 'Which sort has O(n log n) worst case AND sorts in place?', 'Heap sort', ['Merge sort', 'Quicksort', 'Insertion sort']],
    [0, 'Which sort is fastest on an array that is already sorted?', 'Insertion sort: O(n)', ['Selection sort: O(n)', 'Heap sort: O(n)', 'Quicksort with the last item as pivot: O(n)']],
    [1, 'What is quicksort\'s worst case, and when does it happen with the last item as pivot?', 'O(n²), for example on already sorted input', ['O(n log n), on random input', 'O(n²), on random input', 'O(n log n), on sorted input']],
    [1, 'What extra memory does merge sort on an array need?', 'O(n)', ['O(1)', 'O(log n)', 'O(n²)']],
    [1, 'Which sort is NOT stable?', 'Selection sort (the swap can jump over an equal key)', ['Insertion sort', 'Merge sort', 'Bubble sort']],
    [2, 'Why is any comparison sort at least O(n log n) in the worst case?', 'There are n! orders, and each comparison only halves the possibilities', ['Because every item must be compared with every other one', 'Because merging costs O(n) on each of log n levels', 'Because a heap has log n levels']],
    [2, 'Merge sort splits until pieces have 1 item. How many levels of merging does it do for n = 16?', '4', ['16', '8', '15']],
    [2, 'What does one partition step of quicksort guarantee?', 'The pivot ends in its final sorted place', ['Both halves are sorted', 'The two halves have the same size', 'The smallest item is first']],
    [3, 'You sort students by name, then sort them again by grade. With which sort do students with the same grade stay in name order?', 'A stable sort, such as merge sort', ['Any sort, because names are already sorted', 'Heap sort, because it is O(n log n)', 'Quicksort, because it is in place']],
    [3, 'Which is the average case of quicksort?', 'O(n log n)', ['O(n)', 'O(n²)', 'O(log n)']],
    [3, 'Insertion sort on an array sorted in REVERSE order does how much work?', 'O(n²): every item slides all the way left', ['O(n): one pass is enough', 'O(n log n)', 'O(1): just flip it']],
    [0, 'Which sorting method has no bad case AND needs no second array?', 'Heap sort', ['Merge sort: no bad case, but it needs a second array', 'Quick sort: no second array, but sorted input is a bad case', 'Insertion sort: its usual cost is already O(n²)']],
    [0, 'What is the usual cost of insertion sort?', 'O(n²)', ['O(n)', 'O(n log n)', 'O(log n)']],
    [1, 'Merge sort on 8 items: how many levels of splitting?', '3 (log₂ 8)', ['8', '4', '7']],
    [1, 'What does merge sort need that quick sort and heap sort do not?', 'A second array (it is not in place)', ['A sorted input', 'A pivot', 'A max-heap']],
    [1, 'Selection sort on an array that is already sorted costs…', 'O(n²): it still scans for the smallest every time', ['O(n): it notices nothing moves', 'O(n log n)', 'O(1)']],
    [2, 'Heap sort is O(n log n) always and in place. What does it give up?', 'Stability', ['Speed on random input', 'Its worst case', 'Nothing: it beats merge sort everywhere']],
    [2, 'Why is sorting first worth it for "do any meetings overlap"?', 'Sorting costs O(n log n), then n − 1 neighbour checks, instead of n(n − 1)/2 pairs', ['Sorting makes every pair overlap-free', 'Sorting is O(n), so it is free', 'Without sorting it cannot be solved at all']],
    [3, 'Kruskal on E edges: what does it cost?', 'O(E log E): sorting the edges dominates', ['O(V + E)', 'O(E²)', 'O(V log V) whatever E is']]
  ];
  T({
    id: 'sortfacts', unit: 'u7', name: 'Sorting facts',
    lesson: { idea: 'The class table: usual cost, worst cost, stable?, in place?', how: ['Insertion: O(n²) usual, O(n²) worst (O(n) if already sorted), stable, in place.', 'Selection: O(n²) always, not stable, in place.', 'Merge: O(n log n) always, stable, NOT in place (needs a second array).', 'Quick: O(n log n) usual, O(n²) worst (sorted input, last item as pivot), not stable, in place.', 'Heap: O(n log n) always, not stable, in place. No bad case and no second array.'], trap: 'Stable = equal keys keep their earlier order.' },
    gen(d) {
      const t = tier(d, 4), pool = SORTFACTS.filter((x) => x[0] <= t && x[0] >= t - 1), [, q, a, w] = pick(pool);
      return { q, a, w, why: `<b>${esc(a)}</b>.` };
    }
  });

  T({
    id: 'stable', unit: 'u7', name: 'Stable sorting',
    lesson: { idea: 'A stable sort keeps items with equal keys in the order they had before. Class example: Amy 80, Ben 90, Cal 80 sorted by score → Amy 80, Cal 80, Ben 90 (Amy stays before Cal).', how: ['Find the ties (equal keys).', 'In a stable result, tied items appear in their original order.', 'Stable: insertion, merge. Not stable: selection, quick, heap.'], trap: 'Anything else that is sorted by key is still a valid sort, just not a stable one.' },
    gen(d) {
      const n = lerp(d, 5, 8), names = sample(['Ana', 'Ben', 'Chen', 'Dara', 'Eli', 'Fay', 'Gus', 'Hana', 'Ivo', 'Jin'], n);
      const keys = names.map(() => int(1, d < 50 ? 3 : 4)), recs = names.map((nm, i) => ({ nm, k: keys[i] }));
      const show = (rs) => rs.map((r) => `${r.nm}(${r.k})`).join(' ');
      const st = recs.slice().sort((x, y) => x.k - y.k), a = show(st);
      const ties = [...new Set(keys)].filter((k) => keys.filter((x) => x === k).length > 1);
      const unst = () => { const out = []; [...new Set(st.map((r) => r.k))].forEach((k) => { const g = st.filter((r) => r.k === k); out.push(...(ties.includes(k) && chance(0.7) ? shuffle(g) : g)); }); return show(out); };
      const w = fill(a, [show(recs.slice().sort((x, y) => x.k - y.k || (x.nm < y.nm ? 1 : -1))), show(recs.slice().sort((x, y) => y.k - x.k)), show(recs.slice().sort((x, y) => (x.nm < y.nm ? -1 : 1)))], unst);
      return { q: `Sort these records by the number, from small to large, with a <b>stable</b> sort. What is the result?`, fig: `<p class="ek-line">${esc(show(recs))}</p>`, a, w, why: `Equal numbers keep their original left-to-right order: <b>${esc(a)}</b>.` };
    }
  });

  const fmtM = (m) => `(${m[0]}, ${m[1]})`;
  T({
    id: 'meetings', unit: 'u7', name: 'Can one person attend every meeting?',
    lesson: { idea: 'Meetings are (start, end) pairs like (1, 4) (6, 8) (3, 5). Sort them by start time, then check each one only against the one just before it.', how: ['Sort by start: (1, 4) (3, 5) (6, 8).', 'If a meeting starts BEFORE the previous one ends (start < end), they overlap: 3 < 4, so no.', 'Back-to-back is fine: (1, 4) and (4, 6) do not overlap.', 'n − 1 neighbour checks after an O(n log n) sort, instead of all n(n − 1)/2 pairs.', 'Test cases: no meetings → yes; one meeting → yes; back-to-back → yes; two equal meetings → no.'], trap: 'Comparing neighbours only works AFTER sorting. And use <, not ≤: touching times are not an overlap.' },
    gen(d) {
      const n = lerp(d, 3, 6), ms = [];
      let t = int(8, 10);
      for (let i = 0; i < n; i++) { const len = int(1, 3); ms.push([t, t + len]); t += len + (chance(0.4) ? 0 : int(0, 1)); }
      if (chance(0.65)) { const i = int(1, n - 1); ms[i] = [Math.max(ms[i - 1][0] + 1, ms[i][0] - 1), ms[i][1]]; }
      const shown = shuffle(ms), r = S.overlapCheck(shown);
      const a = r.ok ? 'Yes: no two meetings overlap.' : `No: ${fmtM(r.b)} and ${fmtM(r.a)} overlap.`;
      const s = r.sorted, clash = (x, y) => x[0] < y[1] && y[0] < x[1];
      const pairs = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (!clash(s[i], s[j])) pairs.push(`No: ${fmtM(s[i])} and ${fmtM(s[j])} overlap.`);
      const w = fill(a, ['Yes: no two meetings overlap.', ...shuffle(pairs)], (i) => `No: ${fmtM(s[0])} and ${fmtM(s[0])} overlap.`.replace(fmtM(s[0]), fmtM([s[0][0] + i + 1, s[0][1] + i + 1])));
      return { q: `Meetings (start, end), back-to-back allowed: <b>${shown.map(fmtM).join(' ')}</b>. Can one person attend all of them?`, a, w, why: `<p>Sorted by start: ${s.map(fmtM).join(' ')}.</p><p>${r.ok ? 'Every meeting starts at or after the previous one ends.' : `${fmtM(r.a)} starts at ${r.a[0]}, before ${fmtM(r.b)} ends at ${r.b[1]}.`}</p>` };
    }
  });

  T({
    id: 'sortfirst', unit: 'u7', name: 'Sort first, then one pass',
    lesson: { idea: 'Signal words "overlap", "closest", "duplicates", "if only it were in order" → sort first, then one pass over neighbours. After sorting, the closest pair is always a pair of neighbours.', how: ['Sort: O(n log n).', 'Walk once, comparing each item with the one before it: n − 1 checks.', 'Total O(n log n) instead of n(n − 1)/2 pair checks.'], trap: 'Comparing neighbours WITHOUT sorting first is wrong: the closest two may be far apart in the original list.' },
    gen(d) {
      if (d < 45 && chance(0.35)) {
        const n = pick([10, 20, 50, 100, 1000]), ans = n - 1;
        return { q: `After sorting ${n} prices, how many neighbour comparisons find the closest pair?`, a: String(ans), w: fill(ans, [(n * (n - 1)) / 2, n, n * n], (i) => ans + i + 2), why: `<p>Each item is compared with the one just before it: <b>${ans}</b> checks. Without sorting it would be ${(n * (n - 1)) / 2} pairs.</p>` };
      }
      let xs, r, bug;
      for (let i = 0; i < 40; i++) { xs = distinct(lerp(d, 5, 8), 10, 99); r = S.closestPair(xs); bug = S.closestPair(xs, true); if (bug.gap !== r.gap || d < 30) break; }
      const s = r.sorted, ans = r.gap, gaps = range(1, s.length - 1).map((i) => s[i] - s[i - 1]);
      return { q: `Prices: <b>${L(xs)}</b>. What is the smallest difference between any two prices?`, a: String(ans), w: fill(ans, [bug.gap, s[1] - s[0], s[s.length - 1] - s[0], Math.max(...gaps)], (i) => ans + i + 1), why: `<p>Sorted: ${L(s)}. Neighbour gaps: ${L(gaps)}. Smallest: <b>${ans}</b> (${r.pair[0]} and ${r.pair[1]}).</p>${bug.gap !== ans ? `<p>Neighbours in the unsorted list give ${bug.gap}: wrong, sort first.</p>` : ''}` };
    }
  });

  T({
    id: 'rooms', unit: 'u7', name: 'Meeting rooms needed',
    lesson: { idea: 'Rooms needed = the most meetings running at the same moment. Walk through the times: +1 at a start, −1 at an end. Class example: (1, 4) (3, 5) (6, 8) → 2 rooms.', how: ['List every start (+1) and end (−1) in time order.', 'At the same time, do the end FIRST: it frees the room for the start.', 'The highest running total is the answer.'], trap: 'A meeting ending at 11 and one starting at 11 can share a room.' },
    gen(d) {
      const n = lerp(d, 3, 7);
      let ms, r;
      for (let i = 0; i < 30; i++) { ms = range(1, n).map(() => { const s = int(8, 14); return [s, s + int(1, 3)]; }); r = S.rooms(ms); if (S.rooms(ms, true) !== r || d < 40) break; }
      const ev = []; ms.forEach(([s, e]) => { ev.push([s, '+1']); ev.push([e, '−1']); });
      ev.sort((x, y) => x[0] - y[0] || (x[1] === '−1' ? -1 : 1));
      let cur = 0; const rows = ev.map(([t, k]) => { cur += k === '+1' ? 1 : -1; return [t, k, cur]; });
      return { q: `How many rooms are needed for these meetings (start, end)? A meeting ending at 11 frees its room for one starting at 11. <b>${ms.map(fmtM).join(' ')}</b>`, a: String(r), w: fill(r, [S.rooms(ms, true), r + 1, n, r - 1].filter((x) => x > 0), (i) => r + i + 2), why: table(['time', 'event', 'rooms in use'], rows) + `<p>Highest: <b>${r}</b>.</p>` };
    }
  });

  T({
    id: 'kruskal', unit: 'u7', name: 'Kruskal\'s minimum spanning tree',
    lesson: { idea: 'Kruskal builds the cheapest network that connects every node (a minimum spanning tree): sort the edges, then take the cheapest edge that joins two DIFFERENT groups. Class example: A–B 1, B–C 2, A–C 3 (skip), C–D 4, B–D 5 (skip) → total 7.', how: ['Sort the edges by weight.', 'Take an edge if its two ends are in different groups; skip it if they are already in the same group (it would close a cycle).', 'n cities need exactly n − 1 cables. Stop after V − 1 edges.', 'Cost O(E log E) for the sort; groups are tracked with union-find.'], trap: 'Do not just add the V − 1 cheapest edges: some of them may close a cycle.' },
    gen(d) {
      let ids, edges, r, naive;
      for (let i = 0; i < 40; i++) {
        ids = LETTERS.slice(0, lerp(d, 4, 7)); edges = randGraph(ids, lerp(d, 2, 5), 9);
        const ws = distinct(edges.length, 1, Math.max(12, edges.length + 3)); edges.forEach((e, j) => { e.w = ws[j]; });
        r = S.kruskal(ids, edges); naive = edges.map((e) => e.w).sort((x, y) => x - y).slice(0, ids.length - 1).reduce((s, x) => s + x, 0);
        if (d < 40 || naive !== r.total) break;
      }
      const all = edges.reduce((s, e) => s + e.w, 0), ans = r.total;
      return { q: 'What is the total weight of the minimum spanning tree (Kruskal)?', fig: graphSvg(ring(ids), edges), a: String(ans), w: fill(ans, [naive, all, ans + 1], (i) => ans + i + 2), why: table(['edge', 'weight', 'decision'], r.rows) + `<p>Total: <b>${ans}</b>.</p>` };
    }
  });

  /* ═════════ W13 · heaps at work, order of work ═════════ */
  T({
    id: 'kthlargest', unit: 'u8', name: 'k-th largest with a min-heap',
    lesson: { idea: 'k-th largest = the number in position k if you wrote them from large to small (5 2 9 1 7 → 9 7 5 2 1, the 2nd largest is 7). Sorting everything works but costs O(n log n) and orders numbers nobody reads. Instead keep a MIN-heap of size k: it holds the best k so far, and its top, the weakest of them, is the gate.', how: ['Push each new number.', 'If the heap now holds k + 1 numbers, pop the top (the smallest).', 'A new number stays only if it beats the gate. At the end the top is the k-th largest.', 'Cost O(n log k): 1M numbers, k = 10 → about 3M steps instead of 20M for sorting.', 'Equal numbers each take a position: in 5, 5, 3 the 2nd largest is 5.'], trap: 'A MAX-heap of size k pops the largest each time and ends with the k SMALLEST (5 2 9 1 7, k = 2 → 2 and 1). For the k largest the gate is a min-heap; for the k smallest, a max-heap.' },
    gen(d) {
      const n = lerp(d, 6, 10), xs = distinct(n, 1, 60), k = int(2, Math.min(4, n - 2)), r = S.kthLargest(xs, k);
      const desc = xs.slice().sort((x, y) => y - x), asc = desc.slice().reverse();
      const f = (h, x) => `heap holds ${L(h)}; answer ${x}`;
      const a = f(r.heap, r.ans);
      const w = fill(a, [f(asc.slice(0, k), asc[k - 1]), f(desc.slice(0, k).reverse(), desc[0]), f(desc.slice(0, k + 1).reverse(), desc[k]), f(desc.slice(0, k - 1).reverse(), desc[k - 2])], () => f(sample(xs, k).sort((x, y) => x - y), pick(xs)));
      return { q: `Find the <b>${k}${k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} largest</b> of the stream ${L(xs)} with a min-heap of size ${k}. What does the heap hold at the end (smallest first), and what is the answer?`, a, w, why: `<p>The heap keeps the ${k} largest seen so far, dropping its smallest whenever it grows past ${k}. The ${k} largest are ${L(desc.slice(0, k))}; the smallest of them, <b>${r.ans}</b>, sits at the root.</p>` };
    }
  });

  T({
    id: 'kthgate', unit: 'u8', name: 'The heap gate: what is inside?',
    lesson: { idea: 'A min-heap of size k reads numbers one by one. After each push, if it holds k + 1 numbers, the smallest (the top) leaves. So it always holds the k largest seen so far.', how: ['Class trace (k = 2): read 5 → 5; 2 → 2 5; 9 → 2 5 9, pop 2 → 5 9; 1 → pop 1 → 5 9; 7 → 5 7 9, pop 5 → 7 9.', 'The top (7) is the gate and the answer.', 'The heap never has more than k + 1 numbers.'], trap: 'A max-heap here would pop the LARGEST each time and end with the k smallest (2 and 1).' },
    gen(d) {
      const k = d < 50 ? 2 : int(2, 3), n = lerp(d, 4, 8), dup = d >= 60 && chance(0.5);
      const xs = dup ? range(1, n).map(() => int(1, 9)) : distinct(n, 1, 30), m = int(Math.min(n, k + 1), n);
      const seen = xs.slice(0, m), r = S.kthLargest(seen, k), f = (h) => (h.length ? h.join(' and ') : 'nothing');
      const askTop = chance(0.35);
      if (askTop) {
        const ans = r.ans, desc = seen.slice().sort((x, y) => y - x);
        return { q: `A min-heap of size ${k} reads <b>${L(seen)}</b>, popping its top whenever it holds ${k + 1}. What is the top (the gate) now?`, a: String(ans), w: fill(ans, [desc[0], Math.min(...seen), seen[seen.length - 1], desc[k] == null ? ans + 1 : desc[k]], (i) => ans + i + 1), why: `<p>The heap holds the ${k} largest so far, ${f(r.heap)}; the smallest of them, <b>${ans}</b>, is on top.</p>` };
      }
      const a = f(r.heap), asc = seen.slice().sort((x, y) => x - y);
      const w = fill(a, [f(S.kthMaxHeapBug(seen, k)), f(seen.slice(-k).sort((x, y) => x - y)), f(asc.slice(-k - 1)), f(seen.slice(0, k).sort((x, y) => x - y))], (i) => f(i < 20 ? sample(seen, k).sort((x, y) => x - y) : r.heap.map((x, j) => (j === 0 ? Math.max(0, x - i + 19) - 1 : x))));
      return { q: `A min-heap of size ${k} reads <b>${L(seen)}</b>, one by one. Whenever it holds ${k + 1} numbers, its top leaves. What is in the heap now (smallest first)?`, a, w, why: `<p>It keeps the ${k} largest seen so far: <b>${a}</b>. A max-heap would have thrown those away and kept ${f(S.kthMaxHeapBug(seen, k))}.</p>` };
    }
  });

  T({
    id: 'heapsort', unit: 'u8', name: 'Heap sort steps',
    lesson: { idea: 'Heap sort = take the largest, again and again. Build a max-heap, then repeatedly swap the top with the last heap item, shrink the heap by one and let the new top sink. Class example: 5 2 9 1 7 → build 9 7 5 1 2 → 7 2 5 1 | 9 → 5 2 1 | 7 9 → 2 1 | 5 7 9 → 1 | 2 5 7 9.', how: ['Swap the top with the last heap item; that item is now in its final place.', 'The heap is one shorter; the sorted part grows from the right.', 'The new top sinks below its LARGER child until it is larger than both.', 'n steps × O(log n) = O(n log n) always. In place (no second array), not stable.'], trap: 'Items moved to the back are finished: the sift-down must not touch them.' },
    gen(d) {
      const n = lerp(d, 6, 9), h = randHeap(n), s = d < 50 ? 1 : int(1, 2), r = S.heapSortSteps(h, s);
      const fmt = (x, m) => `${J(x.slice(0, m))} | ${J(x.slice(m))}`;
      const a = fmt(r.h, r.n);
      const noSift = h.slice(); [noSift[0], noSift[n - 1]] = [noSift[n - 1], noSift[0]];
      const w = fill(a, [fmt(noSift, n - 1), fmt(S.heapSortSteps(h, s + 1).h, r.n - 1), fmt(h.slice(1).concat([h[0]]), n - 1), s > 1 ? fmt(S.heapSortSteps(h, s - 1).h, r.n + 1) : fmt(r.h.slice().reverse(), r.n)], () => fmt(randSwap(r.h.slice(0, r.n)).concat(r.h.slice(r.n)), r.n));
      return { q: `Heap sort runs on this max-heap. What is the array after <b>${s}</b> step${s > 1 ? 's' : ''} (swap the root to the back, shrink, sift down)? The bar separates the heap from the sorted part.`, fig: arr(h), a, w, why: range(1, s).map((i) => { const x = S.heapSortSteps(h, i); return `<p>Step ${i}: ${fmt(x.h, x.n)}</p>`; }).join('') };
    }
  });

  T({
    id: 'alerts', unit: 'u8', name: 'Price alerts in a min-heap',
    lesson: { idea: 'Users say "tell me when the price reaches X". Checking every alert at every price is O(n) per price. Idea: if the LOWEST alert is above the price, all the others are too, so keep the alerts in a min-heap and look only at the top.', how: ['Look at the top.', 'Top ≤ price (at or below): send it, pop it, look at the NEW top again.', 'Top > price: stop. No other alert can fire.', 'Class trace: alerts 120 150 135, prices 100 → none; 130 → 120; 140 → 135; 160 → 150.', 'Test cases: two alerts at the same level are both sent; an alert exactly equal to the price is sent.'], trap: 'Do not stop after one alert: look at the new top again. The last look (the one that stops) counts as a look too.' },
    gen(d) {
      if (d >= 40 && chance(0.45)) {
        const n = lerp(d, 4, 6), al = sample(range(10, 16).map((x) => x * 10).concat(range(10, 16).map((x) => x * 10 + 5)), n), m = int(3, 4);
        const prices = range(1, m).map(() => pick(range(9, 16).map((x) => x * 10)));
        const out = S.alertStream(al, prices), last = prices[m - 1], sentNow = out[m - 1];
        const f = (s) => (s.length ? `sends ${L(s)}` : 'sends nothing');
        const all = al.filter((x) => x <= last).sort((x, y) => x - y);
        const w = fill(f(sentNow), [f(all), f(sentNow.slice(0, 1)), f(all.slice(0, 1)), f(al.filter((x) => x > last).sort((x, y) => x - y).slice(0, 1))], (i) => f(sample(al, 1 + (i % 2)).sort((x, y) => x - y)));
        return { q: `Alerts are set at <b>${L(al)}</b> (min-heap; an alert is sent when the price is at or above its level, then removed). Prices arrive one by one: <b>${L(prices)}</b>. What happens when the LAST price, ${last}, arrives?`, a: f(sentNow), w, why: table(['price', 'sent'], prices.map((p, i) => [p, out[i].length ? L(out[i]) : '–'])) + '<p>Alerts already sent are gone from the heap. At each price, keep popping while the top is ≤ the price.</p>' };
      }
      const n = lerp(d, 4, 7), al = distinct(n, 100, 160), sortedA = al.slice().sort((x, y) => x - y), k = int(1, n - 1), price = int(sortedA[k - 1], sortedA[k] - 1);
      const r = S.alerts(al, price);
      const f = (s, l) => `Sends ${L(s)}; looks at the top ${l} time${l > 1 ? 's' : ''}`;
      const a = f(r.sent, r.looks);
      const w = fill(a, [f(r.sent, r.looks - 1 || 2), f(r.sent, n + 1), f(sortedA.slice(0, k + 1), r.looks + 1), f(sortedA.slice(0, k + 1), r.looks)], (i) => f(sortedA.slice(0, Math.max(1, k - 1 + (i % 3))), r.looks + i));
      return { q: `Alerts are set at prices ${L(al)}, kept in a min-heap. The price moves to <b>${price}</b>. Which alerts fire (an alert fires when its price ≤ the new price), and how many times is the top looked at?`, a, w, why: `<p>${r.sent.map((x) => `Top ${x} ≤ ${price}: send, pop.`).join('<br>')}<br>Top ${sortedA[k]} > ${price}: stop.</p><p>${r.looks} looks.</p>` };
    }
  });

  T({
    id: 'laststone', unit: 'u8', name: 'Last stone (two heaviest, again and again)',
    lesson: { idea: 'LeetCode 1046: each turn, smash the two heaviest stones; if they differ, a stone with the difference goes back. Signal: "the two heaviest, again and again" → a max-heap.', how: ['Pop the two largest.', 'Different weights: push the difference back. Equal: both are gone.', 'Repeat until at most one stone is left; the answer is its weight, or 0.', 'Class example: 5 2 9 1 7 → (9, 7) → 2 back → (5, 2) → 3 back → (3, 2) → 1 back → (1, 1) → nothing. Answer 0.', 'Why not sort once? A new stone goes back each turn; a heap takes it in O(log n).'], trap: 'Push the difference back into the heap: it can be heavier than stones still waiting.' },
    gen(d) {
      const n = lerp(d, 3, 7), xs = range(1, n).map(() => int(1, d < 40 ? 9 : 15)), r = S.lastStone(xs), ans = r.left;
      const desc = xs.slice().sort((x, y) => y - x);
      let alt = 0; for (let i = 0; i < desc.length; i++) alt += i % 2 ? -desc[i] : desc[i];
      const noBack = (() => { let h = desc.slice(), sum = 0; while (h.length > 1) { sum += h[0] - h[1]; h = h.slice(2); } return h.length ? h[0] : 0; })();
      return { q: `Stones weigh <b>${L(xs)}</b>. Each turn, smash the two heaviest; if they differ, a stone with the difference goes back. What is left at the end (0 if nothing)?`, a: String(ans), w: fill(ans, [Math.abs(alt), noBack, desc[0] - desc[1], Math.max(...xs) - Math.min(...xs)], (i) => ans + i + 1), why: table(['two heaviest', 'goes back', 'heap after'], r.rows) + `<p>Answer: <b>${ans}</b>.</p>` };
    }
  });

  const PQFACTS = [
    [0, 'In the max-heap 9 7 5 1 2, where is the smallest item?', 'Somewhere among the leaves', ['At the top', 'Always in the last position', 'In the middle level']],
    [0, 'A queue gives the one that waited longest. What does a priority queue give?', 'The most important one (the heap\'s top)', ['The one that arrived last', 'The one that waited longest', 'A random one']],
    [0, 'Heap sort starts from the max-heap 9 7 5 1 2. After the first step, which number is in its final place?', '9', ['7', '2', '1']],
    [1, 'In C++, what does std::priority_queue&lt;int&gt; give by default?', 'A max-heap: top() is the largest', ['A min-heap: top() is the smallest', 'A sorted array', 'A FIFO queue']],
    [1, 'How do you make std::priority_queue a min-heap?', 'Pass std::greater&lt;int&gt; as the comparator', ['Call reverse() after each push', 'Use std::less&lt;int&gt;', 'Pop from the back']],
    [1, 'Costs in a heap-based priority queue: push, pop, top?', 'O(log n), O(log n), O(1)', ['O(1), O(1), O(1)', 'O(log n), O(1), O(log n)', 'O(n), O(log n), O(1)']],
    [1, 'Insert 8 into the max-heap 9 7 5 1 2. Where does 8 end up?', 'Position 2, as the right child of 9 (it swaps with 5, then stops below 9)', ['At the top', 'At the bottom, it never moves', 'Left child of 9, swapping 7 down']],
    [2, 'Top 10 of one million numbers with a min-heap of size 10 costs…', 'O(n log k): about 3 million steps', ['O(n log n): about 20 million steps', 'O(k log n)', 'O(n²)']],
    [2, 'A min-heap of size k holds the best k so far. Why a MIN-heap?', 'The one to throw away is the weakest of the k, so the smallest must be on top', ['Min-heaps are faster than max-heaps', 'So that the largest number is on top', 'Because the input is sorted']],
    [2, 'For the k SMALLEST numbers of a stream, which heap is the gate?', 'A max-heap of size k', ['A min-heap of size k', 'A max-heap of every number', 'No heap: sort once']],
    [3, 'A computer always runs the job with the earliest deadline next, and new jobs keep arriving. Which tool?', 'A heap (priority queue)', ['A queue', 'Sort the jobs once', 'In-degrees and a ready queue']],
    [3, 'Three kinds of "next": oldest first, most important first, whatever is ready. Which tools, in that order?', 'Queue; priority queue; in-degree 0 then a queue', ['Stack; queue; heap', 'Priority queue; queue; stack', 'Queue; sorting; DFS']],
    [3, 'A stock app has thousands of stocks, each with its own alerts. Which pair of tools?', 'A hash map from stock name to that stock\'s min-heap of alerts', ['One big sorted array of all alerts', 'A queue per stock', 'One max-heap of every alert']]
  ];
  T({
    id: 'pqfacts', unit: 'u8', name: 'Priority queue facts',
    lesson: { idea: 'A priority queue lets the most important item leave first (an emergency room), where a queue lets the oldest leave first (a line at a shop). A heap implements it.', how: ['Max-heap: the largest is on top. Min-heap: the smallest is.', 'Children of position i are at 2i + 1 and 2i + 2.', 'push and pop O(log n), top O(1).', 'C++ std::priority_queue is a max-heap; with std::greater it is a min-heap.', 'Signal words: "the k best", "the most urgent", "the next smallest" → heap.'], trap: 'A max-heap only promises the largest on top: the smallest is somewhere among the leaves, not always last.' },
    gen(d) {
      const t = tier(d, 4), pool = PQFACTS.filter((x) => x[0] <= t && x[0] >= t - 1), [, q, a, w] = pick(pool);
      return { q, a, w, why: `<b>${a}</b>.` };
    }
  });

  const randDag = (d) => {
    const n = lerp(d, 4, 7), ids = LETTERS.slice(0, n), order = shuffle(ids), edges = [];
    for (let i = 1; i < n; i++) sample(order.slice(0, i), Math.min(i, int(1, 2))).forEach((p) => edges.push([p, order[i]]));
    return { ids, edges };
  };
  const dagFig = (ids, edges) => graphSvg(ring(ids), edges.map(([a, b]) => ({ a, b })), { directed: true });
  T({
    id: 'topo', unit: 'u8', name: 'Topological order',
    lesson: { idea: 'A topological order lists tasks so that every arrow A → B ("A must come before B") points forward. Trying every order is hopeless (5 courses: 120 orders). Instead count the arrows coming in (the in-degree): in-degree 0 = ready.', how: ['Count each task\'s in-degree.', 'Put every in-degree-0 task in a queue.', 'Take one from the queue, write it, remove its arrows; any task whose in-degree drops to 0 joins the queue.', 'Class example: P → DS, DS → DB, DS → AL, M → AL gives P, M, DS, DB, AL (M, P, DS, AL, DB is also correct).', 'Cost O(V + E): every task joins and leaves the queue once, every arrow is removed once.'], trap: 'There can be several correct orders. To check one, test every arrow: the tail must come before the head.' },
    gen(d) {
      const { ids, edges } = randDag(d), good = S.kahn(ids, edges).order, a = J(good, ' → ');
      const bad = new Set();
      for (let i = 0; bad.size < 3 && i < 300; i++) { const o = i < 50 ? randSwap(good) : shuffle(ids); if (!S.validOrder(o, edges)) bad.add(J(o, ' → ')); }
      return { q: 'An arrow X → Y means X must be done before Y. Which order is valid?', fig: dagFig(ids, edges), a, w: [...bad], why: `<p>Every arrow points forward in <b>${a}</b>. Each wrong order puts some task before one of its prerequisites.</p>` };
    }
  });

  T({
    id: 'ready', unit: 'u8', name: 'Which tasks are ready?',
    lesson: { idea: 'A task is ready when its in-degree is 0: every arrow into it comes from a task that is already done.', how: ['Cross out the finished tasks and their arrows.', 'Ready = not finished and no remaining incoming arrows.', 'Class example: after P and M, DS is ready; AL still waits for DS.'], trap: 'A task is ready only when its in-degree reaches 0, not when one arrow is gone: AL with arrows from DS and M waits for BOTH.' },
    gen(d) {
      const { ids, edges } = randDag(d), order = S.kahn(ids, edges).order, k = int(0, Math.min(2, ids.length - 2)), done = order.slice(0, k);
      const left = ids.filter((x) => !done.includes(x));
      const ready = left.filter((x) => edges.filter(([, c]) => c === x).every(([p]) => done.includes(p)));
      const f = (s) => (s.length ? L(s.slice().sort()) : 'none');
      const a = f(ready);
      const partly = left.filter((x) => edges.some(([p, c]) => c === x && done.includes(p)));
      const w = fill(a, [f([...new Set(ready.concat(partly))]), f(left.filter((x) => !edges.some(([, c]) => c === x))), f(left)], () => f(sample(left, int(1, Math.min(3, left.length)))));
      return { q: `An arrow X → Y means X must be done before Y. ${done.length ? `Tasks <b>${L(done)}</b> are done.` : 'Nothing is done yet.'} Which tasks can start right now?`, fig: dagFig(ids, edges), a, w, why: `<p>Ready = not done and every prerequisite done: <b>${a}</b>.</p>` };
    }
  });

  T({
    id: 'cycle', unit: 'u8', name: 'Cycles block the order',
    lesson: { idea: 'If A needs B and B needs A, neither is ever ready. The queue runs empty while tasks are still left: that is how the method reports that no order exists. The arrows form a cycle.', how: ['Run the in-degree method.', 'Tasks on a cycle never reach in-degree 0, and neither does anything that depends on them.', 'Those tasks are never output.'], trap: 'Tasks AFTER a cycle are stuck too, not just the cycle itself.' },
    gen(d) {
      const n = lerp(d, 5, 7), ids = LETTERS.slice(0, n);
      let edges, r, onCycle;
      for (let i = 0; i < 80; i++) {
        const o = shuffle(ids); edges = [];
        for (let j = 1; j < n; j++) edges.push([pick(o.slice(0, j)), o[j]]);
        const cl = int(2, 3), start = int(1, n - cl), cyc = o.slice(start, start + cl);
        for (let j = 0; j < cl - 1; j++) if (!edges.some(([p, c]) => p === cyc[j] && c === cyc[j + 1])) edges.push([cyc[j], cyc[j + 1]]);
        edges.push([cyc[cl - 1], cyc[0]]);
        r = S.kahn(ids, edges); onCycle = cyc;
        if (!r.complete && r.order.length >= 1 && (d < 50 || ids.length - r.order.length > cl)) break;
      }
      const stuck = ids.filter((x) => !r.order.includes(x)), f = (s) => (s.length ? L(s.slice().sort()) : 'none: every task gets done');
      const a = f(stuck);
      const w = fill(a, ['none: every task gets done', f(onCycle), f(ids)], () => f(sample(ids, int(1, n - 1))));
      const after = stuck.filter((x) => !onCycle.includes(x));
      return { q: 'An arrow X → Y means X must be done before Y. A task can be done once all its prerequisites are done. Which tasks can NEVER be done?', fig: dagFig(ids, edges), a, w, why: `<p>The 0-incoming method outputs ${L(r.order)} and then gets stuck.</p><p>${L(onCycle)} wait on each other in a circle${after.length ? `, and ${L(after)} depend${after.length === 1 ? 's' : ''} on them` : ''}: <b>${a}</b>.</p>` };
    }
  });

  /* ═════════ W14 · hash tables ═════════ */
  T({
    id: 'chaining', unit: 'u9', name: 'Hashing with chaining',
    lesson: { idea: 'Chaining keeps a list in every slot. A key goes to slot key mod m and is added at the END of that slot\'s list (as in class).', how: ['Slot = key mod m.', 'Append to the end of that list.', 'Search walks only that one list.'], trap: 'Appending at the end keeps insertion order in each chain.' },
    gen(d) {
      const m = pick([5, 7, 11]), n = lerp(d, 5, 9);
      let keys, t, busy;
      for (let i = 0; i < 40; i++) { keys = distinct(n, 1, 60); t = S.chaining(m, keys); busy = range(0, m - 1).filter((s) => t[s].length >= (d < 40 ? 2 : 3)); if (busy.length) break; }
      const s = busy.length ? pick(busy) : keys[0] % m;
      const f = (c) => (c.length ? J(c, ' → ') : '(empty)');
      const a = f(t[s]);
      const w = fill(a, [f(t[s].slice().reverse()), f(keys.filter((k) => k % (m + 1) === s)), f(t[(s + 1) % m])], () => f(sample(keys, Math.max(1, t[s].length))));
      return { q: `Keys ${L(keys)} are inserted, in order, into a hash table with <b>${m}</b> slots, h(k) = k mod ${m}, chaining (new keys go at the end of the chain). What is the chain in slot <b>${s}</b>?`, a, w, why: table(['slot', 'chain'], t.map((c, i) => [i, f(c)])) };
    }
  });

  T({
    id: 'probing', unit: 'u9', name: 'Linear probing',
    lesson: { idea: 'Linear probing stores every key in the table itself. If the home slot (key mod m) is taken, try the next slot, wrapping around at the end.', how: ['Home slot = key mod m.', 'Taken? Try +1, +2 … (mod m) until a free slot.', 'Clusters grow: keys pile up behind each other.'], trap: 'Wrap around: after slot m − 1 comes slot 0.' },
    gen(d) {
      const m = pick([7, 10, 11]), n = lerp(d, 4, 7);
      let keys, r, last;
      for (let i = 0; i < 80; i++) { keys = distinct(n, 1, 80); r = S.probing(m, keys); last = keys[n - 1]; if (r.rows[n - 1][2].split(' → ').length >= (d < 40 ? 2 : 3)) break; }
      const ans = r.t.indexOf(last), home = last % m;
      return { q: `Keys ${L(keys)} are inserted, in order, into a table with <b>${m}</b> slots (0 to ${m - 1}), h(k) = k mod ${m}, linear probing. In which slot does <b>${last}</b> end up?`, a: String(ans), w: fill(ans, [home, (home + 1) % m, (ans + 1) % m], (i) => (ans + i + 2) % m), why: table(['key', 'home slot', 'slots tried'], r.rows) };
    }
  });

  T({
    id: 'deletion', unit: 'u9', name: 'Deleting with linear probing',
    lesson: { idea: 'With linear probing, a search stops at an EMPTY slot. If you delete a key by simply emptying its slot, later keys that probed past it become unreachable.', how: ['Search: start at the home slot; keep going until you find the key or hit an empty slot.', 'Delete with a "deleted" mark (tombstone): search skips over it, insert may reuse it.'], trap: 'Plain emptying makes the search stop too early and say "not found" for keys that are there.' },
    gen(d) {
      const m = pick([7, 10]);
      for (let i = 0; ; i++) {
        const keys = distinct(lerp(d, 4, 6), 1, 80), r = S.probing(m, keys), del = pick(keys), ask = pick(keys.filter((k) => k !== del));
        const t = r.t.slice(); t[t.indexOf(del)] = null;
        let s = ask % m, steps = 0, found = -1;
        while (t[s] != null && steps < m) { if (t[s] === ask) { found = s; break; } s = (s + 1) % m; steps++; }
        const broken = found < 0;
        if (i < 300 && (chance(0.6) ? !broken : broken)) continue;
        const where = r.t.indexOf(ask);
        const a = broken ? `Not found, even though ${ask} is in slot ${where}` : `Found in slot ${found}`;
        const w = fill(a, [broken ? `Found in slot ${where}` : `Not found, even though ${ask} is in slot ${found}`, `Found in slot ${ask % m}`, `Not found, because ${ask} was deleted`], (k) => `Found in slot ${(ask % m + k + 1) % m}`);
        return { q: `Keys ${L(keys)} were inserted into a table with <b>${m}</b> slots, h(k) = k mod ${m}, linear probing. Then <b>${del}</b> is deleted by simply emptying its slot (no mark). What does a search for <b>${ask}</b> do?`, fig: arr(r.t.map((x) => (x == null ? '·' : x)), { idx: true }), a, w, why: `<p>The search starts at slot ${ask % m} and stops at the first empty slot.</p><p>${broken ? `Slot ${r.t.indexOf(del)} (where ${del} was) is now empty, so the search stops there before reaching ${ask}. A tombstone mark would have avoided this.` : `It reaches ${ask} before any empty slot.`}</p><p><b>${a}</b>.</p>` };
      }
    }
  });

  T({
    id: 'twosum', unit: 'u9', name: 'Two-sum with a hash map',
    lesson: { idea: 'Walk the array once. For each x, ask the hash map: have I already seen target − x? If not, store x with its index.', how: ['need = target − a[i].', 'need in the map: answer (index of need, i).', 'Otherwise store a[i] → i. O(n) time instead of O(n²).'], trap: 'Check BEFORE storing, so an item is not paired with itself.' },
    gen(d) {
      const n = lerp(d, 5, 8);
      let a0, t, r;
      for (let i = 0; i < 80; i++) { a0 = distinct(n, 1, 20); const [x, y] = sample(range(0, n - 1), 2); t = a0[x] + a0[y]; r = S.twoSum(a0, t); if (r && (d < 40 || r[1] < n - 1)) break; }
      const f = (p) => `indexes ${p[0]} and ${p[1]}`;
      const [i, j] = r, a = f(r);
      const w = fill(a, [`indexes ${a0[i]} and ${a0[j]}`, f([i + 1, j]), f([i, j + 1 < n ? j + 1 : j - 1])], (k) => f([(i + k + 1) % n, j]));
      return { q: `Two-sum with a hash map: find the first pair (indexes from 0) whose values add up to <b>${t}</b>, scanning left to right.`, fig: arr(a0, { idx: true }), a, w, why: table(['i', 'a[i]', 'need', 'in the map?'], range(0, j).map((k) => [k, a0[k], t - a0[k], k === j ? `yes, at ${i}` : 'no: store it'])) };
    }
  });

  T({
    id: 'load', unit: 'u9', name: 'Load factor',
    lesson: { idea: 'The load factor α = keys / slots. It says how full the table is, and so how long chains or probe runs get.', how: ['α = n / m.', 'Chaining: the average chain length is α; α may go above 1.', 'Probing: α must stay below 1; tables usually grow (double, then re-insert every key) at about 0.7–0.75.'], trap: 'After resizing, every key must be re-hashed with the new m.' },
    gen(d) {
      const kind = pick(d < 40 ? [0, 0, 1] : [0, 1, 2]), m = pick([8, 10, 16, 20, 40]);
      const r2 = (x) => String(+x.toFixed(2));
      if (kind === 0) { const n = int(2, m * 2), ans = r2(n / m); return { q: `A hash table with chaining has ${m} slots and holds ${n} keys. What is its load factor?`, a: ans, w: fill(ans, [r2(m / n), String(n - m), r2(n / (m + n))], (i) => r2(n / m + 0.1 * (i + 1))), why: `α = ${n} / ${m} = <b>${ans}</b>.` }; }
      if (kind === 1) { const lim = pick([0.5, 0.75]), cap = Math.floor(m * lim); return { q: `A table with ${m} slots grows when the load factor would go ABOVE ${lim}. What is the largest number of keys it can hold before growing?`, a: String(cap), w: fill(cap, [cap + 1, cap - 1, m], (i) => cap + i + 2), why: `${m} × ${lim} = ${m * lim}: <b>${cap}</b> keys keep α ≤ ${lim}.` }; }
      const n = int(m, m * 3), ans = r2(n / m);
      return { q: `A table with chaining has ${m} slots and ${n} keys, spread evenly. On average, how many keys does an unsuccessful search look at?`, a: ans, w: fill(ans, [String(n), String(m), r2(Math.log2(n))], (i) => r2(n / m + i + 1)), why: `It walks one whole chain: on average α = ${n} / ${m} = <b>${ans}</b> keys.` };
    }
  });

  T({
    id: 'window', unit: 'u9', name: 'Longest stretch without repeats',
    lesson: { idea: 'A sliding window with a hash map of "last seen at" finds the longest substring without a repeated letter in one pass.', how: ['Grow the window one letter at a time on the right.', 'If the new letter was seen INSIDE the window, move the left edge just past that earlier spot.', 'Track the longest window. O(n).'], trap: 'Move the left edge past the earlier copy, not all the way to the current letter.' },
    gen(d) {
      const len = lerp(d, 6, 12), al = 'abcdexyz'.slice(0, lerp(d, 4, 6));
      let s, ans, bug;
      for (let i = 0; i < 40; i++) { s = range(1, len).map(() => pick(al)).join(''); ans = S.longestNoRepeat(s); bug = S.longestNoRepeat(s, true); if (d < 40 || bug !== ans) break; }
      let ex = '';
      for (let i = 0; i + ans <= s.length && !ex; i++) { const sub = s.slice(i, i + ans); if (new Set(sub).size === ans) ex = `For example <b>${sub}</b> (from position ${i}): ${ans} letters. No longer stretch avoids a repeat.`; }
      return { q: `How long is the longest stretch of <b>${s}</b> with no repeated letter?`, a: String(ans), w: fill(ans, [bug, new Set(s).size, ans + 1, ans - 1], (i) => ans + i + 2), why: ex };
    }
  });

  /* ═════════ Pick the tool ═════════ */
  const TOOLS = [
    ['BFS', ['the fewest moves for a knight to reach a square', 'the fewest flights between two cities when every flight counts the same', 'the fewest clicks from one web page to another', 'how many steps a robot needs to leave a maze, each step costing the same']],
    ['Dijkstra with a min-heap', ['the cheapest train route when tickets have different prices', 'the fastest drive when roads have different travel times', 'the lowest total delay through a network whose links have known delays (none negative)']],
    ['DFS or BFS flood fill (count components)', ['how many separate islands a map has', 'how many groups of friends are not connected to each other', 'how many separate regions of the same colour an image has']],
    ['Multi-source BFS', ['how many minutes until every orange rots when rotten ones spread to neighbours each minute', 'the distance from every cell to its nearest fire station, starting from all stations at once']],
    ['0-1 BFS with a deque', ['the cheapest path when every move costs either 0 or 1', 'the fewest walls to break in a grid where walking is free and breaking a wall costs 1']],
    ['Minimum spanning tree (Kruskal or Prim)', ['the cheapest set of cables that connects every office', 'the least total pipe needed to link every house to the network']],
    ['Topological sort', ['an order to take courses that respects every prerequisite', 'an order to build software modules that depend on each other', 'whether a set of task dependencies can be finished at all']],
    ['Min-heap of size k', ['the 10 highest scores in a never-ending stream of games', 'the k largest files seen so far while scanning a disk', 'the 10 largest of one million numbers, without sorting them all']],
    ['Priority queue (heap)', ['always serving the most urgent patient next as new patients arrive', 'running the job with the earliest deadline next as jobs keep coming', 'smashing the two heaviest stones again and again', 'sending price alerts as soon as the price reaches their level']],
    ['Hash map or hash set', ['whether a username is already taken, checked millions of times', 'how often each word appears in a book', 'whether two numbers in a list add up to a target, in one pass']],
    ['Stack', ['checking that every bracket in code is closed in the right order', 'an undo button that reverts the latest change first', 'evaluating a postfix expression']],
    ['Queue', ['serving customers in the order they arrived', 'a printer handling documents first come, first served']],
    ['Binary search', ['finding a word quickly in a sorted dictionary', 'the first day a sorted log shows an error']],
    ['Sort, then scan neighbours', ['whether any two meetings overlap', 'merging overlapping time ranges into one list', 'the closest pair of prices in a list']]
  ];
  const NEAR = { BFS: ['DFS', 'Dijkstra with a min-heap'], 'Dijkstra with a min-heap': ['BFS', 'Minimum spanning tree (Kruskal or Prim)'], 'Minimum spanning tree (Kruskal or Prim)': ['Dijkstra with a min-heap'], 'Min-heap of size k': ['Max-heap of every item'], 'Multi-source BFS': ['DFS from each source'], '0-1 BFS with a deque': ['BFS'], 'Topological sort': ['DFS'], 'Priority queue (heap)': ['Queue', 'Sort, then scan neighbours'], 'Sort, then scan neighbours': ['Hash map or hash set'] };
  T({
    id: 'tool', unit: 'u10', name: 'Pick the right tool',
    lesson: { idea: 'Exam questions hide the method in signal words. Restate the problem, model it (graph? grid? stream?), then match the words to a tool.', how: ['"fewest steps", equal costs → BFS. Different non-negative costs → Dijkstra.', '"how many groups / islands" → flood fill. Many start points at once → multi-source BFS.', '"connect everything cheapest" → MST. "prerequisites / order" → topological sort.', '"top k", "most urgent next" → heap. "seen before? / count" → hash map.', '"overlap", "closest", "duplicates" → sort first, then one pass. "must come before" → in-degrees and a ready queue.'], trap: 'Fewest steps is BFS only when every step costs the same.' },
    gen(d) {
      const [tool, cases] = pick(TOOLS), task = pick(cases), others = TOOLS.map((x) => x[0]).filter((x) => x !== tool);
      const w = fill(tool, d >= 40 ? NEAR[tool] || [] : [], () => pick(others));
      return { q: `Which tool fits best: <b>${esc(task)}</b>?`, a: tool, w, why: `<b>${esc(tool)}</b>.` };
    }
  });

  window.EXAM_PACKS.push({
    id: 'ds', name: 'DATA STRUCTURES', short: 'DATA STRUCT.', course: 'FINAL EXAM',
    match: ['DATA STRUCTURES', 'DATA STRUCTURE', 'DS', 'CSIEB0100'], // STCK subject names this minilab answers for
    blurb: 'Weeks 3–14: Big-O and arrays through stacks, lists, trees, heaps, graphs, sorting, topological order and hashing.',
    units, topics
  });
})();
