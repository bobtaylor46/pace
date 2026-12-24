/* EXAMLAB // ELECTRIC CIRCUITS · CH4 PATTERN DEMOS: solved op-amp problems, one routine for all of them.
 * Circuits are laid out the way the class slides draw them (Ch4, 2026), because the point is to recognise the drawing.
 * pack.demos = [{ id, unit, group, name, pat, src, sets, make(set) }]; the player is in js/engine.js.
 *   pack.demoGroups = [{ id, unit, name, tell, phases }]: a family of demos and the steps they all follow (a demo may override phases).
 *   make(set) → { ask, frames: [{ phase, note, work: [lines so far], fig }], ans, net, out }
 *   ans is the hand-worked number; net + out let tools/check-eec.mjs solve the same circuit independently.
 * Every demo walks the same phases in the same order (PHASES), so the routine itself becomes the habit.
 * Units: kΩ, V, mA unless a set says otherwise. */
(function () {
  'use strict';
  const C = window.EEC, { num } = C, esc = window.EK.esc;
  const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'eec');
  if (!pack) return;
  const PHASES = ['LOOK', 'SPOT', 'v₊', 'v₋', 'KCL', 'SOLVE', 'PATTERN'];

  /* Unicode subscripts are too small to read on a drawing, so they become real ones: <tspan> in SVG text, <sub> in HTML. */
  const SUBS = { '₊': '+', '₋': '−', 'ₛ': 's', 'ₒ': 'o', 'ₐ': 'a', 'ᵢ': 'i', 'ₙ': 'n', 'ₓ': 'x', '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4' };
  const subs = (s, a, b) => s.replace(new RegExp(`[${Object.keys(SUBS).join('')}]+`, 'g'), (m) => a + [...m].map((c) => SUBS[c]).join('') + b);
  const svgSub = (s) => { const a = '<tspan class="ek-sub" dy="3.5">', b = '</tspan><tspan dy="-3.5">&#8203;</tspan>'; return subs(s, a, b).replace(/_([A-Za-z0-9]+)/g, a + '$1' + b); };

  /* ── drawing ── */
  const txt = (x, y, s, cls, a) => `<text class="ek-ct ${cls}" x="${x}" y="${y}" text-anchor="${a || 'middle'}">${esc(s)}</text>`;
  const ln = (x1, y1, x2, y2) => `<line class="ek-cw" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  /* scene items (each returns a function of the item's state class) */
  const el = (id, p, x1, y1, x2, y2) => ({ id, d: (c) => C.elem(p, x1, y1, x2, y2, c) });
  const wire = (id, ...pts) => ({ id, d: (c) => `<g class="ek-ce ${c}"><polyline class="ek-cw" points="${pts.map((p) => p.join(',')).join(' ')}"/></g>` });
  const gnd = (id, x, y) => ({ id, d: (c) => `<g class="ek-ce ${c}">${ln(x, y, x, y + 8)}${ln(x - 9, y + 8, x + 9, y + 8)}${ln(x - 5.5, y + 12, x + 5.5, y + 12)}${ln(x - 2, y + 16, x + 2, y + 16)}</g>` });
  const dot = (x, y) => ({ d: () => `<circle class="ek-cdot" cx="${x}" cy="${y}" r="3"/>` });
  const term = (x, y) => ({ d: () => `<circle class="ek-cterm" cx="${x}" cy="${y}" r="4"/>` });
  const lab = (x, y, s, a) => ({ d: () => txt(x, y, s, 'ek-clab', a) });
  /* op-amp: inputs at (x, y ∓ 20), output at (x + 72, y) */
  const amp = (id, x, y, plusTop, sup) => ({ id, d: (c) => `<polygon class="ek-opamp ${c}" points="${x},${y - 38} ${x},${y + 38} ${x + 72},${y}"/>${txt(x + 7, y - 15, plusTop ? '+' : '−', 'ek-cpm2', 'start')}${txt(x + 7, y + 25, plusTop ? '−' : '+', 'ek-cpm2', 'start')}${sup ? txt(x + 34, y - 30, `±${num(sup)} V`, 'ek-cnote', 'start') : ''}` });
  const badge = (x, y, s, fresh) => { const w = s.length * 7.3 + 12; return `<g class="ek-tagb ${fresh ? 'new' : ''}"><rect x="${(x - w / 2).toFixed(1)}" y="${y - 10}" width="${w.toFixed(1)}" height="20"/>${txt(x, y + 4, s, '')}</g>`; };
  /* a current arrow on its reference path; a negative value turns the arrow round, so arrows always show the real direction */
  const arrow = (f, v, s, fresh) => {
    let [x1, y1, x2, y2] = f.p; if (v < 0) [x1, y1, x2, y2] = [x2, y2, x1, y1];
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = (a, b) => `${(x2 - ux * a + uy * b).toFixed(1)},${(y2 - uy * a - ux * b).toFixed(1)}`;
    return `<g class="ek-flow ${fresh ? 'new' : ''}">${Math.abs(v) < 1e-9 ? '' : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polygon points="${x2},${y2} ${h(7, 4.5)} ${h(7, -4.5)}"/>`}${txt(f.t[0], f.t[1], s, '', f.t[2])}</g>`;
  };
  const drawScene = (sc, on, ok, tags, flows, k) => {
    const g = sc.items.map((it) => it.d(it.id && ok.includes(it.id) ? 'ok' : it.id && on.includes(it.id) ? 'cur' : '')).join('');
    const f = Object.entries(flows).map(([id, [v, s, at]]) => (sc.flow[id] ? arrow(sc.flow[id], v, s, at === k) : '')).join('');
    const t = Object.entries(tags).map(([id, [s, at]]) => (sc.tag[id] ? badge(sc.tag[id][0], sc.tag[id][1], s, at === k) : '')).join('');
    return `<svg class="ek-svg ek-ckt ek-demo" viewBox="0 0 ${sc.w} ${sc.h}" role="img" aria-label="op-amp circuit">${g}${f}${t}</svg>`;
  };
  /* steps: [phase, note, { work, on, ok, tag, flow, sc, fig }]. Working, voltages and currents stay on the drawing once found. */
  const build = (scene, steps) => {
    let sc = scene; const work = [], tags = {}, flows = {};
    return steps.map(([phase, note, o], k) => {
      const s = o || {};
      if (s.sc) { sc = s.sc; Object.keys(tags).forEach((t) => delete tags[t]); Object.keys(flows).forEach((t) => delete flows[t]); }
      [].concat(s.work || []).forEach((w) => work.push(w));
      Object.entries(s.tag || {}).forEach(([id, v]) => { tags[id] = [v, k]; });
      Object.entries(s.flow || {}).forEach(([id, [v, l]]) => { flows[id] = [v, l, k]; });
      return { phase, note, work: work.slice(), fresh: [].concat(s.work || []).length, fig: svgSub(drawScene(sc, s.on || [], s.ok || [], tags, flows, k) + (s.fig || '')) };
    });
  };

  /* ── numbers ── */
  const V = (x) => `${num(x)} V`, mA = (x) => `${num(x)} mA`, K = (x) => `${num(x)} kΩ`;
  const fi = (x) => [x, `${num(Math.abs(x))} mA`];
  const p = (x) => (x < 0 ? `(${num(x)})` : num(x)); // brackets round a negative number inside a sum
  const R = (label, note) => ({ k: 'R', label, note }), Vs = (label) => ({ k: 'V', label });
  /* netlists for the checker: an ideal op-amp is a source with an enormous gain */
  const oa = (out, plus, minus) => ({ k: 'E', a: out, b: 0, c: plus, d: minus, gain: 1e10 });
  const r = (a, b, v) => ({ k: 'R', a, b, v }), src = (a, v) => ({ k: 'V', a, b: 0, v });

  /* ═════ SCENES (drawn as on the slides) ═════ */
  const S = {};
  S.inv = (q) => ({
    w: 510, h: 228,
    items: [term(40, 100), lab(24, 124, q.vin, 'start'), el('R1', R(q.R1), 44, 100, 190, 100), wire('m', [190, 40], [190, 100], [250, 100]), dot(190, 100),
      el('R2', R(q.R2), 190, 40, 370, 40), wire('o', [370, 40], [370, 120]), wire('o', [322, 120], [436, 120]), dot(370, 120), term(440, 120), lab(452, 124, 'vₒ', 'start'),
      wire('p', [250, 140], [220, 140], [220, 182]), gnd('p', 220, 182), amp('op', 250, 120, false, q.sup)],
    tag: { m: [142, 140], p: [168, 178], o: [430, 92] },
    flow: { i1: { p: [98, 62, 136, 62], t: [117, 54] }, i2: { p: [262, 56, 300, 56], t: [281, 72] }, im: { p: [0, 0, 1, 0], t: [220, 92] } }
  });
  S.non = (q) => {
    const g = q.off ? 312 : 280;
    return {
      w: 520, h: g + 24,
      items: [...(q.sense ? [term(24, 70), wire('p', [28, 70], [240, 70]), dot(70, 70), el('RI', R(q.sense), 70, 70, 70, g), gnd('g', 70, g)] : [term(40, 70), lab(24, 94, q.vin, 'start'), wire('p', [44, 70], [240, 70])]),
        wire('m', [240, 110], [190, 110], [190, 200]), dot(190, 200), el('R2', R(q.R2), 190, 200, 390, 200), wire('o', [390, 200], [390, 90]), wire('o', [312, 90], [456, 90]), dot(390, 90), term(460, 90), lab(472, 94, 'vₒ', 'start'),
        el('R1', R(q.R1), 190, 200, 190, q.off ? 260 : g), ...(q.off ? [el('off', Vs(q.off), 190, 260, 190, g)] : []), gnd('g', 190, g), amp('op', 240, 90, true, q.sup)],
      tag: { p: [180, 48], m: [244, 148], o: [446, 62] },
      flow: { i2: { p: [310, 218, 270, 218], t: [290, 234] }, i1: { p: [172, 214, 172, 246], t: [164, 234, 'end'] }, im: { p: [0, 0, 1, 0], t: [215, 102] }, iI: { p: [22, 54, 58, 54], t: [24, 44, 'start'] } }
    };
  };
  S.load = (q) => ({
    w: 520, h: 300,
    items: [term(40, 80), lab(24, 104, q.vin, 'start'), wire('p', [44, 80], [200, 80]), wire('m', [200, 120], [160, 120], [160, 190], [340, 190]), wire('o', [272, 100], [440, 100]), dot(340, 100), dot(340, 190),
      el('R2', R(q.R2), 340, 100, 340, 190), el('R1', R(q.R1), 340, 190, 340, 276), gnd('g', 340, 276), el('RL', R(q.RL), 440, 100, 440, 276), gnd('g', 440, 276), lab(340, 88, 'vₒ'), amp('op', 200, 100, true)],
    tag: { p: [130, 58], m: [226, 210], o: [412, 78] },
    flow: { i2: { p: [322, 126, 322, 164], t: [314, 150, 'end'] }, i1: { p: [322, 214, 322, 252], t: [314, 244, 'end'] }, iL: { p: [424, 170, 424, 208], t: [416, 184, 'end'] }, io: { p: [280, 84, 316, 84], t: [298, 74] }, im: { p: [0, 0, 1, 0], t: [152, 160, 'end'] } }
  });
  S.follow = (q) => ({
    w: 500, h: 268,
    items: [el('vs', Vs(q.vs), 50, 80, 50, 240), el('Rs', R(q.Rs), 50, 80, 180, 80), wire('p', [180, 80], [220, 80]), wire('m', [220, 120], [190, 120], [190, 170], [330, 170], [330, 100]), wire('o', [292, 100], [420, 100]), dot(330, 100),
      el('RL', R(q.RL), 420, 100, 420, 240), wire('g', [50, 240], [420, 240]), gnd('g', 235, 240), amp('op', 220, 100, true)],
    tag: { p: [212, 40], m: [258, 190], o: [388, 74] },
    flow: { is: { p: [96, 98, 134, 98], t: [115, 116] }, iL: { p: [402, 150, 402, 190], t: [394, 174, 'end'] }, io: { p: [292, 84, 324, 84], t: [306, 74] } }
  });
  S.bare = (q) => ({
    w: 500, h: 268,
    items: [el('vs', Vs(q.vs), 50, 80, 50, 240), el('Rs', R(q.Rs), 50, 80, 180, 80), wire('o', [180, 80], [420, 80]), el('RL', R(q.RL), 420, 80, 420, 240), wire('g', [50, 240], [420, 240]), gnd('g', 235, 240)],
    tag: { o: [340, 56] }, flow: { is: { p: [96, 98, 134, 98], t: [115, 116] }, iL: { p: [402, 140, 402, 180], t: [394, 164, 'end'] } }
  });
  S.diff = (q) => ({
    w: 520, h: 286,
    items: [term(40, 90), lab(24, 114, q.v1, 'start'), el('R1', R(q.R1), 44, 90, 190, 90), wire('m', [190, 30], [190, 90], [270, 90]), dot(190, 90), el('R2', R(q.R2), 190, 30, 390, 30), wire('o', [390, 30], [390, 110]), wire('o', [342, 110], [456, 110]), dot(390, 110), term(460, 110), lab(472, 114, 'vₒ', 'start'),
      term(40, 180), lab(24, 204, q.v2, 'start'), el('R3', R(q.R3), 44, 180, 190, 180), wire('p', [190, 180], [230, 180], [230, 130], [270, 130]), dot(230, 180), el('R4', R(q.R4), 230, 180, 230, 260), gnd('g', 230, 260), amp('op', 270, 110, false)],
    tag: { m: [142, 114], p: [292, 180], o: [446, 82] },
    flow: { i1: { p: [98, 52, 136, 52], t: [117, 44] }, i2: { p: [270, 46, 308, 46], t: [289, 62] }, i3: { p: [98, 198, 136, 198], t: [117, 214] }, i4: { p: [212, 204, 212, 240], t: [204, 236, 'end'] }, im: { p: [0, 0, 1, 0], t: [228, 82] } }
  });
  S.isrc = (q) => ({
    w: 510, h: 274,
    items: [el('is', { k: 'I', dir: 'up', label: q.is }, 80, 90, 80, 246), wire('m', [80, 90], [270, 90]), wire('m', [190, 30], [190, 90]), dot(190, 90), el('R', R(q.R), 190, 30, 390, 30), wire('o', [390, 30], [390, 110]), wire('o', [342, 110], [456, 110]), dot(390, 110), term(460, 110), lab(472, 114, 'vₒ', 'start'),
      wire('p', [270, 130], [230, 130]), el('vs', Vs(q.vs), 230, 130, 230, 246), wire('g', [80, 246], [456, 246]), term(460, 246), gnd('g', 160, 246), amp('op', 270, 110, false)],
    tag: { m: [146, 114], p: [304, 164], o: [446, 82] },
    flow: { is: { p: [108, 76, 146, 76], t: [127, 68] }, iR: { p: [270, 46, 308, 46], t: [289, 62] }, im: { p: [0, 0, 1, 0], t: [230, 82] } }
  });
  S.inst = (q) => ({
    w: 520, h: 424,
    items: [term(40, 60), lab(24, 84, q.v1, 'start'), wire('p1', [44, 60], [190, 60]), wire('n1', [190, 100], [150, 100], [150, 150], [430, 150]), wire('o', [262, 80], [436, 80]), dot(310, 80), term(440, 80), lab(452, 84, 'vₒ', 'start'),
      term(40, 220), lab(24, 244, q.v2, 'start'), wire('p2', [44, 220], [190, 220]), wire('n2', [190, 260], [150, 260], [150, 320], [430, 320]), wire('a', [262, 240], [310, 240]), dot(310, 150), dot(310, 240), dot(310, 320),
      el('R2a', R(q.R2), 310, 80, 310, 150), el('R1a', R(q.R1), 310, 150, 310, 240), el('R1b', R(q.R1), 310, 240, 310, 320), el('R2b', R(q.R2), 310, 320, 310, 396), gnd('g', 310, 396), el('RG', R(q.RG), 430, 150, 430, 320),
      amp('op1', 190, 80, true), amp('op2', 190, 240, true)],
    tag: { p1: [110, 38], p2: [110, 198], n1: [222, 170], n2: [222, 340], a: [366, 240], o: [390, 54] },
    flow: { i2a: { p: [294, 100, 294, 134], t: [286, 124, 'end'] }, i1a: { p: [294, 178, 294, 212], t: [286, 204, 'end'] }, iG: { p: [446, 172, 446, 206], t: [454, 194, 'start'] }, i1b: { p: [294, 264, 294, 298], t: [286, 292, 'end'] }, i2b: { p: [294, 344, 294, 378], t: [286, 372, 'end'] } }
  });
  S.phono = (q) => ({
    w: 550, h: 318,
    items: [term(30, 70), lab(16, 48, q.vin, 'start'), wire('p1', [34, 70], [110, 70]), wire('m1', [110, 110], [80, 110], [80, 160], [220, 160], [220, 90]), wire('mid', [182, 90], [290, 90]), dot(220, 90), amp('op1', 110, 90, true),
      wire('m', [290, 130], [254, 130], [254, 220]), dot(254, 220), el('R2', R(q.R2), 254, 220, 430, 220), wire('o', [430, 220], [430, 110]), wire('o', [362, 110], [486, 110]), dot(430, 110), term(490, 110), lab(502, 114, 'vₒ', 'start'), el('R1', R(q.R1), 254, 220, 254, 294), gnd('g', 254, 294), amp('op2', 290, 110, true)],
    tag: { mid: [236, 62], m: [312, 172], o: [474, 82] },
    flow: { i2: { p: [362, 238, 322, 238], t: [342, 254] }, i1: { p: [236, 236, 236, 270], t: [228, 256, 'end'] } }
  });
  S.minv = (q) => ({ // the inverting amplifier with the op-amp replaced by Ri, Ro and A(v+ − v−)
    w: 580, h: 262,
    items: [el('vs', Vs('vₛ'), 50, 80, 50, 234), el('R1', R(q.R1), 50, 80, 180, 80), el('Ri', R(q.Ri), 180, 80, 180, 234), wire('m', [176, 80], [184, 80]), dot(180, 80), el('R2', R(q.R2), 180, 80, 330, 80), dot(330, 80), el('Ro', R(q.Ro), 330, 80, 460, 80),
      el('E', { k: 'E', label: 'A(v₊ − v₋)' }, 460, 80, 460, 234), wire('g', [50, 234], [460, 234]), gnd('g', 260, 234), lab(330, 108, 'vₒ')],
    tag: { m: [180, 36], o: [330, 132] }, flow: { i1: { p: [98, 98, 134, 98], t: [116, 116] }, i2: { p: [238, 98, 274, 98], t: [256, 116] } }
  });
  S.mbuf = (q) => ({
    w: 480, h: 262,
    items: [el('vs', Vs('Vₛ'), 50, 80, 50, 234), el('Ri', R(q.Ri), 50, 80, 210, 80), lab(130, 108, '+ Vᵢₙ −'), dot(210, 80), lab(210, 108, 'Vₒ'), el('Ro', R(q.Ro), 210, 80, 350, 80), el('E', { k: 'E', label: 'A·Vᵢₙ' }, 350, 80, 350, 234), wire('g', [50, 234], [350, 234]), gnd('g', 200, 234)],
    tag: { o: [210, 134] }, flow: { i: { p: [112, 40, 148, 40], t: [130, 32] } }
  });

  /* ═════ DEMOS ═════ */
  const G = [
    ['minus', 'SIGNAL GOES INTO −', 'The + input is held at a fixed voltage. The signal arrives at the − input node.'],
    ['plus', 'SIGNAL GOES INTO +', 'The − input hangs on a divider: R₂ up to the output, R₁ down to ground.'],
    ['wire', 'A BARE WIRE FROM OUTPUT TO −', 'No resistor in the feedback: a follower. It copies the voltage and draws no current.'],
    ['both', 'SIGNALS INTO BOTH INPUTS', 'Two input voltages. Expect a difference in the answer.'],
    ['real', 'REAL OP-AMP MODEL', 'The triangle is replaced by Rᵢ, Rₒ and a source A(v₊ − v₋). No shortcuts allowed.']
  ];
  const D = [], add = (d) => D.push(Object.assign({ unit: 'c4' }, d));
  const NAMEIT = 'Name the pattern before you go on: where does the signal enter, and what does the output wire go back to?';

  const inverting = (s) => {
    const { vs, R1, R2, sup } = s, i = vs / R1, raw = -i * R2, vo = sup ? Math.max(-sup, Math.min(sup, raw)) : raw, sat = vo !== raw;
    const steps = [
      ['LOOK', `Find vₒ. ${NAMEIT}`],
      ['SPOT', 'Two giveaways: the + input goes <b>straight to ground</b>, and the signal comes through R₁ to the <b>− input</b>, where R₂ also lands. That is an inverting amplifier.', { on: ['p', 'R1', 'R2'] }],
      ['v₊', 'Which voltage is set? The + input is wired to ground.', { on: ['p'], tag: { p: 'v₊ = 0 V' }, work: 'v₊ = 0' }],
      ['v₋', 'A = ∞, so v₋ copies v₊. The − node sits at 0 V without touching ground: a <b>virtual ground</b>.', { on: ['p', 'm', 'op'], tag: { m: 'v₋ = 0 V' }, work: 'A = ∞ → v₋ = v₊ = 0' }],
      ['KCL', `Rᵢ = ∞, so nothing enters the − input. All the current through R₁ must continue through R₂.`, { on: ['R1', 'R2'], flow: { i1: fi(i), i2: fi(i), im: [0, 'i₋ = 0'] }, work: [`(vₛ − 0)/R₁ + (vₒ − 0)/R₂ = 0`, `${p(vs)}/${num(R1)}k + vₒ/${num(R2)}k = 0`] }],
      ['SOLVE', sup ? `The formula gives <b>${V(raw)}</b>. This op-amp has ±${num(sup)} V supplies, so check before you write the answer.` : `Start at 0 V and drop ${num(Math.abs(i))} mA × ${num(R2)} kΩ across R₂: <b>vₒ = ${V(raw)}</b>.`, Object.assign({ on: ['R2', 'o'], work: `vₒ = −(${num(R2)}/${num(R1)}) × ${p(vs)} = ${V(raw)}` }, sup ? {} : { ok: ['o'], tag: { o: `vₒ = ${V(raw)}` } })]
    ];
    if (sup) steps.push(['SOLVE', sat ? `${V(raw)} is beyond the supply. The output stops at the rail: <b>vₒ = ${V(vo)}</b> (saturated). Once that happens v₋ is no longer 0 V, so the ideal rules stop working.` : `${V(raw)} is inside ±${num(sup)} V, so the output can reach it: <b>vₒ = ${V(vo)}</b>.`, { ok: ['o'], sc: sat ? S.inv(lbl(s)) : undefined, tag: { o: `vₒ = ${V(vo)}` }, work: sat ? `|${num(raw)}| > ${num(sup)} → vₒ = ${V(vo)}` : `|${num(raw)}| < ${num(sup)} → ok` }]);
    steps.push(['PATTERN', sup ? 'Whenever a supply voltage is printed on the triangle, the last line of your answer is a comparison with it.' : 'See + on ground and R₁ into −? Write the answer directly. The gain is a plain ratio and it is <b>negative</b>.', { on: ['p', 'R1', 'R2'], work: 'vₒ = −(R₂/R₁)·vₛ' }]);
    return { ask: 'Find vₒ.', frames: build(S.inv(lbl(s)), steps), ans: raw, final: vo, net: { n: 4, els: [src(1, vs), r(1, 2, R1), r(2, 3, R2), oa(3, 0, 2)] }, out: 3 };
  };
  const lbl = (s) => ({ vin: `vₛ = ${V(s.vs)}`, R1: K(s.R1), R2: K(s.R2), sup: s.sup });
  add({ id: 'inv', group: 'minus', name: 'Inverting amplifier', pat: 'Inverting amplifier', src: 'SLIDE 10', sets: [{ vs: 2, R1: 1, R2: 5 }, { vs: -1, R1: 2, R2: 12 }, { vs: 0.5, R1: 5, R2: 20 }, { vs: 3, R1: 4, R2: 8 }], make: inverting });
  add({ id: 'invsat', group: 'minus', name: 'Inverting, checked against the supply', pat: 'Inverting amplifier', src: 'SLIDES 10 + 26', sets: [{ vs: 3, R1: 1, R2: 5, sup: 10 }, { vs: 1, R1: 2, R2: 10, sup: 12 }, { vs: -2, R1: 1, R2: 8, sup: 12 }], make: inverting });

  add({ id: 'isrc', group: 'minus', name: 'Current source into −', pat: 'Current source into the − input', src: 'SLIDE 21', sets: [{ is: 2, R: 3, vs: 4 }, { is: 1, R: 5, vs: 2 }, { is: 0.5, R: 4, vs: 5 }, { is: 3, R: 2, vs: 10 }], make: ({ is, R: Rf, vs }) => {
    const vo = vs - Rf * is;
    return { ask: 'Find vₒ.', ans: vo, out: 2, net: { n: 4, els: [{ k: 'I', a: 0, b: 1, v: is }, r(1, 2, Rf), src(3, vs), oa(2, 3, 1)] },
      frames: build(S.isrc({ is: mA(is), R: K(Rf), vs: V(vs) }), [
        ['LOOK', `Find vₒ. ${NAMEIT}`],
        ['SPOT', 'The − node is fed by a <b>current source</b>, with no R₁. The only resistor is the feedback R. The + input sits on a voltage source.', { on: ['is', 'R', 'vs'] }],
        ['v₊', 'Which voltage is set? The voltage source holds the + input.', { on: ['p', 'vs'], tag: { p: `v₊ = ${V(vs)}` }, work: `v₊ = vₛ = ${V(vs)}` }],
        ['v₋', 'A = ∞, so v₋ copies v₊. This time it is not 0: only a grounded + gives a virtual ground.', { on: ['p', 'm', 'op'], tag: { m: `v₋ = ${V(vs)}` }, work: `A = ∞ → v₋ = ${V(vs)}` }],
        ['KCL', `The current is already given. i₋ = 0, so all ${mA(is)} goes through R towards the output.`, { on: ['is', 'R'], flow: { is: fi(is), iR: fi(is), im: [0, 'i₋ = 0'] }, work: ['iₛ + (vₒ − v₋)/R = 0', `${num(is)} + (vₒ − ${num(vs)})/${num(Rf)}k = 0`] }],
        ['SOLVE', `Start at v₋ and go down by R·iₛ: ${num(vs)} − ${num(Rf * is)}, so <b>vₒ = ${V(vo)}</b>.`, { ok: ['o'], on: ['R'], tag: { o: `vₒ = ${V(vo)}` }, work: `vₒ = ${num(vs)} − ${num(Rf)} × ${num(is)} = ${V(vo)}` }],
        ['PATTERN', 'It is the inverting routine with the first half done for you: the source replaces vₛ/R₁.', { on: ['is', 'R'], work: 'vₒ = vₛ − R·iₛ' }]
      ]) };
  } });

  add({ id: 'non', group: 'plus', name: 'Non-inverting amplifier', pat: 'Plain non-inverting amplifier', src: 'SLIDES 16, 23', sets: [{ vs: 1, R1: 1, R2: 100, u: 'mV', iu: 'µA' }, { vs: 2, R1: 1, R2: 4 }, { vs: -1, R1: 2, R2: 10 }, { vs: 1.5, R1: 5, R2: 10 }], make: ({ vs, R1, R2, u, iu }) => {
    const U = (x) => `${num(x)} ${u || 'V'}`, i = vs / R1, vo = vs * (1 + R2 / R1), f = [i, `${num(Math.abs(i))} ${iu || 'mA'}`], full = u === 'mV' ? `${num(vo)} mV = ${num(vo / 1000)} V` : U(vo);
    return { ask: 'Find the gain and vₒ.', ans: vo, out: 3, net: { n: 4, els: [src(1, vs), r(2, 0, R1), r(3, 2, R2), oa(3, 1, 2)] },
      frames: build(S.non({ vin: `vₛ = ${U(vs)}`, R1: K(R1), R2: K(R2) }), [
        ['LOOK', `Find the gain and vₒ. ${NAMEIT}`],
        ['SPOT', 'The signal goes <b>straight into +</b>. The − input hangs on the middle of a divider: R₂ from the output, R₁ to ground. That is a non-inverting amplifier.', { on: ['p', 'R1', 'R2'] }],
        ['v₊', 'Which voltage is set? The source is wired to the + input.', { on: ['p'], tag: { p: `v₊ = ${U(vs)}` }, work: `v₊ = vₛ = ${U(vs)}` }],
        ['v₋', 'A = ∞, so v₋ copies v₊. Now the middle of the divider is known.', { on: ['p', 'm', 'op'], tag: { m: `v₋ = ${U(vs)}` }, work: `A = ∞ → v₋ = ${U(vs)}` }],
        ['KCL', 'i₋ = 0, so R₂ and R₁ carry the <b>same current</b>. R₁ fixes it, because both its ends are known.', { on: ['R1', 'R2'], flow: { i1: f, i2: f, im: [0, 'i₋ = 0'] }, work: `i = v₋/R₁ = ${p(vs)}/${num(R1)}k = ${num(i)} ${iu || 'mA'}` }],
        ['SOLVE', `The output is the whole divider: that current through R₁ + R₂. <b>vₒ = ${full}</b>.`, { ok: ['o'], on: ['R1', 'R2'], tag: { o: `vₒ = ${U(vo)}` }, work: [`vₒ = i·(R₁ + R₂) = ${p(i)} × ${num(R1 + R2)}k`, `vₒ = ${full}`] }],
        ['PATTERN', `An "inverse voltage divider". Gain here: ${num(1 + R2 / R1)}. It is always positive and never below 1; the <b>1 +</b> is what separates it from the inverting one.`, { on: ['p', 'R1', 'R2'], work: 'vₒ = (1 + R₂/R₁)·vₛ' }]
      ]) };
  } });

  add({ id: 'load', group: 'plus', name: 'Load current Iₒ', pat: 'Non-inverting amplifier with a load', src: 'SLIDE 17', sets: [{ vs: 12, R1: 2, R2: 12, RL: 10 }, { vs: 2, R1: 1, R2: 4, RL: 5 }, { vs: 3, R1: 2, R2: 6, RL: 4 }], make: ({ vs, R1, R2, RL }) => {
    const i = vs / R1, vo = vs * (1 + R2 / R1), io = vo / RL;
    return { ask: 'Find the load current Iₒ.', ans: vo, final: io, out: 3, net: { n: 4, els: [src(1, vs), r(2, 0, R1), r(3, 2, R2), r(3, 0, RL), oa(3, 1, 2)] },
      frames: build(S.load({ vin: V(vs), R1: K(R1), R2: K(R2), RL: K(RL) }), [
        ['LOOK', `Find the current Iₒ in the ${K(RL)} load. ${NAMEIT}`],
        ['SPOT', `Same non-inverting amplifier, <b>drawn standing up</b>: the divider ${num(R2)}k + ${num(R1)}k is vertical and − taps its middle. The ${num(RL)}k is only a load; ignore it until the end.`, { on: ['R1', 'R2', 'm'] }],
        ['v₊', 'The source sets the + input.', { on: ['p'], tag: { p: `v₊ = ${V(vs)}` }, work: `v₊ = ${V(vs)}` }],
        ['v₋', 'v₋ copies it, so the middle of the divider is known.', { on: ['p', 'm', 'op'], tag: { m: `v₋ = ${V(vs)}` }, work: `v₋ = ${V(vs)}` }],
        ['KCL', 'KCL at the − node only. Nothing goes into the input, so both resistors carry the same current.', { on: ['R1', 'R2'], flow: { i1: fi(i), i2: fi(i), im: [0, 'i₋ = 0'] }, work: [`(${num(vs)} − vₒ)/${num(R2)}k + ${num(vs)}/${num(R1)}k = 0`] }],
        ['SOLVE', `That gives <b>vₒ = ${V(vo)}</b>. The load did not appear in the equation, so it does not change vₒ.`, { on: ['o'], tag: { o: V(vo) }, work: `vₒ = ${V(vo)}` }],
        ['SOLVE', `Now the load is one resistor with a known voltage. <b>Iₒ = ${mA(io)}</b>.`, { ok: ['RL'], flow: { iL: fi(io) }, work: `Iₒ = ${num(vo)}/${num(RL)}k = ${mA(io)}` }],
        ['PATTERN', `The op-amp output supplies the load <b>and</b> the divider: ${num(io)} + ${num(i)} = ${mA(io + i)}. Never write KCL at the output and expect the op-amp's own current to be 0.`, { on: ['o', 'op'], flow: { io: fi(io + i) }, work: ['vₒ first, then Iₒ = vₒ/R_L', `i from op-amp = ${mA(io + i)}`] }]
      ]) };
  } });

  add({ id: 'ammeter', group: 'plus', name: 'Op-amp ammeter (design R₂)', pat: 'Non-inverting amplifier with a current-sensing resistor', src: 'SLIDE 24', sets: [{ RI: 1, R1: 1, k: 10, I: 0.5 }, { RI: 1, R1: 1, k: 5, I: 2 }, { RI: 0.5, R1: 2, k: 5, I: 1 }], make: ({ RI, R1, k, I }) => {
    const g = k / RI, R2 = (g - 1) * R1, vi = RI * I, vo = g * vi, i = vi / R1;
    return { ask: `Choose R₂ so that vₒ = ${num(k)} V for every 1 mA of input current.`, ans: vo, final: R2, out: 3, net: { n: 4, els: [{ k: 'I', a: 0, b: 1, v: I }, r(1, 0, RI), r(2, 0, R1), r(3, 2, R2), oa(3, 1, 2)] },
      frames: build(S.non({ sense: K(RI), R1: K(R1), R2: 'R₂ = ?' }), [
        ['LOOK', `An unknown current I enters on the left. Choose R₂ so that vₒ is <b>${num(k)} V per 1 mA</b>. ${NAMEIT}`],
        ['SPOT', `Cut it in two. On the left, one resistor (${K(RI)}) turns the current into a voltage. On the right, − on a divider and signal into +: a non-inverting amplifier.`, { on: ['RI', 'R1', 'R2'] }],
        ['v₊', 'i₊ = 0, so all of I goes down through the sensing resistor. Ohm\'s law gives v₊.', { on: ['RI', 'p'], flow: { iI: [1, 'I'] }, tag: { p: `v₊ = ${num(RI)}k·I` }, work: `v₊ = R_I·I = ${num(RI)}k × I` }],
        ['v₋', 'v₋ copies v₊, as always.', { on: ['p', 'm', 'op'], tag: { m: `v₋ = ${num(RI)}k·I` }, work: 'v₋ = v₊' }],
        ['KCL', 'R₁ and R₂ carry the same current, so the gain is the usual one.', { on: ['R1', 'R2'], work: ['vₒ = (1 + R₂/R₁)·v₊', `vₒ = (1 + R₂/${num(R1)}k) × ${num(RI)}k × I`] }],
        ['SOLVE', `We want ${num(k)} V per mA, which is ${num(k)}k. So 1 + R₂/R₁ = ${num(g)} and <b>R₂ = ${K(R2)}</b>.`, { ok: ['R2'], work: [`(1 + R₂/${num(R1)}k) × ${num(RI)}k = ${num(k)}k`, `R₂ = (${num(g)} − 1) × ${num(R1)}k = ${K(R2)}`] }],
        ['SOLVE', `Check with I = ${mA(I)}: v₊ = ${V(vi)}, and vₒ = ${num(g)} × ${num(vi)} = <b>${V(vo)}</b>. That is ${num(k)} × ${num(I)}, as required.`, { sc: S.non({ sense: K(RI), R1: K(R1), R2: K(R2) }), ok: ['R2', 'o'], flow: { iI: [1, `I = ${mA(I)}`], i1: fi(i), i2: fi(i) }, tag: { p: `v₊ = ${V(vi)}`, m: `v₋ = ${V(vi)}`, o: `vₒ = ${V(vo)}` }, work: `I = ${mA(I)} → vₒ = ${V(vo)}` }],
        ['PATTERN', 'A resistor from the + input to ground with a current arriving means "current in, voltage out". Solve the resistor first, then the amplifier.', { on: ['RI'], work: 'vₒ = (1 + R₂/R₁)·R_I·I' }]
      ]) };
  } });

  add({ id: 'offset', group: 'plus', name: 'Offset source and transfer curve', pat: 'Non-inverting amplifier with an offset source', src: 'SLIDE 26', sets: [{ R1: 1, R2: 4, off: 0.5, sup: 10 }, { R1: 1, R2: 3, off: -1, sup: 15 }, { R1: 2, R2: 4, off: 1.5, sup: 12 }], make: ({ R1, R2, off, sup }) => {
    const g = 1 + R2 / R1, b = (-R2 / R1) * off, hi = (sup - b) / g, lo = (-sup - b) / g, sg = b < 0 ? '−' : '+', B = num(Math.abs(b)), line = `vₒ = ${num(g)}v₁ ${sg} ${B}`;
    const span = hi - lo, curve = C.waveSvg([[lo - span * 0.2, -sup], [lo, -sup], [hi, sup], [hi + span * 0.2, sup]], { xl: 'v₁ (V)', yl: 'vₒ (V)', xt: [lo, hi], yt: [-sup, b, sup], mark: [[hi, sup, ''], [lo, -sup, '']], w: 400, h: 230 });
    return { ask: 'Find vₒ as a function of v₁, and where it saturates.', ans: g + b, out: 3, net: { n: 5, els: [src(1, 1), r(2, 4, R1), src(4, off), r(3, 2, R2), oa(3, 1, 2)] },
      frames: build(S.non({ vin: 'v₁', R1: K(R1), R2: K(R2), off: V(off), sup }), [
        ['LOOK', `Find vₒ as a function of v₁, then the inputs where it saturates. ${NAMEIT}`],
        ['SPOT', `Non-inverting, with one change: R₁ does not end on ground but on a <b>${V(off)} source</b>. That source will shift the whole curve (an offset).`, { on: ['off', 'R1', 'R2'] }],
        ['v₊', 'The input sets v₊. It stays a letter, because the question wants a function.', { on: ['p'], tag: { p: 'v₊ = v₁' }, work: 'v₊ = v₁' }],
        ['v₋', 'v₋ copies it.', { on: ['p', 'm', 'op'], tag: { m: 'v₋ = v₁' }, work: 'v₋ = v₁' }],
        ['KCL', `KCL at the − node. The far end of R₁ is at ${V(off)}, so its current is (v₁ − ${p(off)})/R₁, not v₁/R₁.`, { on: ['R1', 'R2', 'off'], flow: { im: [0, 'i₋ = 0'] }, work: `(v₁ − ${p(off)})/${num(R1)}k + (v₁ − vₒ)/${num(R2)}k = 0` }],
        ['SOLVE', `Multiply by ${num(R2)}k and collect: <b>${line}</b>. The slope ${num(g)} is the gain; at v₁ = 0 the output is ${V(b)}.`, { ok: ['o'], tag: { o: `${num(g)}v₁ ${sg} ${B}` }, work: line }],
        ['SOLVE', `The output cannot pass ±${num(sup)} V. Put vₒ = ±${num(sup)}: it is flat above <b>v₁ = ${V(hi)}</b> and below <b>v₁ = ${V(lo)}</b>.`, { on: ['op'], fig: curve, work: [`vₒ = +${num(sup)} → v₁ = ${V(hi)}`, `vₒ = −${num(sup)} → v₁ = ${V(lo)}`] }],
        ['PATTERN', 'A source under R₁ keeps the slope 1 + R₂/R₁ and moves the line up or down by −(R₂/R₁) times that source.', { on: ['off'], fig: curve, work: 'vₒ = (1 + R₂/R₁)·v₁ − (R₂/R₁)·V_offset' }]
      ]) };
  } });

  add({ id: 'follow', group: 'wire', name: 'Voltage follower (buffer)', pat: 'Voltage follower', src: 'SLIDE 9', sets: [{ vs: 10, Rs: 4, RL: 1 }, { vs: 6, Rs: 2, RL: 1 }, { vs: 12, Rs: 10, RL: 2 }], make: ({ vs, Rs, RL }) => {
    const i0 = vs / (Rs + RL), v0 = i0 * RL, iL = vs / RL, q = { vs: V(vs), Rs: K(Rs), RL: K(RL) };
    return { ask: 'Find the load voltage, with and without the buffer.', ans: vs, final: v0, out: 3, net: { n: 4, els: [src(1, vs), r(1, 2, Rs), r(3, 0, RL), oa(3, 2, 3)] },
      frames: build(S.follow(q), [
        ['LOOK', `Find the voltage on the ${K(RL)} load. ${NAMEIT}`],
        ['SPOT', 'The feedback is a <b>bare wire</b> from the output to −. No R₁, no R₂. That is a voltage follower.', { on: ['m'] }],
        ['v₊', `i₊ = 0, so no current flows in the ${K(Rs)} and it drops nothing. The full source voltage reaches +.`, { on: ['p', 'Rs'], flow: { is: [0, 'i = 0'] }, tag: { p: `v₊ = ${V(vs)}` }, work: [`i₊ = 0 → no drop across ${num(Rs)}k`, `v₊ = ${V(vs)}`] }],
        ['v₋', 'v₋ copies v₊.', { on: ['p', 'm', 'op'], tag: { m: `v₋ = ${V(vs)}` }, work: `v₋ = ${V(vs)}` }],
        ['KCL', 'No equation needed: the − input and the output are the same wire.', { on: ['m', 'o'], work: 'vₒ = v₋ (same wire)' }],
        ['SOLVE', `<b>vₒ = ${V(vs)}</b>. The ${mA(iL)} in the load comes from the op-amp, not from the source.`, { ok: ['o', 'RL'], tag: { o: `vₒ = ${V(vs)}` }, flow: { iL: fi(iL), io: fi(iL) }, work: `vₒ = ${V(vs)}, i_load = ${mA(iL)}` }],
        ['PATTERN', `Take the buffer away to see its job. Now the source must drive the load through ${K(Rs)}, and only <b>${V(v0)}</b> arrives.`, { sc: S.bare(q), on: ['Rs'], flow: { is: fi(i0), iL: fi(i0) }, tag: { o: `only ${V(v0)}` }, work: ['With buffer: vₒ = vₛ', `Without: ${num(vs)} × ${num(RL)}/(${num(Rs)} + ${num(RL)}) = ${V(v0)}`] }]
      ]) };
  } });

  add({ id: 'phono', group: 'wire', name: 'Two stages: phono preamp (design)', pat: 'Follower, then a non-inverting amplifier', src: 'SLIDE 25', sets: [{ G: 1000, R1: 1, mv: 2 }, { G: 100, R1: 1, mv: 20 }, { G: 200, R1: 0.5, mv: 10 }], make: ({ G: g, R1, mv }) => {
    const R2 = (g - 1) * R1, vo = (g * mv) / 1000, i = mv / R1, q = (r2) => S.phono({ vin: 'v₁', R1: K(R1), R2: r2 }), k3 = (x) => `${Number(x.toPrecision(6))} kΩ`;
    return { ask: `Choose R₂ for a total gain of ${g}, without loading the source.`, ans: vo, final: R2, out: 4, net: { n: 5, els: [src(1, mv / 1000), oa(2, 1, 2), r(3, 0, R1), r(4, 3, R2), oa(4, 2, 3)] },
      frames: build(q('R₂ = ?'), [
        ['LOOK', `The phonograph signal v₁ must be amplified ${g} times without loading the phonograph. Choose R₂. ${NAMEIT}`],
        ['SPOT', 'Two triangles: treat them <b>one at a time</b>, left to right. The first has a bare wire to −: a follower.', { on: ['op1', 'm1'] }],
        ['SPOT', 'The second has − on a divider and the signal into +: non-inverting.', { on: ['op2', 'R1', 'R2'], work: 'stage 1 = follower, stage 2 = non-inverting' }],
        ['v₊', 'The follower copies v₁ to the + input of stage 2 and takes no current, so the phonograph is not loaded.', { on: ['op1', 'mid'], tag: { mid: 'v₊ = v₁' }, work: 'stage 1: gain 1, input current 0' }],
        ['v₋', 'In stage 2, v₋ copies its v₊.', { on: ['mid', 'm', 'op2'], tag: { m: 'v₋ = v₁' }, work: 'stage 2: v₋ = v₁' }],
        ['KCL', 'R₁ and R₂ share one current, so stage 2 has the usual gain. Gains of stages in a row <b>multiply</b>.', { on: ['R1', 'R2'], work: 'vₒ/v₁ = (1)(1 + R₂/R₁)' }],
        ['SOLVE', `1 + R₂/R₁ = ${g}, so R₂ = ${g - 1}·R₁. With R₁ = ${K(R1)}: <b>R₂ = ${k3(R2)}</b>.`, { sc: q(k3(R2)), ok: ['R2'], tag: { mid: 'v₊ = v₁', m: 'v₋ = v₁' }, work: `R₂ = (${g} − 1) × ${num(R1)}k = ${k3(R2)}` }],
        ['SOLVE', `Check: a ${num(mv)} mV signal gives ${g} × ${num(mv)} mV = <b>${V(vo)}</b>.`, { ok: ['o'], tag: { mid: `${num(mv)} mV`, m: `${num(mv)} mV`, o: `vₒ = ${V(vo)}` }, flow: { i1: [i, `${num(i)} µA`], i2: [i, `${num(i)} µA`] }, work: `${num(mv)} mV × ${g} = ${V(vo)}` }],
        ['PATTERN', 'Only the ratio is fixed, so any pair with that ratio works. The follower is there to protect the source, not to amplify.', { on: ['op1', 'm1'], work: 'total gain = gain 1 × gain 2' }]
      ]) };
  } });

  const difference = (s) => {
    const { v1, v2, R1, R2, R3, R4 } = s, matched = R1 === R3 && R2 === R4, vp = (R4 / (R3 + R4)) * v2, i = (v1 - vp) / R1, ip = v2 / (R3 + R4), vo = vp - i * R2, naive = (R2 / R1) * (v2 - v1);
    return { ask: 'Find vₒ.', ans: vo, out: 5, net: { n: 6, els: [src(1, v1), src(2, v2), r(1, 3, R1), r(3, 5, R2), r(2, 4, R3), r(4, 0, R4), oa(5, 4, 3)] },
      frames: build(S.diff({ v1: `v₁ = ${V(v1)}`, v2: `v₂ = ${V(v2)}`, R1: K(R1), R2: K(R2), R3: K(R3), R4: K(R4) }), [
        ['LOOK', `Find vₒ. ${NAMEIT}`],
        ['SPOT', `The top half is an inverting amplifier, but + is not on ground: v₂ reaches it through a divider. Two signals, both inputs: a <b>difference amplifier</b>.${matched ? '' : ' Compare the two resistor pairs too: here they do <b>not</b> match.'}`, { on: ['R1', 'R2', 'R3', 'R4'] }],
        ['v₊', 'Start at the bottom. i₊ = 0, so R₃ and R₄ are a plain voltage divider.', { on: ['R3', 'R4', 'p'], flow: { i3: fi(ip), i4: fi(ip) }, tag: { p: `v₊ = ${V(vp)}` }, work: `v₊ = ${num(R4)}/(${num(R3)} + ${num(R4)}) × ${p(v2)} = ${V(vp)}` }],
        ['v₋', 'v₋ copies v₊. The top half now has a known middle node.', { on: ['p', 'm', 'op'], tag: { m: `v₋ = ${V(vp)}` }, work: `v₋ = ${V(vp)}` }],
        ['KCL', `i₋ = 0, so R₁ and R₂ carry the same current.${i < 0 ? ' v₋ is above v₁, so it flows to the left, out of the output.' : ''}`, { on: ['R1', 'R2'], flow: { i1: fi(i), i2: fi(i), im: [0, 'i₋ = 0'] }, work: `(${num(v1)} − ${p(vp)})/${num(R1)}k + (vₒ − ${p(vp)})/${num(R2)}k = 0` }],
        ['SOLVE', `From v₋, the step across R₂ is ${num(Math.abs(i * R2))} V ${i < 0 ? 'up' : 'down'}: <b>vₒ = ${V(vo)}</b>.`, { ok: ['o'], on: ['R2'], tag: { o: `vₒ = ${V(vo)}` }, work: `vₒ = ${num(vp)} ${i < 0 ? '+' : '−'} ${num(Math.abs(i * R2))} = ${V(vo)}` }],
        ['PATTERN', matched ? `The pairs match (R₃ = R₁, R₄ = R₂), so there is a shortcut: ${num(R2 / R1)} × (${num(v2)} − ${p(v1)}) = ${V(naive)}. The order is <b>v₂ − v₁</b>: the + side minus the − side.` : `The shortcut (R₂/R₁)(v₂ − v₁) would give ${V(naive)}, which is <b>wrong here</b>. It needs R₃ = R₁ and R₄ = R₂. Check the pairs first; if they differ, do the full routine.`, { on: ['R1', 'R2', 'R3', 'R4'], work: matched ? 'vₒ = (R₂/R₁)(v₂ − v₁)' : 'vₒ = (1 + R₂/R₁)·R₄/(R₃ + R₄)·v₂ − (R₂/R₁)·v₁' }]
      ]) };
  };
  add({ id: 'diff', group: 'both', name: 'Difference amplifier, matched', pat: 'Difference amplifier', src: 'SLIDE 14', sets: [{ v1: 1, v2: 3, R1: 1, R2: 5, R3: 1, R4: 5 }, { v1: 2, v2: 1, R1: 2, R2: 6, R3: 2, R4: 6 }, { v1: 1, v2: 4, R1: 10, R2: 10, R3: 10, R4: 10 }], make: difference });
  add({ id: 'diffu', group: 'both', name: 'Difference amplifier, not matched', pat: 'Difference amplifier', src: 'SLIDE 14', sets: [{ v1: 1, v2: 4, R1: 1, R2: 3, R3: 1, R4: 1 }, { v1: 2, v2: 4, R1: 2, R2: 4, R3: 1, R4: 3 }, { v1: -1, v2: 5, R1: 1, R2: 4, R3: 3, R4: 2 }], make: difference });

  add({ id: 'inst', group: 'both', name: 'Two op-amps sharing R_G', pat: 'Two op-amps joined by R_G', src: 'SLIDE 15', sets: [{ v1: 3, v2: 2, R1: 10, R2: 20, RG: 20 }, { v1: 4, v2: 3, R1: 10, R2: 10, RG: 5 }, { v1: 2, v2: 4, R1: 10, R2: 20, RG: 40 }], make: ({ v1, v2, R1, R2, RG }) => {
    const iG = (v1 - v2) / RG, i2b = v2 / R2, i1b = i2b - iG, va = v2 + R1 * i1b, i1a = (v1 - va) / R1, i2a = i1a + iG, vo = v1 + R2 * i2a, g = 1 + R2 / R1 + (2 * R2) / RG;
    return { ask: 'Find vₒ.', ans: vo, out: 5, net: { n: 7, els: [src(1, v1), src(2, v2), oa(5, 1, 3), oa(6, 2, 4), r(5, 3, R2), r(3, 6, R1), r(6, 4, R1), r(4, 0, R2), r(3, 4, RG)] },
      frames: build(S.inst({ v1: `v₁ = ${V(v1)}`, v2: `v₂ = ${V(v2)}`, R1: K(R1), R2: K(R2), RG: K(RG) }), [
        ['LOOK', `Find vₒ. It looks big, but the routine is the same. ${NAMEIT}`],
        ['SPOT', 'Two triangles, each with its signal into + and its − tied to a <b>node on one resistor chain</b>. R_G bridges those two nodes.', { on: ['n1', 'n2', 'RG'] }],
        ['v₊', 'Which voltages are set? One for each op-amp.', { on: ['p1', 'p2'], tag: { p1: `v₊₁ = ${V(v1)}`, p2: `v₊₂ = ${V(v2)}` }, work: `v₊₁ = ${V(v1)}, v₊₂ = ${V(v2)}` }],
        ['v₋', 'Copy each one to its − input. Two nodes of the chain are now known, and that opens the whole circuit.', { on: ['n1', 'n2', 'op1', 'op2'], tag: { n1: `${V(v1)}`, n2: `${V(v2)}` }, work: 'both − nodes known' }],
        ['KCL', `Begin with whatever has <b>both ends known</b>: R_G between the two nodes, and the bottom ${K(R2)} to ground.`, { on: ['RG', 'R2b'], flow: { iG: fi(iG), i2b: fi(i2b) }, work: [`i_G = (${num(v1)} − ${num(v2)})/${num(RG)}k = ${mA(iG)}`, `i_bottom = ${num(v2)}/${num(R2)}k = ${mA(i2b)}`] }],
        ['KCL', `KCL at the lower node (v₂) gives the middle voltage: <b>vₐ = ${V(va)}</b>. Do not write KCL at vₐ itself: the lower op-amp's output pushes current there.`, { on: ['n2', 'R1b'], flow: { i1b: fi(i1b) }, tag: { a: `vₐ = ${V(va)}` }, work: [`(${num(v2)} − vₐ)/${num(R1)}k + (${num(v2)} − ${num(v1)})/${num(RG)}k + ${num(v2)}/${num(R2)}k = 0`, `vₐ = ${V(va)}`] }],
        ['SOLVE', `KCL at the upper node (v₁): the current coming down the top ${K(R2)} feeds the other two branches. <b>vₒ = ${V(vo)}</b>.`, { on: ['n1', 'R2a', 'R1a'], ok: ['o'], flow: { i1a: fi(i1a), i2a: fi(i2a) }, tag: { o: `vₒ = ${V(vo)}` }, work: [`(${num(v1)} − vₒ)/${num(R2)}k + (${num(v1)} − ${p(va)})/${num(R1)}k + (${num(v1)} − ${num(v2)})/${num(RG)}k = 0`, `vₒ = ${V(vo)}`] }],
        ['PATTERN', `A difference again, with the gain set by one resistor, R_G. Check: (${num(v1)} − ${num(v2)}) × ${num(g)} = ${V((v1 - v2) * g)}.`, { on: ['RG'], work: 'vₒ = (v₁ − v₂)(1 + R₂/R₁ + 2R₂/R_G)' }]
      ]) };
  } });

  add({ id: 'realinv', group: 'real', name: 'Inverting amplifier, non-ideal', pat: 'Linear model of the inverting amplifier', src: 'SLIDES 11–13', sets: [{ A: 1e5, R1: 1, R2: 5, Ri: 1e5, Ro: 0.01, ri: '100 MΩ', ro: '10 Ω', a: '10⁵' }, { A: 1e3, R1: 1, R2: 5, Ri: 1e5, Ro: 0.01, ri: '100 MΩ', ro: '10 Ω', a: '10³' }], make: ({ A, R1, R2, Ri, Ro, ri, ro, a }) => {
    // KCL at v₋ and at vₒ with vₛ = 1 V, by substitution: vₒ = −h·v₋
    const h = (A / Ro - 1 / R2) / (1 / R2 + 1 / Ro), vm = (1 / R1) / (1 / R1 + 1 / Ri + 1 / R2 + h / R2), vo = -h * vm, ideal = -R2 / R1;
    const show = (x) => x.toFixed(7).replace('-', '−'), err = Math.abs((vo - ideal) / ideal) * 100;
    const inv = S.inv({ vin: 'vₛ', R1: K(R1), R2: K(R2) }), model = S.minv({ R1: K(R1), R2: K(R2), Ri: ri, Ro: ro });
    return { ask: `Find the gain vₒ/vₛ when A = ${a}, Rᵢ = ${ri}, Rₒ = ${ro}.`, ans: vo, out: 3, net: { n: 5, els: [src(1, 1), r(1, 2, R1), r(2, 0, Ri), r(2, 3, R2), r(3, 4, Ro), { k: 'E', a: 4, b: 0, c: 0, d: 2, gain: A }] },
      frames: build(inv, [
        ['LOOK', `Find vₒ/vₛ, but this op-amp is real: A = ${a}, Rᵢ = ${ri}, Rₒ = ${ro}. ${NAMEIT}`],
        ['SPOT', 'The words "non-ideal", or values for A, Rᵢ and Rₒ, tell you to drop the shortcuts and use the linear model.', { on: ['op'], work: 'given A, Rᵢ, Rₒ → linear model' }],
        ['SPOT', 'Replace the triangle: <b>Rᵢ</b> between the inputs, and <b>A(v₊ − v₋) behind Rₒ</b> at the output. R₁ and R₂ stay on the same nodes as before.', { sc: model, on: ['Ri', 'Ro', 'E'] }],
        ['v₊', 'v₊ is still on ground, so the controlling voltage is v₊ − v₋ = −v₋.', { on: ['E'], work: 'v₊ = 0 → source = −A·v₋' }],
        ['v₋', 'Stop here: v₋ is <b>not</b> equal to v₊ now. It is an unknown node voltage, and so is vₒ.', { on: ['m', 'Ri'], tag: { m: 'v₋ = ?', o: 'vₒ = ?' }, work: 'unknowns: v₋ and vₒ' }],
        ['KCL', 'Two unknown nodes, two KCL equations. At vₒ we may write KCL, because Rₒ now shows where the op-amp current goes.', { on: ['R1', 'Ri', 'R2', 'Ro'], work: ['(v₋ − vₛ)/R₁ + v₋/Rᵢ + (v₋ − vₒ)/R₂ = 0', '(vₒ − v₋)/R₂ + (vₒ + A·v₋)/Rₒ = 0'] }],
        ['SOLVE', `Solve the pair with vₛ = 1 V: <b>vₒ/vₛ = ${show(vo)}</b>, and v₋ is only ${num(vm * 1e6)} µV.`, { ok: ['R2'], tag: { m: `v₋ = ${num(vm * 1e6)} µV`, o: show(vo) }, work: `vₒ/vₛ = ${show(vo)}` }],
        ['PATTERN', `The ideal answer is ${num(ideal)}, so the error is ${num(err, 2)}%. That is why you use the ideal rules unless the question gives you A, Rᵢ and Rₒ.`, { on: ['Ri', 'Ro', 'E'], work: `ideal: −R₂/R₁ = ${num(ideal)}` }]
      ]) };
  } });

  add({ id: 'realbuf', group: 'real', name: 'Buffer gain, non-ideal', pat: 'Linear model of the voltage follower', src: 'SLIDES 6–7', sets: [{ nm: 'LM324', A: 1e5, Ri: 1e3, Ro: 0.02, ri: '1 MΩ', ro: '20 Ω' }, { nm: 'LMC6492', A: 5e4, Ri: 1e4, Ro: 0.15, ri: '10 MΩ', ro: '150 Ω' }, { nm: 'MAX4240', A: 2e4, Ri: 4.5e4, Ro: 0.16, ri: '45 MΩ', ro: '160 Ω' }], make: ({ nm, A, Ri, Ro, ri, ro }) => {
    const x = Ri / (Ro + A * Ri), gain = 1 / (1 + x), At = A.toLocaleString('en-US');
    return { ask: `Find Vₒ/Vₛ for a buffer built with an ${nm}.`, ans: gain, out: 2, net: { n: 4, els: [src(1, 1), r(1, 2, Ri), r(2, 3, Ro), { k: 'E', a: 3, b: 0, c: 1, d: 2, gain: A }] },
      frames: build(S.mbuf({ Ri: ri, Ro: ro }), [
        ['LOOK', `A buffer built with an ${nm}: A = ${At}, Rᵢ = ${ri}, Rₒ = ${ro}. Its linear model is already drawn. Find Vₒ/Vₛ.`],
        ['SPOT', 'Everything is in <b>one loop</b>: Vₛ, Rᵢ, Rₒ and the source A·Vᵢₙ. One loop means one current, so use KVL, not KCL.', { on: ['Ri', 'Ro', 'E'], work: 'one loop → KVL' }],
        ['v₊', 'The + input is at Vₛ, on the left of Rᵢ.', { on: ['vs'], work: 'v₊ = Vₛ' }],
        ['v₋', 'The − input is wired to Vₒ, on the right of Rᵢ. So the control voltage Vᵢₙ is the drop across Rᵢ.', { on: ['Ri'], flow: { i: [1, 'I'] }, work: 'Vᵢₙ = Rᵢ·I' }],
        ['KCL', 'Here KVL replaces KCL. Go once round the whole loop, then once round the right-hand part to get Vₒ.', { on: ['vs', 'Ri', 'Ro', 'E'], work: ['−Vₛ + Rᵢ·I + Rₒ·I + A·Vᵢₙ = 0', '−Vₒ + Rₒ·I + A·Vᵢₙ = 0'] }],
        ['SOLVE', `Divide the second by the first and put the numbers in: <b>Vₒ/Vₛ = ${gain.toFixed(5)}</b>.`, { ok: ['Ro', 'E'], tag: { o: `${gain.toFixed(5)}·Vₛ` }, work: ['Vₒ/Vₛ = 1/(1 + Rᵢ/(Rₒ + A·Rᵢ))', `Vₒ/Vₛ = ${gain.toFixed(5)}`] }],
        ['PATTERN', 'As A → ∞ the fraction vanishes and the gain becomes exactly 1: the ideal follower.', { on: ['E'], work: 'A → ∞ : Vₒ/Vₛ → 1' }]
      ]) };
  } });

  pack.demos = D;
  pack.demoGroups = G.map(([id, name, tell]) => ({ id, unit: 'c4', name, tell, phases: PHASES }));
  window.EEC_DEMO = { el, wire, gnd, dot, term, lab, txt, build, S }; // the drawing tools, shared with packs/eec-demo5.js
  pack.demoSub = (html) => subs(html, '<sub>', '</sub>').replace(/_([A-Za-z0-9]+)/g, '<sub>$1</sub>');
})();
