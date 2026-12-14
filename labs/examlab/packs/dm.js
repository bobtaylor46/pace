/* EXAMLAB // DISCRETE MATH (DM) · Chapter 3, Recursive Thinking: 3.1 recurrence relations, 3.2 closed forms and
 * induction, 3.3 recursive definitions, 3.4 proof by induction, 3.5 recursive data structures.
 * Every topic = a short lesson + gen(d): a fresh question at difficulty d (0–100). Answers are computed
 * (sequences, set membership, tree functions, residues), never typed in. Shared helpers are on window.DM for the
 * animations (packs/dm-anim.js) and the checks (tools/check-dm.mjs). */
(function () {
  'use strict';
  const { int, pick, chance, shuffle, sample, tier, lerp, esc } = window.EK;
  const topics = [];
  const T = (t) => topics.push(t);

  /* ── numbers and formulas ── */
  const N = (x) => (x < 0 ? '−' + Math.abs(x) : String(x));
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', n: 'ⁿ', k: 'ᵏ', '+': '⁺', '-': '⁻', '−': '⁻' };
  const sup = (s) => String(s).split('').map((c) => SUP[c] || c).join('');
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const fr = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); p /= g; q /= g; return q === 1 ? N(p) : `${N(p)}/${q}`; };
  /* poly([[coef, power], ...]) → "3n² − 2n + 1" */
  const poly = (terms, v) => {
    const x = v || 'n';
    let s = '';
    terms.filter(([c]) => c !== 0).forEach(([c, p], i) => {
      const a = Math.abs(c), body = p === 0 ? String(a) : (a === 1 ? '' : a) + x + (p > 1 ? sup(p) : '');
      s += i === 0 ? (c < 0 ? '−' : '') + body : (c < 0 ? ' − ' : ' + ') + body;
    });
    return s || '0';
  };
  const lin = (p, q, v) => poly([[p, 1], [q, 0]], v);
  const pm = (x) => (x === 0 ? '' : (x < 0 ? ' − ' : ' + ') + Math.abs(x));
  /* 3 distinct wrong answers: the listed ones first, then more(i) until there are enough. */
  const fill = (a, w, more) => {
    const out = [], A = String(a);
    const add = (x) => { if (x == null) return; const s = String(x); if (s !== A && !out.includes(s) && !/NaN|Infinity|undefined/.test(s)) out.push(s); };
    w.forEach(add);
    for (let i = 0; out.length < 3 && i < 80; i++) add(more(i));
    return out;
  };
  const STEP = [1, -1, 2, -2, 3, 5, -3, 10, 7, -5, 4, -4];
  const near = (a) => (i) => N(a + STEP[i % STEP.length] * (1 + Math.floor(i / STEP.length)));
  const bank = (items) => () => { const [q, a, w, why] = pick(items); return { q, a, w: shuffle(w).slice(0, 3), why }; };
  const defBox = (lines) => `<div class="dm-def">${lines.map((l) => `<p>${l}</p>`).join('')}</div>`;
  const proofBox = (rows, st) => `<ol class="dm-proof">${rows.map(([e, r], i) => `<li class="${(st && st[i]) || ''}"><b>${e}</b>${r ? `<i>${r}</i>` : ''}</li>`).join('')}</ol>`;

  /* ── binary trees: node {v, l, r, k}. k is a unique key for highlight states. ── */
  let KEY = 0;
  const node = (v, l, r) => ({ v, l: l || null, r: r || null, k: 'n' + KEY++ });
  const randShape = (n) => (n <= 0 ? null : (() => { const L = int(0, n - 1); return node('', randShape(L), randShape(n - 1 - L)); })());
  const randFull = (m) => (m <= 0 ? node('') : (() => { const a = int(0, m - 1); return node('', randFull(a), randFull(m - 1 - a)); })());
  const perfect = (h) => (h < 0 ? null : node('', perfect(h - 1), perfect(h - 1)));
  const bfs = (t) => { const out = [], q = t ? [t] : []; while (q.length) { const x = q.shift(); out.push(x); if (x.l) q.push(x.l); if (x.r) q.push(x.r); } return out; };
  const letters = (t) => { bfs(t).forEach((x, i) => { x.v = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]; }); return t; };
  const pre = (t) => (t ? [t, ...pre(t.l), ...pre(t.r)] : []);
  const ino = (t) => (t ? [...ino(t.l), t, ...ino(t.r)] : []);
  const post = (t) => (t ? [...post(t.l), ...post(t.r), t] : []);
  const size = (t) => (t ? 1 + size(t.l) + size(t.r) : 0);
  const leaves = (t) => (!t ? 0 : !t.l && !t.r ? 1 : leaves(t.l) + leaves(t.r));
  const height = (t) => (!t ? -1 : 1 + Math.max(height(t.l), height(t.r)));
  const isFull = (t) => !t || ((!t.l) === (!t.r) && isFull(t.l) && isFull(t.r));
  const isPerfect = (t) => isFull(t) && (() => { const lv = new Set(); (function w(x, d) { if (!x) return; if (!x.l && !x.r) lv.add(d); w(x.l, d + 1); w(x.r, d + 1); })(t, 0); return lv.size === 1; })();
  const levelOf = (t, target) => { let out = -1; (function w(x, d) { if (!x) return; if (x === target) out = d; w(x.l, d + 1); w(x.r, d + 1); })(t, 0); return out; };
  const spine = (t) => (t ? 1 + spine(t.l) : 0);
  const twoKids = (t) => (t ? (t.l && t.r ? 1 : 0) + twoKids(t.l) + twoKids(t.r) : 0);
  /* Sorted keys → the perfect-shaped BST (the middle key at the root, recursively). */
  const bstOf = (sorted) => (sorted.length ? node(sorted[(sorted.length - 1) >> 1], bstOf(sorted.slice(0, (sorted.length - 1) >> 1)), bstOf(sorted.slice(((sorted.length - 1) >> 1) + 1))) : null);
  const bstInsert = (keys) => { let root = null; keys.forEach((x) => { const n = node(x); if (!root) { root = n; return; } let c = root; for (;;) { if (x < c.v) { if (!c.l) { c.l = n; break; } c = c.l; } else { if (!c.r) { c.r = n; break; } c = c.r; } } }); return root; };
  /* Tree drawing with room for word labels. opt.ns {key: state}, opt.tag {key: small text above}. */
  const treeSvg = (root, opt) => {
    const o = opt || {}, ns = o.ns || {}, tag = o.tag || {};
    const nodes = [];
    let i = 0, depth = 0;
    (function walk(n, d) { if (!n) return; walk(n.l, d + 1); n._x = i++; n._d = d; depth = Math.max(depth, d); nodes.push(n); walk(n.r, d + 1); })(root, 0);
    const lw = Math.max(1, ...nodes.map((n) => String(n.v).length)), bw = Math.max(30, lw * 8 + 14), gap = bw + 8;
    const W = Math.max(180, (i + 1) * gap), H = (depth + 1) * 56 + 22, X = (n) => (n._x + 1) * (W / (i + 1)), Y = (n) => 28 + n._d * 56;
    let edges = '';
    nodes.forEach((n) => [n.l, n.r].forEach((c) => { if (c) edges += `<line class="ek-edge" x1="${X(n).toFixed(1)}" y1="${Y(n)}" x2="${X(c).toFixed(1)}" y2="${Y(c)}"/>`; }));
    const g = nodes.map((n) => {
      const x = X(n), y = Y(n), round = bw <= 30;
      const shape = round ? `<circle class="ek-node" cx="${x.toFixed(1)}" cy="${y}" r="15"/>` : `<rect class="ek-node" x="${(x - bw / 2).toFixed(1)}" y="${y - 14}" width="${bw}" height="28" rx="14"/>`;
      return `<g class="ek-g ${ns[n.k] || ''}">${shape}<text class="ek-nlabel" x="${x.toFixed(1)}" y="${y + 4.5}">${esc(n.v)}</text>${tag[n.k] != null ? `<text class="ek-ntag" text-anchor="middle" x="${x.toFixed(1)}" y="${y - 19}">${esc(tag[n.k])}</text>` : ''}</g>`;
    }).join('');
    return `<svg class="ek-svg ek-tree dm-tree" viewBox="0 0 ${W.toFixed(0)} ${H}" style="max-width:${Math.round(W * 1.15)}px" role="img" aria-label="binary tree">${edges}${g}</svg>`;
  };

  /* ── Koch snowflake and line maps ── */
  const kochPts = (n) => {
    let P = [[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]];
    for (let lv = 1; lv < n; lv++) {
      const Q = [];
      P.forEach((a, i) => {
        const b = P[(i + 1) % P.length], dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3;
        const p1 = [a[0] + dx, a[1] + dy], p3 = [a[0] + 2 * dx, a[1] + 2 * dy];
        const c = Math.cos(-Math.PI / 3), s = Math.sin(-Math.PI / 3);
        Q.push(a, p1, [p1[0] + dx * c - dy * s, p1[1] + dx * s + dy * c], p3);
      });
      P = Q;
    }
    return P;
  };
  const kochSvg = (n, label) => {
    const P = kochPts(n), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), sc = 150 / Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0);
    const d = 'M' + P.map((p) => `${(14 + (p[0] - x0) * sc).toFixed(1)} ${(14 + (p[1] - y0) * sc).toFixed(1)}`).join(' L') + ' Z';
    return `<svg class="ek-svg dm-koch" viewBox="0 0 178 ${(28 + (Math.max(...ys) - y0) * sc).toFixed(0)}" role="img" aria-label="Koch snowflake level ${n}"><path d="${d}"/>${label ? `<text class="ek-ntag" x="4" y="12">${esc(label)}</text>` : ''}</svg>`;
  };
  const clipHalf = (poly2, a, b) => {
    const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const out = [];
    poly2.forEach((P, i) => {
      const Q = poly2[(i + 1) % poly2.length], sp = side(P), sq = side(Q);
      if (sp >= 0) out.push(P);
      if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
    });
    return out;
  };
  /* A line map 240×150: lines [[x1,y1],[x2,y2]] crossing the rectangle. The first `flipped` lines have had one side's
     colours reversed (even–odd fill of their half-planes = the two-colouring); `cur` marks the line just drawn. */
  const mapSvg = (lines, flipped, cur) => {
    const W = 240, H = 150, R = [[0, 0], [W, 0], [W, H], [0, H]];
    const halves = lines.slice(0, flipped).map(([a, b]) => clipHalf(R, a, b)).filter((p) => p.length > 2);
    const d = halves.map((p) => 'M' + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L') + ' Z').join(' ');
    return `<svg class="ek-svg dm-map" viewBox="-4 -4 ${W + 8} ${H + 8}" role="img" aria-label="line map"><rect class="dm-map-bg" x="0" y="0" width="${W}" height="${H}"/>${d ? `<path class="dm-map-b" fill-rule="evenodd" d="${d}"/>` : ''}${lines.map(([a, b], i) => `<line class="dm-map-l${i === cur ? ' cur' : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`).join('')}<rect class="dm-map-edge" x="0" y="0" width="${W}" height="${H}"/></svg>`;
  };

  const units = [
    { id: 'r1', name: 'RECURRENCE RELATIONS', week: '3.1' },
    { id: 'r2', name: 'CLOSED FORMS AND INDUCTION', week: '3.2' },
    { id: 'r3', name: 'RECURSIVE DEFINITIONS', week: '3.3' },
    { id: 'r4', name: 'PROOF BY INDUCTION', week: '3.4' },
    { id: 'r5', name: 'RECURSIVE DATA STRUCTURES', week: '3.5' }
  ];

  /* ═════════════ 3.1 RECURRENCE RELATIONS ═════════════ */
  /* A random recurrence: base value(s) + a rule. seq(m) fills s[start..m]. */
  const recFam = (d) => {
    const t = tier(d, 4), k = pick([['add', 'mul'], ['add', 'lin', 'aff'], ['lin', 'aff', 'mul'], ['two', 'aff', 'lin']][t]);
    let start = 1, base, f, txt;
    if (k === 'add') { const b = int(1, 9), c = pick([2, 3, 4, 5, -2, -3]); base = [b]; f = (s, n) => s[n - 1] + c; txt = `a(1) = ${b}, a(n) = a(n − 1)${pm(c)} for n &gt; 1`; }
    else if (k === 'lin') { const b = int(1, 5), p = pick([2, 3, 4, 6]), q = pick([-6, -3, -1, 0, 1, 2]); base = [b]; f = (s, n) => s[n - 1] + p * n + q; txt = `a(1) = ${b}, a(n) = a(n − 1) + ${lin(p, q)} for n &gt; 1`; }
    else if (k === 'mul') { start = 0; const b = int(1, 5), r = pick([2, 3, -2]); base = [b]; f = (s, n) => r * s[n - 1]; txt = `a(0) = ${b}, a(n) = ${N(r)}·a(n − 1) for n &gt; 0`; }
    else if (k === 'aff') { start = 0; const b = int(1, 3), r = pick([2, 3]), c = pick([1, 2, -1, 3]); base = [b]; f = (s, n) => r * s[n - 1] + c; txt = `a(0) = ${b}, a(n) = ${r}·a(n − 1)${pm(c)} for n &gt; 0`; }
    else { const a1 = int(1, 4), a2 = int(1, 5), p = pick([1, 2]), q = pick([1, 2, 3]); base = [a1, a2]; f = (s, n) => p * s[n - 1] + q * s[n - 2]; txt = `a(1) = ${a1}, a(2) = ${a2}, a(n) = ${p === 1 ? '' : p + '·'}a(n − 1) + ${q === 1 ? '' : q + '·'}a(n − 2) for n &gt; 2`; }
    const seq = (m) => { const s = []; base.forEach((v, i) => { s[start + i] = v; }); for (let n = start + base.length; n <= m; n++) s[n] = f(s, n); return s; };
    return { k, start, txt, seq };
  };

  T({
    id: 'dmbottom', unit: 'r1', name: 'Evaluating a recurrence bottom-up',
    lesson: { idea: 'A recurrence relation gives a starting value (the base case) and a rule that builds each term from the previous one(s), e.g. P(1) = 1, P(n) = 2 + P(n − 1): the odd numbers.', how: ['Bottom-up: start at the base case and apply the rule upward: P(1) = 1, P(2) = 3, P(3) = 5, …', 'Top-down: start from the term you want and unfold the rule until you reach the base case.', 'Bottom-up shows you the sequence; top-down shows the structure.'], trap: 'Watch where the index starts. If the base case is a(0), then a(4) is the FIFTH term, four steps away.' },
    gen(d) {
      const F = recFam(d), n = F.start + (F.k === 'two' ? lerp(d, 3, 6) : lerp(d, 3, 6)), s = F.seq(n + 1), a = s[n];
      const chain = s.map((v, i) => (v == null ? null : `a(${i}) = ${N(v)}`)).filter((x) => x).slice(0, n - F.start + 1).join(', ');
      return { q: `${F.txt}. Find a(${n}).`, a: N(a), w: fill(N(a), [N(s[n - 1]), N(s[n + 1]), N(a + s[n - 1])], near(a)), why: `Bottom-up: ${chain}.` };
    }
  });

  T({
    id: 'dmtopdown', unit: 'r1', name: 'Unfolding a recurrence top-down',
    lesson: { idea: 'Top-down evaluation rewrites the term you want with the rule, again and again, until only the base case is left. What remains shows the structure of the answer.', how: ['E(5) = E(4) + 4 = E(3) + 3 + 4 = E(2) + 2 + 3 + 4 = E(1) + 1 + 2 + 3 + 4.', 'Stop when you reach the base case, then substitute its value: 0 + 1 + 2 + 3 + 4 = 10.', 'For a rule like V(n) = 2V(n − 1) + 1 the unfolding nests: 2(2(2(1) + 1) + 1) + 1.'], trap: 'Each unfolding uses the rule at a SMALLER n: E(4) brings in 4 − 1 = 3, not 4 again.' },
    gen(d) {
      if (tier(d, 3) >= 1 && chance(0.45)) {
        const b = int(1, 3), r = pick([2, 3]), c = pick([1, 2, 3]), n = lerp(d, 2, 4);
        const nest = (k) => (k === 0 ? `${b}` : `${r}(${nest(k - 1)}) + ${c}`);
        const nestIn = (k) => (k === 0 ? `${b}` : `${r}(${nestIn(k - 1)} + ${c})`);
        let v = b; for (let i = 0; i < n; i++) v = r * v + c;
        return { q: `V(0) = ${b}, V(n) = ${r}V(n − 1) + ${c} for n &gt; 0. Unfold V(${n}) top-down down to the base case. Which expression do you get?`, a: nest(n), w: fill(nest(n), [nest(n - 1), nest(n + 1), nestIn(n)], () => null), why: `Each step replaces V(k) by ${r}V(k − 1) + ${c}; after ${n} steps only V(0) = ${b} is left: ${nest(n)} = ${v}.` };
      }
      const fams = [
        { nm: 'E', b: 1, v0: 0, g: (n) => n - 1, txt: 'E(1) = 0, E(n) = E(n − 1) + n − 1' },
        { nm: 'T', b: 1, v0: 1, g: (n) => n, txt: 'T(1) = 1, T(n) = T(n − 1) + n' },
        { nm: 'S', b: 1, v0: 1, g: (n) => 2 * n - 1, txt: 'S(1) = 1, S(n) = S(n − 1) + 2n − 1' },
        { nm: 'H', b: 1, v0: 1, g: (n) => 6 * n - 6, txt: 'H(1) = 1, H(n) = H(n − 1) + 6n − 6' }
      ];
      const p = int(2, 5), q = int(1 - p, 3), v0 = int(0, 5);
      fams.push({ nm: 'a', b: 1, v0, g: (n) => p * n + q, txt: `a(1) = ${v0}, a(n) = a(n − 1) + ${lin(p, q)}` });
      const F = pick(fams), n = lerp(d, 4, 7);
      const sum = (lo, hi) => [F.v0, ...Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => F.g(lo + i))].map(N).join(' + ');
      let tot = F.v0; for (let i = 2; i <= n; i++) tot += F.g(i);
      return { q: `${F.txt} for n &gt; 1. Unfold ${F.nm}(${n}) top-down to the base case. Which sum do you get?`, a: sum(2, n), w: fill(sum(2, n), [sum(2, n - 1), sum(1, n), sum(1, n - 1), sum(3, n + 1)], () => null), why: `${F.nm}(${n}) = ${F.nm}(${n - 1}) + ${N(F.g(n))} = ${F.nm}(${n - 2}) + ${N(F.g(n - 1))} + ${N(F.g(n))} = … = ${F.nm}(1) + ${sum(2, n).split(' + ').slice(1).join(' + ')} = ${N(tot)}.` };
    }
  });

  T({
    id: 'dmmodel', unit: 'r1', name: 'Modeling with recurrence relations',
    lesson: { idea: 'When an object contains smaller copies of itself (a tree, a graph, a growing pattern, a bank balance), describe the n-th one in terms of the (n − 1)-th: that is a recurrence relation.', how: ['Say what the base case is (the smallest object and its count).', 'Ask: going from step n − 1 to step n, what is added or multiplied?', 'Write it as a rule, then check it on the first few terms you can count.'], trap: 'A percentage raise multiplies (S(n) = 1.1·S(n − 1)); a fixed raise adds (S(n) = S(n − 1) + 200).' },
    gen(d) {
      const numeric = tier(d, 3) >= 1 && chance(0.5);
      const sc = pick([
        () => {
          const S = pick([1000, 1500, 2000, 2500]), p = pick([5, 10, 20]), m = (100 + p) / 100;
          if (!numeric) return { q: `Laura's starting salary is $${S} a month, with a ${p}% raise every month. Which recurrence gives her salary S(n) in month n?`, a: `S(1) = ${S}, S(n) = ${m}·S(n − 1)`, w: [`S(1) = ${S}, S(n) = S(n − 1) + ${p}`, `S(1) = ${S}, S(n) = ${p / 100}·S(n − 1)`, `S(1) = ${S}, S(n) = S(n − 1) + ${m}`], why: `A ${p}% raise adds ${p / 100}·S(n − 1) to S(n − 1): S(n) = ${m}·S(n − 1).` };
          const k = int(3, 5), money = (x) => '$' + (Math.round(x * 100) / 100).toFixed(2).replace(/\.00$/, '');
          const v = S * Math.pow(m, k - 1);
          return { q: `Laura's starting salary is $${S} a month, with a ${p}% raise every month. What is her salary in month ${k}?`, a: money(v), w: [money(S * Math.pow(m, k)), money(S + (k - 1) * S * p / 100), money(S * Math.pow(m, k - 2))], why: `S(1) = ${S}, S(n) = ${m}·S(n − 1), so S(${k}) = ${S}·${m}${sup(k - 1)} = ${money(v)}.` };
        },
        () => {
          const e = int(8, 12), A = Math.pow(2, e), h = numeric ? pick([1, 2, 3]) : 1;
          if (!numeric) return { q: `A sample of ${A} atoms has a half-life of 1 hour. Which recurrence gives A(n), the atoms left after n hours?`, a: `A(0) = ${A}, A(n) = A(n − 1)/2`, w: [`A(0) = ${A}, A(n) = A(n − 1) − 2`, `A(0) = ${A}, A(n) = 2A(n − 1)`, `A(0) = ${A / 2}, A(n) = A(n − 1)/2`], why: 'Each hour the sample loses half its mass: A(n) = A(n − 1)/2, starting from the full sample at n = 0.' };
          return { q: `A sample of ${A} atoms has a half-life of ${h} hour${h > 1 ? 's' : ''}. How long until a single atom remains?`, a: `${e * h} hours`, w: [`${(e - 1) * h} hours`, `${(e + 1) * h} hours`, `${A / 2} hours`], why: `${A} = 2${sup(e)}, so it takes ${e} halvings, each ${h} hour${h > 1 ? 's' : ''}: ${e * h} hours.` };
        },
        () => {
          const g = pick([2, 3]), sym = g === 2 ? '"+"' : '"#"', f = g * g;
          if (!numeric) return { q: `Square q₀ is one region. q(i) is made by drawing a ${sym} inside every region of q(i − 1), which splits each region into ${f}. Which recurrence counts the regions S(qᵢ)?`, a: `S(q₀) = 1, S(qᵢ) = ${f}S(qᵢ₋₁)`, w: [`S(q₀) = 1, S(qᵢ) = S(qᵢ₋₁) + ${f}`, `S(q₀) = 1, S(qᵢ) = S(qᵢ₋₁) + ${f - 1}`, `S(q₀) = 1, S(qᵢ) = ${f - 1}S(qᵢ₋₁)`], why: `Every region becomes ${f}: ${f - 1}·S(qᵢ₋₁) regions are added to the S(qᵢ₋₁) already there, ${f}·S(qᵢ₋₁) in all.` };
          const k = int(2, 5);
          return { q: `Square q₀ is one region; each step draws a ${sym} inside every region (each region becomes ${f}). How many regions does q${k > 9 ? k : '₀₁₂₃₄₅'[k]} have?`, a: N(Math.pow(f, k)), w: [N(Math.pow(f, k - 1)), N(1 + k * (f - 1)), N(Math.pow(f, k + 1))], why: `S(qᵢ) = ${f}S(qᵢ₋₁) with S(q₀) = 1 gives ${f}${sup(k)} = ${Math.pow(f, k)}.` };
        },
        () => {
          const which = pick(['tri', 'kn', 'tree', 'odd']), k = int(4, 7);
          const D = {
            tri: { q: 'T(n) is the number of circles in a triangle with n circles on each side', a: 'T(1) = 1, T(n) = T(n − 1) + n', w: ['T(1) = 1, T(n) = T(n − 1) + n − 1', 'T(1) = 1, T(n) = 2T(n − 1)', 'T(1) = 1, T(n) = T(n − 1) + 3'], v: (n) => (n * (n + 1)) / 2, why: 'A triangle of side n is the triangle of side n − 1 plus a new row of n circles.' },
            kn: { q: 'E(n) is the number of edges of the complete graph Kₙ', a: 'E(1) = 0, E(n) = E(n − 1) + n − 1', w: ['E(1) = 0, E(n) = E(n − 1) + n', 'E(1) = 1, E(n) = 2E(n − 1)', 'E(1) = 0, E(n) = E(n − 1) + 2'], v: (n) => (n * (n - 1)) / 2, why: 'Kₙ is Kₙ₋₁ plus one new vertex joined to the n − 1 old ones: n − 1 new edges.' },
            tree: { q: 'V(n) is the number of vertices of a perfect binary tree whose leaves are at depth n', a: 'V(0) = 1, V(n) = 2V(n − 1) + 1', w: ['V(0) = 1, V(n) = 2V(n − 1)', 'V(0) = 1, V(n) = V(n − 1) + 2', 'V(0) = 1, V(n) = V(n − 1) + 2ⁿ⁺¹'], v: (n) => Math.pow(2, n + 1) - 1, why: 'A perfect tree is a root joining two perfect trees one level shorter: 2V(n − 1) + 1.' },
            odd: { q: 'S(i) is the sum of the first i odd numbers (1, 1 + 3, 1 + 3 + 5, …)', a: 'S(1) = 1, S(i) = S(i − 1) + 2i − 1', w: ['S(1) = 1, S(i) = S(i − 1) + 2i + 1', 'S(1) = 1, S(i) = S(i − 1) + 2', 'S(1) = 1, S(i) = 2S(i − 1) + 1'], v: (n) => n * n, why: 'The i-th odd number is 2i − 1; S(i) adds it to S(i − 1).' }
          }[which];
          const nm = D.a[0];
          if (!numeric) return { q: `${D.q}. Which recurrence relation describes it?`, a: D.a, w: D.w, why: D.why };
          const v = D.v(k);
          return { q: `${D.q}: ${D.a}. Find ${nm}(${k}).`, a: N(v), w: [N(D.v(k - 1)), N(D.v(k + 1)), N(v + k)], why: `${D.why} Bottom-up: ${Array.from({ length: 5 }, (_, i) => k - 4 + i).filter((i) => i >= (nm === 'V' ? 0 : 1)).map((i) => `${nm}(${i}) = ${D.v(i)}`).join(', ')}.` };
        }
      ])();
      return { q: sc.q, a: sc.a, w: fill(sc.a, sc.w, (i) => (/^\d+$/.test(sc.a) ? near(+sc.a)(i) : null)), why: sc.why };
    }
  });

  T({
    id: 'dmfib', unit: 'r1', name: 'Fibonacci-type recurrences',
    lesson: { idea: 'The Fibonacci numbers need TWO previous terms: F(1) = 1, F(2) = 1, F(n) = F(n − 1) + F(n − 2) for n > 2. They count Fibonacci\'s rabbit pairs and show up in pine cones and sunflowers.', how: ['A second-order recurrence needs two base values.', 'Bottom-up: keep the last two terms and add them: 1, 1, 2, 3, 5, 8, 13, …', 'Change the base values or the coefficients and you get a new sequence with the same method.'], trap: 'F(n) is not the sum of all earlier terms: only the last two.' },
    gen(d) {
      const t = tier(d, 3);
      let a1 = 1, a2 = 1, p = 1, q = 1, nm = 'F';
      if (t >= 1 && chance(0.6)) { a1 = int(1, 4); a2 = int(a1, a1 + 4); nm = 'G'; }
      if (t >= 2 && chance(0.5)) { p = pick([1, 2]); q = pick([2, 3]); nm = 'G'; }
      const rule = `${nm}(n) = ${p === 1 ? '' : p}${nm}(n − 1) + ${q === 1 ? '' : q}${nm}(n − 2)`;
      const s = [0, a1, a2]; for (let n = 3; n <= 12; n++) s[n] = p * s[n - 1] + q * s[n - 2];
      if (t === 0 && chance(0.4)) {
        const show = (arr) => arr.join(', ');
        return { q: `F(1) = 1, F(2) = 1, F(n) = F(n − 1) + F(n − 2) for n &gt; 2. Which are the first seven terms?`, a: show(s.slice(1, 8)), w: [show(s.slice(2, 9)), show([0, 1, 1, 2, 3, 5, 8]), show([1, 1, 2, 4, 8, 16, 32]), show([1, 2, 3, 5, 8, 13, 21])], why: 'Each term is the sum of the two before it: 1, 1, 2, 3, 5, 8, 13.' };
      }
      const n = t === 0 ? int(5, 9) : int(6, 10), a = s[n], sumAll = s.slice(1, n + 1).reduce((x, y) => x + y, 0);
      return { q: `${nm}(1) = ${a1}, ${nm}(2) = ${a2}, ${rule} for n &gt; 2. Find ${nm}(${n}).`, a: N(a), w: fill(N(a), [N(s[n - 1]), N(s[n + 1]), N(sumAll)], near(a)), why: `Bottom-up: ${s.slice(1, n + 1).join(', ')}. So ${nm}(${n}) = ${a}.` };
    }
  });

  /* ═════════════ 3.2 CLOSED FORMS AND INDUCTION ═════════════ */
  /* Recurrence families with their closed form and "trap" formulas (most agree with the base case only). */
  const closedFam = () => pick([
    () => { const b = int(1, 9), c = pick([2, 3, 4, 5, 7]); return { rec: `a(1) = ${b}, a(n) = a(n − 1) + ${c}`, start: 1, f: (n) => c * n + b - c, s: lin(c, b - c), pool: [[(n) => c * n + b, lin(c, b)], [(n) => (c + 1) * n + b - c - 1, lin(c + 1, b - c - 1)], [(n) => b * n + c - b, lin(b, c - b)], [(n) => c * n + b + c, lin(c, b + c)]] }; },
    () => { const b = int(1, 9), c = pick([2, 3, 4, 5]); return { rec: `a(0) = ${b}, a(n) = a(n − 1) + ${c}`, start: 0, f: (n) => c * n + b, s: lin(c, b), pool: [[(n) => c * n + b - c, lin(c, b - c)], [(n) => (c + 1) * n + b, lin(c + 1, b)], [(n) => b * n + c, lin(b, c)], [(n) => c * (n + 1) + b, lin(c, b + c)]] }; },
    () => { const b = int(1, 5), r = pick([2, 3, 5]), B = b === 1 ? '' : b + '·'; return { rec: `a(0) = ${b}, a(n) = ${r}·a(n − 1)`, start: 0, f: (n) => b * Math.pow(r, n), s: `${B}${r}ⁿ`, pool: [[(n) => b * Math.pow(r, n - 1), `${B}${r}ⁿ⁻¹`], [(n) => r * Math.pow(b, n), `${r}·${b}ⁿ`], [(n) => Math.pow(r, n) + b - 1, b - 1 ? `${r}ⁿ + ${b - 1}` : `${r}ⁿ`], [(n) => b * r * n + b, lin(b * r, b)]] }; },
    () => { const b = pick([1, 1, 2, 3]), c = pick([1, 1, 2, 3]), K = b + c, KK = K === 1 ? '' : K + '·'; return { rec: `a(0) = ${b}, a(n) = 2a(n − 1) + ${c}`, start: 0, f: (n) => K * Math.pow(2, n) - c, s: `${KK}2ⁿ − ${c}`, pool: [[(n) => b * Math.pow(2, n) + c * n, `${b === 1 ? '' : b + '·'}2ⁿ + ${c === 1 ? '' : c}n`], [(n) => K * Math.pow(2, n + 1) - c, `${KK}2ⁿ⁺¹ − ${c}`], [(n) => K * Math.pow(2, n) - c * n - c, `${KK}2ⁿ − ${c === 1 ? '' : c}n − ${c}`], [(n) => Math.pow(2, n + 1) + b - 2, b === 1 ? '2ⁿ⁺¹ − 1' : b === 2 ? '2ⁿ⁺¹' : `2ⁿ⁺¹ + ${b - 2}`]] }; },
    () => { const b = pick([1, 1, 2, 4]), e = b - 1; const tail = e ? ` + ${e}` : ''; return { rec: `a(1) = ${b}, a(n) = a(n − 1) + n`, start: 1, f: (n) => (n * n + n) / 2 + e, s: `(n² + n)/2${tail}`, pool: [[(n) => (n * n - n) / 2 + b, `(n² − n)/2 + ${b}`], [(n) => n * n + e, `n²${tail}`], [(n) => (n * n + n) / 2 + b, `(n² + n)/2 + ${b}`], [(n) => n * b, b === 1 ? 'n' : `${b}n`]] }; },
    () => ({ rec: 'a(1) = 1, a(n) = a(n − 1) + 2n − 1', start: 1, f: (n) => n * n, s: 'n²', pool: [[(n) => 2 * n - 1, '2n − 1'], [(n) => n * n + n - 1, 'n² + n − 1'], [(n) => (n * n + n) / 2, '(n² + n)/2'], [(n) => Math.pow(2, n) - 1, '2ⁿ − 1']] }),
    () => ({ rec: 'a(1) = 0, a(n) = a(n − 1) + n − 1', start: 1, f: (n) => (n * n - n) / 2, s: '(n² − n)/2', pool: [[(n) => n - 1, 'n − 1'], [(n) => (n * n + n) / 2 - 1, '(n² + n)/2 − 1'], [(n) => n * n - 1, 'n² − 1'], [(n) => Math.pow(2, n - 1) - 1, '2ⁿ⁻¹ − 1']] }),
    () => ({ rec: 'a(0) = 1, a(n) = 2a(n − 1) + 1', start: 0, f: (n) => Math.pow(2, n + 1) - 1, s: '2ⁿ⁺¹ − 1', pool: [[(n) => Math.pow(2, n), '2ⁿ'], [(n) => 2 * n + 1, '2n + 1'], [(n) => Math.pow(2, n + 1) + 1, '2ⁿ⁺¹ + 1'], [(n) => n * n + n + 1, 'n² + n + 1']] })
  ])();
  const recVals = (F, m) => { const out = []; for (let n = F.start; n <= F.start + m; n++) out.push(F.f(n)); return out; };

  T({
    id: 'dmclosed', unit: 'r2', name: 'Closed-form solutions',
    lesson: { idea: 'A closed-form solution computes the n-th term directly, without the previous ones: the triangular numbers T(1) = 1, T(n) = T(n − 1) + n have t(n) = (n² + n)/2.', how: ['Compute the first few terms of the recurrence (bottom-up).', 'A candidate formula must give the same base value AND satisfy the same rule: f(n) − f(n − 1) must equal what the rule adds.', 'Matching a few terms is evidence; a proof by induction makes it certain.'], trap: 'Many wrong formulas match the base case. Check at least two more terms, or check the rule itself.' },
    gen(d) {
      let F, w;
      for (let tries = 0; tries < 30; tries++) {
        F = closedFam();
        const truth = recVals(F, 7), right = F.s;
        w = F.pool.filter(([f, s]) => s !== right && truth.some((v, i) => Math.abs(f(F.start + i) - v) > 1e-9)).map(([, s]) => s);
        if (w.length >= 3) break;
      }
      const first = recVals(F, 4);
      return { q: `${F.rec} for n &gt; ${F.start}. Which closed-form formula matches it for every n ≥ ${F.start}?`, a: F.s, w: shuffle(w).slice(0, 3), why: `The recurrence gives ${first.join(', ')}, … and ${F.s} gives the same values (base case and every step). The traps match the base case at most: compare the third or fourth term.` };
    }
  });

  T({
    id: 'dmsubst', unit: 'r2', name: 'Substituting n − 1 into a closed form',
    lesson: { idea: 'To see why a closed form matches a recurrence, write t(n − 1) in terms of n, then add the rule\'s term and simplify: you should get back t(n).', how: ['Replace every n in the formula by (n − 1), with brackets.', 'Expand: (n − 1)² = n² − 2n + 1.', 'Class example: t(n) = (n² + n)/2 → t(n − 1) = (n² − n)/2, and t(n − 1) + n = (n² + n)/2 = t(n). So t satisfies T(n) = T(n − 1) + n.'], trap: '(n − 1)² is n² − 2n + 1, not n² − 1. Forgetting the middle term is the classic slip.' },
    gen(d) {
      const den = chance(0.35) ? 2 : 1;
      let A, B, C;
      if (den === 2) { [A, B, C] = pick([[1, 1, 0], [1, -1, 0], [1, 3, 0], [3, 1, 0], [3, -1, 0], [1, 1, 2]]); }
      else { A = pick([1, 2, 3, -1]); B = int(-4, 5); C = int(-3, 6); }
      const P = (a, b, c) => { const s = poly([[a, 2], [b, 1], [c, 0]]); return den === 2 ? `(${s})/2` : s; };
      const t = (n) => (A * n * n + B * n + C) / den;
      if (tier(d, 3) >= 1 && chance(0.55)) {
        // which recurrence: t(n) − t(n − 1) = (2A n − A + B)/den
        const p = (2 * A) / den, q = (B - A) / den;
        if (Number.isInteger(q)) {
          const L = (pp, qq) => poly([[pp, 1], [qq, 0]]), plus = (pp, qq) => { const x = L(pp, qq); return x[0] === '−' ? ' − ' + x.slice(1) : ' + ' + x; };
          const R = (b0, pp, qq) => `t(1) = ${N(b0)}, t(n) = t(n − 1)${plus(pp, qq)}`, ok = R(t(1), p, q);
          return { q: `Let t(n) = ${P(A, B, C)}. Which recurrence relation does t satisfy?`, a: ok, w: fill(ok, [R(t(1), p, (B + A) / den), R(t(1), p, 0), R(t(0), p, q), R(t(1), A, B), R(t(1), p, q - p)], (i) => R(t(1), p, q + 1 + i)), why: `t(n − 1) = ${P(A, B - 2 * A, A - B + C)}. Then t(n) − t(n − 1) = ${L(p, q)}, and t(1) = ${N(t(1))}.` };
        }
      }
      const right = P(A, B - 2 * A, A - B + C);
      return { q: `Let t(n) = ${P(A, B, C)}. Write t(n − 1) in terms of n and simplify.`, a: right, w: fill(right, [P(A, B, C - A - B), P(A, B + 2 * A, A + B + C), P(A, B, C - den), P(A, B - A, C - B)], () => null), why: `t(n − 1) = ${den === 2 ? '(' : ''}${A === 1 ? '' : A === -1 ? '−' : A}(n − 1)²${B ? ` ${B < 0 ? '−' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}(n − 1)` : ''}${C ? ` ${C < 0 ? '−' : '+'} ${Math.abs(C)}` : ''}${den === 2 ? ')/2' : ''}; with (n − 1)² = n² − 2n + 1 this is ${right}.` };
    }
  });

  /* Proof templates: recurrence R, closed form r. Lines of the inductive step with their reasons. */
  const IND = [
    { R: 'T', r: 't', b: 1, rec: 'T(1) = 1, T(n) = T(n − 1) + n', cf: '(n² + n)/2', base: 't(1) = (1² + 1)/2 = 1 = T(1)', s1: 'T(k − 1) + k', s3: '((k − 1)² + (k − 1))/2 + k', alg: '(k² + k)/2' },
    { R: 'S', r: 's', b: 1, rec: 'S(1) = 1, S(n) = S(n − 1) + 2n − 1', cf: 'n²', base: 's(1) = 1² = 1 = S(1)', s1: 'S(k − 1) + 2k − 1', s3: '(k − 1)² + 2k − 1', alg: 'k²' },
    { R: 'Q', r: 'q', b: 0, rec: 'Q(0) = 3, Q(n) = Q(n − 1) + 2', cf: '2n + 3', base: 'q(0) = 2·0 + 3 = 3 = Q(0)', s1: 'Q(k − 1) + 2', s3: '2(k − 1) + 3 + 2', alg: '2k + 3' },
    { R: 'V', r: 'v', b: 0, rec: 'V(0) = 1, V(n) = 2V(n − 1) + 1', cf: '2ⁿ⁺¹ − 1', base: 'v(0) = 2¹ − 1 = 1 = V(0)', s1: '2V(k − 1) + 1', s3: '2(2ᵏ − 1) + 1', alg: '2ᵏ⁺¹ − 1' },
    { R: 'P', r: 'p', b: 1, rec: 'P(1) = 1, P(n) = P(n − 1) + 2', cf: '2n − 1', base: 'p(1) = 2·1 − 1 = 1 = P(1)', s1: 'P(k − 1) + 2', s3: '2(k − 1) − 1 + 2', alg: '2k − 1' },
    { R: 'E', r: 'e', b: 1, rec: 'E(1) = 0, E(n) = E(n − 1) + n − 1', cf: '(n² − n)/2', base: 'e(1) = (1² − 1)/2 = 0 = E(1)', s1: 'E(k − 1) + k − 1', s3: '((k − 1)² − (k − 1))/2 + k − 1', alg: '(k² − k)/2' }
  ];
  const proofRows = (P) => {
    const s2 = P.s1.replace(`${P.R}(k − 1)`, `${P.r}(k − 1)`);
    return {
      s2,
      rows: [
        [`Base case: ${P.base}.`, ''],
        [`Inductive hypothesis: suppose ${P.R}(k − 1) = ${P.r}(k − 1) for some k &gt; ${P.b}.`, ''],
        [`${P.R}(k) = ${P.s1}`, `by the recurrence relation for ${P.R}`],
        [`= ${s2}`, 'by the inductive hypothesis'],
        [`= ${P.s3}`, `using the closed-form formula for ${P.r}`],
        [`= ${P.alg}`, 'by algebra'],
        [`= ${P.r}(k)`, '']
      ]
    };
  };
  const REASONS = (P) => [`by the recurrence relation for ${P.R}`, 'by the inductive hypothesis', `using the closed-form formula for ${P.r}`, 'by algebra', 'by the base case'];

  T({
    id: 'dmindsteps', unit: 'r2', name: 'The steps of a proof by induction',
    lesson: { idea: 'To prove a recurrence R(n) equals a closed form f(n) for all n: check the base case, assume the claim one step back, and prove it at k.', how: ['Base case: verify R(1) = f(1) (or R(0) = f(0)).', 'Inductive hypothesis: suppose R(k − 1) = f(k − 1) for some k > 1.', 'Inductive step: R(k) = [rule applied to R(k − 1)] → replace R(k − 1) by f(k − 1) (hypothesis) → plug in the formula → simplify to f(k).'], trap: 'The hypothesis is about k − 1 and ONE value of k. Assuming "R(k) = f(k) for all k" assumes what you are proving.' },
    gen(d) {
      const P = pick(IND), { s2, rows } = proofRows(P), kind = pick(tier(d, 3) === 0 ? ['why', 'why', 'hyp'] : ['why', 'hyp', 'miss', 'miss']);
      const head = `Claim: ${P.R}(n) = ${P.r}(n) for all n ≥ ${P.b}, where ${P.rec} and ${P.r}(n) = ${P.cf}.`;
      if (kind === 'why') {
        const i = int(2, 5), st = {}; st[i] = 'cur';
        const r2 = rows.map((x, j) => (j === i ? [x[0], '?'] : [x[0], j >= 2 ? x[1] : '']));
        return { q: `${head} Which justification belongs on the highlighted line?`, fig: proofBox(r2, st), a: rows[i][1], w: REASONS(P).filter((x) => x !== rows[i][1]).slice(0, 3), why: `Line by line: the rule for ${P.R}, then the hypothesis replaces ${P.R}(k − 1) with ${P.r}(k − 1), then the formula for ${P.r}, then algebra.` };
      }
      if (kind === 'hyp') {
        const ok = `${P.R}(k − 1) = ${P.r}(k − 1) for some k &gt; ${P.b}`;
        return { q: `${head} What is the inductive hypothesis?`, a: ok, w: [`${P.R}(k) = ${P.r}(k) for every k ≥ ${P.b}`, `${P.R}(k) = ${P.r}(k) for some k &gt; ${P.b}`, `${P.R}(k − 1) = ${P.R}(k) for some k &gt; ${P.b}`], why: 'You assume the claim ONE step back, for one (unspecified) k, and use it to prove the claim at k. Assuming it at k, or for every k, is circular.' };
      }
      const st = { 3: 'cur' }, r2 = rows.map((x, j) => (j === 3 ? ['= ?', x[1]] : [x[0], j >= 2 ? x[1] : '']));
      return { q: `${head} Fill in the missing line.`, fig: proofBox(r2, st), a: s2, w: fill(s2, [P.s1.replace(`${P.R}(k − 1)`, `${P.r}(k)`), P.s1, P.s1.replace(`${P.R}(k − 1)`, `${P.R}(k)`)], () => null), why: `The inductive hypothesis lets you swap ${P.R}(k − 1) for ${P.r}(k − 1) and keep the rest: ${s2}.` };
    }
  });

  T({
    id: 'dmindfacts', unit: 'r2', name: 'Why induction works',
    lesson: { idea: 'Induction builds a chain of implications: the base case is true, and each case implies the next, so every case is true. Like climbing stairs: you can reach the first step, and from any step you can reach the next one.', how: ['Base case: the first domino falls.', 'Inductive step: if domino k − 1 falls, domino k falls.', 'Together: all dominoes fall. Neither half alone proves anything.'], trap: 'Checking many cases is not a proof. A proof needs the general step from k − 1 to k.' },
    gen: bank([
      ['What does the inductive step of a proof establish?', 'If the claim holds for k − 1, it holds for k', ['The claim holds for k = 1', 'The claim holds for every k', 'The claim holds for k − 1'], 'The step is an implication; the base case gets the chain started.'],
      ['Why is the base case needed?', 'Without it the chain of implications never starts', ['It proves the inductive step', 'It is optional if the step is correct', 'It shows the formula is unique'], 'k − 1 ⇒ k for every k says nothing unless some case is actually true.'],
      ['A recurrence and a closed form agree for n = 1, …, 10. What can you conclude?', 'Nothing for sure yet: it is evidence, not a proof', ['They agree for all n', 'They agree for all n ≤ 20', 'The closed form is wrong'], 'Only a proof by induction (or another proof) covers every n.'],
      ['In the textbook figure, induction is compared to…', 'climbing a staircase one step at a time', ['a binary search', 'a loop that never ends', 'a recursive data structure'], 'The inductive step shows you can climb up one stairstep; the base case puts you on the first step.'],
      ['Which statement is a closed-form solution of T(1) = 1, T(n) = T(n − 1) + n?', 't(n) = (n² + n)/2', ['t(n) = t(n − 1) + n', 't(n) = n²', 't(n) = 2n − 1'], 'A closed form gives t(n) directly; t(1) = 1 and t(n − 1) + n = t(n).'],
      ['In the inductive step, where do you use the inductive hypothesis?', 'To replace R(k − 1) with f(k − 1)', ['To check R(1) = f(1)', 'To replace f(k) with R(k)', 'To expand (k − 1)²'], 'The rule writes R(k) in terms of R(k − 1); the hypothesis turns that into f(k − 1).'],
      ['Why are closed-form solutions useful?', 'They compute any term directly, without the earlier terms', ['They are always shorter to write', 'They need no base case', 'They only work for even n'], 'Bottom-up evaluation needs every previous term; a closed form jumps straight to the n-th one.']
    ])
  });

  /* ═════════════ 3.3 RECURSIVE DEFINITIONS ═════════════ */
  const inSet = (a, p, q, n) => { const m = n - a; if (m < 0) return false; for (let i = 0; i * p <= m; i++) if ((m - i * p) % q === 0) return true; return false; };
  const decomp = (a, p, q, n) => { const m = n - a; for (let j = 0; j * q <= m; j++) if ((m - j * q) % p === 0) return [(m - j * q) / p, j]; return null; };

  T({
    id: 'dmsetmem', unit: 'r3', name: 'Recursively defined sets',
    lesson: { idea: 'A recursive definition has a base case (B) and a recursive case (R). A set can be defined this way: B. 3 ∈ S. R. If x ∈ S, then x + 3 and x + 7 are in S.', how: ['Bottom-up: 3 → 6, 10 → 9, 13, 13, 17 → …', 'Top-down: n ∈ S if n − 3 or n − 7 is in S; keep subtracting until you reach 3 (yes) or go below it (no).', 'So n is in S exactly when n = 3 + 3i + 7j for some i, j ≥ 0.'], trap: 'Nothing gets into S except through B and R. Being "close to" an element is not enough.' },
    gen(d) {
      for (let tries = 0; tries < 40; tries++) {
        const a = pick([1, 2, 3, 4, 5]), [p, q] = pick([[3, 7], [2, 5], [3, 5], [4, 7], [5, 8], [3, 8], [4, 9], [2, 7]]), hi = a + lerp(d, 18, 40);
        const nums = []; for (let n = a + 1; n <= hi; n++) nums.push(n);
        const ins = nums.filter((n) => inSet(a, p, q, n)), outs = nums.filter((n) => !inSet(a, p, q, n));
        const not = tier(d, 3) >= 1 && chance(0.5);
        if (ins.length < 3 || outs.length < 3) continue;
        const ans = not ? pick(outs.slice(-6)) : pick(ins.slice(-8)), w = not ? sample(ins.slice(-10), 3) : sample(outs, 3);
        const def = defBox([`B. ${a} ∈ S.`, `R. If x ∈ S, then x + ${p} ∈ S and x + ${q} ∈ S.`]);
        const dd = (n) => { const r = decomp(a, p, q, n); return r ? `${n} = ${a} + ${r[0]}·${p} + ${r[1]}·${q}` : `${n} is not ${a} + ${p}i + ${q}j for any i, j ≥ 0`; };
        return { q: `Which number is ${not ? '<b>NOT</b> ' : ''}in S?`, fig: def, a: N(ans), w: w.map(N), why: `n ∈ S exactly when n = ${a} + ${p}i + ${q}j with i, j ≥ 0. ${not ? `${dd(ans)}, so it never appears. The others can be reached, e.g. ${dd(w[0])}.` : `${dd(ans)}. The others cannot be written that way, e.g. ${dd(w[0])}.`}` };
      }
      return { q: 'Which number is in S (B. 3 ∈ S; R. x ∈ S ⇒ x + 3, x + 7 ∈ S)?', a: '20', w: ['8', '11', '5'], why: '20 = 3 + 1·3 + 2·7.' };
    }
  });

  const revLines = (w) => { const out = [`(${w})ᴿ`]; let done = ''; for (let i = w.length - 1; i >= 1; i--) { done += w[i]; out.push(`${done}(${w.slice(0, i)})ᴿ`); } out.push(w.split('').reverse().join('')); return out; };
  const isPal = (s) => s === s.split('').reverse().join('');

  T({
    id: 'dmstrings', unit: 'r3', name: 'Strings, reversal and palindromes',
    lesson: { idea: 'Strings are recursive too: B1 the empty string λ, B2 any symbol, R the concatenation xy of two strings. Reversal: λᴿ = λ and (ra)ᴿ = a·rᴿ (a a symbol, r a string). Palindromes: λ, any symbol, and yxy whenever x and y are palindromes.', how: ['Reverse top-down by peeling the LAST symbol to the front: (ABC)ᴿ = C(AB)ᴿ = CB(A)ᴿ = CBA.', 'To show a string is a palindrome, split it as y x y with x and y palindromes: ABA = A·B·A.', 'AA = A·λ·A; AAAA = AA·λ·AA.'], trap: 'The rule is (ra)ᴿ = a·rᴿ: the last symbol a moves to the FRONT. Peeling the first symbol instead gives nonsense.' },
    gen(d) {
      if (chance(0.5)) {
        const w = sample('ABCDEFG'.split(''), lerp(d, 3, 6)).join(''), L = revLines(w), i = int(0, L.length - 3);
        const rem = w.slice(0, w.length - i), done = L[i].startsWith('(') ? '' : L[i].slice(0, L[i].indexOf('('));
        const ok = L[i + 1];
        return { q: `Reverse ${w} top-down with (ra)ᴿ = a·rᴿ. What comes right after ${L[i]}?`, a: ok, w: fill(ok, [`${done}(${rem.slice(0, -1)})ᴿ${rem.slice(-1)}`, `${done}${rem[0]}(${rem.slice(1)})ᴿ`, L[i + 2], `${done}(${rem.slice(1)})ᴿ${rem[0]}`], () => null), why: `Peel the last symbol of ${rem} and put it in front: ${L.join(' = ')}.` };
      }
      const n = lerp(d, 3, 7), not = tier(d, 3) >= 1 && chance(0.5), al = 'ABC'.split('');
      const mkPal = () => { const h = Array.from({ length: Math.floor(n / 2) }, () => pick(al)).join(''); return h + (n % 2 ? pick(al) : '') + h.split('').reverse().join(''); };
      const mkNot = () => { for (;;) { const s = mkPal().split(''); const i = int(0, s.length - 1); s[i] = pick(al.filter((c) => c !== s[i])); const t = s.join(''); if (!isPal(t)) return t; } };
      const set = new Set(), ans = not ? mkNot() : mkPal(); set.add(ans);
      while (set.size < 4) set.add(not ? mkPal() : mkNot());
      const P = not ? [...set].find((s) => isPal(s)) : ans;
      return { q: `Palindromes: B1 λ, B2 any symbol, R if x and y are palindromes so is yxy. Which string is ${not ? '<b>NOT</b> ' : ''}a palindrome?`, a: ans, w: [...set].filter((s) => s !== ans), why: `${not ? `${ans} reads differently backwards, so no yxy split works.` : ''} A palindrome splits as y x y with y its first symbol: ${P} = ${P[0]}·${P.slice(1, -1) || 'λ'}·${P[0]}, and the middle is again a palindrome.` };
    }
  });

  T({
    id: 'dmbtree', unit: 'r3', name: 'Binary trees: leaves, levels, full, perfect',
    lesson: { idea: 'Binary trees are defined recursively: B1 the empty tree, B2 a single vertex (its root), R a root r joined to two binary trees T₁, T₂ (no edge to an empty one).', how: ['A leaf has two empty subtrees. The level of a vertex is the number of edges from the root.', 'FULL: every non-leaf vertex has two non-empty subtrees. PERFECT: full, and all leaves at the same level.', 'A perfect tree with leaves at level n has 2ⁿ leaves and 2ⁿ⁺¹ − 1 vertices.'], trap: 'Level counts EDGES from the root, so the root is at level 0 and a perfect tree with leaves at level 2 has 7 vertices.' },
    gen(d) {
      const kind = pick(['leaves', 'height', 'class', 'class', 'level', 'formula', 'sub']);
      if (kind === 'formula') {
        const n = int(2, lerp(d, 3, 6)), V = chance(0.5);
        const a = V ? Math.pow(2, n + 1) - 1 : Math.pow(2, n);
        return { q: `A perfect binary tree has its leaves at level ${n}. How many ${V ? 'vertices' : 'leaves'} does it have?`, a: N(a), w: fill(N(a), V ? [N(Math.pow(2, n) - 1), N(Math.pow(2, n + 1)), N(Math.pow(2, n + 2) - 1)] : [N(Math.pow(2, n + 1)), N(Math.pow(2, n - 1)), N(2 * n)], near(a)), why: V ? `Levels 0…${n} hold 1 + 2 + … + 2${sup(n)} = 2${sup(n + 1)} − 1 = ${a} vertices.` : `Each level doubles: level ${n} holds 2${sup(n)} = ${a} leaves.` };
      }
      let t;
      const pk = int(0, 2);
      if (kind === 'class') t = pk === 0 ? perfect(int(1, d > 50 ? 3 : 2)) : pk === 1 ? randFull(int(2, lerp(d, 3, 6))) : randShape(lerp(d, 5, 10));
      else t = randShape(lerp(d, 5, 11));
      letters(t);
      const fig = treeSvg(t);
      if (kind === 'leaves') { const a = leaves(t); return { q: 'How many leaves does this binary tree have?', fig, a: N(a), w: fill(N(a), [N(size(t) - a), N(a + 1), N(height(t))], near(a)), why: `Leaves are vertices with two empty subtrees: ${bfs(t).filter((x) => !x.l && !x.r).map((x) => x.v).join(', ')}.` }; }
      if (kind === 'height') { const a = height(t); return { q: 'What is the highest level of any leaf in this tree (the root is at level 0)?', fig, a: N(a), w: fill(N(a), [N(a + 1), N(a - 1), N(leaves(t))], near(a)), why: `The deepest leaf is ${a} edges below the root.` }; }
      if (kind === 'level') { const x = pick(bfs(t).slice(1)), a = levelOf(t, x); return { q: `At what level is vertex ${x.v}?`, fig, a: N(a), w: fill(N(a), [N(a + 1), N(a - 1), N(a + 2)], near(a)), why: `Count the edges from the root ${t.v} down to ${x.v}: ${a}.` }; }
      if (kind === 'sub') {
        const side = t.l && t.r ? pick(['left', 'right']) : t.l ? 'left' : 'right', s = side === 'left' ? t.l : t.r;
        return { q: `What is the root of the ${side} subtree of this tree?`, fig, a: s.v, w: fill(s.v, [t.v, (side === 'left' ? t.r : t.l) && (side === 'left' ? t.r : t.l).v, s.l && s.l.v, s.r && s.r.v, ...bfs(t).map((x) => x.v)], () => null), why: `The root ${t.v} has the ${side} subtree hanging from its ${side} edge; its top vertex is ${s.v}.` };
      }
      const full = isFull(t), perf = isPerfect(t), a = perf ? 'Perfect (and full)' : full ? 'Full but not perfect' : 'Neither full nor perfect';
      const bad = bfs(t).find((x) => !x.l !== !x.r);
      return { q: 'Which describes this binary tree?', fig, a, w: ['Perfect (and full)', 'Full but not perfect', 'Neither full nor perfect', 'Perfect but not full'].filter((x) => x !== a), why: perf ? 'Every non-leaf vertex has two children, and every leaf is on the same level.' : full ? 'Every non-leaf vertex has two children, but the leaves are on different levels.' : `Vertex ${bad.v} has exactly one child, so the tree is not full (and so not perfect).` };
    }
  });

  T({
    id: 'dmdefs', unit: 'r3', name: 'Writing recursive definitions',
    lesson: { idea: 'A recursive definition has B. a base case (the simplest objects) and R. a recursive case (bigger objects built from smaller ones of the same kind). Everything in the set comes from B by applying R finitely many times.', how: ['Ask: what are the smallest examples? That is B.', 'Ask: how is a bigger example made from smaller ones? That is R.', 'Full binary tree: B one vertex; R a root joined to two full binary trees. Perfect: B one vertex; R a root joined to two perfect trees of the SAME height.'], trap: 'A definition with no base case defines nothing; one with no recursive case only gives the base objects.' },
    gen: bank([
      ['Which is a correct recursive definition of a FULL binary tree?', 'B: a single vertex. R: a root joined to two full binary trees', ['B: a single vertex. R: a root joined to one or two full binary trees', 'B: the empty tree. R: a root joined to two full binary trees of the same height', 'R: a root joined to two full binary trees (no base case needed)'], 'Every non-leaf has two non-empty subtrees, which are themselves full.'],
      ['Which is a correct recursive definition of a PERFECT binary tree?', 'B: a single vertex. R: a root joined to two perfect binary trees of the same height', ['B: a single vertex. R: a root joined to two perfect binary trees', 'B: a single vertex. R: a root joined to one perfect binary tree', 'B: two vertices. R: a root joined to two perfect trees'], 'Equal heights keep all leaves on one level.'],
      ['The Kevin Bacon set X: B. Kevin Bacon ∈ X. R. If y ∈ X and x was in a movie with y, then x ∈ X. Who is in X?', 'Everyone connected to Kevin Bacon by a chain of shared movies', ['Only actors who were in a movie with Kevin Bacon', 'Every actor', 'Only Kevin Bacon'], 'R can be applied again and again, so any finite chain of co-stars works.'],
      ['Strings over symbols a₁, …, aₘ: B1 λ, B2 any symbol aᵢ, R the concatenation xy. Why is ABC a string?', 'ABC = AB·C, AB = A·B, and A, B, C are strings by B2', ['ABC is a symbol', 'Because it is not empty', 'Because λ·ABC = ABC'], 'Top-down: split with R until only symbols (B2) remain.'],
      ['H(1) = 1, H(n) = H(n − 1) + 6n − 6. Which part is the base case?', 'H(1) = 1', ['H(n) = H(n − 1) + 6n − 6', '6n − 6', 'n > 1'], 'B gives the simplest object directly; R builds H(n) from H(n − 1).'],
      ['What are the two parts of a recursive definition?', 'A base case and a recursive case', ['A hypothesis and a conclusion', 'A closed form and a recurrence', 'A loop and a counter'], 'B defines the simplest objects; R builds bigger ones from smaller ones.'],
      ['B. 3 ∈ S. R. If x ∈ S, so are x + 3 and x + 7. Is 20 in S?', 'Yes: 20 = 13 + 7, 13 = 10 + 3, 10 = 3 + 7', ['No: 20 is not a multiple of 3', 'No: 20 is not a multiple of 7', 'Only if 17 is in S'], 'Top-down from the slides: 20 ← 13 ← 10 ← 3.'],
      ['Palindromes: B1 λ, B2 any symbol, R if x, y are palindromes so is yxy. How is AA built?', 'y = A, x = λ: A·λ·A', ['y = AA, x = λ', 'y = λ, x = AA', 'It is not a palindrome'], 'The empty string as the middle gives even-length palindromes.']
    ])
  });

  /* ═════════════ 3.4 PROOF BY INDUCTION ═════════════ */
  T({
    id: 'dmkoch', unit: 'r4', name: 'Koch snowflake: induction on n',
    lesson: { idea: 'K(1) is an equilateral triangle. K(n) replaces every segment of K(n − 1) by four segments, each 1/3 as long. So each level multiplies the perimeter by 4/3.', how: ['Segments: 3, 12, 48, … = 3·4ⁿ⁻¹. Segment length: L/3ⁿ⁻¹.', 'Perimeter: 3L·(4/3)ⁿ⁻¹ (3, 4, 16/3, … for L = 1).', 'Proof by induction on n: base K(1) has perimeter 3 = 3·(4/3)⁰; the step multiplies 3·(4/3)ᵏ⁻² by 4/3.'], trap: 'The exponent is n − 1, because K(1) is the plain triangle.' },
    gen(d) {
      const L = pick([1, 1, 3, 9, 2]), n = int(2, lerp(d, 3, 6)), kind = pick(['per', 'per', 'seg', 'len']);
      const P = (m) => fr(3 * L * Math.pow(4, m - 1), Math.pow(3, m - 1));
      const fig = kochSvg(Math.min(n, 4), `K(${Math.min(n, 4)})`);
      if (kind === 'seg') { const a = 3 * Math.pow(4, n - 1); return { q: `How many line segments does K(${n}) have?`, fig, a: N(a), w: fill(N(a), [N(Math.pow(4, n - 1)), N(3 * Math.pow(4, n)), N(3 * Math.pow(3, n - 1))], near(a)), why: `Each level replaces every segment by 4: 3·4${sup(n - 1)} = ${a}.` }; }
      if (kind === 'len') { const a = fr(L, Math.pow(3, n - 1)); return { q: `K(1) has sides of length ${L}. How long is each segment of K(${n})?`, fig, a, w: fill(a, [fr(L, Math.pow(3, n)), fr(L, Math.pow(4, n - 1)), fr(4 * L, Math.pow(3, n - 1))], () => null), why: `Each level divides the segment length by 3: ${L}/3${sup(n - 1)} = ${a}.` }; }
      const a = P(n);
      return { q: `K(1) is an equilateral triangle with sides of length ${L}. What is the perimeter of K(${n})?`, fig, a, w: fill(a, [P(n + 1), fr(L * Math.pow(4, n - 1), Math.pow(3, n - 1)), N(3 * L * Math.pow(4, n - 1)), P(n - 1)], () => null), why: `Perimeter = 3·${L}·(4/3)${sup(n - 1)} = ${a}: every level multiplies the total length by 4/3.` };
    }
  });

  const PROPS = (() => { const out = []; [2, 3, 4, 5].forEach((m) => { for (let r = 0; r < m; r++) out.push({ m, r, txt: m === 2 ? (r ? 'Every element of X is odd' : 'Every element of X is even') : r === 0 ? `Every element of X is a multiple of ${m}` : `Every element of X leaves remainder ${r} when divided by ${m}` }); }); return out; })();
  const md = (x, m) => ((x % m) + m) % m;
  const setFn = () => pick([
    () => { const c = int(1, 9); return { f: (x) => x * x + c, s: `x² + ${c}` }; },
    () => { const k = pick([2, 3, 4, 5]), c = int(1, 9); return { f: (x) => k * x + c, s: `${k}x + ${c}` }; },
    () => { const c = int(1, 6); return { f: (x) => x * x * x + c, s: `x³ + ${c}` }; },
    () => { const c = pick([3, 4, 5, 6, 8, 10]); return { f: (x) => x + c, s: `x + ${c}` }; }
  ])();

  T({
    id: 'dmsetprop', unit: 'r4', name: 'Structural induction on a recursive set',
    lesson: { idea: 'To prove every element of a recursively defined set has a property: show the base element has it, and show the recursive rule PRESERVES it. Class example: B. 4 ∈ X; R. x ∈ X ⇒ x² + 6 ∈ X. Every element is even.', how: ['Base case: 4 is even.', 'Inductive hypothesis: some x ∈ X is even, x = 2a.', 'Inductive step: x² + 6 = 4a² + 6 = 2(2a² + 3), even. So all elements are even.'], trap: 'The base element having the property is not enough: the rule must keep it. 4 is a multiple of 4, but 4² + 6 = 22 is not.' },
    gen(d) {
      for (let tries = 0; tries < 60; tries++) {
        const F = setFn(), a = int(1, 9);
        const holds = (P) => md(a, P.m) === P.r && md(F.f(P.r), P.m) === P.r;
        const good = PROPS.filter(holds), traps = PROPS.filter((P) => !holds(P) && md(a, P.m) === P.r), other = PROPS.filter((P) => !holds(P) && md(a, P.m) !== P.r);
        if (!good.length || traps.length + other.length < 3) continue;
        const ans = pick(good.filter((P) => P.m > 2).length && tier(d, 3) >= 1 ? good.filter((P) => P.m > 2) : good);
        const w = [...shuffle(traps), ...shuffle(other)].slice(0, 3);
        const el = [a]; for (let i = 0; i < 2; i++) el.push(F.f(el[el.length - 1]));
        if (el.some((x) => !Number.isSafeInteger(x))) continue;
        const tr = w.find((P) => md(a, P.m) === P.r);
        return { q: 'Which statement can be proved by structural induction?', fig: defBox([`B. ${a} ∈ X.`, `R. If x ∈ X, then ${F.s.replace(/x/g, 'x')} ∈ X.`, `<span class="dm-dim">So X contains ${el.join(', ')}, …</span>`]), a: ans.txt, w: w.map((P) => P.txt), why: `Base: ${a} ${ans.m === 2 ? (ans.r ? 'is odd' : 'is even') : `leaves ${ans.r} mod ${ans.m}`}. Step: if x leaves ${ans.r} mod ${ans.m}, then ${F.s} leaves ${md(F.f(ans.r), ans.m)} mod ${ans.m}, the same, so the rule preserves it.${tr ? ` (${tr.txt.replace('Every element of X', 'The claim that every element')} holds for ${a} but the rule breaks it.)` : ''}` };
      }
      return { q: 'B. 4 ∈ X. R. If x ∈ X, then x² + 6 ∈ X. Which statement can be proved?', a: 'Every element of X is even', w: ['Every element of X is odd', 'Every element of X is a multiple of 4', 'Every element of X is a multiple of 3'], why: 'x = 2a ⇒ x² + 6 = 2(2a² + 3).' };
    }
  });

  const PARF = [['n + 2', (n) => n + 2], ['n % 2', (n) => n % 2], ['3n', (n) => 3 * n], ['n²', (n) => n * n], ['n³', (n) => n * n * n], ['5n + 4', (n) => 5 * n + 4], ['n³ + 2n', (n) => n * n * n + 2 * n], ['7n + 10', (n) => 7 * n + 10], ['n + 1', (n) => n + 1], ['2n', (n) => 2 * n], ['n² + n', (n) => n * n + n], ['n² + 1', (n) => n * n + 1], ['2n + 1', (n) => 2 * n + 1], ['3n + 1', (n) => 3 * n + 1], ['4n', (n) => 4 * n], ['n² + 3', (n) => n * n + 3]];
  const parOK = (f) => [0, 1, 2, 3, 4, 5].every((n) => f(n) % 2 === n % 2);

  T({
    id: 'dmparity', unit: 'r4', name: 'Properties that are preserved',
    lesson: { idea: 'The big idea of induction: the base case HAS the property, and the recursive case PRESERVES it. Warm-ups from class: parity-preserving functions, and c(G) = |V| − |E|, which stays the same when you add a vertex in the middle of an edge.', how: ['f is parity preserving if f(n) is even for even n and odd for odd n (n + 2, n % 2, 3n, n² …).', 'Subdividing an edge adds 1 vertex and 1 edge: c(G) is unchanged.', 'Track each operation: what does it add to |V|, and what to |E|?'], trap: 'n + 1 flips parity; 2n makes everything even. Test one even and one odd input.' },
    gen(d) {
      if (chance(0.5)) {
        const ok = PARF.filter(([, f]) => parOK(f)), bad = PARF.filter(([, f]) => !parOK(f)), not = tier(d, 3) >= 1 && chance(0.5);
        const a = pick(not ? bad : ok), w = sample(not ? ok : bad, 3);
        return { q: `f : ℕ → ℕ is parity preserving if f(n) has the same parity as n. Which function is ${not ? '<b>NOT</b> ' : ''}parity preserving?`, a: `f(n) = ${a[0]}`, w: w.map(([s]) => `f(n) = ${s}`), why: `Test n = 2 and n = 3: f(n) = ${a[0]} gives ${a[1](2)} and ${a[1](3)}, which ${parOK(a[1]) ? 'keeps' : 'does not keep'} the parities even, odd.` };
      }
      const V0 = int(4, 8), E0 = V0 - 1 + int(0, 3), ops = [
        ['add a vertex in the middle of an edge', 1, 1], ['add a new vertex joined to one old vertex', 1, 1], ['add an edge between two old vertices', 0, 1], ['add a new vertex with no edges', 1, 0], ['remove a leaf and its edge', -1, -1]
      ];
      const seq = Array.from({ length: lerp(d, 2, 5) }, () => pick(ops));
      const dV = seq.reduce((s, o) => s + o[1], 0), dE = seq.reduce((s, o) => s + o[2], 0), a = V0 + dV - (E0 + dE);
      return { q: `G has ${V0} vertices and ${E0} edges, and c(G) = |V| − |E|. You ${seq.map((o) => o[0]).join(', then ')}. What is c of the new graph?`, a: N(a), w: fill(N(a), [N(V0 - E0), N(V0 + dV), N(-a), N(a + 1)], near(a)), why: `Start: c = ${V0} − ${E0} = ${V0 - E0}. ${seq.map((o) => `${o[0]}: ${o[1] - o[2] === 0 ? 'no change' : o[1] - o[2] > 0 ? '+1' : '−1'}`).join('; ')}. Result: ${a}.` };
    }
  });

  /* Fill-in-the-blank items from the class proofs and activities: [proof with ____, answer, wrong, why] */
  const BLANKS = [
    ['Perfect tree, 2ⁿ⁺¹ − 1 vertices. Base: if n = ____, the tree is a single root vertex, and 1 = 2¹ − 1.', '0', ['1', '2', 'k'], 'Leaves at level 0 means the root is the only vertex.'],
    ['Perfect tree, 2ⁿ⁺¹ − 1 vertices. Hypothesis: a perfect tree with leaves at level k − 1 has ____ vertices.', '2ᵏ − 1', ['2ᵏ⁺¹ − 1', '2ᵏ⁻¹ − 1', '2ᵏ'], 'Plug n = k − 1 into 2ⁿ⁺¹ − 1.'],
    ['Perfect tree with leaves at level k: a root joined to two subtrees with leaves at level ____.', 'k − 1', ['k', 'k + 1', '2k'], 'Each subtree starts one level lower.'],
    ['Perfect tree: so the total number of vertices is ____, which simplifies to 2ᵏ⁺¹ − 1.', '1 + 2(2ᵏ − 1)', ['2(2ᵏ − 1)', '1 + (2ᵏ − 1)', '2ᵏ − 1 + 2ᵏ⁺¹'], 'The root plus two subtrees of 2ᵏ − 1 vertices each.'],
    ['Perfect tree, 2ⁿ leaves. Step: T has two subtrees with 2ᵏ⁻¹ leaves each, so it has ____ leaves.', '2·2ᵏ⁻¹ = 2ᵏ', ['2ᵏ⁻¹ + 1 = 2ᵏ', '1 + 2·2ᵏ⁻¹', '2ᵏ⁻¹'], 'The root is not a leaf; the leaves are those of the two subtrees.'],
    ['Full tree, odd number of vertices. Base: a single ____, and 1 is odd.', 'vertex', ['edge', 'empty tree', 'pair of leaves'], 'The base case of a non-empty full binary tree is one vertex.'],
    ['Full tree, odd vertices. Hypothesis: T₁ and T₂ have ____ and ____ vertices for some k₁, k₂ ∈ ℕ.', '2k₁ + 1 and 2k₂ + 1', ['2k₁ and 2k₂', 'k₁ and k₂', '2k₁ − 1 and 2k₂'], 'Odd numbers are exactly those of the form 2k + 1.'],
    ['Full tree, odd vertices. Step: the total is (2k₁ + 1) + (2k₂ + 1) + 1, which is ____.', '2(k₁ + k₂ + 1) + 1, odd', ['2(k₁ + k₂ + 1), even', '2(k₁ + k₂) + 1, odd', 'k₁ + k₂ + 3, odd'], 'Two odd subtrees plus the root: odd + odd + 1 is odd.'],
    ['Full tree, even number of edges. Step: T has e₁ + e₂ + ____ edges, where e₁, e₂ are even.', '2', ['1', '0', '3'], 'Two new edges join the root to the two non-empty subtrees.'],
    ['Set X (B. 4 ∈ X; R. x² + 6). Step: x = 2a, so x² + 6 = ____, which is even.', '2(2a² + 3)', ['2(a² + 3)', '4a² + 3', '2a² + 6'], '(2a)² + 6 = 4a² + 6 = 2(2a² + 3).'],
    ['Line maps. Step: draw a new line across a two-coloured map, then ____.', 'reverse the colours on one side of the new line', ['reverse every colour in the map', 'give the new line a third colour', 'recolour only the regions touching the line'], 'Each side stays correctly coloured, and regions along the new line now differ.'],
    ['TGraph. Step: a triangle is attached at vertex v of G (coloured a). The two new vertices get ____.', 'the two colours other than a (b and c)', ['colour a and colour b', 'two new colours', 'colour a for both'], 'They are joined to v and to each other, so they need b and c.'],
    ['Koch snowflake. Step: every segment is replaced by four of 1/3 the length, so the perimeter is multiplied by ____.', '4/3', ['4', '1/3', '3/4'], 'Four pieces, each a third as long: 4·(1/3) = 4/3.'],
    ['Sum of a list. Hypothesis: Sum(L′) = x₁ + … + xₖ₋₁ for any list L′ with ____ elements.', 'k − 1', ['k', 'k + 1', '1'], 'The step then writes L = L′, xₖ.'],
    ['Length of a string, f(lS) = 1 + f(S). Step: f(S) = f(lS′) = f(S′) + 1 = ____ = k.', '(k − 1) + 1', ['k + 1', 'k·1', '(k + 1) − 1'], 'By the hypothesis f(S′) = k − 1 for the shorter string S′.']
  ];

  T({
    id: 'dmstruct', unit: 'r4', name: 'Completing an induction proof',
    lesson: { idea: 'Structural induction is induction on a recursive definition, with no number n needed. Base case: the claim holds for the base objects. Recursive case: if it holds for the smaller pieces, it holds for what R builds from them.', how: ['Line maps (B. a blank rectangle; R. a new line across): base is trivially two-coloured; after a new line, reverse the colours on one side.', 'Full binary trees have an odd number of vertices: 1 is odd, and (2k₁ + 1) + (2k₂ + 1) + 1 is odd.', 'TGraphs can be three-coloured: give the attached triangle the two colours not on v.'], trap: 'The hypothesis is applied to the PIECES the definition builds from (the subtrees, the old map), not to the new object.' },
    gen: (d) => { const [q, a, w, why] = pick(BLANKS); return { q: `${q} Fill in the blank.`, a, w: shuffle(w).slice(0, 3), why }; }
  });

  /* ═════════════ 3.5 RECURSIVE DATA STRUCTURES ═════════════ */
  const LISTF = [
    { nm: 'Sum', B: 'Sum(x) = x', R: 'Sum(L′, x) = Sum(L′) + x', f: (L) => L.reduce((s, x) => s + x, 0), op: (v, x) => `${v} + ${x}` },
    { nm: 'Max', B: 'Max(x) = x', R: 'Max(L′, x) = the larger of Max(L′) and x', f: (L) => Math.max(...L) },
    { nm: 'Len', B: 'Len(x) = 1', R: 'Len(L′, x) = Len(L′) + 1', f: (L) => L.length },
    { nm: 'F', B: 'F(x) = x', R: 'F(L′, x) = x − F(L′)', f: (L) => L.reduce((v, x, i) => (i ? x - v : x), 0) },
    { nm: 'G', B: 'G(x) = x', R: 'G(L′, x) = 2·G(L′) + x', f: (L) => L.reduce((v, x, i) => (i ? 2 * v + x : x), 0) },
    { nm: 'H', B: 'H(x) = 0', R: 'H(L′, x) = H(L′) + x', f: (L) => L.slice(1).reduce((s, x) => s + x, 0) }
  ];

  T({
    id: 'dmlist', unit: 'r5', name: 'Recursive functions on lists',
    lesson: { idea: 'A list is B. a single element x, or R. L′, x: a shorter list with one more element at the end. Functions on lists follow the same two cases, e.g. Sum(x) = x and Sum(L′, x) = Sum(L′) + x.', how: ['Top-down: Sum(3, 1, 4, 2) = Sum(3, 1, 4) + 2 = Sum(3, 1) + 4 + 2 = Sum(3) + 1 + 4 + 2 = 10.', 'Always peel the LAST element (the R case is L′, x).', 'Stop at a one-element list and use the base case.'], trap: 'The base case is a ONE-element list. A rule like F(L′, x) = x − F(L′) depends on order: evaluate from the inside out.' },
    gen(d) {
      const L = sample([1, 2, 3, 4, 5, 6, 7, 8, 9], lerp(d, 3, 6)), show = (a) => a.join(', ');
      if (tier(d, 3) === 0 && chance(0.5)) {
        const k = int(1, L.length - 2), head = L.slice(0, L.length - k + 1), tail = L.slice(L.length - k + 1);
        const line = (h, t) => `Sum(${show(h)})${t.length ? ' + ' + t.join(' + ') : ''}`;
        const ok = line(head.slice(0, -1), [head[head.length - 1], ...tail]);
        return { q: `Sum(x) = x; Sum(L′, x) = Sum(L′) + x. Top-down: Sum(${show(L)}) = … = ${line(head, tail)} = ?`, a: ok, w: fill(ok, [line(head.slice(1), [head[0], ...tail]), line(head.slice(0, -1), tail), line(head, [head[head.length - 1], ...tail])], () => null), why: `Apply R to the innermost Sum: peel its last element ${head[head.length - 1]}.` };
      }
      const pool = tier(d, 3) === 0 ? LISTF.slice(0, 3) : LISTF, F = pick(pool), a = F.f(L);
      const others = LISTF.filter((g) => g !== F).map((g) => g.f(L)), rev = F.f(L.slice().reverse());
      const steps = []; for (let i = 1; i <= L.length; i++) steps.push(`${F.nm}(${show(L.slice(0, i))}) = ${F.f(L.slice(0, i))}`);
      return { q: `For lists: ${F.B}; ${F.R}. Find ${F.nm}(${show(L)}).`, a: N(a), w: fill(N(a), [N(rev), ...others.map(N)], near(a)), why: `Bottom-up over longer and longer prefixes: ${steps.join(', ')}.` };
    }
  });

  const WORDS = ['bork', 'cork', 'dork', 'fork', 'gork', 'hork', 'kork', 'lork', 'mork', 'nork', 'pork', 'snork', 'tork', 'work', 'york', 'zork'];
  const pathWords = (p) => (p.length ? 'root → ' + p.split('').map((c) => (c === 'l' ? 'left' : 'right')).join(' → ') : 'the root');
  const follow = (t, p) => p.split('').reduce((x, c) => x && (c === 'l' ? x.l : x.r), t);

  T({
    id: 'dmbst', unit: 'r5', name: 'Binary search trees',
    lesson: { idea: 'A binary search tree on an ordered set: B1 empty, B2 a single vertex, R a root r with BSTs T₁ and T₂ where everything in T₁ is ≤ r and everything in T₂ is ≥ r.', how: ['Smaller keys go left, larger keys go right, at every vertex.', 'To fit 7 sorted keys into a perfect tree: the middle key is the root, then recurse on each half (class: bork…zork has gork at the root).', 'The smallest key is the leftmost vertex; the largest is the rightmost.'], trap: 'The rule is for WHOLE subtrees, not just the children: a key in the left subtree must be ≤ the root even deep down.' },
    gen(d) {
      if (chance(0.5)) {
        const n = tier(d, 3) >= 2 && chance(0.5) ? 15 : 7, words = sample(WORDS, n).sort(), t = bstOf(words), h = n === 15 ? 3 : 2;
        const p = Array.from({ length: int(0, h) }, () => pick(['l', 'r'])).join(''), x = follow(t, p);
        const sib = p ? follow(t, p.slice(0, -1) + (p.slice(-1) === 'l' ? 'r' : 'l')) : null, par = p ? follow(t, p.slice(0, -1)) : null;
        const i = words.indexOf(x.v);
        return { q: `Put these words into a binary search tree shaped like a perfect binary tree with ${n} vertices (alphabetical order): ${shuffle(words).join(', ')}. Which word is at ${pathWords(p)}?`, a: x.v, w: fill(x.v, [sib && sib.v, par && par.v, words[i - 1], words[i + 1], words[(n - 1) / 2]], (j) => words[j % n]), why: `Sorted: ${words.join(', ')}. The middle word ${words[(n - 1) / 2]} is the root; each half builds a subtree the same way, so ${pathWords(p)} holds ${x.v}.` };
      }
      const n = lerp(d, 6, 11), t = randShape(n), order = ino(t);
      order.forEach((x) => { x.v = ''; });
      const target = pick(order), rank = order.indexOf(target) + 1;
      target.v = '?';
      const ns = {}; ns[target.k] = 'cur';
      const preR = pre(t).indexOf(target) + 1, bfsR = bfs(t).indexOf(target) + 1;
      return { q: `Place the numbers 1 to ${n} on this tree so that it is a binary search tree. Which number goes on the vertex marked ?`, fig: treeSvg(t, { ns }), a: N(rank), w: fill(N(rank), [N(preR), N(bfsR), N(rank + 1), N(rank - 1)], near(rank)), why: `In a BST the in-order listing (left subtree, root, right subtree) is sorted. The marked vertex is number ${rank} in that order.` };
    }
  });

  const TRAV = [
    { nm: 'InOrder', def: 'InOrder(T) = InOrder(T₁), r, InOrder(T₂)', f: ino },
    { nm: 'T', def: 'T(X) = T(Xₗ), T(Xᵣ), v', f: post },
    { nm: 'P', def: 'P(X) = v, P(Xₗ), P(Xᵣ)', f: pre },
    { nm: 'Q', def: 'Q(X) = Q(Xᵣ), v, Q(Xₗ)', f: (t) => ino(t).reverse() }
  ];

  T({
    id: 'dmtrav', unit: 'r5', name: 'Traversal and search functions on trees',
    lesson: { idea: 'Functions on trees follow the tree\'s recursive definition. InOrder(T) = InOrder(T₁), r, InOrder(T₂) lists a BST in sorted order. Moving v to the end (T(Xₗ), T(Xᵣ), v) or the front (v, …) gives other orders.', how: ['Base: a single vertex v lists just v (the empty tree lists nothing).', 'Recursive case: expand each subtree in the order the rule says, and put v where the rule puts it.', 'Search S(X) for a key: compare with v, then recurse into ONE subtree only.'], trap: 'Expand the WHOLE left subtree before v (in-order), not just the left child.' },
    gen(d) {
      const words = tier(d, 3) <= 1 || chance(0.5);
      const t = words ? bstOf(sample(WORDS, 7).sort()) : bstInsert(sample(Array.from({ length: 30 }, (_, i) => i + 1), lerp(d, 6, 9)));
      if (chance(0.3)) {
        const keys = ino(t).map((x) => x.v), target = chance(0.7) ? pick(keys) : pick((words ? WORDS : Array.from({ length: 30 }, (_, i) => i + 1)).filter((w) => !keys.includes(w)));
        let c = t, calls = 0, path = [];
        while (c) { calls++; path.push(c.v); if (c.v === target) break; c = target < c.v ? c.l : c.r; }
        const out = c ? 'T' : 'F', ans = `${calls} call${calls > 1 ? 's' : ''}, output ${out}`;
        return { q: `S(X) = T if the root v equals ${target}; otherwise S(X) = S(Xᵣ) if v &lt; ${target} and S(Xₗ) if v &gt; ${target}; an empty subtree gives F. Run S on this tree. How many calls of S are made (counting the first), and what is the output?`, fig: treeSvg(t), a: ans, w: fill(ans, [`${calls + 1} calls, output ${out}`, `${calls} call${calls > 1 ? 's' : ''}, output ${out === 'T' ? 'F' : 'T'}`, `${Math.max(1, calls - 1)} call${calls - 1 > 1 ? 's' : ''}, output ${out}`, `${size(t)} calls, output ${out}`], () => null), why: `Visited: ${path.join(' → ')}${c ? ' (found)' : ', then an empty subtree'}. Only one subtree is searched at each step.` };
      }
      const F = pick(TRAV), a = F.f(t).map((x) => x.v).join(', ');
      return { q: `${F.def}; a single vertex gives just itself. What is ${F.nm} of this tree?`, fig: treeSvg(t), a, w: fill(a, TRAV.filter((g) => g !== F).map((g) => g.f(t).map((x) => x.v).join(', ')), () => null), why: `Apply the rule at the root, then inside each subtree: ${a}.` };
    }
  });

  /* Arithmetic expression trees: leaves are numbers, inner vertices operators. */
  const opF = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
  const randExpr = (depth) => {
    if (depth === 0) return node(int(1, 12));
    for (;;) {
      const deep = chance(0.5), l = randExpr(deep ? depth - 1 : int(0, depth - 1)), r = randExpr(deep ? int(0, depth - 1) : depth - 1), op = pick(['+', '−', '×', '÷']);
      const a = evalT(l), b = evalT(r);
      if (op === '÷' && (b === 0 || a % b !== 0)) continue;
      if (op === '×' && Math.abs(a * b) > 400) continue;
      return node(op, l, r);
    }
  };
  const evalT = (t) => (t.l ? opF[t.v](evalT(t.l), evalT(t.r)) : t.v);
  const infix = (t, top) => (t.l ? `${top ? '' : '('}${infix(t.l)} ${t.v} ${infix(t.r)}${top ? '' : ')'}` : String(t.v));
  const flatLeft = (t) => { const tok = ino(t).map((x) => x.v); let v = tok[0]; for (let i = 1; i < tok.length; i += 2) v = opF[tok[i]](v, tok[i + 1]); return v; };

  T({
    id: 'dmarith', unit: 'r5', name: 'Arithmetic expression trees',
    lesson: { idea: 'An arithmetic expression is a binary tree: numbers at the leaves, an operator at every inner vertex, applied to the values of its two subtrees. [(3 + 2)/(12 − 3)]·(6 + 4) has × at the root.', how: ['Value: evaluate both subtrees, then apply the root\'s operator (post-order).', 'Post-order lists the expression in reverse Polish notation: 3 2 + 12 3 − ÷ 6 4 + ×.', 'In-order gives the usual infix form, but only with brackets around every subtree.'], trap: 'In-order without brackets loses the structure: 3 + 2 ÷ 12 − 3 is a different expression.' },
    gen(d) {
      const t = randExpr(lerp(d, 1, 3) + (d > 60 && chance(0.4) ? 1 : 0)), v = evalT(t), kind = pick(['val', 'val', 'post', 'pre', 'in']);
      if (!t.l) return this.gen(d);
      const fig = treeSvg(t), list = (f) => f(t).map((x) => x.v).join(' ');
      if (kind === 'val') return { q: 'What is the value of this arithmetic expression tree?', fig, a: N(v), w: fill(N(v), [N(flatLeft(t))], near(v)), why: `Evaluate subtrees first: ${infix(t, true)} = ${N(v)}.` };
      const F = { post, pre, in: ino }[kind], a = list(F);
      if (new Set([list(post), list(pre), list(ino), list((x) => post(x).reverse())]).size < 4) return { q: 'What is the value of this arithmetic expression tree?', fig, a: N(v), w: fill(N(v), [N(flatLeft(t))], near(v)), why: `Evaluate subtrees first: ${infix(t, true)} = ${N(v)}.` };
      return { q: `What is the ${kind === 'post' ? 'post-order' : kind === 'pre' ? 'pre-order' : 'in-order'} listing of this expression tree?`, fig, a, w: fill(a, [list(post), list(pre), list(ino), list((x) => post(x).reverse())], () => null), why: `${kind === 'post' ? 'Left subtree, right subtree, then the vertex' : kind === 'pre' ? 'The vertex, then the left subtree, then the right subtree' : 'Left subtree, the vertex, then the right subtree'}: ${a}.` };
    }
  });

  const TREEF = [
    { def: 'N(∅) = 0; N(T) = 1 + N(T₁) + N(T₂)', f: size },
    { def: 'L(∅) = 0; L(a single vertex) = 1; L(T) = L(T₁) + L(T₂)', f: leaves },
    { def: 'h(a single vertex) = 0; h(T) = 1 + the larger of h(T₁) and h(T₂), ignoring empty subtrees', f: height },
    { def: 'g(∅) = 0; g(T) = 1 + g(T₁)', f: spine },
    { def: 'c(∅) = 0; c(T) = c(T₁) + c(T₂) + 1 if both subtrees are non-empty, else c(T₁) + c(T₂)', f: twoKids },
    { def: 'e(∅) = 0; e(a single vertex) = 0; e(T) = e(T₁) + e(T₂) + (the number of non-empty subtrees of the root)', f: (t) => size(t) - 1 }
  ];

  T({
    id: 'dmrecfun', unit: 'r5', name: 'Writing recursive functions on trees and strings',
    lesson: { idea: 'A recursive function follows the recursive definition of its input: one case per base case, one per recursive case. Length of a string: f(l) = 1, f(lS) = 1 + f(S). Height of a tree: h(single vertex) = 0, h(T) = 1 + max(h(T₁), h(T₂)).', how: ['Write the base case(s) first.', 'For the recursive case, assume the function already works on the smaller pieces and combine their answers.', 'Check it on a small example (a string of length 3, a tree with 7 vertices).'], trap: 'Height uses the MAX of the two subtrees; adding them counts vertices, not levels.' },
    gen(d) {
      if (tier(d, 3) === 0 && chance(0.4)) {
        const s = Array.from({ length: int(3, 8) }, () => pick(['a', 'b', 'c'])).join(''), cnt = s.split('').filter((c) => c === 'a').length, len = chance(0.5);
        const a = len ? s.length : cnt;
        return { q: len ? `f(l) = 1 for a single letter l; f(lS) = 1 + f(S). What is f(${s})?` : `g(l) = 1 if l = a, else 0; g(lS) = g(l) + g(S). What is g(${s})?`, a: N(a), w: fill(N(a), [N(len ? s.length - 1 : s.length), N(len ? s.length + 1 : cnt + 1), N(len ? cnt : s.length - cnt)], near(a)), why: len ? `Each unfolding peels one letter and adds 1: f(${s}) = ${s.length}.` : `g counts the letters a: ${cnt}.` };
      }
      const t = letters(randShape(lerp(d, 4, 10))), F = pick(TREEF), a = F.f(t);
      return { q: `For binary trees: ${F.def}. What is its value on this tree?`, fig: treeSvg(t), a: N(a), w: fill(N(a), TREEF.filter((g) => g !== F).map((g) => N(g.f(t))), near(a)), why: `Evaluate on the subtrees first and combine as the rule says. Result: ${a}.` };
    }
  });

  window.DM = { N, fr, sup, poly, lin, node, treeSvg, kochSvg, kochPts, mapSvg, defBox, proofBox, proofRows, IND, inSet, decomp, revLines, isPal, bstOf, bstInsert, pre, ino, post, size, leaves, height, isFull, isPerfect, perfect, letters, evalT, infix, LISTF, TREEF };
  window.EXAM_PACKS = window.EXAM_PACKS || [];
  window.EXAM_PACKS.push({
    id: 'dm', name: 'DISCRETE MATH', short: 'DM', course: 'DISCRETE MATH · CH3',
    match: ['DISCRETE MATH', 'DISCRETE MATHEMATICS', 'DISCRETE STRUCTURES', 'DISCRETE', 'DM'],
    blurb: 'Chapter 3, recursive thinking: recurrence relations, closed forms, recursive definitions, proof by induction and recursive data structures.',
    units, topics
  });
})();
