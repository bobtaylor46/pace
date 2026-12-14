/* EXAMLAB // EEC KIT: circuit solver and circuit drawings for the Electric Circuits pack.
 * Units used everywhere: kΩ, V, mA (so V = mA · kΩ), mW (= V · mA), µF, mH, ms.
 *
 * Ladders. Most class circuits are ladders: a top rail, a ground rail, and items from left to right.
 *   { at: 'shunt', parts: [part, ...] }   one branch from the top rail down to ground (parts stacked top → bottom)
 *   { at: 'series', ...part }             one element on the top rail
 *   { at: 'in', label } / { at: 'out', label }   open terminals on the left / right
 * A part: { k: 'R'|'V'|'I'|'E'|'G'|'C'|'L'|'W', v: value, id, label, note, pol, dir, ctrl, gain }
 *   V: + on top (shunt) or on the left (series); pol: -1 flips it.
 *   I: dir 'up'/'down' (shunt) or 'right'/'left' (series): the way the current flows through the source.
 *   E: dependent voltage source = gain · control. G: dependent current source = gain · control.
 *   ctrl: { i: id } the current through part id (down for shunt, right for series), or { v: id } the voltage across it.
 * Kill: ladderNet(items, { kill: true, keep: id }) sets every independent source to zero except part id.
 * EEC.solve(net) is a plain modified nodal analysis; EEC.ladder* turn a ladder into a netlist and draw it. */
(function () {
  'use strict';
  const EK = window.EK, esc = EK.esc;
  const E = {};

  /* ── numbers ── */
  const sig = (x, n) => { if (!isFinite(x)) return String(x); if (Math.abs(x) < 1e-9) return '0'; const p = Math.pow(10, (n || 3) - 1 - Math.floor(Math.log10(Math.abs(x)))); return String(Math.round(x * p) / p); };
  E.num = (x, n) => { let s = sig(x, n); if (s.includes('e')) s = String(+(+s).toPrecision(n || 3)); return s.replace('-', '−'); };
  E.u = (x, unit, n) => `${E.num(x, n)} ${unit}`;
  E.V = (x) => E.u(x, 'V'); E.mA = (x) => E.u(x, 'mA'); E.k = (x) => E.u(x, 'kΩ'); E.mW = (x) => E.u(x, 'mW');
  E.same = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
  /* nice fraction text for small denominators: 10/7 → "10/7 ≈ 1.43" */
  E.frac = (x) => { for (let q = 1; q <= 12; q++) { const p = Math.round(x * q); if (Math.abs(p / q - x) < 1e-9) return q === 1 ? E.num(x) : `${p}/${q}`.replace('-', '−'); } return E.num(x); };

  /* ── modified nodal analysis ──
   net: { n: number of nodes (0 = ground), els: [{ k, a, b, v, c, d, gain }] }
     R a-b; V: v(a) − v(b) = v; I: v mA flows through the source from a to b;
     E: v(a) − v(b) = gain · (v(c) − v(d)); G: gain · (v(c) − v(d)) flows through the source from a to b.
   returns { v: [node voltages], j: { index of V/E element: current through it from a to b } } */
  E.solve = (net) => {
    const N = net.n - 1, vs = net.els.map((e, i) => ((e.k === 'V' || e.k === 'E') ? i : -1)).filter((i) => i >= 0);
    const M = N + vs.length, A = Array.from({ length: M }, () => new Array(M).fill(0)), z = new Array(M).fill(0);
    const ix = (node) => node - 1; // ground has no row
    const add = (r, c, x) => { if (r >= 0 && c >= 0) A[r][c] += x; };
    net.els.forEach((e, i) => {
      const a = ix(e.a), b = ix(e.b);
      if (e.k === 'R') { const g = 1 / e.v; add(a, a, g); add(b, b, g); add(a, b, -g); add(b, a, -g); }
      else if (e.k === 'I') { if (a >= 0) z[a] -= e.v; if (b >= 0) z[b] += e.v; }
      else if (e.k === 'G') { const c = ix(e.c), d = ix(e.d), g = e.gain; add(a, c, g); add(a, d, -g); add(b, c, -g); add(b, d, g); }
      else {
        const k = N + vs.indexOf(i);
        add(a, k, 1); add(b, k, -1); add(k, a, 1); add(k, b, -1);
        if (e.k === 'V') z[k] = e.v; else { add(k, ix(e.c), -e.gain); add(k, ix(e.d), e.gain); }
      }
    });
    // Gaussian elimination with partial pivoting
    for (let col = 0; col < M; col++) {
      let p = col; for (let r = col + 1; r < M; r++) if (Math.abs(A[r][col]) > Math.abs(A[p][col])) p = r;
      if (Math.abs(A[p][col]) < 1e-12) throw new Error('singular circuit');
      [A[col], A[p]] = [A[p], A[col]]; [z[col], z[p]] = [z[p], z[col]];
      for (let r = 0; r < M; r++) if (r !== col) { const f = A[r][col] / A[col][col]; if (f) { for (let c2 = col; c2 < M; c2++) A[r][c2] -= f * A[col][c2]; z[r] -= f * z[col]; } }
    }
    const x = z.map((zz, r) => zz / A[r][r]);
    const v = [0].concat(x.slice(0, N)), j = {};
    vs.forEach((i, m) => { j[i] = x[N + m]; });
    return { v, j };
  };

  /* ── ladder → netlist ── */
  E.ladderNet = (items, opt) => {
    const o = opt || {};
    let node = 1, n = 2;
    const els = [], where = {}; // id → { a, b, R }
    const ctrlOf = (p) => p.ctrl;
    const late = []; // dependent sources wait until every id has its nodes
    const put = (p, a, b, flip) => {
      const k = p.k;
      if (k === 'R') { els.push({ k: 'R', a, b, v: p.v }); if (p.id) where[p.id] = { a, b, R: p.v }; }
      else if (k === 'W' || k === 'L') { els.push({ k: 'V', a, b, v: 0 }); if (p.id) where[p.id] = { a, b, w: els.length - 1 }; } // L is a short in DC
      else if (k === 'C') { if (p.id) where[p.id] = { a, b }; } // C is open in DC
      else if (k === 'V') { const pol = (p.pol || 1) * (o.kill && (p.id == null || p.id !== o.keep) ? 0 : 1); els.push({ k: 'V', a, b, v: pol * p.v, src: p.id }); if (p.id) where[p.id] = { a, b, w: els.length - 1 }; }
      else if (k === 'I') {
        const fwd = flip ? p.dir === 'down' : p.dir !== 'left'; // fwd: current runs a → b (a = top / left)
        const val = o.kill && (p.id == null || p.id !== o.keep) ? 0 : p.v;
        els.push({ k: 'I', a: fwd ? a : b, b: fwd ? b : a, v: val });
        if (p.id) where[p.id] = { a, b };
      } else if (k === 'E' || k === 'G') { late.push({ p, a, b, flip }); if (p.id) where[p.id] = { a, b }; }
    };
    items.forEach((it) => {
      if (it.at === 'series') { const nb = n++; put(it, node, nb, false); node = nb; }
      else if (it.at === 'shunt') {
        let top = node;
        it.parts.forEach((p, i) => { const last = i === it.parts.length - 1, bot = last ? 0 : n++; put(p, top, bot, true); top = bot; });
      }
    });
    late.forEach(({ p, a, b, flip }) => {
      const c = ctrlOf(p), w = where[c.i || c.v];
      let gain = p.gain;
      if (c.i) gain = gain / w.R; // current through a resistor = voltage across it / R
      if (p.k === 'E') els.push((p.pol || 1) < 0 ? { k: 'E', a: b, b: a, c: w.a, d: w.b, gain } : { k: 'E', a, b, c: w.a, d: w.b, gain });
      else { const up = flip ? p.dir === 'down' : p.dir !== 'left'; els.push({ k: 'G', a: up ? a : b, b: up ? b : a, c: w.a, d: w.b, gain }); }
    });
    return { n, els, out: node, where };
  };
  /* Run a ladder: what the terminals see. mode 'open' (nothing across the output), 'short' (a wire across it),
     'load' (opt.load kΩ across it), 'test' (1 mA pushed into the output, sources killed when opt.kill). */
  E.ladderRun = (items, mode, opt) => {
    const o = opt || {}, net = E.ladderNet(items, o), els = net.els.slice();
    if (mode === 'short') els.push({ k: 'V', a: net.out, b: 0, v: 0, probe: 1 });
    if (mode === 'load') els.push({ k: 'R', a: net.out, b: 0, v: o.load });
    if (mode === 'test') els.push({ k: 'I', a: 0, b: net.out, v: 1 });
    const r = E.solve({ n: net.n, els });
    const res = { vout: r.v[net.out], v: r.v, net };
    if (mode === 'short') res.isc = r.j[els.length - 1]; // current from the output node through the wire to ground
    res.vAcross = (id) => { const w = net.where[id]; return r.v[w.a] - r.v[w.b]; };
    res.iThrough = (id) => { const w = net.where[id]; if (w.R != null) return (r.v[w.a] - r.v[w.b]) / w.R; return r.j[w.w]; };
    return res;
  };
  E.thevenin = (items) => {
    const voc = E.ladderRun(items, 'open').vout, sc = E.ladderRun(items, 'short').isc;
    let rth = Math.abs(sc) > 1e-9 ? voc / sc : E.ladderRun(items, 'test', { kill: true }).vout;
    if (Math.abs(voc) < 1e-9) rth = E.ladderRun(items, 'test', { kill: true }).vout;
    return { voc, isc: sc, rth };
  };
  /* Equivalent C, L or R of a source-free ladder seen from its left terminals (series items and shunts). */
  E.ladderEq = (items, kind) => {
    const par = kind === 'C' ? (a, b) => a + b : (a, b) => (a * b) / (a + b);
    const ser = kind === 'C' ? (a, b) => (a * b) / (a + b) : (a, b) => a + b;
    let z = null;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.at === 'shunt') { const b = it.parts.map((p) => p.v).reduce(ser); z = z == null ? b : par(z, b); }
      else if (it.at === 'series' && z != null) z = ser(z, it.v);
    }
    return z;
  };

  /* ── drawing ── */
  const T = (x, y, s, cls, anchor) => `<text class="ek-ct ${cls || ''}" x="${x}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
  const Lw = (x1, y1, x2, y2, cls) => `<line class="ek-cw ${cls || ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const dot = (x, y) => `<circle class="ek-cdot" cx="${x}" cy="${y}" r="2.6"/>`;
  const term = (x, y) => `<circle class="ek-cterm" cx="${x}" cy="${y}" r="4"/>`;
  /* One element between (x1,y1) and (x2,y2), drawn on a straight line (horizontal or vertical). */
  const elem = (p, x1, y1, x2, y2, cls) => {
    const vert = x1 === x2, L = vert ? y2 - y1 : x2 - x1, mid = L / 2, body = Math.min(40, L - 12);
    const s0 = mid - body / 2, s1 = mid + body / 2;
    const P = (t, off) => (vert ? [x1 + (off || 0), y1 + t] : [x1 + t, y1 - (off || 0)]); // along, across (across: right of vertical / above horizontal)
    const pt = (t, off) => P(t, off).map((q) => q.toFixed(1)).join(',');
    let g = '';
    const lead = () => { const [a, b] = P(0), [c, d] = P(s0), [e, f] = P(s1), [g2, h] = P(L); return Lw(a, b, c, d) + Lw(e, f, g2, h); };
    const k = p.k, c = cls || '';
    if (k === 'W') g = Lw(x1, y1, x2, y2);
    else if (k === 'open') g = '';
    else if (k === 'R') { let pts = [pt(s0)]; for (let i = 1; i <= 6; i++) pts.push(pt(s0 + (body * (i - 0.5)) / 6, i % 2 ? 6 : -6)); pts.push(pt(s1)); g = lead() + `<polyline class="ek-cw" points="${pts.join(' ')}"/>`; }
    else if (k === 'C') { const m0 = mid - 4, m1 = mid + 4; const [a, b] = P(0), [c1, d1] = P(m0), [e, f] = P(m1), [g2, h] = P(L); g = Lw(a, b, c1, d1) + Lw(e, f, g2, h); const pl = (t) => { const [u1, w1] = P(t, -12), [u2, w2] = P(t, 12); return Lw(u1, w1, u2, w2, 'ek-plate'); }; g += pl(m0) + pl(m1); }
    else if (k === 'L') { g = lead(); let dpath = `M${pt(s0)}`; const n = 4, w = body / n; for (let i = 0; i < n; i++) { const a = s0 + i * w; dpath += ` C${pt(a, 9)} ${pt(a + w, 9)} ${pt(a + w)}`; } g += `<path class="ek-cw" d="${dpath}" fill="none"/>`; }
    else {
      const r = 13, [cx, cy] = P(mid), [a, b] = P(0), [c1, d1] = P(mid - r), [e, f] = P(mid + r), [g2, h] = P(L);
      g = Lw(a, b, c1, d1) + Lw(e, f, g2, h);
      const dia = k === 'E' || k === 'G';
      g += dia ? `<polygon class="ek-csrc" points="${cx},${cy - r - 2} ${cx + r + 2},${cy} ${cx},${cy + r + 2} ${cx - r - 2},${cy}"/>` : `<circle class="ek-csrc" cx="${cx}" cy="${cy}" r="${r}"/>`;
      if (k === 'V' || k === 'E') {
        const flip = (p.pol || 1) < 0, [px, py] = P(mid + (flip ? 6 : -6)), [mx, my] = P(mid + (flip ? -6 : 6));
        g += `<text class="ek-cpm" x="${px}" y="${py + 4}">+</text><text class="ek-cpm" x="${mx}" y="${my + 4}">−</text>`;
      } else {
        const fwd = vert ? p.dir === 'down' : p.dir !== 'left';
        const [ax, ay] = P(mid + (fwd ? -7 : 7)), [bx, by] = P(mid + (fwd ? 7 : -7));
        const hx = bx - ax, hy = by - ay, hl = Math.hypot(hx, hy) || 1, ux = hx / hl, uy = hy / hl;
        g += Lw(ax, ay, bx, by, 'ek-carrow') + `<polygon class="ek-carrowhead" points="${bx},${by} ${(bx - ux * 5 - uy * 4).toFixed(1)},${(by - uy * 5 + ux * 4).toFixed(1)} ${(bx - ux * 5 + uy * 4).toFixed(1)},${(by - uy * 5 - ux * 4).toFixed(1)}"/>`;
      }
    }
    // labels: value beside the element, note on the other side
    let lab = '';
    const [lx, ly] = P(mid, vert ? 18 : 16);
    if (p.label) lab += vert ? T(lx, ly + 4, p.label, 'ek-clab', 'start') : T(lx, ly - 2, p.label, 'ek-clab', 'middle');
    if (p.note) { const [nx, ny] = P(mid, vert ? -18 : -18); lab += vert ? T(nx, ny + 4, p.note, 'ek-cnote', 'end') : T(nx, ny + 12, p.note, 'ek-cnote', 'middle'); }
    return `<g class="ek-ce ${c}">${g}${lab}</g>`;
  };
  E.elem = elem;

  /* Draw a ladder. opt.st { index: class } marks items (cur, dim, ok, off); opt.h height. */
  E.ladderSvg = (items, opt) => {
    const o = opt || {}, st = o.st || {}, top = 34, H = o.h || 190, bot = H - 26, SH = 76, SE = 96;
    let x = items[0].at === 'in' ? 70 : 30, g = '', rails = '', first = null, last = x;
    items.forEach((it, i) => {
      const cls = st[i] || it.cls || '';
      if (it.at === 'in') {
        g += term(x, top) + term(x, bot) + T(x - 6, (top + bot) / 2 + 4, it.label || '', 'ek-clab', 'end');
        rails += Lw(x, top, x + 16, top);
        first = x; x += 16; last = x;
      } else if (it.at === 'out') {
        const tx = x + 34;
        rails += Lw(x, top, tx, top) + Lw(x, bot, tx, bot);
        g += term(tx, top) + term(tx, bot);
        if (it.ab) g += T(tx, top - 9, 'a', 'ek-clab', 'middle') + T(tx, bot + 18, 'b', 'ek-clab', 'middle');
        g += T(tx, (top + bot) / 2 - 14, '+', 'ek-cpm2', 'middle') + T(tx + 10, (top + bot) / 2 + 5, it.label || '', 'ek-clab', 'start') + T(tx, (top + bot) / 2 + 26, '−', 'ek-cpm2', 'middle');
        x = tx; last = tx;
      } else if (it.at === 'shunt') {
        const cx = x + SH / 2, n = it.parts.length, seg = (bot - top) / n;
        if (first == null) first = cx; else rails += Lw(x, top, cx, top);
        it.parts.forEach((p, k) => { g += elem(p, cx, top + k * seg, cx, top + (k + 1) * seg, cls); });
        const end = i === items.length - 1;
        if (!end) rails += Lw(cx, top, x + SH, top);
        if (i > 0 && !end) g += dot(cx, top) + dot(cx, bot);
        x = end ? cx : x + SH; last = x;
      } else {
        if (first == null) first = x;
        g += elem(it, x, top, x + SE, top, cls);
        x += SE; last = x;
      }
    });
    rails += Lw(first, bot, last, bot);
    const W = last + (items[items.length - 1].at === 'out' ? 70 : 60);
    const gx = first + (last - first) / 2;
    const gnd = o.ground === false ? '' : Lw(gx, bot, gx, bot + 6) + Lw(gx - 9, bot + 6, gx + 9, bot + 6) + Lw(gx - 5.5, bot + 10, gx + 5.5, bot + 10) + Lw(gx - 2, bot + 14, gx + 2, bot + 14);
    return `<svg class="ek-svg ek-ckt" viewBox="0 0 ${W} ${H + 2}" style="max-width:${Math.round(W * 1.2)}px" role="img" aria-label="circuit">${rails}${gnd}${g}</svg>`;
  };

  /* Op-amp circuits. type: inv, noninv, follower, diff, integ, diffr; v: labels { R1, R2, R3, R4, C, vin, v1, v2, load, off, sup, out } */
  E.opampSvg = (type, v, opt) => {
    const o = opt || {}, st = o.st || {}, L = v || {};
    const W = 400, H = 226;
    const tx0 = 210, tTop = 62, tBot = 138, tx1 = 282, yN = 80, yP = 120, yO = 100;
    let g = `<polygon class="ek-opamp ${st.amp || ''}" points="${tx0},${tTop} ${tx0},${tBot} ${tx1},${yO}"/>`;
    g += T(tx0 + 7, yN + 5, '−', 'ek-cpm2', 'start') + T(tx0 + 7, yP + 5, '+', 'ek-cpm2', 'start');
    if (L.sup) g += T(tx0 + 30, tTop + 2, L.sup, 'ek-cnote', 'start');
    const out = 350, gnd = (x, y) => Lw(x, y, x, y + 8) + Lw(x - 9, y + 8, x + 9, y + 8) + Lw(x - 5.5, y + 12, x + 5.5, y + 12) + Lw(x - 2, y + 16, x + 2, y + 16);
    g += Lw(tx1, yO, out, yO) + term(out, yO) + T(out + 8, yO + 4, L.out || 'vo', 'ek-clab', 'start');
    const inTerm = (y, lab) => term(30, y) + T(24, y + 22, lab, 'ek-clab', 'start');
    const fb = (p) => elem(p, 160, 30, 316, 30, st.fb) + Lw(160, 30, 160, yN) + Lw(316, 30, 316, yO) + dot(316, yO) + dot(160, yN);
    const R = (lab, cls) => ({ k: 'R', label: lab, cls });
    if (type === 'inv' || type === 'integ' || type === 'diffr') {
      g += inTerm(yN, L.vin || 'vs');
      g += elem(type === 'diffr' ? { k: 'C', label: L.C } : R(L.R1), 34, yN, 160, yN, st.in) + Lw(160, yN, tx0, yN);
      g += fb(type === 'integ' ? { k: 'C', label: L.C } : R(L.R2));
      g += Lw(tx0, yP, 186, yP) + Lw(186, yP, 186, 150) + gnd(186, 150);
    } else if (type === 'follower') {
      g += inTerm(yP, L.vin || 'vs') + Lw(34, yP, tx0, yP);
      g += Lw(160, 30, 316, 30) + Lw(160, 30, 160, yN) + Lw(316, 30, 316, yO) + dot(316, yO) + Lw(160, yN, tx0, yN);
    } else if (type === 'noninv') {
      const yi = L.off ? 196 : 184;
      g += inTerm(yi, L.vin || 'vs') + Lw(34, yi, 190, yi) + Lw(190, yi, 190, yP) + Lw(190, yP, tx0, yP);
      g += fb(R(L.R2)) + Lw(160, yN, tx0, yN) + Lw(160, yN, 110, yN) + dot(160, yN);
      if (L.off) g += elem(R(L.R1), 110, yN, 110, 130, st.r1) + elem({ k: 'V', label: L.off }, 110, 130, 110, 164, st.off) + gnd(110, 164);
      else g += elem(R(L.R1), 110, yN, 110, 146, st.r1) + gnd(110, 146);
    } else if (type === 'diff') {
      g += inTerm(yN, L.v1 || 'v1') + elem(R(L.R1), 34, yN, 160, yN, st.in) + Lw(160, yN, tx0, yN) + fb(R(L.R2));
      g += inTerm(150, L.v2 || 'v2') + elem(R(L.R3), 34, 150, 150, 150, st.in2) + Lw(150, 150, 190, 150) + Lw(190, 150, 190, yP) + Lw(190, yP, tx0, yP) + dot(190, 150);
      g += elem(R(L.R4), 190, 150, 190, 196, st.r4) + gnd(190, 196);
    }
    if (L.load) { g += dot(330, yO) + elem({ k: 'R', label: L.load, note: L.loadNote }, 330, yO, 330, 186, st.load) + gnd(330, 186); }
    return `<svg class="ek-svg ek-ckt" viewBox="0 0 ${W} ${H}" style="max-width:460px" role="img" aria-label="op-amp circuit">${g}</svg>`;
  };

  /* Piecewise-linear plot. pts [[t, y], ...] (repeat a t for a jump). opt: xl, yl labels, xt/yt tick values, h. */
  E.waveSvg = (pts, opt) => {
    const o = opt || {}, W = o.w || 400, H = o.h || 200, L = 46, Rm = 18, Tp = 16, B = 30;
    const ts = pts.map((p) => p[0]), ys = pts.map((p) => p[1]).concat(o.series ? o.series.flatMap((s) => s.map((p) => p[1])) : []);
    const t0 = Math.min(0, ...ts), t1 = Math.max(...ts) * (o.xpad || 1.08);
    let y0 = Math.min(0, ...ys), y1 = Math.max(0, ...ys); if (y1 === y0) y1 = y0 + 1; const span = y1 - y0; y0 -= span * 0.08; y1 += span * 0.12;
    const X = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - Rm), Y = (y) => Tp + ((y1 - y) / (y1 - y0)) * (H - Tp - B);
    let g = Lw(L, Y(0), W - Rm + 6, Y(0), 'ek-axis') + Lw(X(0), Tp - 6, X(0), H - B + 6, 'ek-axis');
    const xt = o.xt || [...new Set(ts.filter((t) => t > 0))], yt = o.yt || [...new Set(pts.map((p) => p[1]).filter((y) => Math.abs(y) > 1e-9))];
    xt.forEach((t) => { g += Lw(X(t), Y(0) - 3, X(t), Y(0) + 3, 'ek-axis') + T(X(t), Y(0) + (o.tickBelow === false ? -6 : 14), E.num(t), 'ek-tick', 'middle'); if (o.grid !== false) g += Lw(X(t), Tp, X(t), H - B, 'ek-gridl'); });
    yt.forEach((y) => { g += Lw(X(0) - 3, Y(y), X(0) + 3, Y(y), 'ek-axis') + T(X(0) - 6, Y(y) + 4, E.num(y), 'ek-tick', 'end') + Lw(X(0), Y(y), W - Rm, Y(y), 'ek-gridl'); });
    const line = (pp, cls) => `<polyline class="ek-wave ${cls || ''}" points="${pp.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')}"/>`;
    g += line(pts, o.cls);
    (o.series || []).forEach((s, k) => { g += line(s, 'alt' + k); });
    if (o.mark) o.mark.forEach((m) => { g += `<circle class="ek-wmark" cx="${X(m[0]).toFixed(1)}" cy="${Y(m[1]).toFixed(1)}" r="4"/>` + (m[2] ? T(X(m[0]) + 6, Y(m[1]) - 6, m[2], 'ek-cnote', 'start') : ''); });
    if (o.band) g = `<rect class="ek-wband" x="${X(o.band[0]).toFixed(1)}" y="${Tp}" width="${(X(o.band[1]) - X(o.band[0])).toFixed(1)}" height="${H - Tp - B}"/>` + g;
    g += T(W - Rm, Y(0) - 6, o.xl || 't (ms)', 'ek-tick', 'end') + T(X(0) + 6, Tp + 2, o.yl || '', 'ek-tick', 'start');
    return `<svg class="ek-svg ek-ckt" viewBox="0 0 ${W} ${H}" style="max-width:440px" role="img" aria-label="graph">${g}</svg>`;
  };

  /* Exact values of a piecewise-linear wave: value at t, slope at t, area 0..t. pts as in waveSvg, starting at t = 0. */
  E.pwl = (pts) => {
    const at = (t) => { for (let i = pts.length - 1; i > 0; i--) { const [ta, ya] = pts[i - 1], [tb, yb] = pts[i]; if (t >= ta && t <= tb && tb > ta) return ya + ((yb - ya) * (t - ta)) / (tb - ta); } return t >= pts[pts.length - 1][0] ? pts[pts.length - 1][1] : pts[0][1]; };
    const slope = (t) => { for (let i = 1; i < pts.length; i++) { const [ta, ya] = pts[i - 1], [tb, yb] = pts[i]; if (t > ta && t < tb) return (yb - ya) / (tb - ta); } return 0; };
    const area = (t) => { let s = 0; for (let i = 1; i < pts.length; i++) { const [ta, ya] = pts[i - 1], [tb, yb] = pts[i]; if (tb <= ta) continue; if (t <= ta) break; const te = Math.min(t, tb), ye = ya + ((yb - ya) * (te - ta)) / (tb - ta); s += ((ya + ye) / 2) * (te - ta); } return s; };
    return { at, slope, area };
  };

  window.EEC = E;
})();
