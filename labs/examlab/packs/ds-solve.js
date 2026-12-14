/* EXAMLAB // DATA STRUCTURES: the solvers. Pure functions that run each method exactly "as in class"
 * (the rules the course's practice paper spells out), so every answer and every trace is computed, never typed.
 * Each returns its result plus the trace rows the explanation shows. Checked against the 60-question practice paper
 * by tools/check-ds.mjs. */
(function () {
  'use strict';
  const S = {};

  /* ── W3–4 · arrays and search ── */
  S.binarySearch = (a, t, roundUp) => {
    let lo = 0, hi = a.length - 1, guard = 0;
    const seen = [], rows = [];
    while (lo <= hi && guard++ < 40) {
      const mid = lo + (roundUp ? Math.ceil((hi - lo) / 2) : Math.floor((hi - lo) / 2));
      seen.push(a[mid]);
      const cmp = a[mid] === t ? 'found' : a[mid] < t ? `${a[mid]} < ${t}: lo = ${mid + 1}` : `${a[mid]} > ${t}: hi = ${mid - 1}`;
      rows.push([lo, hi, mid, a[mid], cmp]);
      if (a[mid] === t) return { seen, found: true, rows };
      if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
    }
    return { seen, found: false, rows };
  };
  S.naiveSearch = (text, pat) => {
    let comps = 0;
    const rows = [];
    for (let p = 0; p + pat.length <= text.length; p++) {
      let k = 0, line = [];
      while (k < pat.length) {
        comps++;
        if (text[p + k] === pat[k]) { line.push(`${text[p + k]}=${pat[k]}`); k++; } else { line.push(`${text[p + k]}≠${pat[k]}`); break; }
      }
      rows.push([p, line.join(' '), k === pat.length ? 'match' : 'mismatch']);
      if (k === pat.length) return { pos: p, comps, rows };
    }
    return { pos: -1, comps, rows };
  };

  /* ── W5 · stacks and queues ── */
  // ops: ['push', v] | ['pop'] | ['popAll']; kind 'stack' | 'queue'
  S.runLinear = (ops, kind) => {
    const box = [], out = [];
    const take = () => (kind === 'stack' ? box.pop() : box.shift());
    ops.forEach((o) => {
      if (o[0] === 'push') box.push(o[1]);
      else if (o[0] === 'pop') out.push(take());
      else while (box.length) out.push(take());
    });
    return out;
  };
  const PAIR = { ')': '(', ']': '[', '}': '{' };
  S.brackets = (str) => {
    const st = [], rows = [];
    for (const ch of str) {
      if ('([{'.includes(ch)) { st.push(ch); rows.push([ch, 'push', st.join(' ')]); continue; }
      if (!st.length) { rows.push([ch, 'stack is empty', '']); return { kind: 'empty', ch, rows }; }
      const top = st.pop();
      if (top !== PAIR[ch]) { rows.push([ch, `pops ${top}: no match`, st.join(' ')]); return { kind: 'mismatch', ch, top, rows }; }
      rows.push([ch, `pops ${top}: match`, st.join(' ') || '(empty)']);
    }
    return st.length ? { kind: 'left', n: st.length, rows } : { kind: 'ok', rows };
  };
  // Circular queue as in class: `boxes` slots, front = first item, rear = next free box, both start at 0.
  S.circularQueue = (boxes, ops) => {
    let front = 0, rear = 0;
    const rows = [];
    ops.forEach((o) => {
      if (o[0] === 'enq') rear = (rear + 1) % boxes; else front = (front + 1) % boxes;
      rows.push([o[0] === 'enq' ? `enqueue ${o[1]}` : 'dequeue', front, rear]);
    });
    return { front, rear, rows };
  };

  /* ── W7 · trees ── node {v, l, r} ── */
  S.pre = (n) => (n ? [n.v, ...S.pre(n.l), ...S.pre(n.r)] : []);
  S.ino = (n) => (n ? [...S.ino(n.l), n.v, ...S.ino(n.r)] : []);
  S.post = (n) => (n ? [...S.post(n.l), ...S.post(n.r), n.v] : []);
  S.level = (n) => { const out = [], q = n ? [n] : []; while (q.length) { const x = q.shift(); out.push(x.v); if (x.l) q.push(x.l); if (x.r) q.push(x.r); } return out; };
  S.mirror = (n) => (n ? { v: n.v, l: S.mirror(n.r), r: S.mirror(n.l) } : null);
  S.size = (n) => (n ? 1 + S.size(n.l) + S.size(n.r) : 0);
  // Queue right after the k-th node (1-based) is taken out and its children pushed.
  S.levelQueueAfter = (root, k, rightFirst) => {
    const q = [root];
    let taken = null;
    for (let i = 0; i < k && q.length; i++) {
      taken = q.shift();
      const kids = rightFirst ? [taken.r, taken.l] : [taken.l, taken.r];
      kids.forEach((c) => c && q.push(c));
    }
    return { taken: taken && taken.v, queue: q.map((x) => x.v) };
  };
  S.buildFromPreIn = (pre, ino) => {
    if (!pre.length) return null;
    const v = pre[0], i = ino.indexOf(v);
    return { v, l: S.buildFromPreIn(pre.slice(1, i + 1), ino.slice(0, i)), r: S.buildFromPreIn(pre.slice(i + 1), ino.slice(i + 1)) };
  };

  /* ── W8 · BST ── */
  S.bstInsert = (keys) => {
    let root = null;
    keys.forEach((k) => {
      const node = { v: k, l: null, r: null };
      if (!root) { root = node; return; }
      let c = root;
      for (;;) { if (k < c.v) { if (!c.l) { c.l = node; break; } c = c.l; } else { if (!c.r) { c.r = node; break; } c = c.r; } }
    });
    return root;
  };
  S.bstSearch = (root, t) => { const path = []; let c = root; while (c) { path.push(c.v); if (c.v === t) return { path, found: true }; c = t < c.v ? c.l : c.r; } return { path, found: false }; };
  S.bstFind = (root, t) => { let c = root; while (c && c.v !== t) c = t < c.v ? c.l : c.r; return c; };
  S.maxOf = (n) => { while (n.r) n = n.r; return n.v; };
  S.minOf = (n) => { while (n.l) n = n.l; return n.v; };

  /* ── W8/W13 · heaps (arrays, root first; position i has children 2i and 2i+1, counting from 1) ── */
  const swap = (a, i, j) => { const t = a[i]; a[i] = a[j]; a[j] = t; };
  S.isHeap = (a, min) => a.every((v, i) => [2 * i + 1, 2 * i + 2].every((c) => c >= a.length || (min ? a[c] >= v : a[c] <= v)));
  S.siftUp = (h, i, min, rows) => {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (min ? h[i] < h[p] : h[i] > h[p]) { rows && rows.push(`${h[i]} ${min ? '<' : '>'} parent ${h[p]}: swap`); swap(h, i, p); i = p; } else { rows && rows.push(`${h[i]} vs parent ${h[p]}: stop`); break; }
    }
    return h;
  };
  // n = heap size (the rest of the array is the sorted part and is left alone)
  S.siftDown = (h, i, n, min, rows, smaller) => {
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      if (l >= n) break;
      let c = l;
      if (r < n) {
        const pickR = min ? h[r] < h[l] : h[r] > h[l];
        c = smaller ? (pickR ? l : r) : (pickR ? r : l); // smaller = the classic slip: sinking toward the wrong child
      }
      if (min ? h[c] < h[i] : h[c] > h[i]) { rows && rows.push(`${h[i]} sinks: swap with ${h[c]}`); swap(h, i, c); i = c; } else { rows && rows.push(`${h[i]} ≥ its children: stop`); break; }
    }
    return h;
  };
  S.heapInsert = (heap, x, min) => { const rows = []; const h = S.siftUp(heap.concat([x]), heap.length, min, rows); return { h, rows }; };
  S.heapPop = (heap, min, smaller) => { const rows = []; const h = heap.slice(); const last = h.pop(); if (h.length) { h[0] = last; S.siftDown(h, 0, h.length, min, rows, smaller); } return { h, top: heap[0], rows }; };
  S.buildHeap = (arr, min) => { const h = arr.slice(), rows = []; for (let i = Math.floor(h.length / 2) - 1; i >= 0; i--) { rows.push(`sift down ${h[i]} (position ${i + 1})`); S.siftDown(h, i, h.length, min, null); } return { h, rows }; };
  S.heapByInserts = (arr, min) => { let h = []; arr.forEach((x) => { h = S.heapInsert(h, x, min).h; }); return h; };
  S.heapSortSteps = (heap, steps) => { const h = heap.slice(); let n = h.length; for (let s = 0; s < steps && n > 1; s++) { swap(h, 0, n - 1); n--; S.siftDown(h, 0, n, false, null); } return { h, n }; };

  /* ── W11 · graphs. adj: {node: [neighbors sorted]} ── */
  S.adjOf = (ids, edges, directed) => {
    const adj = {};
    ids.forEach((i) => { adj[i] = []; });
    edges.forEach((e) => { adj[e.a].push(directed ? e.b : e.b); if (!directed) adj[e.b].push(e.a); });
    Object.keys(adj).forEach((k) => adj[k].sort());
    return adj;
  };
  S.dfs = (adj, s, reverse) => {
    const seen = new Set(), order = [];
    (function go(u) { seen.add(u); order.push(u); const nb = reverse ? adj[u].slice().reverse() : adj[u]; nb.forEach((v) => { if (!seen.has(v)) go(v); }); })(s);
    return order;
  };
  // Iterative DFS that pushes every new neighbor: a different (common) order.
  S.dfsStack = (adj, s) => {
    const seen = new Set(), order = [], st = [s];
    while (st.length) { const u = st.pop(); if (seen.has(u)) continue; seen.add(u); order.push(u); adj[u].slice().reverse().forEach((v) => { if (!seen.has(v)) st.push(v); }); }
    return order;
  };
  // BFS as in class: a node is marked when it ENTERS the queue. lateMark = the slip of marking on the way out.
  S.bfs = (adj, s, opt) => {
    const o = opt || {}, seen = new Set([s]), q = [s], order = [], dist = { [s]: 0 }, rows = [];
    let taken = 0, snap = null;
    while (q.length) {
      const u = q.shift();
      if (o.lateMark) { if (order.includes(u)) { continue; } }
      order.push(u); taken++;
      const added = [];
      adj[u].forEach((v) => {
        if (o.lateMark) { if (!order.includes(v)) { q.push(v); added.push(v); if (dist[v] == null) dist[v] = dist[u] + 1; } }
        else if (!seen.has(v)) { seen.add(v); q.push(v); added.push(v); dist[v] = dist[u] + 1; }
      });
      rows.push([u, added.join(', ') || '—', q.join(', ') || 'empty']);
      if (o.after === taken) snap = q.slice();
    }
    return { order, dist, rows, snap };
  };
  S.islands = (g, diag) => {
    const R = g.length, C = g[0].length, seen = g.map((r) => r.map(() => false));
    let count = 0;
    const dirs = diag ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const label = g.map((r) => r.map(() => 0));
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (g[r][c] !== 1 || seen[r][c]) continue;
      count++;
      const st = [[r, c]]; seen[r][c] = true;
      while (st.length) {
        const [y, x] = st.pop(); label[y][x] = count;
        dirs.forEach(([dy, dx]) => { const ny = y + dy, nx = x + dx; if (ny >= 0 && nx >= 0 && ny < R && nx < C && g[ny][nx] === 1 && !seen[ny][nx]) { seen[ny][nx] = true; st.push([ny, nx]); } });
      }
    }
    return { count, label };
  };
  // Dijkstra as in class. wadj: {u: [[v, w]]}. Returns the table after each finish. ties = true if two unfinished share the smallest time.
  S.dijkstra = (ids, wadj, s) => {
    const dist = {}, done = new Set(), table = [], order = [];
    let ties = false;
    ids.forEach((i) => { dist[i] = Infinity; });
    dist[s] = 0;
    table.push({ finished: '—', dist: Object.assign({}, dist) });
    while (done.size < ids.length) {
      const open = ids.filter((i) => !done.has(i) && dist[i] < Infinity).sort((a, b) => dist[a] - dist[b]);
      if (!open.length) break;
      if (open.length > 1 && dist[open[0]] === dist[open[1]]) ties = true;
      const u = open[0];
      done.add(u); order.push(u);
      wadj[u].forEach(([v, w]) => { if (!done.has(v) && dist[u] + w < dist[v]) dist[v] = dist[u] + w; });
      table.push({ finished: u, dist: Object.assign({}, dist) });
    }
    return { dist, order, table, ties };
  };
  // The slip: keep the first time a node is reached, never improve it.
  S.dijkstraNoRelax = (ids, wadj, s, steps) => {
    const dist = {}, done = new Set();
    ids.forEach((i) => { dist[i] = Infinity; });
    dist[s] = 0;
    for (let k = 0; k < steps; k++) {
      const open = ids.filter((i) => !done.has(i) && dist[i] < Infinity).sort((a, b) => dist[a] - dist[b]);
      if (!open.length) break;
      const u = open[0]; done.add(u);
      wadj[u].forEach(([v, w]) => { if (dist[v] === Infinity) dist[v] = dist[u] + w; });
    }
    return dist;
  };

  /* ── W12 · sorting, meetings, MST ── */
  S.insertionAfter = (a, k) => { const b = a.slice(); for (let i = 1; i <= k && i < b.length; i++) { const x = b[i]; let j = i - 1; while (j >= 0 && b[j] > x) { b[j + 1] = b[j]; j--; } b[j + 1] = x; } return b; };
  S.selectionAfter = (a, k) => { const b = a.slice(); for (let i = 0; i < k && i < b.length - 1; i++) { let m = i; for (let j = i + 1; j < b.length; j++) if (b[j] < b[m]) m = j; swap(b, i, m); } return b; };
  S.mergeSteps = (A, B, k) => { const out = []; let i = 0, j = 0; while (out.length < k && (i < A.length || j < B.length)) { if (j >= B.length || (i < A.length && A[i] <= B[j])) out.push(A[i++]); else out.push(B[j++]); } return out; };
  // Partition as in class (Lomuto): a smaller item is swapped with the first larger item; at the end the pivot is swapped with the first larger item.
  S.partition = (a, noFinalSwap) => {
    const b = a.slice(), p = b[b.length - 1], rows = [];
    let i = 0;
    for (let j = 0; j < b.length - 1; j++) {
      if (b[j] < p) { swap(b, i, j); rows.push(`${b[i]} < ${p}: swap into place ${i} → ${b.join(' ')}`); i++; }
      else rows.push(`${b[j]} > ${p}: leave it`);
    }
    if (!noFinalSwap) { swap(b, i, b.length - 1); rows.push(`pivot ${p} swaps with the first larger item → ${b.join(' ')}`); }
    return { b, rows, at: i };
  };
  // Items that shift right when x is inserted into the sorted part (= items larger than x).
  S.insertShifts = (sorted, x) => sorted.filter((y) => y > x).length;
  // Total shifts of a whole insertion sort = number of pairs out of order.
  S.insertionMoves = (a) => { let m = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) m++; return m; };
  // Merge B into the free space at the back of A (LeetCode 88): fill from the back with the larger item. Returns the items written, in order, until B is used up.
  S.mergeBack = (A, B, smallerBug) => {
    const out = []; let i = A.length - 1, j = B.length - 1;
    while (j >= 0) {
      const takeA = i >= 0 && (smallerBug ? A[i] < B[j] : A[i] > B[j]);
      out.push(takeA ? A[i--] : B[j--]);
      if (out.length > A.length + B.length) break;
    }
    return { writes: out, stay: A.slice(0, i + 1) };
  };
  // Closest pair: after sorting, only neighbours need checking. bug = neighbours of the UNSORTED list.
  S.closestPair = (xs, bug) => { const s = bug ? xs.slice() : xs.slice().sort((a, b) => a - b); let best = Infinity, at = 0; for (let i = 1; i < s.length; i++) { const g = Math.abs(s[i] - s[i - 1]); if (g < best) { best = g; at = i; } } return { gap: best, pair: [s[at - 1], s[at]], sorted: s }; };
  S.overlapCheck = (meetings) => {
    const m = meetings.slice().sort((x, y) => x[0] - y[0]);
    for (let i = 1; i < m.length; i++) if (m[i][0] < m[i - 1][1]) return { ok: false, a: m[i], b: m[i - 1], sorted: m };
    return { ok: true, sorted: m };
  };
  // +1 at a start, −1 at an end; an end at time t frees its room before a start at t (touching = no overlap).
  S.rooms = (meetings, touchOverlaps) => {
    const ev = [];
    meetings.forEach(([s, e]) => { ev.push([s, 1]); ev.push([e, -1]); });
    ev.sort((x, y) => x[0] - y[0] || (touchOverlaps ? y[1] - x[1] : x[1] - y[1]));
    let cur = 0, best = 0;
    ev.forEach(([, d]) => { cur += d; best = Math.max(best, cur); });
    return best;
  };
  S.kruskal = (ids, edges) => {
    const parent = {};
    ids.forEach((i) => { parent[i] = i; });
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const taken = [], rows = [];
    let total = 0;
    edges.slice().sort((x, y) => x.w - y.w).forEach((e) => {
      const ra = find(e.a), rb = find(e.b);
      if (ra !== rb) { parent[ra] = rb; taken.push(e); total += e.w; rows.push([`${e.a}–${e.b}`, e.w, 'take']); }
      else rows.push([`${e.a}–${e.b}`, e.w, 'skip: same group']);
    });
    return { total, taken, rows };
  };

  /* ── W13 · order of work ── */
  S.kthLargest = (arr, k) => { let h = []; arr.forEach((x) => { h = S.heapInsert(h, x, true).h; if (h.length > k) h = S.heapPop(h, true).h; }); return { heap: h.slice().sort((a, b) => a - b), ans: h[0] }; };
  S.alerts = (alerts, price) => { const sorted = alerts.slice().sort((a, b) => a - b), sent = []; let looks = 0; for (const x of sorted) { looks++; if (x <= price) sent.push(x); else break; } return { sent, looks }; };
  // The wrong first try: a MAX-heap of size k that removes its top keeps the k SMALLEST.
  S.kthMaxHeapBug = (arr, k) => arr.slice().sort((a, b) => a - b).slice(0, Math.min(k, arr.length));
  // Prices arrive one by one; at each price, send every alert whose level is ≤ the price (look at the top again after each send).
  S.alertStream = (alerts, prices) => { const h = alerts.slice().sort((a, b) => a - b); return prices.map((p) => { const sent = []; while (h.length && h[0] <= p) sent.push(h.shift()); return sent; }); };
  // Last stone weight (LeetCode 1046): smash the two heaviest; the difference goes back. Returns what is left (0 if nothing).
  S.lastStone = (xs) => { let h = xs.slice(); const rows = []; while (h.length > 1) { h.sort((a, b) => b - a); const [x, y] = h.splice(0, 2), back = x - y; if (back) h.push(back); rows.push([`${x} and ${y}`, back || 'nothing', h.slice().sort((a, b) => b - a).join(' ') || 'empty']); } return { left: h[0] || 0, rows }; };
  // Kahn's method with a queue of ready tasks (ready ones taken in alphabetical order).
  S.kahn = (ids, edges) => {
    const indeg = {}, out = {};
    ids.forEach((i) => { indeg[i] = 0; out[i] = []; });
    edges.forEach(([a, b]) => { indeg[b]++; out[a].push(b); });
    const ready = ids.filter((i) => !indeg[i]).sort(), order = [];
    while (ready.length) { const u = ready.shift(); order.push(u); out[u].forEach((v) => { if (--indeg[v] === 0) { ready.push(v); ready.sort(); } }); }
    return { order, complete: order.length === ids.length };
  };
  S.validOrder = (order, edges) => { const at = {}; order.forEach((v, i) => { at[v] = i; }); return edges.every(([a, b]) => at[a] < at[b]); };

  /* ── W14 · hash tables ── */
  S.chaining = (m, keys) => { const t = Array.from({ length: m }, () => []); keys.forEach((k) => t[k % m].push(k)); return t; };
  S.probing = (m, keys) => { const t = Array(m).fill(null), rows = []; keys.forEach((k) => { let s = k % m; const tried = [s]; while (t[s] != null) { s = (s + 1) % m; tried.push(s); } t[s] = k; rows.push([k, k % m, tried.join(' → ')]); }); return { t, rows }; };
  S.twoSum = (a, target) => { const seen = {}; for (let i = 0; i < a.length; i++) { const need = target - a[i]; if (seen[need] != null) return [seen[need], i]; seen[a[i]] = i; } return null; };
  S.longestNoRepeat = (s, bug) => {
    let best = 0, start = 0;
    const last = {};
    for (let i = 0; i < s.length; i++) {
      if (last[s[i]] != null && last[s[i]] >= start) start = bug ? i : last[s[i]] + 1;
      last[s[i]] = i;
      best = Math.max(best, i - start + 1);
    }
    return best;
  };

  window.DS_SOLVE = S;
})();
