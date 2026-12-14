/* EXAMLAB // ELECTRIC CIRCUITS (EEC) · Ch4 operational amplifiers, Ch5 additional analysis techniques,
 * Ch6 capacitance and inductance. Every topic = a short lesson + gen(d): a fresh question at difficulty d (0–100).
 * Circuits are solved by packs/eec-kit.js (nodal analysis), so every answer is computed, not typed in.
 * Units in the questions follow the slides: kΩ, V, mA, mW, µF, mH, ms. */
(function () {
  'use strict';
  const { int, pick, chance, shuffle, sample, tier, esc, table } = window.EK;
  const C = window.EEC;
  const { num, frac } = C;
  const fmt = (unit) => (x) => `${num(x)} ${unit}`;
  const fV = fmt('V'), fmA = fmt('mA'), fk = fmt('kΩ'), fmW = fmt('mW'), fuF = fmt('µF'), fmH = fmt('mH'), fuC = fmt('µC'), fuJ = fmt('µJ'), fmV = fmt('mV');
  const topics = [];
  const T = (t) => topics.push(t);
  /* 3 distinct wrong answers: the listed ones first, then more(i) until there are enough. */
  const fill = (a, w, more) => {
    const out = [], A = String(a);
    const add = (x) => { if (x == null) return; const s = String(x); if (s !== A && !out.includes(s) && !/NaN|Infinity|undefined/.test(s)) out.push(s); };
    w.forEach(add);
    for (let i = 0; out.length < 3 && i < 80; i++) add(more(i));
    return out;
  };
  const MUL = [2, 0.5, -1, 1.5, 3, 0.25, -2, 4, 0.75, -0.5, 1.25, 5];
  const spread = (x, f) => (i) => f(x * MUL[i % MUL.length] + (i >= MUL.length ? i : 0));
  /* a bank of fact questions: [q, a, [wrong...], why] */
  const bank = (items) => () => { const [q, a, w, why] = pick(items); return { q, a, w: shuffle(w).slice(0, 3), why }; };
  const safe = (f) => { try { const x = f(); return isFinite(x) ? x : null; } catch (e) { return null; } };

  /* ── parts ── */
  const RV = [1, 2, 3, 4, 6, 8, 12], VV = [3, 6, 9, 12, 18, 24], IV = [1, 2, 3, 4];
  const R = (v, x) => Object.assign({ k: 'R', v, label: `${num(v)} kΩ` }, x || {});
  const Vs = (v, x) => Object.assign({ k: 'V', v, label: `${num(v)} V` }, x || {});
  const Is = (v, dir, x) => Object.assign({ k: 'I', v, dir, label: `${num(v)} mA` }, x || {});
  const sh = (...parts) => ({ at: 'shunt', parts });
  const se = (p) => Object.assign({ at: 'series' }, p);
  const OUT = (label, ab) => ({ at: 'out', label: label || '', ab: !!ab });
  const draw = (items, o) => C.ladderSvg(items, o);
  const run = (items, mode, o) => C.ladderRun(items, mode, o);
  const clone = (items) => JSON.parse(JSON.stringify(items));
  const sources = (items) => { const out = []; items.forEach((it) => { (it.at === 'shunt' ? it.parts : it.at === 'series' ? [it] : []).forEach((p) => { if (p.k === 'V' || p.k === 'I') out.push(p); }); }); return out; };
  /* The classic mistake: "turn off" sources the wrong way round (V → open, I → short). null if that breaks the circuit. */
  const wrongKill = (items, keepId) => {
    const out = [];
    for (const it of clone(items)) {
      if (it.at === 'series') {
        if (it.k === 'V' && it.id !== keepId) return null;
        if (it.k === 'I' && it.id !== keepId) { out.push(se({ k: 'W' })); continue; }
        out.push(it);
      } else if (it.at === 'shunt') {
        if (it.parts.some((p) => p.k === 'V' && p.id !== keepId)) continue; // open branch
        it.parts = it.parts.map((p) => (p.k === 'I' && p.id !== keepId ? { k: 'W' } : p));
        out.push(it);
      } else out.push(it);
    }
    return out;
  };
  /* Random ladder of independent sources and resistors: a source on the left, then series/shunt sections.
     opt.sections, opt.minSrc, opt.ab (end at terminals a-b), opt.endSeries (last element in series). */
  const randLadder = (d, opt) => {
    const o = opt || {};
    for (let tries = 0; tries < 60; tries++) {
      const n = o.sections || 1 + tier(d, 3), items = [];
      let sid = 0;
      const nid = () => 's' + ++sid;
      items.push(chance(0.65) ? sh(Vs(pick(VV), { id: nid() })) : sh(Is(pick(IV), 'up', { id: nid() })));
      for (let i = 0; i < n; i++) {
        const lastSec = i === n - 1;
        items.push(!lastSec && chance(0.22) ? se(Vs(pick(VV), { id: nid(), pol: chance(0.5) ? 1 : -1 })) : se(R(pick(RV))));
        if (lastSec && o.endSeries) break;
        const r = Math.random();
        items.push(!lastSec && r < 0.3 ? sh(Is(pick(IV), chance(0.6) ? 'up' : 'down', { id: nid() })) : !lastSec && r < 0.42 ? sh(R(pick(RV)), Vs(pick(VV), { id: nid() })) : sh(R(pick(RV))));
      }
      if (sources(items).length < (o.minSrc || 1)) continue;
      items.push(OUT(o.label || (o.ab ? '' : 'Vo'), o.ab));
      try { const r = run(items, 'open'); if (!isFinite(r.vout) || Math.abs(r.vout) > 200) continue; } catch (e) { continue; }
      return items;
    }
    return [sh(Vs(12, { id: 's1' })), se(R(3)), sh(R(6)), OUT(o.label || 'Vo', o.ab)];
  };

  const units = [
    { id: 'c4', name: 'OPERATIONAL AMPLIFIERS', week: 'CH4' },
    { id: 'c5a', name: 'LINEARITY AND SUPERPOSITION', week: 'CH5' },
    { id: 'c5b', name: 'THEVENIN, NORTON, MAX POWER', week: 'CH5' },
    { id: 'c6a', name: 'CAPACITORS AND INDUCTORS', week: 'CH6' },
    { id: 'c6b', name: 'COMBINATIONS AND RC OP-AMPS', week: 'CH6' }
  ];
  const clip = (x, s) => (s ? Math.max(-s, Math.min(s, x)) : x);
  const kO = (v) => `${num(v)} kΩ`;

  /* ═════════════ CH4 OP-AMPS ═════════════ */
  T({
    id: 'oaideal', unit: 'c4', name: 'The ideal op-amp rules',
    lesson: { idea: 'A real op-amp has a huge gain A (10⁵–10⁷), a huge input resistance Rᵢ (10⁵–10¹² Ω) and a small output resistance Rₒ (1–50 Ω). The ideal model takes these to the limit: A = ∞, Rᵢ = ∞, Rₒ = 0.', how: ['Rᵢ = ∞ → no current flows into either input: i₊ = i₋ = 0.', 'A = ∞ (with negative feedback) → the two inputs sit at the same voltage: v₊ = v₋.', 'Then write KCL at the inverting input, using v₋ = v₊.'], trap: 'The OUTPUT can deliver current. Only the two INPUT currents are zero, so never write KCL at the output node expecting 0.' },
    gen: bank([
      ['In the ideal op-amp model, which pair of conditions do you use?', 'i₊ = i₋ = 0 and v₊ = v₋', ['v₊ = v₋ = 0 and iₒ = 0', 'i₊ = i₋ = 0 and vₒ = 0', 'v₊ = 0 and i₋ = iₒ'], 'Infinite input resistance gives zero input currents; infinite gain (with negative feedback) forces v₊ = v₋.'],
      ['Which assumption gives v₊ = v₋?', 'Infinite open-loop gain A', ['Infinite input resistance', 'Zero output resistance', 'A grounded + input'], 'vₒ = A(v₊ − v₋) is finite, so with A = ∞ the difference must be 0.'],
      ['Which assumption gives i₊ = i₋ = 0?', 'Infinite input resistance Rᵢ', ['Infinite gain A', 'Zero output resistance', 'Negative feedback'], 'No current can flow into an infinite resistance.'],
      ['Typical values for a real op-amp are…', 'A ≈ 10⁵–10⁷, Rᵢ ≈ 10⁵–10¹² Ω, Rₒ ≈ 1–50 Ω', ['A ≈ 10–100, Rᵢ ≈ 1 kΩ, Rₒ ≈ 1 MΩ', 'A ≈ 1, Rᵢ ≈ 0, Rₒ ≈ ∞', 'A ≈ 10⁵, Rᵢ ≈ 1 Ω, Rₒ ≈ 10¹² Ω'], 'Very high gain, very high input resistance, low output resistance: that is why the ideal model is a good approximation.'],
      ['Why use a voltage follower (unity-gain buffer)?', 'It isolates the source: the source supplies no current, yet the load still gets vₛ', ['It doubles the voltage', 'It lets the load draw current from the source', 'It inverts the signal'], 'Without a buffer the source current makes a drop i·Rₛ; with it, i = 0 and vₒ = vₛ.'],
      ['In the linear model of an op-amp, the output is…', 'a dependent voltage source A(v₊ − v₋) in series with Rₒ', ['an independent voltage source', 'a current source A·i₋', 'a short circuit to v₊'], 'The model: Rᵢ between the inputs, and A(v₊ − v₋) behind Rₒ at the output.'],
      ['Can the output voltage of an op-amp go above its supply voltage?', 'No: it saturates near the supply rails', ['Yes, if the gain is large enough', 'Only for inverting amplifiers', 'Only when the load is removed'], 'The transfer curve flattens at ±supply: the linear formulas hold only between the rails.'],
      ['As A → ∞, the gain of the (non-ideal) inverting amplifier tends to…', '−R₂/R₁', ['−A', '1 + R₂/R₁', '0'], 'The full non-ideal formula collapses to the ideal −R₂/R₁ (e.g. −4.9999994 vs −5 for A = 10⁵).'],
      ['When can current flow OUT of an op-amp?', 'At its output terminal, always possible', ['At the + input', 'At the − input', 'Never: the op-amp is ideal'], 'The class warning: currents can flow out of the op-amp output. Only the input currents are zero.'],
      ['What does the ideal non-inverting amplifier look like from its input?', 'An infinite input resistance', ['A short circuit', 'A resistance R₁', 'A resistance R₁ + R₂'], 'No current enters the + input, so the source sees Rᵢₙ = ∞ (in the non-ideal case Rᵢₙ → ∞ as A → ∞).']
    ])
  });

  T({
    id: 'oainv', unit: 'c4', name: 'Inverting amplifier',
    lesson: { idea: 'vₛ drives R₁ into the − input; R₂ feeds the output back. The + input is grounded, so v₋ = v₊ = 0: a "virtual ground".', how: ['v₊ = 0 → v₋ = 0 (infinite gain).', 'KCL at v₋ (no current into the op-amp): (vₛ − 0)/R₁ + (vₒ − 0)/R₂ = 0.', 'So vₒ = −(R₂/R₁)·vₛ. If that is beyond the supply, the output stops at the rail.'], trap: 'The gain is NEGATIVE, and it is R₂/R₁, not 1 + R₂/R₁ (that is the non-inverting one).' },
    gen(d) {
      const R1 = pick([1, 2, 4, 5, 10]), R2 = pick([2, 3, 4, 5, 10, 20]), vs = pick([-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3]);
      const sat = d >= 45 ? pick([10, 12, 15]) : 0;
      const raw = (-R2 / R1) * vs, a = clip(raw, sat);
      const w = [fV((R2 / R1) * vs), fV((1 + R2 / R1) * vs), fV((-R1 / R2) * vs)];
      if (sat && raw !== a) w.unshift(fV(raw), fV(-a));
      return {
        q: `Ideal op-amp${sat ? ` powered from ±${sat} V` : ''}. Find vₒ.`,
        fig: C.opampSvg('inv', { R1: kO(R1), R2: kO(R2), vin: `vs = ${num(vs)} V`, sup: sat ? `±${sat} V` : '' }),
        a: fV(a), w: fill(fV(a), w, spread(a, fV)),
        why: `v₊ = 0, so v₋ = 0. KCL at v₋: (${num(vs)} − 0)/${R1}k + (vₒ − 0)/${R2}k = 0 → vₒ = −(${R2}/${R1})·${num(vs)} = ${num(raw)} V.${sat && raw !== a ? ` That is beyond the ±${sat} V supply, so the output saturates at ${num(a)} V.` : ''}`
      };
    }
  });

  T({
    id: 'oanoninv', unit: 'c4', name: 'Non-inverting amplifier',
    lesson: { idea: 'vₛ goes straight into the + input. R₂ (feedback) and R₁ (to ground) form an "inverse voltage divider": v₋ = R₁/(R₁ + R₂)·vₒ.', how: ['v₊ = vₛ → v₋ = vₛ.', 'No current enters v₋, so R₂ and R₁ carry the same current: vₛ = R₁/(R₁ + R₂)·vₒ.', 'vₒ = (1 + R₂/R₁)·vₛ. To design a gain G, pick R₂ = (G − 1)·R₁.'], trap: 'The gain is 1 + R₂/R₁, never less than 1, and positive. R₂/R₁ alone is the inverting magnitude.' },
    gen(d) {
      const t = tier(d, 3);
      if (t === 1 && chance(0.6)) {
        const G = pick([5, 10, 11, 21, 50, 101, 1000]), R1 = pick([1, 2, 5, 10]);
        const a = (G - 1) * R1;
        return { q: `Design a non-inverting amplifier with a gain of ${G}. R₁ = ${R1} kΩ. What must R₂ be?`, fig: C.opampSvg('noninv', { R1: kO(R1), R2: 'R₂ = ?', vin: 'v₁' }), a: fk(a), w: fill(fk(a), [fk(G * R1), fk(R1 / (G - 1)), fk((G + 1) * R1)], spread(a, fk)), why: `G = 1 + R₂/R₁ → R₂ = (G − 1)·R₁ = ${G - 1} × ${R1} kΩ = ${num(a)} kΩ.` };
      }
      const R1 = pick([1, 2, 4, 5, 10]), R2 = pick([2, 3, 4, 5, 10, 12, 20]), vs = pick([0.5, 1, 1.5, 2, 3, -1, -2, 12]);
      if (t === 2) {
        const RL = pick([2, 5, 10]), vo = (1 + R2 / R1) * vs, a = vo / RL;
        return { q: 'Ideal op-amp. Find the load current Iₒ.', fig: C.opampSvg('noninv', { R1: kO(R1), R2: kO(R2), vin: `${num(vs)} V`, load: kO(RL), loadNote: 'Iₒ ↓' }), a: fmA(a), w: fill(fmA(a), [fmA(vs / RL), fmA((R2 / R1) * vs / RL), fmA(vo / (R1 + R2)), fmA(vo / RL + vo / (R1 + R2))], spread(a, fmA)), why: `v₋ = v₊ = ${num(vs)} V. KCL at v₋: (${num(vs)} − vₒ)/${R2}k + ${num(vs)}/${R1}k = 0 → vₒ = (1 + ${R2}/${R1})·${num(vs)} = ${num(vo)} V. Iₒ = vₒ/${RL}k = ${num(a)} mA.` };
      }
      const a = (1 + R2 / R1) * vs;
      return { q: 'Ideal op-amp. Find vₒ.', fig: C.opampSvg('noninv', { R1: kO(R1), R2: kO(R2), vin: `vs = ${num(vs)} V` }), a: fV(a), w: fill(fV(a), [fV((-R2 / R1) * vs), fV((R2 / R1) * vs), fV((R1 / (R1 + R2)) * vs), fV((1 + R1 / R2) * vs)], spread(a, fV)), why: `v₋ = v₊ = ${num(vs)} V. Inverse voltage divider: vₒ = (R₁ + R₂)/R₁ · vₛ = (${R1} + ${R2})/${R1} × ${num(vs)} = ${num(a)} V.` };
    }
  });

  T({
    id: 'oabuffer', unit: 'c4', name: 'Voltage follower (buffer) and loading',
    lesson: { idea: 'A source with internal resistance Rₛ loses voltage when a load draws current: vₒ = vₛ − i·Rₛ. A voltage follower (output wired to the − input) draws no input current, so the load gets the full vₛ.', how: ['Without a buffer: voltage divider, v_load = vₛ·R_L/(Rₛ + R_L).', 'With a buffer: i₊ = 0, so no drop across Rₛ; vₒ = v₋ = v₊ = vₛ.', 'The source then supplies no power; the op-amp supplies the load.'], trap: 'With the buffer the source current is 0, not vₛ/R_L: the load current comes from the op-amp output.' },
    gen(d) {
      const vs = pick([2, 3, 5, 6, 9, 10, 12]), Rs = pick([1, 2, 4, 5, 10, 20]), RL = pick([1, 2, 4, 5, 10]);
      const v0 = (vs * RL) / (Rs + RL), t = tier(d, 3);
      const fig = draw([sh(Vs(vs)), se(R(Rs, { label: `Rs = ${Rs} kΩ` })), sh(R(RL, { label: `RL = ${RL} kΩ` })), OUT('v_load')]);
      if (t === 0) return { q: 'No buffer: the load is connected straight to the source. Find the load voltage.', fig, a: fV(v0), w: fill(fV(v0), [fV(vs), fV((vs * Rs) / (Rs + RL)), fV((vs * Rs) / RL)], spread(v0, fV)), why: `Voltage divider: ${vs} × ${RL}/(${Rs} + ${RL}) = ${num(v0)} V. The rest, ${num(vs - v0)} V, is lost across Rₛ.` };
      if (t === 1) return { q: `A voltage follower is placed between this source (vₛ = ${vs} V, Rₛ = ${Rs} kΩ) and the ${RL} kΩ load. Find the load voltage.`, fig: C.opampSvg('follower', { vin: `vs (Rs = ${Rs} kΩ)`, load: kO(RL) }), a: fV(vs), w: fill(fV(vs), [fV(v0), fV((vs * Rs) / (Rs + RL)), fV(vs / 2)], spread(vs, fV)), why: `i₊ = 0, so nothing drops across Rₛ: v₊ = ${vs} V, and v₋ = v₊ = vₒ. The load gets the full ${vs} V (without the buffer it would get only ${num(v0)} V).` };
      const a = 0;
      return { q: `With a voltage follower between the source (vₛ = ${vs} V, Rₛ = ${Rs} kΩ) and a ${RL} kΩ load, how much current does the source supply?`, fig: C.opampSvg('follower', { vin: `vs (Rs = ${Rs} kΩ)`, load: kO(RL) }), a: fmA(a), w: fill(fmA(a), [fmA(vs / RL), fmA(vs / (Rs + RL)), fmA(vs / Rs)], (i) => fmA((vs / RL) * MUL[i % MUL.length] + i)), why: `i₊ = 0 for an ideal op-amp, so the source supplies no current and no power. The ${num(vs / RL)} mA in the load comes from the op-amp output.` };
    }
  });

  T({
    id: 'oadiff', unit: 'c4', name: 'Difference amplifier',
    lesson: { idea: 'v₁ feeds the − input through R₁ (R₂ is the feedback); v₂ feeds the + input through the divider R₃, R₄.', how: ['+ input: no current, so v₊ = R₄/(R₃ + R₄)·v₂, and v₋ = v₊.', 'KCL at v₋: (v₁ − v₋)/R₁ + (vₒ − v₋)/R₂ = 0.', 'vₒ = (1 + R₂/R₁)·R₄/(R₃ + R₄)·v₂ − (R₂/R₁)·v₁. With R₄ = R₂ and R₃ = R₁: vₒ = (R₂/R₁)(v₂ − v₁).'], trap: 'It is v₂ − v₁ (the + side minus the − side), not v₁ − v₂.' },
    gen(d) {
      const matched = d < 50 || chance(0.3);
      const R1 = pick([1, 2, 4, 5, 10]), R2 = pick([2, 4, 5, 10, 20]);
      const R3 = matched ? R1 : pick([1, 2, 4, 5, 10]), R4 = matched ? R2 : pick([2, 4, 5, 10, 20]);
      const v1 = pick([0.5, 1, 1.5, 2, 3, -1]), v2 = pick([1, 2, 2.5, 3, 4, -0.5]);
      if (v1 === v2) return this.gen(d);
      const vp = (R4 / (R3 + R4)) * v2, a = (1 + R2 / R1) * vp - (R2 / R1) * v1;
      return {
        q: 'Ideal op-amp. Find vₒ.',
        fig: C.opampSvg('diff', { R1: kO(R1), R2: kO(R2), R3: kO(R3), R4: kO(R4), v1: `v1 = ${num(v1)} V`, v2: `v2 = ${num(v2)} V` }),
        a: fV(a), w: fill(fV(a), [fV((R2 / R1) * (v1 - v2)), fV((1 + R2 / R1) * v2 - (R2 / R1) * v1), fV(-(R2 / R1) * v1), fV((R2 / R1) * v2 - v1)], spread(a, fV)),
        why: `v₊ = ${R4}/(${R3} + ${R4}) × ${num(v2)} = ${num(vp)} V = v₋. KCL at v₋: (${num(v1)} − ${num(vp)})/${R1}k + (vₒ − ${num(vp)})/${R2}k = 0 → vₒ = ${num(a)} V.${matched ? ` (Matched resistors: vₒ = ${R2}/${R1} × (${num(v2)} − ${num(v1)}).)` : ''}`
      };
    }
  });

  T({
    id: 'oaout', unit: 'c4', name: 'Op-amp output current',
    lesson: { idea: 'Once vₒ is known, every current around the output follows from Ohm\'s law. The op-amp output supplies all of them: the load AND the feedback path.', how: ['Find vₒ with the ideal rules (v₊ = v₋, KCL at v₋).', 'Load current: Iₒ = vₒ/R_L.', 'Feedback current: (vₒ − v₋)/R₂. KCL at the output: i_out = Iₒ + feedback current.'], trap: 'The op-amp output current is not zero, and it is not just the load current: the feedback branch takes current too.' },
    gen(d) {
      const R1 = pick([1, 2, 4]), R2 = pick([4, 6, 8, 10, 12]), RL = pick([2, 4, 5, 10]), vs = pick([0.5, 1, 1.5, 2, 3]);
      const vo = (1 + R2 / R1) * vs, IL = vo / RL, If = (vo - vs) / R2, a = d >= 50 ? IL + If : IL;
      const ask = d >= 50 ? 'the current coming out of the op-amp output' : 'the load current Iₒ';
      return {
        q: `Ideal op-amp. Find ${ask}.`,
        fig: C.opampSvg('noninv', { R1: kO(R1), R2: kO(R2), vin: `${num(vs)} V`, load: kO(RL), loadNote: 'Iₒ ↓' }),
        a: fmA(a), w: fill(fmA(a), [fmA(d >= 50 ? IL : IL + If), fmA(vs / RL), fmA(If), fmA(IL - If)], spread(a, fmA)),
        why: `vₒ = (1 + ${R2}/${R1}) × ${num(vs)} = ${num(vo)} V. Iₒ = ${num(vo)}/${RL}k = ${num(IL)} mA.${d >= 50 ? ` Feedback: (${num(vo)} − ${num(vs)})/${R2}k = ${num(If)} mA. KCL at the output: ${num(IL)} + ${num(If)} = ${num(a)} mA.` : ''}`
      };
    }
  });

  T({
    id: 'oasat', unit: 'c4', name: 'Transfer curve, offset, saturation',
    lesson: { idea: 'An extra source in the circuit shifts the transfer curve (an offset); the supply limits it (saturation). Between the limits vₒ is a straight line in v₁.', how: ['Use the ideal rules as usual: e.g. v₋ = v₁ and KCL at v₋ gives vₒ = slope·v₁ + offset.', 'The slope dvₒ/dv₁ is the gain in the linear range.', 'Outside ±V_supply the output stays at the rail.'], trap: 'Check the answer against the supply. A formula answer of 23 V on a ±10 V op-amp is really 10 V.' },
    gen(d) {
      const R1 = pick([1, 2]), R2 = pick([2, 3, 4, 6, 8]), off = pick([0.5, 1, 1.5, -0.5]), sup = pick([10, 12, 15]);
      const g = 1 + R2 / R1, o = (-R2 / R1) * off, t = tier(d, 3);
      const fig = C.opampSvg('noninv', { R1: kO(R1), R2: kO(R2), vin: 'v1', off: `${num(off)} V`, sup: `±${sup} V` });
      const why0 = `v₋ = v₁. KCL at v₋: (v₁ − ${num(off)})/${R1}k + (v₁ − vₒ)/${R2}k = 0 → vₒ = ${num(g)}·v₁ ${o < 0 ? '−' : '+'} ${num(Math.abs(o))}.`;
      if (t === 0) return { q: 'In the linear range, vₒ is a straight line in v₁. What is it?', fig, a: `vₒ = ${num(g)}v₁ ${o < 0 ? '−' : '+'} ${num(Math.abs(o))}`, w: fill('x', [`vₒ = ${num(g)}v₁ ${o < 0 ? '+' : '−'} ${num(Math.abs(o))}`, `vₒ = ${num(R2 / R1)}v₁ ${o < 0 ? '−' : '+'} ${num(Math.abs(o))}`, `vₒ = ${num(g)}v₁`, `vₒ = ${num(-R2 / R1)}v₁ + ${num(off)}`], () => `vₒ = ${int(2, 9)}v₁ − ${int(1, 4)}`), why: why0 + ' (The class example: 1 kΩ, 4 kΩ, 0.5 V → vₒ = 5v₁ − 2.)' };
      const v1 = pick([-3, -2, -1, -0.5, 0.5, 1, 2, 3, 4]), raw = g * v1 + o, a = clip(raw, sup);
      if (t === 1 || chance(0.5)) return { q: `Find vₒ when v₁ = ${num(v1)} V.`, fig, a: fV(a), w: fill(fV(a), [fV(raw), fV(g * v1), fV(-a), fV(g * v1 - o)], spread(a, fV)), why: `${why0} At v₁ = ${num(v1)} V: ${num(raw)} V${raw !== a ? `, beyond the supply, so vₒ = ${num(a)} V (saturated)` : ' (inside the supply, so that is vₒ)'}.` };
      const a2 = (sup - o) / g;
      return { q: `At what input v₁ does the output reach +${sup} V and saturate?`, fig, a: fV(a2), w: fill(fV(a2), [fV(sup / g), fV((sup + o) / g), fV(sup * g)], spread(a2, fV)), why: `${why0} Set vₒ = ${sup}: v₁ = (${sup} ${o < 0 ? '+' : '−'} ${num(Math.abs(o))})/${num(g)} = ${num(a2)} V.` };
    }
  });

  /* ═════════════ CH5 LINEARITY AND SUPERPOSITION ═════════════ */
  /* Ladder V – (series R, shunt R) × n, walked backwards from Vout = 1 V. */
  const homogLadder = (n) => {
    const items = [sh(Vs(pick([6, 9, 12, 18, 24])))];
    for (let i = 0; i < n; i++) { items.push(se(R(pick(RV)))); items.push(sh(R(pick(RV)))); }
    items.push(OUT('Vout'));
    return items;
  };
  T({
    id: 'lnhomog', unit: 'c5a', name: 'Homogeneity: work backwards',
    lesson: { idea: 'With one source, every voltage and current is proportional to it (homogeneity). So assume the answer, e.g. Vout = 1 V, work back to the source value Vₛ′ it would need, and scale.', how: ['Assume Vout′ = 1 V.', 'Walk back to the source with Ohm\'s law and KCL, node by node.', 'You get Vₛ′. The real output is Vout = (Vₛ / Vₛ′)·1 V.'], trap: 'Every resistor further along loads the earlier nodes: a single voltage divider from the source straight to the output is wrong.' },
    gen(d) {
      const n = 2 + tier(d, 2), items = homogLadder(n), vs = items[0].parts[0].v;
      const a = run(items, 'open').vout;
      // backwards walk text
      let v = 1, ia = 0; const lines = [];
      for (let k = items.length - 2; k >= 1; k -= 2) {
        const rsh = items[k].parts[0].v, rse = items[k - 1].v;
        ia += v / rsh;
        const vprev = v + ia * rse;
        lines.push(`${num(v)} V across ${rsh}k → total ${num(ia)} mA through ${rse}k → ${num(vprev)} V`);
        v = vprev;
      }
      const naive = (vs * items[items.length - 2].parts[0].v) / items.slice(1, -1).reduce((s, it) => s + (it.at === 'series' ? it.v : it.parts[0].v), 0);
      return {
        q: `Find Vout. (Tip from class: assume Vout = 1 V and work back to the source.)`,
        fig: draw(items), a: fV(a), w: fill(fV(a), [fV(naive), fV(v), fV(vs * v)], spread(a, fV)),
        why: `Assume Vout′ = 1 V: ${lines.join('; ')}. So Vₛ′ = ${num(v)} V gives 1 V. Real source ${vs} V: Vout = ${vs}/${num(v)} = ${num(a)} V.`
      };
    }
  });

  T({
    id: 'lnlinear', unit: 'c5a', name: 'Linearity: scaling and adding',
    lesson: { idea: 'A circuit of resistors and sources is linear: output = a₁·(source 1) + a₂·(source 2) + … Each source\'s share scales with that source alone.', how: ['Homogeneity: doubling the only source doubles every voltage and current.', 'Additivity: with several sources, the output is the sum of each one\'s contribution.', 'So find each contribution, scale it to the new source value, and add.'], trap: 'Scale each contribution by ITS OWN source. Do not scale the total by one source.' },
    gen(d) {
      const t = tier(d, 3);
      if (t === 0) {
        const v1 = pick([6, 12, 24]), o1 = pick([1, 2, 3, 4]), v2 = pick([3, 9, 18, 30, 36]); const a = (o1 * v2) / v1;
        return { q: `With Vₛ = ${v1} V, a resistive circuit gives Vₒ = ${o1} V. What is Vₒ when Vₛ = ${v2} V?`, a: fV(a), w: fill(fV(a), [fV(o1 + v2 - v1), fV((v1 * v2) / o1 / 10), fV(o1)], spread(a, fV)), why: `Homogeneity: Vₒ ∝ Vₛ. ${o1} × ${v2}/${v1} = ${num(a)} V.` };
      }
      const a1 = pick([2, 3, 4, 6]), V1 = pick([6, 12]), x = pick([-2, -1, 1, 2, 3]), I1 = pick([1, 2, 4]);
      const V2 = pick([3, 9, 18, 24]), I2 = pick([2, 3, 6, 8]);
      const a = (a1 * V2) / V1 + (x * I2) / I1;
      return {
        q: `In a resistive circuit, the voltage source alone (Vₛ = ${V1} V, current source off) gives Vₒ = ${a1} V. The current source alone (Iₛ = ${I1} mA, voltage source off) gives Vₒ = ${num(x)} V. Find Vₒ when Vₛ = ${V2} V and Iₛ = ${I2} mA are both on.`,
        a: fV(a), w: fill(fV(a), [fV(a1 + x), fV(((a1 + x) * V2) / V1), fV((a1 * V2) / V1 - (x * I2) / I1), fV((a1 * V2) / V1)], spread(a, fV)),
        why: `Superposition with scaling: ${a1} × ${V2}/${V1} + ${num(x)} × ${I2}/${I1} = ${num((a1 * V2) / V1)} + ${num((x * I2) / I1)} = ${num(a)} V.`
      };
    }
  });

  const contribution = (items, id) => run(items, 'open', { kill: true, keep: id }).vout;
  T({
    id: 'lnsuper', unit: 'c5a', name: 'Source superposition',
    lesson: { idea: 'Find the output once for each independent source with all the OTHER independent sources turned off, then add the results.', how: ['Turn off a voltage source: replace it by a short circuit (0 V).', 'Turn off a current source: replace it by an open circuit (0 A).', 'Solve each one-source circuit (dividers, series/parallel), then add, keeping the signs.'], trap: 'Short the VOLTAGE sources, open the CURRENT sources, never the other way round. Dependent sources are never turned off.' },
    gen(d) {
      const items = randLadder(d, { minSrc: 2, sections: 2 + tier(d, 2) });
      const src = sources(items), tot = run(items, 'open').vout;
      const parts = src.map((p) => contribution(items, p.id));
      const askOne = d < 40 && chance(0.7);
      const which = pick(src), a = askOne ? contribution(items, which.id) : tot;
      const wk = wrongKill(items, askOne ? which.id : undefined);
      const wkv = wk ? safe(() => run(wk, 'open').vout) : null;
      const w = [wkv != null && fV(wkv), fV(-a), ...parts.map(fV), fV(parts.reduce((s, x) => s + Math.abs(x), 0))];
      const lab = (p) => (p.k === 'V' ? `the ${num(p.v)} V source` : `the ${num(p.v)} mA source`);
      return {
        q: askOne ? `Using superposition: what part of Vₒ comes from ${lab(which)} alone?` : 'Find Vₒ using source superposition.',
        fig: draw(items), a: fV(a), w: fill(fV(a), w.filter(Boolean), spread(a, fV)),
        why: `${src.map((p, i) => `${lab(p)} alone (others off: V sources shorted, I sources opened): ${num(parts[i])} V`).join('; ')}.${askOne ? '' : ` Sum: ${parts.map(num).join(' + ')} = ${num(tot)} V.`}`
      };
    }
  });

  T({
    id: 'lnsrctr', unit: 'c5a', name: 'Source transformation',
    lesson: { idea: 'A voltage source Vₛ in series with R behaves at its terminals exactly like a current source Vₛ/R in parallel with the same R (and back: Iₛ in parallel with R ↔ Iₛ·R in series with R).', how: ['Swap a series V–R pair into a parallel I–R pair when the pair sits next to other parallel parts.', 'Parallel current sources add; parallel resistors combine.', 'Swap back to a single loop or use a current divider to finish.'], trap: 'It only works with a resistor: an ideal source on its own (no R) cannot be transformed. And keep the arrow pointing to the + side.' },
    gen(d) {
      const t = tier(d, 3);
      if (t === 0) {
        const v = pick(VV), r = pick(RV), a = `${num(v / r)} mA in parallel with ${r} kΩ`;
        return { q: `A ${v} V source in series with ${r} kΩ is replaced by an equivalent current source. Which is it?`, fig: draw([sh(Vs(v)), se(R(r)), OUT('', true)]), a, w: [`${num(v * r)} mA in parallel with ${r} kΩ`, `${num(v / r)} mA in series with ${r} kΩ`, `${num(r / v)} mA in parallel with ${r} kΩ`, `${num(v / r)} mA in parallel with ${num(r / 2)} kΩ`], why: `Iₛ = Vₛ/R = ${v}/${r} = ${num(v / r)} mA, with the same ${r} kΩ now in parallel.` };
      }
      const V1 = pick(VV), R1 = pick(RV), I1 = pick(IV), R2 = pick(RV), RL = pick(RV);
      const items = [sh(R(R1), Vs(V1)), sh(Is(I1, 'up')), sh(R(R2)), sh(R(RL)), OUT('Vo')];
      const Ieq = V1 / R1 + I1, Req = 1 / (1 / R1 + 1 / R2 + 1 / RL), a = run(items, 'open').vout;
      return { q: 'Find Vₒ. (A source transformation turns this into current sources in parallel.)', fig: draw(items), a: fV(a), w: fill(fV(a), [fV((V1 / R1 - I1) * Req), fV(V1 * R1 + I1 * Req), fV(Ieq * RL), fV(V1 + I1 * RL)], spread(a, fV)), why: `${V1} V with ${R1} kΩ in series → ${num(V1 / R1)} mA in parallel with ${R1} kΩ. Current sources add: ${num(Ieq)} mA. Parallel resistors ${R1} ∥ ${R2} ∥ ${RL} = ${num(Req)} kΩ. Vₒ = ${num(Ieq)} × ${num(Req)} = ${num(a)} V.` };
    }
  });

  T({
    id: 'lnfacts', unit: 'c5a', name: 'Ch5 ideas: which tool, which rule',
    lesson: { idea: 'Ch5 adds shortcuts built on linearity: homogeneity, superposition, source transformation, Thevenin and Norton, maximum power transfer.', how: ['One source and an easy output → homogeneity (work backwards).', 'A few independent sources → superposition.', 'Only care about one load → replace the rest by Thevenin or Norton.'], trap: 'Rules about "turning sources off" apply to INDEPENDENT sources only.' },
    gen: bank([
      ['In superposition, how do you turn off an independent voltage source?', 'Replace it by a short circuit', ['Replace it by an open circuit', 'Remove the resistor next to it', 'Halve its value'], 'A 0 V source has no voltage across it: a wire.'],
      ['In superposition, how do you turn off an independent current source?', 'Replace it by an open circuit', ['Replace it by a short circuit', 'Replace it by a 1 Ω resistor', 'Leave it on'], 'A 0 A source carries no current: an open circuit.'],
      ['What happens to dependent sources when you apply superposition or kill sources for R_TH?', 'They stay in the circuit, always', ['They are shorted', 'They are opened', 'They are replaced by their controlling resistor'], 'A dependent source is set by the circuit itself; only independent sources are turned off.'],
      ['When can R_TH be found by turning off the sources and combining resistors?', 'Only when the circuit has independent sources only', ['Always', 'Only when it has dependent sources only', 'Never'], 'With a dependent source, combining resistors gives the wrong value: use Voc/Isc or a probe.'],
      ['How are the Thevenin and Norton equivalents related?', 'i_SC = v_OC / R_TH, with the same R_TH', ['i_SC = v_OC · R_TH', 'R_N = 1/R_TH', 'v_OC = i_SC / R_TH'], 'Source transformation of the Thevenin circuit gives the Norton circuit.'],
      ['A circuit with only dependent sources (no independent ones) has…', 'v_OC = 0 and i_SC = 0, so you must probe it to get R_TH', ['v_OC = 0 but i_SC ≠ 0', 'R_TH = 0', 'no Thevenin equivalent'], 'It cannot "self start". Apply a 1 V or 1 mA probe and compute R_TH = V_P/I_P.'],
      ['Which load receives maximum power from a circuit?', 'R_L = R_TH', ['R_L = 0', 'R_L = ∞', 'R_L = 2R_TH'], 'Set dP_L/dR_L = 0: R_TH + R_L − 2R_L = 0 → R_L = R_TH.'],
      ['What is the maximum power a circuit can deliver to a load?', 'V_TH² / (4R_TH)', ['V_TH² / R_TH', 'V_TH² / (2R_TH)', 'V_TH · I_SC'], 'With R_L = R_TH the load gets V_TH/2, so P = (V_TH/2)²/R_TH.'],
      ['Why is linearity a property you cannot prove by measuring?', 'A test can only disprove it with one counterexample', ['Meters are not accurate enough', 'Real circuits are always linear', 'Only op-amps are linear'], 'The class point: linearity can be verified mathematically for the models, never empirically.'],
      ['Source transformation: a 12 V source in series with 3 kΩ equals…', '4 mA in parallel with 3 kΩ', ['36 mA in parallel with 3 kΩ', '4 mA in series with 3 kΩ', '12 mA in parallel with 1 kΩ'], 'I = V/R = 12/3 = 4 mA, same resistor, now in parallel.'],
      ['When probing a circuit with a test source to find R_TH, the probe value…', 'does not matter; 1 V or 1 mA is the usual choice', ['must equal V_TH', 'must be 0', 'must be the largest source in the circuit'], 'The circuit is linear, so R_TH = V_P/I_P is the same for any probe value.'],
      ['Homogeneity is most useful when…', 'there is one source and working backwards from the output is easier', ['there are many sources', 'there are dependent sources only', 'the circuit has capacitors'], 'Assume Vₒ = 1 V, find the source it needs, then scale.']
    ])
  });

  /* ═════════════ CH5 THEVENIN, NORTON, MAX POWER ═════════════ */
  const partA = (d, minSrc) => randLadder(d, { minSrc, sections: 1 + tier(d, 3), ab: true, label: '' });
  T({
    id: 'thrth', unit: 'c5b', name: 'Thevenin resistance (independent sources)',
    lesson: { idea: 'With independent sources only, R_TH is the resistance seen from a–b once every source is turned off.', how: ['Voltage sources → short circuits; current sources → open circuits.', 'Look into a–b and combine the resistors (series, parallel).', 'Work from the far side of the circuit towards a–b.'], trap: 'A current source turned off is OPEN: the resistor in series with it drops out completely.' },
    gen(d) {
      const items = partA(d, 1), a = C.thevenin(items).rth;
      const wk = wrongKill(items); const wkr = wk ? safe(() => run(wk, 'test').vout) : null;
      const Rs = []; items.forEach((it) => (it.at === 'series' ? [it] : it.parts || []).forEach((p) => { if (p.k === 'R') Rs.push(p.v); }));
      const sum = Rs.reduce((s, x) => s + x, 0), par = 1 / Rs.reduce((s, x) => s + 1 / x, 0);
      return { q: 'Find the Thevenin resistance R_TH seen from terminals a–b.', fig: draw(items), a: fk(a), w: fill(fk(a), [wkr != null && fk(wkr), fk(sum), fk(par)].filter(Boolean), spread(a, fk)), why: `Turn the sources off (V → short, I → open) and combine from the far end towards a–b: R_TH = ${num(a)} kΩ.${wkr != null && !C.same(wkr, a) ? ` (Turning them off the wrong way gives ${num(wkr)} kΩ.)` : ''}` };
    }
  });

  T({
    id: 'thvth', unit: 'c5b', name: 'Thevenin equivalent and the load',
    lesson: { idea: 'Any linear circuit seen from two terminals acts like one source V_TH in series with R_TH. V_TH is the open-circuit voltage v_OC at a–b.', how: ['Remove the load (part B). Find v_OC with any method: divider, superposition, loops.', 'Find R_TH (sources off, combine).', 'Put the load back on the small circuit: V_L = V_TH · R_L/(R_TH + R_L).'], trap: 'v_OC is found with the load REMOVED. Leaving the load on gives the loaded voltage, not V_TH.' },
    gen(d) {
      const items = partA(d, 1), th = C.thevenin(items), t = tier(d, 3);
      if (t === 0 || (t === 1 && chance(0.5))) {
        const wk = wrongKill(items); const wkv = wk ? safe(() => run(wk, 'open').vout) : null;
        return { q: 'Find the Thevenin voltage V_TH at terminals a–b.', fig: draw(items), a: fV(th.voc), w: fill(fV(th.voc), [wkv != null && fV(wkv), fV(-th.voc), fV(th.isc * 1), fV(th.voc / 2)].filter(Boolean), spread(th.voc, fV)), why: `With nothing across a–b, solve for the open-circuit voltage: V_TH = v_OC = ${num(th.voc)} V (R_TH = ${num(th.rth)} kΩ).` };
      }
      const RL = pick(RV), a = (th.voc * RL) / (th.rth + RL);
      return { q: `A ${RL} kΩ load is connected across a–b. Find the voltage across it.`, fig: draw(items), a: fV(a), w: fill(fV(a), [fV(th.voc), fV((th.voc * th.rth) / (th.rth + RL)), fV(th.isc * RL)], spread(a, fV)), why: `Thevenin: V_TH = ${num(th.voc)} V, R_TH = ${num(th.rth)} kΩ. Divider: ${num(th.voc)} × ${RL}/(${num(th.rth)} + ${RL}) = ${num(a)} V.` };
    }
  });

  T({
    id: 'thnorton', unit: 'c5b', name: 'Norton equivalent',
    lesson: { idea: 'The Norton equivalent is a current source i_SC in parallel with R_TH. i_SC is the current that flows through a short circuit placed across a–b.', how: ['Short a–b and find the current in the short: i_SC.', 'R_N = R_TH (the same resistance as Thevenin).', 'Load R_L in parallel: V_L = i_SC · (R_TH ∥ R_L).'], trap: 'i_SC is not v_OC/R_L: it is the current with a–b shorted, and v_OC = i_SC · R_TH.' },
    gen(d) {
      const items = partA(d, 1), th = C.thevenin(items);
      if (d < 45 || chance(0.4)) return { q: 'Find the Norton current i_SC (the current in a short circuit placed across a–b, flowing from a to b).', fig: draw(items), a: fmA(th.isc), w: fill(fmA(th.isc), [fmA(-th.isc), fmA(th.voc * th.rth), fmA(th.voc)], spread(th.isc, fmA)), why: `Short a–b and solve: i_SC = ${num(th.isc)} mA. Check: v_OC = ${num(th.voc)} V and R_TH = ${num(th.rth)} kΩ, so v_OC/R_TH = ${num(th.voc / th.rth)} mA.` };
      const RL = pick(RV), Rp = (th.rth * RL) / (th.rth + RL), a = th.isc * Rp;
      return { q: `Using the Norton equivalent, find the voltage across a ${RL} kΩ load at a–b.`, fig: draw(items), a: fV(a), w: fill(fV(a), [fV(th.isc * RL), fV(th.isc * th.rth), fV(th.isc * (th.rth + RL))], spread(a, fV)), why: `i_SC = ${num(th.isc)} mA, R_N = ${num(th.rth)} kΩ. The load sits in parallel: ${num(th.isc)} × (${num(th.rth)} ∥ ${RL}) = ${num(th.isc)} × ${num(Rp)} = ${num(a)} V.` };
    }
  });

  /* Circuits with dependent sources. gain units: E controlled by a current: V per mA (= kΩ), shown as "2000 Ix" (Ix in A). */
  const gainLabel = (p) => (p.ctrl.i ? `${num(p.gain * 1000)} ${p.cname}` : `${num(p.gain)} ${p.cname}`);
  const depOnly = () => {
    const kind = pick([0, 1, 2]);
    if (kind === 0) { // slide 47: E = r·Ix on the left
      const r = pick([1, 2, 3]), [a1, b1, c1, d1] = [pick([1, 2, 3]), pick([1, 2]), pick([1, 2, 3]), pick([1, 2, 4])];
      const E = { k: 'E', gain: r, ctrl: { i: 'x' }, cname: 'Ix' }; E.label = gainLabel(E);
      return [sh(E), se(R(a1)), sh(R(b1, { id: 'x', note: 'Ix ↓' })), se(R(c1)), sh(R(d1)), OUT('', true)];
    }
    if (kind === 1) { // slide 44: a·Ix in series with R1, across R2 (Ix in R2)
      const r = pick([1, 2, 3, 4]), R1 = pick([1, 2, 3, 4, 6]), R2 = pick([1, 2, 3, 4, 6]);
      const E = { k: 'E', gain: r, ctrl: { i: 'x' }, cname: 'Ix' }; E.label = gainLabel(E);
      return [sh(R(R1), E), sh(R(R2, { id: 'x', note: 'Ix ↓' })), OUT('', true)];
    }
    // a CCCS β·Ix pushing into the output node
    const b = pick([0.5, 1, 2, 3]), R1 = pick([1, 2, 3, 4]), R2 = pick([2, 3, 4, 6]);
    const G = { k: 'G', gain: b, ctrl: { i: 'x' }, cname: 'Ix', dir: pick(['up', 'down']) }; G.label = `${num(b)} Ix`;
    return [sh(R(R1, { id: 'x', note: 'Ix ↓' })), se(R(R2)), sh(G), sh(R(pick([2, 4, 6]))), OUT('', true)];
  };
  const noDep = (items) => clone(items).map((it) => (it.at === 'shunt' ? Object.assign(it, { parts: it.parts.map((p) => (p.k === 'E' ? { k: 'W' } : p)) }) : it)).filter((it) => !(it.at === 'shunt' && it.parts.some((p) => p.k === 'G')));
  T({
    id: 'thdep', unit: 'c5b', name: 'R_TH with only dependent sources (probe)',
    lesson: { idea: 'A circuit with only dependent sources cannot start itself: v_OC = 0 and i_SC = 0, so V_TH = 0. To get R_TH, drive it with a probe.', how: ['Apply a probe at a–b: a 1 mA current source (find V_P) or a 1 V voltage source (find I_P).', 'Solve the circuit with nodes or loops, keeping the dependent source and its controlling variable.', 'R_TH = V_P / I_P.'], trap: 'Do not turn the dependent source off and combine resistors: that ignores what the source does and gives the wrong R_TH.' },
    gen(d) {
      for (let tries = 0; tries < 40; tries++) {
        const items = depOnly(), th = safe(() => C.thevenin(items).rth);
        if (th == null || th <= 0.05 || th > 60) continue;
        const nd = safe(() => C.ladderRun(noDep(items), 'test').vout);
        const flip = clone(items); flip.forEach((it) => (it.parts || [it]).forEach((p) => { if (p.k === 'E' || p.k === 'G') p.gain = -p.gain; }));
        const fl = safe(() => C.thevenin(flip).rth);
        const show = (x) => `${frac(x) !== num(x) ? `${frac(x)} ≈ ` : ''}${num(x)} kΩ`;
        return { q: 'This circuit has only a dependent source. Find R_TH at a–b (Ix in amperes).', fig: draw(items), a: show(th), w: fill(show(th), [nd != null && nd > 0 && show(nd), fl != null && fl > 0 && show(fl), show(th * 2)].filter(Boolean), (i) => show(Math.abs(th * MUL[i % MUL.length]) + i * 0.1)), why: `V_TH = 0 (nothing starts the circuit). Push I_P = 1 mA into a, solve with the dependent source in place: V_P = ${num(th)} V, so R_TH = V_P/I_P = ${show(th)}.${nd != null ? ` (Killing the dependent source would give ${num(nd)} kΩ: wrong.)` : ''}` };
      }
      return { q: 'A 1 mA probe at a–b of a dependent-only circuit gives V_P = 2 V. What is R_TH?', a: '2 kΩ', w: ['0.5 kΩ', '0 kΩ', '2 mΩ'], why: 'R_TH = V_P/I_P = 2 V / 1 mA = 2 kΩ.' };
    }
  });

  const mixedCkt = () => {
    const kind = pick([0, 1, 2]);
    if (kind === 0) { // V source, R, R (Vx), series E = a·Vx, R, out
      const a = pick([0.5, 1, 2]);
      const E = { k: 'E', gain: a, ctrl: { v: 'x' }, cname: 'Vx', pol: 1 }; E.label = `${num(a)} Vx`;
      return [sh(Vs(pick(VV), { id: 's1' })), se(R(pick(RV))), sh(R(pick(RV), { id: 'x', note: '+ Vx −' })), se(E), se(R(pick(RV))), OUT('', true)];
    }
    if (kind === 1) { // V source, R (Ix), shunt β·Ix, R, out
      const b = pick([0.5, 1, 2]);
      const G = { k: 'G', gain: b, ctrl: { i: 'x' }, cname: 'Ix', dir: pick(['up', 'down']) }; G.label = `${num(b)} Ix`;
      return [sh(Vs(pick(VV), { id: 's1' })), se(R(pick(RV))), sh(R(pick(RV), { id: 'x', note: 'Ix ↓' })), sh(G), se(R(pick(RV))), OUT('', true)];
    }
    // I source, R, R(Ix) stacked with r·Ix, out
    const r = pick([1, 2, 3]);
    const E = { k: 'E', gain: r, ctrl: { i: 'x' }, cname: 'Ix' }; E.label = gainLabel(E);
    return [sh(Is(pick(IV), 'up', { id: 's1' })), se(R(pick(RV), { id: 'x', note: 'Ix →' })), sh(R(pick(RV)), E), se(R(pick(RV))), OUT('', true)];
  };
  T({
    id: 'thmixed', unit: 'c5b', name: 'Thevenin with dependent and independent sources',
    lesson: { idea: 'With both kinds of source, solve two circuits: the open-circuit voltage v_OC and the short-circuit current i_SC. Then R_TH = v_OC / i_SC.', how: ['Keep each dependent source together with its controlling variable in part A.', 'v_OC: a–b open; nodes or loops, plus one equation for the controlling variable.', 'i_SC: a–b shorted; solve again (the controlling variable usually changes!). R_TH = v_OC/i_SC.'], trap: 'Turning the sources off and combining resistors gives a wrong R_TH here (the class slide says so in red).' },
    gen(d) {
      for (let tries = 0; tries < 50; tries++) {
        const items = mixedCkt(), th = safe(() => C.thevenin(items));
        if (!th || !isFinite(th.rth) || th.rth <= 0.05 || th.rth > 60 || Math.abs(th.voc) < 0.05 || Math.abs(th.voc) > 100) continue;
        const t = tier(d, 3), nd = noDep(items), ndth = safe(() => C.thevenin(nd));
        const fig = draw(items);
        if (t === 0) return { q: 'Find the open-circuit voltage v_OC at a–b.', fig, a: fV(th.voc), w: fill(fV(th.voc), [ndth && fV(ndth.voc), fV(-th.voc), fV(th.isc)].filter(Boolean), spread(th.voc, fV)), why: `With a–b open, solve with the dependent source in place (one extra equation for its control): v_OC = ${num(th.voc)} V.` };
        if (t === 1) return { q: 'Find the short-circuit current i_SC (a to b through the short).', fig, a: fmA(th.isc), w: fill(fmA(th.isc), [ndth && fmA(ndth.isc), fmA(-th.isc), fmA(th.voc)].filter(Boolean), spread(th.isc, fmA)), why: `Short a–b and solve again; the controlling variable takes a new value. i_SC = ${num(th.isc)} mA.` };
        const kill = safe(() => C.ladderRun(nd, 'test', { kill: true }).vout);
        return { q: 'Find R_TH at a–b.', fig, a: fk(th.rth), w: fill(fk(th.rth), [kill != null && kill > 0 && fk(kill), ndth && fk(ndth.rth), fk(th.voc * th.isc)].filter(Boolean), spread(th.rth, fk)), why: `v_OC = ${num(th.voc)} V and i_SC = ${num(th.isc)} mA, so R_TH = v_OC/i_SC = ${num(th.rth)} kΩ.${kill != null ? ` Killing every source and combining resistors gives ${num(kill)} kΩ: wrong here.` : ''}` };
      }
      return { q: 'v_OC = 11 V and i_SC = 5.5 mA. Find R_TH.', a: '2 kΩ', w: ['60.5 kΩ', '0.5 kΩ', '16.5 kΩ'], why: 'R_TH = 11/5.5 = 2 kΩ (the class example).' };
    }
  });

  T({
    id: 'thmaxp', unit: 'c5b', name: 'Maximum power transfer',
    lesson: { idea: 'The power in a load R_L is P = R_L·V_TH²/(R_TH + R_L)². It peaks when R_L = R_TH, and the peak is V_TH²/(4R_TH).', how: ['Find R_TH at the load terminals (for R_L alone, V_TH is not even needed).', 'Choose R_L = R_TH.', 'Only for the power value do you need V_TH: P_max = V_TH²/(4R_TH).'], trap: 'P_max is V²/(4R), not V²/R: half of V_TH drops across R_TH.' },
    gen(d) {
      const items = partA(d, 1), th = C.thevenin(items);
      if (d < 35 || chance(0.35)) return { q: 'Which load R_L at a–b receives maximum power?', fig: draw(items), a: fk(th.rth), w: fill(fk(th.rth), [fk(th.rth * 2), fk(th.rth / 2), '0 kΩ (a short)'], spread(th.rth, fk)), why: `Max power transfer: R_L = R_TH = ${num(th.rth)} kΩ.` };
      const a = (th.voc * th.voc) / (4 * th.rth);
      return { q: 'Find the maximum power that can be delivered to a load at a–b.', fig: draw(items), a: fmW(a), w: fill(fmW(a), [fmW(4 * a), fmW(2 * a), fmW(th.voc * th.isc)], spread(a, fmW)), why: `V_TH = ${num(th.voc)} V, R_TH = ${num(th.rth)} kΩ. P_max = V_TH²/(4R_TH) = ${num(th.voc)}²/(4 × ${num(th.rth)}) = ${num(a)} mW.` };
    }
  });

  /* ═════════════ CH6 CAPACITORS AND INDUCTORS ═════════════ */
  /* A triangle/trapezoid wave from 0: up to v1 by t1, (hold or change to v2 by t2), back to 0 by t3. */
  const randPWL = (d) => {
    const steps = 2 + tier(d, 2), pts = [[0, 0]];
    let t = 0;
    const vals = [];
    for (let i = 0; i < steps - 1; i++) vals.push(pick([2, 4, 6, 8, 10, 12, 16, 20, 24]) * (i > 0 && chance(0.3) ? -1 : 1));
    vals.push(0);
    vals.forEach((v) => { t += pick([1, 2, 3, 4, 5, 6]); pts.push([t, v]); });
    pts.push([t + pick([2, 3, 4]), 0]);
    return pts;
  };
  const segAt = (pts, t) => { for (let i = 1; i < pts.length; i++) if (t > pts[i - 1][0] && t < pts[i][0]) return i; return 1; };
  const midIn = (pts) => { const i = int(1, pts.length - 2); return { i, t: (pts[i - 1][0] + pts[i][0]) / 2 }; };
  T({
    id: 'capi', unit: 'c6a', name: 'Capacitor current from its voltage',
    lesson: { idea: 'A capacitor passes current only while its voltage changes: i = C·dv/dt (passive sign convention). For a straight-line piece of v(t), dv/dt is the slope.', how: ['Pick the time interval and read its slope: Δv/Δt.', 'Multiply by C. Units: µF × V/ms = mA.', 'Where v is flat, i = 0 (a capacitor in steady state is an open circuit).'], trap: 'Use the slope, not the value of v. A falling voltage gives a NEGATIVE current.' },
    gen(d) {
      const pts = randPWL(d), Cv = pick([1, 2, 4, 5, 10]), { i, t } = midIn(pts), f = C.pwl(pts);
      const m = f.slope(t), a = Cv * m;
      return { q: `C = ${Cv} µF has this voltage across it. Find the current at t = ${num(t)} ms.`, fig: C.waveSvg(pts, { yl: 'v (V)' }), a: fmA(a), w: fill(fmA(a), [fmA(m), fmA(-a), fmA(Cv * f.at(t)), fmA(a * 1000)], spread(a, fmA)), why: `Between ${pts[i - 1][0]} and ${pts[i][0]} ms the slope is (${pts[i][1]} − ${pts[i - 1][1]})/(${pts[i][0]} − ${pts[i - 1][0]}) = ${num(m)} V/ms. i = C·dv/dt = ${Cv} µF × ${num(m)} V/ms = ${num(a)} mA.` };
    }
  });

  const randSteps = (d) => {
    const n = 2 + tier(d, 2), pts = [[0, 0]];
    let t = 0;
    for (let k = 0; k < n; k++) { const v = pick([1, 2, 3, 4, 5, 6, 8, 10]) * (k > 0 && chance(0.45) ? -1 : 1), dt = pick([1, 2, 3, 4, 5]); pts.push([t, v]); t += dt; pts.push([t, v]); }
    pts.push([t, 0]); pts.push([t + 2, 0]);
    return pts;
  };
  T({
    id: 'capv', unit: 'c6a', name: 'Capacitor voltage from its current',
    lesson: { idea: 'The capacitor voltage is the running area under its current: v(t) = v(t₀) + (1/C)·∫ i dt from t₀ to t. That is why it can never jump.', how: ['Start from the known voltage v(t₀) (often 0).', 'Add the area under i(t) up to t, piece by piece (mA × ms = µC).', 'Divide by C: µC / µF = V.'], trap: 'Do not forget the starting voltage, and count areas below the axis as negative.' },
    gen(d) {
      const pts = randSteps(d), Cv = pick([1, 2, 4, 5]), v0 = d >= 50 ? pick([-2, 1, 2, 3, 5]) : 0, f = C.pwl(pts);
      const tEnd = pts[pts.length - 2][0], t = pick([...new Set(pts.map((p) => p[0]))].filter((x) => x > 0 && x <= tEnd));
      const area = f.area(t), a = v0 + area / Cv;
      return { q: `C = ${Cv} µF${v0 ? `, v(0) = ${v0} V` : ', uncharged at t = 0'}. This current flows into it (passive sign convention). Find v at t = ${num(t)} ms.`, fig: C.waveSvg(pts, { yl: 'i (mA)' }), a: fV(a), w: fill(fV(a), [fV(area / Cv), fV(v0 + area * Cv), fV(v0 + f.at(t - 0.001) / Cv), fV(v0 - area / Cv)].filter((x) => x), spread(a, fV)), why: `Area under i from 0 to ${num(t)} ms = ${num(area)} mA·ms = ${num(area)} µC. v = ${v0} + ${num(area)}/${Cv} = ${num(a)} V.` };
    }
  });

  T({
    id: 'capw', unit: 'c6a', name: 'Charge and energy in a capacitor',
    lesson: { idea: 'A capacitor stores charge q = C·v and energy w = ½·C·v². Between two times the stored energy changes by ½C(v₂² − v₁²), which can be negative (it gives energy back).', how: ['Charge: q = Cv (µF × V = µC).', 'Energy: w = ½Cv² (µF × V² = µJ).', 'Connecting two capacitors: the total charge stays the same, and they end at a common voltage V = (C₁V₁ + C₂V₂)/(C₁ + C₂).'], trap: 'w = ½Cv², not Cv² and not ½Cv. And charge is conserved when capacitors share it, energy is not.' },
    gen(d) {
      const t = tier(d, 3), Cv = pick([1, 2, 4, 5, 10, 20]), v = pick([2, 3, 4, 6, 10, 12, 24]);
      if (t === 0) { if (chance(0.5)) { const a = Cv * v; return { q: `A ${Cv} µF capacitor has ${v} V across it. How much charge does it store?`, a: fuC(a), w: fill(fuC(a), [fuC(0.5 * Cv * v * v), fuC(v / Cv), fuC(0.5 * Cv * v)], spread(a, fuC)), why: `q = Cv = ${Cv} µF × ${v} V = ${num(a)} µC.` }; } const a = 0.5 * Cv * v * v; return { q: `A ${Cv} µF capacitor has ${v} V across it. How much energy does it store?`, a: fuJ(a), w: fill(fuJ(a), [fuJ(Cv * v * v), fuJ(0.5 * Cv * v), fuJ(Cv * v)], spread(a, fuJ)), why: `w = ½Cv² = ½ × ${Cv} × ${v}² = ${num(a)} µJ.` }; }
      if (t === 1) {
        const v1 = pick([0, 2, 4, 6, 10]), v2 = pick([0, 3, 5, 8, 12]); if (v1 === v2) return this.gen(d);
        const a = 0.5 * Cv * (v2 * v2 - v1 * v1);
        return { q: `A ${Cv} µF capacitor goes from ${v1} V to ${v2} V. How much energy is stored in it over that interval (negative = given back)?`, a: fuJ(a), w: fill(fuJ(a), [fuJ(0.5 * Cv * (v2 - v1) ** 2), fuJ(-a), fuJ(0.5 * Cv * v2 * v2)], spread(a, fuJ)), why: `w = ½C(v₂² − v₁²) = ½ × ${Cv} × (${v2}² − ${v1}²) = ${num(a)} µJ.${a < 0 ? ' Negative: the capacitor releases stored energy.' : ''}` };
      }
      const C1 = pick([50, 100, 200, 450]), C2 = pick([50, 100, 150]), V1 = pick([1, 1.5, 2]), V2 = pick([3, 5]);
      const a = (C1 * V1 + C2 * V2) / (C1 + C2);
      return { q: `A memory cell: C_cell = ${C2} fF charged to ${V2} V is switched onto a line capacitance C_out = ${C1} fF at ${V1} V. With no charge lost, what common voltage do they reach?`, a: fV(a), w: fill(fV(a), [fV((V1 + V2) / 2), fV((C1 * V2 + C2 * V1) / (C1 + C2)), fV(V2 - V1)], spread(a, fV)), why: `Charge before = ${C1}·${V1} + ${C2}·${V2} = ${num(C1 * V1 + C2 * V2)} fC. After: V × ${C1 + C2} fF. V = ${num(a)} V (the class DRAM example: 1.65 V).` };
    }
  });

  T({
    id: 'indv', unit: 'c6a', name: 'Inductor voltage from its current',
    lesson: { idea: 'An inductor has a voltage only while its current changes: v = L·di/dt. For straight-line pieces of i(t), di/dt is the slope.', how: ['Read the slope of i(t) on the interval: Δi/Δt.', 'Multiply by L. Units: mH × mA/ms = mV.', 'Where i is flat, v = 0: in DC steady state an inductor is a short circuit.'], trap: 'The voltage follows the SLOPE of the current; a falling current gives a negative voltage.' },
    gen(d) {
      const pts = randPWL(d).map(([t, v]) => [t, v * pick([1, 2, 5])]), Lv = pick([2, 5, 10, 20, 50]), { i, t } = midIn(pts), f = C.pwl(pts);
      const m = f.slope(t), a = Lv * m;
      return { q: `L = ${Lv} mH carries this current. Find the voltage across it at t = ${num(t)} ms.`, fig: C.waveSvg(pts, { yl: 'i (mA)' }), a: fmV(a), w: fill(fmV(a), [fmV(m), fmV(-a), fmV(Lv * f.at(t)), fmV(a / 1000)], spread(a, fmV)), why: `Slope between ${pts[i - 1][0]} and ${pts[i][0]} ms: (${pts[i][1]} − ${pts[i - 1][1]})/(${pts[i][0]} − ${pts[i - 1][0]}) = ${num(m)} mA/ms. v = L·di/dt = ${Lv} mH × ${num(m)} mA/ms = ${num(a)} mV.` };
    }
  });

  T({
    id: 'indi', unit: 'c6a', name: 'Inductor current and energy',
    lesson: { idea: 'The inductor current is its starting current plus the running area under its voltage, over L: i(t) = i(t₀) + (1/L)∫ v dt. Its energy is w = ½Li².', how: ['Area under v(t) up to t (V × s).', 'Divide by L (H) and add i(t₀): amperes.', 'Energy at a time: ½Li²; energy over an interval: ½L(i₂² − i₁²).'], trap: 'Inductor current cannot jump, just like capacitor voltage. Keep i(t₀): forgetting it is the classic slip.' },
    gen(d) {
      const Lv = pick([0.1, 0.2, 0.5, 1, 2]), V = pick([1, 2, 4, 5]), T1 = pick([1, 2, 3, 4]), i0 = pick([0, 1, 2, 3]);
      const pts = [[0, 0], [0, V], [T1, V], [T1, 0], [T1 + 2, 0]], iT = i0 + (V * T1) / Lv;
      if (d < 50) { const t = pick([T1 / 2, T1, T1 + 1]), a = i0 + (V * Math.min(t, T1)) / Lv; return { q: `L = ${Lv} H, i(0) = ${i0} A. This voltage is across it. Find i at t = ${num(t)} s.`, fig: C.waveSvg(pts, { yl: 'v (V)', xl: 't (s)' }), a: fmt('A')(a), w: fill(fmt('A')(a), [fmt('A')(a - i0), fmt('A')(i0 + V * Math.min(t, T1) * Lv), fmt('A')(i0 + V / Lv)], spread(a, fmt('A'))), why: `Area under v up to ${num(t)} s: ${num(V * Math.min(t, T1))} V·s. i = ${i0} + ${num(V * Math.min(t, T1))}/${Lv} = ${num(a)} A${t > T1 ? ' (v = 0 after that, so i stays)' : ''}.` }; }
      const a = 0.5 * Lv * iT * iT;
      return { q: `L = ${Lv} H, i(0) = ${i0} A, with this voltage across it. What is the total energy stored in the inductor in the end?`, fig: C.waveSvg(pts, { yl: 'v (V)', xl: 't (s)' }), a: fmt('J')(a), w: fill(fmt('J')(a), [fmt('J')(0.5 * Lv * (iT - i0) ** 2), fmt('J')(Lv * iT * iT), fmt('J')(0.5 * Lv * (iT * iT - i0 * i0))], spread(a, fmt('J'))), why: `Final current: ${i0} + ${V}·${T1}/${Lv} = ${num(iT)} A (it stays there once v = 0). w = ½Li² = ½ × ${Lv} × ${num(iT)}² = ${num(a)} J.` };
    }
  });

  /* DC steady state: inductors → wires, capacitors → open. Units here: Ω, V, A, mH, µF. */
  T({
    id: 'cldc', unit: 'c6a', name: 'DC steady state: stored energy',
    lesson: { idea: 'Once everything has settled (DC steady state), nothing changes: dv/dt = 0 so capacitors carry no current (open circuits), di/dt = 0 so inductors have no voltage (short circuits).', how: ['Redraw with every C open and every L shorted.', 'Solve the resistive circuit for each capacitor voltage and each inductor current.', 'Energy: w_C = ½Cv², w_L = ½Li².'], trap: 'Capacitor → OPEN, inductor → SHORT. Swapping them is the usual mistake.' },
    gen(d) {
      for (let tries = 0; tries < 30; tries++) {
        const Vv = pick([6, 9, 12, 18]), R1 = pick([2, 3, 4, 6]), R2 = pick([2, 3, 6]), R3 = pick([3, 4, 6, 12]);
        const Lv = pick([2, 4, 5, 10]), Cv = pick([10, 20, 50, 100]);
        const items = [sh(Vs(Vv)), se(R(R1, { label: `${R1} Ω` })), se({ k: 'L', id: 'L', label: `${Lv} mH` }), sh({ k: 'C', id: 'C', label: `${Cv} µF` }), se(R(R2, { label: `${R2} Ω` })), sh(R(R3, { label: `${R3} Ω` }))];
        if (d >= 50) items.splice(4, 0, sh(Is(pick([1, 2, 3]), 'up', { label: `${pick([1, 2, 3])} A` })));
        // keep the current source label in step with its value
        items.forEach((it) => (it.parts || []).forEach((p) => { if (p.k === 'I') p.label = `${p.v} A`; }));
        const r = run(items, 'open'), iL = r.iThrough('L'), vC = r.vAcross('C');
        if (!isFinite(iL) || !isFinite(vC)) continue;
        const askL = chance(0.5), a = askL ? 0.5 * Lv * iL * iL : 0.5 * Cv * vC * vC, f = askL ? fmt('mJ') : fuJ;
        return { q: `The circuit has been on for a long time. Find the energy stored in the ${askL ? 'inductor' : 'capacitor'}.`, fig: draw(items), a: f(a), w: fill(f(a), [f(askL ? Lv * iL * iL : Cv * vC * vC), f(askL ? 0.5 * Lv * iL : 0.5 * Cv * vC), f(askL ? 0.5 * Lv * (Vv / R1) ** 2 : 0.5 * Cv * Vv * Vv)], spread(a, f)), why: `Steady state: C open, L short. Solving the resistor circuit: i_L = ${num(iL)} A, v_C = ${num(vC)} V. ${askL ? `w_L = ½ × ${Lv} mH × ${num(iL)}² = ${num(a)} mJ.` : `w_C = ½ × ${Cv} µF × ${num(vC)}² = ${num(a)} µJ.`}` };
      }
      return { q: 'In DC steady state a capacitor acts as…', a: 'an open circuit', w: ['a short circuit', 'a resistor', 'a current source'], why: 'dv/dt = 0 → i = C·dv/dt = 0.' };
    }
  });

  T({
    id: 'clfacts', unit: 'c6a', name: 'Ch6 ideas: C and L behaviour',
    lesson: { idea: 'Capacitors and inductors are duals: swap v ↔ i and C ↔ L and every rule carries over.', how: ['C: q = Cv, i = C dv/dt, w = ½Cv². Voltage cannot jump.', 'L: v = L di/dt, w = ½Li². Current cannot jump.', 'DC steady state: C open, L short. Both are passive: stored energy is never negative.'], trap: 'Instantaneous POWER can be negative (the element gives energy back); stored ENERGY never is.' },
    gen: bank([
      ['Which quantity can never change instantly?', 'The voltage across a capacitor', ['The current through a capacitor', 'The voltage across an inductor', 'The current through a resistor'], 'v = (1/C)∫i dt is an integral, so it is continuous. (For an inductor, its current is the continuous one.)'],
      ['Which quantity of an inductor can never change instantly?', 'Its current', ['Its voltage', 'Its power', 'Its inductance'], 'i = (1/L)∫v dt is continuous.'],
      ['In DC steady state, an inductor behaves like…', 'a short circuit', ['an open circuit', 'a capacitor', 'a current source of 0 A'], 'di/dt = 0 → v = L·di/dt = 0.'],
      ['Capacitors in series combine like…', 'resistors in parallel', ['resistors in series', 'inductors in series', 'they simply add'], '1/Cs = 1/C₁ + 1/C₂ + …'],
      ['Inductors in parallel combine like…', 'resistors in parallel', ['resistors in series', 'capacitors in parallel', 'they simply add'], '1/Lp = 1/L₁ + 1/L₂ + …: inductors combine like resistors.'],
      ['Can the instantaneous power into a capacitor be negative?', 'Yes, when it gives stored energy back', ['No, it is passive', 'Only for electrolytic capacitors', 'Only in DC'], 'p = vi changes sign; the stored energy ½Cv² never goes below 0.'],
      ['Why is a pure differentiator op-amp circuit impractical?', 'It amplifies high-frequency noise enormously', ['It cannot invert', 'It needs negative resistors', 'Its output is always 0'], 'd/dt multiplies a 1 GHz noise term by about 2π·10⁹: a small series resistor R₁ is added to filter it.'],
      ['The ideal integrator gives vₒ(t) =', '−(1/RC)∫ v₁ dt + vₒ(0)', ['−RC·dv₁/dt', '−(R₂/R₁)·v₁', '(1/RC)∫ v₁ dt'], 'KCL at v₋ = 0: v₁/R + C·dvₒ/dt = 0.'],
      ['Units check: Ω × F equals…', 'seconds', ['volts', 'amperes', 'hertz'], 'Ω = V/A and F = C/V = A·s/V, so Ω·F = s: RC is a time.'],
      ['Leakage resistance in a practical capacitor is modelled as…', 'a large resistor in parallel with C', ['a small resistor in series with C', 'an inductor in series', 'a current source'], 'Charge slowly leaks through the dielectric: a parallel resistance.'],
      ['Two series capacitors start with 2 V and −4 V (measured the same way round). The total initial voltage is…', '−2 V', ['6 V', '2 V', '−6 V'], 'Initial voltages add algebraically with their polarity: 2 + (−4) = −2 V.'],
      ['Series capacitors that started uncharged all carry…', 'the same charge', ['the same voltage', 'the same energy', 'no charge'], 'The same current flows through them for the same time: Q is equal, so V = Q/C differs.']
    ])
  });

  /* ═════════════ CH6 COMBINATIONS AND RC OP-AMPS ═════════════ */
  const combo = (d, kind) => {
    const vals = kind === 'C' ? [1, 2, 3, 4, 6, 8, 12] : [1, 2, 3, 4, 6, 8, 12];
    const lab = (v) => `${v} ${kind === 'C' ? 'µF' : 'mH'}`;
    const P = (v) => ({ k: kind, v: v, label: lab(v) });
    const n = 1 + tier(d, 3), items = [{ at: 'in', label: kind === 'C' ? 'Ceq →' : 'Leq →' }];
    for (let i = 0; i < n; i++) {
      items.push(Object.assign({ at: 'series' }, P(pick(vals))));
      items.push(chance(0.3) ? { at: 'shunt', parts: [P(pick(vals)), P(pick(vals))] } : { at: 'shunt', parts: [P(pick(vals))] });
    }
    if (chance(0.4)) items.push({ at: 'shunt', parts: [P(pick(vals))] });
    return items;
  };
  const eqTopic = (kind) => (d) => {
    const items = combo(d, kind), a = C.ladderEq(items, kind), other = C.ladderEq(items, kind === 'C' ? 'L' : 'C');
    const all = []; items.forEach((it) => (it.at === 'series' ? [it] : it.parts || []).forEach((p) => all.push(p.v)));
    const f = kind === 'C' ? fuF : fmH, show = (x) => `${frac(x) !== num(x) ? `${frac(x)} ≈ ` : ''}${f(x)}`;
    return { q: `Find the equivalent ${kind === 'C' ? 'capacitance' : 'inductance'} seen from the terminals on the left.`, fig: draw(items, { ground: false }), a: show(a), w: fill(show(a), [show(other), show(all.reduce((s, x) => s + x, 0)), show(1 / all.reduce((s, x) => s + 1 / x, 0))], (i) => show(a * MUL[i % 6] > 0 ? a * MUL[i % 6] : a + i + 1)), why: `Start at the far end and work back to the terminals. ${kind === 'C' ? 'Capacitors in parallel add; in series, 1/C = 1/C₁ + 1/C₂ (like conductances).' : 'Inductors combine like resistors: series add; parallel, 1/L = 1/L₁ + 1/L₂.'} Result: ${show(a)}.` };
  };
  T({ id: 'clceq', unit: 'c6b', name: 'Equivalent capacitance', lesson: { idea: 'Capacitors combine like conductances: in parallel they ADD; in series their reciprocals add.', how: ['Parallel: Cp = C₁ + C₂ + …', 'Series: 1/Cs = 1/C₁ + 1/C₂ + … (two: C₁C₂/(C₁ + C₂)).', 'Reduce from the far end of the network towards the terminals; redraw when in doubt.'], trap: 'These are the OPPOSITE of the resistor rules.' }, gen: eqTopic('C') });
  T({ id: 'clleq', unit: 'c6b', name: 'Equivalent inductance', lesson: { idea: 'Inductors combine exactly like resistors: in series they add; in parallel their reciprocals add.', how: ['Series: Ls = L₁ + L₂ + …', 'Parallel: 1/Lp = 1/L₁ + 1/L₂ + …', 'Identify the nodes first: the physical layout can hide which inductors are really in parallel.'], trap: 'Do not use the capacitor rules here: inductors follow the resistor rules.' }, gen: eqTopic('L') });

  T({
    id: 'clseries', unit: 'c6b', name: 'Series capacitors: charge and voltages',
    lesson: { idea: 'Capacitors in series that start uncharged carry the same current for the same time, so they hold the SAME charge Q. Each voltage is then Q/Cᵢ: the smallest capacitor takes the largest voltage.', how: ['Cs from 1/Cs = Σ 1/Cᵢ; Q = Cs·V_total.', 'Vᵢ = Q/Cᵢ.', 'With initial voltages, the equivalent starts at their algebraic sum (polarity counts).'], trap: 'The voltages split in INVERSE proportion to C, unlike resistors.' },
    gen(d) {
      const t = tier(d, 3);
      if (t === 0) {
        const C1 = pick([1, 2, 3, 4, 6, 12]), C2 = pick([2, 3, 4, 6, 12]), V = pick([6, 12, 18, 24]);
        const Cs = (C1 * C2) / (C1 + C2), Q = Cs * V, a = Q / C1;
        return { q: `Uncharged ${C1} µF and ${C2} µF capacitors are put in series across ${V} V. Find the voltage across the ${C1} µF one.`, a: fV(a), w: fill(fV(a), [fV((V * C1) / (C1 + C2)), fV(V / 2), fV(Q / C2)], spread(a, fV)), why: `Cs = ${C1}·${C2}/(${C1} + ${C2}) = ${num(Cs)} µF; Q = ${num(Cs)} × ${V} = ${num(Q)} µC. V₁ = Q/C₁ = ${num(a)} V.` };
      }
      if (t === 1) {
        const Ck = pick([10, 20, 30, 40]), V1 = pick([2, 4, 6, 8]), V2 = pick([2, 3, 4, 6]), Q = Ck * V1, a = Q / V2;
        return { q: `Two uncharged capacitors in series are charged from ${V1 + V2} V: ${V1} V ends up across the ${Ck} µF one and ${V2} V across the other. Find the other capacitance.`, a: fuF(a), w: fill(fuF(a), [fuF((Ck * V2) / V1), fuF(Ck), fuF(Q * V2)], spread(a, fuF)), why: `Same charge on both: Q = ${Ck} × ${V1} = ${Q} µC. C = Q/V = ${Q}/${V2} = ${num(a)} µF (the class example: 240 µC / 4 V = 60 µF).` };
      }
      const cs = sample([1, 2, 3, 6, 4, 12], 3), vs = [pick([1, 2, 3]), -pick([2, 4, 5]), pick([-1, 1, 2])];
      const a = vs.reduce((s, x) => s + x, 0);
      return { q: `Three capacitors in series (${cs.join(', ')} µF) start with ${vs.map((v) => `${num(v)} V`).join(', ')}, each measured in the same direction as the total voltage. What is the initial voltage of the equivalent capacitor?`, a: fV(a), w: fill(fV(a), [fV(vs.reduce((s, x) => s + Math.abs(x), 0)), fV(-a), fV(vs[0])], spread(a, fV)), why: `Initial voltages in series add with their signs: ${vs.map(num).join(' + ')} = ${num(a)} V. (The capacitance is 1/(${cs.map((c) => '1/' + c).join(' + ')}) = ${num(1 / cs.reduce((s, c) => s + 1 / c, 0))} µF.)` };
    }
  });

  T({
    id: 'oainteg', unit: 'c6b', name: 'Op-amp integrator',
    lesson: { idea: 'Put a capacitor in the feedback of an inverting amplifier: the output is the running integral of the input, scaled by −1/(RC).', how: ['v₋ = 0. KCL at v₋: v₁/R + C·dvₒ/dt = 0.', 'vₒ(t) = vₒ(0) − (1/RC)·∫₀ᵗ v₁ dt.', 'A constant input makes the output a ramp; a square wave makes a triangle.'], trap: 'Mind the minus sign and the units: with R in kΩ and C in µF, RC is in ms.' },
    gen(d) {
      const Rv = pick([1, 2, 5, 10]), Cv = pick([0.1, 0.2, 0.5, 1, 2]), RC = Rv * Cv;
      const pts = randSteps(d).map(([t, v]) => [t, v / 2]), f = C.pwl(pts), tEnd = pts[pts.length - 2][0];
      const t = pick([...new Set(pts.map((p) => p[0]))].filter((x) => x > 0 && x <= tEnd)), area = f.area(t), a = -area / RC;
      return { q: `Integrator with R = ${Rv} kΩ, C = ${num(Cv)} µF, capacitor initially discharged. v₁(t) is shown. Find vₒ at t = ${num(t)} ms.`, fig: C.waveSvg(pts, { yl: 'v1 (V)' }) + C.opampSvg('integ', { R1: kO(Rv), C: `${num(Cv)} µF`, vin: 'v1(t)' }), a: fV(a), w: fill(fV(a), [fV(-a), fV(-area * RC), fV(-f.at(t - 0.001) / RC), fV(-area)], spread(a, fV)), why: `RC = ${Rv} kΩ × ${num(Cv)} µF = ${num(RC)} ms. Area under v₁ up to ${num(t)} ms: ${num(area)} V·ms. vₒ = −${num(area)}/${num(RC)} = ${num(a)} V.` };
    }
  });

  T({
    id: 'oadiffr', unit: 'c6b', name: 'Op-amp differentiator',
    lesson: { idea: 'Put the capacitor at the input and R₂ in the feedback: the output is the slope of the input, scaled by −R₂C₁.', how: ['v₋ = 0. The capacitor current is C₁·dv₁/dt; it all flows through R₂.', 'vₒ = −R₂C₁·dv₁/dt.', 'A triangle input gives a square-wave output.'], trap: 'Slope, not value. A rising input gives a NEGATIVE output.' },
    gen(d) {
      const Rv = pick([1, 2, 5, 10]), Cv = pick([0.5, 1, 2, 4]), RC = Rv * Cv;
      const pts = randPWL(d), { i, t } = midIn(pts), m = C.pwl(pts).slope(t), a = -RC * m;
      return { q: `Ideal differentiator: R₂ = ${Rv} kΩ, C₁ = ${num(Cv)} µF. v₁(t) is shown. Find vₒ at t = ${num(t)} ms.`, fig: C.waveSvg(pts, { yl: 'v1 (V)' }) + C.opampSvg('diffr', { R2: kO(Rv), C: `${num(Cv)} µF`, vin: 'v1(t)' }), a: fV(a), w: fill(fV(a), [fV(-a), fV(-m), fV(-RC * C.pwl(pts).at(t)), fV(-m / RC)], spread(a, fV)), why: `R₂C₁ = ${num(RC)} ms. Slope of v₁ there: (${pts[i][1]} − ${pts[i - 1][1]})/(${pts[i][0]} − ${pts[i - 1][0]}) = ${num(m)} V/ms. vₒ = −${num(RC)} × ${num(m)} = ${num(a)} V.` };
    }
  });

  window.EXAM_PACKS = window.EXAM_PACKS || [];
  window.EXAM_PACKS.push({
    id: 'eec', name: 'ELECTRIC CIRCUITS', short: 'EEC', course: 'EEC · CH4–CH6',
    match: ['EEC', 'ELECTRIC AND ELECTRONIC CIRCUITS', 'ELECTRONIC CIRCUITS', 'ELECTRIC CIRCUITS', 'ELECTRICAL CIRCUITS', 'ELECTRIC CIRCUIT', 'CIRCUIT ANALYSIS', 'ELECTRICAL ENGINEERING'],
    blurb: 'Chapters 4–6: op-amps, linearity and superposition, Thevenin and Norton, maximum power, capacitors, inductors and RC op-amp circuits.',
    units, topics
  });
})();
