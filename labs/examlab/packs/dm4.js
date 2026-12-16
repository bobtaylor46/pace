/* EXAMLAB // DISCRETE MATH (DM) · Chapter 4, Quantitative Thinking: 4.1 basic counting techniques, 4.2 selections and
 * arrangements, 4.3 counting with functions, 4.4 discrete probability. Adds its units and topics to the DM pack
 * (packs/dm.js), so chapters 3 and 4 are one subject. Every answer is computed (brute-force counts for colourings,
 * path sums for automata, exact fractions for probabilities), never typed in. Checked by tools/check-dm4.mjs.
 * Each topic = a short lesson + gen(d): a fresh question at difficulty d (0–100). The LEARN animations at the end
 * replay class-slide examples. */
(function () {
  'use strict';
  const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'dm');
  const D = window.DM, EK = window.EK;
  if (!pack || !D || !EK) return;
  const { int, pick, chance, shuffle, tier, lerp, esc } = EK;
  const { N, fr, sup, defBox } = D;

  /* ── numbers ── */
  const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const P = (n, r) => { let x = 1; for (let i = 0; i < r; i++) x *= n - i; return x; };
  const C = (n, r) => { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); let x = 1; for (let i = 1; i <= r; i++) x = (x * (n - r + i)) / i; return Math.round(x); };
  const big = (x) => Number(x).toLocaleString('en-US');
  const fill = (a, w, more) => {
    const out = [], A = String(a);
    const add = (x) => { if (x == null) return; const s = String(x); if (s !== A && !out.includes(s) && !/NaN|Infinity|undefined/.test(s)) out.push(s); };
    w.forEach(add);
    for (let i = 0; out.length < 3 && i < 80; i++) add(more(i));
    return out;
  };
  const STEP = [1, -1, 2, -2, 3, 5, -3, 10, 7, -5, 4, -4];
  const nearB = (a) => (i) => { const v = a + STEP[i % STEP.length] * (1 + Math.floor(i / STEP.length)); return v > 0 ? big(v) : null; };
  const nearF = (p, q) => (i) => { const v = p + STEP[i % STEP.length] * (1 + Math.floor(i / STEP.length)); return v > 0 && v < q ? fr(v, q) : null; };
  const bank = (items) => () => { const [q, a, w, why] = pick(items); return { q, a, w: shuffle(w).slice(0, 3), why }; };
  const boxes = (label, items, cls) => `<div class="ek-boxes"><label>${esc(label)}</label>${items.map((x, i) => `<b class="${(cls && cls[i]) || ''}">${esc(x)}</b>`).join('')}</div>`;

  /* ── proper colourings, by brute force (the drills and the checks both use it) ── */
  const colorings = (n, edges, k) => {
    let cnt = 0; const col = new Array(n).fill(-1);
    (function go(i) {
      if (i === n) { cnt++; return; }
      for (let c = 0; c < k; c++) { if (edges.some(([a, b]) => (a === i && col[b] === c) || (b === i && col[a] === c))) continue; col[i] = c; go(i + 1); }
      col[i] = -1;
    })(0);
    return cnt;
  };
  /* Graphs for the colouring drill: vertex names, positions (0–1 box), edges by index, and how to count them by hand. */
  const GRAPHS = [
    { nm: 'a 4-cycle', ids: ['a', 'b', 'c', 'd'], pos: [[0, 0.5], [0.5, 0], [1, 0.5], [0.5, 1]], e: [[0, 1], [1, 2], [2, 3], [3, 0]],
      how: (k) => `Split on b and d (both are next to a and c). Case 1, b ≠ d: ${k}·${k - 1} for b, d, then ${k - 2} each for a and c: ${k}·${k - 1}·${k - 2}·${k - 2}. Case 2, b = d: ${k} for b = d, then ${k - 1} each for a and c: ${k}·${k - 1}·${k - 1}. Add the cases: ${k * (k - 1) * (k - 2) * (k - 2)} + ${k * (k - 1) * (k - 1)}` },
    { nm: 'a path', ids: ['a', 'b', 'c', 'd'], pos: [[0, 0.5], [0.33, 0.5], [0.66, 0.5], [1, 0.5]], e: [[0, 1], [1, 2], [2, 3]],
      how: (k) => `Colour along the path: ${k} for a, then each next vertex avoids only the one before it: ${k}·${k - 1}·${k - 1}·${k - 1}` },
    { nm: 'a triangle with a tail', ids: ['a', 'b', 'c', 'd'], pos: [[0.15, 0.15], [0.15, 0.85], [0.55, 0.5], [1, 0.5]], e: [[0, 1], [1, 2], [2, 0], [2, 3]],
      how: (k) => `a, b, c are all adjacent: ${k}·${k - 1}·${k - 2}. Then d only has to avoid c: ${k - 1}. Total ${k}·${k - 1}·${k - 2}·${k - 1}` },
    { nm: 'a 4-cycle with a diagonal', ids: ['a', 'b', 'c', 'd'], pos: [[0, 0.5], [0.5, 0], [1, 0.5], [0.5, 1]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]],
      how: (k) => `a and c are adjacent: ${k}·${k - 1}. b and d each touch both a and c but not each other: ${k - 2} each. Total ${k}·${k - 1}·${k - 2}·${k - 2}` },
    { nm: 'a star', ids: ['a', 'b', 'c', 'd'], pos: [[0.5, 0.5], [0.5, 0], [0.05, 0.9], [0.95, 0.9]], e: [[0, 1], [0, 2], [0, 3]],
      how: (k) => `The centre a first: ${k}. Each outer vertex only avoids a: ${k - 1} each. Total ${k}·${k - 1}·${k - 1}·${k - 1}` },
    { nm: 'a house (square with a roof)', ids: ['a', 'b', 'c', 'd', 'e'], pos: [[0.5, 0], [0.1, 0.4], [0.9, 0.4], [0.1, 1], [0.9, 1]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]],
      how: (k) => `The roof triangle a, b, c: ${k}·${k - 1}·${k - 2}. Then d avoids b, and e avoids c and d. Split on d: if d = c (allowed, they are not adjacent), e has ${k - 1} choices; if d ≠ c (${k - 2} ways), e has ${k - 2}. Total ${k}·${k - 1}·${k - 2}·(${k - 1} + ${k - 2}·${k - 2})` }
  ];
  const graphFig = (g, opt) => EK.graphSvg(g.ids.map((id, i) => ({ id, x: g.pos[i][0], y: g.pos[i][1] })), g.e.map(([a, b]) => ({ a: g.ids[a], b: g.ids[b] })), Object.assign({ w: 260, h: 190 }, opt || {}));

  /* ── word-chain automata: a small layered graph, each edge carrying some number of words ── */
  const automaton = (d) => {
    const m = lerp(d, 3, 5);                       // vertices v0 … v(m − 1), then the end vertex
    const ids = [...Array.from({ length: m }, (_, i) => 'v' + i), '■'];
    const E = [];
    for (let i = 0; i < m; i++) E.push([i, i + 1, int(1, 4)]);                         // the top route
    const extra = lerp(d, 1, 3);
    for (let t = 0, tries = 0; t < extra && tries < 40; tries++) {
      const a = int(0, m - 2), b = int(a + 2, m);
      if (E.some(([x, y]) => x === a && y === b)) continue;
      E.push([a, b, int(1, 3)]); t++;
    }
    const paths = [];
    (function walk(v, acc) { if (v === m) { paths.push(acc); return; } E.filter(([a]) => a === v).forEach(([, b, w]) => walk(b, acc.concat(w))); })(0, []);
    const total = paths.reduce((s, p) => s + p.reduce((x, y) => x * y, 1), 0);
    const nodes = ids.map((id, i) => ({ id, x: i / m, y: i === 0 || i === m ? 0.5 : i % 2 ? 0.12 : 0.88 }));
    const fig = EK.graphSvg(nodes, E.map(([a, b, w]) => ({ a: ids[a], b: ids[b], w })), { directed: true, w: 380, h: 190 });
    return { fig, paths, total, E, m };
  };

  /* ── street grids: a east, b south, from A (top left) to B (bottom right); optional marked corner ── */
  const gridSvg = (a, b, opt) => {
    const o = opt || {}, s = 34, pad = 18, W = a * s + 2 * pad, H = b * s + 2 * pad, X = (i) => pad + i * s, Y = (j) => pad + j * s;
    let g = '';
    for (let j = 0; j <= b; j++) g += `<line class="dm4-st" x1="${X(0)}" y1="${Y(j)}" x2="${X(a)}" y2="${Y(j)}"/>`;
    for (let i = 0; i <= a; i++) g += `<line class="dm4-st" x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(b)}"/>`;
    if (o.path) { let i = 0, j = 0, dd = `M${X(0)} ${Y(0)}`; o.path.split('').forEach((c) => { if (c === 'E') i++; else j++; dd += ` L${X(i)} ${Y(j)}`; }); g += `<path class="dm4-path" d="${dd}"/>`; }
    if (o.mark) g += `<circle class="dm4-mark" cx="${X(o.mark[0])}" cy="${Y(o.mark[1])}" r="6"/><text class="ek-ntag" x="${X(o.mark[0]) + 8}" y="${Y(o.mark[1]) - 7}">P</text>`;
    g += `<circle class="dm4-end" cx="${X(0)}" cy="${Y(0)}" r="5"/><circle class="dm4-end" cx="${X(a)}" cy="${Y(b)}" r="5"/>`;
    g += `<text class="ek-ntag" x="${X(0) - 4}" y="${Y(0) - 7}">${esc(o.from || 'A')}</text><text class="ek-ntag" x="${X(a) - 4}" y="${Y(b) + 15}">${esc(o.to || 'B')}</text>`;
    return `<svg class="ek-svg dm4-grid" viewBox="0 0 ${W} ${H + 8}" style="max-width:${W + 40}px" role="img" aria-label="street grid ${a} blocks east, ${b} south">${g}</svg>`;
  };

  /* ── words to rearrange ── */
  const WORDS = ['MATER', 'MAMMA', 'GOURMAND', 'OGGOGOGG', 'RARER', 'LAKER', 'RAKER', 'BANANA', 'LETTER', 'COOKBOOK', 'TENNESSEE', 'PEPPER', 'SUCCESS', 'BOOKKEEPER', 'HOPELESSNESS', 'MISSISSIPPI', 'EESS', 'ABRACADABRA'];
  const counts = (w) => { const m = {}; w.split('').forEach((c) => { m[c] = (m[c] || 0) + 1; }); return m; };
  const arrangements = (w) => Object.values(counts(w)).reduce((x, k) => x / fact(k), fact(w.length));

  /* ── probability helpers ── */
  const diceWays = (s, t) => { let c = 0; for (let x = 1; x <= s; x++) for (let y = 1; y <= s; y++) if (x + y === t) c++; return c; };

  const units = [
    { id: 'c1', name: 'BASIC COUNTING TECHNIQUES', week: '4.1' },
    { id: 'c2', name: 'SELECTIONS AND ARRANGEMENTS', week: '4.2' },
    { id: 'c3', name: 'COUNTING WITH FUNCTIONS', week: '4.3' },
    { id: 'c4', name: 'DISCRETE PROBABILITY', week: '4.4' }
  ];
  const topics = [];
  const T = (t) => topics.push(t);

  /* ═════════════ 4.1 BASIC COUNTING TECHNIQUES ═════════════ */
  T({
    id: 'dmaddmul', unit: 'c1', name: 'Addition and multiplication principles',
    lesson: { idea: 'Separate cases ADD: if A and B share nothing, there are |A| + |B| ways to pick one item from A or B. Choices made in sequence MULTIPLY: |A|·|B| ways to pick from A, then from B.', how: ['Ask: is this "one of these OR one of those" (add) or "this AND THEN that" (multiply)?', 'Strings of length n over k symbols: k choices for each of n places: kⁿ (binary: 2ⁿ, ternary: 3ⁿ).', 'Mixed problems: add the cases, multiply inside each case. License plates: 26³·10³ + 26²·10⁴.'], trap: 'Multiplying two separate cases (plates of type 1 TIMES plates of type 2) counts pairs of plates, not plates. Separate cases always add.' },
    gen(d) {
      const t = tier(d, 3), kind = pick([['str', 'menu'], ['menu', 'str', 'plate'], ['plate', 'menu2', 'plate']][t]);
      if (kind === 'str') {
        const k = pick([2, 3, 4, 5]), n = lerp(d, 3, 6), nm = { 2: 'binary', 3: 'ternary', 4: 'quaternary', 5: 'quinary' }[k], a = Math.pow(k, n);
        return { q: `A ${nm} string uses the symbols 0${Array.from({ length: k - 1 }, (_, i) => ', ' + (i + 1)).join('')}. How many ${nm} strings of length ${n} are there?`, a: big(a), w: fill(big(a), [big(Math.pow(n, k)), big(k * n), big(Math.pow(k, n - 1)), k >= n ? big(P(k, n)) : null], nearB(a)), why: `Each of the ${n} places is a separate choice of ${k} symbols, made in sequence: ${k}${sup(n)} = ${big(a)}.` };
      }
      if (kind === 'menu' || kind === 'menu2') {
        const s = int(2, 5), e = int(3, 7), ds = int(2, 4);
        if (kind === 'menu') { const a = s * e * ds; return { q: `A dinner is one soup, one entrée and one dessert. There are ${s} soups, ${e} entrées and ${ds} desserts. How many different dinners?`, a: big(a), w: fill(big(a), [big(s + e + ds), big(s * e + ds), big(s * e)], nearB(a)), why: `Three choices in sequence multiply: ${s}·${e}·${ds} = ${big(a)}.` }; }
        const a = (s + ds) * e;
        return { q: `A meal is an entrée plus EITHER a soup OR a dessert (not both). There are ${s} soups, ${e} entrées and ${ds} desserts. How many different meals?`, a: big(a), w: fill(big(a), [big(s * e * ds), big(s + e + ds), big(s * e + ds)], nearB(a)), why: `Soup-or-dessert is one choice from two separate cases: ${s} + ${ds} = ${s + ds}. Then the entrée multiplies: ${s + ds}·${e} = ${big(a)}.` };
      }
      const L1 = pick([3, 2]), D1 = pick([3, 4]), L2 = L1 === 3 ? 2 : 3, D2 = pick([3, 4]);
      const x = Math.pow(26, L1) * Math.pow(10, D1), y = Math.pow(26, L2) * Math.pow(10, D2), a = x + y;
      return { q: `License plates are either ${L1} letters followed by ${D1} digits, or ${L2} letters followed by ${D2} digits. How many plates are possible?`, a: big(a), w: fill(big(a), [big(x), big(Math.pow(26, L1 + L2) * Math.pow(10, D1 + D2)), big(Math.pow(36, Math.max(L1 + D1, L2 + D2)))], nearB(a)), why: `Multiply inside each case, then add the two cases: 26${sup(L1)}·10${sup(D1)} + 26${sup(L2)}·10${sup(D2)} = ${big(x)} + ${big(y)} = ${big(a)}.` };
    }
  });

  T({
    id: 'dmcases', unit: 'c1', name: 'Counting by cases: colouring a graph',
    lesson: { idea: 'Colour the vertices so no edge joins two vertices of the same colour. Colour them one at a time and multiply the choices, but when the number of choices depends on an earlier decision, split into cases and add.', how: ['Pick an order where each new vertex touches as many coloured ones as possible.', 'If a later count depends on whether two earlier vertices match (like b and d in a 4-cycle), make two cases: they are equal, or they differ.', 'Inside each case multiply; then add the cases. Class answer for the 4-cycle with 4 colours: 4·3·2·2 + 4·3·3 = 84.'], trap: 'Do not multiply 4·3·3·3 around a cycle: the last vertex touches TWO coloured vertices, and whether they share a colour changes its choices.' },
    gen(d) {
      const t = tier(d, 3), g = pick([[GRAPHS[1], GRAPHS[4], GRAPHS[0]], [GRAPHS[0], GRAPHS[2], GRAPHS[3]], [GRAPHS[0], GRAPHS[3], GRAPHS[5]]][t]);
      const k = pick(t === 0 ? [3, 4] : [3, 4, 5]), n = g.ids.length, a = colorings(n, g.e, k);
      const naive = k * Math.pow(k - 1, n - 1);
      return { q: `Using ${k} colours, how many ways are there to colour the vertices of ${g.nm} so that no two adjacent vertices share a colour?`, fig: graphFig(g), a: N(a), w: fill(N(a), [Math.pow(k, n), naive, P(k, n), k * (k - 1) * (k - 2) * (k - 2)].filter((x) => x > 0).map(N), (i) => (a + STEP[i % 12] > 0 ? N(a + STEP[i % 12]) : null)), why: `${g.how(k)} = ${a}.` };
    }
  });

  T({
    id: 'dmauto', unit: 'c1', name: 'Word-chain automata and decision trees',
    lesson: { idea: 'A sentence is a path from v0 to the end ■; it uses one word from each edge on the path. Along one path the choices multiply; different paths are separate cases, so they add.', how: ['List every route from v0 to ■.', 'For each route, multiply the numbers of words on its edges.', 'Add the routes. Equivalently, work left to right: the count at a vertex is the sum, over edges into it, of (count at the start) × (words on the edge).'], trap: 'Adding every edge label, or multiplying them all, mixes the two principles. Multiply along a route, add across routes.' },
    gen(d) {
      const A = automaton(d), pathTxt = A.paths.map((p) => p.join('·')).join(' + ');
      const sumW = A.E.reduce((s, e) => s + e[2], 0), prodW = A.E.reduce((s, e) => s * e[2], 1);
      return { q: 'Each edge of this word-chain automaton is labelled with the number of different words it can carry. A sentence follows a directed path from v0 to ■, taking one word per edge. How many different sentences are there?', fig: A.fig, a: N(A.total), w: fill(N(A.total), [N(sumW), N(prodW), N(A.paths.length), N(A.total - A.paths[A.paths.length - 1].reduce((x, y) => x * y, 1))], (i) => (A.total + STEP[i % 12] > 0 ? N(A.total + STEP[i % 12]) : null)), why: `${A.paths.length} route${A.paths.length > 1 ? 's' : ''}: multiply along each, add across them: ${pathTxt} = ${A.total}.` };
    }
  });

  T({
    id: 'dmpc', unit: 'c1', name: 'Arrangements P(n, r) and selections C(n, r)',
    lesson: { idea: 'Arrangement (order matters, no repeats): P(n, r) = n·(n − 1)·…·(n − r + 1) = n!/(n − r)!. Selection (order does not matter): C(n, r) = P(n, r)/r! = n!/(r!(n − r)!).', how: ['Ask: would swapping two of the chosen items give a different outcome? Yes → arrangement P. No → selection C.', 'Each set of r items can be ordered r! ways, which is why C(n, r) = P(n, r)/r!.', 'Edges of the complete graph Kₙ = pairs of vertices = C(n, 2).'], trap: 'A 3-letter word from 26 magnets is P(26, 3) = 15,600; taking 3 magnets for the car is C(26, 3) = 2,600. Same items, different question.' },
    gen(d) {
      const sc = pick([
        () => { const n = pick([26, 10, 12, 15]), r = lerp(d, 2, 4); return { ord: true, q: `Yifan has ${n} different letter magnets. How many different ${r}-letter strings can he form (no magnet used twice)?`, n, r }; },
        () => { const n = pick([26, 10, 12, 15]), r = lerp(d, 2, 4); return { ord: false, q: `Yifan has ${n} different letter magnets and may take ${r} of them in the car. How many different ways can he choose them?`, n, r }; },
        () => { const n = lerp(d, 6, 14); return { ord: false, q: `How many edges does the complete graph K${String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join('')} have (every pair of its ${n} vertices joined)?`, n, r: 2 }; },
        () => { const n = lerp(d, 8, 20), r = 3; return { ord: true, q: `A club of ${n} members elects a president, a vice-president and a treasurer (three different people). In how many ways?`, n, r }; },
        () => { const n = lerp(d, 8, 20), r = lerp(d, 3, 5); return { ord: false, q: `A club of ${n} members chooses a committee of ${r}. In how many ways?`, n, r }; }
      ])();
      const p = P(sc.n, sc.r), c = C(sc.n, sc.r), a = sc.ord ? p : c;
      return { q: sc.q, a: big(a), w: fill(big(a), [big(sc.ord ? c : p), big(Math.pow(sc.n, sc.r)), big(sc.ord ? fact(sc.r) : c * 2)], nearB(a)), why: sc.ord ? `Order matters and nothing repeats: P(${sc.n}, ${sc.r}) = ${Array.from({ length: sc.r }, (_, i) => sc.n - i).join('·')} = ${big(p)}.` : `Order does not matter: C(${sc.n}, ${sc.r}) = (${Array.from({ length: sc.r }, (_, i) => sc.n - i).join('·')})/${sc.r}! = ${big(p)}/${fact(sc.r)} = ${big(c)}.` };
    }
  });

  /* ═════════════ 4.2 SELECTIONS AND ARRANGEMENTS ═════════════ */
  T({
    id: 'dmurn', unit: 'c2', name: 'Three ways to draw from an urn',
    lesson: { idea: 'Drawing r balls from n numbered balls: in sequence WITH replacement gives nʳ; in sequence WITHOUT replacement gives P(n, r); a handful at once (a subset) gives C(n, r).', how: ['With replacement: every draw has all n options again: n·n·…·n.', 'Without replacement, in order: n·(n − 1)·…·(n − r + 1) = P(n, r).', 'As a handful, order is lost: C(n, r) = P(n, r)/r!. Class example, 10 balls, 4 drawn: 10,000, 5,040, 210.'], trap: '"Replaced after the number is recorded" means numbers CAN repeat: that is nʳ, not P(n, r).' },
    gen(d) {
      const n = lerp(d, 6, 15), r = lerp(d, 3, 5), how = pick(['rep', 'seq', 'set']);
      const vals = { rep: Math.pow(n, r), seq: P(n, r), set: C(n, r) }, a = vals[how];
      const txt = { rep: `drawn one at a time, and each ball is put back after its number is recorded`, seq: `drawn one at a time and not put back; the order of the numbers is recorded`, set: `grabbed together as a handful` }[how];
      return { q: `An urn holds ${n} ping-pong balls numbered 1 to ${n}. ${r} balls are ${txt}. How many different outcomes are there?`, a: big(a), w: fill(big(a), [big(vals.rep), big(vals.seq), big(vals.set), big(C(n + r - 1, r))], nearB(a)), why: { rep: `With replacement, each of the ${r} draws has ${n} options: ${n}${sup(r)} = ${big(a)}.`, seq: `In order, without replacement: P(${n}, ${r}) = ${Array.from({ length: r }, (_, i) => n - i).join('·')} = ${big(a)}.`, set: `A handful is a subset: C(${n}, ${r}) = P(${n}, ${r})/${r}! = ${big(P(n, r))}/${fact(r)} = ${big(a)}.` }[how] };
    }
  });

  T({
    id: 'dmrearr', unit: 'c2', name: 'Rearranging letters with repeats',
    lesson: { idea: 'n different letters can be arranged in n! ways. If a letter repeats k times, swapping its copies changes nothing, so divide by k! for each repeated letter: n!/(k₁!·k₂!·…).', how: ['Count the letters (n) and how many times each one appears.', 'MATER: all different, 5! = 120.', 'MAMMA: 3 M’s and 2 A’s, 5!/(3!·2!) = 10.'], trap: 'Divide by the factorial of EVERY repeated letter, not just the most common one.' },
    gen(d) {
      const pool = WORDS.filter((w) => w.length <= lerp(d, 6, 12) && w.length >= lerp(d, 4, 7));
      const w = pick(pool.length ? pool : WORDS), m = counts(w), a = arrangements(w);
      const reps = Object.entries(m).filter(([, k]) => k > 1);
      const maxK = Math.max(...Object.values(m));
      const denom = reps.length > 1 ? `(${reps.map(([, k]) => `${k}!`).join('·')})` : reps.length ? `${reps[0][1]}!` : '1';
      return { q: `How many different ways are there to arrange the letters ${w}?`, a: big(a), w: fill(big(a), [big(fact(w.length)), big(fact(w.length) / fact(maxK)), big(fact(w.length) / reps.reduce((x, [, k]) => x * k, 1)), big(fact(Object.keys(m).length))], nearB(a)), why: `${w.length} letters${reps.length ? `, with ${reps.map(([c, k]) => `${k} ${c}’s`).join(', ')}` : ', all different'}: ${w.length}!/${denom} = ${big(fact(w.length))}/${big(reps.reduce((x, [, k]) => x * fact(k), 1))} = ${big(a)}.` };
    }
  });

  T({
    id: 'dmroutes', unit: 'c2', name: 'Grid routes as strings',
    lesson: { idea: 'A direct route a blocks east and b blocks south is a string of a E’s and b S’s, e.g. EESS. So the routes are counted by rearranging that string: C(a + b, a).', how: ['Write a route as its moves: E for one block east, S for one block south.', 'Every route is an arrangement of a E’s and b S’s, and every arrangement is a route.', 'Through a corner P: routes A→P times routes P→B.'], trap: 'C(a + b, a) and C(a + b, b) are equal; (a + b)! alone counts each route many times over.' },
    gen(d) {
      const a = lerp(d, 2, 6) + int(0, 1), b = lerp(d, 2, 5);
      if (tier(d, 3) >= 1 && chance(0.5)) {
        const i = int(1, a - 1), j = int(1, Math.max(1, b - 1)), x = C(i + j, i), y = C(a - i + b - j, a - i), ans = x * y;
        return { q: `Routes go only east or south along the streets. How many direct routes from A to B pass through the corner P?`, fig: gridSvg(a, b, { mark: [i, j] }), a: big(ans), w: fill(big(ans), [big(C(a + b, a)), big(x + y), big(C(a + b, a) - ans)], nearB(ans)), why: `A→P is ${i} east and ${j} south: C(${i + j}, ${i}) = ${x}. P→B is ${a - i} east and ${b - j} south: C(${a - i + b - j}, ${a - i}) = ${y}. Multiply: ${x}·${y} = ${big(ans)}.` };
      }
      const ans = C(a + b, a);
      return { q: `How many different direct routes (only east or south) go from A to B?`, fig: gridSvg(a, b), a: big(ans), w: fill(big(ans), [big(fact(a + b)), big(a * b), big(Math.pow(2, a + b)), big(C(a + b, a) * 2)], nearB(ans)), why: `Each route is a string of ${a} E’s and ${b} S’s (like ${'E'.repeat(a)}${'S'.repeat(b)}): C(${a + b}, ${a}) = ${a + b}!/(${a}!·${b}!) = ${big(ans)}.` };
    }
  });

  T({
    id: 'dmstars', unit: 'c2', name: 'Dog bones: identical items into distinct groups',
    lesson: { idea: 'Giving n identical bones to k different dogs = placing k − 1 fences among n bones = arranging n ●’s and k − 1 |’s: C(n + k − 1, k − 1). The same count answers taco orders from k types and non-negative solutions of x₁ + … + xₖ = n.', how: ['Draw the bones as ● and the dividers as |: ●●|●|●●●|| means 2, 1, 3, 0, 0.', 'There are n + k − 1 symbols, and you choose where the k − 1 fences go: C(n + k − 1, k − 1).', 'If every dog must get at least one bone, give each one first, then share the remaining n − k: C(n − 1, k − 1).'], trap: 'k groups need k − 1 fences, not k. 8 bones, 5 dogs: C(12, 4) = 495.' },
    gen(d) {
      const n = lerp(d, 5, 12), k = lerp(d, 3, 6), atLeast = tier(d, 3) >= 1 && chance(0.4);
      const ctx = pick([
        { q: `How many ways are there to give ${n} identical dog bones to ${k} different dogs${atLeast ? ', if every dog gets at least one bone' : ''}?` },
        { q: `A taco stand has ${k} types of taco. How many different orders of ${n} tacos are there${atLeast ? ' with at least one of every type' : ''}?` },
        { q: `How many solutions in ${atLeast ? 'positive' : 'non-negative'} integers does ${k === 3 ? 'x₁ + x₂ + x₃' : `x₁ + x₂ + … + x${'₀₁₂₃₄₅₆₇₈₉'[k]}`} = ${n} have?` }
      ]);
      const a = atLeast ? C(n - 1, k - 1) : C(n + k - 1, k - 1);
      return { q: ctx.q, a: big(a), w: fill(big(a), [big(atLeast ? C(n + k - 1, k - 1) : C(n + k - 1, k)), big(Math.pow(k, n)), big(C(n, k)), big(C(n + k, k - 1))], nearB(a)), why: atLeast ? `Hand out one to each of the ${k} first; ${n - k} are left to share freely: C(${n - k} + ${k} − 1, ${k} − 1) = C(${n - 1}, ${k - 1}) = ${big(a)}.` : `${n} ●’s and ${k - 1} fences make ${n + k - 1} symbols; choose where the fences go: C(${n + k - 1}, ${k - 1}) = ${big(a)}.` };
    }
  });

  const POKER = {
    all: ['C(52, 5)', 2598960], flush: ['4·C(13, 5)', 5148], straight: ['10·4⁵', 10240], sflush: ['10·4', 40], full: ['13·C(4, 3)·12·C(4, 2)', 3744],
    two: ['C(13, 2)·C(4, 2)·C(4, 2)·44', 123552], four: ['13·48', 624], three: ['13·C(4, 3)·C(12, 2)·4²', 54912], pair: ['13·C(4, 2)·C(12, 3)·4³', 1098240]
  };
  const PNAME = { all: 'five-card hands', flush: 'flushes (five cards of one suit)', straight: 'straights (five consecutive values, ace high or low)', sflush: 'straight flushes', full: 'full houses (three of one value, two of another)', two: 'two-pair hands', four: 'four-of-a-kind hands', three: 'three-of-a-kind hands (no full house)', pair: 'one-pair hands' };
  const PWHY = { all: 'Any 5 of the 52 cards, order ignored.', flush: 'Choose the suit (4), then 5 of its 13 values.', straight: 'Choose the lowest value (A, 2, …, 10: 10 ways), then a suit for each of the 5 cards (4⁵).', sflush: '10 possible straights, each in one of 4 suits.', full: 'The triple’s value (13) and which 3 of its 4 suits; the pair’s value (12 left) and which 2 suits.', two: 'Two values for the pairs (C(13, 2)), suits for each pair (C(4, 2) each), then a fifth card of another value (52 − 8 = 44).', four: 'The value (13), all four of its cards, then any one of the other 48 cards.', three: 'The value and 3 of its suits, then 2 different other values (C(12, 2)), each in any suit (4²).', pair: 'The pair’s value and 2 suits, then 3 different other values (C(12, 3)), each in any suit (4³).' };
  T({
    id: 'dmpoker', unit: 'c2', name: 'Poker hands',
    lesson: { idea: 'A poker hand is a 5-card subset of the 52-card deck: C(52, 5) = 2,598,960 hands. Count a type of hand by building it in stages: choose the values, then the suits, and multiply.', how: ['Full house: 13·C(4, 3) for the triple, 12·C(4, 2) for the pair = 3,744.', 'Flush: 4·C(13, 5) = 5,148. Straight: 10·4⁵ = 10,240. So a flush is rarer and beats a straight.', 'Rarest to most common: straight flush 40, four of a kind 624, full house 3,744, flush 5,148, straight 10,240, three of a kind 54,912, two pair 123,552, one pair 1,098,240.'], trap: 'Two pair: choose the two pair values TOGETHER with C(13, 2). Using 13·12 counts every hand twice (the order of the pairs does not matter).' },
    gen(d) {
      const keys = Object.keys(POKER).filter((k) => k !== 'all' || tier(d, 3) === 0);
      const kind = pick(tier(d, 3) === 0 ? ['count', 'count', 'beat'] : ['count', 'expr', 'beat']);
      if (kind === 'beat') {
        const [x, y] = shuffle(keys.filter((k) => k !== 'all')).slice(0, 2), rare = POKER[x][1] < POKER[y][1] ? x : y, other = rare === x ? y : x;
        const lab = (k) => PNAME[k].replace(/ \(.*\)/, '').replace(/ hands$/, '').replace(/s$/, '');
        return { q: `In poker the rarer hand wins. Which wins: a ${lab(x)} or a ${lab(y)}?`, a: `${lab(rare)} (${big(POKER[rare][1])} hands)`, w: [`${lab(other)} (${big(POKER[other][1])} hands)`, `They tie: both ${big(POKER[rare][1])} hands`, `Neither: it depends on the suits`], why: `${lab(rare)}: ${POKER[rare][0]} = ${big(POKER[rare][1])}. ${lab(other)}: ${POKER[other][0]} = ${big(POKER[other][1])}. Fewer hands = rarer = it wins.` };
      }
      const k = pick(keys), [ex, v] = POKER[k];
      if (kind === 'expr') {
        const wrongEx = { full: ['13·C(4, 3)·13·C(4, 2)', 'C(13, 2)·C(4, 3)·C(4, 2)', '13·12·C(4, 3)'], two: ['13·12·C(4, 2)·C(4, 2)·44', 'C(13, 2)·C(4, 2)·C(4, 2)·48', 'C(13, 3)·C(4, 2)·C(4, 2)'], flush: ['C(52, 5)/4', '4·13⁵', 'C(13, 5)'], straight: ['10·4', '9·4⁵', '10·C(4, 5)'], four: ['13·52', '13·C(4, 4)', '13·12·4'], three: ['13·C(4, 3)·12·11·4²', '13·C(4, 3)·C(12, 2)', '13·C(4, 3)·48·44'], pair: ['13·C(4, 2)·12·11·10·4³', '13·C(4, 2)·C(12, 3)', 'C(13, 2)·C(4, 2)·C(12, 3)'], sflush: ['10·4⁵', '9·4', '4·C(13, 5)'], all: ['52·51·50·49·48', '52⁵', 'C(52, 4)'] }[k];
        return { q: `Which expression counts the ${PNAME[k]}?`, a: ex, w: wrongEx, why: `${PWHY[k]} ${ex} = ${big(v)}.` };
      }
      return { q: `How many ${PNAME[k]} are there in a 52-card deck?`, a: big(v), w: fill(big(v), shuffle(Object.keys(POKER).filter((x) => x !== k)).slice(0, 3).map((x) => big(POKER[x][1])), nearB(v)), why: `${PWHY[k]} ${ex} = ${big(v)}.` };
    }
  });

  T({
    id: 'dmpascal', unit: 'c2', name: 'Combination identities',
    lesson: { idea: 'C(n, k) = C(n, n − k): choosing the k you take is the same as choosing the n − k you leave. Pascal’s rule C(n, k) = C(n − 1, k − 1) + C(n − 1, k): either the first item is chosen (then pick k − 1 more from n − 1) or it is not (pick all k from the other n − 1).', how: ['To use symmetry, replace k by n − k when that is smaller: C(20, 17) = C(20, 3) = 1,140.', 'Pascal’s rule builds each row of Pascal’s triangle from the row above.', 'C(n, 0) = C(n, n) = 1 and C(n, 1) = n.'], trap: 'Pascal’s rule adds two numbers from the row ABOVE (n − 1), not from row n itself.' },
    gen(d) {
      const n = lerp(d, 6, 22), k = int(2, Math.max(2, Math.floor(n / 2) - 1)), kind = pick(tier(d, 3) === 0 ? ['sym', 'pas'] : ['sym', 'pas', 'which']);
      if (kind === 'sym') { const a = C(n, k); return { q: `Compute C(${n}, ${n - k}).`, a: big(a), w: fill(big(a), [big(P(n, k)), big(C(n, k - 1)), big(C(n, k + 1))], nearB(a)), why: `C(${n}, ${n - k}) = C(${n}, ${k}) (take ${k} or leave ${k}) = ${big(P(n, k))}/${k}! = ${big(a)}.` }; }
      if (kind === 'pas') { const x = C(n - 1, k - 1), y = C(n - 1, k), a = x + y; return { q: `C(${n - 1}, ${k - 1}) = ${big(x)} and C(${n - 1}, ${k}) = ${big(y)}. What is C(${n}, ${k})?`, a: big(a), w: fill(big(a), [big(x * y), big(y - x), big(y), big(2 * y)], nearB(a)), why: `Pascal’s rule: C(${n}, ${k}) = C(${n - 1}, ${k - 1}) + C(${n - 1}, ${k}) = ${big(x)} + ${big(y)} = ${big(a)}.` }; }
      return { q: `Which of these always equals C(${n}, ${k})?`, a: `C(${n}, ${n - k})`, w: [`C(${n - 1}, ${k}) + C(${n - 1}, ${k + 1})`, `C(${n}, ${k - 1}) + C(${n}, ${k})`, `P(${n}, ${k})·${k}!`], why: `Symmetry: C(${n}, ${k}) = C(${n}, ${n - k}). (Pascal’s rule would be C(${n - 1}, ${k - 1}) + C(${n - 1}, ${k}); and P(${n}, ${k}) = C(${n}, ${k})·${k}!, not the other way round.)` };
    }
  });

  /* ═════════════ 4.3 COUNTING WITH FUNCTIONS ═════════════ */
  T({
    id: 'dmbij', unit: 'c3', name: 'Counting by one-to-one correspondence',
    lesson: { idea: 'If there is a one-to-one correspondence (a bijection) between X and Y, then |X| = |Y|. So count something easier that matches your objects exactly.', how: ['Single-elimination tournament: every game has exactly one loser and everyone but the champion loses exactly once, so games = players − 1 (270 players → 269 games).', 'Lines in general position (no two parallel, no three through one point): every triangle ↔ a set of 3 lines, so C(n, 3) triangles.', 'n points on a circle, all chords drawn, no three chords through one point: every crossing inside ↔ 4 points on the circle, so C(n, 4) crossings. Triangles in Kₙ ↔ 3 vertices: C(n, 3).'], trap: 'Byes do not change the tournament count: count losers, not rounds.' },
    gen(d) {
      const sc = pick([
        () => { const n = lerp(d, 20, 400) + int(0, 9); return { q: `A single-elimination tournament starts with ${n} players (odd rounds give one player a bye). How many games are played in total?`, a: n - 1, w: [Math.ceil(n / 2), Math.ceil(Math.log2(n)), n, Math.floor(n / 2) * 2], why: `Each game makes exactly one loser and each player except the champion loses exactly once: games ↔ losers, so ${n} − 1 = ${n - 1} games.` }; },
        () => { const n = lerp(d, 5, 12); return { q: `${n} lines are drawn, no two parallel and no three through one point. How many triangles do they form?`, a: C(n, 3), w: [C(n, 2), P(n, 3), n * (n - 1), C(n, 4)], why: `Every 3 lines meet pairwise in 3 points and make one triangle, and every triangle comes from its 3 lines: C(${n}, 3) = ${C(n, 3)}.` }; },
        () => { const n = lerp(d, 6, 12); return { q: `${n} points on a circle are all joined by chords; no three chords cross at one point. How many crossing points lie inside the circle?`, a: C(n, 4), w: [C(n, 2), C(n, 3), C(C(n, 2), 2), P(n, 4)], why: `Any 4 points on the circle give exactly one crossing (the two diagonals of their quadrilateral), and each crossing comes from 4 points: C(${n}, 4) = ${C(n, 4)}.` }; },
        () => { const n = lerp(d, 5, 12); return { q: `How many triangular subgraphs does the complete graph on ${n} vertices contain?`, a: C(n, 3), w: [C(n, 2), P(n, 3), C(n, 3) * 3, n * (n - 1) / 2 * (n - 2)], why: `In a complete graph any 3 vertices are pairwise joined, so 3 vertices ↔ one triangle: C(${n}, 3) = ${C(n, 3)}.` }; }
      ])();
      return { q: sc.q, a: big(sc.a), w: fill(big(sc.a), sc.w.map(big), nearB(sc.a)), why: sc.why };
    }
  });

  T({
    id: 'dmnto1', unit: 'c3', name: 'Counting with n-to-one functions',
    lesson: { idea: 'f : X → Y is n-to-one if every y in the image has exactly n preimages. If such an f maps X onto Y, then |X| = n·|Y|, so |Y| = |X|/n.', how: ['Campfire: 10 people, only neighbours matter. Linear seatings: 10!. Each circle comes from 10 rotations × 2 directions = 20 of them: 10!/20.', 'LAKER → RAKER (replace L by R) is 2-to-one, so arrangements of RAKER = 5!/2 = 60.', 'Letters with repeats are the same idea: n!/(k!) because k! arrangements map to each word.'], trap: 'Around a circle, if left and right also do not matter, divide by 2n, not just n.' },
    gen(d) {
      const sc = pick([
        () => { const n = lerp(d, 5, 10); const a = fact(n) / (2 * n); return { q: `${n} people sit in a circle around a campfire. Only who sits next to whom matters (not where, and not left versus right). How many seating arrangements are there?`, a, w: [fact(n), fact(n) / n, fact(n - 1), fact(n) / 2], why: `${n}! straight-line seatings; each circle comes from ${n} rotations × 2 directions = ${2 * n} of them, so f is ${2 * n}-to-one: ${n}!/${2 * n} = ${big(a)}.` }; },
        () => { const n = lerp(d, 5, 10); const a = fact(n - 1); return { q: `${n} people sit at a round table. Seatings that are rotations of each other are the same, but left and right DO matter. How many seatings?`, a, w: [fact(n), fact(n - 1) / 2, fact(n) / 2, n * n], why: `${n}! line seatings map ${n}-to-one onto circles (the ${n} rotations): ${n}!/${n} = (${n} − 1)! = ${big(a)}.` }; },
        () => { const p = pick([24, 60, 120, 360, 720, 5040]), n = pick([2, 3, 4, 6].filter((x) => p % x === 0)), a = p / n; return { q: `f : X → Y is ${n}-to-one and onto, and |X| = ${p}. What is |Y|?`, a, w: [p * n, p - n, p / (n * 2)], why: `Every element of Y has exactly ${n} preimages, so |X| = ${n}·|Y|: |Y| = ${p}/${n} = ${a}.` }; },
        () => { const w = pick(['RAKER', 'RARER', 'MAMMA', 'BANANA', 'PEPPER', 'LETTER']), a = arrangements(w), m = counts(w), reps = Object.entries(m).filter(([, k]) => k > 1); return { q: `Using an n-to-one function from the arrangements of ${w.length} distinct letters, count the arrangements of ${w}.`, a, w: [fact(w.length), fact(w.length) / 2, a * 2], why: `Label the repeated letters so all ${w.length} are distinct: ${w.length}! arrangements. Erasing the labels is ${reps.map(([, k]) => k + '!').join('·')}-to-one onto arrangements of ${w}: ${w.length}!/${reps.length > 1 ? '(' + reps.map(([, k]) => k + '!').join('·') + ')' : reps[0][1] + '!'} = ${big(a)}.` }; }
      ])();
      return { q: sc.q, a: big(sc.a), w: fill(big(sc.a), sc.w.map(big), nearB(sc.a)), why: sc.why };
    }
  });

  T({
    id: 'dmpigeon', unit: 'c3', name: 'The pigeonhole principle',
    lesson: { idea: 'If n pigeons go into r holes and n > r, some hole holds at least two. More generally, to force k in one hole you need r(k − 1) + 1 pigeons.', how: ['Find the holes (colours, suits, birthdays) and the pigeons (socks, cards, people).', 'Worst case: fill every hole up to k − 1, then one more forces k: r(k − 1) + 1.', 'Ramsey: among any 6 people there are 3 mutual friends or 3 mutual strangers, R(3, 3) = 6 (5 people are not enough).'], trap: '"Sure to get two RED socks" is a different question: in the worst case you first grab every green sock.' },
    gen(d) {
      const sc = pick([
        () => { const c = lerp(d, 2, 6); return { q: `A drawer has socks in ${c} colours (plenty of each). How many socks must you grab, without looking, to be sure of a matching pair?`, a: c + 1, w: [c, 2 * c, 2 * c + 1], why: `${c} colours are the holes. ${c} socks could all differ; the ${c + 1}th must match one: ${c + 1}.` }; },
        () => { const r = int(8, 14), g = int(10, 16); return { q: `A drawer holds ${r} red and ${g} green socks. How many must you grab to be sure of TWO RED socks?`, a: g + 2, w: [3, r + 1, g + 1], why: `Worst case you grab all ${g} green socks first, then you need 2 red: ${g} + 2 = ${g + 2}.` }; },
        () => { const k = lerp(d, 2, 5); return { q: `How many cards must you draw from a 52-card deck to be sure of having ${k} cards of the same suit?`, a: 4 * (k - 1) + 1, w: [4 * k, 4 * (k - 1), k + 4], why: `4 suits are the holes. ${4 * (k - 1)} cards can hold ${k - 1} of every suit; one more forces ${k}: 4·(${k} − 1) + 1 = ${4 * (k - 1) + 1}.` }; },
        () => { const k = lerp(d, 2, 4); return { q: `What is the smallest club that is sure to have ${k} members sharing a birthday (366 possible birthdays)?`, a: 366 * (k - 1) + 1, w: [366 * k, 365 * (k - 1) + 1, 366 * (k - 1)], why: `366 birthdays are the holes: 366·(${k} − 1) + 1 = ${big(366 * (k - 1) + 1)}.` }; },
        () => { const n = lerp(d, 5, 20); return { q: `In a round-robin tournament with ${n} players, nobody goes undefeated. Why must two players have the same number of wins? How many different win totals are possible?`, a: n - 1, w: [n, n - 2, n + 1], why: `Each player plays ${n - 1} games, and with no one undefeated the wins are 0, 1, …, ${n - 2}: only ${n - 1} totals for ${n} players, so two must match.` }; },
        () => ({ q: 'What is the smallest group size that always contains 3 people who all know each other or 3 who are all strangers (R(3, 3))?', a: 6, w: [5, 3, 7], why: 'With 6: one person has 5 others, so (pigeonhole) at least 3 of those edges have the same colour; those 3 either contain an edge of that colour (a triangle) or form a triangle of the other colour. A pentagon/pentagram colouring shows 5 is not enough: R(3, 3) = 6.' })
      ])();
      return { q: sc.q, a: big(sc.a), w: fill(big(sc.a), sc.w.map(big), nearB(sc.a)), why: sc.why };
    }
  });

  /* ═════════════ 4.4 DISCRETE PROBABILITY ═════════════ */
  T({
    id: 'dmprob', unit: 'c4', name: 'Probability as counting: |A|/|U|',
    lesson: { idea: 'When every outcome is equally likely, P(A) = |A|/|U|: the size of the event over the size of the sample space. Both are counting problems.', how: ['Write the sample space so its outcomes are equally likely: two dice give 36 ORDERED pairs, two coins give HH, HT, TH, TT.', 'Count the event: rolling 8 with two dice is {(2,6), (3,5), (4,4), (5,3), (6,2)}, so 5/36.', 'Use C(n, r) when choosing: 3 boys from a class of 10 boys and 10 girls: C(10, 3)/C(20, 3). Complements: P(not A) = 1 − P(A).'], trap: 'HH, HT, TT are not equally likely: HT and TH are two outcomes. That is why the doughnut coin-flip is unfair (Danny wins 1/2).' },
    gen(d) {
      const sc = pick([
        () => { const s = pick([4, 6]), t = int(3, 2 * s - 1), c = diceWays(s, t); return { q: `Two fair ${s}-sided dice are rolled. What is the probability that the total is ${t}?`, p: c, qq: s * s, w: [fr(c, 2 * s - 1), fr(1, 2 * s - 1), fr(c + 1, s * s)], why: `${s}·${s} = ${s * s} ordered pairs; the total ${t} comes from ${c} of them: ${fr(c, s * s)}.` }; },
        () => { const n = lerp(d, 4, 10), k = int(1, n - 1), c = C(n, k), not = tier(d, 3) >= 1 && chance(0.4); return { q: `A fair coin is flipped ${n} times. What is the probability of ${not ? 'NOT getting exactly' : 'exactly'} ${k} heads?`, p: not ? Math.pow(2, n) - c : c, qq: Math.pow(2, n), w: [fr(not ? c : Math.pow(2, n) - c, Math.pow(2, n)), fr(k, n), fr(1, Math.pow(2, n))], why: `2${sup(n)} = ${Math.pow(2, n)} equally likely strings of H and T; exactly ${k} heads in C(${n}, ${k}) = ${c} of them${not ? `; the complement is ${Math.pow(2, n)} − ${c} = ${Math.pow(2, n) - c}` : ''}: ${fr(not ? Math.pow(2, n) - c : c, Math.pow(2, n))}.` }; },
        () => { const N2 = pick([6, 8, 10, 12]), r = 3; return { q: `A class has ${N2} boys and ${N2} girls. The teacher picks ${r} students at random. What is the probability that all ${r} are boys?`, p: C(N2, r), qq: C(2 * N2, r), w: [fr(1, 8), fr(C(N2, r), C(2 * N2, r) * 2), fr(N2, 2 * N2)], why: `Sample space: C(${2 * N2}, ${r}) = ${C(2 * N2, r)} groups. Event: C(${N2}, ${r}) = ${C(N2, r)} all-boy groups: ${fr(C(N2, r), C(2 * N2, r))}. (Not 1/8: picking without replacement changes the odds.)` }; },
        () => { const who = pick([['Danny', 'one heads and one tails', 2], ['Manny', 'two heads', 1], ['Lanny', 'two tails', 1]]); return { q: `Two fair coins are flipped. Manny gets the doughnut on two heads, Lanny on two tails, Danny on one of each. What is the probability that ${who[0]} gets it?`, p: who[2], qq: 4, w: [fr(1, 3), fr(3, 4), who[2] === 2 ? fr(1, 4) : fr(1, 2)], why: `Four equally likely outcomes: HH, HT, TH, TT. ${who[0]} wins on ${who[1]}: ${who[2]} of 4 = ${fr(who[2], 4)}. So the scheme is not fair.` }; },
        () => { const a = lerp(d, 3, 5), b = lerp(d, 2, 4), i = int(1, a - 1), j = int(1, b - 1), x = C(i + j, i) * C(a - i + b - j, a - i), tot = C(a + b, a); return { q: `Commuters walk ${a} blocks east and ${b} blocks south from T to B, each choosing a direct route at random. What is the probability that a commuter passes corner P?`, fig: gridSvg(a, b, { mark: [i, j], from: 'T', to: 'B' }), p: x, qq: tot, w: [fr(1, (a + 1) * (b + 1)), fr(C(i + j, i), tot), fr(Math.max(1, tot - x), tot)], why: `Direct routes: C(${a + b}, ${a}) = ${tot}. Through P: C(${i + j}, ${i})·C(${a - i + b - j}, ${a - i}) = ${x}. Probability ${fr(x, tot)}.` }; }
      ])();
      const a = fr(sc.p, sc.qq);
      return { q: sc.q, fig: sc.fig, a, w: fill(a, sc.w, nearF(sc.p, sc.qq)), why: sc.why };
    }
  });

  T({
    id: 'dmexpect', unit: 'c4', name: 'Expected value',
    lesson: { idea: 'A random variable X is a number produced by a random experiment. Its expected value is E(X) = x₁·P(X = x₁) + x₂·P(X = x₂) + … : the probability-weighted average of its values.', how: ['List the values X can take and the probability of each.', 'Multiply each value by its probability and add.', 'If all values are equally likely, E(X) is just their mean: X from {1, 3, 5, 7} gives 4. Heads in 3 flips: 0·1/8 + 1·3/8 + 2·3/8 + 3·1/8 = 1.5.'], trap: 'E(X) need not be a value X can take: one die has E(X) = 3.5.' },
    gen(d) {
      const sc = pick([
        () => { const s = sample(), sum = s.reduce((x, y) => x + y, 0); return { q: `X is chosen at random from the set {${s.join(', ')}}. What is E(X)?`, p: sum, qq: s.length, w: [fr(sum, s.length - 1), fr(s[0] + s[s.length - 1], 2), fr(sum, 1), fr(sum + 1, s.length)], why: `All ${s.length} values are equally likely, so E(X) is their mean: (${s.join(' + ')})/${s.length} = ${fr(sum, s.length)}.` }; },
        () => { const n = lerp(d, 2, 6); const terms = Array.from({ length: n + 1 }, (_, k) => `${k}·${C(n, k)}/${Math.pow(2, n)}`); return { q: `X is the number of heads in ${n} flips of a fair coin. What is E(X)?`, p: n, qq: 2, w: [fr(n, 4), fr(n + 1, 2), fr(n - 1, 2)], why: `P(X = k) = C(${n}, k)/2${sup(n)}. E(X) = ${terms.join(' + ')} = ${fr(n, 2)}.` }; },
        () => { const s = pick([4, 6, 8]), two = chance(0.5); return { q: two ? `Two fair ${s}-sided dice are rolled; X is the total. What is E(X)?` : `A fair ${s}-sided die is rolled; X is the number shown. What is E(X)?`, p: two ? s + 1 : s + 1, qq: two ? 1 : 2, w: two ? [fr(s + 1, 2), fr(2 * s, 1), fr(s, 1)] : [fr(s, 2), fr(s + 1, 1), fr(s - 1, 2)], why: two ? `Each die averages (1 + ${s})/2 = ${fr(s + 1, 2)}, and the totals add: E(X) = 2·${fr(s + 1, 2)} = ${s + 1}. (Or weight each total 2…${2 * s} by its probability.)` : `Each face has probability 1/${s}: E(X) = (1 + 2 + … + ${s})/${s} = ${fr(s * (s + 1) / 2, s)}.` }; },
        () => { const win = pick([5, 10, 12, 20]), lose = pick([1, 2, 3]), pw = pick([[1, 6], [1, 4], [1, 3], [1, 5]]); const num = win * pw[0] - lose * (pw[1] - pw[0]); return { q: `A game pays you $${win} with probability ${pw[0]}/${pw[1]}; otherwise you pay $${lose}. What is your expected gain in dollars?`, p: num, qq: pw[1], w: [fr(win * pw[0], pw[1]), fr(win - lose, 2), fr(num + lose * pw[1], pw[1])], why: `E = ${win}·${pw[0]}/${pw[1]} + (−${lose})·${pw[1] - pw[0]}/${pw[1]} = ${fr(num, pw[1])}.` }; }
      ])();
      const a = fr(sc.p, sc.qq);
      return { q: sc.q, a, w: fill(a, sc.w, (i) => { const v = sc.p + STEP[i % 12] * sc.qq; return fr(v, sc.qq); }), why: sc.why };
    }
  });
  function sample() { const k = int(3, 6), out = new Set(); while (out.size < k) out.add(int(1, 15)); return [...out].sort((a, b) => a - b); }

  /* ═════════════ LEARN animations: class-slide examples ═════════════ */
  const Fr = (fig, note) => ({ fig, note });
  const ENDS = {};
  topics.find((t) => t.id === 'dmcases').anim = () => {
    const g = GRAPHS[0], tag = (o) => ({ nl: o });
    return [
      Fr(graphFig(g), 'Class example: colour this 4-cycle with red, green, blue and violet so that no edge joins two vertices of the same colour.'),
      Fr(graphFig(g, { ns: { b: 'cur', d: 'cur' } }), 'Vertices a and c both touch b AND d, so their choices depend on whether b and d match. Split into two cases.'),
      Fr(graphFig(g, Object.assign({ ns: { b: 'done', d: 'done', a: 'cur', c: 'cur' } }, tag({ b: '4', d: '3', a: '2', c: '2' }))), 'Case 1, b ≠ d: 4 choices for b, 3 for d; then a and c must avoid two colours: 2 each. 4·3·2·2 = <b>48</b>.'),
      Fr(graphFig(g, Object.assign({ ns: { b: 'done', d: 'done', a: 'cur', c: 'cur' } }, tag({ b: '4', d: '=b', a: '3', c: '3' }))), 'Case 2, b = d: 4 choices for the shared colour; a and c avoid only one colour: 3 each. 4·3·3 = <b>36</b>.'),
      Fr(boxes('total', ['48', '+', '36', '=', '84'], ['', '', '', '', 'ok']), 'The cases do not overlap, so add them: 4·3·2·2 + 4·3·3 = <b>84</b> colourings.')
    ];
  };
  ENDS.dmcases = '84';
  topics.find((t) => t.id === 'dmstars').anim = () => {
    const row = (s, cls) => boxes('order', s.split(''), cls);
    return [
      Fr(row('●●●●●●●●'), 'Class example: 8 identical bones for 5 different dogs. The bones are all alike, so only how many each dog gets matters.'),
      Fr(row('●●|●|●●●||●●', [0, 0, 'cur', 0, 'cur', 0, 0, 0, 'cur', 'cur'].map((x) => x || '')), 'Put 4 fences between them to make 5 areas, one per dog: ●●|●|●●●||●● means 2, 1, 3, 0 and 2 bones.'),
      Fr(row('|●●●●●●●●|||', ['cur', '', '', '', '', '', '', '', '', 'cur', 'cur', 'cur']), 'Every arrangement of 8 ●’s and 4 |’s is a way to share the bones, and every way is one arrangement: |●●●●●●●●||| gives all 8 to the second dog.'),
      Fr(boxes('count', ['12 symbols', 'choose 4 for fences', 'C(12, 4)', '= 495'], ['', '', '', 'ok']), 'So count arrangements of 12 symbols with 4 fences: <b>C(12, 4) = 495</b>. The same count answers 8 tacos from 5 types, and x₁ + … + x₅ = 8.')
    ];
  };
  ENDS.dmstars = 'C(12, 4) = 495';
  topics.find((t) => t.id === 'dmroutes').anim = () => [
    Fr(gridSvg(2, 2), 'Class example: how many direct routes go from A to B, moving only east and south?'),
    Fr(gridSvg(2, 2, { path: 'EESS' }), 'Write each route as its moves: this one is <b>EESS</b>.'),
    Fr(gridSvg(2, 2, { path: 'ESES' }), 'This one is ESES. Every route is a string of 2 E’s and 2 S’s, and every such string is a route.'),
    Fr(gridSvg(2, 2, { path: 'SSEE' }), 'So count the rearrangements of EESS: 4!/(2!·2!) = C(4, 2) = <b>6</b> routes (EESS, ESES, ESSE, SEES, SESE, SSEE).')
  ];
  ENDS.dmroutes = 'C(4, 2) = <b>6</b>';
  topics.find((t) => t.id === 'dmprob').anim = () => {
    const cells = []; for (let x = 1; x <= 6; x++) { const row = []; for (let y = 1; y <= 6; y++) row.push(`${x},${y}`); cells.push(row); }
    return [
      Fr(EK.grid(cells), 'Class example: roll two six-sided dice. The sample space is the 36 ORDERED pairs (first die, second die), all equally likely.'),
      Fr(EK.grid(cells, (r, c) => (r + c + 2 === 8 ? 'hl' : '')), 'The event "total 8" is {(2,6), (3,5), (4,4), (5,3), (6,2)}: 5 cells.'),
      Fr(boxes('P(8)', ['|event|', '5', '|space|', '36', '= 5/36'], ['', '', '', '', 'ok']), 'P(total 8) = |A|/|U| = <b>5/36</b> ≈ 0.139.')
    ];
  };
  ENDS.dmprob = '5/36';

  pack.units.push(...units);
  pack.topics.push(...topics);
  pack.course = 'DISCRETE MATH · CH3–4';
  pack.blurb = 'Chapter 3, recursive thinking (recurrences, closed forms, recursive definitions, induction, recursive data structures), and chapter 4, quantitative thinking (counting, selections and arrangements, counting with functions, discrete probability).';
  window.DM4 = { fact, P, C, colorings, GRAPHS, automaton, arrangements, diceWays, POKER };
  window.DM4_ANIM_ENDS = ENDS;
})();
