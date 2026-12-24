/* EXAMLAB // ELECTRIC CIRCUITS · CH6 PATTERN DEMOS: capacitors, inductors, their combinations, RC op-amps.
 * Same player and format as packs/eec-demo.js and eec-demo5.js (load both first). The new drawing here is a pair of
 * plots on one time axis (pair): the given waveform on top, the answer below it, filled in piece by piece.
 * run.chk pairs every worked number with an independent one (numeric slope or area, a circuit solver, or a time-stepped
 * simulation) for tools/check-eec.mjs. Units: kΩ, V, mA, ms, µF, mH unless a set says otherwise. */
(function () {
  'use strict';
  const C = window.EEC, X = window.EEC_DEMO, X5 = window.EEC_DEMO5;
  const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'eec');
  if (!pack || !X || !X5) return;
  const { el, wire, gnd, dot, term, lab, txt, build } = X, { q, V, mA, K, p, f, par, R, Vs, Is, short, open, sh, se, swap, solve, lad } = X5;
  const { num } = C, ser = (a, b) => (a * b) / (a + b), sum = (a) => a.reduce((s, x) => s + x, 0);

  /* ── two plots on one time axis ──
   plot: { yl, given, segs: [{ a, b, f, c }], show: pieces drawn, band: [t0, t1], area: piece index, mark: [[t, y, label]] }; c = curved */
  const L0 = 62, R0 = 430, PH0 = 112;
  const plot = (o, y) => ({ d: () => {
    const S = o.segs, t0 = S[0].a, t1 = S[S.length - 1].b, ys = S.flatMap((s) => Array.from({ length: 41 }, (_, k) => s.f(s.a + ((s.b - s.a) * k) / 40)));
    let lo = Math.min(0, ...ys), hi = Math.max(0, ...ys); if (hi === lo) hi = lo + 1; const sp = hi - lo; hi += sp * 0.1; if (lo < 0) lo -= sp * 0.1;
    const X = (t) => L0 + ((t - t0) / (t1 - t0)) * (R0 - L0), Y = (v) => y + ((hi - v) / (hi - lo)) * PH0, n = o.show == null ? S.length : o.show;
    const ln = (a, b, c, d, k) => `<line class="${k}" x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}"/>`;
    const pts = (s) => Array.from({ length: s.c ? 41 : 2 }, (_, k) => { const t = s.a + ((s.b - s.a) * k) / (s.c ? 40 : 1); return `${X(t).toFixed(1)},${Y(s.f(t)).toFixed(1)}`; });
    let g = o.band ? `<rect class="ek-wband" x="${X(o.band[0]).toFixed(1)}" y="${y}" width="${(X(o.band[1]) - X(o.band[0])).toFixed(1)}" height="${PH0}"/>` : '';
    if (o.area != null) { const s = S[o.area]; g += `<polygon class="ek-wband" points="${X(s.a).toFixed(1)},${Y(0).toFixed(1)} ${pts(s).join(' ')} ${X(s.b).toFixed(1)},${Y(0).toFixed(1)}"/>`; }
    [...new Set(o.xt || S.flatMap((s) => [s.a, s.b]))].forEach((t) => { g += ln(X(t), y, X(t), y + PH0, 'ek-gridl') + txt(X(t), y + PH0 + 14, num(t), 'ek-tick'); });
    const kept = [Y(0)]; g += txt(L0 - 8, Y(0) + 4, '0', 'ek-tick', 'end');
    (o.yt || S.slice(0, n).flatMap((s) => [s.f(s.a), s.f(s.b)])).forEach((v) => { if (kept.some((k) => Math.abs(k - Y(v)) < 11)) return; kept.push(Y(v)); g += ln(L0, Y(v), R0, Y(v), 'ek-gridl') + txt(L0 - 8, Y(v) + 4, num(v), 'ek-tick', 'end'); });
    g += ln(L0, y - 4, L0, y + PH0, 'ek-axis') + ln(L0, Y(0), R0 + 6, Y(0), 'ek-axis') + txt(R0 + 22, y + PH0 + 14, o.tl, 'ek-tick', 'start');
    g += txt(L0 - 20, y - 12, `${o.yl} · ${o.given ? 'GIVEN' : 'WANTED'}`, o.given ? 'ek-clab' : 'ek-cnote', 'start');
    if (n) g += `<polyline class="ek-wave" points="${S.slice(0, n).flatMap(pts).join(' ')}"/>`; else g += `<g class="ek-tagb"><rect x="${(L0 + R0) / 2 - 11}" y="${y + PH0 / 2 - 21}" width="22" height="20"/>${txt((L0 + R0) / 2, y + PH0 / 2 - 7, '?', '')}</g>`;
    (o.mark || []).forEach(([t, v, s]) => { const g0 = S.find((z) => t > z.a && t <= z.b), end = X(t) > R0 - 60 || (!!g0 && g0.f(t) > g0.f(t - (g0.b - g0.a) * 0.01) && X(t) > L0 + 70); g += `<circle class="ek-wmark" cx="${X(t).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5"/>${s ? txt(X(t) + (end ? -9 : 9), Y(v) + (v < 0 ? 14 : -7), s, 'ek-clab', end ? 'end' : 'start') : ''}`; });
    return g;
  } });
  /* the element beside the plots, with its passive-sign arrows */
  const side = (k, label) => [el('x', { k, label }, 528, 66, 528, 166), lab(502, 84, '+'), lab(502, 120, 'v'), lab(502, 156, '−'), { d: () => `<polygon class="ek-cdot" points="528,84 523,74 533,74"/>` }, lab(542, 82, 'i', 'start')];
  const pair = (a, b, parts) => ({ w: 616, h: b ? 326 : 174, items: [plot(a, 34), ...(b ? [plot(b, 190)] : []), ...(parts || [])], tag: {}, flow: {} });
  const line = (a, b, ya, yb) => ({ a, b, f: (t) => ya + ((yb - ya) * (t - a)) / (b - a) });
  const pwl = (pts) => pts.slice(1).map((x, i) => line(pts[i][0], x[0], pts[i][1], x[1]));

  /* ── independent numbers for the checker ── */
  const area = (fn, a, b) => { const n = 2000, h = (b - a) / n; let s = fn(a) + fn(b); for (let i = 1; i < n; i++) s += fn(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
  /* the same over a graph with corners: each straight piece by itself, never sampling on a corner */
  const areaPw = (fn, pts, a, b) => sum(pts.slice(1).map((x, i) => { const u = Math.max(a, pts[i][0]), w = Math.min(b, x[0]); return w > u ? area((t) => fn(Math.min(w - 1e-7, Math.max(u + 1e-7, t))), u, w) : 0; }));
  const slopeAt = (fn, t) => (fn(t + 1e-5) - fn(t - 1e-5)) / 2e-5;
  /* time-stepped circuit: a capacitor is dt/C in parallel with a source that remembers its voltage. Source values may be functions of t. */
  const sim = (n, els, dt, steps) => {
    let v = null; const mem = els.map((e) => e.v0 || 0);
    for (let s = 1; s <= steps; s++) {
      const t = s * dt, net = [];
      els.forEach((e, i) => { if (e.k === 'C') net.push({ k: 'R', a: e.a, b: e.b, v: dt / e.v }, { k: 'I', a: e.b, b: e.a, v: (e.v / dt) * mem[i] }); else net.push(Object.assign({}, e, { v: typeof e.v === 'function' ? e.v(t - dt / 2) : e.v })); });
      v = C.solve({ n, els: net }).v; els.forEach((e, i) => { if (e.k === 'C') mem[i] = v[e.a] - v[e.b]; });
    }
    return v;
  };
  /* C between two nodes: a capacitor conducts like C, an inductor resists like L. es: [a, b, value]; terminals are 1 and 0 */
  const eqv = (kind, n, es) => { const z = C.solve({ n, els: [{ k: 'I', a: 0, b: 1, v: 1 }, ...es.map(([a, b, v]) => ({ k: 'R', a, b, v: kind === 'C' ? 1 / v : v }))] }).v[1]; return kind === 'C' ? 1 / z : z; };

  /* ── combinations, terminals on the left ──
   items: { se, bot } parts on the top / bottom wire; { sh: [part or [part, part] side by side, …] } a branch across */
  const lin = (items, name) => {
    const top = 64, bot = 224, sc = { items: [], tag: {}, flow: {}, h: 262 }; let x = 60, prev = false;
    const pol = (y, x1, y1, x2, y2, back) => { // initial voltage: y.s = sign met first when walking round from the + terminal
      if (y.v0 == null) return; const s = y.s * (back ? -1 : 1), a = s > 0 ? '+' : '−', b = s > 0 ? '−' : '+', T = (u, w, t, an) => sc.items.push({ d: () => txt(u, w, t, 'ek-cnote', an) });
      if (y1 === y2) T((x1 + x2) / 2, y1 + 30, `${a} ${V(y.v0)} ${b}`); else { const m = (y1 + y2) / 2; T(x1 - 20, m - 16, a, 'end'); T(x1 - 20, m + 4, V(y.v0), 'end'); T(x1 - 20, m + 24, b, 'end'); }
    };
    const put = (y, x1, y1, x2, y2, back) => { sc.items.push(el(y.id, y, x1, y1, x2, y2)); pol(y, x1, y1, x2, y2, back); };
    const rail = (a, b) => sc.items.push(wire('RT', [a, top], [b, top]), wire('RB', [a, bot], [b, bot]));
    sc.items.push(term(x, top), term(x, bot), lab(x - 6, 148, name || 'C_eq', 'middle')); x += 4;
    items.forEach((it, n) => {
      if (!it.sh) { const x2 = x + 116; [[it.se, top], [it.bot, bot]].forEach(([y, h]) => { if (y) put(y, x, h, x2, h, h === bot); else sc.items.push(wire(h === top ? 'RT' : 'RB', [x, h], [x2, h])); }); x = x2; prev = false; return; }
      const wide = it.sh.some(Array.isArray), x1 = x + (prev ? 118 : x === 64 ? 60 : 0) + (wide ? 40 : 0); if (x1 > x) rail(x, x1); x = x1;
      const seg = (bot - top) / it.sh.length;
      it.sh.forEach((y, k) => {
        const a = top + k * seg, b = a + seg;
        if (!Array.isArray(y)) { put(y, x, a, x, b); sc.flow[y.id] = { p: [x - 20, a + seg / 2 - 18, x - 20, a + seg / 2 + 18], t: [x - 27, a + seg / 2 + 4, 'end'] }; return; }
        const pad = it.sh.length > 1 ? 10 : 0; y.forEach((z, j) => { const u = x + (j ? 40 : -40); put(z, u, a + pad, u, b - pad); });
        if (pad) sc.items.push(wire('w', [x - 40, a + pad], [x + 40, a + pad]), wire('w', [x - 40, b - pad], [x + 40, b - pad]), wire('w', [x, a], [x, a + pad]), wire('w', [x, b - pad], [x, b])); else { sc.items.push(wire('RT', [x - 40, top], [x + 40, top]), wire('RB', [x - 40, bot], [x + 40, bot])); }
      });
      const more = n < items.length - 1;
      if (prev || wide || more) sc.items.push(dot(x, top), dot(x, bot));
      if (wide) { if (more && it.sh.length > 1) rail(x, x + 40); x += 40; } prev = true;
    });
    if (items.every((it) => !it.sh)) sc.items.push(wire('RT', [x, top], [x, bot]));
    sc.w = x + 86; return sc;
  };
  const Cp = (id, v, x) => Object.assign({ k: 'C', id, v, label: `${q(v)} µF` }, x), Lp = (id, v, x) => Object.assign({ k: 'L', id, v, label: `${q(v)} mH` }, x);
  /* a capacitor on a slanted wire (slide 40) */
  const diag = (id, x1, y1, x2, y2, label, lx, ly, an) => ({ id, d: (c) => `<g transform="translate(${x1} ${y1}) rotate(${((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI).toFixed(2)})">${C.elem({ k: 'C' }, 0, 0, Math.hypot(x2 - x1, y2 - y1), 0, c)}</g><g class="ek-ce ${c}">${txt(lx, ly, label, 'ek-clab', an)}</g>` });

  /* ═════ FAMILIES ═════ */
  const PH = {
    slope: ['LOOK', 'SPOT', 'FIRST PIECE', 'OTHER PIECES', 'CHECK', 'PATTERN'],
    area: ['LOOK', 'SPOT', 'START', 'FIRST PIECE', 'OTHER PIECES', 'PATTERN'],
    energy: ['LOOK', 'SPOT', 'VALUES', 'PLUG IN', 'CHECK', 'PATTERN'],
    dc: ['LOOK', 'SPOT', 'REDRAW', 'SOLVE', 'ENERGY', 'PATTERN'],
    comb: ['LOOK', 'SPOT', 'COMBINE', 'CHECK', 'PATTERN'],
    twist: ['LOOK', 'SPOT', 'NAME NODES', 'REDRAW', 'COMBINE', 'PATTERN'],
    charge: ['LOOK', 'SPOT', 'CHARGE', 'SOLVE', 'CHECK', 'PATTERN'],
    hold: ['LOOK', 'SPOT', 'DRAIN', 'SOLVE', 'CHECK', 'PATTERN'],
    rcop: ['LOOK', 'SPOT', 'v₋', 'KCL', 'R × C', 'PLOT', 'PATTERN']
  };
  const G = [
    ['slope', 'c6a', 'v ON A C, OR i ON AN L', 'You are given the smooth one, the one that cannot jump. Take its slope and multiply by C or L.'],
    ['area', 'c6a', 'i ON A C, OR v ON AN L', 'You are given the one that can jump. Start value, plus area divided by C or L.'],
    ['energy', 'c6a', 'CHARGE, POWER, ENERGY', 'Only the values at the asked times matter: ½Cv² or ½Li².'],
    ['dc', 'c6a', 'STEADY STATE', 'Constant sources, connected for a long time. Open every C, short every L.'],
    ['comb', 'c6b', 'SERIES AND PARALLEL', 'L combines like R. C does the opposite: parallel adds, series is product over sum.'],
    ['twist', 'c6b', 'STRANGE SHAPES', 'You cannot see series or parallel at once. Name the nodes, then redraw.'],
    ['charge', 'c6b', 'CAPACITORS SHARING CHARGE', 'Capacitors and voltages, but no time in the question. Work with Q = CV.'],
    ['hold', 'c6b', 'CAPACITOR FEEDING A LOAD', 'A constant current empties a capacitor: ΔV = I·Δt/C.'],
    ['rcop', 'c6b', 'OP-AMP WITH A CAPACITOR', 'C in the feedback integrates. C at the input differentiates. Both change the sign.']
  ];
  const PAT = {
    slope: 'Take the slope, multiply by C or L', area: 'Start value + area ÷ C or L', energy: 'Values at the end points in ½Cv² or ½Li²', dc: 'Open every C, short every L, solve with resistors',
    twist: 'Name the nodes and redraw', charge: 'Charge: Q = CV before and after', hold: 'Constant current drains C: ΔV = I·Δt/C'
  };
  const PC = 'Capacitors: parallel adds, series is product over sum', PL = 'Inductors: combine them like resistors';
  const D = [], add = (group, d) => D.push(Object.assign({ group, unit: G.find((g) => g[0] === group)[1], pat: PAT[group] }, d));
  const TOOL = 'Before you go on: what is given, and can that quantity jump?';
  const span = (a, b, u) => `${q(a)} to ${q(b)} ${u}`, sg = (x) => (x < 0 ? ' − ' : ' + ');
  const tail = (xs) => xs.map((x, i) => (i ? sg(x) : x < 0 ? '−' : '') + q(Math.abs(x))).join('');

  /* ═════ SLOPE ═════ */
  const Uc = { k: 'C', ku: 'µF', g: 'v', gu: 'V', w: 'i', wu: 'mA', tu: 'ms', nm: 'capacitor' }, Ul = { k: 'L', ku: 'mH', g: 'i', gu: 'mA', w: 'v', wu: 'mV', tu: 'ms', nm: 'inductor' };
  const slope = (d) => add('slope', Object.assign({}, d, { make: (s) => {
    const u = Object.assign({}, d.u, s.u), S = pwl(s.pts), m = S.map((g) => (g.f(g.b) - g.f(g.a)) / (g.b - g.a)), y = m.map((x) => x * s.K), W = S.map((g, i) => line(g.a, g.b, y[i], y[i])), T = `t (${u.tu})`;
    const sc = (n, o) => pair(Object.assign({ yl: `${u.g} (${u.gu})`, tl: T, given: 1, segs: S }, (o || {}).a), Object.assign({ yl: `${u.w} (${u.wu})`, tl: T, segs: W, show: n }, (o || {}).b), side(u.k, `${q(s.K)} ${u.ku}`));
    const val = (i) => `${q(y[i])} ${u.wu}`, dy = (i) => S[i].f(S[i].b) - S[i].f(S[i].a);
    const slopeW = (i) => `slope = (${q(S[i].f(S[i].b))} − ${p(S[i].f(S[i].a))})/(${q(S[i].b)} − ${q(S[i].a)}) = ${q(m[i])} ${u.gu}/${u.tu}`;
    const first = m.findIndex((x) => x !== 0), rest = S.map((g, i) => i).filter((i) => i > first), end = S[S.length - 1], tol = s.tol, big = y.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a));
    const change = s.K * (end.f(end.b) - S[0].f(S[0].a));
    return { ask: `${d.ask || `The ${u.g === 'v' ? 'voltage' : 'current'} of a ${q(s.K)} ${u.ku}${tol ? ` ± ${tol}%` : ''} ${u.nm} is drawn. Find its ${u.w === 'i' ? 'current' : 'voltage'}.`}`, chk: S.map((g, i) => [`piece ${i + 1}`, y[i], s.K * C.pwl(s.pts).slope((g.a + g.b) / 2)]).concat(tol ? [['max', big * (1 + tol / 100), (() => { const Km = s.K * (1 + tol / 100), all = S.map((g) => Km * C.pwl(s.pts).slope((g.a + g.b) / 2)); return all.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a)); })()]] : []), frames: build(sc(0), [
      ['LOOK', TOOL],
      ['SPOT', `Given: ${u.g} on ${u.k === 'C' ? 'a capacitor' : 'an inductor'}. That is the quantity that <b>cannot jump</b>, and the graph has no jumps. So the answer is ${u.k} times its <b>slope</b>. You do not need a start value.`, { work: `${u.w} = ${u.k} · d${u.g}/dt = ${u.k} × slope` }],
      ['FIRST PIECE', `${first ? 'The graph starts flat, so the answer starts at 0. ' : ''}Take one straight piece: ${span(S[first].a, S[first].b, u.tu)}. Read its slope from the two corners.`, { sc: sc(first, { a: { band: [S[first].a, S[first].b], mark: [[S[first].a, S[first].f(S[first].a), ''], [S[first].b, S[first].f(S[first].b), '']] } }), work: slopeW(first) }],
      ['FIRST PIECE', `Multiply by ${u.k}. One slope for the whole piece, so the answer is <b>flat</b>: ${val(first)}. The units work by themselves: ${u.ku} × ${u.gu}/${u.tu} = ${u.wu}.`, { sc: sc(first + 1, { a: { band: [S[first].a, S[first].b] }, b: { band: [S[first].a, S[first].b] } }), work: `${u.w} = ${q(s.K)} × ${p(m[first])} = ${val(first)}` }],
      ...rest.map((i) => ['OTHER PIECES', m[i] === 0 ? `From ${span(S[i].a, S[i].b, u.tu)} the graph is flat. Slope 0, so ${u.w} = 0${S[i].f(S[i].a) ? `, even though ${u.g} itself is not zero here` : ''}.` : `From ${span(S[i].a, S[i].b, u.tu)} it ${m[i] < 0 ? 'falls, so the answer is <b>negative</b>' : 'rises, so the answer is <b>positive</b>'}: ${val(i)}. The answer jumps at the corner; that is allowed.`,
        { sc: sc(i + 1, { a: { band: [S[i].a, S[i].b] }, b: { band: [S[i].a, S[i].b] } }), work: m[i] === 0 ? `flat: ${u.w} = 0` : [slopeW(i), `${u.w} = ${q(s.K)} × ${p(m[i])} = ${val(i)}`] }]),
      tol ? ['TOLERANCE', `${u.k} can be ${tol}% off either way, and the answer is ${u.k} × slope. So <b>every level</b> moves by the same ${tol}%. The shape and the times stay.`, { sc: sc(S.length), work: `largest level: ${q(big)} ± ${tol}% → ${q(big * (1 - tol / 100))} to ${q(big * (1 + tol / 100))} ${u.wu}` }]
        : ['CHECK', `The areas under the answer must add up to ${u.k} × (total change of ${u.g}).${Math.abs(change) < 1e-9 ? ` Here ${u.g} comes back to where it started, so the areas cancel.` : ''}`, { sc: sc(S.length), work: `${tail(S.map((g, i) => y[i] * (g.b - g.a)).filter((x) => x))} = ${q(change)} ✓` }],
      ['PATTERN', 'Ramp up → positive step. Flat → zero. Ramp down → negative step. Steeper ramp → taller step.', { sc: sc(S.length), work: 'ramps in, steps out' }]
    ]) };
  } }));
  slope({ id: 'slopec', name: 'Capacitor: voltage given, find the current', src: 'SLIDES 6, 13', u: Uc, sets: [{ K: 5, pts: [[0, 0], [6, 24], [8, 0], [10, 0]] }, { K: 2, pts: [[0, 0], [2, 12], [6, 0], [7, 0]] }, { K: 4, pts: [[0, 0], [2, 10], [5, 10], [7, -10], [8, 0]] }] });
  slope({ id: 'slopel', name: 'Inductor: current given, find the voltage', src: 'SLIDES 22, 25', u: Ul, sets: [{ K: 10, pts: [[0, 0], [2, 20], [4, 0], [5, 0]] }, { K: 4, pts: [[0, 0], [5, 30], [8, 0], [9, 0]] }, { K: 20, pts: [[0, 5], [2, 15], [4, 15], [5, 5]] }] });
  slope({ id: 'slopeflat', name: 'Inductor current with a flat piece', src: 'SLIDE 28', u: Ul, sets: [{ K: 5, pts: [[0, 0], [1, 20], [2, 10], [3, 10], [4, 0]] }, { K: 2, pts: [[0, 0], [2, 30], [4, 30], [5, -10], [7, 0]] }] });
  const TOLP = ['LOOK', 'SPOT', 'FIRST PIECE', 'OTHER PIECES', 'TOLERANCE', 'PATTERN'];
  slope({ id: 'tolc', name: 'Capacitor with a tolerance', src: 'SLIDE 29', phases: TOLP, u: Object.assign({}, Uc, { ku: 'nF', tu: 'µs' }), sets: [{ K: 100, tol: 20, pts: [[0, 0], [1, 3], [2, 3], [3, -3], [4, -3], [5, 0], [6, 0]] }, { K: 50, tol: 10, pts: [[0, 0], [2, 8], [4, 8], [5, 0]] }] });
  slope({ id: 'toll', name: 'Inductor with a tolerance', src: 'SLIDE 30', phases: TOLP, u: Object.assign({}, Ul, { ku: 'µH', tu: 'µs' }), sets: [{ K: 100, tol: 10, pts: [[0, 0], [10, 0], [20, 100], [30, -100], [50, 100], [55, 100]] }, { K: 200, tol: 5, pts: [[0, 0], [4, 40], [6, 40], [8, 0]] }] });
  slope({ id: 'bounce', name: 'Ground bounce on a chip', src: 'SLIDE 56', ask: 'The gate current of a chip returns to ground through a solder ball, a tiny inductor. Find the ground bounce voltage.', u: Object.assign({}, Ul, { ku: 'nH', tu: 'ns' }), sets: [{ K: 0.1, pts: [[0, 0], [20, 0], [60, 40], [80, 40], [120, 0], [150, 0]] }, { K: 0.5, pts: [[0, 0], [10, 0], [20, 60], [40, 60], [60, 0]] }] });

  /* a formula instead of a graph */
  add('slope', { id: 'sine', name: 'Sine wave on a C or an L', src: 'SLIDES 14, 24', phases: ['LOOK', 'SPOT', 'DIFFERENTIATE', 'PEAK', 'CHECK', 'PATTERN'], sets: [{ k: 'C', K: 2, A: 130, w: 120 * Math.PI, wt: '120π' }, { k: 'L', K: 2, A: 2, w: 377, wt: '377' }, { k: 'C', K: 10, A: 20, w: 500, wt: '500' }], make: (s) => {
    const cap = s.k === 'C', g = cap ? 'v' : 'i', w = cap ? 'i' : 'v', gu = cap ? 'V' : 'A', wu = cap ? 'mA' : 'V', Kt = `${q(s.K)} ${cap ? 'µF' : 'mH'}`, P = (s.K * s.w * s.A) / 1000, T = (2000 * Math.PI) / s.w, E = 0.5 * s.K * s.A * s.A;
    const fin = (t) => s.A * Math.sin((s.w * t) / 1000), fo = (t) => P * Math.cos((s.w * t) / 1000), xt = [0, T / 4, T / 2, (3 * T) / 4, T];
    const sc = (n, a, b) => pair(Object.assign({ yl: `${g} (${gu})`, tl: 't (ms)', given: 1, xt, yt: [s.A, -s.A], segs: [{ a: 0, b: T, f: fin, c: 1 }] }, a), Object.assign({ yl: `${w} (${wu})`, tl: 't (ms)', xt, yt: n ? [P, -P] : [], segs: [{ a: 0, b: T, f: fo, c: 1 }], show: n }, b), side(s.k, Kt));
    return { ask: `${g}(t) = ${q(s.A)} sin(${s.wt}t) ${gu} on a ${Kt} ${cap ? 'capacitor' : 'inductor'}, t in seconds. Find ${w}(t) and the largest stored energy.`, chk: [['peak', P, s.K * slopeAt(fin, 0)], ['at T/2', -P, s.K * slopeAt(fin, T / 2)], ['energy', E / 1000, area((t) => fin(t) * fo(t), 0, T / 4) / 1000]], frames: build(sc(0), [
      ['LOOK', TOOL],
      ['SPOT', `${g} on ${cap ? 'a C' : 'an L'} is given, only as a formula instead of a graph. The rule is the same: ${s.k} times the slope, and the slope of a formula is its <b>derivative</b>.`, { work: `${w} = ${s.k} · d${g}/dt` }],
      ['DIFFERENTIATE', `sin becomes cos, and the number in front of t comes out as a factor.`, { work: `d${g}/dt = ${q(s.A)} × ${s.wt} × cos(${s.wt}t)` }],
      ['PEAK', `Collect the numbers. The peak of ${w} is ${s.k} × ω × peak of ${g} = <b>${num(P)} ${wu}</b>.`, { sc: sc(1), work: [`peak = ${Kt} × ${s.wt} × ${q(s.A)} ≈ ${num(P)} ${wu}`, `${w}(t) ≈ ${num(P)} cos(${s.wt}t) ${wu}`] }],
      ['CHECK', `Compare the curves. Where ${g} is at its top the slope is 0 and ${w} = 0. Where ${g} crosses zero it is steepest and ${w} is largest. All the energy is stored when ${g} peaks.`, { sc: sc(1, { mark: [[T / 4, s.A, '']] }, { mark: [[T / 4, 0, '']] }), work: `w_max = ½ × ${Kt} × ${q(s.A)}² = ${num(E / 1000)} mJ` }],
      ['PATTERN', `Sine in, cosine out. Peak × ω × ${s.k}. Faster signal, larger answer.`, { sc: sc(1), work: `peak out = ω${s.k} × peak in` }]
    ]) };
  } });

  /* ═════ AREA ═════ */
  const Ac = { k: 'C', ku: 'µF', g: 'i', gu: 'µA', w: 'v', wu: 'mV', tu: 'ms', au: 'nC', nm: 'capacitor' }, Al = { k: 'L', ku: 'H', g: 'v', gu: 'V', w: 'i', wu: 'A', tu: 's', au: 'V·s', nm: 'inductor' };
  const areaOf = ([a, b, ya, yb]) => ((ya + yb) / 2) * (b - a);
  const areaTxt = ([a, b, ya, yb]) => (ya === yb ? `${q(ya)} × ${q(b - a)}` : !ya || !yb ? `½ × ${q(b - a)} × ${p(ya || yb)}` : `½ × (${q(ya)}${sg(yb)}${q(Math.abs(yb))}) × ${q(b - a)}`);
  /* the running integral: x0 + k · area, as plot pieces */
  const integral = (segs, x0, k) => { let x = x0; return segs.map((s) => { const [a, b, ya, yb] = s, st = x; x += k * areaOf(s); return { a, b, c: ya !== yb, end: x, f: (t) => st + k * (ya * (t - a) + ((yb - ya) * (t - a) ** 2) / (2 * (b - a))) }; }); };
  const areaDemo = (d) => add('area', Object.assign({}, d, { make: (s) => {
    const u = Object.assign({}, d.u, s.u), S = s.segs.map(([a, b, ya, yb]) => line(a, b, ya, yb)), W = integral(s.segs, s.x0, 1 / s.K), T = `t (${u.tu})`;
    const sc = (n, o) => pair(Object.assign({ yl: `${u.g} (${u.gu})`, tl: T, given: 1, segs: S }, (o || {}).a), Object.assign({ yl: `${u.w} (${u.wu})`, tl: T, segs: W, show: n }, (o || {}).b), side(u.k, `${q(s.K)} ${u.ku}`));
    const x = (i) => (i < 0 ? s.x0 : W[i].end), step = (i) => {
      const g = s.segs[i], A = areaOf(g), at = q(g[1]);
      return A === 0 && g[2] === 0 ? { note: `Now ${u.g} = 0, so nothing is added. ${u.w} does not fall to zero: it <b>stays</b> at ${q(x(i))} ${u.wu}.`, work: `${u.w} stays ${q(x(i))} ${u.wu}` }
        : { note: `From ${span(g[0], g[1], u.tu)}: the area under ${u.g} is ${q(A)} ${u.au}. ${g[2] === g[3] ? `${u.g} is constant, so ${u.w} is a <b>straight line</b>` : `${u.g} is a ramp, so ${u.w} is a <b>parabola</b>`}. Add area ÷ ${u.k} to the value you had.`, work: [`area = ${areaTxt(g)} = ${q(A)} ${u.au}`, `${u.w}(${at}) = ${q(x(i - 1))}${sg(A)}${q(Math.abs(A))}/${q(s.K)} = ${q(x(i))} ${u.wu}`] };
    };
    return { ask: `The ${u.g === 'v' ? 'voltage' : 'current'} of a ${q(s.K)} ${u.ku} ${u.nm} is drawn, and ${u.w}(0) = ${q(s.x0)} ${u.wu}. Find ${u.w}(t).`, chk: W.map((g, i) => [`${u.w}(${q(g.b)})`, g.end, s.x0 + sum(S.slice(0, i + 1).map((z) => area(z.f, z.a, z.b))) / s.K]), frames: build(sc(0), [
      ['LOOK', TOOL],
      ['SPOT', `Given: ${u.g} on ${u.k === 'C' ? 'a capacitor' : 'an inductor'}. This one <b>can jump</b>, and here it does. So you go the other way: ${u.w} collects the <b>area</b> under ${u.g}, divided by ${u.k}.`, { work: `${u.w}(t) = ${u.w}(start) + area/${u.k}` }],
      ['START', `The area only gives the change, so first write down where ${u.w} starts: ${q(s.x0)} ${u.wu}.`, { sc: sc(0, { b: { mark: [[0, s.x0, `start ${q(s.x0)}`]] } }), work: `${u.w}(0) = ${q(s.x0)} ${u.wu}` }],
      ...s.segs.map((g, i) => { const z = step(i); return [i ? 'OTHER PIECES' : 'FIRST PIECE', (i === 1 ? 'The new start value is the end of the last piece. ' : '') + z.note, { sc: sc(i + 1, { a: { area: i }, b: { mark: [[g[1], x(i), '']] } }), work: z.work }]; }),
      ['PATTERN', `${u.w} never jumps: each piece starts exactly where the last one ended. Area above the axis lifts it, area below pulls it down.`, { sc: sc(S.length), work: 'steps in → ramps out, ramps in → parabolas out' }]
    ]) };
  } }));
  areaDemo({ id: 'areac', name: 'Capacitor: current given, find the voltage', src: 'SLIDES 10, 16', u: Ac, sets: [{ K: 4, x0: 0, segs: [[0, 2, 0, 16], [2, 4, -8, -8]] }, { K: 4, x0: 0, segs: [[0, 5, 0, 15], [5, 10, -10, -10], [10, 12, 0, 0]] }, { K: 5, x0: 6, segs: [[0, 2, 10, 10], [2, 4, 0, 0], [4, 8, -15, -15]] }] });
  areaDemo({ id: 'areal', name: 'Inductor with a start current', src: 'SLIDE 23', u: Al, sets: [{ K: 0.1, x0: 2, segs: [[0, 2, 2, 2], [2, 3, 0, 0]] }, { K: 0.5, x0: -4, segs: [[0, 3, 2, 2], [3, 5, -3, -3], [5, 6, 0, 0]] }] });

  add('area', { id: 'expc', name: 'Decaying current into a capacitor', src: 'SLIDE 15', phases: ['LOOK', 'SPOT', 'START', 'INTEGRATE', 'LIMITS', 'PATTERN'], sets: [{ K: 2, I: 1, a: 0.5, t: 2 }, { K: 5, I: 2, a: 2, t: 1 }], make: (s) => {
    const F = (s.I / (s.a * s.K)) * 1000, T = 4 / s.a, fi = (t) => s.I * Math.exp(-s.a * t), fv = (t) => F * (1 - Math.exp(-s.a * t)), xt = [0, s.t, T / 2, T], at = fv(s.t), e = q(s.a);
    const sc = (n, b) => pair({ yl: 'i (mA)', tl: 't (s)', given: 1, xt, yt: [s.I], segs: [{ a: 0, b: T, f: fi, c: 1 }], area: n ? 0 : null }, Object.assign({ yl: 'v (V)', tl: 't (s)', xt, yt: n ? [F] : [], segs: [{ a: 0, b: T, f: fv, c: 1 }], show: n }, b), side('C', `${q(s.K)} µF`));
    return { ask: `i(t) = ${s.I === 1 ? '' : q(s.I)}e^(−${e}t) mA flows into an empty ${q(s.K)} µF capacitor, t in seconds. Find v(t), v(${q(s.t)} s) and the final v.`, chk: [['v(t)', at, (area(fi, 0, s.t) / s.K) * 1000], ['final', F, (area(fi, 0, 40 / s.a) / s.K) * 1000]], frames: build(sc(0), [
      ['LOOK', TOOL],
      ['SPOT', 'i on a C is given, so v collects area. The curve is not made of straight pieces, so you need the <b>integral</b> instead of a triangle.', { work: 'v(t) = v(0) + (1/C) ∫ i dt' }],
      ['START', 'The capacitor is empty at t = 0.', { work: 'v(0) = 0' }],
      ['INTEGRATE', `Dividing by ${e} comes from the exponent. At t = 0 the bracket must be 0, which gives the form 1 − e^(−${e}t).`, { sc: sc(1), work: [`∫ i dt = ${q(s.I / s.a)} (1 − e^(−${e}t)) mC`, `v(t) = ${q(F)} (1 − e^(−${e}t)) V`] }],
      ['LIMITS', `Put in t = ${q(s.t)} s. Then let t grow: e^(…) goes to 0 and v settles at ${q(F)} V.${s.K === 2 ? ' (The slide writes mA but calculates in A, so its numbers are 1000 times larger.)' : ''}`, { sc: sc(1, { mark: [[s.t, at, `${num(at)} V`]] }), work: [`v(${q(s.t)}) = ${q(F)} × ${num(1 - Math.exp(-s.a * s.t))} ≈ ${num(at)} V`, `final v = ${q(F)} V, i = 0`] }],
      ['PATTERN', 'A decaying current fills the capacitor towards a final level. The total area under i, divided by C, is that level.', { sc: sc(1), work: 'final v = total charge/C' }]
    ]) };
  } });
  add('area', { id: 'expl', name: 'The bracket (1 − at)e^(−at)', src: 'SLIDES 26-27', phases: ['LOOK', 'SPOT', 'START', 'INTEGRATE', 'PEAK', 'PATTERN'], sets: [{ K: 200, V: 1, a: 3 }, { K: 50, V: 2, a: 5 }], make: (s) => {
    const m = (s.V / s.K) * 1000, T = 6 / s.a, tp = 1 / s.a, fv = (t) => s.V * (1 - s.a * t) * Math.exp(-s.a * t), fi = (t) => m * t * Math.exp(-s.a * t), Ip = m / (s.a * Math.E), E = 0.5 * s.K * Ip * Ip / 1000, a = q(s.a), xt = [0, tp, T / 2, T];
    const sc = (n, A, b) => pair(Object.assign({ yl: 'v (mV)', tl: 't (s)', given: 1, xt, yt: [s.V], segs: [{ a: 0, b: T, f: fv, c: 1 }] }, A), Object.assign({ yl: 'i (mA)', tl: 't (s)', xt, yt: n ? [Ip] : [], segs: [{ a: 0, b: T, f: fi, c: 1 }], show: n }, b), side('L', `${q(s.K)} mH`));
    return { ask: `v(t) = ${s.V === 1 ? '' : q(s.V)}(1 − ${a}t)e^(−${a}t) mV on a ${q(s.K)} mH inductor, i(0) = 0, t in seconds. Find i(t) and the largest stored energy.`, chk: [['i at peak', Ip, (area(fv, 0, tp) / s.K) * 1000], ['i(3/a)', fi(3 / s.a), (area(fv, 0, 3 / s.a) / s.K) * 1000], ['energy', E, area((t) => fv(t) * fi(t), 0, tp)]], frames: build(sc(0), [
      ['LOOK', TOOL],
      ['SPOT', 'v on an L is given, so i collects area. The formula looks hard, but it has a special shape worth knowing.', { work: 'i(t) = i(0) + (1/L) ∫ v dt' }],
      ['START', 'Nothing flows before t = 0, and an inductor current cannot jump.', { work: 'i(0) = 0' }],
      ['INTEGRATE', `Differentiate t·e^(−${a}t) with the product rule: you get exactly (1 − ${a}t)e^(−${a}t). So its integral is just t·e^(−${a}t). No integration by parts is needed.`, { work: `d/dt [t e^(−${a}t)] = (1 − ${a}t)e^(−${a}t)` }],
      ['INTEGRATE', `Divide by L. ${s.V === 1 ? '1' : q(s.V)} mV over ${q(s.K)} mH is ${q(m / 1000)} A/s, which is ${q(m)} mA/s.`, { sc: sc(1), work: `i(t) = ${q(m)} t e^(−${a}t) mA` }],
      ['PEAK', `i is largest where v crosses zero: t = 1/${a} s. After that v is negative, i falls and the inductor gives its energy back.`, { sc: sc(1, { mark: [[tp, 0, '']] }, { mark: [[tp, Ip, `${num(Ip)} mA`]] }), work: [`i_max = ${q(m)} × ${C.frac(tp)} × e⁻¹ ≈ ${num(Ip)} mA`, `w_max = ½ × ${q(s.K)} mH × i² ≈ ${num(E)} µJ`] }],
      ['PATTERN', 'When you see (1 − at)e^(−at), think: this is the derivative of t·e^(−at).', { sc: sc(1), work: '∫ (1 − at)e^(−at) dt = t e^(−at)' }]
    ]) };
  } });

  /* ═════ CHARGE, POWER, ENERGY ═════ */
  const WHAT = 'Before you go on: is the question about a whole curve, or only about certain moments?';
  add('energy', { id: 'enc', name: 'Charge and energy of a capacitor', src: 'SLIDE 9', sets: [{ K: 5, pts: [[0, 0], [6, 24], [8, 0], [10, 0]], tq: 3, a: 0, b: 6 }, { K: 2, pts: [[0, 0], [2, 12], [6, 0], [7, 0]], tq: 4, a: 2, b: 4 }], make: (s) => {
    const S = pwl(s.pts), at = (t) => C.pwl(s.pts).at(t), vq = at(s.tq), va = at(s.a), vb = at(s.b), Q = s.K * vq, W = (s.K / 2) * (vb * vb - va * va), w = S.map((g) => ({ a: g.a, b: g.b, c: 1, f: (t) => ((s.K / 2) * g.f(t) ** 2) / 1000 }));
    const sc = (n, a, b) => pair(Object.assign({ yl: 'v (V)', tl: 't (ms)', given: 1, segs: S }, a), Object.assign({ yl: 'stored energy (mJ)', tl: 't (ms)', segs: w, show: n }, b), side('C', `${q(s.K)} µF`)), pow = (t) => at(t) * s.K * C.pwl(s.pts).slope(t);
    return { ask: `v on a ${q(s.K)} µF capacitor is drawn. Find the charge at ${q(s.tq)} ms and the energy stored between ${q(s.a)} and ${q(s.b)} ms.`, chk: [['q', Q, areaPw((t) => s.K * C.pwl(s.pts).slope(t), s.pts, 0, s.tq)], ['w', W, areaPw(pow, s.pts, s.a, s.b)]], frames: build(sc(0), [
      ['LOOK', WHAT],
      ['SPOT', 'Charge and energy depend only on v <b>at that moment</b>. You need no current, no slope and no integral.', { work: ['q = C v', 'w = ½ C v²'] }],
      ['VALUES', `Read v at the times in the question: ${V(vq)} at ${q(s.tq)} ms, then ${V(va)} at ${q(s.a)} ms and ${V(vb)} at ${q(s.b)} ms.`, { sc: sc(0, { mark: [...new Map([[s.tq, vq], [s.a, va], [s.b, vb]].map(([t, v]) => [t, [t, v, v || t > s.pts[0][0] ? V(v) : '']])).values()] }), work: `v(${q(s.tq)}) = ${V(vq)}, v(${q(s.a)}) = ${V(va)}, v(${q(s.b)}) = ${V(vb)}` }],
      ['PLUG IN', `Charge first: µF × V gives µC.`, { work: `q(${q(s.tq)}) = ${q(s.K)} × ${q(vq)} = ${q(Q)} µC` }],
      ['PLUG IN', `Energy over an interval is end minus start. <b>Square each voltage first</b>, then subtract.`, { sc: sc(w.length, { band: [s.a, s.b] }, { band: [s.a, s.b] }), work: `w = ½ × ${q(s.K)} × (${q(vb)}² − ${q(va)}²) = ${q(W)} µJ = ${q(W / 1000)} mJ` }],
      ['CHECK', `${W > 0 ? 'Positive: the capacitor took energy in, because |v| grew.' : 'Negative: the capacitor gave energy back, because |v| became smaller.'} The stored energy itself is never below zero.`, { sc: sc(w.length), work: W > 0 ? '|v| grew → w > 0 ✓' : '|v| fell → w < 0 ✓' }],
      ['PATTERN', 'The path between two moments does not matter. Only the two end values do.', { work: 'w(a→b) = ½C(v_b² − v_a²)' }]
    ]) };
  } });
  add('energy', { id: 'enl', name: 'Energy given back by an inductor', src: 'SLIDE 22', sets: [{ K: 10, pts: [[0, 0], [2, 20], [4, 0], [5, 0]], a: 2, b: 4 }, { K: 4, pts: [[0, 0], [5, 30], [8, 0], [9, 0]], a: 0, b: 5 }], make: (s) => {
    const S = pwl(s.pts), at = (t) => C.pwl(s.pts).at(t), ia = at(s.a), ib = at(s.b), W = (s.K / 2) * (ib * ib - ia * ia), w = S.map((g) => ({ a: g.a, b: g.b, c: 1, f: (t) => ((s.K / 2) * g.f(t) ** 2) / 1000 }));
    const sc = (n, a, b) => pair(Object.assign({ yl: 'i (mA)', tl: 't (ms)', given: 1, segs: S }, a), Object.assign({ yl: 'stored energy (µJ)', tl: 't (ms)', segs: w, show: n }, b), side('L', `${q(s.K)} mH`));
    return { ask: `i in a ${q(s.K)} mH inductor is drawn. Find the energy stored between ${q(s.a)} and ${q(s.b)} ms.`, chk: [['w', W / 1000, areaPw((t) => at(t) * s.K * C.pwl(s.pts).slope(t), s.pts, s.a, s.b) / 1000]], frames: build(sc(0), [
      ['LOOK', WHAT],
      ['SPOT', 'Energy again, now in an L. It is the same rule with i in place of v and L in place of C.', { work: 'w = ½ L i²' }],
      ['VALUES', `Read i at the two times: ${mA(ia)} and ${mA(ib)}.`, { sc: sc(0, { mark: [[s.a, ia, mA(ia)], [s.b, ib, mA(ib)]] }), work: `i(${q(s.a)}) = ${mA(ia)}, i(${q(s.b)}) = ${mA(ib)}` }],
      ['PLUG IN', 'End minus start, squares first. mH × mA² gives nJ, so divide by 1000 for µJ.', { sc: sc(w.length, { band: [s.a, s.b] }, { band: [s.a, s.b] }), work: `w = ½ × ${q(s.K)} × (${q(ib)}² − ${q(ia)}²) = ${q(W)} nJ = ${q(W / 1000)} µJ` }],
      ['CHECK', W < 0 ? 'Negative: the current fell, so the inductor <b>returned</b> energy it had stored before.' : 'Positive: the current grew, so the inductor took energy in.', { sc: sc(w.length), work: W < 0 ? '|i| fell → w < 0 ✓' : '|i| grew → w > 0 ✓' }],
      ['PATTERN', 'C remembers v and L remembers i. Swap v with i and C with L, and every formula carries over.', { work: ['C: q = Cv, w = ½Cv²', 'L: λ = Li, w = ½Li²'] }]
    ]) };
  } });
  add('energy', { id: 'power', name: 'Power, when i jumps', src: 'SLIDES 11-12', sets: [{ K: 4, T: 2, I: 16, J: -8 }, { K: 5, T: 4, I: 10, J: -5 }], make: (s) => {
    const { K: k, T, I, J } = s, vT = (I * T) / 2 / k, T2 = T + (vT * k) / -J, segs = [[0, T, 0, I], [T, T2, J, J]], S = segs.map(([a, b, x, y]) => line(a, b, x, y)), W = integral(segs, 0, 1 / k), P = W.map((g, i) => ({ a: g.a, b: g.b, c: 1, f: (t) => g.f(t) * S[i].f(t) })), E = W.map((g) => ({ a: g.a, b: g.b, c: 1, f: (t) => (k / 2) * g.f(t) ** 2 })), pw = (k / 2) * vT * vT;
    const one = (n, a, b) => pair(Object.assign({ yl: 'i (µA)', tl: 't (ms)', given: 1, segs: S }, a), Object.assign({ yl: 'v (mV)', tl: 't (ms)', segs: W, show: n }, b), side('C', `${q(k)} µF`)), two = (n) => pair({ yl: 'p (nW)', tl: 't (ms)', segs: P }, { yl: 'stored energy (pJ)', tl: 't (ms)', segs: E, show: n }, side('C', `${q(k)} µF`));
    return { ask: `i of an empty ${q(k)} µF capacitor is drawn. Find the power just before and just after ${q(T)} ms, and the energy at ${q(T)} ms.`, chk: [['v', vT, area(S[0].f, 0, T) / k], ['p before', I * vT, (I * area(S[0].f, 0, T)) / k], ['p after', J * vT, (J * area(S[0].f, 0, T)) / k], ['w', pw, area(P[0].f, 0, T)], ['w back', -pw, area(P[1].f, T, T2)]], frames: build(one(0), [
      ['LOOK', WHAT],
      ['SPOT', 'Power is v times i at one moment. i is given but v is not, so v comes first, by the area rule.', { work: ['p = v × i', 'w = ½ C v²'] }],
      ['VALUES', `The triangle under i gives v(${q(T)}) = ${q(vT)} mV. The negative step then brings v back to 0.`, { sc: one(2, { area: 0 }, { mark: [[T, vT, `${q(vT)} mV`]] }), work: `v(${q(T)}) = (½ × ${q(T)} × ${q(I)})/${q(k)} = ${q(vT)} mV` }],
      ['PLUG IN', `At ${q(T)} ms i <b>jumps</b> but v cannot. So use the same v twice, with two different currents. The power jumps with i.`, { sc: two(0), work: [`before: ${q(vT)} × ${q(I)} = ${q(vT * I)} nW`, `after: ${q(vT)} × (${q(J)}) = ${q(vT * J)} nW`] }],
      ['PLUG IN', 'The energy needs only v, so it does not jump.', { sc: two(2), work: `w = ½ × ${q(k)} × ${q(vT)}² = ${q(pw)} pJ` }],
      ['CHECK', `The area under p must give the same energy. The second part is a triangle: ½ × ${q(T2 - T)} × (${q(vT * J)}) = ${q(-pw)} pJ. All the energy comes back.`, { work: `${q(pw)} − ${q(pw)} = 0 ✓` }],
      ['PATTERN', 'Positive p: the capacitor is charging. Negative p: it gives energy back. A capacitor never uses energy up.', { work: 'p > 0 stores, p < 0 returns' }]
    ]) };
  } });
  add('energy', { id: 'qcv', name: 'Charge given, find the voltage', src: 'SLIDE 4', sets: [{ K: 2, Q: 10 }, { K: 50, Q: 20 }], make: (s) => {
    const v = (s.Q / s.K) * 1000, w = (s.Q * v) / 2 / 1000, sc = { w: 340, h: 210, items: [el('c', { k: 'C', label: `${q(s.K)} µF` }, 150, 40, 150, 170), lab(128, 74, `+ ${q(s.Q)} mC`, 'end'), lab(128, 148, `− ${q(s.Q)} mC`, 'end'), term(150, 36), term(150, 174)], tag: { v: [70, 108] }, flow: {} };
    return { ask: `A ${q(s.K)} µF capacitor holds ${q(s.Q)} mC. Find its voltage and its energy.`, chk: [['v', v, (s.Q * 1e-3) / (s.K * 1e-6)], ['w', w, 0.5 * s.K * 1e-6 * v * v]], frames: build(sc, [
      ['LOOK', WHAT],
      ['SPOT', 'One capacitor, one moment, no graph. This is just Q = CV.', { on: ['c'], work: 'Q = C V' }],
      ['VALUES', 'Watch the units: the charge is in <b>milli</b>coulomb and C in <b>micro</b>farad. Make both micro.', { work: `Q = ${q(s.Q)} mC = ${q(s.Q * 1000)} µC` }],
      ['PLUG IN', `Divide: µC over µF gives volts. <b>${q(v)} V</b>.`, { tag: { v: V(v) }, on: ['c'], work: `V = ${q(s.Q * 1000)}/${q(s.K)} = ${V(v)}` }],
      ['PLUG IN', 'The energy is ½CV², or ½QV, which is quicker here.', { work: `w = ½ × ${q(s.Q)} mC × ${V(v)} = ${q(w)} J` }],
      ['CHECK', 'A small charge on a small C is already a high voltage. This is why a charged capacitor can hurt you after the power is off.', { ok: ['c'], work: `½ C V² = ½ × ${q(s.K)} µF × ${q(v)}² = ${q(w)} J ✓` }],
      ['PATTERN', 'Two of Q, C and V are given: the third follows in one line.', { work: ['V = Q/C', 'w = ½CV² = ½QV'] }]
    ]) };
  } });

  /* ═════ STEADY STATE ═════ */
  const DCQ = 'Before you go on: do the sources change with time, and how long has the circuit been connected?';
  const DCP = ['PATTERN', 'After a long time nothing changes any more. No change of v: no current in C. No change of i: no voltage on L.', { work: ['C → open: find its voltage', 'L → wire: find its current'] }];
  const c = (id, v) => ({ k: 'C', id, v, label: `${q(v)} µF` }), l = (id, v) => ({ k: 'L', id, v, label: `${q(v)} mH` });
  add('dc', { id: 'dc1', name: 'One C and one L', src: 'EXTRA PRACTICE', sets: [{ V: 12, a: 2, b: 4, C: 3, L: 10 }, { V: 20, a: 3, b: 2, C: 5, L: 4 }], make: (s) => {
    const A = [sh(Vs('vs', s.V)), se(R('a', s.a)), se(l('l', s.L)), sh(c('c', s.C)), sh(R('b', s.b))], B = swap(A, { l: short('l', '0 V'), c: open('c', 'v_C') }), i = s.V / (s.a + s.b), v = i * s.b, z = solve(B);
    return { ask: 'The circuit has been connected for a long time. Find the energy in the capacitor and in the inductor.', chk: [['i_L', i, z.i('l')], ['v_C', v, z.rail(2)]], frames: build(lad(A), [
      ['LOOK', DCQ],
      ['SPOT', 'A constant source and "a long time" mean <b>steady state</b>. Then you do not need any derivative: it is a resistor circuit.', { on: ['l', 'c'], work: ['C → open', 'L → wire'] }],
      ['REDRAW', 'Draw the inductor as a plain wire and the capacitor as a gap. Keep the names: you still want the current in the wire and the voltage across the gap.', { sc: lad(B), on: ['l', 'c'] }],
      ['SOLVE', `One loop is left: ${K(s.a)} and ${K(s.b)} in series.`, { on: ['a', 'b'], flow: { l: f(i), b: f(i) }, work: `i_L = ${q(s.V)}/(${q(s.a)} + ${q(s.b)}) = ${mA(i)}` }],
      ['SOLVE', `The gap is across the ${K(s.b)}, so it has the same voltage.`, { on: ['b', 'c'], tag: { n2: V(v) }, work: `v_C = ${q(i)} × ${q(s.b)} = ${V(v)}` }],
      ['ENERGY', 'C uses its voltage, L uses its current.', { sc: lad(A), ok: ['l', 'c'], work: [`w_C = ½ × ${q(s.C)} × ${q(v)}² = ${q((s.C * v * v) / 2)} µJ`, `w_L = ½ × ${q(s.L)} × ${q(i)}² = ${q((s.L * i * i) / 2)} nJ`] }], DCP
    ]) };
  } });
  add('dc', { id: 'dc2', name: 'Two sources, four storage elements', src: 'SLIDE 21', sets: [{ V: 9, I: 3, a: 6, b: 3, d: 6, C1: 20, C2: 50, L1: 2, L2: 4 }, { V: 12, I: 2, a: 4, b: 2, d: 6, C1: 10, C2: 20, L1: 5, L2: 10 }], make: (s) => {
    const O = (id, v) => R(id, v, { label: `${q(v)} Ω` }), A = [sh(Vs('vs', s.V)), se(O('a', s.a)), sh(c('c1', s.C1)), se(l('l1', s.L1)), sh(Is('is', s.I, 'up', { label: `${q(s.I)} A` })), se(O('b', s.b)), se(l('l2', s.L2)), sh(c('c2', s.C2)), sh(O('d', s.d))];
    const B = swap(A, { c1: open('c1', ''), c2: open('c2', ''), l1: short('l1'), l2: short('l2') }), g = (x) => [x, `${q(Math.abs(x))} A`], r = s.b + s.d, va = (s.I + s.V / s.a) / (1 / s.a + 1 / r), i2 = va / r, i1 = i2 - s.I, v2 = i2 * s.d, z = solve(B), J = (k, x) => (k * x * x) / 2, mJ = (x) => `${num(x)} mJ`;
    const W = [J(s.C1, va) / 1000, J(s.C2, v2) / 1000, J(s.L1, i1), J(s.L2, i2)];
    return { ask: 'The circuit is in steady state. Find the total energy stored in it.', chk: [['V_A', va, z.rail(1)], ['V_C2', v2, z.rail(4)], ['I_L1', i1, z.i('l1')], ['I_L2', i2, z.i('l2')]], frames: build(lad(A), [
      ['LOOK', DCQ],
      ['SPOT', 'It looks big, but "steady state" removes four parts at once. Two C become gaps, two L become wires.', { on: ['c1', 'c2', 'l1', 'l2'], work: ['C → open', 'L → wire'] }],
      ['REDRAW', `Now only three resistors and two sources are left. The ${q(s.L1)} mH is a wire now, so the ${q(s.C1)} µF and the current source share <b>one node</b>, called A.`, { sc: lad(B), on: ['l1', 'l2', 'c1', 'c2'], tag: { n1: 'A', n2: 'A' } }],
      ['SOLVE', `KCL at A. To the right, ${q(s.b)} Ω and ${q(s.d)} Ω are in series: ${q(r)} Ω.`, { on: ['is', 'a', 'b', 'd'], work: [`(V_A − ${q(s.V)})/${q(s.a)} + V_A/${q(r)} = ${q(s.I)}`, `V_A = ${V(va)}`], tag: { n1: V(va), n2: V(va) } }],
      ['SOLVE', `The right branch carries I_L2 = V_A/${q(r)}. Its last resistor gives the voltage of the ${q(s.C2)} µF.`, { on: ['l2', 'd'], flow: { l2: g(i2) }, tag: { n4: V(v2) }, work: [`I_L2 = ${q(va)}/${q(r)} = ${q(i2)} A`, `V_C2 = ${q(i2)} × ${q(s.d)} = ${V(v2)}`] }],
      ['SOLVE', `KCL again: what flows right is I_L1 plus the source. ${i1 < 0 ? `So I_L1 is negative: it really flows <b>left</b>, into the ${q(s.V)} V source.` : 'So I_L1 flows right.'}`, { on: ['l1', 'is'], flow: { l1: g(i1) }, work: `I_L1 = ${q(i2)} − ${q(s.I)} = ${q(i1)} A` }],
      ['ENERGY', 'Four times the same formula. The sign of a current disappears when you square it.', { sc: lad(A), ok: ['c1', 'c2', 'l1', 'l2'], work: [`C₁: ½ × ${q(s.C1)} µF × ${q(va)}² = ${mJ(W[0])}`, `C₂: ½ × ${q(s.C2)} µF × ${q(v2)}² = ${mJ(W[1])}`, `L₁: ½ × ${q(s.L1)} mH × ${q(i1).replace('−', '')}² = ${mJ(W[2])}`, `L₂: ½ × ${q(s.L2)} mH × ${q(i2)}² = ${mJ(W[3])}`, `total ≈ ${mJ(sum(W))}`] }], DCP
    ]) };
  } });
  add('dc', { id: 'dc3', name: 'A resistor with no current, a resistor with no voltage', src: 'EXTRA PRACTICE', sets: [{ V: 10, a: 2, x: 1, b: 3, y: 5, C: 4, L: 6 }, { V: 18, a: 4, x: 1, b: 2, y: 8, C: 2, L: 10 }], make: (s) => {
    const A = [sh(Vs('vs', s.V)), se(R('a', s.a)), sh(R('x', s.x), c('c', s.C)), se(R('b', s.b)), sh(l('l', s.L)), sh(R('y', s.y))], B = swap(A, { l: short('l'), c: open('c', 'v_C') }), i = s.V / (s.a + s.b), v = i * s.b, z = solve(swap(A, { l: short('l'), c: R('c', 1e9) }));
    return { ask: 'Steady state again. Find v on the capacitor and i in the inductor.', chk: [['i_L', i, z.i('l')], ['v_C', v, z.v('c')]], frames: build(lad(A), [
      ['LOOK', DCQ],
      ['SPOT', 'Steady state. Two resistors here are traps: one stands in line with C, one stands next to L.', { on: ['x', 'y'], work: ['C → open', 'L → wire'] }],
      ['REDRAW', `The gap stops all current in its branch. So the ${K(s.x)} has no current and <b>no voltage drop</b>.`, { sc: lad(B), on: ['c', 'x'], work: `${K(s.x)}: i = 0, drop = 0` }],
      ['REDRAW', `The wire is across the ${K(s.y)}, so both its ends are at 0 V. It has <b>no current</b> either.`, { on: ['l', 'y'], work: `${K(s.y)}: v = 0, i = 0` }],
      ['SOLVE', `Only ${K(s.a)} and ${K(s.b)} carry current.`, { on: ['a', 'b'], flow: { a: f(i), l: f(i) }, work: `i_L = ${q(s.V)}/(${q(s.a)} + ${q(s.b)}) = ${mA(i)}` }],
      ['SOLVE', `The capacitor sees the full node voltage, because the ${K(s.x)} drops nothing.`, { on: ['b', 'c'], tag: { n1: V(v) }, work: `v_C = ${q(i)} × ${q(s.b)} = ${V(v)}` }],
      ['ENERGY', 'The energies follow as always.', { sc: lad(A), ok: ['c', 'l'], work: [`w_C = ½ × ${q(s.C)} × ${q(v)}² = ${q((s.C * v * v) / 2)} µJ`, `w_L = ½ × ${q(s.L)} × ${q(i)}² = ${q((s.L * i * i) / 2)} nJ`] }],
      ['PATTERN', 'R in series with C: no drop. R in parallel with L: shorted. Both simply drop out of the calculation.', { work: ['R in line with C → ignore it', 'R next to L → ignore it'] }]
    ]) };
  } });

  /* ═════ SERIES AND PARALLEL ═════ */
  const WH = 'Before you go on: capacitors or inductors? And do the parts share one current, or the same two nodes?';
  add('comb', { id: 'cser', name: 'Series capacitors with start voltages', src: 'SLIDE 34', pat: PC, sets: [{ v: [2, 3, 6], u: [2, 4, 1], s: [1, -1, -1] }, { v: [4, 12, 6], u: [3, 5, 2], s: [1, 1, -1] }], make: (s) => {
    const P = s.v.map((v, i) => Cp('c' + i, v, { v0: s.u[i], s: s.s[i] })), k = ser(s.v[1], s.v[2]), ce = ser(s.v[0], k), v0 = sum(s.u.map((x, i) => x * s.s[i]));
    return { ask: 'Find the equivalent capacitance and the start voltage v(t₀) between the terminals.', chk: [['Ceq', ce, eqv('C', 4, [[1, 2, s.v[0]], [2, 3, s.v[1]], [3, 0, s.v[2]]])], ['v0', v0, s.u[0] * s.s[0] + s.u[1] * s.s[1] + s.u[2] * s.s[2]]], frames: build(lin([{ se: P[0], bot: P[2] }, { sh: [P[1]] }]), [
      ['LOOK', WH],
      ['SPOT', 'One single path through all three: <b>series</b>. For capacitors that is the "product over sum" case, the opposite of resistors.', { on: ['c0', 'c1', 'c2'], work: '1/C_eq = 1/C₁ + 1/C₂ + 1/C₃' }],
      ['COMBINE', `Two at a time: ${q(s.v[1])} µF with ${q(s.v[2])} µF gives ${q(k)} µF.`, { on: ['c1', 'c2'], work: `(${q(s.v[1])} × ${q(s.v[2])})/(${q(s.v[1])} + ${q(s.v[2])}) = ${q(k)} µF` }],
      ['COMBINE', `Then with ${q(s.v[0])} µF.`, { on: ['c0'], work: `(${q(s.v[0])} × ${q(k)})/(${q(s.v[0])} + ${q(k)}) = ${q(ce)} µF` }],
      ['COMBINE', 'For the start voltage walk from the + terminal round to the − terminal. Write each voltage with the sign you <b>meet first</b>.', { on: ['c0', 'c1', 'c2'], work: `v(t₀) = ${tail(s.u.map((x, i) => x * s.s[i]))} = ${V(v0)}` }],
      ['CHECK', `Series C must come out <b>smaller than the smallest</b> one: ${q(ce)} < ${q(Math.min(...s.v))}.`, { ok: ['c0', 'c1', 'c2'], work: `${q(ce)} µF < ${q(Math.min(...s.v))} µF ✓` }],
      ['PATTERN', 'Series capacitors: C like parallel resistors, start voltages by KVL.', { work: 'one path → 1/C adds, v adds with signs' }]
    ]) };
  } });
  add('comb', { id: 'cpar', name: 'Parallel capacitors', src: 'SLIDE 36', pat: PC, sets: [{ v: [4, 6, 2, 3] }, { v: [10, 5, 1, 8] }], make: (s) => {
    const P = s.v.map((v, i) => Cp('c' + i, v)), ce = sum(s.v);
    return { ask: 'Find the equivalent capacitance.', chk: [['Ceq', ce, eqv('C', 2, s.v.map((v) => [1, 0, v]))]], frames: build(lin(P.map((x) => ({ sh: [x] }))), [
      ['LOOK', WH],
      ['SPOT', 'Every capacitor sits between the same top wire and the same bottom wire: <b>parallel</b>. For capacitors that is the easy case.', { on: ['RT', 'RB'], work: 'same two nodes → same v' }],
      ['COMBINE', `Just add: ${q(ce)} µF.`, { on: P.map((x) => x.id), work: `C_eq = ${s.v.map(q).join(' + ')} = ${q(ce)} µF` }],
      ['COMBINE', 'All of them together act like this one capacitor.', { sc: lin([{ sh: [Cp('e', ce)] }]), ok: ['e'] }],
      ['CHECK', 'Parallel C must come out larger than the largest. Think of plates: side by side they make one bigger plate.', { ok: ['e'], work: `${q(ce)} > ${q(Math.max(...s.v))} ✓` }],
      ['PATTERN', 'Parallel capacitors: add them, as you would add <b>series</b> resistors.', { work: 'same two nodes → C adds' }]
    ]) };
  } });
  add('comb', { id: 'cmix', name: 'Reduce a capacitor ladder', src: 'SLIDE 37', pat: PC, sets: [{ a: 3, b: 2, c: 4, d: 3, e: 2, g: 12 }, { a: 6, b: 5, c: 7, d: 4, e: 3, g: 12 }], make: (s) => {
    const x1 = s.b + s.c, x2 = ser(x1, s.d), x3 = x2 + s.e, x4 = ser(x3, s.g), ce = ser(x4, s.a), A = Cp('a', s.a), Gx = Cp('g', s.g), Dd = Cp('d', s.d), Ee = Cp('e', s.e);
    return { ask: 'Find the equivalent capacitance between the terminals.', chk: [['Ceq', ce, eqv('C', 5, [[1, 2, s.a], [2, 3, s.b], [2, 3, s.c], [3, 4, s.d], [2, 4, s.e], [4, 0, s.g]])]], frames: build(lin([{ se: A, bot: Gx }, { sh: [[Cp('b', s.b), Cp('c', s.c)], Dd] }, { sh: [Ee] }]), [
      ['LOOK', WH],
      ['SPOT', 'A mix, all capacitors. Start at the end <b>furthest from the terminals</b> and work back. Each step is one pair.', { on: ['b', 'c'], work: ['parallel: add', 'series: product/sum'] }],
      ['COMBINE', `${q(s.b)} and ${q(s.c)} share both nodes: parallel, add.`, { sc: lin([{ se: A, bot: Gx }, { sh: [Cp('x', x1), Dd] }, { sh: [Ee] }]), on: ['x'], work: `${q(s.b)} + ${q(s.c)} = ${q(x1)} µF` }],
      ['COMBINE', `${q(x1)} and ${q(s.d)} are in line: series.`, { sc: lin([{ se: A, bot: Gx }, { sh: [Cp('x', x2)] }, { sh: [Ee] }]), on: ['x'], work: `(${q(x1)} × ${q(s.d)})/(${q(x1)} + ${q(s.d)}) = ${q(x2)} µF` }],
      ['COMBINE', `Now ${q(x2)} is parallel to ${q(s.e)}: add.`, { sc: lin([{ se: A, bot: Gx }, { sh: [Cp('x', x3)] }]), on: ['x'], work: `${q(x2)} + ${q(s.e)} = ${q(x3)} µF` }],
      ['COMBINE', `One path is left, so all three are in series, also the ${q(s.g)} µF on the bottom wire.`, { on: ['a', 'x', 'g'], work: [`${q(x3)} with ${q(s.g)}: ${q(x4)} µF`, `with ${q(s.a)}: C_eq = ${q(ce)} µF`] }],
      ['CHECK', `The last step was series, so the answer must be smaller than each of ${q(s.a)}, ${q(x3)} and ${q(s.g)} µF.`, { ok: ['a', 'x', 'g'], work: `${q(ce)} µF < ${q(Math.min(s.a, x3, s.g))} µF ✓` }],
      ['PATTERN', 'The steps are the same as for a resistor ladder. Only the two formulas are swapped.', { work: ['C parallel ↔ R series', 'C series ↔ R parallel'] }]
    ]) };
  } });
  add('comb', { id: 'lser', name: 'Series inductors', src: 'SLIDE 41', pat: PL, sets: [{ v: [1, 2, 4] }, { v: [3, 5, 10] }], make: (s) => {
    const P = s.v.map((v, i) => Lp('l' + i, v, { label: `${q(v)} H` })), le = sum(s.v);
    return { ask: 'Find the equivalent inductance.', chk: [['Leq', le, eqv('L', 4, [[1, 2, s.v[0]], [2, 3, s.v[1]], [3, 0, s.v[2]]])]], frames: build(lin([{ se: P[0] }, { se: P[1] }, { sh: [P[2]] }], 'L_eq'), [
      ['LOOK', WH],
      ['SPOT', 'Inductors, one path, one current: <b>series</b>. Inductors behave like resistors, so nothing is swapped.', { on: P.map((x) => x.id), work: 'L combines like R' }],
      ['COMBINE', `Add them: <b>${q(le)} H</b>.`, { on: P.map((x) => x.id), work: `L_eq = ${s.v.map(q).join(' + ')} = ${q(le)} H` }],
      ['CHECK', 'The same current slope gives a voltage on each L, and the voltages add. So the sum is larger than each one.', { ok: P.map((x) => x.id), work: 'v = (L₁ + L₂ + L₃) · di/dt ✓' }],
      ['PATTERN', 'If the drawing shows coils, use the resistor rules you already know.', { work: 'one path → L adds' }]
    ]) };
  } });
  add('comb', { id: 'lpar', name: 'Parallel inductors with start currents', src: 'SLIDE 42', pat: PL, sets: [{ v: [12, 6, 4], i: [3, -6, 2] }, { v: [3, 6, 2], i: [4, 1, -2] }], make: (s) => {
    const P = s.v.map((v, i) => Lp('l' + i, v)), k = ser(s.v[0], s.v[1]), le = ser(k, s.v[2]), i0 = sum(s.i), F = Object.fromEntries(s.i.map((x, j) => ['l' + j, [x, `${q(Math.abs(x))} A`]]));
    return { ask: 'The arrows show the currents at t₀. Find the equivalent inductance and the total current i(t₀) into the top terminal.', chk: [['Leq', le, eqv('L', 2, s.v.map((v) => [1, 0, v]))], ['i0', i0, s.i[0] + s.i[1] + s.i[2]]], frames: build(lin(P.map((x) => ({ sh: [x] })), 'L_eq'), [
      ['LOOK', WH, { flow: F }],
      ['SPOT', 'Inductors on the same two nodes: <b>parallel</b>, like parallel resistors.', { on: ['RT', 'RB'], work: '1/L_eq = 1/L₁ + 1/L₂ + 1/L₃' }],
      ['COMBINE', 'Two at a time, product over sum.', { on: ['l0', 'l1'], work: `(${q(s.v[0])} × ${q(s.v[1])})/(${q(s.v[0])} + ${q(s.v[1])}) = ${q(k)} mH` }],
      ['COMBINE', 'Then with the third one.', { on: ['l2'], work: `(${q(k)} × ${q(s.v[2])})/(${q(k)} + ${q(s.v[2])}) = ${q(le)} mH` }],
      ['COMBINE', 'The start current follows from KCL. Arrow down counts plus, arrow up counts minus.', { on: ['RT'], flow: F, work: `i(t₀) = ${tail(s.i)} = ${q(i0)} A` }],
      ['CHECK', `Parallel L is smaller than the smallest: ${q(le)} < ${q(Math.min(...s.v))}.${i0 < 0 ? ' The total current is negative, so it really leaves at the top.' : ''}`, { ok: ['l0', 'l1', 'l2'], work: `${q(le)} mH < ${q(Math.min(...s.v))} mH ✓` }],
      ['PATTERN', 'Series C: start voltages add (KVL). Parallel L: start currents add (KCL).', { work: 'same two nodes → 1/L adds, i adds with signs' }]
    ]) };
  } });

  /* ═════ STRANGE SHAPES ═════ */
  const TW = 'Before you go on: try to find one clear series or parallel pair in this drawing.', TS = 'Nothing is clear at first sight. Do not guess. A <b>node</b> is everything joined by plain wire, whatever its shape.';
  const TP = ['PATTERN', 'Bends and long wires mean nothing. Two parts with the same two letters are parallel. A letter with only two parts on it joins them in series.', { work: ['same two letters → parallel', 'letter with 2 parts → series'] }];
  add('twist', { id: 'ctwist', name: 'Five equal capacitors', src: 'SLIDE 38', also: [PC], sets: [{ C: 4 }, { C: 6 }], make: (s) => {
    const k = s.C, P = (i) => Cp('c' + i, k), x = ser(k, 2 * k), ce = x + 2 * k, T = (...a) => a;
    const sc = { w: 470, h: 300, items: [term(50, 50), term(50, 250), wire('a', [54, 50], [370, 50]), wire('b', [54, 250], [370, 250]), wire('b', [260, 150], [260, 250]), el('c1', P(1), 150, 50, 150, 150), el('c2', P(2), 260, 50, 260, 150), el('c3', P(3), 150, 150, 260, 150), el('c4', P(4), 150, 150, 150, 250), el('c5', P(5), 370, 50, 370, 250), dot(150, 50), dot(260, 50), dot(150, 150), dot(260, 150), dot(150, 250), dot(260, 250), lab(50, 154, 'C_eq')], tag: { a: [205, 28], m: [120, 150], b: [205, 274] }, flow: {} };
    const N = { a: 'a', m: 'm', b: 'b' };
    return { ask: `All capacitors are ${q(k)} µF. Find C_eq.`, chk: [['Ceq', ce, eqv('C', 3, T([1, 2, k], [1, 0, k], [2, 0, k], [2, 0, k], [1, 0, k]))]], frames: build(sc, [
      ['LOOK', TW], ['SPOT', TS, { work: 'name every node first' }],
      ['NAME NODES', 'Start at the top terminal and follow the wire until you meet a part. All of that is node <b>a</b>.', { on: ['a'], tag: { a: 'a' } }],
      ['NAME NODES', 'Now the bottom, node <b>b</b>. It also climbs up the middle wire: that is the hidden part of this drawing.', { on: ['b'], tag: N }],
      ['REDRAW', 'List each part with its two letters, and draw it again between clean nodes.', { sc: lin([{ sh: [P(1), [P(3), P(4)]] }, { sh: [[P(2), P(5)]] }]), work: ['a–m: one', 'm–b: two', 'a–b: two'] }],
      ['COMBINE', 'Each pair with the same letters is parallel, so add.', { sc: lin([{ sh: [P(1), Cp('x', 2 * k)] }, { sh: [Cp('y', 2 * k)] }]), on: ['x', 'y'], work: `${q(k)} + ${q(k)} = ${q(2 * k)} µF, twice` }],
      ['COMBINE', 'Then the left branch in series, and add the right one.', { sc: lin([{ sh: [Cp('x', x)] }, { sh: [Cp('y', 2 * k)] }]), on: ['x', 'y'], work: [`(${q(k)} × ${q(2 * k)})/(${q(3 * k)}) = ${q(x)} µF`, `C_eq = ${q(x)} + ${q(2 * k)} = ${q(ce)} µF`] }], TP
    ]) };
  } });
  add('twist', { id: 'cshort', name: 'One capacitor that does nothing', src: 'SLIDE 40', also: [PC], sets: [{ a: 4, b: 6, c: 10 }, { a: 3, b: 9, c: 7 }], make: (s) => {
    const sc = { w: 400, h: 288, items: [term(50, 60), term(50, 240), wire('a', [54, 60], [110, 60]), wire('b', [54, 240], [280, 240], [280, 60]), el('p', Cp('p', s.a), 110, 60, 280, 60), diag('r', 110, 60, 280, 150, `${q(s.b)} µF`, 150, 124, 'end'), diag('s', 110, 240, 280, 150, `${q(s.c)} µF`, 150, 190, 'end'), dot(110, 60), dot(110, 240), dot(280, 150), lab(50, 154, 'C_eq')], tag: { a: [84, 34], b: [314, 150], b2: [180, 264] }, flow: {} }, ce = s.a + s.b;
    return { ask: 'Find the capacitance between the terminals.', chk: [['Ceq', ce, eqv('C', 2, [[1, 0, s.a], [1, 0, s.b], [0, 0, s.c]])]], frames: build(sc, [
      ['LOOK', TW], ['SPOT', TS, { work: 'name every node first' }],
      ['NAME NODES', 'Node <b>a</b> is the top terminal.', { on: ['a'], tag: { a: 'a' } }],
      ['NAME NODES', 'Now follow the wire from the bottom terminal: along the bottom, up the right side, to the top. All of it is node <b>b</b>.', { on: ['b'], tag: { a: 'a', b: 'b', b2: 'b' } }],
      ['REDRAW', `The ${q(s.c)} µF has b on <b>both</b> ends. Its voltage is always 0, so it never holds charge. Leave it out.`, { on: ['s'], work: `${q(s.c)} µF: b–b, shorted` }],
      ['REDRAW', 'The other two both go from a to b.', { sc: lin([{ sh: [Cp('p', s.a)] }, { sh: [Cp('r', s.b)] }]), on: ['p', 'r'], work: `${q(s.a)} µF: a–b, ${q(s.b)} µF: a–b` }],
      ['COMBINE', 'Parallel: add.', { ok: ['p', 'r'], work: `C_eq = ${q(s.a)} + ${q(s.b)} = ${q(ce)} µF` }],
      ['PATTERN', 'A part with the same letter on both ends is shorted. It drops out, whatever its value.', { work: 'same letter twice → remove it' }]
    ]) };
  } });
  add('twist', { id: 'cring', name: 'Terminals in the middle of a ring', src: 'SLIDE 40', also: [PC], sets: [{ C: 8 }, { C: 5 }], make: (s) => {
    const k = s.C, P = (i) => Cp('c' + i, k), sc = { w: 440, h: 300, items: [wire('t', [90, 50], [340, 50]), wire('b', [90, 250], [340, 250]), el('c1', P(1), 90, 50, 90, 150), el('c2', P(2), 90, 150, 90, 250), el('c3', P(3), 340, 50, 340, 150), el('c4', P(4), 340, 150, 340, 250), wire('l', [90, 150], [181, 150]), wire('r', [340, 150], [249, 150]), term(185, 150), term(245, 150), dot(90, 150), dot(340, 150), lab(215, 136, 'C_eq')], tag: { l: [58, 150], r: [374, 150], t: [215, 28], b: [215, 274] }, flow: {} };
    return { ask: `All four capacitors are ${q(k)} µF. Find C_eq between the two inner terminals.`, chk: [['Ceq', k, eqv('C', 4, [[1, 2, k], [1, 3, k], [2, 0, k], [3, 0, k]])]], frames: build(sc, [
      ['LOOK', TW], ['SPOT', TS, { work: 'name every node first' }],
      ['NAME NODES', 'The terminals are nodes <b>a</b> and <b>b</b>.', { on: ['l', 'r'], tag: { l: 'a', r: 'b' } }],
      ['NAME NODES', 'The top wire touches only two capacitors, and so does the bottom wire. Call them <b>t</b> and <b>u</b>.', { on: ['t', 'b'], tag: { t: 't', b: 'u' } }],
      ['REDRAW', 'From a to b there are two ways: over the top and along the bottom. Each way passes two capacitors.', { sc: lin([{ sh: [P(1), P(3)] }, { sh: [P(2), P(4)] }]), on: ['c1', 'c3'], work: ['a–t–b', 'a–u–b'] }],
      ['COMBINE', 'Each way is a series pair of equal capacitors: half.', { sc: lin([{ sh: [Cp('x', k / 2)] }, { sh: [Cp('y', k / 2)] }]), on: ['x', 'y'], work: `(${q(k)} × ${q(k)})/(${q(2 * k)}) = ${q(k / 2)} µF, twice` }],
      ['COMBINE', 'The two ways are parallel: add.', { ok: ['x', 'y'], work: `C_eq = ${q(k / 2)} + ${q(k / 2)} = ${q(k)} µF` }],
      ['PATTERN', 'Always start from the terminals. The same ring with terminals at t and u would have other pairs.', { work: 'the terminals decide what is series' }]
    ]) };
  } });
  add('twist', { id: 'ctri', name: 'A triangle that is not a triangle', src: 'SLIDE 40', also: [PC], sets: [{ a: 10, b: 20, c: 30 }, { a: 4, b: 8, c: 6 }], make: (s) => {
    const x = s.a + s.b, ce = ser(x, s.c), sc = { w: 400, h: 300, items: [term(270, 36), wire('a', [266, 36], [170, 36], [170, 76]), wire('a', [90, 76], [250, 76]), diag('p', 90, 76, 170, 170, `${q(s.a)} µF`, 108, 136, 'end'), diag('r', 250, 76, 170, 170, `${q(s.b)} µF`, 232, 136, 'start'), el('s', Cp('s', s.c), 170, 170, 170, 264), wire('b', [170, 264], [266, 264]), term(270, 264), dot(170, 170), dot(170, 76), lab(284, 41, 'A', 'start'), lab(284, 269, 'B', 'start')], tag: { a: [66, 58], m: [206, 176], b: [140, 280] }, flow: {} };
    return { ask: 'Find C_AB.', chk: [['Ceq', ce, eqv('C', 3, [[1, 2, s.a], [1, 2, s.b], [2, 0, s.c]])]], frames: build(sc, [
      ['LOOK', TW], ['SPOT', TS, { work: 'name every node first' }],
      ['NAME NODES', 'The top side of the triangle is plain wire, so both upper corners are the <b>same node a</b>.', { on: ['a'], tag: { a: 'a' } }],
      ['NAME NODES', 'The lower corner is a new node m, and the other terminal is b.', { on: ['p', 'r'], tag: { m: 'm', b: 'b' } }],
      ['REDRAW', `So ${q(s.a)} and ${q(s.b)} µF both go from a to m.`, { sc: lin([{ sh: [[Cp('p', s.a), Cp('r', s.b)], Cp('s', s.c)] }], 'C_AB'), on: ['p', 'r'], work: ['a–m: two', 'm–b: one'] }],
      ['COMBINE', 'Parallel first: add.', { sc: lin([{ sh: [Cp('x', x), Cp('s', s.c)] }], 'C_AB'), on: ['x'], work: `${q(s.a)} + ${q(s.b)} = ${q(x)} µF` }],
      ['COMBINE', 'Then series.', { ok: ['x', 's'], work: `C_AB = (${q(x)} × ${q(s.c)})/(${q(x + s.c)}) = ${q(ce)} µF` }], TP
    ]) };
  } });
  add('twist', { id: 'ltwist', name: 'Six equal inductors, four nodes', src: 'SLIDE 43', also: [PL], sets: [{ L: 4 }, { L: 10 }], make: (s) => {
    const k = s.L, P = (i) => Lp('l' + i, k), h = k / 2, x = k + h, y = ser(x, k), le = y + h;
    const sc = { w: 400, h: 360, items: [term(50, 50), term(50, 320), wire('a', [54, 50], [270, 50]), wire('b', [54, 320], [270, 320]), el('l1', P(1), 150, 50, 150, 140), el('l2', P(2), 270, 50, 270, 140), el('l3', P(3), 150, 140, 270, 140), el('l4', P(4), 150, 140, 150, 230), wire('c', [270, 140], [270, 230]), wire('c', [150, 230], [270, 230]), el('l5', P(5), 150, 230, 150, 320), el('l6', P(6), 270, 230, 270, 320), dot(150, 50), dot(150, 140), dot(270, 140), dot(150, 230), dot(270, 230), dot(150, 320), lab(50, 189, 'L_eq')], tag: { a: [210, 28], d: [118, 140], c: [304, 186], b: [210, 344] }, flow: {} };
    return { ask: `All inductors are ${q(k)} mH. Find L_eq.`, chk: [['Leq', le, eqv('L', 4, [[1, 2, k], [1, 3, k], [2, 3, k], [2, 3, k], [3, 0, k], [3, 0, k]])]], frames: build(sc, [
      ['LOOK', TW], ['SPOT', TS + ' These are inductors, so afterwards use the resistor rules.', { work: 'name every node first' }],
      ['NAME NODES', 'The two terminals first: <b>a</b> on top, <b>b</b> at the bottom.', { on: ['a', 'b'], tag: { a: 'a', b: 'b' } }],
      ['NAME NODES', 'The wire on the right side turns the corner to the left: one node, <b>c</b>. What is left is <b>d</b>.', { on: ['c'], tag: { c: 'c', d: 'd' } }],
      ['REDRAW', `Two parts go from c to b: parallel, ${q(h)} mH. Draw that one on the bottom wire. Two parts go from d to c.`, { sc: lin([{ bot: Lp('z', h) }, { sh: [P(1), [P(3), P(4)]] }, { sh: [P(2)] }], 'L_eq'), on: ['z', 'l3', 'l4'], work: ['a–d: one, a–c: one', 'd–c: two, c–b: two'] }],
      ['COMBINE', `From a over d to c: ${q(k)} plus ${q(h)}.`, { sc: lin([{ bot: Lp('z', h) }, { sh: [Lp('x', x)] }, { sh: [P(2)] }], 'L_eq'), on: ['x'], work: `${q(k)} + ${q(k)}∥${q(k)} = ${q(k)} + ${q(h)} = ${q(x)} mH` }],
      ['COMBINE', `Parallel to the direct ${q(k)} mH, then in series with ${q(h)} mH.`, { sc: lin([{ bot: Lp('z', h) }, { sh: [Lp('x', y)] }], 'L_eq'), ok: ['x', 'z'], work: [`(${q(x)} × ${q(k)})/(${q(x + k)}) = ${q(y)} mH`, `L_eq = ${q(y)} + ${q(h)} = ${q(le)} mH`] }], TP
    ]) };
  } });
  add('twist', { id: 'lwrap', name: 'A node that wraps around a corner', src: 'SLIDE 44', also: [PL], sets: [{ L: 6 }, { L: 12 }], make: (s) => {
    const k = s.L, P = (i) => Lp('l' + i, k), t = k / 3, x = k + t, y = ser(x, k), le = y + k;
    const sc = { w: 480, h: 306, items: [term(50, 50), term(50, 260), wire('a', [54, 50], [380, 50], [380, 150]), el('l1', P(1), 130, 50, 130, 150), el('l2', P(2), 230, 50, 230, 150), wire('b', [130, 150], [270, 150]), el('l3', P(3), 270, 150, 380, 150), el('l4', P(4), 200, 150, 200, 260), el('l5', P(5), 380, 150, 380, 260), wire('c', [190, 260], [380, 260]), el('l6', P(6), 54, 260, 190, 260), dot(130, 50), dot(230, 50), dot(230, 150), dot(200, 150), dot(380, 150), dot(200, 260), lab(50, 160, 'L_eq')], tag: { a: [300, 28], b: [100, 150], c: [290, 282] }, flow: {} };
    return { ask: `All inductors are ${q(k)} mH. Find L_eq.`, chk: [['Leq', le, eqv('L', 4, [[1, 2, k], [1, 2, k], [1, 2, k], [2, 3, k], [1, 3, k], [3, 0, k]])]], frames: build(sc, [
      ['LOOK', TW], ['SPOT', TS + ' These are inductors, so afterwards use the resistor rules.', { work: 'name every node first' }],
      ['NAME NODES', 'Node <b>a</b> runs along the top and <b>down the right side</b>. That is easy to miss.', { on: ['a'], tag: { a: 'a' } }],
      ['NAME NODES', 'The middle wire is <b>b</b>, the lower one is <b>c</b>.', { on: ['b', 'c'], tag: { b: 'b', c: 'c' } }],
      ['REDRAW', `Count the parts between a and b: two standing and one lying. All three are parallel, ${q(k)}/3 = ${q(t)} mH.`, { on: ['l1', 'l2', 'l3'], work: ['a–b: three, b–c: one', 'a–c: one, c–terminal: one'] }],
      ['REDRAW', 'Draw it again with clean nodes.', { sc: lin([{ bot: P(6) }, { sh: [Lp('t', t), P(4)] }, { sh: [P(5)] }], 'L_eq'), on: ['t'], work: `${q(k)}∥${q(k)}∥${q(k)} = ${q(t)} mH` }],
      ['COMBINE', 'Series on the left branch, then parallel with the right one.', { sc: lin([{ bot: P(6) }, { sh: [Lp('x', y)] }], 'L_eq'), on: ['x'], work: [`${q(t)} + ${q(k)} = ${q(x)} mH`, `(${q(x)} × ${q(k)})/(${q(x + k)}) = ${q(y)} mH`] }],
      ['COMBINE', `Last, the ${q(k)} mH on the bottom wire, in series.`, { ok: ['x', 'l6'], work: `L_eq = ${q(y)} + ${q(k)} = ${q(le)} mH${q(le).includes('/') ? ` ≈ ${num(le)} mH` : ''}` }], TP
    ]) };
  } });

  /* ═════ CHARGE ═════ */
  add('charge', { id: 'samq', name: 'Find an unknown capacitor in series', src: 'SLIDE 35', sets: [{ V: 12, k: 30, v: 8 }, { V: 24, k: 12, v: 6 }], make: (s) => {
    const w = s.V - s.v, Q = s.k * s.v, x = Q / w, sc = { w: 400, h: 270, items: [el('vs', { k: 'V', label: V(s.V) }, 90, 40, 90, 230), wire('t', [90, 40], [250, 40]), wire('b', [90, 230], [250, 230]), el('k', Cp('k', s.k), 250, 40, 250, 135), el('x', { k: 'C', label: 'C = ?' }, 250, 135, 250, 230), dot(250, 135)], tag: { k: [206, 88], x: [206, 183] }, flow: {} };
    return { ask: `Two capacitors were empty, then connected to ${V(s.V)}. The ${q(s.k)} µF now has ${V(s.v)}. Find C.`, chk: [['C', x, (() => { const g = (c) => C.solve({ n: 3, els: [{ k: 'V', a: 1, b: 0, v: s.V }, { k: 'R', a: 1, b: 2, v: 1 / s.k }, { k: 'R', a: 2, b: 0, v: 1 / c }] }).v[2] - w; let a = 0.01, b = 1e4; for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; } return a; })()]], frames: build(sc, [
      ['LOOK', 'Before you go on: what is the same for two capacitors in series?', { tag: { k: V(s.v) } }],
      ['SPOT', 'No time and no current in the question, only C and V. In series the same current flowed for the same time, so both hold the <b>same charge</b>.', { on: ['k', 'x'], work: 'series → Q₁ = Q₂' }],
      ['CHARGE', `The known capacitor tells you the charge: ${q(Q)} µC.`, { on: ['k'], work: `Q = ${q(s.k)} × ${q(s.v)} = ${q(Q)} µC` }],
      ['SOLVE', `KVL gives the other voltage: ${V(w)}.`, { on: ['x'], tag: { x: V(w) }, work: `${q(s.V)} − ${q(s.v)} = ${V(w)}` }],
      ['SOLVE', `Same charge, so C = Q/V = <b>${q(x)} µF</b>.`, { on: ['x'], work: `C = ${q(Q)}/${q(w)} = ${q(x)} µF` }],
      ['CHECK', `The ${w < s.v ? 'smaller voltage is on the larger' : 'larger voltage is on the smaller'} capacitor. That is always so in series.`, { ok: ['k', 'x'], work: `${q(s.k)} × ${q(s.v)} = ${q(x)} × ${q(w)} ✓` }],
      ['PATTERN', 'Known C and V on one capacitor: get Q. Then carry Q over to the next one.', { work: 'Q = C₁V₁ = C₂V₂' }]
    ]) };
  } });
  add('charge', { id: 'share', name: 'Reading a memory cell', src: 'SLIDE 54', sets: [{ a: 450, u: 1.5, b: 50, v: 3 }, { a: 30, u: 2, b: 10, v: 6 }], make: (s) => {
    const qa = s.a * s.u, qb = s.b * s.v, Q = qa + qb, x = Q / (s.a + s.b);
    const sc = (closed) => ({ w: 430, h: 230, items: [wire('w', [110, 60], [180, 60]), wire('w', [230, 60], [300, 60]), closed ? wire('sw', [180, 60], [230, 60]) : wire('sw', [184, 58], [224, 34]), ...(closed ? [] : [term(180, 60), term(230, 60)]), el('a', { k: 'C', label: `${q(s.a)} fF` }, 110, 60, 110, 190), el('b', { k: 'C', label: `${q(s.b)} fF` }, 300, 60, 300, 190), gnd('g', 110, 190), gnd('g', 300, 190)], tag: { a: [60, 126], b: [250, 126], o: [205, 34] }, flow: {} });
    return { ask: `The switch closes and joins the two charged capacitors. Find the voltage afterwards.`, chk: [['V', x, sim(3, [{ k: 'C', a: 1, b: 0, v: s.a, v0: s.u }, { k: 'C', a: 2, b: 0, v: s.b, v0: s.v }, { k: 'R', a: 1, b: 2, v: 1e-3 }], 1, 60)[2]]], frames: build(sc(0), [
      ['LOOK', 'Before you go on: what cannot change when the switch closes?', { tag: { a: V(s.u), b: V(s.v) } }],
      ['SPOT', 'There is no source, only two capacitors. Charge can move from one to the other but it cannot leave. The <b>total charge</b> stays.', { on: ['a', 'b'], work: 'Q before = Q after' }],
      ['CHARGE', 'Before: each capacitor has its own voltage, so calculate each Q and add.', { on: ['a', 'b'], work: [`Q = ${q(s.a)} × ${q(s.u)} + ${q(s.b)} × ${q(s.v)}`, `Q = ${q(qa)} + ${q(qb)} = ${q(Q)} fC`] }],
      ['SOLVE', `After: they are joined at both ends, so parallel, with one voltage. The capacitances add to ${q(s.a + s.b)} fF.`, { sc: sc(1), on: ['a', 'b', 'sw'], work: `C = ${q(s.a)} + ${q(s.b)} = ${q(s.a + s.b)} fF` }],
      ['SOLVE', `Divide: <b>${V(x)}</b>.`, { tag: { o: V(x) }, on: ['sw'], work: `V = ${q(Q)}/${q(s.a + s.b)} = ${V(x)}` }],
      ['CHECK', `The result lies between ${V(s.u)} and ${V(s.v)}, close to the large capacitor. The cell moved the big one by only ${V(x - s.u)}, so a memory chip needs sense amplifiers.`, { ok: ['a', 'b'], work: `${q(s.u)} < ${q(x)} < ${q(s.v)} ✓` }],
      ['PATTERN', 'Capacitors joined by a switch: add the charges, add the capacitances, divide.', { work: 'V = (C₁V₁ + C₂V₂)/(C₁ + C₂)' }]
    ]) };
  } });
  add('charge', { id: 'cross', name: 'Crosstalk between two wires', src: 'SLIDE 52', sets: [{ m: 1, c: 4, v: 5, g: 5 }, { m: 2, c: 6, v: 4, g: 8 }], make: (s) => {
    const v2 = (s.v * s.m) / (s.m + s.c), v3 = (s.v * s.m) / (s.m + s.c + s.g), sv = (g) => C.solve({ n: 3, els: [{ k: 'V', a: 1, b: 0, v: s.v }, { k: 'R', a: 1, b: 2, v: 1 / s.m }, { k: 'R', a: 2, b: 0, v: 1 / (s.c + g) }] }).v[2];
    const F = (id, v) => ({ k: 'C', id, label: `${q(v)} fF` }), sc = (g) => ({ w: g ? 500 : 420, h: 236, items: [el('vs', { k: 'V', label: V(s.v) }, 90, 70, 90, 200), wire('a', [90, 70], [150, 70]), el('m', F('m', s.m), 150, 70, 270, 70), el('c', F('c', s.c), 270, 70, 270, 200), ...(g ? [wire('o', [270, 70], [370, 70]), el('g', F('g', s.g), 370, 70, 370, 200)] : []), wire('b', [90, 200], [g ? 370 : 270, 200]), gnd('b', 180, 200), dot(150, 70), dot(270, 70), lab(130, 58, 'wire 1'), lab(g ? 322 : 300, 58, 'wire 2')], tag: { o: [270, 30] }, flow: {} });
    return { ask: `Wire 1 jumps from 0 to ${V(s.v)}. Wire 2 is connected to nothing, but ${q(s.m)} fF couples it to wire 1. How far does wire 2 move?`, chk: [['V2', v2, sv(0)], ['V2 shielded', v3, sv(s.g)]], frames: build(sc(0), [
      ['LOOK', 'Before you go on: which capacitors carry the same charge here?'],
      ['SPOT', 'Wire 2 has no other connection, so the two capacitors are in <b>series</b> across the voltage step. They get the same charge: a capacitive voltage divider.', { on: ['m', 'c'], work: 'Q on C₁₂ = Q on C₂' }],
      ['CHARGE', `Let wire 2 move by V₂. Then C₁₂ has the rest, ${q(s.v)} − V₂.`, { on: ['m', 'c'], work: `${q(s.m)} × (${q(s.v)} − V₂) = ${q(s.c)} × V₂` }],
      ['SOLVE', `Solve for V₂: <b>${V(v2)}</b> of noise. Note that the <b>other</b> capacitor is on top of the fraction, not C₂.`, { tag: { o: V(v2) }, on: ['m'], work: `V₂ = ${q(s.v)} × ${q(s.m)}/(${q(s.m)} + ${q(s.c)}) = ${V(v2)}` }],
      ['CHECK', `A ground wire beside it adds ${q(s.g)} fF from wire 2 to ground. That is parallel to C₂, so the bottom of the fraction grows and the noise falls to ${V(v3)}.`, { sc: sc(1), on: ['g'], tag: { o: V(v3) }, work: `V₂ = ${q(s.v)} × ${q(s.m)}/(${q(s.m)} + ${q(s.c)} + ${q(s.g)}) = ${V(v3)}` }],
      ['PATTERN', 'With resistors, V₂ has R₂ on top. With capacitors it has the opposite one. Less noise: smaller C₁₂ or larger C₂.', { work: 'V₂ = V · C₁₂/(C₁₂ + C₂)' }]
    ]) };
  } });

  /* ═════ CONSTANT DRAIN ═════ */
  const holdSc = (s, o) => ({ w: 600, h: 372, items: [el('vs', { k: 'V', label: V(s.v0) }, 80, 40, 80, 150), wire('w', [80, 40], [140, 40]), ...(o.open ? [term(140, 40), term(190, 40), wire('sw', [144, 38], [184, 16])] : [wire('sw', [140, 40], [190, 40])]), wire('w', [190, 40], [390, 40]), el('c', { k: 'C', label: o.cl }, 260, 40, 260, 150), el('i', { k: 'I', dir: 'down', label: o.il }, 390, 40, 390, 150), wire('g', [80, 150], [390, 150]), gnd('g', 170, 150), dot(260, 40), dot(260, 150), plot(Object.assign({ yl: 'v (V)', tl: `t (${s.tu})`, segs: [line(0, o.T * 1.4, s.v0, s.v0 - (s.v0 - s.v1) * 1.4)], xt: [0, ...(o.show ? [o.T] : [])], yt: [s.v0, s.v1], show: 0 }, o.show ? { show: 1, mark: [[o.T, s.v1, o.lab]] } : {}), 222)], tag: {}, flow: { i: { p: [320, 28, 356, 28], t: [338, 20] } } });
  const hold = (d) => add('hold', Object.assign({}, d, { make: (s) => {
    const dv = s.v0 - s.v1, T = s.findC ? s.T : (s.C * dv) / s.I, Cx = s.findC ? (s.I * s.T) / dv : s.C, cl = s.findC ? 'C = ?' : `${q(s.C)} ${s.cu}`, il = `${q(s.I)} ${s.iu}`;
    const sc = (o) => holdSc(s, Object.assign({ T, cl, il, open: 1, lab: `${q(T)} ${s.tu}` }, o));
    return { ask: d.ask(s), chk: [[s.findC ? 'C' : 't', s.findC ? Cx : T, s.findC ? (s.T * s.I) / dv * ((v) => (s.v0 - v) / dv)(sim(2, [{ k: 'C', a: 1, b: 0, v: Cx, v0: s.v0 }, { k: 'I', a: 1, b: 0, v: s.I }], T / 50, 50)[1]) : T * ((v) => (s.v0 - v) / dv)(sim(2, [{ k: 'C', a: 1, b: 0, v: s.C, v0: s.v0 }, { k: 'I', a: 1, b: 0, v: s.I }], T / 50, 50)[1])]], frames: build(sc({}), [
      ['LOOK', 'Before you go on: the switch is open now. What supplies the load, and how does v change?'],
      ['SPOT', `Only the capacitor is left to supply the current. The current is <b>constant</b>, so v falls in a <b>straight line</b>. You need no exponential.`, { on: ['c', 'i'], work: 'i = C · ΔV/Δt' }],
      ['DRAIN', `v may fall from ${V(s.v0)} to ${V(s.v1)}. That difference is what counts, not the ${V(s.v0)} itself.`, { on: ['c'], work: `ΔV = ${q(s.v0)} − ${q(s.v1)} = ${V(dv)}` }],
      ['SOLVE', s.findC ? `The current and the time fix the charge. Divide by ΔV for the smallest C.` : `The charge that may leave is C·ΔV. Divide by the current for the time.`, { sc: sc({ show: 1 }), work: s.findC ? [`Q = ${q(s.I)} ${s.iu} × ${q(s.T)} ${s.tu} = ${q(s.I * s.T)} ${s.qu}`, `C = ${q(s.I * s.T)}/${q(dv)} ${q(Cx).length > 5 || Math.abs(+num(Cx) - Cx) > 1e-6 ? '≈' : '='} ${num(Cx)} ${s.cu}`] : [`Q = ${q(s.C)} ${s.cu} × ${V(dv)} = ${q(s.C * dv)} ${s.qu}`, `t = ${q(s.C * dv)}/${q(s.I)} = ${q(T)} ${s.tu}`] }],
      ['CHECK', d.end(s, Cx, T), { ok: ['c'], work: d.chkW(s, Cx, T) }],
      ['PATTERN', 'Four quantities, one line: C·ΔV = I·Δt. Any three give you the fourth.', { work: 'C · ΔV = I · Δt' }]
    ]) };
  } }));
  hold({ id: 'dram', name: 'How long does a memory cell last?', src: 'SLIDE 53', sets: [{ v0: 3, v1: 1.5, C: 50, I: 50, cu: 'fF', iu: 'pA', tu: 'ms', qu: 'fC' }, { v0: 5, v1: 2, C: 40, I: 20, cu: 'fF', iu: 'pA', tu: 'ms', qu: 'fC' }],
    ask: (s) => `A cell of ${q(s.C)} fF is charged to ${V(s.v0)} and leaks ${q(s.I)} pA. It must stay above ${V(s.v1)}. How long does it hold?`,
    end: () => 'The leak is tiny, but so is the capacitor. The memory must be refreshed before this time is over, again and again.', chkW: (s, k, T) => `refresh more than ${num(1000 / T)} times per second` });
  hold({ id: 'ride', name: 'Choose C for a power cut', src: 'SLIDE 57', sets: [{ findC: 1, v0: 3, v1: 2.4, T: 1000, I: 1, cu: 'µF', iu: 'mA', tu: 'ms', qu: 'µC' }, { findC: 1, v0: 5, v1: 4, T: 200, I: 10, cu: 'µF', iu: 'mA', tu: 'ms', qu: 'µC' }],
    ask: (s) => `The power fails and the switch opens. The load takes ${mA(s.I)}, and v must stay above ${V(s.v1)} for ${q(s.T)} ms. Which C do you need?`,
    end: () => 'This is the smallest C that works. A larger one makes the line less steep and holds longer. In a design, round <b>up</b>.', chkW: (s, k) => `any C ≥ ${num(k)} µF works` });

  /* ═════ RC OP-AMPS ═════ */
  const amp = (id, x, y) => ({ id, d: (c) => `<polygon class="ek-opamp ${c}" points="${x},${y - 38} ${x},${y + 38} ${x + 72},${y}"/>${txt(x + 7, y - 15, '−', 'ek-cpm2', 'start')}${txt(x + 7, y + 25, '+', 'ek-cpm2', 'start')}` });
  const opSc = (a, b) => ({ w: 510, h: 228, items: [term(40, 100), lab(24, 124, 'v₁', 'start'), el('a', a, 44, 100, 190, 100), wire('m', [190, 40], [190, 100], [250, 100]), dot(190, 100), el('b', b, 190, 40, 370, 40), wire('o', [370, 40], [370, 120]), wire('o', [322, 120], [436, 120]), dot(370, 120), term(440, 120), lab(452, 124, 'vₒ', 'start'), wire('p', [250, 140], [220, 140], [220, 182]), gnd('p', 220, 182), amp('op', 250, 120)],
    tag: { m: [142, 140], o: [430, 92] }, flow: { a: { p: [98, 62, 136, 62], t: [117, 54] }, b: { p: [262, 60, 300, 60], t: [281, 76] } } });
  const oa = (out, minus) => ({ k: 'E', a: out, b: 0, c: 0, d: minus, gain: 1e10 }), WO = 'Before you go on: where is the capacitor, at the input or in the feedback?';
  const rcTxt = (rc) => [{ d: () => txt(512, 110, `RC = ${q(rc)} ms`, 'ek-clab') }];
  add('rcop', { id: 'integ', name: 'The integrator', src: 'SLIDES 47, 51', pat: 'Integrator: −1/(RC) × area under the input', sets: [{ R: 5, C: 0.2, mv: 1, segs: [[0, 100, 20, 20], [100, 200, -20, -20], [200, 300, 20, 20], [300, 400, -20, -20]] }, { R: 10, C: 0.5, segs: [[0, 5, 2, 2], [5, 10, 0, 0], [10, 20, -3, -3]] }], make: (s) => {
    const rc = s.R * s.C, u = s.mv ? 'mV' : 'V', k = s.mv ? 0.001 : 1, S = s.segs.map(([a, b, x, y]) => line(a, b, x, y)), W = integral(s.segs, 0, -k / rc), at = (t) => { const z = S.find((g) => t >= g.a && t <= g.b); return z.f(t) * k; }, T = 't (ms)';
    const sc = (n, i) => pair({ yl: `v₁ (${u})`, tl: T, given: 1, segs: S, area: i }, { yl: 'vₒ (V)', tl: T, segs: W, show: n }, rcTxt(rc)), ci = opSc({ k: 'R', label: K(s.R) }, { k: 'C', label: `${q(s.C)} µF` });
    return { ask: `The capacitor is empty at t = 0. v₁ is ${s.segs.map((g) => `${q(g[2])} ${u} for ${q(g[1] - g[0])} ms`).join(', then ')}. Find vₒ.`, chk: W.map((g) => [`vo(${q(g.b)})`, g.end, sim(4, [{ k: 'V', a: 1, b: 0, v: at }, { k: 'R', a: 1, b: 2, v: s.R }, { k: 'C', a: 2, b: 3, v: s.C }, oa(3, 2)], s.segs[0][1] / 20, Math.round((g.b * 20) / s.segs[0][1]))[3]]), frames: build(ci, [
      ['LOOK', WO],
      ['SPOT', 'The capacitor is in the <b>feedback</b>, where R₂ normally is. The output collects the input over time: an <b>integrator</b>.', { on: ['b'], work: 'C in the feedback → integrates' }],
      ['v₋', 'The usual op-amp start: v₊ = 0, so v₋ = 0.', { on: ['m'], tag: { m: '0 V' }, work: 'v₋ = v₊ = 0' }],
      ['KCL', 'No current enters the op-amp, so the current of R₁ goes on into C. The voltage on C is 0 − vₒ, which is where the <b>minus</b> comes from.', { on: ['a', 'b'], flow: { a: [1, 'v₁/R'], b: [1, 'same i'] }, work: ['v₁/R = −C · dvₒ/dt', 'vₒ = vₒ(0) − (1/RC) × area of v₁'] }],
      ['R × C', `kΩ × µF gives ms. Calculate RC once and then forget R and C.`, { on: ['a', 'b'], work: `RC = ${q(s.R)} × ${q(s.C)} = ${q(rc)} ms` }],
      ...s.segs.map((g, i) => { const A = areaOf(g), pr = i ? W[i - 1].end : 0; return ['PLOT', A === 0 ? `Input 0: vₒ <b>holds</b> its value, ${V(W[i].end)}.` : `${i ? '' : `Area ${q(A)} ${u}·ms. `}${A > 0 ? 'Positive input: vₒ goes <b>down</b>' : 'Negative input: vₒ goes <b>up</b>'}, in a straight line, to ${V(W[i].end)}.`, { sc: sc(i + 1, i), work: A === 0 ? `vₒ stays ${V(W[i].end)}` : `vₒ(${q(g[1])}) = ${q(pr)} − (${q(g[2])} ${u} × ${q(g[1] - g[0])})/${q(rc)} = ${V(W[i].end)}` }]; }),
      ['PATTERN', 'Steps in, ramps out, upside down. The output never jumps, because it is the voltage of a capacitor.', { sc: sc(S.length), work: 'slope of vₒ = −v₁/(RC)' }]
    ]) };
  } });
  add('rcop', { id: 'diffr', name: 'The differentiator', src: 'SLIDES 48-50', pat: 'Differentiator: −RC × slope of the input', sets: [{ R: 1, C: 2, pts: [[0, 0], [5, 10], [10, 0]] }, { R: 5, C: 0.4, pts: [[0, 0], [2, 6], [4, 6], [8, -2]] }], make: (s) => {
    const rc = s.R * s.C, S = pwl(s.pts), m = S.map((g) => (g.f(g.b) - g.f(g.a)) / (g.b - g.a)), y = m.map((x) => -rc * x), W = S.map((g, i) => line(g.a, g.b, y[i], y[i])), T = 't (ms)', at = (t) => C.pwl(s.pts).at(t);
    const sc = (n, i) => pair({ yl: 'v₁ (V)', tl: T, given: 1, segs: S, band: i == null ? null : [S[i].a, S[i].b] }, { yl: 'vₒ (V)', tl: T, segs: W, show: n }, rcTxt(rc)), ci = opSc({ k: 'C', label: `${q(s.C)} µF` }, { k: 'R', label: K(s.R) });
    const run = (t) => { const h = 0.01, vv = sim(4, [{ k: 'V', a: 1, b: 0, v: (x) => at(x + h / 2) }, { k: 'C', a: 1, b: 2, v: s.C }, { k: 'R', a: 2, b: 3, v: s.R }, oa(3, 2)], h, Math.round(t / h)); return vv[3]; };
    return { ask: `v₁ goes through ${s.pts.map((x) => `${V(x[1])} at ${q(x[0])} ms`).join(', ')}, in straight lines. Find vₒ.`, chk: S.map((g, i) => [`piece ${i + 1}`, y[i], run((g.a + g.b) / 2)]), frames: build(ci, [
      ['LOOK', WO],
      ['SPOT', 'The capacitor is at the <b>input</b>. It only passes current while v₁ changes: a <b>differentiator</b>.', { on: ['a'], work: 'C at the input → differentiates' }],
      ['v₋', 'v₊ = 0, so v₋ = 0. The capacitor therefore has the full v₁ across it.', { on: ['m'], tag: { m: '0 V' }, work: 'v₋ = v₊ = 0' }],
      ['KCL', 'The capacitor current C·dv₁/dt goes on through R, from 0 V to vₒ.', { on: ['a', 'b'], flow: { a: [1, 'C·dv₁/dt'], b: [1, 'same i'] }, work: ['C · dv₁/dt = −vₒ/R', 'vₒ = −RC × slope of v₁'] }],
      ['R × C', 'One number for the whole circuit.', { on: ['a', 'b'], work: `RC = ${q(s.R)} × ${q(s.C)} = ${q(rc)} ms` }],
      ...S.map((g, i) => ['PLOT', m[i] === 0 ? 'Flat input: slope 0, output 0.' : `v₁ ${m[i] > 0 ? 'rises' : 'falls'} with ${q(m[i])} V/ms. The output is flat, with the <b>opposite</b> sign: ${V(y[i])}.`, { sc: sc(i + 1, i), work: `vₒ = −${q(rc)} × ${p(m[i])} = ${V(y[i])}` }]),
      ['PATTERN', 'Ramps in, steps out, upside down. A real one also gets a small resistor in series with C, because fast noise has very steep slopes.', { sc: sc(S.length), work: 'vₒ = −RC · dv₁/dt' }]
    ]) };
  } });
  add('rcop', { id: 'design', name: 'Design: an integral minus a voltage', src: 'SLIDE 58', pat: 'Design: one op-amp stage for each part', phases: ['LOOK', 'SPOT', 'BLOCKS', 'EQUATIONS', 'CHOOSE', 'CHECK', 'PATTERN'], sets: [{ a: 5, b: 2, C: 2, R4: 20, R1: 100 }, { a: 10, b: 4, C: 1, R4: 40, R1: 50 }], make: (s) => {
    const R3 = s.R4 / s.b, rc = (s.R1 * s.C) / 1000, R2 = s.R4 / (s.a * rc), t = 100, vo = (s.a * t) / 1000 - s.b;
    const sc = (o) => ({ w: 600, h: 278, items: [term(36, 110), lab(26, 134, 'v₁', 'start'), el('r1', { k: 'R', label: o.r1 || 'R₁' }, 40, 110, 130, 110), wire('m1', [130, 50], [130, 110], [170, 110]), dot(130, 110), el('c', { k: 'C', label: o.c || 'C' }, 130, 50, 262, 50), wire('o1', [262, 50], [262, 130]), wire('o1', [242, 130], [262, 130]), dot(262, 130), wire('p', [170, 150], [150, 150], [150, 176]), gnd('p', 150, 176), amp('op1', 170, 130),
      el('r2', { k: 'R', label: o.r2 || 'R₂' }, 262, 130, 372, 130), wire('m2', [372, 50], [372, 130], [410, 130]), dot(372, 130), el('r4', { k: 'R', label: o.r4 || 'R₄' }, 372, 50, 512, 50), wire('o', [512, 50], [512, 150]), wire('o', [482, 150], [546, 150]), dot(512, 150), term(550, 150), lab(560, 154, 'vₒ', 'start'), wire('p', [410, 170], [396, 170], [396, 196]), gnd('p', 396, 196), amp('op2', 410, 150),
      term(248, 230), lab(238, 254, 'v₂', 'start'), el('r3', { k: 'R', label: o.r3 || 'R₃' }, 252, 230, 372, 230), wire('m2', [372, 230], [372, 130])], tag: { o1: [290, 82], m2: [340, 82] }, flow: {} });
    const v = { c: `${q(s.C)} µF`, r4: K(s.R4), r3: K(R3), r1: K(s.R1), r2: K(R2) };
    return { ask: `Design a circuit with vₒ = ${q(s.a)}∫v₁ dt − ${q(s.b)}v₂, t in seconds.`, chk: [['vo at 100 ms, 1 V inputs', vo, designSim(s, R2, R3, t)], ['R2', R2, (s.R4 * 1e3) / (s.a * s.R1 * 1e3 * s.C * 1e-6) / 1e3]], frames: build(sc({}), [
      ['LOOK', 'Before you go on: read the equation. Which operations do you see?'],
      ['SPOT', 'An <b>integral</b> needs an integrator. Two terms joined together need an <b>adder</b>. Both circuits invert, so count the minus signs.', { on: ['op1', 'op2'], work: ['∫ → integrator', 'two terms → inverting adder'] }],
      ['BLOCKS', 'The term with v₁ must be positive: integrator (−), then adder (−), gives plus.', { on: ['r1', 'c', 'op1'], work: 'v₁ passes two stages: (−)(−) = +' }],
      ['BLOCKS', 'The term with v₂ must be negative, so it goes only through the adder.', { on: ['r3', 'r4', 'op2'], work: 'v₂ passes one stage: −' }],
      ['EQUATIONS', 'Write what the circuit does and compare it with what you want, term by term.', { on: ['r1', 'r2', 'c', 'r4', 'r3'], work: ['vₒ = R₄/(R₁R₂C) ∫v₁ dt − (R₄/R₃) v₂', `R₄/(R₁R₂C) = ${q(s.a)}`, `R₄/R₃ = ${q(s.b)}`] }],
      ['CHOOSE', 'Two equations, five unknowns: <b>three values are yours</b>. Take normal sizes: C around 1 µF, resistors of 10 to 100 kΩ.', { sc: sc({ c: v.c, r4: v.r4, r1: v.r1 }), on: ['c', 'r4', 'r1'], work: `choose C = ${v.c}, R₄ = ${v.r4}, R₁ = ${v.r1}` }],
      ['CHOOSE', `The equations give the other two. Here R₁C = ${q(rc)} s.`, { sc: sc(v), on: ['r3', 'r2'], work: [`R₃ = ${q(s.R4)}/${q(s.b)} = ${v.r3}`, `R₂ = ${q(s.R4)}/(${q(s.a)} × ${q(rc)}) = ${v.r2}`] }],
      ['CHECK', `Test it with both inputs at 1 V for 0.1 s.`, { ok: ['r1', 'r2', 'r3', 'r4', 'c'], work: `vₒ = ${q(s.a)} × 0.1 − ${q(s.b)} × 1 = ${V(vo)}` }],
      ['PATTERN', 'One stage for each operation. Fix the signs first, then compare the factors, then choose the values.', { work: 'signs → factors → values' }]
    ]) };
  } });
  /* the whole design circuit, stepped in time with both inputs at 1 V */
  function designSim(s, R2, R3, t) {
    return sim(7, [{ k: 'V', a: 1, b: 0, v: 1 }, { k: 'R', a: 1, b: 2, v: s.R1 }, { k: 'C', a: 2, b: 3, v: s.C }, oa(3, 2), { k: 'R', a: 3, b: 4, v: R2 }, { k: 'V', a: 5, b: 0, v: 1 }, { k: 'R', a: 5, b: 4, v: R3 }, { k: 'R', a: 4, b: 6, v: s.R4 }, oa(6, 4)], t / 50, 50)[6];
  }

  pack.demos.push(...D);
  pack.demoGroups.push(...G.map(([id, unit, name, tell]) => ({ id, unit, name, tell, phases: PH[id] })));
  Object.assign(pack.demoQuiz, { c6a: 'What do you do first?', c6b: 'What do you do first?' });
})();
