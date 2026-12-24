/* EXAMLAB // ELECTRIC CIRCUITS · CH5 PATTERN DEMOS: linearity, superposition, source transformation, Thevenin, Norton,
 * maximum power. Same player and format as packs/eec-demo.js (load that first); each family has its own fixed phases.
 * A circuit is a list of parts (sh = branch to ground, se = on the top rail, br = a bridge over the top) that is both drawn
 * (lad) and solved (solve). The worked numbers come from hand formulas; run.chk pairs them with the solver's for
 * tools/check-eec.mjs. Units: kΩ, V, mA, mW. Currents count down through a branch and to the right on the rail. */
(function () {
  'use strict';
  const C = window.EEC, X = window.EEC_DEMO;
  const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'eec');
  if (!pack || !X) return;
  const { el, wire, gnd, dot, term, lab, txt, build } = X;

  /* ── numbers: a short decimal when it is exact, else a fraction ── */
  const q = (x) => { const s = C.num(x); return Math.abs(+s.replace('−', '-') - x) < 1e-9 ? s : C.frac(x); };
  const V = (x) => `${q(x)} V`, mA = (x) => `${q(x)} mA`, K = (x) => `${q(x)} kΩ`, p = (x) => (x < 0 || q(x).includes('/') ? `(${q(x)})` : q(x));
  const co = (x) => (x === 1 ? '' : q(x)); // coefficient: 1·Iₓ is written Iₓ
  const about = (x) => (q(x).includes('/') ? ` (≈ ${C.num(x)})` : '');
  const f = (x) => [x, mA(Math.abs(x))];
  const par = (...r) => 1 / r.reduce((s, x) => s + 1 / x, 0);

  /* ── parts ── */
  const R = (id, v, x) => Object.assign({ k: 'R', id, v, label: K(v) }, x);
  const Vs = (id, v, x) => Object.assign({ k: 'V', id, v, label: V(v) }, x);
  const Is = (id, v, dir, x) => Object.assign({ k: 'I', id, v, dir, label: mA(v) }, x);
  const E = (id, gain, ctrl, label, x) => Object.assign({ k: 'E', id, gain, ctrl, label }, x);
  const Gs = (id, gain, ctrl, dir, label) => ({ k: 'G', id, gain, ctrl, dir, label });
  const short = (id, label) => ({ k: 'W', id, label: label || '' });
  const open = (id, label, ab) => ({ k: 'open', id, label: label || '', ab });
  const sh = (...parts) => ({ at: 'sh', parts }), se = (part) => ({ at: 'se', parts: [part] });
  const br = (from, to, part) => ({ at: 'br', from, to, parts: [part] }), out = (label, ab) => ({ at: 'out', label, ab, parts: [] });
  /* swap parts by id; off: a voltage source becomes a wire, a current source a gap */
  const swap = (items, map) => items.map((it) => Object.assign({}, it, { parts: it.parts.map((x) => map[x.id] || x) }));
  const off = (items, ...ids) => swap(items, Object.fromEntries(items.flatMap((it) => it.parts).filter((x) => ids.includes(x.id)).map((x) => [x.id, x.k === 'V' ? short(x.id, '0 V') : open(x.id, 'open')])));

  /* ── solver: parts → netlist → C.solve ── */
  const solve = (items, o) => {
    const rail = [1], w = {}, list = [], opt = o || {}; let n = 2;
    items.forEach((it) => {
      if (it.at === 'se') { const a = rail[rail.length - 1], b = n++; rail.push(b); list.push([it.parts[0], a, b]); }
      if (it.at === 'sh') { let a = rail[rail.length - 1]; it.parts.forEach((x, i) => { const b = i === it.parts.length - 1 ? 0 : n++; list.push([x, a, b]); a = b; }); }
    });
    items.filter((it) => it.at === 'br').forEach((it) => list.push([it.parts[0], rail[it.from], rail[it.to]]));
    list.forEach(([x, a, b]) => { w[x.id] = { a, b, R: x.v }; });
    w.out = { a: rail[rail.length - 1], b: 0 };
    const els = [], fwd = (x) => x.dir === 'down' || x.dir === 'right', dead = opt.kill;
    list.forEach(([x, a, b]) => {
      const s = x.pol === -1 ? -1 : 1, c = x.ctrl && w[x.ctrl.i || x.ctrl.v], g = c && (x.ctrl.i ? x.gain / c.R : x.gain);
      if (x.k === 'R') els.push({ k: 'R', a, b, v: x.v });
      if (x.k === 'W') { w[x.id].j = els.length; els.push({ k: 'V', a, b, v: 0 }); }
      if (x.k === 'V') { w[x.id].j = els.length; els.push({ k: 'V', a, b, v: dead ? 0 : s * x.v }); }
      if (x.k === 'I' && !dead) els.push({ k: 'I', a: fwd(x) ? a : b, b: fwd(x) ? b : a, v: x.v });
      if (x.k === 'E') els.push({ k: 'E', a, b, c: c.a, d: c.b, gain: s * g });
      if (x.k === 'G') els.push({ k: 'G', a: fwd(x) ? a : b, b: fwd(x) ? b : a, c: c.a, d: c.b, gain: g });
    });
    const at = w[opt.at || 'out'];
    if (opt.mode === 'short') els.push({ k: 'V', a: at.a, b: at.b, v: 0 });
    if (opt.mode === 'probe') els.push({ k: 'I', a: at.b, b: at.a, v: 1 });
    const r = C.solve({ n, els }), vv = (id) => r.v[w[id].a] - r.v[w[id].b];
    return { v: vv, i: (id) => (w[id].j != null ? r.j[w[id].j] : vv(id) / w[id].R), rail: (k) => r.v[rail[k]], at: r.v[at.a] - r.v[at.b], isc: r.j[els.length - 1] };
  };
  const vo = (items) => solve(items).at;
  /* the Thevenin equivalent at the output, or at the gap `at` */
  const th = (items, at) => { const dep = items.some((it) => it.parts.some((x) => x.k === 'V' || x.k === 'I')); return { voc: solve(items, { at }).at, isc: dep ? solve(items, { at, mode: 'short' }).isc : 0, rth: solve(items, { at, mode: 'probe', kill: true }).at }; };
  const chkTh = (items, at, voc, isc, rth) => { const t = th(items, at); return [['V_OC', voc, t.voc], ['R_TH', rth, t.rth]].concat(isc == null ? [] : [['I_SC', isc, t.isc]]); };

  /* ── drawing ── */
  const part = (x, x1, y1, x2, y2) => {
    if (x.k === 'box') return { id: x.id, d: (c) => `<g class="ek-ce ${c}"><polyline class="ek-cw" points="${x1},${y1} ${x1 + 18},${y1}"/><rect class="ek-csrc" x="${x1 + 18}" y="${y1 - 17}" width="${x2 - x1 - 36}" height="34"/><polyline class="ek-cw" points="${x2 - 18},${y1} ${x2},${y1}"/>${txt((x1 + x2) / 2, y1 + 4, x.label, 'ek-clab')}</g>` };
    if (x.k !== 'open') return el(x.id, x, x1, y1, x2, y2);
    if (x.gap) return { d: () => '' };
    const v = x1 === x2, L = v ? y2 - y1 : x2 - x1, s = Math.max(18, L / 2 - 28), P = (t) => (v ? [x1, y1 + t] : [x1 + t, y1]), a = P(s), b = P(L - s), mid = P(L / 2);
    return { id: x.id, d: (c) => `<g class="ek-ce ${c}"><polyline class="ek-cw" points="${x1},${y1} ${a}"/><polyline class="ek-cw" points="${b} ${x2},${y2}"/><circle class="ek-cterm" cx="${a[0]}" cy="${a[1]}" r="3.5"/><circle class="ek-cterm" cx="${b[0]}" cy="${b[1]}" r="3.5"/>${x.ab ? txt(a[0], a[1] - 9, 'a', 'ek-clab') + txt(b[0], b[1] - 9, 'b', 'ek-clab') : ''}${v ? txt(mid[0] + 12, mid[1] + 4, x.label, 'ek-clab', 'start') : txt(mid[0], mid[1] + (x.ab ? 5 : -14), x.label, 'ek-clab')}</g>` };
  };
  /* tags: n0, n1 … (rail nodes, left to right), o (the output). flows: any part id. partB: index of the first part of PART B */
  const lad = (items, partB) => {
    const bridge = items.some((it) => it.at === 'br'), top = bridge ? 146 : 84, bot = top + 152, SE = 106, SH = items.length > 7 ? 76 : 94;
    const sc = { items: [], tag: {}, flow: {} }, nx = [], bx = []; let x = 84, prev = false, end = false;
    const node = () => { nx.push(x); sc.tag['n' + (nx.length - 1)] = [x, bridge ? 100 : 34]; };
    node();
    items.forEach((it, i) => {
      const [a] = it.parts;
      if (it.at === 'sh') {
        if (prev) { sc.items.push(wire('n' + (nx.length - 1), [x, top], [x + SH, top])); x += SH; }
        const seg = 152 / it.parts.length;
        it.parts.forEach((y, k) => { sc.items.push(part(y, x, top + k * seg, x, top + (k + 1) * seg)); sc.flow[y.id] = { p: [x - 18, bot - 42, x - 18, bot - 10], t: [x - 25, bot - 20, 'end'] }; });
        if (i) sc.items.push(dot(x, top), dot(x, bot));
        bx[i] = x - 30; prev = true;
      } else if (it.at === 'se') {
        sc.items.push(part(a, x, top, x + SE, top)); bx[i] = x + 8;
        sc.flow[a.id] = { p: [x + SE / 2 - 18, top + 20, x + SE / 2 + 18, top + 20], t: [x + SE / 2, top + 37] };
        x += SE; prev = false; node();
      } else if (it.at === 'out') {
        const t = x + 60; end = true;
        sc.items.push(wire('o', [x, top], [t, top]), term(t, top), term(t, bot), lab(t + 9, top + 5, it.ab ? 'a' : '+', 'start'), lab(t + 9, bot + 5, it.ab ? 'b' : '−', 'start'), lab(t + 9, (top + bot) / 2 + 4, it.label || '', 'start'));
        sc.tag.o = [t - 14, bot + 26]; x = t;
      }
    });
    items.filter((it) => it.at === 'br').forEach((it) => {
      const a = nx[it.from], b = nx[it.to], m = (a + b) / 2, id = it.parts[0].id;
      sc.items.push(wire(id, [a, top], [a, 40]), wire(id, [b, top], [b, 40]), dot(a, top), dot(b, top), part(it.parts[0], a, 40, b, 40));
      sc.flow[id] = { p: [m - 18, 58, m + 18, 58], t: [m, 75] };
    });
    sc.w = x + (end ? 62 : 84); sc.h = bot + 42;
    sc.items.unshift(wire('gnd', [84, bot], [x, bot]), gnd('gnd', 84 + Math.round((x - 84) / 2) - 20, bot));
    /* a cut through the rail: the box steps round the labels of the branch before it */
    const foot = partB != null && items[partB].at === 'se' ? bx[partB] + SE - 38 : bx[partB];
    if (partB != null) sc.items.unshift({ id: 'B', d: (c) => `<polygon class="ek-partb ${c}" points="${bx[partB]},${top - 34} ${sc.w - 4},${top - 34} ${sc.w - 4},${sc.h - 4} ${foot},${sc.h - 4} ${foot},${top + 14} ${bx[partB]},${top + 14}"/>${txt(sc.w - 12, sc.h - 10, 'PART B', 'ek-cnote', 'end')}` });
    return sc;
  };
  /* two sources stacked on the left, joined across the middle (slides 16, 38, 52). Tags: t (top), l, m (middle nodes), o */
  const tall = (P) => ({
    w: 470, h: 296,
    items: [wire('gnd', [84, 250], [400, 250]), gnd('gnd', 160, 250), part(P.lt, 84, 50, 84, 150), part(P.lb, 84, 150, 84, 250), part(P.m, 84, 150, 230, 150), part(P.ct, 230, 50, 230, 150), part(P.cb, 230, 150, 230, 250), wire('t', [84, 50], [400, 50]),
      ...(P.r ? [part(P.r, 340, 50, 340, 250), dot(340, 50), dot(340, 250)] : []), dot(84, 150), dot(230, 150), dot(230, 50), dot(230, 250), term(400, 50), term(400, 250), lab(409, 55, P.ab ? 'a' : '+', 'start'), lab(409, 255, P.ab ? 'b' : '−', 'start'), lab(409, 154, P.out || 'Vₒ', 'start')],
    tag: { t: [150, 26], l: [44, 150], m: [280, 150], o: [380, 276] },
    flow: { [P.m.id]: { p: [139, 170, 175, 170], t: [157, 187] }, [P.ct.id]: { p: [212, 78, 212, 112], t: [205, 99, 'end'] }, [P.cb.id]: { p: [212, 198, 212, 232], t: [205, 219, 'end'] }, r: { p: [358, 190, 358, 224], t: [365, 211, 'start'] }, sc: { p: [358, 190, 358, 224], t: [365, 211, 'start'] } }
  });
  const tallNet = (o) => { // nodes: 1 top, 2 left middle, 3 centre middle
    const r = (a, b, v) => ({ k: 'R', a, b, v }); return C.solve({ n: 4, els: o(r) }).v;
  };
  /* V_TH – R_TH – part B */
  const eqv = (v, r, ...rest) => lad([sh(Vs('vt', v)), se(R('rt', r)), ...rest]);

  /* ═════ FAMILIES ═════ */
  const PH = {
    hom: ['LOOK', 'SPOT', 'ASSUME', 'WALK BACK', 'SCALE', 'PATTERN'],
    sup: ['LOOK', 'SPOT', 'SOURCE 1', 'SOURCE 2', 'ADD', 'PATTERN'],
    trn: ['LOOK', 'SPOT', 'SWAP', 'MERGE', 'SOLVE', 'PATTERN'],
    ind: ['LOOK', 'SPOT', 'CUT', 'V_TH', 'R_TH', 'SOLVE', 'PATTERN'],
    dep: ['LOOK', 'SPOT', 'V_TH', 'PROBE', 'NODES', 'R_TH', 'PATTERN'],
    mix: ['LOOK', 'SPOT', 'CUT', 'V_OC', 'I_SC', 'R_TH', 'SOLVE', 'PATTERN'],
    max: ['LOOK', 'SPOT', 'R_TH', 'V_TH', 'POWER', 'PATTERN']
  };
  const G = [
    ['hom', 'c5a', 'ONE SOURCE, LONG LADDER', 'Assume the answer is 1, walk back to the source, then scale.'],
    ['sup', 'c5a', 'A FEW SOURCES, EASY ALONE', 'Keep one source at a time. Voltage source off = wire, current source off = gap.'],
    ['trn', 'c5a', 'SOURCE WITH ITS OWN RESISTOR', 'V in series with R, or I in parallel with R: swap one for the other until things merge.'],
    ['ind', 'c5b', 'ONLY CIRCLES', 'All sources independent. Turn them off and read R_TH from the resistors.'],
    ['dep', 'c5b', 'ONLY DIAMONDS', 'All sources dependent. V_TH = 0, and R_TH needs a probe of 1 mA or 1 V.'],
    ['mix', 'c5b', 'CIRCLES AND DIAMONDS', 'Two circuits: open for V_OC, shorted for I_SC. Then divide.'],
    ['max', 'c5b', 'LOAD, POWER, MEASURING', 'Find the Thevenin equivalent first; the answer is one line after that.']
  ];
  const PAT = {
    hom: 'Homogeneity: assume the output, work backwards', sup: 'Superposition: one source at a time, then add', trn: 'Source transformation: swap and merge',
    ind: 'Turn all the sources off and combine resistors', dep: 'V_TH = 0; connect a probe and find V/I', mix: 'Find V_OC and I_SC, then divide', mea: 'Measure open, then with a test resistor'
  };
  const D = [], add = (group, d) => D.push(Object.assign({ group, unit: G.find((g) => g[0] === group)[1], pat: PAT[group] }, d));
  const TOOL = 'Choose your tool before you go on: how many sources are there, and what sits next to them?';
  const KIND = 'Before you go on: are the sources circles (independent), diamonds (dependent), or both?';

  /* ───── homogeneity ───── */
  add('hom', { id: 'homv', name: 'Voltage source, two-step ladder', src: 'SLIDE 9', also: [PAT.trn], sets: [{ S: 12, a: 2, b: 3, c: 4, d: 2 }, { S: 21, a: 1, b: 2, c: 3, d: 1 }, { S: 20, a: 2, b: 6, c: 4, d: 2 }], make: ({ S, a, b, c, d }) => {
    const i2 = 1 / d, v1 = 1 + c * i2, i1 = v1 / b, io = i1 + i2, s = v1 + a * io, ans = S / s;
    const it = [sh(Vs('s', S)), se(R('a', a)), sh(R('b', b)), se(R('c', c)), sh(R('d', d)), out('V_out')];
    return { ask: 'Find V_out.', chk: [['V_out', ans, vo(it)]], frames: build(lad(it), [
      ['LOOK', `Find V_out. ${TOOL}`],
      ['SPOT', '<b>One source</b> on the left, the answer at the far right, and resistors in steps between them. Forward you would have to combine everything first. Backwards it is only Ohm\'s law.', { on: ['s', 'o'] }],
      ['ASSUME', 'Forget the source value for now. Assume the answer: <b>V_out = 1 V</b>.', { on: ['d', 'o'], tag: { n2: '1 V' }, work: 'assume V_out = 1 V' }],
      ['WALK BACK', `${V(1)} across ${K(d)} gives the current at the end. The ${K(c)} carries the same current.`, { on: ['d', 'c'], flow: { d: f(i2), c: f(i2) }, work: `I₂ = 1/${q(d)}k = ${mA(i2)}` }],
      ['WALK BACK', 'Step up to the previous node: its voltage is 1 V plus the drop you just found.', { on: ['c'], tag: { n1: V(v1) }, work: `V₁ = 1 + ${q(c)} × ${q(i2)} = ${V(v1)}` }],
      ['WALK BACK', 'Now the middle branch, then KCL at that node. The currents add up as you move back.', { on: ['b', 'a'], flow: { b: f(i1), a: f(io) }, work: [`I₁ = ${q(v1)}/${q(b)}k = ${mA(i1)}`, `Iₒ = ${q(i1)} + ${q(i2)} = ${mA(io)}`] }],
      ['WALK BACK', `One last drop and you reach the source. To give 1 V it would have to be <b>${V(s)}</b>.`, { on: ['a', 's'], tag: { n0: V(s) }, work: `V′ₛ = ${q(v1)} + ${q(a)} × ${q(io)} = ${V(s)}` }],
      ['SCALE', `The real source is ${V(S)}, which is ${q(S / s)} times bigger. Everything grows with it: <b>V_out = ${V(ans)}</b>.`, { ok: ['o', 'd'], sc: lad(it), tag: { n0: V(S), o: V(ans) }, work: `V_out = ${q(S)}/${q(s)} × 1 = ${V(ans)}` }],
      ['PATTERN', 'Alternate two moves until you reach the source: <b>V → I</b> (Ohm across a branch) and <b>I → V</b> (add the drop on the rail).', { on: ['s'], work: 'real output = (real source / found source) × 1' }]
    ]) };
  } });
  add('hom', { id: 'homi', name: 'Current source in the middle', src: 'SLIDE 10', also: [PAT.trn], sets: [{ S: 6, a: 8, b: 4, c: 2, d: 6, e: 3 }, { S: 5, a: 4, b: 2, c: 2, d: 6, e: 3 }], make: ({ S, a, b, c, d, e }) => {
    const v1 = e, i6 = v1 / d, ic = 1 + i6, vs = v1 + c * ic, il = vs / (a + b), s = il + ic, ans = S / s;
    const it = [sh(R('a', a)), se(R('b', b)), sh(Is('s', S, 'up')), se(R('c', c)), sh(R('d', d)), sh(R('e', e, { note: '' }))];
    return { ask: `Find the current Iₒ in the ${K(e)} on the right.`, chk: [['Iₒ', ans, solve(it).i('e')]], frames: build(lad(it), [
      ['LOOK', `Find the current Iₒ going down the ${K(e)} on the right. ${TOOL}`],
      ['SPOT', 'Again <b>one source</b> only, this time a current source with branches on both sides. Same tool: assume the answer.', { on: ['s', 'e'] }],
      ['ASSUME', 'The question asks for a current, so assume a current: <b>Iₒ = 1 mA</b>.', { on: ['e'], flow: { e: f(1) }, work: 'assume Iₒ = 1 mA' }],
      ['WALK BACK', `Its voltage is ${q(e)} × 1. The ${K(d)} is in parallel, so it has the same voltage.`, { on: ['d', 'e'], tag: { n2: V(v1) }, flow: { d: f(i6) }, work: [`V₁ = ${q(e)} × 1 = ${V(v1)}`, `I in ${q(d)}k = ${q(v1)}/${q(d)} = ${mA(i6)}`] }],
      ['WALK BACK', `KCL gives the current in the ${K(c)}, and its drop leads to the source node.`, { on: ['c'], flow: { c: f(ic) }, tag: { n1: V(vs) }, work: [`I in ${q(c)}k = 1 + ${q(i6)} = ${mA(ic)}`, `Vₛ = ${q(v1)} + ${q(c)} × ${q(ic)} = ${V(vs)}`] }],
      ['WALK BACK', `The left branch is ${q(a)}k + ${q(b)}k in series with that voltage across it. The source feeds <b>both sides</b>, so add them.`, { on: ['a', 'b'], flow: { a: f(il) }, work: [`I left = ${q(vs)}/${q(a + b)}k = ${mA(il)}`, `I′ = ${q(il)} + ${q(ic)} = ${mA(s)}`] }],
      ['SCALE', `${mA(s)} would give 1 mA. The real source is ${mA(S)}: <b>Iₒ = ${mA(ans)}</b>.`, { sc: lad(it), ok: ['e'], flow: { e: f(ans) }, work: `Iₒ = ${q(S)}/${q(s)} × 1 = ${mA(ans)}` }],
      ['PATTERN', 'Assume whatever the question asks for (1 V or 1 mA). Do not forget the branches on the other side of the source.', { on: ['s'], work: 'Iₒ = (I / I′) × 1 mA' }]
    ]) };
  } });

  /* ───── superposition ───── */
  add('sup', { id: 'supvi', name: 'One voltage, one current source', src: 'SLIDE 15', also: [PAT.trn], sets: [{ I: 2, S: 3, a: 1, b: 2, c: 6 }, { I: 3, S: 9, a: 1, b: 3, c: 2 }], make: ({ I, S, a, b, c }) => {
    const i1 = (I * (a + b)) / (a + b + c), v1 = i1 * c, v2 = (S * c) / (a + b + c), ans = v1 + v2;
    const it = [sh(R('a', a)), se(R('b', b)), sh(Is('i', I, 'up')), se(Vs('v', S, { pol: -1 })), sh(R('c', c)), out('Vₒ')], A = off(it, 'v'), B = off(it, 'i');
    return { ask: 'Find Vₒ.', chk: [['V′', v1, vo(A)], ['V″', v2, vo(B)], ['Vₒ', ans, vo(it)]], frames: build(lad(it), [
      ['LOOK', `Find Vₒ. ${TOOL}`],
      ['SPOT', '<b>Two sources</b> of different kinds, and only one loop of resistors. With either source gone the circuit is a simple divider.', { on: ['i', 'v'] }],
      ['SOURCE 1', `Keep the current source. The voltage source goes to 0 V: replace it with a <b>wire</b>.`, { sc: lad(A), on: ['v', 'i'], work: `keep ${mA(I)}; ${V(S)} → wire` }],
      ['SOURCE 1', `Now the ${mA(I)} splits between two paths: ${q(a)}k + ${q(b)}k on the left and ${K(c)} on the right. The right path gets the share of the <b>other</b> path's resistance.`, { on: ['c'], flow: { c: f(i1) }, tag: { o: `V′ = ${V(v1)}` }, work: [`I = ${q(I)} × ${q(a + b)}/(${q(a + b)} + ${q(c)}) = ${mA(i1)}`, `V′ = ${q(c)} × ${q(i1)} = ${V(v1)}`] }],
      ['SOURCE 2', 'Go back to the original and keep the voltage source. The current source goes to 0 mA: take it out and leave a <b>gap</b>.', { sc: lad(B), on: ['i', 'v'], work: `keep ${V(S)}; ${mA(I)} → gap` }],
      ['SOURCE 2', `One loop is left, so it is a voltage divider. The + of the source faces Vₒ, so this part is positive.`, { on: ['c'], tag: { o: `V″ = ${V(v2)}` }, work: `V″ = ${q(S)} × ${q(c)}/(${q(a)} + ${q(b)} + ${q(c)}) = ${V(v2)}` }],
      ['ADD', `Add the two parts with their signs: <b>Vₒ = ${V(ans)}</b>.`, { sc: lad(it), ok: ['c', 'o'], tag: { o: `Vₒ = ${V(ans)}` }, work: `Vₒ = ${q(v1)} + ${q(v2)} = ${V(ans)}` }],
      ['PATTERN', 'Voltage source off = wire. Current source off = gap. Mixing these up is the classic mistake.', { on: ['i', 'v'], work: 'Vₒ = V′ + V″' }]
    ]) };
  } });
  add('sup', { id: 'supvv', name: 'Two voltage sources, find a current', src: 'SLIDE 14', also: [PAT.trn], sets: [{ S: 10, T: 15 }, { S: 20, T: 15 }, { S: 5, T: 30 }], make: ({ S, T }) => {
    const a = 3, b = 3, c = 6, r1 = a + par(b, c), x1 = S / r1, r2 = c + par(a, b), i2 = T / r2, x2 = (-i2 * b) / (a + b), ans = x1 + x2;
    const it = [sh(Vs('v1', S)), se(R('a', a)), sh(R('b', b)), se(R('c', c)), sh(Vs('v2', T))], A = off(it, 'v2'), B = off(it, 'v1');
    return { ask: 'Find the current i₁ in the 3 kΩ on the top left.', chk: [["i′", x1, solve(A).i('a')], ['i″', x2, solve(B).i('a')], ['i₁', ans, solve(it).i('a')]], frames: build(lad(it), [
      ['LOOK', `Find i₁, going right through the 3 kΩ on the top left. ${TOOL}`],
      ['SPOT', '<b>Two sources</b>, one at each end. With one of them replaced by a wire, the resistors fall into plain series and parallel.', { on: ['v1', 'v2'] }],
      ['SOURCE 1', 'Keep v₁. Replace v₂ with a wire: the 6 kΩ now goes to ground, in parallel with the middle 3 kΩ.', { sc: lad(A), on: ['v2', 'b', 'c'], work: 'keep v₁; v₂ → wire' }],
      ['SOURCE 1', 'i₁ is the whole current leaving v₁, so the total resistance is enough.', { on: ['v1', 'a'], flow: { a: f(x1) }, work: [`R = 3 + 3∥6 = ${K(r1)}`, `i′₁ = ${q(S)}/${q(r1)}k = ${mA(x1)}`] }],
      ['SOURCE 2', 'Keep v₂. Now v₁ is a wire, and the two 3 kΩ are in parallel.', { sc: lad(B), on: ['v1', 'a', 'b'], work: 'keep v₂; v₁ → wire' }],
      ['SOURCE 2', `v₂ pushes ${mA(i2)} to the left. It splits equally between the two 3 kΩ. In the left one it flows <b>against</b> i₁, so this part is negative.`, { on: ['c', 'a'], flow: { c: f(-i2), a: f(x2) }, work: [`R = 6 + 3∥3 = ${K(r2)}`, `i₂ = ${q(T)}/${q(r2)}k = ${mA(i2)}`, `i″₁ = −${q(i2)}/2 = ${mA(x2)}`] }],
      ['ADD', `<b>i₁ = ${mA(ans)}</b>.${ans < 0 ? ' Negative: the real current flows to the left.' : ''}`, { sc: lad(it), ok: ['a'], flow: { a: f(ans) }, work: `i₁ = ${q(x1)} − ${q(-x2)} = ${mA(ans)}` }],
      ['PATTERN', 'Draw the arrow you were asked for on every partial circuit. A part that runs against it gets a minus sign.', { on: ['v1', 'v2'], work: 'i₁ = v₁/5k − v₂/15k' }]
    ]) };
  } });
  add('sup', { id: 'sup3', name: 'Three sources', src: 'SLIDE 17', phases: ['LOOK', 'SPOT', 'SOURCE 1', 'SOURCE 2', 'SOURCE 3', 'ADD', 'PATTERN'], sets: [{ V: 9, I: 3, J: 4, b: 3, c: 3 }, { V: 12, I: 6, J: 5, b: 4, c: 2 }], make: ({ V: S, I, J, b, c }) => {
    const x1 = -S / (b + c), x2 = (-I * c) / (b + c), ans = x1 + x2;
    const it = [sh(Is('i3', I, 'down')), se(R('a', 2)), sh(R('b', b)), se(Vs('v', S, { pol: -1 })), sh(R('c', c)), br(0, 2, Is('i4', J, 'right'))];
    const A = off(it, 'i3', 'i4'), B = off(it, 'v', 'i4'), Q = off(it, 'v', 'i3');
    return { ask: `Find the current Iₒ going down the ${K(b)} in the middle.`, chk: [['1', x1, solve(A).i('b')], ['2', x2, solve(B).i('b')], ['3', 0, solve(Q).i('b')], ['Iₒ', ans, solve(it).i('b')]], frames: build(lad(it), [
      ['LOOK', `Find Iₒ, going down the ${K(b)} in the middle. ${TOOL}`],
      ['SPOT', '<b>Three sources</b> tangled together. Alone, each one is easy, and one of them will turn out to do nothing.', { on: ['i3', 'v', 'i4'] }],
      ['SOURCE 1', `Only the ${V(S)}. Both current sources become gaps, so the left side hangs loose and one loop is left: ${q(b)}k and ${q(c)}k.`, { sc: lad(A), on: ['v', 'b', 'c'], work: `only ${V(S)}: one loop` }],
      ['SOURCE 1', `The + pushes down the right branch, so the current comes <b>up</b> the middle one.`, { on: ['b'], flow: { b: f(x1), c: f(-x1) }, work: `Iₒ₁ = −${q(S)}/(${q(b)} + ${q(c)}) = ${mA(x1)}` }],
      ['SOURCE 2', `Only the ${mA(I)} source. The voltage source is a wire, so the two branches are in parallel: a current divider. The source pulls current out of the node, so it flows up both of them.`, { sc: lad(B), on: ['i3', 'b', 'c'], flow: { b: f(x2) }, work: `Iₒ₂ = −${q(I)} × ${q(c)}/(${q(b)} + ${q(c)}) = ${mA(x2)}` }],
      ['SOURCE 3', `Only the ${mA(J)}. With the voltage source as a wire, its current goes round through the 2 kΩ and back. Nothing reaches the ${K(b)}.`, { sc: lad(Q), on: ['i4', 'a', 'v'], flow: { a: f(-J), i4: f(J), b: [0, '0 mA'] }, work: 'Iₒ₃ = 0' }],
      ['ADD', `<b>Iₒ = ${mA(ans)}</b>. The minus sign means it really flows up.`, { sc: lad(it), ok: ['b'], flow: { b: f(ans) }, work: `Iₒ = ${q(x1)} − ${q(-x2)} + 0 = ${mA(ans)}` }],
      ['PATTERN', 'A current source with a resistor across it and nothing else in the way just circulates. Look for that before you calculate.', { on: ['i4', 'a'], work: 'Iₒ = Iₒ₁ + Iₒ₂ + Iₒ₃' }]
    ]) };
  } });
  add('sup', { id: 'supr', name: 'Redraw to see the divider', src: 'SLIDE 18', sets: [{ R: 1, S: 15, I: 5 }, { R: 1, S: 30, I: 5 }, { R: 2, S: 15, I: 10 }], make: ({ R: r, S, I }) => {
    const i1 = S / (7.5 * r), x1 = -i1 / 2, x2 = -0.4 * I, ans = x1 + x2;
    const it = [sh(Vs('v', S)), se(Is('i', I, 'left')), sh(R('2r', 2 * r)), se(R('r', r)), sh(R('3r', 3 * r)), br(0, 2, R('6r', 6 * r))], A = off(it, 'i'), B = off(it, 'v');
    const re = [sh(Is('i', I, 'down')), sh(R('2r', 2 * r)), se(R('r', r)), sh(R('3r', 3 * r)), sh(R('6r', 6 * r))];
    return { ask: `Find the current Iₒ going right through the ${K(r)}.`, chk: [['1', x1, solve(A).i('r')], ['2', x2, solve(B).i('r')], ['redrawn', x2, solve(re).i('r')], ['Iₒ', ans, solve(it).i('r')]], frames: build(lad(it), [
      ['LOOK', `Find Iₒ, going right through the ${K(r)}. ${TOOL}`],
      ['SPOT', '<b>Two sources</b>, and a resistor over the top that hides the structure. Superposition removes one source at a time, and then you can redraw.', { on: ['v', 'i', '6r'] }],
      ['SOURCE 1', `Keep ${V(S)}, open the current source. The only way out is over the top. On the right it meets ${q(3 * r)}k in parallel with ${q(r)}k + ${q(2 * r)}k: two equal paths.`, { sc: lad(A), on: ['6r', '3r', 'r', '2r'], work: 'current source → gap' }],
      ['SOURCE 1', 'So half of the current goes left through our resistor, against Iₒ.', { on: ['r'], flow: { '6r': f(i1), r: f(x1) }, work: [`I₁ = ${q(S)}/(${q(6 * r)} + ${q(1.5 * r)})k = ${mA(i1)}`, `Iₒ₁ = −${q(i1)}/2 = ${mA(x1)}`] }],
      ['SOURCE 2', `Keep the current source; ${V(S)} becomes a wire. The left node is now <b>ground</b>.`, { sc: lad(B), on: ['v', 'i', '6r'], work: 'voltage source → wire' }],
      ['SOURCE 2', `In case of doubt, <b>redraw</b>. The ${q(6 * r)}k ends on ground, so it is simply in parallel with the ${q(3 * r)}k. Now you can see a current divider.`, { sc: lad(re), on: ['3r', '6r'], work: `${q(3 * r)}k ∥ ${q(6 * r)}k = ${K(2 * r)}` }],
      ['SOURCE 2', `The source pulls ${mA(I)} from the node. The path through ${q(r)}k has ${q(3 * r)}k in all; the other has ${q(2 * r)}k. The current flows left, so it is negative.`, { on: ['r'], flow: { r: f(x2) }, work: `Iₒ₂ = −${q(I)} × ${q(2 * r)}/(${q(2 * r)} + ${q(3 * r)}) = ${mA(x2)}` }],
      ['ADD', `<b>Iₒ = ${mA(ans)}</b>.`, { sc: lad(it), ok: ['r'], flow: { r: f(ans) }, work: `Iₒ = ${q(x1)} − ${q(-x2)} = ${mA(ans)}` }],
      ['PATTERN', 'After turning a source off, give each node a name and redraw. Two resistors between the same two names are in parallel.', { on: ['6r', '3r'], work: 'Iₒ = −Vₛ/(15R) − (2/5)·Iₛ' }]
    ]) };
  } });
  const tallParts = (s, x) => Object.assign({ lt: Vs('v', s.S), lb: Is('i', s.I, 'up'), m: R('m', s.m), ct: R('ct', s.ct), cb: R('cb', s.cb), r: R('r', s.r) }, x);
  const tallSet = [{ S: 6, I: 2, ct: 4, m: 2, cb: 2, r: 6 }, { S: 14, I: 1.4, ct: 4, m: 2, cb: 2, r: 6 }];
  const tallVo = (s, kv, ki) => tallNet((r) => [{ k: 'V', a: 1, b: 2, v: kv * s.S }, { k: 'I', a: 0, b: 2, v: ki * s.I }, r(2, 3, s.m), r(1, 3, s.ct), r(3, 0, s.cb), r(1, 0, s.r)])[1];
  add('sup', { id: 'supt', name: 'Stacked sources', src: 'SLIDE 16', sets: tallSet, make: (s) => {
    const { S, I, ct, m, cb, r } = s, P = par(ct, r + cb), v1 = (S * P) / (P + m), x1 = (v1 * r) / (r + cb), pm = par(m, ct), i2 = (I * (cb + pm)) / (cb + pm + r), x2 = r * i2, ans = x1 + x2;
    return { ask: 'Find Vₒ.', chk: [['V′', x1, tallVo(s, 1, 0)], ['V″', x2, tallVo(s, 0, 1)], ['Vₒ', ans, tallVo(s, 1, 1)]], frames: build(tall(tallParts(s)), [
      ['LOOK', `Find Vₒ. ${TOOL}`],
      ['SPOT', '<b>Two sources</b> on top of each other, with no resistor of their own, so you cannot swap them. But alone each one gives series and parallel resistors.', { on: ['v', 'i'] }],
      ['SOURCE 1', `Keep ${V(S)}, open the current source. The source now drives the ${K(ct)}, with ${q(r)}k + ${q(cb)}k across it, and the ${K(m)} closes the loop.`, { sc: tall(tallParts(s, { lb: open('i', 'open') })), on: ['v', 'ct', 'm'], work: [`${q(ct)}k ∥ ${q(r + cb)}k = ${K(P)}`, `V₁ = ${q(S)} × ${p(P)}/(${q(P)} + ${q(m)}) = ${V(v1)}`] }],
      ['SOURCE 1', `V₁ is across ${q(r)}k + ${q(cb)}k. Vₒ is the ${K(r)} part of it.`, { on: ['r'], tag: { o: `V′ = ${V(x1)}` }, work: `V′ = V₁ × ${q(r)}/${q(r + cb)} = ${V(x1)}` }],
      ['SOURCE 2', `Keep ${mA(I)}; the voltage source is a wire. The left node and the top are now one node, so ${q(m)}k and ${q(ct)}k are in <b>parallel</b>.`, { sc: tall(tallParts(s, { lt: short('v', '0 V') })), on: ['v', 'm', 'ct'], work: `${q(m)}k ∥ ${q(ct)}k = ${K(pm)}` }],
      ['SOURCE 2', `Two paths from the top to ground: ${q(pm)}k + ${q(cb)}k, and ${K(r)}. Current divider, then Ohm.`, { on: ['r'], flow: { r: f(i2) }, tag: { o: `V″ = ${V(x2)}` }, work: [`I₂ = ${q(I)} × ${p(cb + pm)}/(${q(cb + pm)} + ${q(r)}) = ${mA(i2)}`, `V″ = ${q(r)} × ${q(i2)} = ${V(x2)}`] }],
      ['ADD', `<b>Vₒ = ${V(ans)}</b>${about(ans)}.`, { sc: tall(tallParts(s)), ok: ['r', 't'], tag: { o: V(ans) }, work: `Vₒ = ${q(x1)} + ${q(x2)} = ${V(ans)}` }],
      ['PATTERN', 'The same circuit comes back in the Thevenin unit (slide 38). Solve it both ways and compare.', { on: ['v', 'i'], work: 'Vₒ = V′ + V″' }]
    ]) };
  } });
  add('sup', { id: 'sensor', name: 'Sensor amplifier (design)', src: 'SLIDE 63', sets: [{ lo: 0.5, hi: 1, top: 5, R1: 10 }, { lo: 1, hi: 2, top: 5, R1: 10 }], make: ({ lo, hi, top, R1 }) => {
    const g = top / (hi - lo), R2 = (g - 1) * R1, ref = (lo * g) / (g - 1), oa = { k: 'E', a: 3, b: 0, c: 1, d: 2, gain: 1e10 };
    const at = (s) => C.solve({ n: 5, els: [{ k: 'V', a: 1, b: 0, v: s }, { k: 'R', a: 2, b: 4, v: R1 }, { k: 'V', a: 4, b: 0, v: ref }, { k: 'R', a: 3, b: 2, v: R2 }, oa] }).v[3], S = (o) => X.S.non(Object.assign({ vin: 'Vₛ', R1: 'R₁', R2: 'R₂', off: 'V_ref' }, o));
    return { ask: `The sensor gives ${q(lo)} to ${V(hi)}. The output must go from 0 to ${V(top)}. Choose V_ref and the resistors.`, chk: [['low', 0, at(lo)], ['high', top, at(hi)]], frames: build(S({}), [
      ['LOOK', `A sensor gives Vₛ from ${q(lo)} to ${V(hi)}. Vₒ must go from <b>0 to ${V(top)}</b>. Choose V_ref, R₁ and R₂.`],
      ['SPOT', 'An op-amp circuit with <b>two inputs</b>, Vₛ and V_ref. It is linear, so superposition works here too, and each part is a circuit you know from Ch4.', { on: ['p', 'off'] }],
      ['SOURCE 1', 'Keep Vₛ and put V_ref = 0 (a wire). R₁ now ends on ground: the plain <b>non-inverting</b> amplifier.', { sc: S({ off: '0 V' }), on: ['p', 'R1', 'R2'], work: 'Vₒ₁ = (1 + R₂/R₁)·Vₛ' }],
      ['SOURCE 2', 'Keep V_ref and put Vₛ = 0. Now + is on ground and V_ref drives R₁: the <b>inverting</b> amplifier.', { sc: S({ vin: '0 V' }), on: ['off', 'R1', 'R2'], work: 'Vₒ₂ = −(R₂/R₁)·V_ref' }],
      ['ADD', 'Add them, then write the line for the two ends of the range.', { sc: S({}), work: ['Vₒ = (1 + R₂/R₁)·Vₛ − (R₂/R₁)·V_ref', `0 = (1 + R₂/R₁)·${q(lo)} − (R₂/R₁)·V_ref`, `${q(top)} = (1 + R₂/R₁)·${q(hi)} − (R₂/R₁)·V_ref`] }],
      ['ADD', `Subtract the two: V_ref disappears and 1 + R₂/R₁ = ${q(top)}/${q(hi - lo)} = ${q(g)}. So <b>R₂ = ${q(g - 1)}·R₁</b>. Back in the first line: <b>V_ref = ${V(ref)}</b>.`, { sc: S({ R1: K(R1), R2: K(R2), off: V(ref) }), ok: ['R1', 'R2', 'off'], work: [`R₂/R₁ = ${q(g - 1)} → ${K(R1)} and ${K(R2)}`, `V_ref = ${q(lo)} × ${q(g)}/${q(g - 1)} = ${V(ref)}`] }],
      ['PATTERN', 'The slope sets the resistor ratio; the offset sets V_ref. Slide 63 makes V_ref with a divider and a follower, so that R₁ does not load the divider.', { on: ['off'], work: 'slope = output range / input range' }]
    ]) };
  } });

  /* ───── source transformation ───── */
  const chain = [{ S: 12, a: 3, b: 6, c: 2, I: 2, d: 4, e: 8 }, { S: 18, a: 6, b: 3, c: 2, I: 0.5, d: 4, e: 8 }];
  add('trn', { id: 'trn1', name: 'Swap along a chain', src: 'SLIDE 29', also: [PAT.sup], sets: chain, make: ({ S, a, b, c, I, d, e }) => {
    const i1 = S / a, P = par(a, b), v2 = i1 * P, s = P + c, i2 = v2 / s, it = i2 + I, io = (it * s) / (s + d + e), ans = io * e;
    const tail = [se(R('d', d)), sh(R('e', e)), out('Vₒ')], mid = [sh(Is('i', I, 'up')), ...tail];
    const s0 = [sh(Vs('v', S)), se(R('a', a)), sh(R('b', b)), se(R('c', c)), ...mid], s1 = [sh(Is('v', i1, 'up')), sh(R('a', a)), sh(R('b', b)), se(R('c', c)), ...mid], s2 = [sh(Is('v', i1, 'up')), sh(R('P', P)), se(R('c', c)), ...mid];
    const s3 = [sh(Vs('v', v2)), se(R('P', P)), se(R('c', c)), ...mid], s4 = [sh(Vs('v', v2)), se(R('s', s)), ...mid], s5 = [sh(Is('v', i2, 'up')), sh(R('s', s)), ...mid], s6 = [sh(Is('v', it, 'up')), sh(R('s', s)), ...tail];
    return { ask: 'Find Vₒ.', chk: [s0, s1, s2, s3, s4, s5, s6].map((x, k) => ['circuit ' + k, ans, vo(x)]), frames: build(lad(s0), [
      ['LOOK', `Find Vₒ. ${TOOL}`],
      ['SPOT', `The ${V(S)} has a resistor <b>in series</b> with it (${K(a)}). That pair can be swapped for a current source with the same resistor in parallel, and then it meets the next resistor.`, { on: ['v', 'a'] }],
      ['SWAP', `V in series with R becomes I in parallel with the <b>same R</b>: I = V/R.`, { sc: lad(s1), on: ['v', 'a'], work: `${q(S)}/${q(a)}k = ${mA(i1)}, ∥ ${K(a)}` }],
      ['SWAP', `Now the ${q(a)}k and ${q(b)}k are side by side. Combine them.`, { sc: lad(s2), on: ['P'], work: `${q(a)}k ∥ ${q(b)}k = ${K(P)}` }],
      ['SWAP', 'Swap back the other way: V = I·R, with the resistor in series again. It now sits next to the following series resistor.', { sc: lad(s3), on: ['v', 'P', 'c'], work: `${q(i1)} × ${q(P)}k = ${V(v2)}, in series with ${K(P)}` }],
      ['SWAP', `Add the two in series (${K(s)}) and swap once more, because the next thing on the right is a <b>current</b> source.`, { sc: lad(s5), on: ['v', 's'], work: [`${q(P)}k + ${q(c)}k = ${K(s)}`, `${q(v2)}/${q(s)}k = ${mA(i2)}, ∥ ${K(s)}`] }],
      ['MERGE', 'Two current sources side by side, both pointing up: they add.', { sc: lad(s6), on: ['v'], work: `${q(i2)} + ${q(I)} = ${mA(it)}` }],
      ['SOLVE', `A current divider is left. <b>Vₒ = ${V(ans)}</b>.`, { ok: ['e', 'o'], flow: { e: f(io) }, tag: { o: V(ans) }, work: [`Iₒ = ${q(it)} × ${q(s)}/(${q(s)} + ${q(d + e)}) = ${mA(io)}`, `Vₒ = ${q(e)} × ${q(io)} = ${V(ans)}`] }],
      ['PATTERN', 'Next element in series? Use the voltage form. Next element in parallel? Use the current form. Never swap away the resistor you are asked about.', { sc: lad(s0), on: ['v', 'a'], work: 'V = I·R, same R both ways' }]
    ]) };
  } });
  add('trn', { id: 'trn2', name: 'Everything in parallel', src: 'SLIDE 30', also: [PAT.sup], sets: [{ S: 12, a: 6, T: 6, b: 3, r5: 2, I: 1, c: 1, d: 3 }, { S: 12, a: 4, T: 12, b: 4, r5: 2, I: 2, c: 3, d: 4 }], make: ({ S, a, T, b, r5, I, c, d }) => {
    const i1 = S / a, i2 = T / b, ie = i1 + i2 + I, re = par(a, b, r5), ve = ie * re, ans = (ve * d) / (d + c + re), tail = [se(R('c', c)), sh(R('d', d)), out('Vₒ')];
    const s0 = [sh(Vs('v1', S)), se(R('a', a)), sh(Vs('v2', T), R('b', b)), sh(R('r5', r5)), sh(Is('i', I, 'up')), ...tail];
    const s1 = [sh(Is('v1', i1, 'up')), sh(R('a', a)), sh(Is('v2', i2, 'up')), sh(R('b', b)), sh(R('r5', r5)), sh(Is('i', I, 'up')), ...tail], s2 = [sh(Is('ie', ie, 'up')), sh(R('re', re)), ...tail], s3 = [sh(Vs('ie', ve)), se(R('re', re)), ...tail];
    return { ask: 'Find Vₒ.', chk: [s0, s1, s2, s3].map((x, k) => ['circuit ' + k, ans, vo(x)]), frames: build(lad(s0), [
      ['LOOK', `Find Vₒ. ${TOOL}`],
      ['SPOT', `Each voltage source has <b>its own series resistor</b> (${q(a)}k and ${q(b)}k), and all of these branches hang between the same two nodes.`, { on: ['v1', 'a', 'v2', 'b'] }],
      ['SWAP', 'Swap both voltage sources. Now every branch is a current source or a resistor, all in parallel.', { sc: lad(s1), on: ['v1', 'a', 'v2', 'b'], work: [`${q(S)}/${q(a)}k = ${mA(i1)}`, `${q(T)}/${q(b)}k = ${mA(i2)}`] }],
      ['MERGE', 'Three current sources in parallel add. Three resistors in parallel combine.', { sc: lad(s2), on: ['ie', 're'], work: [`I = ${q(i1)} + ${q(i2)} + ${q(I)} = ${mA(ie)}`, `R = ${q(a)}k ∥ ${q(b)}k ∥ ${q(r5)}k = ${K(re)}`] }],
      ['SOLVE', 'One more swap turns it into a single loop.', { sc: lad(s3), on: ['ie', 're'], work: `V = ${q(ie)} × ${q(re)}k = ${V(ve)}` }],
      ['SOLVE', `Voltage divider: <b>Vₒ = ${V(ans)}</b>.`, { ok: ['d', 'o'], tag: { o: V(ans) }, work: `Vₒ = ${q(ve)} × ${q(d)}/(${q(re)} + ${q(c)} + ${q(d)}) = ${V(ans)}` }],
      ['PATTERN', 'Many branches between the same two nodes? Turn them all into current sources; then it is only adding.', { sc: lad(s0), on: ['v1', 'a', 'v2', 'b'], work: 'I = V₁/R₁ + V₂/R₂ + Iₛ' }]
    ]) };
  } });

  /* ───── Thevenin, independent sources ───── */
  add('ind', { id: 'thone', name: 'One source, cut off the load', src: 'SLIDE 35', sets: [{ S: 12, a: 6, b: 6, c: 2, d: 1 }, { S: 18, a: 6, b: 3, c: 2, d: 2 }], make: ({ S, a, b, c, d }) => {
    const v = (S * b) / (a + b), P = par(a, b), r = P + c, ans = (v * d) / (d + r), A = [sh(Vs('s', S)), se(R('a', a)), sh(R('b', b)), se(R('c', c))], it = [...A, sh(R('d', d)), out('Vₒ')], O = [...A, out('V_OC', 1)];
    return { ask: `Find Vₒ on the ${K(d)}.`, chk: [...chkTh(O, null, v, null, r), ['Vₒ', ans, vo(it)]], frames: build(lad(it), [
      ['LOOK', `Find Vₒ on the ${K(d)}. ${KIND}`],
      ['SPOT', 'Only a <b>circle</b>: an independent source. So R_TH can be read from the resistors.', { on: ['s'] }],
      ['CUT', `Part B is what you were asked about: the ${K(d)}. Everything to its left is Part A.`, { sc: lad(it, 4), on: ['B'], work: `Part B = ${K(d)}` }],
      ['V_TH', `Take Part B away. No current flows in the ${K(c)} (its end is open), so it drops nothing. V_OC is just the divider.`, { sc: lad(O), on: ['a', 'b'], flow: { c: [0, '0 mA'] }, tag: { o: V(v) }, work: `V_TH = ${q(S)} × ${q(b)}/(${q(a)} + ${q(b)}) = ${V(v)}` }],
      ['R_TH', `Turn the source off (a wire) and look in from a–b. You meet ${K(c)} first, then two resistors that both go to ground.`, { sc: lad(off(O, 's').map((x) => (x.at === 'out' ? out('← R_TH', 1) : x))), on: ['s', 'a', 'b', 'c'], work: `R_TH = ${q(c)} + ${q(a)}∥${q(b)} = ${K(r)}` }],
      ['SOLVE', `Put Part B back on the equivalent. A plain divider: <b>Vₒ = ${V(ans)}</b>.`, { sc: eqv(v, r, sh(R('d', d)), out('Vₒ')), ok: ['d', 'o'], tag: { o: V(ans) }, work: `Vₒ = ${q(v)} × ${q(d)}/(${q(d)} + ${q(r)}) = ${V(ans)}` }],
      ['PATTERN', 'V_TH is measured with the load <b>removed</b>. A resistor that leads only to the open end matters for R_TH but not for V_TH.', { on: ['vt', 'rt'], work: 'cut → V_TH → R_TH → divider' }]
    ]) };
  } });
  add('ind', { id: 'thtwo', name: 'Two sources, cut once', src: 'SLIDES 36, 37', sets: chain, make: ({ S, a, b, c, I, d, e }) => {
    const P = par(a, b), v1 = (S * b) / (a + b), v2 = I * (P + c), v = v1 + v2, r = P + c + d, ans = (v * e) / (e + r);
    const A = [sh(Vs('s', S)), se(R('a', a)), sh(R('b', b)), se(R('c', c)), sh(Is('i', I, 'up')), se(R('d', d))], it = [...A, sh(R('e', e)), out('Vₒ')], O = [...A, out('V_OC', 1)];
    return { ask: `Find Vₒ on the ${K(e)}.`, chk: [...chkTh(O, null, v, null, r), ['Vₒ', ans, vo(it)]], frames: build(lad(it), [
      ['LOOK', `Find Vₒ on the ${K(e)}. ${KIND}`],
      ['SPOT', 'Two <b>circles</b>, no diamonds. Independent sources only: turn them off to get R_TH.', { on: ['s', 'i'] }],
      ['CUT', `Cut at the ${K(e)}. (Slide 36 cuts earlier and does Thevenin twice; one cut is enough.)`, { sc: lad(it, 6), on: ['B'], work: `Part B = ${K(e)}` }],
      ['V_TH', `First the ${V(S)} alone, with the current source as a gap. No current reaches the open end, so only the divider counts.`, { sc: lad(off(O, 'i')), on: ['a', 'b'], work: `V′ = ${q(S)} × ${q(b)}/(${q(a)} + ${q(b)}) = ${V(v1)}` }],
      ['V_TH', `Then the ${mA(I)} alone, with ${V(S)} as a wire. It all goes left, through ${q(c)}k and then ${q(a)}k ∥ ${q(b)}k.`, { sc: lad(off(O, 's')), on: ['i', 'c', 'a', 'b'], flow: { c: f(-I) }, work: [`V″ = ${q(I)} × (${q(c)} + ${q(P)}) = ${V(v2)}`, `V_TH = ${q(v1)} + ${q(v2)} = ${V(v)}`] }],
      ['R_TH', 'Now both sources off: a wire and a gap. Look in from a–b and walk left.', { sc: lad(off(O, 's', 'i').map((x) => (x.at === 'out' ? out('← R_TH', 1) : x))), on: ['s', 'i', 'a', 'b', 'c', 'd'], work: `R_TH = ${q(d)} + ${q(c)} + ${q(a)}∥${q(b)} = ${K(r)}` }],
      ['SOLVE', `Divider: <b>Vₒ = ${V(ans)}</b>.`, { sc: eqv(v, r, sh(R('e', e)), out('Vₒ')), ok: ['e', 'o'], tag: { o: V(ans) }, work: `Vₒ = ${q(v)} × ${q(e)}/(${q(e)} + ${q(r)}) = ${V(ans)}` }],
      ['PATTERN', 'You may use any tool inside Part A. Here superposition gave V_TH. This is the same circuit as slide 29, with the same answer.', { on: ['vt', 'rt'], work: 'independent only → sources off → R_TH' }]
    ]) };
  } });
  add('ind', { id: 'thtall', name: 'Stacked sources, by loops', src: 'SLIDE 38', sets: tallSet, make: (s) => {
    const { S, I, ct, m, cb, r } = s, rt = cb + par(m, ct), i1 = (S + m * I) / (ct + m), v = ct * i1 + cb * I, ans = (v * r) / (r + rt);
    const n = tallNet((x) => [{ k: 'V', a: 1, b: 2, v: S }, { k: 'I', a: 0, b: 2, v: I }, x(2, 3, m), x(1, 3, ct), x(3, 0, cb)]), pr = tallNet((x) => [{ k: 'V', a: 1, b: 2, v: 0 }, { k: 'I', a: 0, b: 1, v: 1 }, x(2, 3, m), x(1, 3, ct), x(3, 0, cb)]);
    const A = (x) => tall(tallParts(s, Object.assign({ r: null, ab: 1, out: 'V_OC' }, x)));
    return { ask: `Find Vₒ on the ${K(r)}.`, chk: [['V_OC', v, n[1]], ['R_TH', rt, pr[1]], ['Vₒ', ans, tallVo(s, 1, 1)]], frames: build(tall(tallParts(s)), [
      ['LOOK', `Find Vₒ on the ${K(r)}. ${KIND}`],
      ['SPOT', 'Two <b>circles</b>, stacked. Independent sources only.', { on: ['v', 'i'] }],
      ['CUT', `The ${K(r)} is Part B. Without it, two clean loops are left.`, { sc: A({}), work: `Part B = ${K(r)}` }],
      ['V_TH', `Two loops, and the lower one contains the current source, so its current is known: ${mA(I)}. Write KVL for the upper loop only.`, { on: ['v', 'ct', 'm'], work: ['I₂ = ' + mA(I), `−${q(S)} + ${q(ct)}I₁ + ${q(m)}(I₁ − ${q(I)}) = 0`, `I₁ = ${mA(i1)}`] }],
      ['V_TH', 'V_OC is the sum of the two drops on the right side of the loops.', { on: ['ct', 'cb'], flow: { ct: f(i1), cb: f(I) }, tag: { o: V(v) }, work: `V_TH = ${q(ct)} × ${q(i1)} + ${q(cb)} × ${q(I)} = ${V(v)}` }],
      ['R_TH', `Sources off. The wire on the left puts ${q(m)}k and ${q(ct)}k in parallel, and the ${q(cb)}k follows in series.`, { sc: A({ lt: short('v', '0 V'), lb: open('i', 'open'), out: '← R_TH' }), on: ['v', 'm', 'ct', 'cb'], work: `R_TH = ${q(cb)} + ${q(m)}∥${q(ct)} = ${K(rt)}` }],
      ['SOLVE', `<b>Vₒ = ${V(ans)}</b>${about(ans)}, the same as with superposition.`, { sc: eqv(v, rt, sh(R('r', r)), out('Vₒ')), ok: ['r', 'o'], tag: { o: V(ans) }, work: `Vₒ = ${q(v)} × ${q(r)}/(${q(r)} + ${q(rt)}) = ${V(ans)}` }],
      ['PATTERN', 'A current source on the outside of a loop hands you that loop current for free.', { on: ['vt', 'rt'], work: 'cut → V_TH → R_TH → divider' }]
    ]) };
  } });
  add('ind', { id: 'thneg', name: 'A source upside down', src: 'SLIDE 39', sets: [{ S: 6, a: 6, b: 3, T: 12, c: 2, d: 4 }, { S: 9, a: 3, b: 6, T: 9, c: 2, d: 4 }], make: ({ S, a, b, T, c, d }) => {
    const i = (S + T) / (a + b), v = b * i - T, r = par(a, b), ans = (v * d) / (d + c + r), A = [sh(Vs('s', S)), se(R('a', a)), sh(R('b', b), Vs('t', T, { pol: -1 }))], B = [se(R('c', c)), sh(R('d', d)), out('Vₒ')], O = [...A, out('V_OC', 1)];
    return { ask: `Find Vₒ on the ${K(d)}.`, chk: [...chkTh(O, null, v, null, r), ['Vₒ', ans, vo([...A, ...B])]], frames: build(lad([...A, ...B]), [
      ['LOOK', `Find Vₒ on the ${K(d)}. ${KIND}`],
      ['SPOT', `Only <b>circles</b>. But look at the polarity: the ${V(T)} source has its <b>+ at the bottom</b>.`, { on: ['s', 't'] }],
      ['CUT', `Take ${q(c)}k and ${q(d)}k together as Part B. Then Part A is a single loop.`, { sc: lad([...A, ...B], 3), on: ['B'], work: `Part B = ${q(c)}k + ${q(d)}k` }],
      ['V_TH', 'One loop. Going round, both sources push the same way, so their voltages <b>add</b>.', { sc: lad(O), on: ['s', 't'], flow: { a: f(i) }, work: `I = (${q(S)} + ${q(T)})/${q(a + b)}k = ${mA(i)}` }],
      ['V_TH', `Climb the middle branch from ground: down ${q(T)} (we enter at + and leave at −), then up ${q(b)} × ${q(i)}.`, { on: ['b', 't'], tag: { o: V(v) }, work: `V_TH = −${q(T)} + ${q(b)} × ${q(i)} = ${V(v)}` }],
      ['R_TH', 'Both sources become wires. Seen from a–b, the two resistors are in parallel.', { sc: lad(off(O, 's', 't').map((x) => (x.at === 'out' ? out('← R_TH', 1) : x))), on: ['s', 't', 'a', 'b'], work: `R_TH = ${q(a)}∥${q(b)} = ${K(r)}` }],
      ['SOLVE', `<b>Vₒ = ${V(ans)}</b>.${v < 0 ? ' Keep the minus sign of V_TH all the way.' : ''}`, { sc: eqv(v, r, ...B), ok: ['d', 'o'], tag: { o: V(ans) }, work: `Vₒ = ${p(v)} × ${q(d)}/(${q(r)} + ${q(c)} + ${q(d)}) = ${V(ans)}` }],
      ['PATTERN', 'V_TH can be negative. Mark the + of every source before you write KVL.', { on: ['vt'], work: 'V_TH < 0 is a valid answer' }]
    ]) };
  } });
  add('ind', { id: 'norton', name: 'Norton instead of Thevenin', src: 'SLIDE 40', phases: ['LOOK', 'SPOT', 'CUT', 'R_N', 'I_N', 'SOLVE', 'PATTERN'], sets: [{ S: 12, a: 3, I: 2, c: 4, d: 2 }, { S: 12, a: 2, I: 2, c: 2, d: 4 }], make: ({ S, a, I, c, d }) => {
    const n = S / a - I, i = (n * a) / (a + c + d), ans = i * d, A = [sh(Vs('s', S)), se(R('a', a)), sh(Is('i', I, 'down'))], B = [se(R('c', c)), sh(R('d', d)), out('Vₒ')], O = [...A, out('', 1)];
    return { ask: `Find Vₒ on the ${K(d)}.`, chk: [...chkTh(O, null, n * a, n, a), ['Vₒ', ans, vo([...A, ...B])]], frames: build(lad([...A, ...B]), [
      ['LOOK', `Find Vₒ on the ${K(d)}. ${KIND}`],
      ['SPOT', 'Only <b>circles</b>. And with a–b shorted the currents would be trivial, which is the sign to use <b>Norton</b>.', { on: ['s', 'i'] }],
      ['CUT', `Part B is ${q(c)}k + ${q(d)}k.`, { sc: lad([...A, ...B], 3), on: ['B'], work: `Part B = ${q(c)}k + ${q(d)}k` }],
      ['R_N', `R_N is the same as R_TH: sources off, look in. The current source is a gap, so only the ${K(a)} is left.`, { sc: lad(off(O, 's', 'i').map((x) => (x.at === 'out' ? out('← R_N', 1) : x))), on: ['s', 'i', 'a'], work: `R_N = ${K(a)}` }],
      ['I_N', `Short a–b with a wire. The top node is now at 0 V, so the ${K(a)} has the whole ${V(S)} across it.`, { sc: lad([...A, sh(short('sc', 'short'))]), on: ['sc', 'a'], flow: { a: f(S / a), sc: f(n) }, work: [`I in ${q(a)}k = ${q(S)}/${q(a)}k = ${mA(S / a)}`, `I_N = ${q(S / a)} − ${q(I)} = ${mA(n)}`] }],
      ['SOLVE', `Norton equivalent plus Part B: a current divider. <b>Vₒ = ${V(ans)}</b>${about(ans)}.`, { sc: lad([sh(Is('in', n, 'up')), sh(R('rn', a)), ...B]), ok: ['d', 'o'], flow: { c: f(i) }, tag: { o: V(ans) }, work: [`I = ${q(n)} × ${q(a)}/(${q(a)} + ${q(c + d)}) = ${mA(i)}`, `Vₒ = ${q(d)} × ${q(i)} = ${V(ans)}`] }],
      ['PATTERN', `Thevenin and Norton are the same thing after a source swap: V_TH = ${q(n)} × ${q(a)} = ${V(n * a)}. Choose the one whose test (open or short) is easier.`, { on: ['in', 'rn'], work: 'V_TH = I_N·R_N' }]
    ]) };
  } });
  add('ind', { id: 'thfloat', name: 'Source over the top', src: 'SLIDE 41', phases: ['LOOK', 'SPOT', 'R_TH', 'V_TH', 'PATTERN'], sets: [{ R: 1, S: 12, I: 4 }, { R: 2, S: 4, I: 6 }], make: ({ R: r, S, I }) => {
    const x1 = -S / 2, i1 = (5 / 6) * I, i2 = I / 6, x2 = r * i1 - 2 * r * i2, v = x1 + x2, rt = 1.5 * r, O = [sh(R('3r', 3 * r)), se(Is('i', I, 'left')), sh(R('2r', 2 * r)), se(R('r', r)), br(0, 2, Vs('s', S)), out('V_TH', 1)];
    return { ask: 'Find the Thevenin equivalent at a–b.', chk: [...chkTh(O, null, v, null, rt), ['V′', x1, vo(off(O, 'i'))], ['V″', x2, vo(off(O, 's'))]], frames: build(lad(O), [
      ['LOOK', `Find the Thevenin equivalent at a–b. ${KIND}`],
      ['SPOT', 'Two <b>circles</b>. Independent only, so R_TH comes from the resistors.', { on: ['s', 'i'] }],
      ['R_TH', `Sources off. The wire over the top joins the far left to a, so from a there are two ways to ground: ${q(3 * r)}k, and ${q(r)}k + ${q(2 * r)}k.`, { sc: lad(off(O, 's', 'i')), on: ['s', '3r', 'r', '2r'], work: `R_TH = ${q(3 * r)}∥${q(3 * r)} = ${K(rt)}` }],
      ['V_TH', `Voltage source alone. One loop with ${q(3 * r)}k on each side of ground, so the ${V(S)} divides equally: +${q(S / 2)} on the left, −${q(S / 2)} at a.`, { sc: lad(off(O, 'i')), on: ['s'], tag: { n0: V(S / 2), n2: V(x1) }, work: `V′ = −${q(S)}/2 = ${V(x1)}` }],
      ['V_TH', `Current source alone. Its ${mA(I)} goes over the top to a and returns two ways: through ${q(r)}k directly, or through ${q(3 * r)}k and ${q(2 * r)}k. The short way gets 5/6.`, { sc: lad(off(O, 's')), on: ['i', 'r', '3r', '2r'], flow: { r: f(-i1), '3r': f(i2), '2r': f(-i2) }, work: [`I₁ = 5/6 × ${q(I)} = ${mA(i1)}, I₂ = ${mA(i2)}`, `V″ = ${q(r)} × ${q(i1)} − ${q(2 * r)} × ${q(i2)} = ${V(x2)}`] }],
      ['V_TH', `<b>V_TH = ${V(v)}</b>, with R_TH = ${K(rt)}.`, { sc: lad([sh(Vs('vt', v)), se(R('rt', rt)), out('', 1)]), ok: ['vt', 'rt'], work: `V_TH = ${p(x1)} + ${q(x2)} = ${V(v)}` }],
      ['PATTERN', 'A source drawn over the top joins two nodes that look far apart. When it is off, treat those two nodes as one.', { sc: lad(O), on: ['s'], work: 'V_TH = −Vₛ/2 + R·Iₛ/2' }]
    ]) };
  } });
  add('ind', { id: 'thtwist', name: 'A twisted drawing: redraw it', src: 'SLIDE 42', phases: ['LOOK', 'SPOT', 'REDRAW', 'R_TH', 'V_TH', 'PATTERN'], sets: [{ I: 3, a: 4, b: 2, S: 6, c: 8 }, { I: 3, a: 4, b: 4, S: 6, c: 6 }], make: ({ I, a, b, S, c }) => {
    const P = par(a, b), rt = par(a, b, c), v = (-c * (S + I * P)) / (c + P), O = [sh(Is('i', I, 'down')), sh(R('a', a)), sh(R('b', b)), se(Vs('s', S)), sh(R('c', c)), out('V_TH', 1)];
    const raw = { w: 480, h: 296, items: [wire('T', [84, 150], [84, 50], [360, 50]), wire('B', [84, 250], [420, 250]), wire('B', [220, 150], [220, 250]), part(R('a', a), 84, 150, 220, 150), part(R('b', b), 220, 50, 220, 150), part(R('c', c), 220, 150, 360, 150), part(Vs('s', S), 360, 50, 360, 150), part(Is('i', I, 'down'), 84, 150, 84, 250), wire('A', [360, 150], [420, 150]), dot(84, 150), dot(220, 150), dot(220, 50), dot(220, 250), dot(360, 150), term(420, 150), term(420, 250), lab(429, 155, 'a', 'start'), lab(429, 255, 'b', 'start'), lab(429, 205, 'V_TH', 'start')], tag: { T: [150, 26], B: [282, 226], A: [402, 122] }, flow: {} };
    return { ask: 'Find the Thevenin equivalent at a–b.', chk: chkTh(O, null, v, null, rt), frames: build(raw, [
      ['LOOK', `Find the Thevenin equivalent at a–b. ${KIND}`],
      ['SPOT', 'Two <b>circles</b>, so R_TH comes from the resistors. The difficulty is only the drawing.', { on: ['s', 'i'] }],
      ['REDRAW', 'Follow the wires and name the nodes. There are only three: T (left and top), a, and b, which reaches up into the <b>middle</b>.', { on: ['T', 'B', 'A'], tag: { T: 'node T', B: 'node b', A: 'node a' }, work: 'nodes: T, a, b' }],
      ['REDRAW', `Now draw each part between its two names. ${q(a)}k and ${q(b)}k are both T–b; ${q(c)}k is a–b; the ${V(S)} joins T and a.`, { sc: lad(O), on: ['a', 'b', 'c'], work: `T–b: ${mA(I)}, ${q(a)}k, ${q(b)}k; a–b: ${q(c)}k` }],
      ['R_TH', 'Sources off: the wire joins T and a, and <b>all three resistors are in parallel</b>.', { sc: lad(off(O, 's', 'i')), on: ['s', 'a', 'b', 'c'], work: `R_TH = ${q(a)}∥${q(b)}∥${q(c)} = ${K(rt)}` }],
      ['V_TH', `Swap the ${mA(I)} with ${q(a)}k ∥ ${q(b)}k into a voltage source. The current source points down, so the + comes out at the bottom.`, { sc: lad([sh(Vs('i', I * P, { pol: -1 })), se(R('P', P)), se(Vs('s', S)), sh(R('c', c)), out('V_TH', 1)]), on: ['i', 'P'], work: [`${q(a)}k ∥ ${q(b)}k = ${K(P)}`, `${q(I)} × ${q(P)} = ${V(I * P)}`] }],
      ['V_TH', `One loop; both sources pull a below b. Divider with a minus sign: <b>V_TH = ${V(v)}</b>${about(v)}.`, { ok: ['c'], tag: { o: V(v) }, work: `V_TH = −(${q(S)} + ${q(I * P)}) × ${q(c)}/(${q(c)} + ${q(P)}) = ${V(v)}` }],
      ['PATTERN', 'Do not trust the picture. Two parts between the same pair of node names are in parallel, however far apart they are drawn.', { sc: raw, on: ['T', 'B'], work: 'name nodes → redraw → solve' }]
    ]) };
  } });

  /* ───── Thevenin, dependent sources only ───── */
  add('dep', { id: 'dep1', name: 'Smallest case, current probe', src: 'SLIDES 43–45', sets: [{ g: 2, a: 2, b: 4 }, { g: 1, a: 1, b: 2 }, { g: 3, a: 2, b: 6 }], make: ({ g, a, b }) => {
    const y = 1 / b + 1 / a - g / (a * b), r = 1 / y, O = [sh(E('e', g, { i: 'b' }, `${q(g)}k·Iₓ`)), se(R('a', a)), sh(R('b', b)), out('', 1)], Q = [...O.slice(0, 3), sh(Is('pr', 1, 'up'))];
    return { ask: `Find the Thevenin equivalent at a–b. Iₓ goes down the ${K(b)}.`, chk: chkTh(O, null, 0, null, r), frames: build(lad(O), [
      ['LOOK', `Find the Thevenin equivalent at a–b. Iₓ goes down the ${K(b)}. ${KIND}`],
      ['SPOT', 'Only a <b>diamond</b>. Its value depends on Iₓ, and nothing in the circuit starts Iₓ.', { on: ['e', 'b'] }],
      ['V_TH', 'With no independent source nothing moves: Iₓ = 0, so the diamond is 0 too. <b>V_TH = 0</b>, without any calculation.', { on: ['e'], tag: { o: '0 V' }, work: 'only dependent sources → V_TH = 0' }],
      ['PROBE', 'V_OC/I_SC would be 0/0, so push from outside: connect a <b>1 mA</b> source and find the voltage it causes. The diamond stays on.', { sc: lad(Q), on: ['pr'], tag: { n1: 'V_P' }, work: 'I_P = 1 mA, V_P = ?' }],
      ['NODES', 'KCL at the top node, with the control written with V_P.', { on: ['b', 'a'], work: [`Iₓ = V_P/${q(b)}k`, `V_P/${q(b)} + (V_P − ${co(g)}Iₓ)/${q(a)} = 1`] }],
      ['NODES', `Put Iₓ in: everything is a multiple of V_P. <b>V_P = ${V(r)}</b>.`, { on: ['e'], tag: { n1: V(r) }, work: `V_P × ${q(y)} = 1 → V_P = ${V(r)}` }],
      ['R_TH', `The equivalent is a resistor alone: <b>R_TH = ${K(r)}</b>.`, { sc: lad([sh(short('w')), se(R('rt', r)), out('', 1)]), ok: ['rt'], work: `R_TH = V_P/1 mA = ${K(r)}` }],
      ['PATTERN', `If you killed the diamond you would get ${q(a)}k ∥ ${q(b)}k = ${K(par(a, b))}, which is wrong. Dependent sources are never turned off.`, { sc: lad(O), on: ['e'], work: '1/R_TH = 1/R₂ + 1/R₁ − a/(R₁R₂)' }]
    ]) };
  } });
  add('dep', { id: 'dep3', name: 'Two nodes, current probe', src: 'SLIDE 47', sets: [{ g: 2, a: 2, b: 1, c: 3, d: 2 }, { g: 1, a: 2, b: 1, c: 1, d: 1 }], make: ({ g, a, b, c, d }) => {
    const k = 1 / c / ((1 - g / b) / a + 1 / b + 1 / c), v2 = 1 / ((1 - k) / c + 1 / d), O = [sh(E('e', g, { i: 'b' }, `${q(g * 1000)} Iₓ`)), se(R('a', a)), sh(R('b', b)), se(R('c', c)), sh(R('d', d)), out('', 1)], Q = [...O.slice(0, 5), sh(Is('pr', 1, 'up'))];
    return { ask: `Find the Thevenin equivalent at a–b. Iₓ goes down the ${K(b)}.`, chk: [...chkTh(O, null, 0, null, v2), ['V₁', k * v2, solve(Q).rail(1)]], frames: build(lad(O), [
      ['LOOK', `Find the Thevenin equivalent at a–b. Iₓ goes down the ${K(b)}. ${KIND}`],
      ['SPOT', 'One source, and it is a <b>diamond</b>. No circles anywhere.', { on: ['e', 'b'] }],
      ['V_TH', 'It cannot start itself: <b>V_TH = 0</b>.', { on: ['e'], tag: { o: '0 V' }, work: 'V_TH = 0' }],
      ['PROBE', 'Connect 1 mA. The answer in volts will be the resistance in kΩ. Name the two unknown nodes.', { sc: lad(Q), on: ['pr'], tag: { n1: 'V₁', n2: 'V₂ = V_P' }, work: 'I_P = 1 mA, V_P = V₂' }],
      ['NODES', 'KCL at V₁. The left node is the diamond, so write its value there.', { on: ['a', 'b', 'c'], work: `(V₁ − ${co(g)}Iₓ)/${q(a)} + V₁/${q(b)} + (V₁ − V₂)/${q(c)} = 0` }],
      ['NODES', 'KCL at V₂: the probe brings 1 mA in. Then the control: Iₓ is the current in one resistor.', { on: ['c', 'd', 'pr'], work: [`(V₂ − V₁)/${q(c)} + V₂/${q(d)} = 1`, `Iₓ = V₁/${q(b)}k`] }],
      ['NODES', `Three equations, solved by substitution: V₁ = ${V(k * v2)}, <b>V₂ = ${V(v2)}</b>.`, { on: ['pr'], tag: { n1: V(k * v2), n2: V(v2) }, work: [`V₁ = ${q(k)}·V₂`, `V₂ = ${V(v2)}`] }],
      ['R_TH', `<b>R_TH = ${K(v2)}</b>${about(v2)}.`, { sc: lad([sh(short('w')), se(R('rt', v2)), out('', 1)]), ok: ['rt'], work: `R_TH = V₂/1 mA = ${K(v2)}` }],
      ['PATTERN', 'After the probe is in, this is ordinary node analysis: one KCL per unknown node, plus one line for the control.', { sc: lad(Q), on: ['pr', 'e'], work: 'probe → KCL + control → V_P/I_P' }]
    ]) };
  } });
  add('dep', { id: 'dep2', name: 'Voltage probe saves a node', src: 'SLIDE 46', sets: [{ g: 2, a: 1, b: 2, r: 1, s: 1, t: 2 }, { g: 1, a: 2, b: 1, r: 1, s: 1, t: 2 }], make: ({ g, a, b, r, s, t }) => {
    const v1 = (1 / r + g / b) / (1 / a + 1 / b + 1 / r + g / b), vx = 1 - v1, ip = 1 / t + (1 - g * vx) / s + vx / r, rt = 1 / ip;
    const O = [sh(R('a', a)), se(R('b', b)), sh(E('e', -g, { v: 'r' }, `${co(g)}Vₓ`)), se(R('s', s)), sh(R('t', t)), br(0, 2, R('r', r, { label: `${K(r)}  (− Vₓ +)` })), out('', 1)], Q = [...O.slice(0, 6), sh(Vs('pr', 1))];
    return { ask: 'Find the Thevenin equivalent at a–b.', chk: [...chkTh(O, null, 0, null, rt), ['V₁', v1, solve(Q).rail(0)]], frames: build(lad(O), [
      ['LOOK', `Find the Thevenin equivalent at a–b. Vₓ is across the top ${K(r)}, + on the right. ${KIND}`],
      ['SPOT', 'Only a <b>diamond</b>. No independent source.', { on: ['e', 'r'] }],
      ['V_TH', '<b>V_TH = 0</b>, as always with only dependent sources.', { on: ['e'], tag: { o: '0 V' }, work: 'V_TH = 0' }],
      ['PROBE', 'Which probe? With a <b>1 V source</b> the output node is known, the diamond fixes the middle node, and only V₁ is left to find.', { sc: lad(Q), on: ['pr'], tag: { n0: 'V₁', n2: '1 V' }, work: 'V_P = 1 V, I_P = ?' }],
      ['NODES', 'One KCL at V₁, with the control Vₓ = V_P − V₁.', { on: ['a', 'b', 'r'], work: ['Vₓ = 1 − V₁', `V₁/${q(a)} + (V₁ − ${co(g)}Vₓ)/${q(b)} + (V₁ − 1)/${q(r)} = 0`, `V₁ = ${V(v1)}, Vₓ = ${V(vx)}`] }],
      ['NODES', 'Now add the three currents that leave the output node. That is what the probe supplies.', { on: ['t', 's', 'r'], tag: { n0: V(v1) }, flow: { t: f(1 / t), s: f(-(1 - g * vx) / s), r: f(-vx / r) }, work: `I_P = 1/${q(t)} + (1 − ${co(g)}Vₓ)/${q(s)} + Vₓ/${q(r)} = ${C.frac(ip * 14) === C.num(ip * 14) && q(ip).length > 3 ? `${C.num(ip * 14)}/14 mA` : mA(ip)}` }],
      ['R_TH', `<b>R_TH = ${C.num(rt)} kΩ</b>${Math.abs(rt - 14 / 15) < 1e-9 ? ' (14/15)' : ''}.`, { sc: lad([sh(short('w')), se(R('rt', rt)), out('', 1)]), ok: ['rt'], work: `R_TH = 1 V/I_P = ${C.num(rt)} kΩ` }],
      ['PATTERN', 'Choose the probe that leaves fewer unknown nodes: a voltage probe fixes the output node; a current probe leaves it unknown.', { sc: lad(Q), on: ['pr'], work: '1 V probe → find I; 1 mA probe → find V' }]
    ]) };
  } });
  add('dep', { id: 'dep4', name: 'Terminals inside the circuit', src: 'SLIDE 48', sets: [{ k: 1 }, { k: 2 }], make: ({ k }) => {
    const O = (g) => [sh(Gs('g', 0.5 / k, { v: 'x' }, 'up', `Vₓ/${2000 * k}`)), se(R('4', 4 * k)), sh(R('2', 2 * k)), se(g), sh(R('x', k, { label: `${q(k)} kΩ, Vₓ` })), br(0, 2, R('t', 2 * k))], o = O(open('ab', '', 1)), Q = O(Is('ab', 1, 'right'));
    const s = solve(Q), rt = 2 * k; // V_P = V_B − V_A, probe current enters at b
    return { ask: 'Find the Thevenin equivalent at a–b.', chk: [['R_TH', rt, -s.v('ab')], ['Vₓ', k, s.v('x')], ['top', 0, s.i('t')]], frames: build(lad(o), [
      ['LOOK', `Find the Thevenin equivalent at a–b. The terminals are in the <b>middle</b> of the circuit, and Vₓ is on the ${K(k)}. ${KIND}`],
      ['SPOT', 'Only a <b>diamond</b>, a current source this time.', { on: ['g', 'x'] }],
      ['V_TH', '<b>V_TH = 0</b>.', { on: ['ab'], work: 'V_TH = 0' }],
      ['PROBE', 'Connect the 1 mA probe between a and b. Neither end is on ground, so V_P will be a difference of two node voltages.', { sc: lad(Q), on: ['ab'], work: 'I_P = 1 mA from a to b' }],
      ['NODES', `Three loops. Two are known at once: the diamond's I₁ = Vₓ/${2 * k}k and the probe's I₂ = 1 mA. KVL round the big loop then gives I₃ = 0: <b>no current in the top resistor</b>.`, { on: ['t', '4', '2', 'x'], flow: { t: [0, '0 mA'] }, work: [`Vₓ = ${co(k)}(I₃ + 1)`, `${q(2 * k)}I₃ + ${co(k)}(1 + I₃) + ${q(2 * k)}(I₃ + 1 − I₁) + ${q(4 * k)}(I₃ − I₁) = 0`, 'I₃ = 0, I₁ = 0.5 mA'] }],
      ['NODES', 'Now the two ends of the probe. At b all of the 1 mA goes down. At a, 0.5 mA arrives and 1 mA is taken away, so 0.5 mA comes up from ground.', { on: ['2', 'x'], flow: { 4: f(0.5), 2: f(-0.5), x: f(1) }, tag: { n1: V(-k), n2: V(k) }, work: [`V_a = −${q(2 * k)} × 0.5 = ${V(-k)}`, `V_b = ${q(k)} × 1 = ${V(k)}`] }],
      ['R_TH', `V_P = V_b − V_a, because the probe pushes its current out at b. <b>R_TH = ${K(rt)}</b>.`, { ok: ['ab'], work: `R_TH = (${q(k)} − (${q(-k)}))/1 mA = ${K(rt)}` }],
      ['PATTERN', 'V_P is taken with + where the probe current <b>enters</b> the circuit. The routine is the same for floating terminals.', { sc: lad(o), on: ['ab'], work: 'R_TH = V_P/I_P' }]
    ]) };
  } });

  /* ───── Thevenin, mixed sources ───── */
  add('mix', { id: 'mix50', name: 'Supernode, control in Part A', src: 'SLIDE 50', sets: [{ g: 2, a: 1, b: 2, S: 12, c: 2, d: 1, e: 1 }, { g: 4, a: 1, b: 2, S: 12, c: 2, d: 1, e: 1 }], make: ({ g, a, b, S, c, d, e }) => {
    const v = (-S * (1 / a + 1 / b)) / (1 / a + g / (c * a) + 1 / b + 1 / c), i = -S * (1 / a + 1 / b), r = v / i, ans = (v * e) / (e + d + r);
    const A = [sh(E('e0', g, { i: 'c' }, `${q(g * 1000)} Iₓ`, { pol: -1 })), se(R('a', a)), sh(R('b', b)), se(Vs('s', S)), sh(R('c', c))], B = [se(R('d', d)), sh(R('e', e)), out('Vₒ')], O = [...A, out('V_OC', 1)];
    return { ask: `Find Vₒ. Iₓ goes down the third branch (${K(c)}).`, chk: [...chkTh(O, null, v, i, r), ['Vₒ', ans, vo([...A, ...B])]], frames: build(lad([...A, ...B]), [
      ['LOOK', `Find Vₒ on the last ${K(e)}. Iₓ goes down the ${K(c)} to the right of the ${V(S)}. ${KIND}`],
      ['SPOT', 'A <b>circle and a diamond</b>: mixed sources. You need two circuits, open and short.', { on: ['s', 'e0'] }],
      ['CUT', 'Keep the diamond and its control Iₓ <b>together</b> in Part A. So the cut comes after the Iₓ branch.', { sc: lad([...A, ...B], 5), on: ['B', 'c'], work: 'diamond + its Iₓ both in Part A' }],
      ['V_OC', `Open. A voltage source between two nodes makes a <b>supernode</b>: V₁ = V_OC + ${q(S)}.`, { sc: lad(O), on: ['s'], tag: { n1: `V_OC + ${q(S)}`, n2: 'V_OC' }, work: `V₁ = ${q(S)} + V_OC` }],
      ['V_OC', `One KCL for the whole supernode. The diamond has its + at the bottom, so the left node is at −${co(g)}Iₓ.`, { on: ['a', 'b', 'c'], work: [`(V₁ + ${co(g)}Iₓ)/${q(a)} + V₁/${q(b)} + V_OC/${q(c)} = 0`, `Iₓ = V_OC/${q(c)}k`, `V_OC = ${V(v)}`] }],
      ['I_SC', 'Short a–b. The voltage across the Iₓ branch is 0, so <b>Iₓ = 0 and the diamond dies</b>. The rest is easy.', { sc: lad([...A, sh(short('sc', 'short'))]), on: ['sc', 'e0', 'c'], tag: { n1: V(S) }, flow: { sc: f(i) }, work: ['Iₓ = 0 → diamond = 0', `I_SC = −${q(S)}/(${q(a)}∥${q(b)}) = ${mA(i)}`] }],
      ['R_TH', `Divide: <b>R_TH = ${K(r)}</b>. Turning every source off would give ${K(par(a, b, c))}, which is wrong.`, { sc: lad([sh(Vs('vt', v)), se(R('rt', r)), out('', 1)]), ok: ['rt'], work: `R_TH = ${p(v)}/${p(i)} = ${K(r)}` }],
      ['SOLVE', `<b>Vₒ = ${V(ans)}</b>${about(ans)}.`, { sc: eqv(v, r, ...B), ok: ['e', 'o'], tag: { o: V(ans) }, work: `Vₒ = ${p(v)} × ${q(e)}/(${q(e)} + ${q(d)} + ${q(r)}) = ${V(ans)}` }],
      ['PATTERN', 'In the short circuit check the control first. If its branch is shorted, the diamond is 0 and half the work disappears.', { sc: lad([...A, ...B]), on: ['e0', 'c'], work: 'V_OC, I_SC → R_TH = V_OC/I_SC' }]
    ]) };
  } });
  add('mix', { id: 'mix51', name: 'Diamond on the rail', src: 'SLIDE 51', sets: [{ S: -3, a: 6, b: 2, g: 1, I: 1, c: 1, d: 2 }, { S: 12, a: 6, b: 3, g: 1, I: 1, c: 2, d: 2 }], make: ({ S, a, b, g, I, c, d }) => {
    const v1 = (I + S / a) / (1 / a + 1 / b), v = v1 * (1 - g / b), i = I + S / a, r = v / i, ans = (v * d) / (d + c + r), A = [sh(Vs('s', S)), se(R('a', a)), sh(R('b', b)), se(E('e', g, { i: 'b' }, `${q(g * 1000)} Iₓ`)), sh(Is('i', I, 'up'))], B = [se(R('c', c)), sh(R('d', d)), out('Vₒ')], O = [...A, out('V_OC', 1)];
    return { ask: `Find Vₒ. Iₓ goes down the ${K(b)} in Part A.`, chk: [...chkTh(O, null, v, i, r), ['Vₒ', ans, vo([...A, ...B])]], frames: build(lad([...A, ...B]), [
      ['LOOK', `Find Vₒ on the last ${K(d)}. Iₓ goes down the first ${K(b)}. ${KIND}`],
      ['SPOT', '<b>Circles and a diamond</b>: mixed. V_OC and I_SC.', { on: ['s', 'e', 'i'] }],
      ['CUT', `The diamond and Iₓ must stay together, so Part B is the last ${q(c)}k + ${q(d)}k.`, { sc: lad([...A, ...B], 5), on: ['B'], work: `Part B = ${q(c)}k + ${q(d)}k` }],
      ['V_OC', 'Open. The diamond joins two nodes: a supernode. Write KCL once for both, in terms of V₁.', { sc: lad(O), on: ['e', 'a', 'b', 'i'], tag: { n1: 'V₁' }, work: [`(V₁ − ${p(S)})/${q(a)} + V₁/${q(b)} − ${q(I)} = 0`, `V₁ = ${V(v1)}`] }],
      ['V_OC', `Cross the diamond from V₁ to a. Its + is on the left, so you go <b>down</b> by ${co(g)}Iₓ.`, { on: ['e'], tag: { n1: V(v1), o: V(v) }, work: [`Iₓ = ${q(v1)}/${q(b)}k = ${mA(v1 / b)}`, `V_OC = ${q(v1)} − ${q((g * v1) / b)} = ${V(v)}`] }],
      ['I_SC', `Short a–b. Then V₁ equals the diamond: V₁ = ${co(g)}Iₓ, but also V₁ = ${q(b)}Iₓ. Both can only hold if <b>Iₓ = 0</b>.`, { sc: lad([...A, sh(short('sc', 'short'))]), on: ['sc', 'e', 'b'], tag: { n1: '0 V' }, work: `${co(g)}Iₓ = ${q(b)}Iₓ → Iₓ = 0, V₁ = 0` }],
      ['I_SC', 'With V₁ = 0, only two currents reach the short.', { on: ['i', 'a'], flow: { a: f(S / a), sc: f(i) }, work: `I_SC = ${q(I)} + ${p(S)}/${q(a)} = ${mA(i)}` }],
      ['R_TH', `<b>R_TH = ${K(r)}</b>.`, { sc: lad([sh(Vs('vt', v)), se(R('rt', r)), out('', 1)]), ok: ['rt'], work: `R_TH = ${p(v)}/${p(i)} = ${K(r)}` }],
      ['SOLVE', `<b>Vₒ = ${V(ans)}</b>.`, { sc: eqv(v, r, ...B), ok: ['d', 'o'], tag: { o: V(ans) }, work: `Vₒ = ${p(v)} × ${q(d)}/(${q(d)} + ${q(c)} + ${q(r)}) = ${V(ans)}` }],
      ['PATTERN', 'Two equations that both say "V₁ = number × Iₓ" with different numbers force Iₓ = 0. This happens often in short circuits.', { sc: lad([...A, ...B]), on: ['e', 'b'], work: 'R_TH = V_OC/I_SC' }]
    ]) };
  } });
  add('mix', { id: 'mix52', name: 'Stacked, with a dependent current', src: 'SLIDE 52', sets: [{ g: 0.5, m: 4, ct: 2, I: 2, S: 3, r: 6 }, { g: 0.5, m: 6, ct: 2, I: 2, S: 4, r: 8 }], make: ({ g, m, ct, I, S, r }) => {
    const i1 = (g * m * I) / (g * m - 1), v = S + ct * i1, i = S / ct + i1, rt = v / i, ans = (v * r) / (r + rt), P = (x) => tall(Object.assign({ lt: Gs('g', g, null, 'up', `Vₓ/${q(1000 / g)}`), lb: Is('i', I, 'up'), m: R('m', m, { label: `${K(m)}  (− Vₓ +)` }), ct: R('ct', ct), cb: Vs('s', S), r: R('r', r) }, x));
    const N = (extra) => tallNet((R1) => [{ k: 'G', a: 2, b: 1, c: 3, d: 2, gain: g }, { k: 'I', a: 0, b: 2, v: I }, R1(2, 3, m), R1(1, 3, ct), { k: 'V', a: 3, b: 0, v: S }, ...extra(R1)]);
    const A = { r: null, ab: 1, out: 'V_OC' }, tiny = 1e-7;
    return { ask: `Find Vₒ on the ${K(r)}.`, chk: [['V_OC', v, N(() => [])[1]], ['I_SC', i, N((x) => [x(1, 0, tiny)])[1] / tiny], ['Vₒ', ans, N((x) => [x(1, 0, r)])[1]]], frames: build(P({}), [
      ['LOOK', `Find Vₒ on the ${K(r)}. The diamond gives Vₓ/${q(1000 / g)} amperes. ${KIND}`],
      ['SPOT', 'The slide says <b>do not panic</b>. Two circles and a diamond: mixed sources, so V_OC and I_SC.', { on: ['g', 'i', 's'] }],
      ['CUT', `The ${K(r)} is Part B. The diamond and Vₓ stay in Part A.`, { sc: P(A), work: `Part B = ${K(r)}` }],
      ['V_OC', `Use loops. Both current sources sit on the outside, so the loop currents <b>are</b> the sources: I₁ = ${co(g)}Vₓ and I₂ = ${mA(I)}.`, { on: ['g', 'i'], work: [`I₁ = ${co(g)}Vₓ, I₂ = ${mA(I)}`, `Vₓ = ${q(m)}(I₁ − ${q(I)})`] }],
      ['V_OC', `Put one into the other: I₁ = ${mA(i1)}. Then climb the right side: ${V(S)} plus the drop on ${K(ct)}.`, { on: ['ct', 's'], flow: { ct: f(i1), m: f(I - i1) }, tag: { o: V(v) }, work: [`I₁ = ${mA(i1)}`, `V_OC = ${q(S)} + ${q(ct)} × ${q(i1)} = ${V(v)}`] }],
      ['I_SC', `Short a–b with a wire. Vₓ and I₁ do not change, because that loop is still the same. The ${K(ct)} now has ${V(S)} across it too.`, { sc: P({ r: short('sc', 'short'), ab: 1, out: ' ' }), on: ['sc', 'ct', 's'], flow: { sc: f(i) }, work: `I_SC = ${q(i1)} + ${q(S)}/${q(ct)} = ${mA(i)}` }],
      ['R_TH', `<b>R_TH = ${K(rt)}</b>.`, { sc: lad([sh(Vs('vt', v)), se(R('rt', rt)), out('', 1)]), ok: ['rt'], work: `R_TH = ${q(v)}/${q(i)} = ${K(rt)}` }],
      ['SOLVE', `<b>Vₒ = ${V(ans)}</b>.`, { sc: eqv(v, rt, sh(R('r', r)), out('Vₒ')), ok: ['r', 'o'], tag: { o: V(ans) }, work: `Vₒ = ${q(v)} × ${q(r)}/(${q(r)} + ${q(rt)}) = ${V(ans)}` }],
      ['PATTERN', 'Current sources on the outer edge → loop analysis. Voltage sources touching ground → node analysis.', { sc: P({}), on: ['g', 'i'], work: 'R_TH = V_OC/I_SC' }]
    ]) };
  } });
  const noCut = ['LOOK', 'SPOT', 'V_OC', 'I_SC', 'R_TH', 'PATTERN'];
  add('mix', { id: 'mix53', name: 'Transistor model', src: 'SLIDE 53', phases: noCut, sets: [{ S: 0.5, a: 1, b: 4, g: 5, c: 2 }, { S: 1, a: 2, b: 2, g: 4, c: 3 }], make: ({ S, a, b, g, c }) => {
    const vx = (S * b) / (a + b), v = -g * vx * c, i = -g * vx, A = [sh(Vs('s', S)), se(R('a', a)), sh(R('b', b)), se({ k: 'open', id: 'gap', label: '', gap: 1 }), sh(Gs('g', g, { v: 'b' }, 'down', `${co(g)}Vₓ`)), sh(R('c', c))], O = [...A, out('V_OC', 1)];
    return { ask: 'Find the Thevenin equivalent at a–b.', chk: chkTh(O, null, v, i, c), frames: build(lad(O), [
      ['LOOK', `Find the Thevenin equivalent at a–b. Vₓ is the voltage on the ${K(b)}, and the diamond pulls ${co(g)}Vₓ (in mA) down. ${KIND}`],
      ['SPOT', 'A <b>circle and a diamond</b>. The two halves touch only at the bottom wire; the left half controls the right half.', { on: ['s', 'g'] }],
      ['V_OC', 'Start on the left, because Vₓ depends on nothing else. A voltage divider.', { on: ['a', 'b'], tag: { n1: `Vₓ = ${V(vx)}` }, work: `Vₓ = ${q(S)} × ${q(b)}/(${q(a)} + ${q(b)}) = ${V(vx)}` }],
      ['V_OC', `Now the right half: the diamond pulls ${mA(g * vx)} <b>up through</b> the ${K(c)}, so the top is negative.`, { on: ['g', 'c'], flow: { c: f(-g * vx) }, tag: { o: V(v) }, work: `V_OC = −${q(g * vx)} × ${q(c)} = ${V(v)}` }],
      ['I_SC', `Short a–b. The ${K(c)} is bypassed, and Vₓ has not changed. All the diamond current comes through the short.`, { sc: lad([...A, sh(short('sc', 'short'))]), on: ['sc', 'g'], flow: { sc: f(i) }, tag: { n1: V(vx) }, work: `I_SC = −${q(g)} × ${q(vx)} = ${mA(i)}` }],
      ['R_TH', `<b>R_TH = ${K(c)}</b>, simply the output resistor.`, { sc: lad([sh(Vs('vt', v)), se(R('rt', c)), out('', 1)]), ok: ['vt', 'rt'], work: `R_TH = ${p(v)}/${p(i)} = ${K(c)}` }],
      ['PATTERN', 'An amplifier model: input side, controlled source, output resistor. The gain is negative and R_TH is the output resistor.', { sc: lad(O), on: ['g', 'c'], work: 'V_TH = −g_m·R₃·R₂/(R₁ + R₂)·vₛ' }]
    ]) };
  } });
  add('mix', { id: 'mix54', name: 'Everything zero when open', src: 'SLIDE 54', phases: noCut, sets: [{ a: 4, b: 4, S: 12, g: 2, c: 6 }, { a: 3, b: 6, S: 10, g: 1, c: 3.5 }], make: ({ a, b, S, g, c }) => {
    const n = 1 + b / a + g, ix = S / (b + c * n), i = n * ix, r = S / i, A = [sh(R('a', a)), sh(R('b', b)), se(Vs('s', S, { pol: -1 })), sh(Gs('g', -g, { i: 'b' }, 'up', `${co(g)}Iₓ`)), se(R('c', c))], O = [...A, out('V_OC', 1)];
    return { ask: `Find the Thevenin equivalent at a–b. Iₓ goes up the second branch (${K(b)}).`, chk: chkTh(O, null, S, i, r), frames: build(lad(O), [
      ['LOOK', `Find the Thevenin equivalent at a–b. Iₓ goes <b>up</b> the second branch (${K(b)}). ${KIND}`],
      ['SPOT', 'A <b>circle and a diamond</b>: mixed. The voltage source between two nodes makes a supernode.', { on: ['s', 'g'] }],
      ['V_OC', `Open. Three currents enter the supernode: I₁, Iₓ and ${co(g)}Iₓ. Nothing leaves. The two resistors are in parallel, so I₁ = ${co(b / a)}Iₓ, and the sum can only be 0 if <b>Iₓ = 0</b>.`, { on: ['a', 'b', 'g'], flow: { b: [0, '0 mA'] }, work: `${co(b / a)}Iₓ + Iₓ + ${co(g)}Iₓ = 0 → Iₓ = 0` }],
      ['V_OC', 'No currents, no drops. The left node is at 0 V and the source lifts the right one.', { on: ['s'], tag: { n0: '0 V', n1: V(S), o: V(S) }, work: `V_OC = ${V(S)}` }],
      ['I_SC', `Short a–b. Now everything that enters the supernode leaves through the ${K(c)}.`, { sc: lad([...A, sh(short('sc', 'short'))]), on: ['c', 'sc'], work: `I_SC = ${co(b / a)}Iₓ + Iₓ + ${co(g)}Iₓ = ${q(n)}Iₓ` }],
      ['I_SC', 'KVL round the outside: up the Iₓ branch, through the source, along the rail and down the short.', { on: ['b', 's', 'c'], flow: { b: f(-ix), sc: f(i) }, work: [`${q(b)} × I_SC/${q(n)} − ${q(S)} + ${q(c)} × I_SC = 0`, `I_SC = ${mA(i)}`] }],
      ['R_TH', `<b>R_TH = ${K(r)}</b>.`, { sc: lad([sh(Vs('vt', S)), se(R('rt', r)), out('', 1)]), ok: ['vt', 'rt'], work: `R_TH = ${q(S)}/${p(i)} = ${K(r)}` }],
      ['PATTERN', 'If all the currents at a node are positive multiples of one unknown and must add to 0, that unknown is 0.', { sc: lad(O), on: ['b', 'g'], work: 'open: Iₓ = 0; short: I_SC = n·Iₓ' }]
    ]) };
  } });
  add('mix', { id: 'mix55', name: 'Terminals in the middle', src: 'SLIDE 55, CORRECTED', phases: noCut, sets: [{ R: 1, g: 0.5, S: 3 }, { R: 1, g: 0.25, S: 3 }], make: ({ R: r, g, S }) => {
    const vx = (2 * S) / 3, vb = 2 * r * g * vx + S, v = vx - vb, wx = (3 * S) / (4 - 2 * g * r), i = -g * wx + (wx - S) / (2 * r), rt = v / i, it = (m) => [sh(Vs('s2', 2 * S)), se(R('a', 2 * r)), sh(R('x', r, { label: `${K(r)}, Vₓ` })), se(m), sh(Gs('g', g, { v: 'x' }, 'up', `${co(g)}Vₓ`)), se(R('b', 2 * r)), sh(Vs('s1', S))], O = it(open('ab', '', 1));
    return { ask: 'Find the Thevenin equivalent at a–b.', chk: chkTh(O, 'ab', v, i, rt), frames: build(lad(O), [
      ['LOOK', `Find the Thevenin equivalent at a–b, in the middle. Vₓ is on the ${K(r)}; the diamond pushes ${co(g)}Vₓ (in mA) up. ${KIND}`],
      ['SPOT', '<b>Circles and a diamond</b>: mixed. The terminals float, so V_TH is a difference: V_a − V_b.', { on: ['s2', 's1', 'g'] }],
      ['V_OC', 'Open: the two halves are separate. On the left, a divider.', { on: ['a', 'x'], tag: { n1: V(vx) }, work: `Vₓ = ${q(2 * S)} × ${q(r)}/${q(3 * r)} = ${V(vx)}` }],
      ['V_OC', `On the right, all the diamond current goes through the ${K(2 * r)} to the source.`, { on: ['g', 'b'], tag: { n2: V(vb) }, flow: { b: f(g * vx) }, work: [`V_b = ${q(S)} + ${q(2 * r)} × ${q(g * vx)} = ${V(vb)}`, `V_OC = ${q(vx)} − ${q(vb)} = ${V(v)}`] }],
      ['I_SC', 'Short: a and b become <b>one node</b>, at Vₓ. One KCL for all of it.', { sc: lad(it(short('ab', 'short'))), on: ['ab', 'a', 'x', 'g', 'b'], tag: { n1: 'Vₓ' }, work: [`(Vₓ − ${q(2 * S)})/${q(2 * r)} + Vₓ/${q(r)} − ${co(g)}Vₓ + (Vₓ − ${q(S)})/${q(2 * r)} = 0`, `Vₓ = ${V(wx)}`] }],
      ['I_SC', 'Then KCL at the b end only gives the current in the short, from a to b.', { on: ['ab', 'g', 'b'], tag: { n1: V(wx) }, flow: { ab: f(i) }, work: `I_SC = −${co(g)}Vₓ + (Vₓ − ${q(S)})/${q(2 * r)} = ${mA(i)}` }],
      ['R_TH', `<b>R_TH = ${K(rt)}</b>, with V_TH = ${V(v)}.`, { sc: lad([sh(Vs('vt', v)), se(R('rt', rt)), out('', 1)]), ok: ['vt', 'rt'], work: `R_TH = ${p(v)}/${p(i)} = ${K(rt)}` }],
      ['PATTERN', `<b>Slide 55 has a slip here.</b> It prints R_TH = 4R(1 − 2aR)/3, but its own equations give 4R(2 − aR)/3. Test it with a = 0: R∥2R + 2R = 8R/3, which only the second one matches.`, { sc: lad(O), on: ['ab'], work: ['V_TH = −(1 + 4aR)Vₛ/3', 'R_TH = 4R(2 − aR)/3'] }]
    ]) };
  } });

  /* ───── maximum power, measuring ───── */
  const power = (v, r) => { const pts = []; for (let k = 0; k <= 40; k++) { const x = (k * r) / 8; pts.push([x, (x * v * v) / ((r + x) * (r + x))]); } return C.waveSvg(pts, { xl: 'R_L (kΩ)', yl: 'P (mW)', xt: [r, 2 * r, 3 * r, 4 * r, 5 * r], yt: [(v * v) / (4 * r)], mark: [[r, (v * v) / (4 * r), 'maximum']], h: 200 }); };
  add('max', { id: 'max59', name: 'Load over the top', src: 'SLIDE 59', pat: PAT.ind, sets: [{ I: 2, a: 4, b: 3, c: 6, S: 3 }, { I: 2, a: 2, b: 6, c: 3, S: 6 }], make: ({ I, a, b, c, S }) => {
    const r = a + par(b, c), i2 = (b * I - S) / (b + c), v = a * I + c * i2, P = (v * v) / (4 * r), it = (m) => [sh(Is('i', I, 'up')), se(R('a', a)), sh(R('b', b)), se(R('c', c)), sh(Vs('s', S)), br(0, 2, m)], O = it(open('L', 'V_OC', 1));
    return { ask: 'Find R_L for maximum power, and that power.', chk: [...chkTh(O, 'L', v, null, r), ['P', P, (() => { const x = solve(it(R('L', r))); return x.v('L') * x.i('L'); })()]], frames: build(lad(it({ k: 'R', id: 'L', v: r, label: 'R_L' })), [
      ['LOOK', `Find R_L for maximum power transfer, and that power. ${KIND}`],
      ['SPOT', '"Maximum power" always means <b>R_L = R_TH</b>. So this is a Thevenin problem at the terminals of R_L. The sources are circles only.', { on: ['L', 'i', 's'], work: 'R_L = R_TH' }],
      ['R_TH', `Take R_L away and turn the sources off. From a: ${K(a)}, then two ways to reach b, because the wire on the right joins b to ground.`, { sc: lad(off(it(open('L', 'R_TH', 1)), 'i', 's')), on: ['a', 'b', 'c', 's'], work: `R_TH = ${q(a)} + ${q(b)}∥${q(c)} = ${K(r)}` }],
      ['V_TH', 'The value of the power also needs V_TH. Two loops, and the first is given by the current source.', { sc: lad(O), on: ['i', 's'], flow: { a: f(I), c: f(i2) }, work: [`I₁ = ${mA(I)}`, `${q(b)}(I₂ − ${q(I)}) + ${q(c)}I₂ + ${q(S)} = 0 → I₂ = ${mA(i2)}`] }],
      ['V_TH', 'V_OC is the drop from a to b along the two resistors.', { on: ['a', 'c', 'L'], work: `V_TH = ${q(a)} × ${q(I)} + ${q(c)} × ${q(i2)} = ${V(v)}` }],
      ['POWER', `With R_L = R_TH the load gets half of V_TH: <b>P = ${q(P)} mW</b>${about(P)}.`, { sc: eqv(v, r, sh(R('L', r, { label: `R_L = ${K(r)}` }))), ok: ['L'], work: `P = ${q(v)}²/(4 × ${q(r)}) = ${q(P)} mW` }],
      ['PATTERN', 'A smaller load gets too little voltage, a larger one too little current. If the question asks only for R_L, stop after R_TH.', { on: ['L'], fig: power(v, r), work: 'P_max = V_TH²/(4R_TH)' }]
    ]) };
  } });
  add('max', { id: 'max60', name: 'Maximum power, mixed sources', src: 'SLIDE 60', pat: PAT.mix, phases: ['LOOK', 'SPOT', 'V_OC', 'I_SC', 'R_TH', 'POWER', 'PATTERN'], sets: [{ I: 4, a: 3, b: 1, g: 2, c: 2, d: 4 }, { I: 3, a: 2, b: 1, g: 1, c: 4, d: 1 }], make: ({ I, a, b, g, c, d }) => {
    const s = a + b, i2 = (s * I) / (s + c - g), v = c * i2, r = v / I, L = r + d, P = (v * v) / (4 * L), A = [sh(R('a', a)), se(R('b', b)), sh(Is('i', I, 'up')), se(E('e', g, { i: 'c' }, `${q(g * 1000)} Iₓ`, { pol: -1 })), sh(R('c', c))], O = [...A, out('V_OC', 1)], full = [...A, se(R('d', d)), sh({ k: 'R', id: 'L', v: L, label: 'R_L' })];
    return { ask: `Find R_L for maximum power, and that power. Iₓ goes down the ${K(c)} right of the diamond.`, chk: [...chkTh(O, null, v, I, r), ['R at R_L', L, th([...A, se(R('d', d)), out('')]).rth], ['P', P, solve(full).v('L') * solve(full).i('L')]], frames: build(lad(full), [
      ['LOOK', `Find R_L for maximum power, and that power. Iₓ goes down the ${K(c)} right of the diamond. ${KIND}`],
      ['SPOT', `Maximum power → Thevenin. A <b>circle and a diamond</b> → V_OC and I_SC. Trick: cut <b>before</b> the ${K(d)}, and add it at the end.`, { sc: lad(full, 5), on: ['i', 'e', 'B'], work: `leave the ${q(d)}k for the end` }],
      ['V_OC', 'Loops: the first loop current is the source. KVL for the second, which carries Iₓ itself.', { sc: lad(O), on: ['e', 'c', 'b', 'a'], work: [`I₁ = ${mA(I)}, Iₓ = I₂`, `−${co(g)}I₂ + ${q(c)}I₂ + ${q(s)}(I₂ − ${q(I)}) = 0`, `I₂ = ${mA(i2)}`] }],
      ['V_OC', `That current through the ${K(c)}.`, { on: ['c'], flow: { c: f(i2) }, tag: { o: V(v) }, work: `V_OC = ${q(c)} × ${q(i2)} = ${V(v)}` }],
      ['I_SC', `Short it. The ${K(c)} is bypassed, so <b>Iₓ = 0</b> and the diamond is a wire. Then the resistors on the left are shorted too, and all ${mA(I)} takes the short.`, { sc: lad([...A, sh(short('sc', 'short'))]), on: ['sc', 'e', 'c'], flow: { sc: f(I) }, work: `Iₓ = 0 → I_SC = ${mA(I)}` }],
      ['R_TH', `Divide, then add the ${K(d)} that was left out.`, { sc: lad([sh(Vs('vt', v)), se(R('rt', r)), se(R('d', d)), out('', 1)]), ok: ['rt', 'd'], work: [`R_TH = ${q(v)}/${q(I)} = ${K(r)}`, `R_L = ${q(r)} + ${q(d)} = ${K(L)}`] }],
      ['POWER', `<b>R_L = ${K(L)}, P = ${q(P)} mW</b>${about(P)}.`, { sc: eqv(v, r, se(R('d', d)), sh(R('L', L))), ok: ['L'], work: `P = ${q(v)}²/(4 × ${q(L)}) = ${q(P)} mW` }],
      ['PATTERN', 'A resistor in series with the terminals can wait. Do Thevenin without it, then add it to R_TH; V_TH does not change.', { on: ['d', 'L'], fig: power(v, L), work: 'R_L = R_TH + series R' }]
    ]) };
  } });
  add('max', { id: 'meas', name: 'Unknown box, measured', src: 'SLIDE 61', pat: PAT.mea, phases: ['LOOK', 'SPOT', 'V_OC', 'TEST', 'R_TH', 'PATTERN'], sets: [{ S: 5, v: 2.4, t: 1, u: 0.8 }, { S: 12, v: 9, t: 2, u: 6 }], make: ({ S, v, t, u }) => {
    const i = u / t, r = (v - u) / i, A = [sh(Vs('s', S)), se({ k: 'box', id: 'box', label: 'unknown' })];
    return { ask: `Find the Thevenin equivalent of the source and the unknown element, with a voltmeter and a ${K(t)} resistor.`, chk: [['test voltage', u, vo([sh(Vs('a', v)), se(R('b', r)), sh(R('c', t))])]], frames: build(lad([...A, out('', 1)]), [
      ['LOOK', `A ${V(S)} source feeds an unknown element. You have a voltmeter and one ${K(t)} resistor. Find the Thevenin equivalent at a–b.`],
      ['SPOT', 'You cannot calculate, because you do not know what is inside. But any linear box looks like V_TH and R_TH from outside, so <b>two measurements</b> are enough.', { on: ['box'], work: '2 unknowns → 2 measurements' }],
      ['V_OC', `First with nothing connected. No current, no drop on R_TH: the meter reads V_TH. It shows ${V(v)}.`, { on: ['o'], tag: { o: V(v) }, work: `V_TH = ${V(v)}` }],
      ['TEST', `Then connect the ${K(t)} and read again: ${V(u)}. The voltage falls because current now flows.`, { sc: lad([...A, sh(R('t', t)), out('', 1)]), on: ['t'], flow: { t: f(i) }, tag: { o: V(u) }, work: `I = ${q(u)}/${q(t)}k = ${mA(i)}` }],
      ['R_TH', `The missing ${V(v - u)} is lost on R_TH, with the same current. <b>R_TH = ${K(r)}</b>.`, { sc: eqv(v, r, sh(R('t', t)), out('', 1)), ok: ['rt'], flow: { rt: f(i) }, tag: { o: V(u) }, work: `R_TH = (${q(v)} − ${q(u)})/${q(i)} = ${K(r)}` }],
      ['PATTERN', 'Shorting the terminals to measure I_SC would also work on paper, but it can burn a real circuit. A test resistor is safe.', { on: ['vt', 'rt'], work: 'R_TH = (V_OC − V_test)/I_test' }]
    ]) };
  } });

  pack.demos.push(...D);
  pack.demoGroups.push(...G.map(([id, unit, name, tell]) => ({ id, unit, name, tell, phases: PH[id] })));
  window.EEC_DEMO5 = { q, V, mA, K, p, f, par, R, Vs, Is, short, open, sh, se, out, swap, solve, lad }; // shared with packs/eec-demo6.js
  pack.demoQuiz = { c5a: 'Which tool fits best?', c5b: 'How do you get R_TH here?' };
})();
