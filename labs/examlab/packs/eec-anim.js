/* EXAMLAB // ELECTRIC CIRCUITS · animations for the LEARN section.
 * Each entry plays one class-slide example step by step: anim() → [{ fig, note }]. Numbers come from the
 * solver (packs/eec-kit.js) where a circuit is drawn, so frames and answers cannot drift apart.
 * window.EEC_ANIM_ENDS holds the class answer each animation must end on (checked by tools/check-eec.mjs). */
(function () {
  'use strict';
  const C = window.EEC, { num, frac } = C, esc = window.EK.esc;
  const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'eec');
  if (!pack) return;
  const F = (fig, note) => ({ fig, note });
  const col = (...parts) => `<div class="ek-stack">${parts.filter(Boolean).join('')}</div>`;
  const boxes = (label, items, cls) => `<div class="ek-boxes"><label>${esc(label)}</label>${items.map((x, i) => `<b class="${(cls && cls[i]) || ''}">${esc(x)}</b>`).join('')}</div>`;
  const R = (v, x) => Object.assign({ k: 'R', v, label: `${num(v)} kΩ` }, x || {});
  const V = (v, x) => Object.assign({ k: 'V', v, label: `${num(v)} V` }, x || {});
  const I = (v, dir, x) => Object.assign({ k: 'I', v, dir, label: `${num(v)} mA` }, x || {});
  const sh = (...parts) => ({ at: 'shunt', parts }), se = (p) => Object.assign({ at: 'series' }, p);
  const OUT = (label, ab) => ({ at: 'out', label: label || '', ab: !!ab });
  const draw = (items, st) => C.ladderSvg(items, { st });
  const A = {}, ENDS = {};

  /* ═════ CH4 ═════ */
  A.oainv = () => {
    const vs = 2, R1 = 1, R2 = 5, i = vs / R1, vo = -i * R2, L = { R1: '1 kΩ', R2: '5 kΩ', vin: 'vs = 2 V' };
    return [
      F(C.opampSvg('inv', L), 'Inverting amplifier: R₁ = 1 kΩ in, R₂ = 5 kΩ feedback, + input grounded.'),
      F(C.opampSvg('inv', L, { st: { amp: 'cur' } }), 'Ideal op-amp: v₊ = 0, and infinite gain makes v₋ = v₊ = 0 (a "virtual ground").'),
      F(C.opampSvg('inv', L, { st: { in: 'cur' } }), `Current through R₁: (vₛ − v₋)/R₁ = (2 − 0)/1k = <b>${num(i)} mA</b>.`),
      F(C.opampSvg('inv', L, { st: { fb: 'cur' } }), `No current enters the op-amp (i₋ = 0), so the same ${num(i)} mA must go on through R₂, towards the output.`),
      F(C.opampSvg('inv', L, { st: { fb: 'ok' } }), `So vₒ = v₋ − i·R₂ = 0 − ${num(i)} × 5 = <b>${num(vo)} V</b>. Gain G = vₒ/vₛ = −R₂/R₁ = −5.`)
    ];
  };
  ENDS.oainv = 'G = vₒ/vₛ = −R₂/R₁ = −5';

  A.oanoninv = () => {
    const L = { R1: '1 kΩ', R2: '100 kΩ', vin: 'Vs = 1 mV' };
    return [
      F(C.opampSvg('noninv', L), 'Non-inverting amplifier (class "learning extension"): 1 mV in, R₁ = 1 kΩ, R₂ = 100 kΩ.'),
      F(C.opampSvg('noninv', L, { st: { amp: 'cur' } }), 'v₊ = Vₛ = 1 mV, and infinite gain gives v₋ = v₊ = 1 mV.'),
      F(C.opampSvg('noninv', L, { st: { fb: 'cur', r1: 'cur' } }), 'i₋ = 0, so R₂ and R₁ carry the same current: they form an "inverse voltage divider" with v₋ = R₁/(R₁ + R₂)·Vₒ.'),
      F(C.opampSvg('noninv', L, { st: { fb: 'ok', r1: 'ok' } }), 'Vₒ = (100k + 1k)/1k × Vₛ = 101 × 1 mV = <b>0.101 V</b>. G = 1 + R₂/R₁ = 101.')
    ];
  };
  ENDS.oanoninv = 'G = 1 + R₂/R₁ = 101';

  A.oaout = () => {
    const L = { R1: '2 kΩ', R2: '12 kΩ', vin: '12 V', load: '10 kΩ', loadNote: 'Iₒ ↓' };
    return [
      F(C.opampSvg('noninv', L), 'Class example: find Iₒ. 12 V into the + input; 12 kΩ feedback, 2 kΩ to ground, 10 kΩ load.'),
      F(C.opampSvg('noninv', L, { st: { amp: 'cur' } }), 'v₊ = 12 V, so v₋ = 12 V. Rᵢ = ∞ so i₋ = 0.'),
      F(C.opampSvg('noninv', L, { st: { fb: 'cur', r1: 'cur' } }), 'KCL at v₋: (12 − Vₒ)/12k + 12/2k = 0 → <b>Vₒ = 84 V</b>.'),
      F(C.opampSvg('noninv', L, { st: { load: 'ok' } }), 'Iₒ = Vₒ/10k = <b>8.4 mA</b>. (The op-amp output also feeds the 12k + 2k path: 6 mA, so it supplies 14.4 mA in all.)')
    ];
  };
  ENDS.oaout = '8.4 mA';

  A.oadiff = () => {
    const L = { R1: '1 kΩ', R2: '5 kΩ', R3: '1 kΩ', R4: '5 kΩ', v1: 'v1 = 1 V', v2: 'v2 = 3 V' };
    return [
      F(C.opampSvg('diff', L), 'Difference amplifier with R₄ = R₂ = 5 kΩ and R₃ = R₁ = 1 kΩ; v₁ = 1 V, v₂ = 3 V.'),
      F(C.opampSvg('diff', L, { st: { in2: 'cur', r4: 'cur' } }), 'i₊ = 0, so R₃ and R₄ are a plain divider: v₊ = 5/(1 + 5) × 3 = 2.5 V.'),
      F(C.opampSvg('diff', L, { st: { amp: 'cur' } }), 'Infinite gain: v₋ = v₊ = 2.5 V.'),
      F(C.opampSvg('diff', L, { st: { in: 'cur', fb: 'cur' } }), 'KCL at v₋: (1 − 2.5)/1k + (vₒ − 2.5)/5k = 0 → vₒ = 2.5 + 7.5 = 10 V.'),
      F(C.opampSvg('diff', L, { st: { fb: 'ok' } }), 'Check with the matched formula: vₒ = (R₂/R₁)(v₂ − v₁) = 5 × (3 − 1) = <b>10 V</b>.')
    ];
  };
  ENDS.oadiff = '10 V';

  A.oasat = () => {
    const L = { R1: '1 kΩ', R2: '4 kΩ', vin: 'v1', off: '0.5 V', sup: '±10 V' };
    const line = [[-2.4, -10], [-1.6, -10], [2.4, 10], [3, 10]];
    const curve = (o) => C.waveSvg(line, Object.assign({ xl: 'v1 (V)', yl: 'vo (V)', xt: [-1.6, 0.4, 2.4], yt: [-10, -2, 10] }, o));
    return [
      F(C.opampSvg('noninv', L), 'Class example: a 0.5 V source under the 1 kΩ creates an offset; the op-amp runs from ±10 V.'),
      F(C.opampSvg('noninv', L, { st: { amp: 'cur' } }), 'v₊ = v₁ → v₋ = v₁. KCL at v₋: (v₁ − 0.5)/1k + (v₁ − vₒ)/4k = 0.'),
      F(curve({ mark: [[0, -2, 'offset −2 V']] }), 'Linear range: <b>vₒ = 5v₁ − 2</b>. Slope dvₒ/dv₁ = 5 V/V; at v₁ = 0 the output is −2 V (the offset).'),
      F(curve({ mark: [[2.4, 10, '+10 V'], [-1.6, -10, '−10 V']] }), 'The output cannot pass the supply: it saturates at +10 V for v₁ ≥ 2.4 V and at −10 V for v₁ ≤ −1.6 V. Transfer curve: <b>vₒ = 5v₁ − 2</b> between the rails.')
    ];
  };
  ENDS.oasat = 'vₒ = 5v₁ − 2</b> between';

  /* ═════ CH5 ═════ */
  A.lnhomog = () => {
    const items = [sh(V(12)), se(R(2)), sh(R(3)), se(R(4)), sh(R(2)), OUT('Vout')];
    const real = C.ladderRun(items, 'open').vout;
    return [
      F(draw(items), 'Class example: find Vout. Homogeneity: assume the answer and work backwards to the source.'),
      F(draw(items, { 4: 'cur' }), 'Assume Vout = V₂ = 1 V. Then I₂ = 1/2k = <b>0.5 mA</b> through the 2 kΩ.'),
      F(draw(items, { 3: 'cur', 4: 'ok' }), 'The 4 kΩ carries the same 0.5 mA: V₁ = 4k × 0.5 + 1 = <b>3 V</b>.'),
      F(draw(items, { 2: 'cur', 3: 'ok', 4: 'ok' }), 'I₁ = V₁/3k = 1 mA, so the 2 kΩ next to the source carries Iₒ = I₁ + I₂ = <b>1.5 mA</b>.'),
      F(draw(items, { 0: 'cur', 1: 'cur', 2: 'ok', 3: 'ok', 4: 'ok' }), 'Source needed: Vₒ = 2k × 1.5 + 3 = <b>6 V</b>. So 6 V in gives 1 V out.'),
      F(draw(items, { 4: 'ok' }), `Everything scales with the source: 12 V is twice 6 V, so <b>Vout = ${num(real)} V</b>.`)
    ];
  };
  ENDS.lnhomog = 'Vout = 2 V';

  A.lnsuper = () => {
    const items = [sh(R(1)), se(R(2)), sh(I(2, 'up', { id: 'i' })), se(V(3, { pol: -1, id: 'v' })), sh(R(6)), OUT('Vo')];
    const a = C.ladderRun(items, 'open', { kill: true, keep: 'i' }).vout, b = C.ladderRun(items, 'open', { kill: true, keep: 'v' }).vout, t = C.ladderRun(items, 'open').vout;
    return [
      F(draw(items), 'Class example: find Vₒ by source superposition. Two independent sources: 2 mA and 3 V.'),
      F(draw(items, { 3: 'off', 2: 'cur' }), 'Keep the 2 mA source; turn the 3 V source OFF → a short circuit.'),
      F(draw(items, { 3: 'off', 2: 'cur', 4: 'ok' }), `Current divider: the 6 kΩ gets 2 × (1k + 2k)/(1k + 2k + 6k) = 2/3 mA, so V′ₒ = 6k × 2/3 = <b>${num(a)} V</b>.`),
      F(draw(items, { 2: 'off', 3: 'cur' }), 'Now keep the 3 V source; turn the 2 mA source OFF → an open circuit.'),
      F(draw(items, { 2: 'off', 3: 'cur', 4: 'ok' }), `Voltage divider: V″ₒ = 3 × 6k/(1k + 2k + 6k) = <b>${num(b)} V</b>.`),
      F(draw(items, { 4: 'ok' }), `Add the two parts: Vₒ = ${num(a)} + ${num(b)} = <b>${num(t)} V</b>.`)
    ];
  };
  ENDS.lnsuper = 'Vₒ = 4 + 2 = <b>6 V';

  A.lnsrctr = () => {
    const s0 = [sh(V(12)), se(R(3)), sh(R(6)), se(R(2)), sh(I(2, 'up')), se(R(4)), sh(R(8)), OUT('Vo')];
    const s1 = [sh(I(4, 'up')), sh(R(3)), sh(R(6)), se(R(2)), sh(I(2, 'up')), se(R(4)), sh(R(8)), OUT('Vo')];
    const s2 = [sh(I(4, 'up')), sh(R(2)), se(R(2)), sh(I(2, 'up')), se(R(4)), sh(R(8)), OUT('Vo')];
    const s3 = [sh(V(8)), se(R(2)), se(R(2)), sh(I(2, 'up')), se(R(4)), sh(R(8)), OUT('Vo')];
    const s4 = [sh(I(2, 'up')), sh(R(4)), sh(I(2, 'up')), se(R(4)), sh(R(8)), OUT('Vo')];
    const s5 = [sh(I(4, 'up')), sh(R(4)), se(R(4)), sh(R(8)), OUT('Vo')];
    const vo = C.ladderRun(s0, 'open').vout;
    return [
      F(draw(s0), 'Class example: solve by source transformation.'),
      F(draw(s1, { 0: 'cur', 1: 'cur' }), '12 V in series with 3 kΩ → a current source 12 V/3k = <b>4 mA</b> in parallel with 3 kΩ.'),
      F(draw(s2, { 1: 'cur' }), 'The 3 kΩ and 6 kΩ are now in parallel: 3 ∥ 6 = <b>2 kΩ</b>.'),
      F(draw(s3, { 0: 'cur', 1: 'cur' }), 'Back the other way: 4 mA ∥ 2 kΩ → <b>8 V</b> in series with 2 kΩ. The two 2 kΩ are now in series: 4 kΩ.'),
      F(draw(s4, { 0: 'cur', 1: 'cur' }), '8 V in series with 4 kΩ → 8 V/4k = <b>2 mA</b> in parallel with 4 kΩ.'),
      F(draw(s5, { 0: 'cur' }), 'The two 2 mA sources are in parallel and add: <b>4 mA</b>.'),
      F(draw(s5, { 3: 'ok' }), `Current divider: Iₒ = 4 × 4k/(4k + 4k + 8k) = 1 mA through the 8 kΩ, so <b>Vₒ = ${num(vo)} V</b>.`)
    ];
  };
  ENDS.lnsrctr = 'Vₒ = 8 V';

  A.thvth = () => {
    const s0 = [sh(V(12)), se(R(3)), sh(R(6)), se(R(2)), sh(I(2, 'up')), se(R(4)), sh(R(8)), OUT('Vo')];
    const s1 = [sh(V(8)), se(R(4)), sh(I(2, 'up')), se(R(4)), sh(R(8)), OUT('Vo')];
    const s2 = [sh(V(16)), se(R(4)), se(R(4)), sh(R(8)), OUT('Vo')];
    return [
      F(draw(s0), 'Class example: compute Vₒ using Thevenin. Take the 12 V, 3k, 6k, 2k part as "part A".'),
      F(draw(s0, { 0: 'cur', 1: 'cur', 2: 'cur' }), 'Open-circuit voltage of part A: divider, V_TH = 6/(3 + 6) × 12 = <b>8 V</b>.'),
      F(draw(s0, { 0: 'off', 1: 'cur', 2: 'cur', 3: 'cur' }), 'R_TH: short the 12 V source and look in: 3 ∥ 6 + 2 = <b>4 kΩ</b>.'),
      F(draw(s1, { 0: 'ok', 1: 'ok' }), 'The circuit becomes 8 V with 4 kΩ, then the 2 mA source, 4 kΩ and 8 kΩ.'),
      F(draw(s1, { 0: 'cur', 1: 'cur', 2: 'cur' }), 'Thevenin once more: open-circuit voltage by KVL, 4k × 2 mA + 8 V = <b>16 V</b>; R = <b>4 kΩ</b>.'),
      F(draw(s2, { 3: 'ok' }), `A simple voltage divider: Vₒ = 8/(4 + 4 + 8) × 16 = <b>${num(C.ladderRun(s0, 'open').vout)} V</b>.`)
    ];
  };
  ENDS.thvth = 'Vₒ = 8/(4 + 4 + 8) × 16 = <b>8 V';

  A.thnorton = () => {
    const s0 = [sh(V(12)), se(R(3)), sh(I(2, 'down')), se(R(4)), sh(R(2)), OUT('Vo')];
    const vo = C.ladderRun(s0, 'open').vout;
    return [
      F(draw(s0), 'Class extension: compute Vₒ using Norton. Part A = the 12 V, 3 kΩ and 2 mA source.'),
      F(draw(s0, { 0: 'off', 1: 'cur', 2: 'off' }), 'R_N: sources off (12 V → short, 2 mA → open). Looking in: <b>R_N = 3 kΩ</b>.'),
      F(draw(s0, { 0: 'cur', 1: 'cur', 2: 'cur' }), 'Short the terminals of part A: I_SC = 12 V/3k − 2 mA = <b>2 mA</b>.'),
      F(draw([sh(I(2, 'up')), sh(R(3)), se(R(4)), sh(R(2)), OUT('Vo')], { 0: 'ok', 1: 'ok' }), 'Norton circuit: 2 mA in parallel with 3 kΩ, then the 4 kΩ and 2 kΩ of part B.'),
      F(draw([sh(I(2, 'up')), sh(R(3)), se(R(4)), sh(R(2)), OUT('Vo')], { 3: 'ok' }), `Current divider: I = 3k/(3k + 6k) × 2 mA = 2/3 mA, so Vₒ = 2k × 2/3 = <b>${frac(vo)} V</b>.`)
    ];
  };
  ENDS.thnorton = '4/3 V';

  A.thdep = () => {
    const E = { k: 'E', gain: 2, ctrl: { i: 'x' }, label: '2000 Ix' };
    const s0 = [sh(E), se(R(2)), sh(R(1, { id: 'x', note: 'Ix ↓' })), se(R(3)), sh(R(2)), OUT('', true)];
    const probe = s0.slice(0, 5).concat([sh(I(1, 'up', { label: '1 mA probe' })), OUT('VP', true)]);
    const rth = C.thevenin(s0).rth;
    return [
      F(draw(s0), 'Class example: find the Thevenin equivalent at A–B. The only source is the dependent 2000·Ix.'),
      F(draw(s0, { 0: 'cur' }), 'Only dependent sources: the circuit cannot start itself, so <b>V_TH = 0</b>. To get R_TH we must probe it.'),
      F(draw(probe, { 5: 'cur' }), 'Apply a 1 mA current probe at A–B and find the node voltages V₁ (top of the 1 kΩ) and V₂ = V_P.'),
      F(draw(probe, { 2: 'cur', 0: 'cur' }), 'Node V₁: (V₁ − 2000Iₓ)/2k + V₁/1k + (V₁ − V₂)/3k = 0, with the control Iₓ = V₁/1k.'),
      F(draw(probe, { 4: 'cur', 5: 'cur' }), 'Node V₂: (V₂ − V₁)/3k + V₂/2k = 1 mA. Solving: 5V₁ − 2V₂ = 0 and −2V₁ + 5V₂ = 6 → V₂ = 30/21 = 10/7 V.'),
      F(draw(s0), `R_TH = V_P/I_P = (10/7 V)/(1 mA) = <b>${frac(rth)} kΩ</b> (≈ ${num(rth)} kΩ), and V_TH = 0.`)
    ];
  };
  ENDS.thdep = '10/7 kΩ';

  A.thmixed = () => {
    const E = { k: 'E', gain: 1, ctrl: { v: 'x' }, label: '1 Vx', pol: -1 };
    const s0 = [sh(V(12, { id: 's1' })), se(R(2)), sh(R(2, { id: 'x', note: '+ Vx −' })), se(E), se(R(2)), OUT('', true)];
    const th = C.thevenin(s0);
    const kill = C.ladderRun([sh(V(12)), se(R(2)), sh(R(2)), se({ k: 'W' }), se(R(2)), OUT('', true)], 'test', { kill: true }).vout;
    return [
      F(draw(s0), 'Mixed sources (an example in the style of the slides): an independent 12 V and a dependent source 1·Vₓ. We need two circuits: open and short.'),
      F(draw(s0, { 2: 'cur', 3: 'cur' }), `Open circuit: no current in the last 2 kΩ, so the two 2 kΩ form a divider: Vₓ = 12 × 2/4 = 6 V. The source's + faces a, so v_OC = Vₓ + 1·Vₓ = <b>${num(th.voc)} V</b>.`),
      F(draw(s0, { 4: 'cur' }), `Short a–b: current now flows through the last 2 kΩ and Vₓ changes. KCL at the top of the 2 kΩ: (12 − Vₓ)/2 = Vₓ/2 + 2Vₓ/2 → Vₓ = 3 V, i_SC = 2Vₓ/2k = <b>${num(th.isc)} mA</b>.`),
      F(draw(s0, { 3: 'cur' }), `Killing every source and combining resistors would give ${num(kill)} kΩ: wrong, because the dependent source stays active.`),
      F(draw(s0, { 4: 'ok' }), `R_TH = v_OC/i_SC = ${num(th.voc)}/${num(th.isc)} = <b>${num(th.rth)} kΩ</b>.`)
    ];
  };

  A.thmaxp = () => {
    const pts = []; for (let r = 0; r <= 30; r += 1) pts.push([r, (100 * r) / ((6 + r) * (6 + r))]);
    const plot = (o) => C.waveSvg(pts, Object.assign({ xl: 'RL (kΩ)', yl: 'P (mW)', xt: [6, 12, 18, 24, 30], yt: [25 / 6], tickBelow: true }, o));
    return [
      F(boxes('class example', ['2 mA', '4 kΩ', '3 kΩ', '6 kΩ', '3 V'], []), 'Class example: find R_L for maximum power transfer, and that power. Sources: 2 mA and 3 V; resistors 4k, 3k, 6k.'),
      F(boxes('R_TH', ['4k', '+', '3k ∥ 6k', '=', '6 kΩ'], ['', '', '', '', 'ok']), 'Independent sources only: turn them off and look in from the load: R_TH = 4k + 3k ∥ 6k = <b>6 kΩ</b>. So <b>R_L = 6 kΩ</b>.'),
      F(boxes('v_OC', ['I₁ = 2 mA', 'I₂ = 1/3 mA', 'v_OC = 4k·I₁ + 6k·I₂'], ['', '', 'ok']), 'For the power value we also need V_TH. Loops: I₁ = 2 mA, 3k(I₂ − I₁) + 6k·I₂ + 3 = 0 → I₂ = 1/3 mA; v_OC = 8 + 2 = <b>10 V</b>.'),
      F(plot({}), 'Power in the load as R_L varies: P = R_L·V_TH²/(R_TH + R_L)². Too small or too large a load both lose.'),
      F(plot({ mark: [[6, 25 / 6, 'max']] }), 'The peak is at R_L = R_TH = 6 kΩ: P_max = V_TH²/(4R_TH) = 100/24 = <b>25/6 mW</b> (≈ 4.17 mW).')
    ];
  };
  ENDS.thmaxp = '25/6 mW';
  ENDS.thmixed = '<b>4 kΩ</b>';

  /* ═════ CH6 ═════ */
  A.capi = () => {
    const v = [[0, 0], [6, 24], [8, 0], [10, 0]], i = [[0, 0], [0, 20], [6, 20], [6, -60], [8, -60], [8, 0], [10, 0]];
    const vp = (o) => C.waveSvg(v, Object.assign({ yl: 'v (V)' }, o));
    return [
      F(vp({}), 'Class example: C = 5 µF with this voltage. Determine the current: i = C·dv/dt.'),
      F(vp({ band: [0, 6] }), '0 to 6 ms: slope 24 V/6 ms = 4 V/ms. i = 5 µF × 4 V/ms = <b>20 mA</b>.'),
      F(vp({ band: [6, 8] }), '6 to 8 ms: slope −24 V/2 ms = −12 V/ms. i = 5 × (−12) = <b>−60 mA</b>.'),
      F(vp({ band: [8, 10] }), 'After 8 ms the voltage is flat: i = 0 (steady state, an open circuit).'),
      F(col(vp({}), C.waveSvg(i, { yl: 'i (mA)' })), 'The current is a staircase: <b>20 mA, then −60 mA</b>, then 0. The voltage never jumps; the current may.')
    ];
  };
  ENDS.capi = '20 mA, then −60 mA';

  A.capv = () => {
    const i = [[0, 0], [5, 15], [5, -10], [10, -10], [10, 0], [12, 0]];
    const v = []; for (let t = 0; t <= 5; t += 0.5) v.push([t, (3 / 8) * t * t]); v.push([10, 75 / 8 - 12.5]); v.push([12, 75 / 8 - 12.5]);
    const ip = (o) => C.waveSvg(i, Object.assign({ yl: 'i (µA)', yt: [15, -10] }, o));
    return [
      F(ip({}), 'Class sample problem: C = 4 µF, everything zero before t = 0. Compute v(t).'),
      F(ip({ band: [0, 5] }), '0 < t < 5 ms: i = 3t µA (t in ms). v = (1/C)∫i = (3/4)·t²/2 = (3/8)t² mV. At 5 ms: <b>75/8 mV</b> (≈ 9.38 mV).'),
      F(ip({ band: [5, 10] }), '5 < t < 10 ms: i = −10 µA. v falls by 10/4 = 2.5 mV per ms: v = 75/8 − 2.5(t − 5) mV.'),
      F(col(ip({}), C.waveSvg(v, { yl: 'v (mV)', yt: [75 / 8, 75 / 8 - 12.5] })), 'Charge at 5 ms: q = Cv = 4 µF × 75/8 mV = 75/2 nC. At 10 ms the voltage is 75/8 − 12.5 = <b>−3.125 mV</b>, and it stays there.')
    ];
  };
  ENDS.capv = '−3.125 mV';

  A.capw = () => [
    F(boxes('before', ['C_out 450 fF @ 1.5 V', 'C_cell 50 fF @ 3 V'], ['', 'cur']), 'Class DRAM example: a cell capacitor (50 fF, storing a 1 at 3 V) is switched onto the line capacitance (450 fF at 1.5 V).'),
    F(boxes('charge', ['1.5 × 450 = 675 fC', '3 × 50 = 150 fC', 'total 825 fC'], ['', '', 'ok']), 'No charge is lost, so add the charges: Q = 675 + 150 = 825 fC.'),
    F(boxes('after', ['500 fF', 'V = 825/500'], ['', 'ok']), 'After closing the switch both share one voltage: V = Q/(C_out + C_cell) = 825/500 = <b>1.65 V</b>.'),
    F(boxes('lesson', ['only +0.15 V', 'sense amplifiers', 'refresh'], ['cur', '', '']), 'Even at full charge the line moves by only 0.15 V: sense amplifiers are needed, and the cell must be refreshed after a read. Result: <b>1.65 V</b>.')
  ];
  ENDS.capw = '1.65 V';

  A.indv = () => {
    const i = [[0, 0], [2, 20], [4, 0], [5, 0]], v = [[0, 0], [0, 100], [2, 100], [2, -100], [4, -100], [4, 0], [5, 0]];
    const ip = (o) => C.waveSvg(i, Object.assign({ yl: 'i (mA)' }, o));
    return [
      F(ip({}), 'Class example: L = 10 mH carries this current. Find the voltage: v = L·di/dt.'),
      F(ip({ band: [0, 2] }), '0 to 2 ms: slope 20 mA/2 ms = 10 A/s. v = 10 mH × 10 A/s = <b>100 mV</b>.'),
      F(ip({ band: [2, 4] }), '2 to 4 ms: slope −10 A/s, so v = <b>−100 mV</b>.'),
      F(col(ip({}), C.waveSvg(v, { yl: 'v (mV)' })), 'Energy stored between 2 and 4 ms: ½L·i(4)² − ½L·i(2)² = 0 − ½ × 10 mH × (20 mA)² = <b>−2 µJ</b>: negative, the inductor gives back what it stored.')
    ];
  };
  ENDS.indv = '−2 µJ';

  A.indi = () => {
    const v = [[0, 0], [0, 2], [2, 2], [2, 0], [4, 0]], i = [[0, 2], [2, 42], [4, 42]];
    return [
      F(C.waveSvg(v, { yl: 'v (V)', xl: 't (s)' }), 'Class sample problem: L = 0.1 H, i(0) = 2 A, this voltage across it. Find i(t) and the energies.'),
      F(C.waveSvg(v, { yl: 'v (V)', xl: 't (s)', band: [0, 2] }), '0 < t ≤ 2 s: ∫v = 2t, so i = 2 + 2t/0.1 = 2 + 20t A. At 2 s: <b>42 A</b>.'),
      F(col(C.waveSvg(v, { yl: 'v (V)', xl: 't (s)' }), C.waveSvg(i, { yl: 'i (A)', xl: 't (s)' })), 'After 2 s v = 0, so the current stays at 42 A (an inductor current cannot jump).'),
      F(boxes('energy', ['w(0) = 0.2 J', 'w(0,2) = 88 J', 'total 88.2 J'], ['', '', 'ok']), 'Initial: ½ × 0.1 × 2² = 0.2 J. Stored between 0 and 2 s: ½ × 0.1 × (42² − 2²) = 88 J. Total: ½ × 0.1 × 42² = <b>88.2 J</b>.')
    ];
  };
  ENDS.indi = '88.2 J';

  A.cldc = () => {
    const L1 = { k: 'L', id: 'L1', label: '2 mH' }, L2 = { k: 'L', id: 'L2', label: '4 mH' }, C1 = { k: 'C', id: 'C1', label: '20 µF' }, C2 = { k: 'C', id: 'C2', label: '50 µF' };
    const items = [sh(V(9, { label: '9 V' })), se(R(6, { label: '6 Ω' })), se(L1), sh(C1), sh(I(3, 'up', { label: '3 A' })), se(R(3, { label: '3 Ω' })), se(L2), sh(C2), sh(R(6, { label: '6 Ω' }))];
    const r = C.ladderRun(items, 'open'), iL1 = r.iThrough('L1'), iL2 = r.iThrough('L2'), v1 = r.vAcross('C1'), v2 = r.vAcross('C2');
    const w = (x) => num(x);
    return [
      F(draw(items), 'Class example: find the total energy stored. The circuit has been on a long time (DC steady state).'),
      F(draw(items, { 2: 'ok', 6: 'ok', 3: 'dim', 7: 'dim' }), 'Steady state: inductors act as SHORT circuits, capacitors as OPEN circuits.'),
      F(draw(items, { 4: 'cur' }), `KCL at the node A between them: −3 + V_A/9 + (V_A − 9)/6 = 0 → V_A = 81/5 = 16.2 V.`),
      F(draw(items, { 2: 'cur', 6: 'cur' }), `Then I_L1 = ${num(iL1)} A, I_L2 = V_A/9 = ${num(iL2)} A, V_C1 = ${num(v1)} V, V_C2 = 6/(6 + 3)·V_A = ${num(v2)} V.`),
      F(boxes('energy (mJ)', [`L1 ${w(0.5 * 2 * iL1 * iL1)}`, `L2 ${w(0.5 * 4 * iL2 * iL2)}`, `C1 ${w(0.5 * 20 * v1 * v1 / 1000)}`, `C2 ${w(0.5 * 50 * v2 * v2 / 1000)}`], ['ok', 'ok', 'ok', 'ok']), `w = ½Li² and ½Cv²: 1.44 mJ, 6.48 mJ, 2.62 mJ and <b>2.92 mJ</b>.`)
    ];
  };
  ENDS.cldc = '2.92 mJ';

  const eqSteps = (kind, steps) => steps.map(([items, st, note]) => F(C.ladderSvg(items, { st, ground: false }), note));
  A.clceq = () => {
    const P = (v) => ({ k: 'C', v, label: `${num(v)} µF` }), IN = { at: 'in', label: 'Ceq →' };
    const s0 = [IN, se(P(3)), se(P(12)), sh(P(6), P(3)), sh(P(2))];
    return eqSteps('C', [
      [s0, {}, 'Class extension: find Ceq. (The 2 µF and 4 µF in parallel are drawn already combined: 2 + 4 = 6 µF.)'],
      [s0, { 3: 'cur' }, '6 µF in series with 3 µF: 6·3/(6 + 3) = <b>2 µF</b>.'],
      [[IN, se(P(3)), se(P(12)), sh(P(2)), sh(P(2))], { 3: 'cur', 4: 'cur' }, 'That 2 µF is in parallel with the other 2 µF: they add, <b>4 µF</b>.'],
      [[IN, se(P(3)), se(P(12)), sh(P(4))], { 2: 'cur', 3: 'cur' }, '12 µF in series with 4 µF: 12·4/16 = <b>3 µF</b>.'],
      [[IN, se(P(3)), sh(P(3))], { 1: 'cur', 2: 'cur' }, `Finally 3 µF in series with 3 µF: <b>Ceq = ${frac(C.ladderEq(s0, 'C'))} µF</b>.`]
    ]);
  };
  ENDS.clceq = 'Ceq = 3/2 µF';

  A.clleq = () => {
    const P = (v) => ({ k: 'L', v, label: `${num(v)} mH` }), IN = { at: 'in', label: 'Leq →' };
    const s0 = [IN, se(P(6)), sh(P(6)), sh(P(6), P(2))];
    return eqSteps('L', [
      [s0, {}, 'Class extension (all inductors 6 mH, plus one 2 mH): find Leq. Identify the nodes first; this is the redrawn layout.'],
      [s0, { 3: 'cur' }, 'Series inductors add, like resistors: 6 + 2 = <b>8 mH</b>.'],
      [[IN, se(P(6)), sh(P(6)), sh(P(8))], { 2: 'cur', 3: 'cur' }, 'Parallel, like resistors: 8 ∥ 6 = 48/14 = <b>24/7 mH</b>.'],
      [[IN, se(P(6)), sh(P(24 / 7))], { 1: 'cur', 2: 'cur' }, `Plus the 6 mH in series: <b>Leq = ${frac(C.ladderEq(s0, 'L'))} mH</b> (≈ ${num(C.ladderEq(s0, 'L'))} mH).`]
    ]);
  };
  ENDS.clleq = 'Leq = 66/7 mH';

  A.clseries = () => [
    F(boxes('in series', ['2 µF: +2 V', '3 µF: −4 V', '6 µF: −1 V'], []), 'Class example: three capacitors in series with initial voltages. Find the equivalent capacitance and initial voltage.'),
    F(boxes('1/Cs', ['1/2', '+ 1/3', '+ 1/6', '= 1'], ['', '', '', 'ok']), 'Series capacitors combine like parallel resistors: 1/Cs = 1/2 + 1/3 + 1/6 = (3 + 2 + 1)/6 = 1 → <b>Cs = 1 µF</b>.'),
    F(boxes('v(t₀)', ['+2 V', '−4 V', '−1 V', '= −3 V'], ['', '', '', 'ok']), 'Initial voltages add algebraically; the polarity follows the reference direction: v(t₀) = 2 − 4 − 1 = <b>−3 V</b>.')
  ];
  ENDS.clseries = '−3 V';

  A.oainteg = () => {
    const vin = [[0, 0], [0, 20], [0.1, 20], [0.1, -20], [0.2, -20], [0.2, 20], [0.3, 20], [0.3, -20], [0.4, -20], [0.4, 0]];
    const vo = [[0, 0], [0.1, -2], [0.2, 0], [0.3, -2], [0.4, 0]];
    const ip = (o) => C.waveSvg(vin, Object.assign({ yl: 'v1 (mV)', xl: 't (s)', yt: [20, -20] }, o));
    return [
      F(col(C.opampSvg('integ', { R1: '5 kΩ', C: '0.2 µF', vin: 'v1(t)' }), ip({})), 'Class extension: integrator with R₁ = 5 kΩ, C₂ = 0.2 µF (R₁C₂ = 1 ms), capacitor initially discharged, square-wave input.'),
      F(ip({ band: [0, 0.1] }), '0 < t < 0.1 s: v₁ = 20 mV. ∫v₁ = 20 mV × 0.1 s = 2 mV·s. vₒ = −(1/R₁C₂)·∫ = −2 mV·s/1 ms = <b>−2 V</b> at 0.1 s.'),
      F(ip({ band: [0.1, 0.2] }), '0.1 < t < 0.2 s: v₁ = −20 mV, so the output ramps back up by 2 V: <b>0 V</b> at 0.2 s.'),
      F(col(ip({}), C.waveSvg(vo, { yl: 'vo (V)', xl: 't (s)', yt: [-2] })), 'A square wave in gives a triangle out, between 0 and <b>−2 V</b>.')
    ];
  };
  ENDS.oainteg = '−2 V';

  A.oadiffr = () => {
    const vin = [[0, 0], [5, 10], [10, 0], [12, 0]], vo = [[0, 0], [0, -4], [5, -4], [5, 4], [10, 4], [10, 0], [12, 0]];
    const ip = (o) => C.waveSvg(vin, Object.assign({ yl: 'v1 (V)' }, o));
    return [
      F(col(C.opampSvg('diffr', { R2: '1 kΩ', C: '2 µF', vin: 'v1(t)' }), ip({})), 'Class extension: ideal differentiator, R₂ = 1 kΩ, C₁ = 2 µF, triangle input. vₒ = −R₂C₁·dv₁/dt.'),
      F(ip({ band: [0, 5] }), 'R₂C₁ = 1 kΩ × 2 µF = 2 ms. 0 to 5 ms: slope 10 V/5 ms = 2 V/ms. vₒ = −2 × 2 = <b>−4 V</b>.'),
      F(ip({ band: [5, 10] }), '5 to 10 ms: slope −2 V/ms, so vₒ = <b>+4 V</b>.'),
      F(col(ip({}), C.waveSvg(vo, { yl: 'vo (V)', yt: [-4, 4] })), 'A triangle in gives a square wave out: −4 V, then <b>+4 V</b>. (A real one adds a small R₁ to keep noise down.)')
    ];
  };
  ENDS.oadiffr = '+4 V';

  pack.topics.forEach((t) => { if (A[t.id]) t.anim = A[t.id]; });
  window.EEC_ANIM = A;
  window.EEC_ANIM_ENDS = ENDS;
})();
