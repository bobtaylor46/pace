/* EXAMLAB // DISCRETE MATH · animations for the LEARN section.
 * Each entry plays one class-slide example step by step: anim() → [{ fig, note }]. Values come from the pack's own
 * helpers (window.DM), so the frames and the drills agree. window.DM_ANIM_ENDS holds the answer each animation must
 * end on (checked by tools/check-dm.mjs). */
(function () {
  'use strict';
  const D = window.DM, EK = window.EK, esc = EK.esc;
  const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'dm');
  if (!pack || !D) return;
  const F = (fig, note) => ({ fig, note });
  const boxes = (label, items, cls) => `<div class="ek-boxes"><label>${esc(label)}</label>${items.map((x, i) => `<b class="${(cls && cls[i]) || ''}">${esc(x)}</b>`).join('')}</div>`;
  const col = (...p) => `<div class="ek-stack">${p.filter(Boolean).join('')}</div>`;
  const A = {}, ENDS = {};
  const keysOf = (t) => D.pre(t).map((x) => x.k);
  const st = (nodes, cls) => { const o = {}; nodes.forEach((x) => { o[x.k] = cls; }); return o; };

  /* ═════ 3.1 ═════ */
  A.dmbottom = () => {
    const tr = (h, cur) => { const t = D.perfect(h); return D.treeSvg(t, { ns: cur ? st([t], 'cur') : {} }); };
    return [
      F(tr(0), 'Class example: perfect binary trees. V(n) = the number of vertices when every leaf is at depth n. V(0) = 1: a single root.'),
      F(tr(1, true), 'A perfect tree is one root joining two smaller perfect trees. Bottom-up: V(1) = 2V(0) + 1 = 2(1) + 1 = <b>3</b>.'),
      F(tr(2, true), 'V(2) = 2V(1) + 1 = 2(3) + 1 = <b>7</b>.'),
      F(tr(3, true), 'V(3) = 2V(2) + 1 = 2(7) + 1 = <b>15</b>.'),
      F(boxes('top-down', ['V(3)', '= 2V(2) + 1', '= 2(2V(1) + 1) + 1', '= 2(2(2V(0) + 1) + 1) + 1', '= 15'], ['', '', '', '', 'ok']), 'Top-down: unfold V(3) with the rule until only V(0) = 1 is left: 2(2(2(1) + 1) + 1) + 1 = 15.'),
      F(boxes('pattern', ['1', '3', '7', '15', '…'], ['ok', 'ok', 'ok', 'ok', '']), 'Unfolding fully: V(i) = 2ⁱ + 2ⁱ⁻¹ + … + 2 + 1, so <b>V(n) = 2ⁿ⁺¹ − 1</b>.')
    ];
  };
  ENDS.dmbottom = 'V(n) = 2ⁿ⁺¹ − 1';

  A.dmtopdown = () => {
    const out = [];
    const ids = ['1', '2', '3', '4', '5'];
    let E = 0;
    for (let n = 1; n <= 5; n++) {
      const v = ids.slice(0, n), pos = n === 1 ? [{ id: '1', x: 0.5, y: 0.5 }] : EK.ring(v), edges = [], es = {};
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { edges.push({ a: v[i], b: v[j] }); if (j === n - 1) es[v[i] + '-' + v[j]] = 'take'; }
      const ns = {}; if (n > 1) ns[v[n - 1]] = 'cur';
      E += n - 1;
      out.push(F(EK.graphSvg(pos, edges, { ns, es, w: 300, h: 200 }), n === 1 ? 'Class example: Kₙ has one edge between every pair of vertices. K₁ is a single vertex: E(1) = 0.' : `Kₙ is Kₙ₋₁ plus a new vertex joined to all ${n - 1} old ones: E(${n}) = E(${n - 1}) + ${n} − 1 = <b>${E}</b>.`));
    }
    out.push(F(boxes('top-down', ['E(5)', '= E(4) + 4', '= E(3) + 3 + 4', '= E(1) + 1 + 2 + 3 + 4', '= 10'], ['', '', '', '', 'ok']), 'Top-down shows the structure: E(5) = 0 + 1 + 2 + 3 + 4 = <b>10</b>, and in general E(n) = n(n − 1)/2.'));
    return out;
  };
  ENDS.dmtopdown = 'E(5) = 0 + 1 + 2 + 3 + 4 = <b>10</b>';

  const squares = (i) => { const n = Math.pow(2, i), S = 120; let g = ''; for (let j = 1; j < n; j++) { const x = ((S * j) / n).toFixed(1); g += `<line x1="${x}" y1="0" x2="${x}" y2="${S}"/><line x1="0" y1="${x}" x2="${S}" y2="${x}"/>`; } return `<svg class="ek-svg dm-sq" viewBox="-2 -2 124 124" role="img" aria-label="square q${i}"><rect x="0" y="0" width="${S}" height="${S}"/>${g}</svg>`; };
  A.dmmodel = () => [
    F(squares(0), 'Class preview: q₀ is one square region. The next square draws a "+" inside every region of the previous one.'),
    F(squares(1), 'q₁: the "+" splits the one region into 4. S(q₁) = 4.'),
    F(squares(2), 'q₂: every one of the 4 regions gets a "+": 3 new regions each, 4 + 3·4 = <b>16</b>.'),
    F(squares(3), 'q₃: 16 + 3·16 = <b>64</b>. Each step adds 3S(qᵢ₋₁) to the S(qᵢ₋₁) already there.'),
    F(boxes('S(qᵢ)', ['1', '4', '16', '64', '256'], ['ok', 'ok', 'ok', 'ok', 'new']), 'Recurrence: <b>S(qᵢ) = 4S(qᵢ₋₁)</b> with S(q₀) = 1, so S(q₄) = 256.')
  ];
  ENDS.dmmodel = 'S(qᵢ) = 4S(qᵢ₋₁)';

  A.dmfib = () => {
    const f = [1, 1, 2, 3, 5, 8, 13], out = [];
    for (let k = 1; k <= 7; k++) {
      const sh = f.slice(0, k), stt = {}; stt[k - 1] = 'new'; if (k > 2) { stt[k - 2] = 'cmp'; stt[k - 3] = 'cmp'; }
      out.push(F(EK.arr(sh, { st: stt, idx: true, base: 1, label: 'F(n)' }), k <= 2 ? `F(${k}) = 1: the base case${k === 1 ? ' (one new pair of rabbits)' : 's (the pair is not productive yet)'}.` : `F(${k}) = F(${k - 1}) + F(${k - 2}) = ${f[k - 2]} + ${f[k - 3]} = <b>${f[k - 1]}</b>: last month's pairs plus a new pair from each pair two months old.`));
    }
    out.push(F(EK.arr(f, { idx: true, base: 1, label: 'F(n)' }), 'The first seven Fibonacci numbers: 1, 1, 2, 3, 5, 8, <b>13</b>.'));
    return out;
  };
  ENDS.dmfib = '1, 1, 2, 3, 5, 8, <b>13</b>';

  /* ═════ 3.2 ═════ */
  A.dmclosed = () => {
    const rows = []; let T = 0; const out = [];
    for (let n = 1; n <= 5; n++) {
      T += n; const t = (n * n + n) / 2;
      rows.push([String(n), `T(${n}) = ${n > 1 ? `T(${n - 1}) + ${n} = ` : ''}${T}`, `(${n}² + ${n})/2 = ${t}`, T === t ? '✓' : '✗']);
      out.push(F(EK.table(['n', 'recurrence T(n)', 'closed form t(n)', ''], rows.slice()), n === 1 ? 'Triangular numbers: T(1) = 1, T(n) = T(n − 1) + n; guess t(n) = (n² + n)/2.' : `n = ${n}: both give ${T}.`));
    }
    out.push(F(EK.table(['n', 'recurrence T(n)', 'closed form t(n)', ''], rows), 'Same sequence so far: <b>1, 3, 6, 10, 15</b>. Matching terms is only evidence; the next step (substitution and induction) shows WHY they always agree.'));
    return out;
  };
  ENDS.dmclosed = '1, 3, 6, 10, 15';

  A.dmsubst = () => [
    F(boxes('t(n)', ['(n² + n)/2'], ['cur']), 'Activity 3.2.1: t(n) = (n² + n)/2. Write t(n − 1) in terms of n.'),
    F(boxes('t(n − 1)', ['((n − 1)² + (n − 1))/2'], ['cur']), 'Replace every n by (n − 1), keeping the brackets.'),
    F(boxes('expand', ['(n² − 2n + 1 + n − 1)/2', '= (n² − n)/2'], ['', 'ok']), '(n − 1)² = n² − 2n + 1. Simplify: t(n − 1) = <b>(n² − n)/2</b>.'),
    F(boxes('add n', ['(n² − n)/2 + 2n/2', '= (n² + n)/2'], ['', 'ok']), 't(n − 1) + n = (n² − n)/2 + 2n/2 = (n² + n)/2: exactly the formula for t(n).'),
    F(boxes('compare', ['t(1) = 1 = T(1)', 't(n) = t(n − 1) + n'], ['ok', 'ok']), 'Same base value, same rule as T(n) = T(n − 1) + n: <b>t(n − 1) + n = (n² + n)/2 = t(n)</b>.')
  ];
  ENDS.dmsubst = 't(n − 1) + n = (n² + n)/2 = t(n)';

  A.dmindsteps = () => {
    const { rows } = D.proofRows(D.IND[0]), notes = [
      'Base case: check the first value. t(1) = (1² + 1)/2 = 1 = T(1).',
      'Inductive hypothesis: assume the claim ONE step back, for some k > 1: T(k − 1) = t(k − 1).',
      'Inductive step: start from the recurrence relation, T(k) = T(k − 1) + k.',
      'Use the hypothesis to swap T(k − 1) for t(k − 1).',
      'Now plug in the closed-form formula for t at k − 1.',
      'Algebra: (k² − 2k + 1 + k − 1)/2 + 2k/2 = (k² + k)/2.',
      'That is t(k). So, by induction, <b>T(n) = t(n) for all n ≥ 1</b>.'
    ];
    return rows.map((_, i) => { const s = {}; s[i] = 'cur'; for (let j = 0; j < i; j++) s[j] = 'ok'; return F(D.proofBox(rows.slice(0, i + 1), s), notes[i]); });
  };
  ENDS.dmindsteps = 'T(n) = t(n) for all n ≥ 1';

  /* ═════ 3.3 ═════ */
  A.dmsetmem = () => [
    F(D.defBox(['B. 3 ∈ S.', 'R. If x ∈ S, then x + 3 ∈ S and x + 7 ∈ S.']), 'Class example: a recursively defined set of integers.'),
    F(boxes('step 1', ['3', '→ 6', '→ 10'], ['ok', 'new', 'new']), 'Bottom-up: 3 ∈ S, so 3 + 3 = 6 and 3 + 7 = 10 are in S.'),
    F(boxes('step 2', ['6 → 9, 13', '10 → 13, 17'], ['new', 'new']), 'From 6: 9 and 13. From 10: 13 and 17.'),
    F(boxes('top-down', ['20?', '= 17 + 3', '= 13 + 7'], ['cur', '', '']), 'Top-down: is 20 in S? Only if 17 or 13 is in S.'),
    F(boxes('top-down', ['17 = 10 + 7', '13 = 6 + 7', '10 = 3 + 7', '6 = 3 + 3'], ['', '', 'ok', 'ok']), 'Keep subtracting 3 or 7 until you hit the base case 3.'),
    F(boxes('chain', ['3', '10', '13', '20'], ['ok', 'ok', 'ok', 'ok']), '3 → 10 → 13 → 20, so <b>20 ∈ S</b> (20 = 3 + 1·3 + 2·7).')
  ];
  ENDS.dmsetmem = '20 ∈ S';

  A.dmstrings = () => {
    const L = D.revLines('ABC');
    return [
      F(boxes('rule', ['λᴿ = λ', '(ra)ᴿ = a·rᴿ'], ['', 'cur']), 'Reversal is defined recursively: peel the last symbol a and put it in front of the reverse of the rest.'),
      F(boxes('step', [L[0], '= ' + L[1]], ['', 'new']), '(ABC)ᴿ: r = AB, a = C → C(AB)ᴿ.'),
      F(boxes('step', [L[1], '= ' + L[2]], ['', 'new']), '(AB)ᴿ: r = A, a = B → B(A)ᴿ.'),
      F(boxes('done', [L.join(' = ')], ['ok']), '(A)ᴿ = A (r = λ). So <b>(ABC)ᴿ = CBA</b>.'),
      F(boxes('palindromes', ['ABA = A·B·A', 'AA = A·λ·A', 'AAAA = AA·λ·AA'], ['ok', 'ok', 'ok']), 'Palindromes: λ, any symbol, and yxy for palindromes x, y. Each splits as y x y, as in class.')
    ];
  };
  ENDS.dmstrings = 'splits as y x y';

  A.dmbtree = () => {
    const n = D.node, t = n('A', n('B', n('D'), n('E', n('H'))), n('C', n('F'), n('G')));
    const all = D.pre(t), sub = (r) => D.pre(r), lv = all.filter((x) => !x.l && !x.r);
    const dimExcept = (keep, cls) => { const o = {}; all.forEach((x) => { o[x.k] = keep.includes(x) ? cls : 'dim'; }); return o; };
    return [
      F(D.treeSvg(t), 'A binary tree is empty, a single vertex, or a root r joined to two binary trees T₁ and T₂.'),
      F(D.treeSvg(t, { ns: st([t], 'cur') }), 'The root v = A (level 0).'),
      F(D.treeSvg(t, { ns: dimExcept(sub(t.l), 'cur') }), 'Left subtree T₁, with root v₁ = B. Its own subtrees: {D} and the tree at E.'),
      F(D.treeSvg(t, { ns: dimExcept(sub(t.r), 'cur') }), 'Right subtree T₂, with root v₂ = C, and subtrees {F} and {G}.'),
      F(D.treeSvg(t, { ns: st(lv, 'done') }), `Leaves (both subtrees empty): ${lv.map((x) => x.v).join(', ')}. H is at level 3.`),
      F(D.treeSvg(t, { ns: st([t.l.r], 'cur') }), 'E has exactly one child, so this tree is <b>not full</b> (and so not perfect: perfect = full with all leaves on one level).')
    ];
  };
  ENDS.dmbtree = 'not full';

  /* ═════ 3.4 ═════ */
  A.dmkoch = () => [
    F(D.kochSvg(1, 'K(1)'), 'K(1): an equilateral triangle with sides of length 1. Perimeter 3.'),
    F(D.kochSvg(2, 'K(2)'), 'K(2): every segment becomes 4 segments of 1/3 the length. Perimeter 3·(4/3) = <b>4</b>.'),
    F(D.kochSvg(3, 'K(3)'), 'K(3): 48 segments of length 1/9. Perimeter 3·(4/3)² = <b>16/3</b>.'),
    F(D.kochSvg(4, 'K(4)'), 'K(4): 192 segments of length 1/27. Perimeter 3·(4/3)³ = <b>64/9</b>; the limit is the Koch snowflake.'),
    F(boxes('proof', ['base: 3 = 3·(4/3)⁰', 'IH: K(k − 1) has 3·(4/3)ᵏ⁻²', 'step: × 4/3'], ['ok', '', 'cur']), 'Induction on n: each level multiplies the total length by 4/3, so the perimeter of K(n) is <b>3·(4/3)ⁿ⁻¹</b>.')
  ];
  ENDS.dmkoch = '3·(4/3)ⁿ⁻¹';

  A.dmsetprop = () => [
    F(D.defBox(['B. 4 ∈ X.', 'R. If x ∈ X, then x² + 6 ∈ X.']), 'Class example: a recursively defined set. Prove every element of X is even.'),
    F(boxes('X', ['4', '4² + 6 = 22', '22² + 6 = 490', '…'], ['ok', 'new', 'new', '']), 'Elements: 4, 22, 490, … All even so far, but that is not yet a proof.'),
    F(boxes('base', ['4 = 2·2'], ['ok']), 'Base case: 4 is even.'),
    F(boxes('hypothesis', ['x ∈ X is even', 'x = 2a'], ['cur', 'cur']), 'Inductive hypothesis: some given x ∈ X is even, so x = 2a for an integer a.'),
    F(boxes('step', ['x² + 6', '= (2a)² + 6', '= 4a² + 6', '= 2(2a² + 3)'], ['', '', '', 'ok']), 'Inductive step: the rule makes x² + 6 = <b>2(2a² + 3)</b>, which is even. So by induction every element of X is even.')
  ];
  ENDS.dmsetprop = '2(2a² + 3)';

  A.dmparity = () => {
    const nodes = [{ id: 'a', x: 0.1, y: 0.8 }, { id: 'b', x: 0.5, y: 0.1 }, { id: 'c', x: 0.9, y: 0.8 }, { id: 'd', x: 0.5, y: 0.55 }];
    const e0 = [{ a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'a', b: 'c' }, { a: 'b', b: 'd' }];
    const n1 = nodes.concat([{ id: 'x', x: 0.5, y: 0.8 }]), e1 = [{ a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'a', b: 'x' }, { a: 'x', b: 'c' }, { a: 'b', b: 'd' }];
    return [
      F(EK.graphSvg(nodes, e0, { w: 280, h: 180 }), 'Class preview: c(G) = |V| − |E|. Here |V| = 4, |E| = 4, so c(G) = 0.'),
      F(EK.graphSvg(nodes, e0, { w: 280, h: 180, es: { 'a-c': 'cur' } }), 'Pick an edge (a–c) and add a new vertex in its middle.'),
      F(EK.graphSvg(n1, e1, { w: 280, h: 180, ns: { x: 'cur' }, es: { 'a-x': 'take', 'x-c': 'take' } }), 'The edge a–c becomes a–x and x–c: one new vertex AND one new edge.'),
      F(boxes('count', ['|V| + 1', '|E| + 1', 'c(G′) = c(G)'], ['', '', 'ok']), '(|V| + 1) − (|E| + 1) = |V| − |E|: the operation <b>preserves c</b>. That is the big idea of induction: the base case has the property, and every step preserves it.')
    ];
  };
  ENDS.dmparity = 'preserves c';

  A.dmstruct = () => {
    const L = [[[0, 40], [240, 112]], [[92, 0], [148, 150]], [[0, 132], [212, 0]]], out = [F(D.mapSvg([], 0, -1), 'Line maps: B. a blank rectangle; R. an existing line map with a new line drawn all the way across. Claim: every line map can be two-coloured.')];
    out.push(F(D.mapSvg([], 0, -1), 'Base case: a blank rectangle is one region, trivially two-coloured.'));
    for (let i = 0; i < L.length; i++) {
      out.push(F(D.mapSvg(L.slice(0, i + 1), i, i), `Draw line ${i + 1}. The regions it cuts now have same-coloured neighbours across it.`));
      out.push(F(D.mapSvg(L.slice(0, i + 1), i + 1, i), 'Reverse the colours on ONE side of the new line. Each side is still correct, and regions along the line now differ.'));
    }
    out[out.length - 1].note += ' So by structural induction every line map is <b>two-colourable</b>.';
    return out;
  };
  ENDS.dmstruct = 'two-colourable';

  /* ═════ 3.5 ═════ */
  A.dmlist = () => {
    const L = [3, 1, 4, 2], lines = ['Sum(3, 1, 4, 2)', '= Sum(3, 1, 4) + 2', '= Sum(3, 1) + 4 + 2', '= Sum(3) + 1 + 4 + 2', '= 3 + 1 + 4 + 2', '= 10'];
    const why = ['', '(R): the list is L′, 2', '(R) again', '(R) again', '(B): Sum(3) = 3', ''];
    return [F(EK.arr(L, { label: 'L' }), 'Class example: Sum(x) = x (B); Sum(L′, x) = Sum(L′) + x (R). Evaluate Sum(3, 1, 4, 2) top-down.')].concat(lines.slice(1).map((_, i) => F(boxes('top-down', lines.slice(0, i + 2), lines.slice(0, i + 2).map((x, j) => (j === i + 1 ? 'new' : ''))), i === lines.length - 2 ? 'So <b>Sum(3, 1, 4, 2) = 10</b>, and induction on n proves Sum always gives x₁ + … + xₙ.' : `${why[i + 1]}.`)));
  };
  ENDS.dmlist = 'Sum(3, 1, 4, 2) = 10';

  const WORDS7 = ['zork', 'snork', 'gork', 'fork', 'pork', 'cork', 'bork'];
  A.dmbst = () => {
    const s = WORDS7.slice().sort(), t = D.bstOf(s), mid = (a) => a[(a.length - 1) >> 1];
    return [
      F(EK.arr(WORDS7, { label: 'words' }), 'Activity 3.5.1: put zork, snork, gork, fork, pork, cork, bork into a BST shaped like a perfect tree with 7 vertices.'),
      F(EK.arr(s, { label: 'sorted', st: { 3: 'cur' } }), 'Sort them. The root must have 3 words on each side: the middle word, gork.'),
      F(D.treeSvg(t, { ns: Object.assign(st(D.pre(t), 'dim'), st([t], 'cur')) }), `Root: ${t.v}. Everything smaller goes left, everything larger right.`),
      F(D.treeSvg(t, { ns: Object.assign(st(D.pre(t), 'dim'), st([t], 'done'), st([t.l, t.r], 'cur')) }), `Each half does the same: ${mid(s.slice(0, 3))} is the middle of ${s.slice(0, 3).join(', ')}; ${mid(s.slice(4))} the middle of ${s.slice(4).join(', ')}.`),
      F(D.treeSvg(t, { ns: st(D.pre(t), 'done') }), `The leaves get what is left. Smallest (${s[0]}) is the leftmost vertex, largest (${s[6]}) the rightmost. Root: <b>${t.v}</b>.`)
    ];
  };
  ENDS.dmbst = 'Root: <b>gork</b>';

  A.dmtrav = () => {
    const t = D.bstOf(WORDS7.slice().sort()), order = D.ino(t), out = [F(D.treeSvg(t), 'InOrder(T): B1 empty → "", B2 a single node r → "r", R → InOrder(T₁), r, InOrder(T₂).')];
    order.forEach((x, i) => {
      const ns = Object.assign(st(order.slice(0, i), 'done'), st([x], 'cur'));
      out.push(F(col(D.treeSvg(t, { ns }), EK.arr(order.slice(0, i + 1).map((y) => y.v), { label: 'listing', st: { [i]: 'new' } })), i === 0 ? `Go left as far as possible before listing anything: ${x.v} comes first.` : x === t ? `The whole left subtree is done, so now the root ${x.v}, then the right subtree.` : `Next: ${x.v}.`));
    });
    out[out.length - 1].note = `In-order lists a BST in sorted order: <b>${order.map((x) => x.v).join(', ')}</b>.`;
    return out;
  };
  ENDS.dmtrav = 'bork, cork, fork, gork, pork, snork, zork';

  A.dmarith = () => {
    const n = D.node, t = n('×', n('÷', n('+', n(3), n(2)), n('−', n(12), n(3))), n('+', n(6), n(4)));
    const tag = {}, out = [F(D.treeSvg(t), 'Class example: [(3 + 2)/(12 − 3)]·(6 + 4) as a tree. Numbers are leaves; each operator joins its two operands.')];
    D.post(t).filter((x) => x.l).forEach((x) => {
      const a = D.evalT(x.l), b = D.evalT(x.r), v = D.evalT(x), show = (y) => (Number.isInteger(y) ? String(y) : D.fr(Math.round(y * 9), 9));
      tag[x.k] = '= ' + show(v);
      out.push(F(D.treeSvg(t, { ns: Object.assign(st([x], 'cur'), st([x.l, x.r], 'done')), tag: Object.assign({}, tag) }), `Post-order: both children are known (${show(a)} and ${show(b)}), so ${show(a)} ${x.v} ${show(b)} = <b>${show(v)}</b>.`));
    });
    out.push(F(col(D.treeSvg(t, { tag }), EK.arr(D.post(t).map((x) => x.v), { label: 'post-order' })), 'Post-order is reverse Polish notation, the order a calculator evaluates in. Value: <b>50/9</b>.'));
    return out;
  };
  ENDS.dmarith = '50/9';

  A.dmrecfun = () => {
    const n = D.node, t = n('A', n('B', n('D'), n('E', n('G'))), n('C', null, n('F')));
    const tag = {}, out = [F(D.treeSvg(t), 'Activity 3.5.3: height of a binary tree. h(a single vertex) = 0; h(T) = 1 + max(h(T₁), h(T₂)).')];
    D.post(t).forEach((x) => {
      const h = D.height(x); tag[x.k] = 'h=' + h;
      const kids = [x.l, x.r].filter(Boolean);
      out.push(F(D.treeSvg(t, { ns: Object.assign(st([x], 'cur'), st(kids, 'done')), tag: Object.assign({}, tag) }), kids.length ? `${x.v}: 1 + max(${kids.map((k) => 'h(' + k.v + ') = ' + D.height(k)).join(', ')}) = <b>${h}</b>.` : `${x.v} is a single vertex: h = 0 (base case).`));
    });
    out[out.length - 1].note += ' So <b>h(T) = 3</b>: the deepest leaf (G) is 3 edges below the root.';
    return out;
  };
  ENDS.dmrecfun = 'h(T) = 3';

  pack.topics.forEach((t) => { if (A[t.id]) t.anim = A[t.id]; });
  window.DM_ANIM = A;
  window.DM_ANIM_ENDS = ENDS;
})();
