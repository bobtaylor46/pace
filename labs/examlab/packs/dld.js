/* EXAMLAB // DIGITAL LOGIC DESIGN (DLD) · second-semester material: latches and flip-flops, synchronous counter
 * design with JK/SR/D/T, asynchronous (ripple) counters and the 7493, counter ICs (74HC161, 74HC190), the 74HC194
 * Johnson counter, and memory expansion. Answers are computed: excitation tables from the flip-flop rules, input
 * equations by a small K-map minimiser (with the unused states as don't-cares), unused-state transitions by
 * simulating the equations, IC values by arithmetic. Helpers are on window.DLD for tools/check-dld.mjs. */
(function () {
  'use strict';
  const { int, pick, chance, shuffle, tier, lerp, esc } = window.EK;
  const topics = [];
  const T = (t) => topics.push(t);

  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sub = (n) => String(n).split('').map((c) => SUB[+c]).join('');
  const bin = (m, n) => m.toString(2).padStart(n, '0');
  const fill = (a, w, more) => {
    const out = [], A = String(a);
    const add = (x) => { if (x == null) return; const s = String(x); if (s !== A && !out.includes(s) && !/NaN|Infinity|undefined/.test(s)) out.push(s); };
    w.forEach(add);
    for (let i = 0; out.length < 3 && i < 120; i++) add(more(i));
    return out;
  };
  const STEP = [1, -1, 2, -2, 3, -3, 4, 5, -4, 6, 8, -5];
  const near = (a, lo) => (i) => { const v = a + STEP[i % 12] * (1 + Math.floor(i / 12)); return v >= (lo == null ? 0 : lo) ? String(v) : null; };
  const bank = (items) => () => { const [q, a, w, why] = pick(items); return { q, a, w: shuffle(w).slice(0, 3), why }; };

  /* ═════════════ flip-flop rules ═════════════ */
  const INPUTS = { JK: ['J', 'K'], SR: ['S', 'R'], D: ['D'], T: ['T'] };
  /* excitation: inputs needed for Q → Qn ('x' = don't care) */
  const exc = (type, q, qn) => {
    if (type === 'D') return { D: qn };
    if (type === 'T') return { T: q ^ qn };
    if (type === 'JK') return q === 0 ? { J: qn, K: 'x' } : { J: 'x', K: qn ? 0 : 1 };
    return q === 0 ? (qn ? { S: 1, R: 0 } : { S: 0, R: 'x' }) : (qn ? { S: 'x', R: 0 } : { S: 0, R: 1 });
  };
  /* characteristic: next Q from inputs (null = not allowed) */
  const step1 = (type, v, q) => {
    if (type === 'D') return v.D;
    if (type === 'T') return q ^ v.T;
    if (type === 'JK') return v.J && v.K ? 1 - q : v.J ? 1 : v.K ? 0 : q;
    return v.S && v.R ? null : v.S ? 1 : v.R ? 0 : q;
  };

  /* ═════════════ K-map minimiser: cubes over n variables, 2 = dash ═════════════ */
  const allCubes = (n) => { let out = [[]]; for (let i = 0; i < n; i++) out = out.flatMap((c) => [0, 1, 2].map((v) => [...c, v])); return out; };
  const covers = (c, m) => c.every((v, i) => v === 2 || ((m >> i) & 1) === v);
  const minimize = (spec, n) => {
    const M = 1 << n, on = [], ms = [...Array(M).keys()];
    ms.forEach((m) => { if (spec[m] === 1) on.push(m); });
    if (!on.length) return [];
    const imp = allCubes(n).filter((c) => ms.every((m) => !covers(c, m) || spec[m] !== 0));
    const prime = imp.filter((c) => !c.some((v, i) => v !== 2 && imp.some((d) => d.every((w, j) => (j === i ? w === 2 : w === c[j])))))
      .filter((c) => on.some((m) => covers(c, m)));
    const lits = (cs) => cs.reduce((s, c) => s + c.filter((v) => v !== 2).length, 0);
    let best = null;
    for (let mask = 1; mask < 1 << prime.length; mask++) {
      const cs = prime.filter((_, i) => (mask >> i) & 1);
      if (best && (cs.length > best.length || (cs.length === best.length && lits(cs) >= lits(best)))) continue;
      if (on.every((m) => cs.some((c) => covers(c, m)))) best = cs;
    }
    return best;
  };
  const evalE = (cs, m) => cs.some((c) => covers(c, m));
  const litCount = (cs) => cs.reduce((s, c) => s + c.filter((v) => v !== 2).length, 0);
  const exprStr = (cs, n) => {
    if (!cs.length) return '0';
    if (cs.some((c) => c.every((v) => v === 2))) return '1';
    return cs.map((c) => { let s = ''; for (let i = n - 1; i >= 0; i--) if (c[i] !== 2) s += 'Q' + sub(i) + (c[i] ? '' : '′'); return s; }).join(' + ');
  };
  /* parse "Q₁Q₀′ + Q₂" back to cubes (used by the checks to test the class answers) */
  const parseE = (s, n) => {
    s = s.replace(/\s/g, '');
    if (s === '0') return [];
    if (s === '1') return [Array(n).fill(2)];
    return s.split('+').map((t) => { const c = Array(n).fill(2); (t.match(/Q[₀₁₂₃]′?/g) || []).forEach((l) => { c[SUB.indexOf(l[1])] = l.endsWith('′') ? 0 : 1; }); return c; });
  };
  /* wrong expressions: small edits of the right one that break at least one cared-for state */
  const wrongExprs = (cs, spec, n) => {
    const out = new Map(), A = exprStr(cs, n);
    const ok = (e) => [...Array(1 << n).keys()].every((m) => spec[m] === 'x' || +evalE(e, m) === spec[m]);
    const add = (e0) => { const e = minimize([...Array(1 << n).keys()].map((m) => +evalE(e0, m)), n), s = exprStr(e, n); if (s !== A && !out.has(s) && !ok(e)) out.set(s, e); };
    cs.forEach((c, k) => c.forEach((v, i) => {
      const alt = (w) => cs.map((d, j) => (j === k ? d.map((u, ii) => (ii === i ? w : u)) : d));
      if (v !== 2) { add(alt(1 - v)); add(alt(2)); } else { add(alt(0)); add(alt(1)); }
    }));
    if (cs.length > 1) cs.forEach((_, k) => add(cs.filter((__, j) => j !== k)));
    for (let i = 0; i < n; i++) for (const v of [0, 1]) { const c = Array(n).fill(2); c[i] = v; add([c]); add([...cs, c]); }
    add([]); add([Array(n).fill(2)]);
    return [...out.keys()];
  };

  /* ═════════════ synchronous counter design ═════════════ */
  /* seq: states in counting order (wraps). Returns per-input specs, minimal equations and a next-state function. */
  const design = (seq, n, type) => {
    const M = 1 << n, nxt = {};
    seq.forEach((s, i) => { nxt[s] = seq[(i + 1) % seq.length]; });
    const spec = {}, eq = {};
    INPUTS[type].forEach((nm) => {
      for (let b = 0; b < n; b++) {
        const sp = Array(M).fill('x');
        seq.forEach((s) => { sp[s] = exc(type, (s >> b) & 1, (nxt[s] >> b) & 1)[nm]; });
        spec[nm + b] = sp;
        eq[nm + b] = minimize(sp, n);
      }
    });
    const next = (m, E) => {
      E = E || eq;
      let r = 0;
      for (let b = 0; b < n; b++) {
        const v = {}; INPUTS[type].forEach((nm) => { v[nm] = +evalE(E[nm + b], m); });
        const q = step1(type, v, (m >> b) & 1);
        if (q == null) return null;
        r |= q << b;
      }
      return r;
    };
    return { seq, n, type, nxt, spec, eq, next, unused: [...Array(M).keys()].filter((m) => !seq.includes(m)) };
  };
  const eqList = (D) => { const out = []; for (let b = D.n - 1; b >= 0; b--) INPUTS[D.type].forEach((nm) => out.push(`${nm}${sub(b)} = ${exprStr(D.eq[nm + b], D.n)}`)); return out; };
  const seqText = (seq) => seq.join(' → ') + ' → ' + seq[0];
  const rowStr = (type, n, q, qn) => {
    const parts = [];
    if (type === 'D' || type === 'T') { let s = ''; for (let b = n - 1; b >= 0; b--) s += String(exc(type, (q >> b) & 1, (qn >> b) & 1)[type]); return `${type}${[...Array(n).keys()].reverse().map(sub).join(type)} = ${s}`; }
    for (let b = n - 1; b >= 0; b--) { const e = exc(type, (q >> b) & 1, (qn >> b) & 1), [a, c] = INPUTS[type]; parts.push(`${a}${sub(b)}${c}${sub(b)} = ${String(e[a]).toUpperCase()}${String(e[c]).toUpperCase()}`); }
    return parts.join(' · ');
  };
  const randSeq = (d, needUnused) => {
    const n = d < 35 && chance(0.6) ? 2 : 3, M = 1 << n;
    if (n === 2) {
      const L = needUnused ? 3 : pick([3, 4]);
      if (L === 4) return { n, seq: chance(0.5) ? [0, 1, 2, 3] : [3, 2, 1, 0] };
      const s = shuffle([0, 1, 2, 3]).slice(0, 3);
      return { n, seq: chance(0.3) ? [0, 1, 2] : s };
    }
    const L = needUnused ? int(5, 7) : int(5, d > 70 ? 8 : 7);
    if (L === 8 && chance(0.5)) return { n, seq: chance(0.5) ? [...Array(M).keys()] : [...Array(M).keys()].reverse() };
    return { n, seq: shuffle([...Array(M).keys()]).slice(0, L) };
  };
  const designTable = (D) => window.EK.table(['Q(t)', 'Q(t+1)'], D.seq.map((s) => [`${s} = ${bin(s, D.n)}`, `${D.nxt[s]} = ${bin(D.nxt[s], D.n)}`]).concat(D.unused.map((u) => [`${u} = ${bin(u, D.n)}`, 'X (unused)'])));

  const FFS = ['JK', 'SR', 'D', 'T'];
  const units = [
    { id: 'g0', name: 'TRUTH TABLES, K-MAPS AND GATES (SOLVE IT YOURSELF)', week: 'BOOL' },
    { id: 'g1', name: 'LATCHES AND FLIP-FLOPS', week: 'FF' },
    { id: 'g2', name: 'SYNCHRONOUS COUNTER DESIGN', week: 'SYNC' },
    { id: 'g3', name: 'ASYNCHRONOUS COUNTERS', week: 'ASYNC' },
    { id: 'g4', name: 'COUNTER ICs AND SHIFT REGISTERS', week: 'IC' },
    { id: 'g5', name: 'MEMORY EXPANSION', week: 'MEM' }
  ];

  /* ═════════════ FF ═════════════ */
  const BEH = ['No change (Q(t+1) = Q(t))', 'Reset (Q(t+1) = 0)', 'Set (Q(t+1) = 1)', 'Toggle (Q(t+1) = Q′(t))', 'Not allowed (invalid)'];
  T({
    id: 'dldchar', unit: 'g1', name: 'Characteristic tables (what the flip-flop does)',
    lesson: { idea: 'The characteristic table says what Q becomes after the clock edge. SR: 00 no change, 01 reset, 10 set, 11 not allowed. JK: like SR, but 11 toggles. D: Q(t+1) = D. T: 0 holds, 1 toggles.', how: ['Q(t) is the value now, Q(t+1) the value after the next clock edge.', 'The NOR latch is active-HIGH (S = 1 sets). The NAND latch S̄R̄ is active-LOW: S̄ = 0 sets, R̄ = 0 resets, both 0 is not allowed, both 1 holds.', 'Gated / edge-triggered versions only act when enabled or at the clock edge.'], trap: 'For the NAND (S̄R̄) latch "11" is the resting state (no change) and "00" is the forbidden one: the opposite of the NOR latch.' },
    gen(d) {
      const kind = pick(d < 30 ? ['SR', 'JK', 'D', 'T'] : ['SR', 'JK', 'D', 'T', 'NAND']);
      let ins, a, label;
      if (kind === 'NAND') { const s = int(0, 1), r = int(0, 1); ins = `S̄ = ${s}, R̄ = ${r}`; a = s && r ? 0 : !s && !r ? 4 : !s ? 2 : 1; label = 'An active-LOW S̄R̄ latch (NAND gates)'; }
      else if (kind === 'D') { const v = int(0, 1); ins = `D = ${v}`; a = v ? 2 : 1; label = 'A D flip-flop'; }
      else if (kind === 'T') { const v = int(0, 1); ins = `T = ${v}`; a = v ? 3 : 0; label = 'A T flip-flop'; }
      else { const [x, y] = INPUTS[kind], s = int(0, 1), r = int(0, 1); ins = `${x} = ${s}, ${y} = ${r}`; a = !s && !r ? 0 : s && r ? (kind === 'JK' ? 3 : 4) : s ? 2 : 1; label = kind === 'JK' ? 'A JK flip-flop' : 'A clocked SR flip-flop'; }
      if (d >= 50 && a !== 4 && chance(0.5)) {
        const q = int(0, 1), qn = a === 0 ? q : a === 1 ? 0 : a === 2 ? 1 : 1 - q;
        return { q: `${label} has Q(t) = ${q} and ${ins}. What is Q after the next clock edge?`, a: `Q(t+1) = ${qn}`, w: [`Q(t+1) = ${1 - qn}`, 'Not allowed (invalid)', 'Q(t+1) = X (unpredictable)'], why: `${ins} means: ${BEH[a]}. From Q(t) = ${q} that gives ${qn}.` };
      }
      return { q: `${label} receives ${ins}. What happens at the next clock edge${kind === 'NAND' ? ' (or, for the latch, right away)' : ''}?`, a: BEH[a], w: shuffle(BEH.filter((_, i) => i !== a)).slice(0, 3), why: `${kind === 'NAND' ? 'Active-LOW: a 0 on S̄ sets, a 0 on R̄ resets, both 0 is forbidden, both 1 holds.' : kind === 'JK' ? 'JK: 00 hold, 01 reset, 10 set, 11 toggle.' : kind === 'D' ? 'Q(t+1) = D.' : kind === 'T' ? 'T = 1 toggles, T = 0 holds.' : 'SR: 00 hold, 01 reset, 10 set, 11 not allowed.'} So: ${BEH[a]}.` };
    }
  });

  const EXCPOOL = {
    JK: ['J = 0, K = X', 'J = 1, K = X', 'J = X, K = 1', 'J = X, K = 0', 'J = 1, K = 1', 'J = 0, K = 0', 'J = 1, K = 0', 'J = 0, K = 1'],
    SR: ['S = 0, R = X', 'S = 1, R = 0', 'S = 0, R = 1', 'S = X, R = 0', 'S = 1, R = 1', 'S = X, R = 1', 'S = 1, R = X', 'S = 0, R = 0'],
    D: ['D = 0', 'D = 1', 'D = X', 'D = Q′'],
    T: ['T = 0', 'T = 1', 'T = X', 'T = Q']
  };
  const excStr = (type, q, qn) => { const e = exc(type, q, qn); return INPUTS[type].map((nm) => `${nm} = ${String(e[nm]).toUpperCase()}`).join(', '); };
  T({
    id: 'dldexc', unit: 'g1', name: 'Excitation tables',
    lesson: { idea: 'The excitation table runs the characteristic table backwards: for a wanted change Q(t) → Q(t+1), which inputs must you apply? It is the tool for designing counters.', how: ['JK: 0→0: 0X · 0→1: 1X · 1→0: X1 · 1→1: X0.', 'SR: 0→0: 0X · 0→1: 10 · 1→0: 01 · 1→1: X0.', 'D = Q(t+1). T = Q(t) ⊕ Q(t+1) (1 exactly when the bit changes).'], trap: 'The X (don\'t care) is what makes JK designs small: 0→1 works with J = 1 whatever K is (set or toggle both give 1).' },
    gen() {
      const type = pick(FFS), q = int(0, 1), qn = int(0, 1), a = excStr(type, q, qn);
      const others = [[0, 0], [0, 1], [1, 0], [1, 1]].filter(([x, y]) => x !== q || y !== qn).map(([x, y]) => excStr(type, x, y));
      return { q: `A ${type} flip-flop must go from Q(t) = ${q} to Q(t+1) = ${qn}. Which inputs do that (X = don't care)?`, a, w: fill(a, shuffle(others), (i) => EXCPOOL[type][i % EXCPOOL[type].length]), why: type === 'JK' ? `JK excitation: ${q}→${qn} needs ${a}. ${q === 0 ? 'From 0, K does not matter: J = 0 holds or resets to 0, J = 1 sets or toggles to 1.' : 'From 1, J does not matter: K = 0 holds or sets, K = 1 resets or toggles.'}` : type === 'SR' ? `SR excitation: ${q}→${qn} needs ${a}.${a.includes('X') ? ' The X is free because both choices give the same result (and S = R = 1 never happens).' : ''}` : type === 'D' ? `D = Q(t+1) = ${qn}.` : `T = Q(t) ⊕ Q(t+1) = ${q} ⊕ ${qn} = ${q ^ qn}.` };
    }
  });

  T({
    id: 'dldconv', unit: 'g1', name: 'Flip-flop conversions and edge triggering',
    lesson: { idea: 'One flip-flop can be built from another: JK from SR with S = JQ′, R = KQ (feedback stops S = R = 1). D from JK: J = D, K = D′. T from JK: J = K = T. T from D: D = T ⊕ Q.', how: ['Edge-triggered flip-flops act only at the clock edge; a pulse-transition detector (CLK AND a delayed CLK′) makes the short pulse.', 'A master-slave flip-flop: the master follows the inputs while CLK = 1, the slave copies the master when CLK falls.', 'Level-triggered JK with J = K = 1 can toggle many times while CLK = 1 (race-around); edge triggering or master-slave fixes it.'], trap: 'In D from JK, K is D′, not D: J = K = D would toggle instead of storing D.' },
    gen: bank([
      ['A JK flip-flop is built from an SR flip-flop plus gates. What drives S?', 'S = JQ′', ['S = J', 'S = JQ', 'S = KQ'], 'S = JQ′ and R = KQ: the feedback only lets J set a flip-flop that is reset, and K reset one that is set, so S = R = 1 never happens and J = K = 1 toggles.'],
      ['A JK flip-flop is built from an SR flip-flop plus gates. What drives R?', 'R = KQ', ['R = K', 'R = KQ′', 'R = JQ′'], 'R = KQ (and S = JQ′).'],
      ['A D flip-flop is made from a JK flip-flop. How are J and K connected?', 'J = D, K = D′', ['J = K = D', 'J = D′, K = D', 'J = D, K = 1'], 'D = 1 → J = 1, K = 0 → set; D = 0 → J = 0, K = 1 → reset. So Q(t+1) = D.'],
      ['A T flip-flop is made from a JK flip-flop. How are J and K connected?', 'J = K = T', ['J = T, K = T′', 'J = T, K = 0', 'J = K = 1'], 'T = 0 → JK = 00 hold; T = 1 → JK = 11 toggle.'],
      ['A T flip-flop is made from a D flip-flop. What drives D?', 'D = T ⊕ Q', ['D = T', 'D = T·Q', 'D = T + Q'], 'Q(t+1) = T ⊕ Q(t) for a T flip-flop, and D is the next state, so D = T ⊕ Q.'],
      ['What does a pulse-transition detector do in an edge-triggered flip-flop?', 'Makes a very short pulse at the clock edge (CLK AND delayed CLK′)', ['Divides the clock frequency by 2', 'Stops S = R = 1', 'Holds the output while CLK = 1'], 'The inverter delay makes CLK and CLK′ both 1 for an instant after the rising edge; that narrow pulse is the only time the latch is enabled.'],
      ['In a master-slave SR flip-flop with a positive pulse clock, when does the output Q change?', 'When the clock falls (the slave copies the master)', ['When the clock rises', 'Whenever S or R changes', 'Only when both S and R are 1'], 'The master is enabled while CLK = 1; the slave (clocked by CLK′) passes the master\'s value to Q when CLK goes back to 0.'],
      ['What is the race-around problem?', 'A level-triggered JK with J = K = 1 toggles again and again while CLK = 1', ['S = R = 1 gives an invalid state', 'The two latches of a master-slave fight', 'The clock arrives late at the last flip-flop'], 'While the clock level is high the toggled output feeds back and toggles again. Edge triggering or master-slave limits it to one change per clock.'],
      ['What does JK = 11 do that SR = 11 cannot?', 'Toggle the output', ['Hold the output', 'Reset the output', 'Clear all flip-flops'], 'SR forbids 11. JK uses it to toggle: Q(t+1) = Q′(t).'],
      ['In a characteristic table, what is Q(t+1)?', 'The output after the next clock edge', ['The output now', 'The inverted output', 'The output one gate delay later'], 'Q(t) is the present state, Q(t+1) the next state, after the triggering edge.']
    ])
  });

  /* ═════════════ SYNC ═════════════ */
  T({
    id: 'dldrow', unit: 'g2', name: 'Filling one row of the design table',
    lesson: { idea: 'Designing a synchronous counter starts with a table: present state, next state, and for each flip-flop the inputs that make its bit change that way (from the excitation table).', how: ['Write each state in binary (Q₂ is the MSB).', 'For each bit, look at Q(t) → Q(t+1) and copy the excitation entry for your flip-flop type.', 'Unused states: put X in every column.'], trap: 'Do each bit separately: Q₁ going 0 → 1 while Q₀ goes 1 → 0 needs different entries in the same row.' },
    gen(d) {
      const { n, seq } = randSeq(d), type = pick(FFS), i = int(0, seq.length - 1), q = seq[i], qn = seq[(i + 1) % seq.length], a = rowStr(type, n, q, qn);
      const alts = shuffle([...Array(1 << n).keys()].filter((m) => m !== qn)).map((m) => rowStr(type, n, q, m));
      return { q: `A synchronous counter with ${type} flip-flops counts ${seqText(seq)}. In the design table, what goes in the row for present state ${q} (${bin(q, n)})?`, a, w: fill(a, alts, () => null), pad: qpad(n), why: `${q} = ${bin(q, n)} goes to ${qn} = ${bin(qn, n)}. Bit by bit (MSB first): ${[...Array(n).keys()].reverse().map((b) => `Q${sub(b)} ${(q >> b) & 1}→${(qn >> b) & 1}`).join(', ')}. The ${type} excitation table gives ${a}.` };
    }
  });

  const pickDesign = (d, needUnused, okFn) => {
    for (let t = 0; t < 60; t++) { const { n, seq } = randSeq(d, needUnused), type = pick(FFS), D = design(seq, n, type); if (!okFn || okFn(D)) return D; }
    return design([0, 1, 2, 4, 5, 6], 3, 'JK');
  };
  T({
    id: 'dldeq', unit: 'g2', name: 'Minimal input equations (K-maps)',
    lesson: { idea: 'Each flip-flop input is a function of the present state. Put its column from the design table on a K-map, mark the X entries (including the unused states) as don\'t-cares, and group the 1s into the fewest, largest groups.', how: ['Class example 0→1→2→4→5→6 with JK: J₂ = K₂ = Q₁, J₁ = Q₀, K₁ = 1, J₀ = Q₁′, K₀ = 1.', 'An X may be used as a 1 when it makes a bigger group, never forced.', 'Final exam: mod-7 counter 0,2,1,3,4,7,6 with SR: S₂ = Q₁Q₀, R₂ = Q₁Q₀′, S₁ = Q₁′.'], trap: 'Do not leave the unused states as 0: using them as don\'t-cares gives smaller circuits. (Then check where those states go: next topic.)' },
    gen(d) {
      const D = pickDesign(d, false, (X) => Object.values(X.eq).some((e) => e.length && litCount(e) > 0));
      const keys = Object.keys(D.spec).filter((k) => litCount(D.eq[k]) > 0 || chance(0.25)), k = pick(keys.length ? keys : Object.keys(D.spec));
      const nm = k[0], b = +k.slice(1), sp = D.spec[k], a = exprStr(D.eq[k], D.n);
      const others = Object.keys(D.eq).filter((x) => x !== k).map((x) => D.eq[x]).filter((e) => [...Array(1 << D.n).keys()].some((m) => sp[m] !== 'x' && +evalE(e, m) !== sp[m])).map((e) => exprStr(e, D.n));
      const w = fill(a, shuffle(others).slice(0, 1).concat(shuffle(wrongExprs(D.eq[k], sp, D.n))), () => null);
      const ones = sp.map((v, m) => (v === 1 ? m : null)).filter((m) => m != null), xs = sp.map((v, m) => (v === 'x' ? m : null)).filter((m) => m != null);
      return { pad: qpad(D.n), q: `A synchronous counter counts ${seqText(D.seq)} using ${D.type} flip-flops (Q${sub(D.n - 1)} is the MSB, unused states are don't-cares). Which is a minimal expression for ${nm}${sub(b)}?`, fig: designTable(D), a, w, why: `Column ${nm}${sub(b)} from the excitation table: 1 at state${ones.length === 1 ? '' : 's'} ${ones.join(', ') || 'none'}; X at ${xs.join(', ') || 'none'}; 0 elsewhere. Grouping on the K-map gives ${nm}${sub(b)} = ${a}. (Another grouping of the same size is also fine; the wrong options each give a wrong value for some state of the count.)` };
    }
  });

  T({
    id: 'dldunused', unit: 'g2', name: 'Where do the unused states go?',
    lesson: { idea: 'After minimising with don\'t-cares, an unused state still has a next state: plug its bits into the finished equations and apply the flip-flop rules.', how: ['Write the unused state in binary.', 'Evaluate every input equation with those bits.', 'Apply the characteristic table to each flip-flop. Class example (JK, 0,1,2,4,5,6): 7 → 0 and 3 → 4, so the counter recovers.'], trap: 'Use the equations you actually built, not the X in the table. If an unused state goes to another unused state that loops back on itself, the counter can lock up.' },
    gen(d) {
      const D = pickDesign(d, true, (X) => X.unused.some((u) => X.next(u) != null)), us = D.unused.filter((u) => D.next(u) != null), u = pick(us), a = D.next(u);
      const wrong = shuffle([...Array(1 << D.n).keys()].filter((m) => m !== a)).map((m) => `${m} (${bin(m, D.n)})`);
      const steps = []; for (let b = D.n - 1; b >= 0; b--) steps.push(INPUTS[D.type].map((nm) => `${nm}${sub(b)} = ${+evalE(D.eq[nm + b], u)}`).join(', ') + ` → Q${sub(b)} = ${(a >> b) & 1}`);
      return { q: `A ${D.type} synchronous counter for ${seqText(D.seq)} was built with these equations: ${eqList(D).join('; ')}. The counter powers up in unused state ${u} (${bin(u, D.n)}). What is the next state?`, a: `${a} (${bin(a, D.n)})`, w: fill(`${a} (${bin(a, D.n)})`, wrong, () => null), pad: qpad(D.n), why: `Put Q = ${bin(u, D.n)} into the equations: ${steps.join('; ')}. Next state ${bin(a, D.n)} = ${a}.${D.unused.includes(a) ? ' That is another unused state; keep following it to see whether the counter gets back into its sequence.' : ' That is in the sequence, so the counter recovers.'}` };
    }
  });

  /* ═════════════ ASYNC ═════════════ */
  const TOG = { JK: 'J = K = 1', T: 'T = 1', D: 'D = Q′', SR: 'S = Q′, R = Q' };
  T({
    id: 'dldripple', unit: 'g3', name: 'Ripple counter wiring',
    lesson: { idea: 'In an asynchronous (ripple) counter only the first flip-flop gets the clock; each later one is clocked by the previous flip-flop\'s output. Every flip-flop is wired to toggle.', how: ['Toggle wiring: JK with J = K = 1, T = 1, D = Q′, SR with S = Q′, R = Q.', 'Positive-edge flip-flops: up counter clocks the next stage from Q′, down counter from Q.', 'Negative-edge flip-flops: up counter from Q, down counter from Q′.'], trap: 'A bit must change when the previous bit goes 1 → 0 (counting up). A positive edge on Q′ is exactly that moment, which is why positive-edge up counters use Q′.' },
    gen(d) {
      if (chance(0.45)) {
        const t = pick(FFS), a = TOG[t];
        return { q: `In an asynchronous counter built from ${t} flip-flops, how is each flip-flop wired so that it toggles on every clock edge?`, a, w: fill(a, shuffle(Object.values(TOG).filter((x) => x !== a)).concat(['D = Q', 'J = K = 0', 'S = Q, R = Q′']), () => null), why: `${t}: ${a} makes Q(t+1) = Q′(t) at every edge.` };
      }
      const pos = chance(0.5), up = chance(0.5), useQbar = pos === up, a = useQbar ? 'Q′ of the previous flip-flop' : 'Q of the previous flip-flop';
      return { q: `An asynchronous ${up ? 'up' : 'down'} counter uses ${pos ? 'positive' : 'negative'}-edge-triggered flip-flops. What drives the clock input of each flip-flop after the first?`, a, w: [useQbar ? 'Q of the previous flip-flop' : 'Q′ of the previous flip-flop', 'The common clock, like a synchronous counter', 'The output of the last flip-flop'], why: `Counting ${up ? 'up, a bit toggles when the previous bit falls 1 → 0' : 'down, a bit toggles when the previous bit rises 0 → 1'}. A ${pos ? 'positive' : 'negative'} edge trigger sees that on ${a.split(' of')[0]}.` };
    }
  });

  const qList = (bits) => bits.map((b) => 'Q' + sub(b)).join(', ');
  const setBits = (x) => { const out = []; for (let b = 0; 1 << b <= x; b++) if ((x >> b) & 1) out.push(b); return out.reverse(); };
  const WEIGHT_A = ['QA', 'QB', 'QC', 'QD'];
  T({
    id: 'dldmodn', unit: 'g3', name: 'Mod-N ripple counters and the 7493',
    lesson: { idea: 'A ripple counter that should count 0 to N − 1 is cleared the moment it reaches N: feed the outputs that are 1 in N into a NAND that drives the (active-LOW) clear of every flip-flop. The state N lasts only a few nanoseconds.', how: ['Flip-flops needed: the smallest k with 2ᵏ ≥ N. Mod-14 (0 to 13): 4 flip-flops, 14 = 1110 → NAND(Q₃, Q₂, Q₁).', '7493: a ÷2 stage (CLK A → QA) plus a ÷8 stage (CLK B → QB QC QD). For mod-16 connect QA to CLK B and clock CLK A.', 'Its reset R0(1)·R0(2) is active-HIGH AND: wire the two outputs that are 1 in N. Counting 0~5 from CLK A: R0 = QB, QC (6 = 0110). From CLK B only, QB QC QD weigh 1, 2, 4: 0~5 uses QC, QD.'], trap: 'Decode N, not N − 1: the counter must SHOW N − 1 for a full clock period and reset when it reaches N.' },
    gen(d) {
      const v = pick(d < 40 ? [0, 1] : [0, 1, 2, 3]);
      if (v === 0) {
        const N = int(5, lerp(d, 10, 31)), k = Math.ceil(Math.log2(N)), a = `${k} flip-flops; NAND(${qList(setBits(N))})`;
        if ((N & (N - 1)) === 0) return this.gen(d);
        return { q: `Design an asynchronous mod-${N} up counter (0 to ${N - 1}) with a NAND gate on the clear inputs. How many flip-flops, and which outputs go into the NAND?`, a, w: fill(a, [`${k} flip-flops; NAND(${qList(setBits(N - 1))})`, `${k} flip-flops; NAND(${qList(setBits(N + 1))})`, `${k + 1} flip-flops; NAND(${qList(setBits(N))})`, `${k - 1} flip-flops; NAND(${qList(setBits(N))})`], () => null), why: `${1 << (k - 1)} < ${N} ≤ ${1 << k} = 2^${k}, so ${k} flip-flops. Reset when the count reaches ${N} = ${bin(N, k)}: the 1 bits are ${qList(setBits(N))}.` };
      }
      if (v === 1) {
        const k = int(3, lerp(d, 4, 5)), N = int(1 << (k - 1), (1 << k) - 1) + 1, bits = setBits(N);
        if (N >= 1 << k || bits.length < 2) return this.gen(d);
        return { q: `An asynchronous counter has ${k} flip-flops (Q₀ is the LSB). NAND(${qList(bits)}) drives every active-LOW CLR. What is its modulus?`, a: String(N), w: fill(String(N), [String(N - 1), String(N + 1), String(1 << k)], near(N, 2)), why: `The NAND fires when ${qList(bits)} are all 1: that is ${bin(N, k)} = ${N}. It shows 0 to ${N - 1}, so mod-${N}.` };
      }
      const fromA = v === 2 || chance(0.5);
      const opts = fromA ? [3, 5, 6, 9, 10, 12] : [3, 5, 6];
      const N = pick(opts), bits = setBits(N), names = bits.map((b) => (fromA ? WEIGHT_A[b] : ['QB', 'QC', 'QD'][b]));
      if (v === 3) {
        return { q: `A 7493 is clocked on ${fromA ? 'CLK A with QA connected to CLK B' : 'CLK B only (QB, QC, QD used)'}. R0(1) = ${names[0]}, R0(2) = ${names[1]}. What is the modulus?`, a: String(N), w: fill(String(N), [String(N - 1), String(N + 1), String(fromA ? N * 2 : N * 2)], near(N, 2)), why: `${fromA ? 'QA QB QC QD weigh 1, 2, 4, 8' : 'With CLK B, QB QC QD weigh 1, 2, 4'}. Reset when ${names.join(' and ')} are 1: ${N}. So it counts 0 to ${N - 1}, mod-${N}.` };
      }
      const a = `R0(1) = ${names[0]}, R0(2) = ${names[1]}`, pool = fromA ? WEIGHT_A : ['QB', 'QC', 'QD'], w = [];
      setBits(N - 1).length === 2 && w.push(`R0(1) = ${setBits(N - 1).map((b) => pool[b]).join(', R0(2) = ')}`);
      for (let x = 3; x < (fromA ? 13 : 7); x++) if (x !== N && setBits(x).length === 2) w.push(`R0(1) = ${setBits(x).map((b) => pool[b]).join(', R0(2) = ')}`);
      return { q: `A 7493 must count 0 to ${N - 1}, with the clock on ${fromA ? 'CLK A and QA connected to CLK B' : 'CLK B (QB, QC, QD used)'}. How are the reset inputs wired?`, a, w: fill(a, shuffle(w), () => null), why: `Reset at ${N}. ${fromA ? 'QA QB QC QD' : 'QB QC QD'} weigh ${fromA ? '1, 2, 4, 8' : '1, 2, 4'}; ${N} = ${names.join(' + ')}, so R0(1) = ${names[0]} and R0(2) = ${names[1]} (R0 is active-HIGH AND).` };
    }
  });

  /* ═════════════ IC ═════════════ */
  const chips = (N) => Math.max(1, Math.ceil(Math.log(N) / Math.log(16) - 1e-9));
  const nib = (x, k) => bin(x, 4 * k).match(/.{4}/g).join(' ');
  const bcd = (x) => String(x).padStart(2, '0').split('').map((c) => bin(+c, 4)).join(' ');
  const bcdNand = (x) => { const [t, u] = String(x).padStart(2, '0').split('').map(Number), f = (v) => setBits(v).map((b) => WEIGHT_A[b]).reverse().join(', '); return [t ? `tens ${f(t)}` : '', u ? `units ${f(u)}` : ''].filter(Boolean).join(' · '); };
  T({
    id: 'dld161', unit: 'g4', name: '74HC161 cascades (CLR and LOAD)',
    lesson: { idea: 'The 74HC161 is a 4-bit (÷16) synchronous counter. Cascade k chips (RCO → ENT/ENP of the next) for up to 16ᵏ states. Two ways to cut it to mod-N:', how: ['CLR̄ (asynchronous): NAND the Q outputs that are 1 in N and drive CLR̄. Mod-300 needs 3 chips; 300 = 1 0010 1100 → NAND(Q₈, Q₅, Q₃, Q₂).', 'LOAD̄ (synchronous): load 16ᵏ − N and reload when the last RCO fires (RCO → inverter → LOAD̄). Mod-300: 4096 − 300 = 3796 = 1110 1101 0100.', 'To count a to b with LOAD̄: detect b and load a (the load happens on the next clock). Final exam, 1 to 17: NAND(Q₄, Q₀) → LOAD̄, data = 1.'], trap: 'CLR̄ acts at once (so decode N), LOAD̄ waits for the clock (so decode the last state you want to see).' },
    gen(d) {
      const v = int(0, 5);
      if (v === 0) {
        const N = pick([int(17, 255), int(257, 4095), int(5, 15), int(300, 3000)]), k = chips(N);
        return { q: `How many 74HC161 (mod-16) ICs are needed for a mod-${N} counter?`, a: String(k), w: fill(String(k), [String(k + 1), String(Math.ceil(Math.log2(N))), String(Math.max(1, k - 1))], near(k, 1)), why: `k chips reach 16ᵏ states: ${k === 1 ? '16' : k === 2 ? '256' : '4096'} ≥ ${N}${k > 1 ? ` > ${16 ** (k - 1)}` : ''}. So ${k}.` };
      }
      if (v === 1) {
        const N = int(20, lerp(d, 255, 4095)), k = chips(N), a = `NAND(${qList(setBits(N))}) → CLR̄`;
        return { q: `A mod-${N} counter is made of ${k} cascaded 74HC161 (Q₀ is the LSB of the first chip, Q₄ the LSB of the second…). Using CLR̄, which outputs go into the NAND?`, a, w: fill(a, [`NAND(${qList(setBits(N - 1))}) → CLR̄`, `NAND(${qList(setBits(N + 1))}) → CLR̄`, `NAND(${qList(setBits(16 ** k - N))}) → CLR̄`], (i) => `NAND(${qList(setBits(N + 2 + i))}) → CLR̄`), why: `${N} = ${nib(N, k)}. The 1 bits are ${qList(setBits(N))}: when they are all 1 the counter clears at once, so it shows 0 to ${N - 1}.` };
      }
      if (v === 2) {
        const N = int(20, lerp(d, 255, 4095)), k = chips(N), P = 16 ** k - N, a = `${P} = ${nib(P, k)}`;
        return { q: `A mod-${N} counter uses ${k} cascaded 74HC161 and LOAD̄ (the last RCO, inverted, drives every LOAD̄). Which number is loaded on the data inputs (D₃…D₀ of each chip, last chip first)?`, a, w: fill(a, [`${N} = ${nib(N, k)}`, `${P - 1} = ${nib(P - 1, k)}`, `${P + 1} = ${nib(P + 1, k)}`, `${N - 1} = ${nib(N - 1, k)}`], (i) => { const x = P + STEP[i % 12] * (2 + Math.floor(i / 12)); return x > 0 && x < 16 ** k ? `${x} = ${nib(x, k)}` : null; }), why: `RCO fires at the top count ${16 ** k - 1}. Loading ${16 ** k} − ${N} = ${P} gives ${P}, ${P + 1}, …, ${16 ** k - 1}: exactly ${N} states.` };
      }
      if (v === 3) {
        const k = pick([1, 2, 2]), N = int(5, 16 ** k - 1), bits = setBits(N);
        if (bits.length < 2) return this.gen(d);
        return { q: `${k} cascaded 74HC161 have NAND(${qList(bits)}) driving CLR̄. What is the modulus N?`, a: String(N), w: fill(String(N), [String(N + 1), String(N - 1), String(16 ** k - N)], near(N, 2)), why: `CLR̄ is asynchronous: the count is cleared as soon as it reaches ${qList(bits)} all 1 = ${N}. It shows 0 to ${N - 1}: mod-${N}. (Slide example: NAND(Q₅, Q₂, Q₀) → 37.)` };
      }
      if (v === 4) {
        const k = pick([1, 2, 2]), P = int(1, 16 ** k - 3), N = 16 ** k - P;
        return { q: `${k} cascaded 74HC161 count up; the last RCO goes through an inverter to LOAD̄, and the data inputs hold ${P} (${nib(P, k)}). What is the modulus N?`, a: String(N), w: fill(String(N), [String(P), String(N - 1), String(N + 1)], near(N, 2)), why: `It counts ${P}, ${P + 1}, …, ${16 ** k - 1} then loads ${P} again: ${16 ** k} − ${P} = ${N} states. (Slide example: 2 chips loading 93 → 163.)` };
      }
      const a0 = int(1, 6), b = int(a0 + 6, lerp(d, 20, 120)), k = chips(b + 1), A = `NAND(${qList(setBits(b))}) → LOAD̄, data = ${a0}`;
      return { q: `Using ${k} 74HC161 and LOAD̄ (synchronous), make a counter that counts ${a0}, ${a0 + 1}, …, ${b}, ${a0}, … Which design works?`, a: A, w: fill(A, [`NAND(${qList(setBits(b + 1))}) → LOAD̄, data = ${a0}`, `NAND(${qList(setBits(b))}) → LOAD̄, data = ${a0 - 1}`, `NAND(${qList(setBits(b))}) → CLR̄, data = ${a0}`, `NAND(${qList(setBits(b - 1))}) → LOAD̄, data = ${a0}`], () => null), why: `LOAD̄ is synchronous: while the counter shows ${b} the NAND pulls LOAD̄ low, and at the NEXT clock it loads ${a0}. So decode ${b} (${qList(setBits(b))}) and put ${a0} on the data inputs.` };
    }
  });

  T({
    id: 'dld190', unit: 'g4', name: '74HC190 decade counters',
    lesson: { idea: 'The 74HC190 is a BCD (0 to 9) up/down counter: D/Ū = 0 counts up, 1 counts down. Its LOAD̄ is ASYNCHRONOUS: the data appear at once, so you decode the state one step PAST the last one you want.', how: ['Two chips (units, tens) count 00 to 99. Mod-60 for a clock: count up, NAND(tens QB, QC) detects 60 → LOAD̄ with data 00.', 'Down from S to E: detect E − 1 (99 if E = 0) and load S. Online test, 92 to 80: detect 79, load 1001 0010.', 'Reverse: detect 99 and load 26 while counting down → 26 ~ 0, mod-27.'], trap: 'Unlike LOAD̄ on the 74HC161, nothing waits for the clock here: decoding the last wanted state would cut it to a glitch.' },
    gen(d) {
      const v = int(0, 3);
      if (v === 0) {
        const N = int(12, 99), a = `detect ${N} (${bcdNand(N)}), load 00`;
        return { q: `Two 74HC190 count up from 00 as a mod-${N} counter (0 to ${N - 1}). The 74HC190 LOAD̄ is asynchronous. Which state is decoded by the NAND, and what is loaded?`, a, w: fill(a, [`detect ${N - 1} (${bcdNand(N - 1)}), load 00`, `detect ${N} (${bcdNand(N)}), load 01`, `detect ${N + 1} (${bcdNand(N + 1)}), load 00`], () => null), why: `LOAD̄ acts at once, so the counter must load as soon as it reaches ${N} = ${bcd(N)}: NAND of ${bcdNand(N)}. It shows 00 to ${N - 1}.` };
      }
      const S = int(15, 99), E = int(0, S - 10), det = E === 0 ? 99 : E - 1, N = S - E + 1;
      if (v === 1) {
        const a = `detect ${String(det).padStart(2, '0')}, load ${S} (${bcd(S)})`;
        return { q: `Two 74HC190 must count DOWN from ${S} to ${E} and repeat. Which state does the NAND decode, and what is loaded (LOAD̄ is asynchronous)?`, a, w: fill(a, [`detect ${String(E).padStart(2, '0')}, load ${S} (${bcd(S)})`, `detect ${String(det).padStart(2, '0')}, load ${S - 1} (${bcd(S - 1)})`, `detect ${String(E).padStart(2, '0')}, load ${S + 1 > 99 ? S - 2 : S + 1} (${bcd(S + 1 > 99 ? S - 2 : S + 1)})`], () => null), why: `After ${E} the next count is ${String(det).padStart(2, '0')}; loading ${S} immediately skips it. ${S} in BCD on the data inputs: ${bcd(S)}.` };
      }
      if (v === 2) {
        return { q: `Two 74HC190 count down. A NAND detects ${String(det).padStart(2, '0')} (${bcdNand(det)}) and drives LOAD̄; the data inputs hold ${S} (${bcd(S)}). What is the modulus?`, a: String(N), w: fill(String(N), [String(N - 1), String(N + 1), String(S)], near(N, 2)), why: `It shows ${S}, ${S - 1}, …, ${E}; the next state ${String(det).padStart(2, '0')} loads ${S} at once. ${S} − ${E} + 1 = ${N} states. (Class example: detect 99, load 26 → 26 ~ 0, mod-27.)` };
      }
      const x = int(10, 99), a = bcdNand(x), w = [bcdNand(x - 1), bcdNand(x + 1 > 99 ? x - 2 : x + 1), setBits(x).map((b) => 'Q' + sub(b)).join(', ') + ' (binary)'];
      return { q: `Which 74HC190 outputs must feed the NAND to detect ${x} on a two-digit BCD counter (QA is the LSB of each digit)?`, a, w: fill(a, w, (i) => bcdNand(((x + 3 + i * 7) % 89) + 10)), why: `${x} in BCD is ${bcd(x)}: tens ${Math.floor(x / 10)}, units ${x % 10}. The 1 bits: ${a}.` };
    }
  });

  const MODES = ['S₁S₀ = 00: hold', 'S₁S₀ = 01: shift right', 'S₁S₀ = 10: shift left', 'S₁S₀ = 11: parallel load'];
  const jnext = (s, left) => (left ? s.slice(1) + (s[0] === '1' ? '0' : '1') : (s[s.length - 1] === '1' ? '0' : '1') + s.slice(0, -1));
  T({
    id: 'dldsrg', unit: 'g4', name: '74HC194 shift register and Johnson counters',
    lesson: { idea: 'A Johnson (twisted-ring) counter is a shift register whose LAST bit, inverted, is fed back as the new bit. n stages give 2n states: 0000 → 0001 → 0011 → 0111 → 1111 → 1110 → 1100 → 1000 → 0000.', how: ['74HC194 modes: S₁S₀ = 00 hold, 01 shift right (new bit from SR SER), 10 shift left (new bit from SL SER), 11 parallel load.', 'Mod-M Johnson needs M/2 stages: mod-12 needs 6 stages, so two 74HC194 (8 stages available).', 'Left shift: the bit leaving on the left, inverted, enters on the right.'], trap: 'A Johnson counter feeds back the INVERTED output; feeding it back straight makes a ring counter, which just rotates the same pattern.' },
    gen(d) {
      const v = int(0, 2);
      if (v === 0) {
        const M = 2 * int(2, 12), st = M / 2, ics = Math.ceil(st / 4);
        if (chance(0.5)) return { q: `How many 74HC194 (4-bit) shift registers does a mod-${M} Johnson counter need?`, a: String(ics), w: fill(String(ics), [String(Math.ceil(M / 4)), String(Math.ceil(Math.log2(M) / 4) || 1), String(ics + 1)], near(ics, 1)), why: `Mod-${M} needs ${M}/2 = ${st} stages; each 74HC194 has 4, so ${ics}.` };
        return { q: `A Johnson counter uses ${st} flip-flop stages. What is its modulus?`, a: String(M), w: fill(String(M), [String(st), String(2 ** st), String(M - 1)], near(M, 2)), why: `n stages give 2n states: all zeros, filling with 1s (n steps), then emptying (n steps). 2 × ${st} = ${M}.` };
      }
      if (v === 1) { const k = int(0, 3); return { q: `On a 74HC194, which mode select gives "${MODES[k].split(': ')[1]}"?`, a: MODES[k].split(':')[0], w: MODES.filter((_, i) => i !== k).map((m) => m.split(':')[0]), why: MODES.join(' · ') + '.' }; }
      const n = int(3, lerp(d, 4, 8)), left = chance(0.6), j = int(0, 2 * n - 1);
      let s = '0'.repeat(n); for (let i = 0; i < j; i++) s = jnext(s, left);
      const a = jnext(s, left), ring = left ? s.slice(1) + s[0] : s[s.length - 1] + s.slice(0, -1);
      return { q: `A ${n}-bit ${left ? 'left' : 'right'}-shift Johnson counter (starting from ${'0'.repeat(n)}, ${left ? 'new bit enters on the right' : 'new bit enters on the left'}) is at ${s}. What is the next state?`, a, w: fill(a, [jnext(s, !left), ring, s, jnext(a, left)], () => null), why: `${left ? `Shift left; the bit that leaves (${s[0]}) is inverted and enters on the right` : `Shift right; the bit that leaves (${s[n - 1]}) is inverted and enters on the left`}: ${s} → ${a}.` };
    }
  });

  /* ═════════════ MEM ═════════════ */
  const PFX = [['', 0], ['K', 10], ['M', 20], ['G', 30], ['T', 40]];
  const sizeStr = (words) => { let k = 0; while (k < 4 && words >= 2 ** (PFX[k + 1][1]) && words % 2 ** PFX[k + 1][1] === 0) k++; return `${words / 2 ** PFX[k][1]}${PFX[k][0]}`; };
  T({
    id: 'dldlines', unit: 'g5', name: 'Address and data lines',
    lesson: { idea: 'A memory of W words × B bits has log₂W address lines and B data lines. K = 2¹⁰, M = 2²⁰, G = 2³⁰, T = 2⁴⁰.', how: ['64K × 8: 64K = 2⁶ × 2¹⁰ = 2¹⁶ → 16 address lines, 8 data lines.', 'Class practice: 32K × 32 → 15/32, 256K × 64 → 18/64, 32M × 16 → 25/16, 4G × 8 → 32/8, 2T × 32 → 41/32.'], trap: 'The number after × is the word width (data lines); it never changes the address count.' },
    gen(d) {
      const p = pick(d < 30 ? [1, 2] : [1, 2, 3, 4]), m = pick([1, 2, 4, 8, 16, 32, 64, 128, 256, 512]), w = pick([1, 4, 8, 16, 32, 64]), A = Math.log2(m) + PFX[p][1];
      const a = `${A} address / ${w} data`;
      return { q: `How many address lines and data lines does a ${m}${PFX[p][0]} × ${w} memory have?`, a, w: fill(a, [`${w} address / ${A} data`, `${A + 1} address / ${w} data`, `${Math.log2(m) + 3 * p} address / ${w} data`, `${A} address / ${Math.log2(w)} data`], (i) => `${A + STEP[i % 12]} address / ${w} data`), why: `${m}${PFX[p][0]} = 2${'⁰¹²³⁴⁵⁶⁷⁸⁹'[Math.log2(m)]} × 2^${PFX[p][1]} = 2^${A} words → ${A} address lines. Each word is ${w} bits → ${w} data lines.` };
    }
  });

  const DEC = { 2: 'an inverter (1-to-2)', 4: 'a 2-to-4 decoder', 8: 'a 3-to-8 decoder', 16: 'a 4-to-16 decoder' };
  T({
    id: 'dldexpand', unit: 'g5', name: 'Word-length and capacity expansion',
    lesson: { idea: 'Word-length expansion: chips side by side share the address, CS and R/W̄, and their data lines are placed next to each other (two 64K×8 → 64K×16). Capacity expansion: chips share the data bus, and a decoder on the extra (top) address lines picks one chip with CS (four 64K×8 + a 2-to-4 decoder → 256K×8).', how: ['Chips needed = (target words ÷ chip words) × (target width ÷ chip width).', 'Banks = target words ÷ chip words; banks = 2 needs only an inverter, 4 a 2-to-4 decoder, 8 a 3-to-8 decoder.', 'Practice: 128K×8 from 64K×4 → 2 banks × 2 chips = 4 chips + an inverter on A₁₆. A₁₆ goes straight to the CS̄ of one bank and through the inverter to the other, so A₁₆ = 1 selects the bank behind the inverter (#1 and #2 in the solution).'], trap: 'Width expansion never needs a decoder: all those chips are selected together.' },
    gen(d) {
      const cw = pick([1, 2, 4, 8, 16, 32, 64]) * 1024, cb = pick([1, 4, 8]), banks = pick(d < 30 ? [1, 2, 4] : [1, 2, 4, 8, 16]), side = pick(banks === 1 ? [2, 4] : [1, 2]);
      const tw = cw * banks, tb = cb * side, n = banks * side;
      if (banks > 1 && chance(0.45)) {
        const a = DEC[banks];
        return { q: `A ${sizeStr(tw)} × ${tb} memory is built from ${sizeStr(cw)} × ${cb} chips. What is needed to drive the chip-select lines?`, a, w: fill(a, Object.values(DEC).filter((x) => x !== a).concat(['nothing: all chips are selected together']), () => null), why: `${sizeStr(tw)} ÷ ${sizeStr(cw)} = ${banks} banks, chosen by ${Math.log2(banks)} extra address line${banks > 2 ? 's' : ''}: ${a}.${side > 1 ? ` Inside a bank the ${side} chips side by side share one CS.` : ''}` };
      }
      return { q: `How many ${sizeStr(cw)} × ${cb} chips make a ${sizeStr(tw)} × ${tb} memory?`, a: String(n), w: fill(String(n), [String(banks), String(side), String(n * 2), String(banks + side)], near(n, 1)), why: `Words: ${sizeStr(tw)} ÷ ${sizeStr(cw)} = ${banks}. Width: ${tb} ÷ ${cb} = ${side}. ${banks} × ${side} = ${n} chips.` };
    }
  });

  T({
    id: 'dlddecode', unit: 'g5', name: 'Which chip answers an address?',
    lesson: { idea: 'In capacity expansion the low address lines go to every chip, and the high lines go to the decoder. The decoder output number is the value of the high lines read with the decoder\'s own weights (2⁰, 2¹, …).', how: ['16K × 8 from 1K × 8 chips: A₉–A₀ to every chip, A₁₃–A₁₀ to a 4-to-16 decoder. Address 5120 = 2¹² + 2¹⁰ → A₁₃A₁₂A₁₁A₁₀ = 0101 → output 5.', 'Check which address line goes to which decoder weight: the final exam swapped them (A₁₁ on 2⁰, A₁₀ on 2¹).', 'An input tied to Vcc or ground fixes that bit: only half the outputs can ever be active.'], trap: 'Do not read the decoder input in the order the lines are drawn; use the weights printed on the decoder.' },
    gen(d) {
      const v = d < 30 ? 0 : int(0, 2);
      const lo = pick([10, 10, 16, 3]), k = pick([2, 3, 4]), W = 1 << (lo + k);
      if (v === 0) {
        const out = int(0, (1 << k) - 1), off = chance(0.4) ? 0 : int(0, (1 << lo) - 1), addr = out * (1 << lo) + off;
        const a = `output ${out}, word ${off} of that chip`;
        return { q: `A ${sizeStr(W)} × 8 memory uses ${sizeStr(1 << lo)} × 8 chips: A${sub(lo - 1)}–A₀ go to every chip and A${sub(lo + k - 1)}–A${sub(lo)} to a ${k}-to-${1 << k} decoder (A${sub(lo)} on weight 2⁰). Which decoder output is active for address ${addr}, and which word inside that chip?`, a, w: fill(a, [`output ${out + 1}, word ${off} of that chip`, `output ${out}, word ${addr} of that chip`, `output ${out === 0 ? 1 : out - 1}, word ${off} of that chip`, `output ${Math.min((1 << k) - 1, Math.floor(addr / 1000))}, word ${addr % 1000} of that chip`], (i) => `output ${(out + 2 + i) % (1 << k)}, word ${off} of that chip`), why: `${addr} ÷ ${1 << lo} = ${out} remainder ${off}. The top lines A${sub(lo + k - 1)}…A${sub(lo)} = ${bin(out, k)} → output ${out}; the low ${lo} lines give word ${off}.` };
      }
      if (v === 1) {
        const order = shuffle([...Array(k).keys()]), addrBits = int(0, (1 << k) - 1);
        const outIdx = order.reduce((s, line, w) => s + (((addrBits >> line) & 1) << w), 0), naive = addrBits;
        if (outIdx === naive) return this.gen(d);
        const wiring = order.map((line, w) => `A${sub(lo + line)} → 2${'⁰¹²³'[w]}`).join(', ');
        return { q: `A memory's decoder is wired ${wiring}. The high address lines are A${sub(lo + k - 1)}…A${sub(lo)} = ${bin(addrBits, k)}. Which decoder output is active?`, a: `output ${outIdx}`, w: fill(`output ${outIdx}`, [`output ${naive}`, `output ${(1 << k) - 1 - outIdx}`, `output ${(1 << k) - 1 - naive}`], (i) => `output ${(outIdx + 1 + i) % (1 << k)}`), why: `Read each line with its own weight: ${order.map((line, w) => `A${sub(lo + line)} = ${(addrBits >> line) & 1} × 2${'⁰¹²³'[w]}`).join(' + ')} = ${outIdx}.` };
      }
      const fixedW = int(0, k - 1), val = int(0, 1), outs = [...Array(1 << k).keys()].filter((o) => ((o >> fixedW) & 1) === val), a = outs.map((o) => 'Y' + sub(o)).join(', ');
      const set = (w, v) => [...Array(1 << k).keys()].filter((o) => ((o >> w) & 1) === v).map((o) => 'Y' + sub(o)).join(', ');
      const pool = []; for (let w = 0; w < k; w++) for (const v of [0, 1]) pool.push(set(w, v));
      pool.push([...Array(1 << k).keys()].map((o) => 'Y' + sub(o)).join(', '), val ? 'Y' + sub((1 << k) - 1) : 'Y₀');
      return { q: `A ${k}-to-${1 << k} decoder selects the memory chips. Its 2${'⁰¹²³'[fixedW]} input is tied to ${val ? 'Vcc (1)' : 'ground (0)'}; the other inputs are address lines. Which outputs can ever be active?`, a, w: fill(a, [set(fixedW, 1 - val)].concat(shuffle(pool)), () => null), why: `Weight 2${'⁰¹²³'[fixedW]} is always ${val}, so only outputs whose number has that bit = ${val}: ${a}. The chips on the other outputs are never used.` };
    }
  });

  /* ═════════════ SOLVE IT YOURSELF: workspaces (js/work.js) ═════════════
     These questions have no options: you fill the table, group the K-map or wire the gates, and CHECK marks it. */
  const LET = ['A', 'B', 'C', 'D'];
  /* scratch-pad preset for counter questions: the variables are the state bits, MSB first */
  function qpad(n) { return { vars: [...Array(n).keys()].reverse().map((b) => 'Q' + sub(b)) }; }
  const letters = (n) => [...Array(n).keys()].map((i) => LET[n - 1 - i]); // names[i] = variable of bit i (A is the MSB)
  const qnames = (n) => [...Array(n).keys()].map((i) => 'Q' + sub(i));
  const sopStr = (cs, names) => (!cs.length ? '0' : cs.some((c) => c.every((v) => v === 2)) ? '1' : cs.map((c) => { let t = ''; for (let i = c.length - 1; i >= 0; i--) if (c[i] !== 2) t += names[i] + (c[i] ? '' : '′'); return t; }).join(' + '));
  const posStr = (zeroCs, names) => zeroCs.map((c) => { const l = []; for (let i = c.length - 1; i >= 0; i--) if (c[i] !== 2) l.push(names[i] + (c[i] ? '′' : '')); return l.length > 1 ? `(${l.join(' + ')})` : l[0]; }).join('');
  const randSpec = (n, xs) => {
    const M = 1 << n;
    for (let k = 0; k < 60; k++) {
      const sp = [...Array(M).keys()].map(() => (chance(0.45) ? 1 : 0));
      shuffle([...Array(M).keys()]).slice(0, xs).forEach((m) => { sp[m] = 'x'; });
      const ones = sp.filter((v) => v === 1).length, zeros = sp.filter((v) => v === 0).length;
      if (ones >= 2 && zeros >= 2) return sp;
    }
    return [...Array(M).keys()].map((m) => +(m % 3 === 0));
  };
  const gateCount = (cs) => {
    const inv = new Set(); cs.forEach((c) => c.forEach((v, i) => { if (v === 0) inv.add(i); }));
    return inv.size + cs.filter((c) => c.filter((v) => v !== 2).length > 1).length + (cs.length > 1 ? 1 : 0);
  };
  const rowsOf = (n) => [...Array(1 << n).keys()].map((m) => [...Array(n).keys()].map((k) => (m >> (n - 1 - k)) & 1));
  const listM = (sp, v) => [...sp.keys()].filter((m) => sp[m] === v);

  T({
    id: 'dldtt', unit: 'g0', name: 'Fill in a truth table',
    lesson: { idea: 'A truth table lists every input combination once, in binary counting order (000, 001, … 111 for A B C), and the output for each. n inputs give 2ⁿ rows.', how: ['Write the inputs in counting order: A is the most significant bit.', 'For a sum of products, F = 1 on a row as soon as ONE product term is 1; a term is 1 only when every literal in it is 1 (A′ is 1 when A = 0).', 'For a product of sums, F = 0 on a row as soon as ONE bracket is 0; a bracket is 0 only when every literal in it is 0.'], trap: 'A′B is 1 only when A = 0 AND B = 1. Do not read A′ as "A = 1".' },
    gen(d) {
      const n = d < 25 ? 2 : d < 70 ? 3 : pick([3, 4]), names = letters(n);
      let sp = randSpec(n, 0);
      for (let k = 0; k < 30 && litCount(minimize(sp, n)) < n; k++) sp = randSpec(n, 0); // never a one-letter answer like F = B
      const pos = d >= 40 && chance(0.35), e = pos ? posStr(minimize(sp.map((v) => 1 - v), n), names) : sopStr(minimize(sp, n), names);
      const rows = rowsOf(n);
      return {
        q: `Fill in the truth table of <b>F = ${e}</b>.`,
        work: { type: 'tt', cols: LET.slice(0, n), outs: ['F'], rows, want: sp.map((v) => [v]), allowX: false },
        why: `${pos ? `F is a product of sums: it is 0 exactly where one bracket is 0, so F = 0 on rows ${listM(sp, 0).join(', ')} and 1 elsewhere.` : `F is a sum of products: it is 1 exactly where one term is 1, so F = 1 on rows ${listM(sp, 1).join(', ')} and 0 elsewhere.`} (Row number = the inputs read as a binary number.)`
      };
    }
  });

  T({
    id: 'dldkm', unit: 'g0', name: 'Reduce a function with a K-map',
    lesson: { idea: 'A K-map places the rows of a truth table so that neighbouring cells differ in one variable (Gray order 00, 01, 11, 10). A group of 2ᵏ neighbouring 1s drops k variables, so bigger groups give shorter terms.', how: ['Fill the map: cell number = minterm number. Put 1 at each minterm, X at each don\'t-care, 0 elsewhere.', 'Circle groups of 1, 2, 4, 8 or 16 cells that form rectangles; they may wrap round the left/right and top/bottom edges (the four corners of a 4-variable map are one group).', 'Use as few groups as possible, each as large as possible. Xs may join a group if that makes it bigger; they never need covering.', 'Each group gives one product: keep only the variables that stay the same across the group.'], trap: 'Do not stop at pairs: if a pair sits next to another pair, the four together make a shorter term.' },
    gen(d) {
      const n = d < 40 ? 3 : pick([3, 4, 4]), names = letters(n), xs = d < 35 ? 0 : int(1, n === 4 ? 3 : 2);
      let sp, cs;
      for (let k = 0; k < 20; k++) { sp = randSpec(n, xs); cs = minimize(sp, n); if (!cs.some((c) => c.every((v) => v === 2)) && litCount(cs) >= 3) break; }
      const ones = listM(sp, 1), dc = listM(sp, 'x'), ans = sopStr(cs, names);
      return {
        q: `Reduce <b>F(${LET.slice(0, n).join(', ')}) = Σm(${ones.join(', ')})${dc.length ? ` + d(${dc.join(', ')})` : ''}</b> to a minimal sum of products.${d >= 25 ? ' First fill the map from the minterm list, then circle the groups.' : ' The map is filled in for you: circle the groups.'}`,
        work: { type: 'kmap', n, names, spec: sp, fill: d >= 25, out: 'F', min: { groups: cs.length, lits: litCount(cs) }, answer: ans },
        why: `Minimal: F = ${ans} (${cs.length} group${cs.length > 1 ? 's' : ''}, ${litCount(cs)} literals).${dc.length ? ' The don\'t-cares are used only where they make a group bigger.' : ''} Another grouping of the same size is equally right.`
      };
    }
  });

  T({
    id: 'dldgates', unit: 'g0', name: 'Draw the circuit for an expression',
    lesson: { idea: 'A sum of products is built in two levels: an AND gate for each product, one OR gate that adds them. Complemented inputs (A′) come from NOT gates.', how: ['One NOT for each variable that appears complemented; its output can feed every gate that needs A′.', 'One AND per product term with two or more literals (a single literal goes straight to the OR).', 'One OR collects the terms and drives F.', 'NAND only: an AND–OR circuit becomes NAND–NAND with the same wiring, and a NOT is a NAND with both inputs on the same signal.'], trap: 'Every gate input needs its own wire. One output may drive many inputs, but an input with no wire makes the circuit undefined.' },
    gen(d) {
      const n = d < 30 ? 2 : 3, names = letters(n);
      let sp, cs;
      for (let k = 0; k < 20; k++) { sp = randSpec(n, 0); cs = minimize(sp, n); if (litCount(cs) >= 3 && cs.length >= 2) break; }
      const nand = d >= 60 && chance(0.35);
      const gates = nand ? ['NAND', 'NAND3'] : ['NOT', 'AND', 'OR'].concat(n === 3 ? ['AND3', 'OR3'] : []).concat(d >= 50 ? ['XOR'] : []);
      const e = sopStr(cs, names);
      return {
        q: `Build a circuit for <b>F = ${e}</b>${nand ? ' using <b>only NAND gates</b>' : ''}. Any circuit that gives the right F for every input combination is accepted.`,
        work: { type: 'circ', ins: LET.slice(0, n), out: 'F', want: sp, gates, only: nand ? ['NAND'] : null, best: gateCount(cs) },
        why: `${cs.length} product term${cs.length > 1 ? 's' : ''}: ${cs.map((c) => sopStr([c], names)).join(', ')}. ${nand ? 'NAND–NAND: one NAND per term (inputs as in the AND), one NAND to combine them, and a NAND with tied inputs for each complemented variable.' : 'One AND per term with two or more literals, NOT gates for the complemented inputs, one OR to combine.'} F = 1 on rows ${listM(sp, 1).join(', ')}.`
      };
    }
  });

  T({
    id: 'dldchartt', unit: 'g1', name: 'Fill in a characteristic table',
    lesson: { idea: 'The characteristic table gives Q(t+1) for every input combination and present state Q(t).', how: ['SR: 00 keeps Q, 01 gives 0, 10 gives 1, 11 is not allowed (write X).', 'JK: like SR, but 11 toggles: Q(t+1) = Q′(t).', 'D: Q(t+1) = D. T: T = 0 keeps Q, T = 1 toggles.'], trap: 'For "no change" rows the answer is the present Q(t) of that row, so it differs between the Q = 0 and Q = 1 rows.' },
    gen(d) {
      const type = pick(d < 30 ? ['D', 'T', 'JK'] : FFS), ins = INPUTS[type], k = ins.length;
      const rows = rowsOf(k + 1), want = rows.map((r) => { const v = {}; ins.forEach((nm, i) => { v[nm] = r[i]; }); const qn = step1(type, v, r[k]); return [qn == null ? 'x' : qn]; });
      return {
        q: `Fill in the characteristic table of ${type === 'SR' ? 'an' : 'a'} <b>${type} flip-flop</b>${type === 'SR' ? ' (write X where the inputs are not allowed)' : ''}.`,
        work: { type: 'tt', cols: ins.concat(['Q(t)']), outs: ['Q(t+1)'], rows, want, allowX: type === 'SR' },
        why: { JK: 'JK: 00 hold, 01 reset, 10 set, 11 toggle.', SR: 'SR: 00 hold, 01 reset, 10 set, 11 not allowed (X).', D: 'D: Q(t+1) = D, whatever Q(t) is.', T: 'T: 0 holds, 1 toggles (Q(t+1) = T ⊕ Q(t)).' }[type]
      };
    }
  });

  T({
    id: 'dldexctt', unit: 'g1', name: 'Fill in an excitation table',
    lesson: { idea: 'The excitation table goes backwards: for each wanted change Q(t) → Q(t+1), which inputs must you apply? An X means either value works.', how: ['JK: 0→0: 0X · 0→1: 1X · 1→0: X1 · 1→1: X0.', 'SR: 0→0: 0X · 0→1: 10 · 1→0: 01 · 1→1: X0.', 'D = Q(t+1). T = 1 exactly when the bit changes.'], trap: 'JK 0→1 is 1X, not 10: with Q = 0 both "set" (10) and "toggle" (11) give 1, so K does not matter.' },
    gen() {
      const type = pick(FFS), ins = INPUTS[type], rows = [[0, 0], [0, 1], [1, 0], [1, 1]];
      return {
        q: `Fill in the excitation table of ${type === 'SR' ? 'an' : 'a'} <b>${type} flip-flop</b>${ins.length > 1 ? ' (X = don\'t care)' : ''}.`,
        work: { type: 'tt', cols: ['Q(t)', 'Q(t+1)'], outs: ins, rows, want: rows.map(([q, qn]) => ins.map((nm) => exc(type, q, qn)[nm])), allowX: ins.length > 1 },
        why: `${type}: ` + rows.map(([q, qn]) => `${q}→${qn}: ${ins.map((nm) => String(exc(type, q, qn)[nm]).toUpperCase()).join('')}`).join(' · ') + '.'
      };
    }
  });

  const dtabWork = (D) => {
    const order = D.seq.concat(D.unused), outs = [], want = order.map(() => []);
    for (let b = D.n - 1; b >= 0; b--) outs.push(`Q${sub(b)}(t+1)`);
    for (let b = D.n - 1; b >= 0; b--) INPUTS[D.type].forEach((nm) => outs.push(nm + sub(b)));
    order.forEach((s, r) => {
      const used = D.seq.includes(s);
      for (let b = D.n - 1; b >= 0; b--) want[r].push(used ? (D.nxt[s] >> b) & 1 : 'x');
      for (let b = D.n - 1; b >= 0; b--) INPUTS[D.type].forEach((nm) => want[r].push(D.spec[nm + b][s]));
    });
    return { type: 'tt', cols: [...Array(D.n).keys()].reverse().map((b) => 'Q' + sub(b)), outs, rows: order.map((s) => bin(s, D.n).split('').map(Number)), want, allowX: true };
  };
  T({
    id: 'dlddtab', unit: 'g2', name: 'Fill in the counter design table',
    lesson: { idea: 'The design table is the heart of a synchronous counter: for each present state write the next state, then, bit by bit, the flip-flop inputs that make that bit change as wanted (from the excitation table).', how: ['Next state: the state that follows in the count (the last one wraps to the first).', 'For each bit: look at Q(t) → Q(t+1) for that bit and copy the excitation-table entry (JK 0→1 = 1X, and so on).', 'Unused states: everything is X (don\'t care); that is what makes the equations small.'], trap: 'Work bit by bit: J₁K₁ depends only on how Q₁ changes, not on the other bits.' },
    gen(d) {
      const { n, seq } = randSeq(Math.min(d, 40), d >= 45 && chance(0.6)), type = pick(d < 35 ? ['D', 'T'] : FFS), D = design(seq, n, type);
      return {
        q: `A synchronous counter counts <b>${seqText(seq)}</b> using <b>${type} flip-flops</b>${D.unused.length ? ' (unused states are don\'t-cares: write X)' : ''}. Fill in the design table: next state, then every flip-flop input.`,
        work: dtabWork(D),
        why: `Next states follow the count. Inputs from the ${type} excitation table, bit by bit. Resulting equations: ${eqList(D).join(' · ')}.`
      };
    }
  });

  const pickKey = (D, minLits) => {
    const keys = shuffle(Object.keys(D.eq));
    return keys.find((k) => litCount(D.eq[k]) >= minLits && !D.eq[k].some((c) => c.every((v) => v === 2))) || keys[0];
  };
  const keyName = (k) => k.replace(/\d$/, (b) => sub(b));
  T({
    id: 'dldkmeq', unit: 'g2', name: 'K-map an input equation yourself',
    lesson: { idea: 'Each flip-flop input gets its own K-map over the present-state bits. Copy that column of the design table into the map (cell = state number), with X for unused states, then group.', how: ['Cell number = present state (Q₂Q₁Q₀ read as binary).', 'From the excitation table: the value the input needs for that state\'s change of its own bit.', 'Group the 1s with the Xs to get the minimal equation.'], trap: 'The unused states are X in every map. Leaving them as 0 gives a correct but bigger circuit, and loses marks.' },
    gen(d) {
      let D, key;
      for (let k = 0; k < 8; k++) { const r = randSeq(Math.max(d, 40), true); D = design(r.seq, r.n, pick(FFS)); key = pickKey(D, 2); if (litCount(D.eq[key]) >= 2) break; }
      const nm = keyName(key), names = qnames(D.n), sp = D.spec[key], cs = D.eq[key];
      const easy = d < 45, fig = easy ? window.EK.table(['State', `${nm} needed`], D.seq.concat(D.unused).map((s) => [`${s} = ${bin(s, D.n)}`, String(sp[s]).toUpperCase()])) : designTable(D);
      return {
        q: `A synchronous counter counts ${seqText(D.seq)} with <b>${D.type} flip-flops</b>. ${easy ? `The table gives the value ${nm} needs in each state. Fill` : `Work out what ${nm} needs in each state (excitation table), then fill`} the K-map for <b>${nm}</b> and circle the groups to find its minimal equation.`,
        fig,
        work: { type: 'kmap', n: D.n, names, spec: sp, fill: true, out: nm, min: { groups: cs.length, lits: litCount(cs) }, answer: exprStr(cs, D.n) },
        why: `${nm} = 1 at state${listM(sp, 1).length > 1 ? 's' : ''} ${listM(sp, 1).join(', ')}, X at ${listM(sp, 'x').join(', ') || 'none'}. Minimal: ${nm} = ${exprStr(cs, D.n)}.`
      };
    }
  });

  T({
    id: 'dldcirc', unit: 'g2', name: 'Draw the input logic of a counter',
    lesson: { idea: 'Once the input equations are known, each one is a small two-level circuit fed by the flip-flop outputs Q₂, Q₁, Q₀ (and NOT gates for Q′).', how: ['One AND per product term, one OR if there are several terms, NOTs for complemented Q bits.', 'Unused states are don\'t-cares: any circuit that is right in every USED state works.'], trap: 'Q′ is available from the flip-flop\'s own Q̄ output on paper; on this board use a NOT gate for it.' },
    gen(d) {
      let D, key;
      for (let k = 0; k < 10; k++) { const r = randSeq(Math.max(d, 40), true); D = design(r.seq, r.n, pick(FFS)); key = pickKey(D, 3); if (litCount(D.eq[key]) >= 3) break; }
      const nm = keyName(key), cs = D.eq[key], names = qnames(D.n);
      return {
        q: `A counter's design gives <b>${nm} = ${exprStr(cs, D.n)}</b> (it counts ${seqText(D.seq)}; unused states are don't-cares). Build the logic that drives ${nm} from ${names.slice().reverse().join(', ')}.`,
        work: { type: 'circ', ins: names.slice().reverse(), out: nm, want: D.spec[key], gates: ['NOT', 'AND', 'OR'].concat(D.n === 3 ? ['AND3', 'OR3'] : []).concat(['XOR']), best: gateCount(cs) },
        why: `${nm} = ${exprStr(cs, D.n)}: ${cs.length > 1 ? `${cs.length} AND terms into an OR` : 'a single term'}${cs.some((c) => c.includes(0)) ? ', NOT gates for the complemented bits' : ''}. Any circuit that matches the table in the used states is accepted.`
      };
    }
  });

  window.DLD = { exc, step1, minimize, evalE, exprStr, parseE, litCount, design, rowStr, wrongExprs, chips, bcd, bcdNand, setBits, jnext };
  window.EXAM_PACKS = window.EXAM_PACKS || [];
  window.EXAM_PACKS.push({
    id: 'dld', pad: true, name: 'DIGITAL LOGIC DESIGN', short: 'DLD', course: 'DIGITAL LOGIC · FLIP-FLOPS, COUNTERS, MEMORY',
    match: ['DIGITAL LOGIC DESIGN', 'DIGITAL LOGIC', 'LOGIC DESIGN', 'DIGITAL DESIGN', 'DIGITAL CIRCUITS', 'DLD'],
    blurb: 'Second-semester material: flip-flops and excitation tables, synchronous counter design with JK/SR/D/T, ripple counters and the 7493, the 74HC161/74HC190/74HC194 ICs, and memory expansion.',
    units, topics
  });
})();
