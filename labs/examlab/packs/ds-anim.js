/* EXAMLAB // DATA STRUCTURES · animations for the LEARN section.
 * Each entry plays one class example step by step: anim() → [{ fig, note }], one frame per step.
 * Frames are built by small simulations here (and checked against packs/ds-solve.js by tools/check-ds.mjs),
 * then attached to the matching topic as topic.anim. Load after packs/ds.js. */
(function () {
  'use strict';
  const { arr, grid, graphSvg, treeSvg, heapSvg, esc } = window.EK;
  const S = window.DS_SOLVE;
  const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'ds');
  if (!pack) return;

  const F = (fig, note) => ({ fig, note });
  const col = (...parts) => `<div class="ek-stack">${parts.filter(Boolean).join('')}</div>`;
  /* A row of boxes: items, optional per-item classes, joined by sep (an arrow for lists). */
  const boxes = (label, items, cls, sep) => `<div class="ek-boxes"><label>${esc(label)}</label>${items.length ? items.map((x, i) => `<b class="${(cls && cls[i]) || ''}">${esc(x)}</b>`).join(sep ? `<i>${sep}</i>` : '') : '<i>(empty)</i>'}</div>`;
  const ptrs = (o) => { const p = {}; Object.keys(o).forEach((k) => { const i = o[k]; if (i == null || i < 0) return; p[i] = p[i] ? `${p[i]} ${k}` : k; }); return p; };
  const A = {};

  /* ═════ W3–4 ═════ */
  A.binsearch = () => {
    const a = [3, 8, 12, 17, 23, 31, 40, 46, 52], t = 31, fr = [];
    let lo = 0, hi = a.length - 1, looks = 0;
    fr.push(F(arr(a, { idx: 1, ptr: ptrs({ L: lo, R: hi }) }), `Find <b>${t}</b> in a sorted array. L and R mark the part that can still hold it.`));
    while (lo <= hi) {
      const m = Math.floor((lo + hi) / 2), st = {};
      looks++;
      a.forEach((_, i) => { if (i < lo || i > hi) st[i] = 'dim'; });
      st[m] = a[m] === t ? 'ok' : 'cur';
      const fig = arr(a, { idx: 1, st, ptr: ptrs({ L: lo, R: hi, M: m }) });
      if (a[m] === t) { fr.push(F(fig, `M = (${lo} + ${hi}) / 2 = ${m}. a[${m}] = ${t}: <b>found</b> after ${looks} looks. A plain scan would have needed ${m + 1}.`)); break; }
      const right = a[m] < t;
      fr.push(F(fig, `M = (${lo} + ${hi}) / 2 = ${m}. a[${m}] = ${a[m]} ${right ? '<' : '>'} ${t}, so ${t} can only be to the ${right ? 'right' : 'left'}: ${right ? `L = M + 1 = ${m + 1}` : `R = M − 1 = ${m - 1}`}. Half the array is gone.`));
      if (right) lo = m + 1; else hi = m - 1;
    }
    return fr;
  };

  A.naive = () => {
    const text = 'ABAABAB'.split(''), pat = 'ABAB'.split(''), fr = [];
    let comps = 0;
    fr.push(F(col(arr(text, { idx: 1, label: 'text' }), arr(pat, { label: 'pattern' })), 'Slide the pattern along the text. At each shift, compare letter by letter until a mismatch.'));
    for (let s = 0; s + pat.length <= text.length; s++) {
      const st = {}, pst = {};
      let k = 0;
      while (k < pat.length) { comps++; if (text[s + k] === pat[k]) { st[s + k] = 'ok'; pst[s + k] = 'ok'; k++; } else { st[s + k] = 'cur'; pst[s + k] = 'cur'; break; } }
      const shifted = Array(s).fill(null).concat(pat);
      const found = k === pat.length;
      fr.push(F(col(arr(text, { idx: 1, st, label: 'text' }), arr(shifted, { st: pst, label: 'pattern' })), found ? `Shift ${s}: all ${pat.length} letters match. <b>Found at position ${s}</b>, after ${comps} comparisons in total.` : `Shift ${s}: ${k} match${k === 1 ? '' : 'es'}, then a mismatch (${k + 1} comparison${k ? 's' : ''}). Slide one place right.`));
      if (found) break;
    }
    return fr;
  };

  /* ═════ W5 ═════ */
  A.stackorder = () => {
    const ops = [['push', 1], ['push', 2], ['push', 3], ['pop'], ['push', 4], ['pop'], ['pop'], ['pop']], fr = [];
    const st = [], q = [], outS = [], outQ = [];
    const fig = (newS, newQ) => col(boxes('stack', st, st.map((_, i) => (newS && i === st.length - 1 ? 'new' : i === st.length - 1 ? 'cur' : '')), ''), boxes('queue', q, q.map((_, i) => (newQ && i === q.length - 1 ? 'new' : i === 0 ? 'cur' : ''))), boxes('stack out', outS), boxes('queue out', outQ));
    fr.push(F(fig(), 'Same operations on a stack (last in, first out: the right end is the top) and a queue (first in, first out: items leave from the left).'));
    ops.forEach((o) => {
      if (o[0] === 'push') { st.push(o[1]); q.push(o[1]); fr.push(F(fig(true, true), `push ${o[1]}: both add it at the back.`)); }
      else { const a = st.pop(), b = q.shift(); outS.push(a); outQ.push(b); fr.push(F(fig(), `pop: the stack gives <b>${a}</b> (newest), the queue gives <b>${b}</b> (oldest).`)); }
    });
    fr.push(F(fig(), `Stack order out: <b>${outS.join(' ')}</b>. Queue order out: <b>${outQ.join(' ')}</b>.`));
    return fr;
  };

  A.brackets = () => {
    const s = '{[()](}'.split(''), open = '([{', pair = { ')': '(', ']': '[', '}': '{' }, st = [], fr = [];
    fr.push(F(col(arr(s, { idx: 1 }), boxes('stack', [])), 'Read left to right. An opening bracket is pushed; a closing one must match the top of the stack.'));
    for (let i = 0; i < s.length; i++) {
      const c = s[i], seen = {}; for (let j = 0; j < i; j++) seen[j] = 'dim'; seen[i] = 'cur';
      if (open.includes(c)) { st.push(c); fr.push(F(col(arr(s, { idx: 1, st: seen }), boxes('stack', st, st.map((_, k) => (k === st.length - 1 ? 'new' : '')))), `${c} opens: push it.`)); continue; }
      const top = st[st.length - 1];
      if (top === pair[c]) { st.pop(); seen[i] = 'ok'; fr.push(F(col(arr(s, { idx: 1, st: seen }), boxes('stack', st)), `${c} closes and the top is ${top}: they match, pop.`)); continue; }
      fr.push(F(col(arr(s, { idx: 1, st: seen }), boxes('stack', st, st.map((_, k) => (k === st.length - 1 ? 'cur' : '')))), `${c} closes but the top is <b>${top}</b>: mismatch. The string is <b>not balanced</b>.`));
      break;
    }
    return fr;
  };

  A.circqueue = () => {
    const N = 6, slots = Array(N).fill(null), ops = [['enq', 'A'], ['enq', 'B'], ['enq', 'C'], ['enq', 'D'], ['deq'], ['deq'], ['enq', 'E'], ['enq', 'F'], ['enq', 'G']], fr = [];
    let f = 0, r = 0;
    const fig = (hi) => arr(slots, { idx: 1, ptr: ptrs({ F: f, R: r }), st: hi });
    fr.push(F(fig(), `${N} boxes hold up to ${N - 1} items. F = the first item's box, R = the next free box. Both start at 0: empty when F = R.`));
    ops.forEach((o) => {
      if (o[0] === 'enq') { const at = r; slots[at] = o[1]; r = (r + 1) % N; fr.push(F(fig({ [at]: 'new' }), `enqueue ${o[1]}: put it in box ${at}, then R = (${at} + 1) mod ${N} = ${r}.${at === N - 1 ? ' R wraps around to the start.' : ''}`)); }
      else { const at = f, x = slots[at]; slots[at] = null; f = (f + 1) % N; fr.push(F(fig({ [at]: 'dim' }), `dequeue: ${x} leaves box ${at}, then F = ${f}.`)); }
    });
    fr.push(F(fig(), `Final: <b>F = ${f}, R = ${r}</b>. One more enqueue would make R = F, which means "empty": so ${N} boxes hold at most ${N - 1} items.`));
    return fr;
  };

  /* ═════ W6 ═════ */
  A.llreverse = () => {
    const items = [1, 2, 3, 4], fr = [];
    let done = [], rest = items.slice();
    const fig = (cur) => col(boxes('reversed', done.concat(['null']), done.map((_, i) => (i === 0 ? 'ok' : '')), '→'), boxes('rest', rest.concat(['null']), rest.map((_, i) => (i === 0 && cur ? 'cur' : '')), '→'));
    fr.push(F(fig(true), 'prev = null, cur = head. Each step turns ONE arrow around.'));
    while (rest.length) {
      const c = rest.shift();
      done = [c].concat(done);
      fr.push(F(fig(rest.length > 0), `next = cur.next (save ${rest.length ? rest[0] : 'null'}); cur.next = prev (${c} now points to ${done[1] != null ? done[1] : 'null'}); prev = cur (${c}); cur = next.`));
    }
    fr.push(F(fig(false), `cur is null: stop. <b>head = prev = ${done[0]}</b>. Three pointers, O(n) time, O(1) memory.`));
    return fr;
  };

  /* ═════ W7 ═════ */
  const T14 = () => ({ v: 'E', l: { v: 'B', l: null, r: { v: 'D', l: { v: 'A' }, r: null } }, r: { v: 'G', l: { v: 'F' }, r: { v: 'C' } } });
  A.traversal = () => {
    const t = T14(), order = S.ino(t), fr = [], ns = {};
    fr.push(F(treeSvg(t), 'Inorder: left subtree, then the node, then the right subtree. Write a node the moment you come back to it from its left side.'));
    order.forEach((v, i) => {
      Object.keys(ns).forEach((k) => { ns[k] = 'done'; }); ns[v] = 'cur';
      fr.push(F(col(treeSvg(t, { ns: { ...ns } }), boxes('inorder', order.slice(0, i + 1), order.slice(0, i + 1).map((_, k) => (k === i ? 'new' : '')))), `Write <b>${v}</b>.${i === 0 ? ' It is the leftmost node: nothing on its left.' : ''}`));
    });
    fr.push(F(col(treeSvg(t), boxes('preorder', S.pre(t)), boxes('inorder', S.ino(t)), boxes('postorder', S.post(t))), `Inorder <b>${order.join(' ')}</b>. The same tree in all three orders: preorder writes the node first, postorder last.`));
    return fr;
  };

  A.levelqueue = () => {
    const t = T14(), q = [t], out = [], fr = [], ns = {};
    fr.push(F(col(treeSvg(t), boxes('queue', ['E'])), 'Level order uses a queue. Start with the root in it.'));
    while (q.length) {
      const n = q.shift(); out.push(n.v);
      Object.keys(ns).forEach((k) => { if (ns[k] === 'cur') ns[k] = 'done'; }); ns[n.v] = 'cur';
      const kids = [n.l, n.r].filter(Boolean); kids.forEach((k) => { q.push(k); ns[k.v] = 'seen'; });
      fr.push(F(col(treeSvg(t, { ns: { ...ns } }), boxes('queue', q.map((x) => x.v), q.map((_, i) => (i >= q.length - kids.length ? 'new' : ''))), boxes('output', out)), `Take <b>${n.v}</b> from the front${kids.length ? ` and add its children ${kids.map((k) => k.v).join(', ')} at the back` : ' (no children)'}.`));
    }
    fr.push(F(col(treeSvg(t), boxes('output', out)), `Level order: <b>${out.join(' ')}</b>, row by row.`));
    return fr;
  };

  A.rebuild = () => {
    const pre = 'KDBFMP'.split(''), ino = 'BDFKMP'.split(''), t = S.buildFromPreIn(pre, ino), fr = [];
    const all = {}; pre.forEach((v) => { all[v] = 'dim'; });
    const show = (ns, ph, ih, note) => fr.push(F(col(arr(pre, { label: 'preorder', st: ph }), arr(ino, { label: 'inorder', st: ih }), treeSvg(t, { ns })), note));
    show({ ...all }, {}, {}, 'Preorder K D B F M P, inorder B D F K M P. The first preorder item is always the root.');
    show({ ...all, K: 'cur' }, { 0: 'cur' }, { 3: 'cur', 0: 'cmp', 1: 'cmp', 2: 'cmp', 4: 'ok', 5: 'ok' }, 'Root <b>K</b>. In the inorder, B D F (left of K) form the left subtree and M P (right of K) the right one.');
    show({ ...all, K: 'done', D: 'cur', B: 'done', F: 'done' }, { 1: 'cur', 2: 'cmp', 3: 'cmp' }, { 1: 'cur', 0: 'cmp', 2: 'cmp' }, 'Left part: preorder D B F, inorder B D F. Root <b>D</b>, with B on its left and F on its right.');
    show({ K: 'done', D: 'done', B: 'done', F: 'done', M: 'cur', P: 'done' }, { 4: 'cur', 5: 'cmp' }, { 4: 'cur', 5: 'cmp' }, 'Right part: preorder M P, inorder M P. Root <b>M</b>; nothing is left of M, so P is its right child.');
    fr.push(F(col(treeSvg(t), boxes('postorder', S.post(t))), `Rebuilt. Postorder: <b>${S.post(t).join(' ')}</b>.`));
    return fr;
  };

  /* ═════ W8 ═════ */
  A.bstsearch = () => {
    const t = S.bstInsert([40, 20, 60, 10, 30, 50, 25]), x = 27, r = S.bstSearch(t, x), fr = [], ns = {};
    fr.push(F(treeSvg(t), `Search for <b>${x}</b>. At each node: smaller → go left, larger → go right.`));
    let c = t;
    r.path.forEach((v) => {
      Object.keys(ns).forEach((k) => { ns[k] = 'done'; }); ns[v] = 'cur';
      const left = x < v;
      fr.push(F(treeSvg(t, { ns: { ...ns } }), `${x} ${left ? '<' : '>'} ${v}: go ${left ? 'left' : 'right'}${(left ? c.l : c.r) ? '' : ', but there is no child there'}.`));
      c = left ? c.l : c.r;
    });
    fr.push(F(treeSvg(t, { ns: Object.fromEntries(r.path.map((v) => [v, 'done'])) }), `Fell off the tree: <b>${x} is not in it</b>. ${r.path.length} comparisons, one per level on the path ${r.path.join(' → ')}.`));
    return fr;
  };

  A.bstdelete = () => {
    const t0 = S.bstInsert([50, 30, 70, 20, 40, 60, 80, 35]), t1 = S.bstInsert([40, 30, 70, 20, 35, 60, 80]), fr = [];
    fr.push(F(treeSvg(t0, { ns: { 50: 'cur' } }), 'Delete <b>50</b>. It has two children, so it cannot just be removed.'));
    fr.push(F(treeSvg(t0, { ns: { 50: 'cur', 30: 'seen' } }), 'Find its inorder predecessor: go LEFT once (to 30)…'));
    fr.push(F(treeSvg(t0, { ns: { 50: 'cur', 30: 'done', 40: 'seen' } }), '…then RIGHT as far as possible: 40 has no right child. <b>40</b> is the predecessor, the largest key smaller than 50.'));
    fr.push(F(treeSvg(t0, { ns: { 50: 'cur', 40: 'cur', 35: 'seen' } }), 'Copy 40 into the deleted spot, then delete the old 40. It has one child (35), which takes its place.'));
    fr.push(F(treeSvg(t1, { ns: { 40: 'ok', 35: 'new' } }), 'Done: 40 is the new root, 35 moved up. The tree is still a valid BST.'));
    return fr;
  };

  /* Heap frames: tree + array; marks keyed by array index. */
  const heapFig = (h, n, ns) => col(heapSvg(h.slice(0, n), { ns }), arr(h, { idx: 1, st: ns, sep: n < h.length ? n : undefined }));
  const siftDownFrames = (h, i, n, fr, max) => {
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      if (l >= n) { fr.push(F(heapFig(h, n, { [i]: 'ok' }), `${h[i]} has no children: it stays.`)); return; }
      const c = r < n && (max ? h[r] > h[l] : h[r] < h[l]) ? r : l;
      if (max ? h[c] > h[i] : h[c] < h[i]) {
        fr.push(F(heapFig(h, n, { [i]: 'cur', [c]: 'cmp' }), `${h[i]} vs its ${max ? 'larger' : 'smaller'} child ${h[c]}: ${max ? 'smaller' : 'larger'}, so swap.`));
        [h[i], h[c]] = [h[c], h[i]]; i = c;
      } else { fr.push(F(heapFig(h, n, { [i]: 'ok', [c]: 'cmp' }), `${h[i]} vs its ${max ? 'larger' : 'smaller'} child ${h[c]}: already in order, stop.`)); return; }
    }
  };
  A.heapinsert = () => {
    const h = [92, 68, 81, 40, 55, 73, 30], x = 75, fr = [];
    fr.push(F(heapFig(h, h.length, {}), `Max-heap. Insert <b>${x}</b>: children of position i sit at 2i + 1 and 2i + 2, the parent at (i − 1) / 2.`));
    h.push(x); let i = h.length - 1;
    fr.push(F(heapFig(h, h.length, { [i]: 'new' }), `${x} goes into the first free place at the bottom: position ${i}.`));
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (h[i] > h[p]) { fr.push(F(heapFig(h, h.length, { [i]: 'cur', [p]: 'cmp' }), `${h[i]} > its parent ${h[p]}: swap.`)); [h[i], h[p]] = [h[p], h[i]]; i = p; }
      else { fr.push(F(heapFig(h, h.length, { [i]: 'ok', [p]: 'cmp' }), `${h[i]} < its parent ${h[p]}: stop.`)); break; }
    }
    fr.push(F(heapFig(h, h.length, { [i]: 'ok' }), `Done: <b>${h.join(' ')}</b>. At most one swap per level: O(log n).`));
    return fr;
  };
  A.heapdelete = () => {
    const h = [95, 60, 85, 20, 55, 70, 40], fr = [];
    fr.push(F(heapFig(h, h.length, { 0: 'cur' }), 'Remove the top (the largest), 95.'));
    const last = h.pop(); h[0] = last;
    fr.push(F(heapFig(h, h.length, { 0: 'new' }), `The LAST item, ${last}, moves to the top. Now it must sink.`));
    siftDownFrames(h, 0, h.length, fr, true);
    fr.push(F(heapFig(h, h.length, {}), `Done: <b>${h.join(' ')}</b>. O(log n).`));
    return fr;
  };
  A.buildheap = () => {
    const h = [10, 40, 25, 70, 55, 35], fr = [];
    fr.push(F(heapFig(h, h.length, {}), 'Build a max-heap bottom-up: sift down every parent, from the last parent back to the root. Leaves are already heaps.'));
    for (let i = Math.floor(h.length / 2) - 1; i >= 0; i--) {
      fr.push(F(heapFig(h, h.length, { [i]: 'cur' }), `Parent at position ${i}: ${h[i]}.`));
      siftDownFrames(h, i, h.length, fr, true);
    }
    fr.push(F(heapFig(h, h.length, {}), `Max-heap: <b>${h.join(' ')}</b>. Building this way is O(n).`));
    return fr;
  };

  /* ═════ W11 graphs ═════ */
  const G28 = { nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 0.36, y: 0 }, { id: 'C', x: 0.72, y: 0 }, { id: 'D', x: 0, y: 1 }, { id: 'E', x: 0.36, y: 1 }, { id: 'F', x: 0.72, y: 1 }, { id: 'G', x: 1, y: 0.5 }], edges: [['A', 'B'], ['A', 'D'], ['B', 'C'], ['B', 'E'], ['C', 'G'], ['D', 'E'], ['E', 'F'], ['G', 'F']].map(([a, b]) => ({ a, b })) };
  const adj28 = () => S.adjOf(G28.nodes.map((n) => n.id), G28.edges);
  A.dfsorder = () => {
    const adj = adj28(), fr = [], ns = {}, es = {}, out = [], path = [];
    const fig = () => col(graphSvg(G28.nodes, G28.edges, { ns: { ...ns }, es: { ...es }, h: 200 }), boxes('path (stack)', path), boxes('visited', out));
    fr.push(F(fig(), 'DFS from A: go as deep as you can, always taking the first unvisited neighbour (alphabetical). Back up when stuck.'));
    const visit = (u, from) => {
      Object.keys(ns).forEach((k) => { if (ns[k] === 'cur') ns[k] = 'done'; });
      ns[u] = 'cur'; out.push(u); path.push(u); if (from) es[from + '-' + u] = 'take';
      fr.push(F(fig(), from ? `From ${from}, the first unvisited neighbour is <b>${u}</b>.` : `Start at <b>${u}</b>.`));
      adj[u].forEach((v) => { if (!out.includes(v)) visit(v, u); });
      path.pop(); ns[u] = 'done';
      if (path.length && out.length < G28.nodes.length) { ns[path[path.length - 1]] = 'cur'; fr.push(F(fig(), `${u} has no unvisited neighbours left: back up to ${path[path.length - 1]}.`)); }
    };
    visit('A');
    fr.push(F(fig(), `DFS order: <b>${out.join(' ')}</b>. The green edges form the DFS tree.`));
    return fr;
  };
  const bfsAnim = () => {
    const adj = adj28(), fr = [], ns = { A: 'seen' }, es = {}, dist = { A: 0 }, q = ['A'], out = [];
    const fig = () => col(graphSvg(G28.nodes, G28.edges, { ns: { ...ns }, es: { ...es }, nl: { ...dist }, h: 200 }), boxes('queue', q), boxes('visited', out));
    fr.push(F(fig(), 'BFS from A with a queue. A node is marked (dashed) the moment it joins the queue, never twice. The small number is its distance in steps.'));
    while (q.length) {
      const u = q.shift(); out.push(u);
      Object.keys(ns).forEach((k) => { if (ns[k] === 'cur') ns[k] = 'done'; }); ns[u] = 'cur';
      const added = [];
      adj[u].forEach((v) => { if (dist[v] == null) { dist[v] = dist[u] + 1; ns[v] = 'seen'; es[u + '-' + v] = 'take'; q.push(v); added.push(v); } });
      fr.push(F(fig(), `Take <b>${u}</b> from the front. ${added.length ? `Unmarked neighbours ${added.join(', ')} join the back at distance ${dist[u] + 1}.` : 'All its neighbours are already marked.'}`));
    }
    ns[out[out.length - 1]] = 'done';
    fr.push(F(fig(), `BFS order: <b>${out.join(' ')}</b>. Each distance is the fewest steps from A, because BFS finishes one distance before the next.`));
    return fr;
  };
  A.bfsqueue = bfsAnim;
  A.bfsdist = bfsAnim;

  A.islands = () => {
    const g = [[1, 1, 0, 0, 1], [0, 1, 0, 1, 1], [0, 0, 1, 0, 0], [1, 0, 0, 1, 1]], lab = g.map((r) => r.map(() => 0)), fr = [];
    let count = 0;
    const fig = (cur) => grid(g, (r, c, v) => (cur && cur[0] === r && cur[1] === c ? 'cur' : lab[r][c] ? 'c' + (((lab[r][c] - 1) % 5) + 1) : v ? 'land' : ''));
    fr.push(F(fig(), 'Scan the cells row by row. Land that is not yet coloured starts a new island; flood fill colours everything connected to it (up, down, left, right).'));
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) {
      if (!g[r][c] || lab[r][c]) continue;
      count++;
      const stack = [[r, c]]; let size = 0;
      while (stack.length) { const [y, x] = stack.pop(); if (y < 0 || x < 0 || y >= g.length || x >= g[0].length || !g[y][x] || lab[y][x]) continue; lab[y][x] = count; size++; stack.push([y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]); }
      fr.push(F(fig([r, c]), `New land at row ${r}, column ${c}: island <b>${count}</b>. The fill colours its ${size} cell${size > 1 ? 's' : ''}.`));
    }
    fr.push(F(fig(), `Scan finished: <b>${count} islands</b>. Diagonal neighbours do not connect. Every cell is visited a constant number of times: O(rows × columns).`));
    return fr;
  };

  const W32 = { nodes: [{ id: 'S', x: 0, y: 0.5 }, { id: 'A', x: 0.4, y: 0 }, { id: 'B', x: 0.4, y: 1 }, { id: 'C', x: 0.85, y: 0 }, { id: 'D', x: 1, y: 1 }], edges: [['S', 'A', 5], ['S', 'B', 2], ['A', 'B', 1], ['A', 'C', 3], ['B', 'C', 7], ['B', 'D', 9], ['C', 'D', 1]].map(([a, b, w]) => ({ a, b, w })) };
  const dijkstraAnim = () => {
    const ids = W32.nodes.map((n) => n.id), dist = {}, done = [], fr = [], ns = {}, es = {}, via = {};
    ids.forEach((i) => { dist[i] = Infinity; }); dist.S = 0;
    const tag = () => Object.fromEntries(ids.map((i) => [i, dist[i] === Infinity ? '∞' : dist[i]]));
    const fig = () => graphSvg(W32.nodes, W32.edges, { ns: { ...ns }, es: { ...es }, nl: tag(), h: 220 });
    fr.push(F(fig(), 'Dijkstra from S. Every node starts at ∞ except S = 0. Repeat: finish the unfinished node with the smallest distance, then relax its edges.'));
    while (done.length < ids.length) {
      const u = ids.filter((i) => !done.includes(i)).sort((a, b) => dist[a] - dist[b])[0];
      done.push(u);
      Object.keys(ns).forEach((k) => { if (ns[k] === 'cur') ns[k] = 'done'; }); ns[u] = 'cur';
      if (via[u]) es[via[u] + '-' + u] = 'take';
      const notes = [];
      W32.edges.filter((e) => e.a === u || e.b === u).forEach((e) => {
        const v = e.a === u ? e.b : e.a;
        if (done.includes(v)) return;
        const nd = dist[u] + e.w;
        if (nd < dist[v]) { notes.push(`${v}: ${dist[v] === Infinity ? '∞' : dist[v]} → <b>${nd}</b>`); dist[v] = nd; via[v] = u; ns[v] = 'seen'; }
        else notes.push(`${v}: ${dist[u]} + ${e.w} = ${nd} is not better than ${dist[v]}`);
      });
      fr.push(F(fig(), `Finish <b>${u}</b> (distance ${dist[u]}, final now). ${notes.length ? `Relax: ${notes.join('; ')}.` : 'No unfinished neighbours.'}`));
    }
    Object.keys(ns).forEach((k) => { ns[k] = 'done'; });
    fr.push(F(fig(), `Finishing order <b>${done.join(' ')}</b>. Shortest distances: ${ids.map((i) => `${i} ${dist[i]}`).join(', ')}. Green edges = the shortest-path tree.`));
    return fr;
  };
  A.dijkstratable = dijkstraAnim;
  A.dijkstraorder = dijkstraAnim;

  /* ═════ W12 sorting ═════ */
  const insertionAnim = () => {
    const a = [5, 2, 8, 1], fr = [];
    let total = 0;
    fr.push(F(arr(a, { sep: 1 }), 'The sorted part (left of the bar) starts with one item. Each pass takes the next item and shifts every larger sorted item one place right.'));
    for (let i = 1; i < a.length; i++) {
      const x = a[i], moved = a.slice(0, i).filter((y) => y > x);
      fr.push(F(arr(a, { sep: i, st: Object.fromEntries([[i, 'cur'], ...a.slice(0, i).map((y, k) => [k, y > x ? 'cmp' : ''])]) }), `Pass ${i}: insert <b>${x}</b>. Sorted items larger than ${x}: ${moved.length ? moved.join(', ') : 'none'} → ${moved.length} move${moved.length === 1 ? '' : 's'}.`));
      let j = i - 1; while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; } a[j + 1] = x; total += moved.length;
      fr.push(F(arr(a, { sep: i + 1, st: { [j + 1]: 'new' } }), `${x} drops into place: ${a.join(' ')}.`));
    }
    fr.push(F(arr(a, { st: Object.fromEntries(a.map((_, k) => [k, 'ok'])) }), `Sorted with <b>${total} moves</b> in total, one per out-of-order pair. Already sorted → 0 moves, O(n). Reversed → n(n − 1)/2, O(n²).`));
    return fr;
  };
  A.insertion = insertionAnim;
  A.insertmoves = insertionAnim;

  A.merge = () => {
    const a = [1, 3, 6], b = [2, 4], out = [], fr = [];
    let i = 0, j = 0;
    const fig = (pick) => col(arr(a, { label: 'A', st: Object.fromEntries(a.map((_, k) => [k, k < i ? 'dim' : k === i ? (pick === 'A' ? 'cur' : 'cmp') : ''])) }), arr(b, { label: 'B', st: Object.fromEntries(b.map((_, k) => [k, k < j ? 'dim' : k === j ? (pick === 'B' ? 'cur' : 'cmp') : ''])) }), arr(out.length ? out : [null], { label: 'out', st: out.length ? { [out.length - 1]: 'new' } : {} }));
    fr.push(F(fig(), 'Merge two sorted lists: compare the two FRONTS and take the smaller one.'));
    while (i < a.length || j < b.length) {
      if (j >= b.length || (i < a.length && a[i] <= b[j])) {
        const note = j >= b.length ? `B is empty: copy ${a[i]} from A.` : `${a[i]} (A) vs ${b[j]} (B): take <b>${a[i]}</b>.`;
        fr.push(F(fig('A'), note)); out.push(a[i++]);
      } else {
        const note = i >= a.length ? `A is empty: copy ${b[j]} from B.` : `${a[i]} (A) vs ${b[j]} (B): take <b>${b[j]}</b>.`;
        fr.push(F(fig('B'), note)); out.push(b[j++]);
      }
    }
    fr.push(F(fig(), `Merged: <b>${out.join(' ')}</b>. Each item is written once: O(n). Merge sort repeats this on log₂ n levels: O(n log n).`));
    return fr;
  };

  A.mergeback = () => {
    const a = [1, 3, 6, null, null], b = [2, 4], fr = [];
    let i = 2, j = 1, p = 4;
    const fig = (st) => col(arr(a, { label: 'A', idx: 1, ptr: ptrs({ i, w: p }), st }), arr(b, { label: 'B', ptr: ptrs({ j }), st: Object.fromEntries(b.map((_, k) => [k, k > j ? 'dim' : ''])) }));
    fr.push(F(fig({}), 'A has 2 free places at the back. Fill them from the BACK: i = last real item of A, j = last of B, w = where to write. Write the larger of A[i] and B[j].'));
    while (j >= 0) {
      const takeA = i >= 0 && a[i] > b[j], x = takeA ? a[i] : b[j];
      const note = `${i >= 0 ? `A[i] = ${a[i]}` : 'A is used up'} vs B[j] = ${b[j]}: write <b>${x}</b> into place ${p}.`;
      a[p] = x;
      fr.push(F(fig({ [p]: 'new' }), note));
      if (takeA) i--; else j--; p--;
    }
    fr.push(F(fig(Object.fromEntries(a.map((_, k) => [k, 'ok']))), `B is used up, so stop: what is left of A (${a.slice(0, i + 1).join(' ')}) is already in place. Result <b>${a.join(' ')}</b>, no second array.`));
    return fr;
  };

  A.partition = () => {
    const a = [5, 2, 8, 1, 6], n = a.length, p = a[n - 1], fr = [];
    let i = 0;
    fr.push(F(arr(a, { idx: 1, st: { [n - 1]: 'cur' }, ptr: ptrs({ i }) }), `Pivot = the last item, <b>${p}</b>. Boundary i: everything left of it is smaller than ${p}. Scan with j.`));
    for (let j = 0; j < n - 1; j++) {
      if (a[j] < p) {
        const sw = i !== j, was = a[i];
        [a[i], a[j]] = [a[j], a[i]];
        fr.push(F(arr(a, { idx: 1, st: { [n - 1]: 'cur', [i]: 'new' }, ptr: ptrs({ i, j }) }), `${a[i]} < ${p}: ${sw ? `swap it with ${was} at the boundary` : 'it is already at the boundary'}, then i moves right.`));
        i++;
      } else fr.push(F(arr(a, { idx: 1, st: { [n - 1]: 'cur', [j]: 'cmp' }, ptr: ptrs({ i, j }) }), `${a[j]} > ${p}: leave it.`));
    }
    [a[i], a[n - 1]] = [a[n - 1], a[i]];
    fr.push(F(arr(a, { idx: 1, st: { [i]: 'ok' }, ptr: ptrs({ i }) }), `Finally swap the pivot into the boundary spot: <b>${a.join(' ')}</b>. ${p} is in its final place; quick sort now sorts each side.`));
    return fr;
  };

  A.stable = () => [
    F(boxes('before', ['Amy 80', 'Ben 90', 'Cal 80']), 'Sort by score. Amy and Cal tie at 80, and Amy comes first.'),
    F(boxes('stable', ['Amy 80', 'Cal 80', 'Ben 90'], ['ok', 'ok', '']), 'A <b>stable</b> sort (insertion, merge) keeps Amy before Cal.'),
    F(boxes('unstable', ['Cal 80', 'Amy 80', 'Ben 90'], ['cur', 'cur', '']), 'An unstable sort (selection, quick, heap) may swap them. Still sorted by score, but the earlier order is lost.')
  ];

  /* Meetings on a time line */
  const tl = (ms, lo, hi, cls, sweep) => {
    const X = (t) => ((t - lo) / (hi - lo)) * 100;
    return `<div class="ek-tl"><div class="in">${ms.map((m, k) => `<div class="row"><div class="bar ${(cls && cls[k]) || ''}" style="left:${X(m[0])}%;width:${X(m[1]) - X(m[0])}%">(${m[0]}, ${m[1]})</div></div>`).join('')}${sweep != null ? `<div class="sweep" style="left:${X(sweep)}%"></div>` : ''}<div class="axis">${Array.from({ length: hi - lo + 1 }, (_, k) => `<span style="left:${X(lo + k)}%">${lo + k}</span>`).join('')}</div></div></div>`;
  };
  A.meetings = () => {
    const ms = [[1, 4], [6, 8], [3, 5]], s = ms.slice().sort((x, y) => x[0] - y[0]);
    return [
      F(tl(ms, 0, 9), 'Can one person attend all of these? Checking every pair works, but costs n(n − 1)/2.'),
      F(tl(s, 0, 9), 'Sort by start time. Now an overlap can only happen between NEIGHBOURS.'),
      F(tl(s, 0, 9, ['cur', 'cmp']), '(3, 5) starts at 3, before (1, 4) ends at 4: 3 < 4, <b>they overlap</b>. Answer: no.'),
      F(tl([[1, 4], [4, 6]], 0, 9, ['ok', 'ok']), 'Compare: (1, 4) then (4, 6) is back-to-back, 4 < 4 is false, so <b>no overlap</b>. Use <, not ≤.')
    ];
  };
  A.rooms = () => {
    const ms = [[1, 4], [3, 5], [6, 8]], ev = [];
    ms.forEach(([s, e]) => { ev.push([s, 1]); ev.push([e, -1]); });
    ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const fr = [F(tl(ms, 0, 9), 'Rooms needed = the most meetings running at once. Sweep through time: +1 at a start, −1 at an end (an end before a start at the same time).')];
    let cur = 0, best = 0;
    ev.forEach(([t, d]) => {
      cur += d; best = Math.max(best, cur);
      const cls = ms.map((m) => (m[0] <= t && t < m[1] ? 'cur' : m[1] <= t ? 'dim' : ''));
      fr.push(F(tl(ms, 0, 9, cls, t), `Time ${t}: ${d > 0 ? 'a meeting starts, +1' : 'a meeting ends, −1'} → <b>${cur}</b> in use. Highest so far: ${best}.`));
    });
    fr.push(F(tl(ms, 0, 9), `The count peaked at <b>${best} rooms</b>.`));
    return fr;
  };

  A.sortfirst = () => {
    const xs = [40, 12, 31, 15, 50], s = xs.slice().sort((a, b) => a - b), fr = [];
    fr.push(F(arr(xs), 'Closest two prices. In this order, the closest pair (12 and 15) are not neighbours, so comparing neighbours now would be wrong.'));
    fr.push(F(arr(s), 'Sort first (O(n log n)). Now the closest pair must be side by side.'));
    let best = Infinity;
    for (let i = 1; i < s.length; i++) { const g = s[i] - s[i - 1]; best = Math.min(best, g); fr.push(F(arr(s, { st: { [i - 1]: 'cmp', [i]: 'cmp' } }), `${s[i]} − ${s[i - 1]} = ${g}. Smallest so far: ${best}.`)); }
    fr.push(F(arr(s, { st: { 0: 'ok', 1: 'ok' } }), `Smallest difference <b>${best}</b> (12 and 15), after only ${s.length - 1} neighbour checks.`));
    return fr;
  };

  const K4 = { nodes: [{ id: 'A', x: 0, y: 0.5 }, { id: 'B', x: 0.5, y: 0 }, { id: 'C', x: 0.5, y: 1 }, { id: 'D', x: 1, y: 0.5 }], edges: [['A', 'B', 1], ['B', 'C', 2], ['A', 'C', 3], ['C', 'D', 4], ['B', 'D', 5]].map(([a, b, w]) => ({ a, b, w })) };
  A.kruskal = () => {
    const fr = [], es = {}, ns = {}, grp = { A: 'A', B: 'B', C: 'C', D: 'D' };
    const find = (x) => (grp[x] === x ? x : find(grp[x]));
    const groups = () => { const g = {}; Object.keys(grp).forEach((x) => { (g[find(x)] = g[find(x)] || []).push(x); }); return Object.values(g).map((a) => `{${a.join(' ')}}`).join(' '); };
    const fig = () => col(graphSvg(K4.nodes, K4.edges, { es: { ...es }, ns: { ...ns }, h: 200 }), `<p class="ek-line">groups: ${groups()}</p>`);
    fr.push(F(fig(), 'Kruskal: sort the edges by cost (1, 2, 3, 4, 5). Take the cheapest edge that joins two DIFFERENT groups.'));
    let total = 0;
    K4.edges.slice().sort((x, y) => x.w - y.w).forEach((e) => {
      const ra = find(e.a), rb = find(e.b), k = e.a + '-' + e.b;
      if (ra !== rb) { grp[ra] = rb; es[k] = 'take'; total += e.w; ns[e.a] = ns[e.b] = 'done'; fr.push(F(fig(), `${e.a}–${e.b} (${e.w}): different groups, <b>take</b> it. Total ${total}.`)); }
      else { es[k] = 'skip'; fr.push(F(fig(), `${e.a}–${e.b} (${e.w}): ${e.a} and ${e.b} are already in the same group, it would close a cycle. <b>Skip</b>.`)); }
    });
    fr.push(F(fig(), `Done: 4 cities, 3 cables, total <b>${total}</b>. Sorting the edges costs O(E log E).`));
    return fr;
  };

  /* ═════ W13 ═════ */
  const gateAnim = () => {
    const xs = [5, 2, 9, 1, 7], k = 2, fr = [];
    let h = [];
    fr.push(F(col(arr(xs), heapSvg([])), `2nd largest of ${xs.join(' ')} with a MIN-heap of size ${k}. Its top, the weakest of the best ${k}, is the gate.`));
    xs.forEach((x, i) => {
      h = S.heapInsert(h, x, true).h;
      const read = arr(xs, { st: Object.fromEntries(xs.map((_, j) => [j, j < i ? 'dim' : j === i ? 'cur' : ''])) });
      if (h.length > k) {
        fr.push(F(col(read, heapSvg(h, { ns: { 0: 'cur' } })), `Read ${x}: the heap now holds ${h.length} numbers, more than ${k}. The top (${h[0]}, the smallest) must leave.`));
        h = S.heapPop(h, true).h;
        fr.push(F(col(read, heapSvg(h, { ns: { 0: 'cmp' } })), `Heap: ${h.slice().sort((a, b) => a - b).join(' and ')}. Gate = ${h[0]}.`));
      } else fr.push(F(col(read, heapSvg(h, { ns: { [h.indexOf(x)]: 'new' } })), `Read ${x}: push it. ${h.length} of ${k} places used.`));
    });
    fr.push(F(col(arr(xs), heapSvg(h, { ns: { 0: 'ok' } })), `The heap holds the 2 largest, ${h.slice().sort((a, b) => a - b).join(' and ')}. Its top, <b>${h[0]}</b>, is the 2nd largest. O(n log k). A max-heap would have ended with 2 and 1.`));
    return fr;
  };
  A.kthlargest = gateAnim;
  A.kthgate = gateAnim;

  A.heapsort = () => {
    const a0 = [5, 2, 9, 1, 7], built = S.buildHeap(a0).h, fr = [];
    fr.push(F(arr(a0), 'Heap sort on 5 2 9 1 7. Step 0: build a max-heap.'));
    fr.push(F(heapFig(built, built.length, { 0: 'cur' }), `Max-heap ${built.join(' ')}. The largest is on top.`));
    const h = built.slice();
    for (let n = h.length; n > 1; n--) {
      fr.push(F(heapFig(h, n, { 0: 'cur', [n - 1]: 'cmp' }), `Swap the top ${h[0]} with the last heap item ${h[n - 1]}. ${h[0]} is then in its final place.`));
      [h[0], h[n - 1]] = [h[n - 1], h[0]];
      const sub = [];
      siftDownFrames(h, 0, n - 1, sub, true);
      fr.push(F(heapFig(h, n - 1, Object.fromEntries(h.map((_, k) => [k, k >= n - 1 ? 'ok' : '']))), `The heap is one shorter; the new top sank: ${h.slice(0, n - 1).join(' ')} | ${h.slice(n - 1).join(' ')}.`));
    }
    fr.push(F(arr(h, { st: Object.fromEntries(h.map((_, k) => [k, 'ok'])) }), `Sorted: <b>${h.join(' ')}</b>. n steps × O(log n), inside the same array, but not stable.`));
    return fr;
  };

  A.alerts = () => {
    const prices = [100, 130, 140, 160], fr = [];
    let h = []; [120, 150, 135].forEach((x) => { h = S.heapInsert(h, x, true).h; });
    fr.push(F(heapSvg(h, { ns: { 0: 'cur' } }), 'Alerts at 120, 150, 135 in a min-heap: the lowest level is on top. If the top is not ready, nobody is.'));
    prices.forEach((p) => {
      for (;;) {
        if (!h.length) { fr.push(F(heapSvg(h), `Price ${p}: the heap is empty.`)); break; }
        if (h[0] <= p) { const t = h[0]; fr.push(F(heapSvg(h, { ns: { 0: 'ok' } }), `Price ${p}: top ${t} ≤ ${p}, <b>send alert ${t}</b> and remove it. Look at the new top again.`)); h = S.heapPop(h, true).h; }
        else { fr.push(F(heapSvg(h, { ns: { 0: 'cmp' } }), `Price ${p}: top ${h[0]} > ${p}: stop after one look.`)); break; }
      }
    });
    fr.push(F(heapSvg(h), 'Every alert was sent exactly when the price reached its level, with only a look at the top each time.'));
    return fr;
  };

  A.laststone = () => {
    const r = S.lastStone([5, 2, 9, 1, 7]), fr = [F(boxes('stones', [9, 7, 5, 2, 1]), 'Stones 5 2 9 1 7 in a max-heap (shown heaviest first). Each turn: smash the two heaviest.')];
    r.rows.forEach(([two, back, after]) => { const left = after === 'empty' ? [] : after.split(' '); fr.push(F(boxes('stones', left), `Smash ${two}: ${back === 'nothing' ? 'equal, both are gone' : `${back} goes back into the heap`}.`)); });
    fr.push(F(boxes('stones', []), `Nothing is left: answer <b>${r.left}</b>. Each turn costs O(log n).`));
    return fr;
  };

  const CRS = { nodes: [{ id: 'P', x: 0, y: 0 }, { id: 'DS', x: 0.5, y: 0 }, { id: 'DB', x: 1, y: 0 }, { id: 'M', x: 0, y: 1 }, { id: 'AL', x: 0.6, y: 1 }], edges: [['P', 'DS'], ['DS', 'DB'], ['DS', 'AL'], ['M', 'AL']] };
  const kahnAnim = (G, note0) => {
    const ids = G.nodes.map((n) => n.id), indeg = {}, fr = [], ns = {}, es = {}, q = [], out = [];
    ids.forEach((i) => { indeg[i] = 0; }); G.edges.forEach(([, b]) => { indeg[b]++; });
    ids.forEach((i) => { if (!indeg[i]) { q.push(i); ns[i] = 'seen'; } });
    const E = G.edges.map(([a, b]) => ({ a, b }));
    const fig = () => col(graphSvg(G.nodes, E, { directed: true, ns: { ...ns }, es: { ...es }, nl: { ...indeg }, h: 200 }), boxes('ready queue', q), boxes('order', out));
    fr.push(F(fig(), note0));
    while (q.length) {
      const u = q.shift(); out.push(u);
      Object.keys(ns).forEach((k) => { if (ns[k] === 'cur') ns[k] = 'done'; }); ns[u] = 'cur';
      const freed = [];
      G.edges.filter(([a]) => a === u).forEach(([, b]) => { indeg[b]--; es[u + '-' + b] = 'dim'; if (!indeg[b]) { q.push(b); ns[b] = 'seen'; freed.push(b); } });
      const waits = G.edges.filter(([a, b]) => a === u && indeg[b] > 0).map(([, b]) => b);
      fr.push(F(fig(), `Take <b>${u}</b>; remove its arrows. ${freed.length ? `Now ready: ${freed.join(', ')}.` : 'Nothing new is ready.'}${waits.length ? ` ${waits.join(', ')} still wait${waits.length === 1 ? 's' : ''}.` : ''}`));
    }
    Object.keys(ns).forEach((k) => { if (ns[k] === 'cur') ns[k] = 'done'; });
    const left = ids.filter((i) => !out.includes(i));
    left.forEach((i) => { ns[i] = 'dim'; });
    fr.push(F(fig(), left.length ? `The queue is empty but ${left.join(', ')} ${left.length === 1 ? 'is' : 'are'} left: they wait on each other in a cycle, so <b>no order exists</b>.` : `Topological order: <b>${out.join(', ')}</b>. Every arrow points forward. O(V + E).`));
    return fr;
  };
  A.topo = () => kahnAnim(CRS, 'An arrow means "must come before". The small number is each course\'s in-degree (arrows coming in). In-degree 0 = ready: P and M join the queue.');
  A.ready = A.topo;
  A.cycle = () => kahnAnim({ nodes: [{ id: 'A', x: 0, y: 0.5 }, { id: 'B', x: 0.4, y: 0 }, { id: 'C', x: 0.8, y: 0 }, { id: 'D', x: 0.6, y: 1 }, { id: 'E', x: 1, y: 0.75 }], edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B'], ['D', 'E']] }, 'B → C → D → B is a cycle, and E needs D. Only A has in-degree 0.');

  /* ═════ W14 hashing ═════ */
  A.chaining = () => {
    const m = 7, keys = [14, 23, 9, 30, 11, 18], t = Array.from({ length: m }, () => []), fr = [];
    const fig = (slot, newK) => col(...t.map((ch, i) => boxes(`slot ${i}`, ch, ch.map((k) => (k === newK ? 'new' : i === slot ? 'cur' : '')), '→')));
    fr.push(F(fig(), `Hashing with chaining, m = ${m}: key k goes to slot k mod ${m}, at the END of that slot's list.`));
    keys.forEach((k) => { const s = k % m; t[s].push(k); fr.push(F(fig(s, k), `${k} mod ${m} = ${s}: append ${k} to slot ${s}${t[s].length > 1 ? ` (a collision: the chain is now ${t[s].length} long)` : ''}.`)); });
    fr.push(F(fig(), 'A search hashes the key and walks only that one chain. Short chains (low load factor) keep it close to O(1).'));
    return fr;
  };
  A.probing = () => {
    const m = 7, keys = [10, 17, 24, 5, 12], t = Array(m).fill(null), fr = [];
    fr.push(F(arr(t, { idx: 1 }), `Linear probing, m = ${m}: try slot k mod ${m}; if it is taken, try the next one (wrapping around).`));
    keys.forEach((k) => {
      let s = k % m; const tried = [];
      while (t[s] != null) { tried.push(s); s = (s + 1) % m; }
      t[s] = k;
      fr.push(F(arr(t, { idx: 1, st: { ...Object.fromEntries(tried.map((x) => [x, 'cmp'])), [s]: 'new' } }), `${k} mod ${m} = ${k % m}. ${tried.length ? `Slot${tried.length > 1 ? 's' : ''} ${tried.join(', ')} taken, so it lands in slot <b>${s}</b>.` : `Slot ${s} is free.`}`));
    });
    return fr;
  };
  A.deletion = () => {
    const t = [12, null, null, 10, 17, 24, 5], fr = [];
    fr.push(F(arr(t, { idx: 1 }), 'After inserting 10, 17, 24, 5, 12 with linear probing (m = 7). 24 is home at 3 but sits in 5.'));
    const bad = t.slice(); bad[4] = null;
    fr.push(F(arr(bad, { idx: 1, st: { 3: 'cmp', 4: 'cur' } }), 'Delete 17 by simply EMPTYING slot 4. Now search 24: slot 3 holds 10, slot 4 is empty → stop: "not found". <b>Wrong</b>, 24 is in slot 5.'));
    const ok = t.slice(); ok[4] = 'DEL';
    fr.push(F(arr(ok, { idx: 1, st: { 4: 'dim' } }), 'Instead, mark slot 4 as DELETED (a tombstone).'));
    fr.push(F(arr(ok, { idx: 1, st: { 3: 'cmp', 4: 'cmp', 5: 'ok' } }), 'Search 24: slot 3 holds 10, slot 4 is DELETED → keep going, slot 5 holds 24: <b>found</b>. A new insert may reuse the tombstone.'));
    return fr;
  };
  A.twosum = () => {
    const a = [5, 1, 9, 6, 4], target = 10, seen = {}, fr = [];
    const fig = (i, st) => col(arr(a, { idx: 1, st, ptr: ptrs({ i }) }), boxes('seen', Object.keys(seen).map((k) => `${k}@${seen[k]}`)));
    fr.push(F(fig(-1, {}), `Two numbers that add up to ${target}, in one pass. For each number, ask the hash map: have I seen ${target} − x?`));
    for (let i = 0; i < a.length; i++) {
      const need = target - a[i];
      if (seen[need] != null) { fr.push(F(fig(i, { [i]: 'ok', [seen[need]]: 'ok' }), `${a[i]}: need ${need}, and ${need} was seen at index ${seen[need]}. <b>Answer: indexes ${seen[need]} and ${i}</b>. O(n).`)); break; }
      fr.push(F(fig(i, { [i]: 'cur' }), `${a[i]}: need ${need}, not seen yet. Remember ${a[i]} at index ${i}.`));
      seen[a[i]] = i;
    }
    return fr;
  };
  A.window = () => {
    const s = 'xabbacd'.split(''), last = {}, fr = [];
    let L = 0, best = 0;
    fr.push(F(arr(s, { idx: 1 }), 'Longest stretch with no repeated letter. Grow the window on the right; when a letter repeats INSIDE it, move the left edge just past the earlier copy.'));
    for (let R = 0; R < s.length; R++) {
      const c = s[R]; let note = '';
      if (last[c] != null && last[c] >= L) { note = `${c} was seen at ${last[c]}, inside the window: L jumps to ${last[c] + 1}. `; L = last[c] + 1; }
      last[c] = R; best = Math.max(best, R - L + 1);
      fr.push(F(arr(s, { idx: 1, ptr: ptrs({ L, R }), st: Object.fromEntries(s.map((_, k) => [k, k >= L && k <= R ? (k === R ? 'cur' : 'cmp') : 'dim'])) }), `${note}Window ${s.slice(L, R + 1).join('')}: length ${R - L + 1}. Best so far: ${best}.`));
    }
    fr.push(F(arr(s, { idx: 1 }), `Longest: <b>${best}</b>. Each letter enters and leaves the window once: O(n).`));
    return fr;
  };

  pack.topics.forEach((t) => { if (A[t.id]) t.anim = A[t.id]; });
  window.DS_ANIM = A;
})();
