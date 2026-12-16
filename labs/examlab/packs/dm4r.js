/* EXAMLAB // DISCRETE MATH (DM) · 4.4b probability rules and 4r combinations and generating functions.
 * Adds two units after packs/dm4.js (load it after that file). Answers are computed: probabilities by enumerating
 * the sample space or as exact fractions, coin exchanges by counting, coefficients from C(n, k).
 * Checked by tools/check-dm4.mjs. */
(function () {
  'use strict';
  const pack = (window.EXAM_PACKS || []).find((p) => p.id === 'dm');
  const D = window.DM, D4 = window.DM4, EK = window.EK;
  if (!pack || !D || !D4 || !EK) return;
  const { int, pick, chance, shuffle, tier, lerp, esc } = EK;
  const { N, fr, sup } = D;
  const { C, fact } = D4;

  const fill = (a, w, more) => {
    const out = [], A = String(a);
    const add = (x) => { if (x == null) return; const s = String(x); if (s !== A && !out.includes(s) && !/NaN|Infinity|undefined/.test(s)) out.push(s); };
    w.forEach(add);
    for (let i = 0; out.length < 3 && i < 80; i++) add(more(i));
    return out;
  };
  const STEP = [1, -1, 2, -2, 3, 5, -3, 10, 7, -5, 4, -4];
  const nearF = (p, q) => (i) => { const v = p + STEP[i % 12] * (1 + Math.floor(i / 12)); return v > 0 && v < q ? fr(v, q) : null; };
  const nearN = (a) => (i) => { const v = a + STEP[i % 12] * (1 + Math.floor(i / 12)); return v > 0 ? v.toLocaleString('en-US') : null; };
  const big = (x) => Number(x).toLocaleString('en-US');
  const dec = (x) => '≈ ' + (Math.round(x * 1000) / 1000).toFixed(3);
  const nearD = (x) => (i) => { const v = x + STEP[i % 12] * 0.013 * (1 + Math.floor(i / 12)); return v > 0 && v < 1 ? dec(v) : null; };
  const boxes = (label, items, cls) => `<div class="ek-boxes"><label>${esc(label)}</label>${items.map((x, i) => `<b class="${(cls && cls[i]) || ''}">${esc(x)}</b>`).join('')}</div>`;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a / gcd(a, b)) * b;

  /* Two dice: 36 ordered pairs, events as predicates */
  const PAIRS = []; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) PAIRS.push([x, y]);
  const EV = [
    ['the first die is even', (x) => x % 2 === 0], ['the first die shows 6', (x) => x === 6], ['the total is 7', (x, y) => x + y === 7],
    ['the total is 8', (x, y) => x + y === 8], ['the second die is odd', (x, y) => y % 2 === 1], ['both dice show the same number', (x, y) => x === y],
    ['the total is even', (x, y) => (x + y) % 2 === 0], ['the first die is at most 2', (x) => x <= 2], ['the total is 12', (x, y) => x + y === 12],
    ['the second die shows 1', (x, y) => y === 1], ['the total is at least 10', (x, y) => x + y >= 10], ['the second die is greater than the first', (x, y) => y > x]
  ];
  const cnt = (f) => PAIRS.filter(([x, y]) => f(x, y)).length;

  /* Coin exchange: ways to make `amt` from unlimited coins of the given values (the generating-function count). */
  const ways = (amt, coins) => { const w = new Array(amt + 1).fill(0); w[0] = 1; coins.forEach((c) => { for (let v = c; v <= amt; v++) w[v] += w[v - c]; }); return w[amt]; };

  const units = [
    { id: 'c5', name: 'PROBABILITY RULES', week: '4.4b' },
    { id: 'c6', name: 'GENERATING FUNCTIONS', week: '4r' }
  ];
  const topics = [];
  const T = (t) => topics.push(t);

  /* ═════════════ 4.4b PROBABILITY RULES ═════════════ */
  T({
    id: 'dmrules', unit: 'c5', name: 'Complement and sum rules',
    lesson: { idea: 'Complement rule: P(A′) = 1 − P(A). Sum rule: P(A ∪ B) = P(A) + P(B) − P(A ∩ B); if A and B are mutually exclusive (A ∩ B = ∅) it is just P(A) + P(B).', how: ['"At least one", "not", "2 or fewer": check whether the complement is quicker to count.', 'Class example: 4 coin flips, 2 or fewer heads. Directly 1/16 + 4/16 + 6/16; by complement 1 − (4/16 + 1/16). Both give 11/16.', 'For "A or B", subtract the overlap once, since it was counted in both.'], trap: 'Adding P(A) + P(B) without subtracting P(A ∩ B) counts the overlap twice (and can give a probability above 1).' },
    gen(d) {
      const sc = pick([
        () => { const n = lerp(d, 4, 9), k = int(1, n - 2); let s = 0; for (let i = 0; i <= k; i++) s += C(n, i); return { q: `A fair coin is flipped ${n} times. What is the probability of getting ${k} or fewer heads?`, p: s, qq: 2 ** n, w: [fr(C(n, k), 2 ** n), fr(2 ** n - s, 2 ** n), fr(k + 1, n + 1)], why: `Mutually exclusive cases add: (${Array.from({ length: k + 1 }, (_, i) => C(n, i)).join(' + ')})/2${sup(n)} = ${s}/${2 ** n}. Or by complement: 1 − (${Array.from({ length: n - k }, (_, i) => C(n, k + 1 + i)).join(' + ')})/${2 ** n}. Answer ${fr(s, 2 ** n)}.` }; },
        () => { const Nn = pick([20, 30, 50, 60, 100]), a = pick([2, 3, 4]), b = pick([3, 5, 7].filter((x) => x !== a)), A = Math.floor(Nn / a), B = Math.floor(Nn / b), AB = Math.floor(Nn / lcm(a, b)), s = A + B - AB; return { q: `A number is drawn at random from 1 to ${Nn}. What is the probability that it is divisible by ${a} or by ${b}?`, p: s, qq: Nn, w: [fr(A + B, Nn), fr(AB, Nn), fr(Nn - s, Nn)], why: `Divisible by ${a}: ${A}. By ${b}: ${B}. By both (by ${lcm(a, b)}): ${AB}. Sum rule: (${A} + ${B} − ${AB})/${Nn} = ${fr(s, Nn)}.` }; },
        () => { const m = lerp(d, 2, 4), all = 6 ** m, none = 5 ** m; return { q: `A fair die is rolled ${m} times. What is the probability of at least one 6?`, p: all - none, qq: all, w: [fr(m, 6), fr(none, all), fr(1, 6 ** m)], why: `Complement: no 6 at all happens in 5${sup(m)} = ${none} of the 6${sup(m)} = ${all} outcomes. P(at least one 6) = 1 − ${none}/${all} = ${fr(all - none, all)}.` }; }
      ])();
      const a = fr(sc.p, sc.qq);
      return { q: sc.q, a, w: fill(a, sc.w, nearF(sc.p, sc.qq)), why: sc.why };
    }
  });

  T({
    id: 'dmcond', unit: 'c5', name: 'Conditional probability',
    lesson: { idea: 'P(A | B), "A given B": shrink the sample space to B, and keep only the part of A inside it. P(A | B) = |A ∩ B|/|B| = P(A ∩ B)/P(B).', how: ['Find B (what you are told happened) and count it.', 'Count the outcomes in B that are also in A.', 'Class example: from 1 to 50, numbers containing a 2: 14 of them, 9 even. P(even | contains a 2) = 9/14.'], trap: 'Divide by |B|, not by the whole sample space: 9/50 is P(even AND contains a 2), not the conditional probability.' },
    gen(d) {
      if (chance(0.5)) {
        const Nn = pick([30, 40, 50, 60]), dg = String(int(1, 4)), B = []; for (let i = 1; i <= Nn; i++) if (String(i).includes(dg)) B.push(i);
        const even = chance(0.5), AB = B.filter((x) => (x % 2 === 0) === even), A = Math.floor(Nn / 2);
        return { q: `A number is drawn at random from 1 to ${Nn}. What is the probability that it is ${even ? 'even' : 'odd'}, given that it contains the digit ${dg}?`, a: fr(AB.length, B.length), w: fill(fr(AB.length, B.length), [fr(AB.length, Nn), fr(A, Nn), fr(B.length - AB.length, B.length), fr(AB.length, A)], nearF(AB.length, B.length)), why: `B = numbers containing ${dg}: {${B.join(', ')}}, ${B.length} of them. ${even ? 'Even' : 'Odd'} ones: ${AB.length}. P = ${AB.length}/${B.length}${fr(AB.length, B.length) === AB.length + '/' + B.length ? '' : ' = ' + fr(AB.length, B.length)}.` };
      }
      let A, B, nb, nab;
      for (let t = 0; t < 30; t++) { [A, B] = shuffle(EV).slice(0, 2); nb = cnt(B[1]); nab = cnt((x, y) => A[1](x, y) && B[1](x, y)); if (nb > 0 && nab > 0 && nab < nb) break; }
      const na = cnt(A[1]);
      return { q: `Two fair dice are rolled. What is the probability that ${A[0]}, given that ${B[0]}?`, a: fr(nab, nb), w: fill(fr(nab, nb), [fr(nab, 36), fr(na, 36), fr(nab, na), fr(nb - nab, nb)], nearF(nab, nb)), why: `Restrict to the ${nb} pairs where ${B[0]}; in ${nab} of them, ${A[0]}. P = ${nab}/${nb}${fr(nab, nb) === nab + '/' + nb ? '' : ' = ' + fr(nab, nb)}.` };
    }
  });

  T({
    id: 'dmmultrule', unit: 'c5', name: 'Multiplication rule and decision trees',
    lesson: { idea: 'P(A ∩ B) = P(A)·P(B | A): the probability of the first step times the probability of the second step GIVEN the first. In a decision tree, multiply along a branch; add the branches you want.', how: ['Urn with 6 red, 4 green, two draws without replacement: P(red then green) = (6/10)(4/9).', 'After the first draw the urn has one ball fewer, and one fewer of the colour drawn.', 'P(second is green) adds two branches: (6/10)(4/9) + (4/10)(3/9) = 4/10.'], trap: 'Without replacement the second fraction changes: 4/9, not 4/10.' },
    gen(d) {
      const sc = pick([
        () => { const r = int(3, 8), g = int(2, 7), n = r + g; return { q: `An urn has ${r} red and ${g} green balls. Two are drawn in sequence without replacement. What is the probability that the first is red and the second is green?`, p: r * g, qq: n * (n - 1), w: [fr(r * g, n * n), fr(r * (r - 1), n * (n - 1)), fr(2 * r * g, n * (n - 1))], why: `P(red first) = ${r}/${n}; then ${g} green of ${n - 1} left: (${r}/${n})(${g}/${n - 1}) = ${fr(r * g, n * (n - 1))}.` }; },
        () => { const r = int(3, 8), g = int(2, 7), n = r + g; return { q: `An urn has ${r} red and ${g} green balls. Two are drawn without replacement. What is the probability that both are the same colour?`, p: r * (r - 1) + g * (g - 1), qq: n * (n - 1), w: [fr(r * r + g * g, n * n), fr(r * (r - 1), n * (n - 1)), fr(2 * r * g, n * (n - 1))], why: `Two branches: red-red (${r}/${n})(${r - 1}/${n - 1}) plus green-green (${g}/${n})(${g - 1}/${n - 1}) = ${fr(r * (r - 1) + g * (g - 1), n * (n - 1))}.` }; },
        () => { const r = int(3, 8), g = int(2, 7), n = r + g; return { q: `An urn has ${r} red and ${g} green balls. Two are drawn without replacement. What is the probability that the SECOND ball is green?`, p: g, qq: n, w: [fr(g, n - 1), fr(r * g, n * (n - 1)), fr(g - 1, n - 1)], why: `Add the branches: (${r}/${n})(${g}/${n - 1}) + (${g}/${n})(${g - 1}/${n - 1}) = ${r * g + g * (g - 1)}/${n * (n - 1)} = ${fr(g, n)}: the same as the first draw, by symmetry.` }; },
        () => { const f = pick([2, 4, 5, 8, 10]), q = pick([90, 93, 95, 97]); return { q: `${f}% of a store's LED bulbs fail in the first week. A bulb that survives the first week lasts more than two years with probability ${q / 100}. What is the probability that a bulb lasts more than two years?`, p: (100 - f) * q, qq: 10000, w: [fr(q, 100), fr(100 - f, 100), fr(f * q, 10000)], why: `W = survives week 1: P(W) = ${(100 - f) / 100}. P(M | W) = ${q / 100}. P(M ∩ W) = ${(100 - f) / 100}·${q / 100} = ${fr((100 - f) * q, 10000)} (= ${((100 - f) * q) / 10000}).` }; }
      ])();
      const a = fr(sc.p, sc.qq);
      return { q: sc.q, a, w: fill(a, sc.w, nearF(sc.p, sc.qq)), why: sc.why };
    }
  });

  T({
    id: 'dmindep', unit: 'c5', name: 'Independent vs mutually exclusive events',
    lesson: { idea: 'A and B are mutually exclusive if they cannot both happen: P(A ∩ B) = 0. They are independent if knowing B does not change A: P(A | B) = P(A), i.e. P(A ∩ B) = P(A)·P(B).', how: ['Compute P(A), P(B) and P(A ∩ B) by counting.', 'P(A ∩ B) = 0 → mutually exclusive. P(A ∩ B) = P(A)·P(B) → independent.', 'Two events with positive probability cannot be both: if they exclude each other, knowing one happened changes the other to 0.'], trap: '"Mutually exclusive" is not "independent": in the urn-coin experiment R and G exclude each other, so they are very dependent.' },
    gen() {
      let A, B, na, nb, nab;
      for (let t = 0; t < 40; t++) { [A, B] = shuffle(EV).slice(0, 2); na = cnt(A[1]); nb = cnt(B[1]); nab = cnt((x, y) => A[1](x, y) && B[1](x, y)); if (nab === 0 || nab * 36 === na * nb || chance(0.35)) break; }
      const ex = nab === 0, ind = nab * 36 === na * nb, a = ex ? 'Mutually exclusive' : ind ? 'Independent' : 'Neither';
      return { q: `Two fair dice are rolled. A: ${A[0]}. B: ${B[0]}. Which describes A and B?`, a, w: ['Mutually exclusive', 'Independent', 'Neither', 'Both independent and mutually exclusive'].filter((x) => x !== a), why: `P(A) = ${fr(na, 36)}, P(B) = ${fr(nb, 36)}, P(A ∩ B) = ${fr(nab, 36)}. ${ex ? 'A ∩ B is empty: mutually exclusive (and so not independent).' : ind ? `P(A)·P(B) = ${fr(na * nb, 1296)} = P(A ∩ B): independent.` : `P(A)·P(B) = ${fr(na * nb, 1296)} ≠ ${fr(nab, 36)}, and they can happen together: neither.`}` };
    }
  });

  T({
    id: 'dmbayes', unit: 'c5', name: 'Total probability and Bayes’s rule',
    lesson: { idea: 'Bayes’s rule turns P(B | A) around: P(A | B) = P(A)·P(B | A)/P(B), where P(B) = P(A)·P(B | A) + P(A′)·P(B | A′) adds the branches of the decision tree that end in B.', how: ['Draw the tree: first the cause (heads/tails, spam/not, ill/healthy), then the evidence.', 'P(B) = the sum of the branches that end in the evidence.', 'P(cause | evidence) = (its branch)/P(B). Class urn-coin example: P(R) = 9/28, P(H | R) = 5/9.'], trap: 'A 98%-accurate test for a rare disease still gives mostly false positives: the healthy branch is huge, so P(ill | positive) is small (about 0.141).' },
    gen(d) {
      const kind = pick(tier(d, 3) === 0 ? ['urnR', 'urnR', 'urnH'] : ['urnH', 'spam', 'disease']);
      if (kind === 'urnR' || kind === 'urnH') {
        const r1 = int(2, 6), o1 = int(2, 7), r2 = int(1, 4), o2 = int(2, 6), n1 = r1 + o1, n2 = r2 + o2;
        const pR = [r1 * n2 + r2 * n1, 2 * n1 * n2], intro = `Urn 1 has ${r1} red and ${o1} other balls; urn 2 has ${r2} red and ${o2} other balls. A fair coin picks the urn (heads → urn 1), then one ball is drawn.`;
        if (kind === 'urnR') { const a = fr(pR[0], pR[1]); return { q: `${intro} What is P(R), the probability that the ball is red?`, a, w: fill(a, [fr(r1 + r2, n1 + n2), fr(r1, n1), fr(r1 * n2 + r2 * n1, n1 * n2)], nearF(pR[0], pR[1])), why: `Two branches: P(H)P(R | H) + P(H′)P(R | H′) = (1/2)(${r1}/${n1}) + (1/2)(${r2}/${n2}) = ${a}.` }; }
        const num = r1 * n2, den = r1 * n2 + r2 * n1, a = fr(num, den);
        return { q: `${intro} The ball is red. What is P(H | R), the probability the coin was heads?`, a, w: fill(a, [fr(r1, n1), fr(1, 2), fr(r1, r1 + r2), fr(r2 * n1, den)], nearF(num, den)), why: `P(R ∩ H) = (1/2)(${r1}/${n1}); P(R) = (1/2)(${r1}/${n1}) + (1/2)(${r2}/${n2}) = ${fr(pR[0], pR[1])}. Bayes: P(H | R) = ${fr(r1, 2 * n1)} ÷ ${fr(pR[0], pR[1])} = ${a}.` };
      }
      if (kind === 'spam') {
        const p = pick([60, 70, 80, 90]), a1 = pick([10, 15, 20]), b1 = pick([1, 2, 4, 5]), x = p * a1 / (p * a1 + (100 - p) * b1);
        return { q: `${p}% of all email is spam. ${a1}% of spam contains the word “alert”; only ${b1}% of other email does. An email contains “alert”. What is the probability it is spam?`, a: dec(x), w: fill(dec(x), [dec(a1 / 100), dec(p / 100), dec((p * a1) / 10000)], nearD(x)), why: `P(alert) = ${p / 100}·${a1 / 100} + ${(100 - p) / 100}·${b1 / 100} = ${(p * a1 + (100 - p) * b1) / 10000}. P(spam | alert) = ${(p * a1) / 10000}/${(p * a1 + (100 - p) * b1) / 10000} ${dec(x)}.` };
      }
      const pm = pick([2, 5, 10]), se = pick([95, 98, 99]), fp = pick([1, 3, 5]), x = (pm * se) / (pm * se + (1000 - pm) * fp);
      return { q: `A disease affects ${pm / 1000} of people. The test detects it ${se}% of the time in sick people, and gives a false positive ${fp}% of the time in healthy people. Someone tests positive. What is the probability they have the disease?`, a: dec(x), w: fill(dec(x), [dec(se / 100), dec(1 - fp / 100), dec(pm / 1000)], nearD(x)), why: `P(+) = ${pm / 1000}·${se / 100} + ${(1000 - pm) / 1000}·${fp / 100} = ${((pm * se + (1000 - pm) * fp) / 100000).toFixed(5)}. P(ill | +) = ${((pm * se) / 100000).toFixed(5)}/${((pm * se + (1000 - pm) * fp) / 100000).toFixed(5)} ${dec(x)}: most positives are false, because healthy people are so many.` };
    }
  });

  /* ═════════════ 4r COMBINATIONS AND GENERATING FUNCTIONS ═════════════ */
  T({
    id: 'dmgeom', unit: 'c6', name: 'Geometric series',
    lesson: { idea: 'a + ar + ar² + … + arⁿ = a(1 − rⁿ⁺¹)/(1 − r). If |r| < 1 the infinite sum is a/(1 − r); in particular 1 + x + x² + … = 1/(1 − x).', how: ['Find the first term a and the ratio r (each term ÷ the one before).', 'Count the terms: a up to arⁿ is n + 1 terms.', 'Proof idea: S − rS = a − arⁿ⁺¹, then divide by 1 − r.'], trap: 'The exponent in the formula is the number of TERMS: a to arⁿ has n + 1 of them, so rⁿ⁺¹.' },
    gen(d) {
      if (tier(d, 3) >= 1 && chance(0.45)) {
        const a = int(1, 9), q = pick([2, 3, 4, 5]), sign = chance(0.3) ? -1 : 1, num = a * q, den = q - sign; // a / (1 − r), r = sign/q
        return { q: `Find the infinite sum ${a} ${sign < 0 ? '−' : '+'} ${fr(a, q)} + ${fr(a, q * q)} ${sign < 0 ? '−' : '+'} … (each term ${sign < 0 ? '−' : ''}1/${q} of the one before).`, a: fr(num, den), w: fill(fr(num, den), [fr(a * q, q + sign), fr(a, 1), fr(a * q * q, q * q - 1)], (i) => fr(num + STEP[i % 12], den)), why: `a = ${a}, r = ${sign < 0 ? '−' : ''}1/${q}, |r| < 1, so the sum is a/(1 − r) = ${a}/(1 ${sign < 0 ? '+' : '−'} 1/${q}) = ${fr(num, den)}.` };
      }
      const a = int(1, 5), r = pick([2, 3]), n = lerp(d, 3, 8), s = (a * (r ** (n + 1) - 1)) / (r - 1);
      return { q: `Compute ${a} + ${a * r} + ${a * r * r} + … + ${big(a * r ** n)} (each term ${r}× the one before).`, a: big(s), w: fill(big(s), [big((a * (r ** n - 1)) / (r - 1)), big((a * (r ** (n + 2) - 1)) / (r - 1)), big(a * r ** (n + 1))], nearN(s)), why: `a = ${a}, r = ${r}, terms a…ar${sup(n)}: ${n + 1} of them. Sum = a(r${sup(n + 1)} − 1)/(r − 1) = ${a}(${big(r ** (n + 1))} − 1)/${r - 1} = ${big(s)}.` };
    }
  });

  T({
    id: 'dmbinomgf', unit: 'c6', name: 'Binomial coefficients from (1 + x)ⁿ',
    lesson: { idea: '(1 + x)ⁿ = C(n, 0) + C(n, 1)x + … + C(n, n)xⁿ: choosing x from k of the n brackets gives xᵏ, in C(n, k) ways. So C(n, k) is the coefficient of xᵏ, and setting x = 1 gives ΣC(n, i) = 2ⁿ.', how: ['Coefficient of xᵏ in (1 + x)ⁿ: C(n, k).', 'In (1 + ax)ⁿ each chosen x brings a factor a: C(n, k)·aᵏ.', 'In (x + y + z)ⁿ the coefficient of xᵃyᵇzᶜ (a + b + c = n) is n!/(a!·b!·c!).'], trap: 'Forgetting the aᵏ: the coefficient of x³ in (1 + 2x)⁵ is C(5, 3)·2³ = 80, not 10.' },
    gen(d) {
      const kind = pick(tier(d, 3) === 0 ? ['c', 'sum'] : ['c', 'ca', 'tri', 'sum']), n = lerp(d, 4, 10);
      if (kind === 'c') { const k = int(2, n - 1), a = C(n, k); return { q: `What is the coefficient of x${sup(k)} in (1 + x)${sup(n)}?`, a: big(a), w: fill(big(a), [big(n * k), big(C(n, k - 1)), big(fact(n) / fact(n - k))], nearN(a)), why: `Pick x from ${k} of the ${n} brackets: C(${n}, ${k}) = ${big(a)}.` }; }
      if (kind === 'sum') { const a = 2 ** n; return { q: `What is C(${n}, 0) + C(${n}, 1) + … + C(${n}, ${n})?`, a: big(a), w: fill(big(a), [big(fact(n)), big(n * n), big(2 ** n - 1)], nearN(a)), why: `Set x = 1 in (1 + x)${sup(n)} = ΣC(${n}, i)xⁱ: the sum is 2${sup(n)} = ${big(a)} (every subset of ${n} items).` }; }
      if (kind === 'ca') { const k = int(2, Math.min(5, n - 1)), m = pick([2, 3]), a = C(n, k) * m ** k; return { q: `What is the coefficient of x${sup(k)} in (1 + ${m}x)${sup(n)}?`, a: big(a), w: fill(big(a), [big(C(n, k)), big(C(n, k) * m), big(C(n, k) * m ** (n - k))], nearN(a)), why: `Each of the ${k} chosen brackets gives ${m}x: C(${n}, ${k})·${m}${sup(k)} = ${C(n, k)}·${m ** k} = ${big(a)}.` }; }
      const nn = Math.min(n, 8), a1 = int(1, nn - 2), b1 = int(1, nn - a1 - 1), c1 = nn - a1 - b1, a = fact(nn) / (fact(a1) * fact(b1) * fact(c1));
      return { q: `What is the coefficient of x${sup(a1)}y${sup(b1)}z${sup(c1)} in (x + y + z)${sup(nn)}?`, a: big(a), w: fill(big(a), [big(C(nn, a1)), big(fact(nn)), big(C(nn, a1) * C(nn, b1))], nearN(a)), why: `Choose which ${a1} of the ${nn} brackets give x and which ${b1} give y (the rest z): ${nn}!/(${a1}!·${b1}!·${c1}!) = C(${nn}, ${a1})·C(${nn - a1}, ${b1}) = ${big(a)}.` };
    }
  });

  const GF = [
    ['1, 1, 1, 1, …', '1/(1 − x)'], ['1, 0, 1, 0, 1, …', '1/(1 − x²)'], ['0, 1, 0, 1, 0, …', 'x/(1 − x²)'], ['1, 2, 3, 4, …', '1/(1 − x)²'],
    ['1, −1, 1, −1, …', '1/(1 + x)'], ['0, 1, 1, 2, 3, 5, 8, … (Fibonacci, F₀ = 0)', 'x/(1 − x − x²)'], ['1, 2, 4, 8, …', '1/(1 − 2x)'], ['1, 3, 9, 27, …', '1/(1 − 3x)'], ['0, 1, 2, 3, …', 'x/(1 − x)²']
  ];
  T({
    id: 'dmgf', unit: 'c6', name: 'Generating functions of series',
    lesson: { idea: 'The generating function of a series a₀, a₁, a₂, … is f(x) = a₀ + a₁x + a₂x² + …. Known closed forms: 1/(1 − x) for 1, 1, 1, …; 1/(1 − x²) for 1, 0, 1, 0, …; 1/(1 − x)² for 1, 2, 3, …; x/(1 − x − x²) for Fibonacci.', how: ['Start from 1/(1 − x) = 1 + x + x² + … and replace x: x² keeps only even powers, rx gives 1, r, r², ….', 'Multiplying by x shifts the series one place right (adds a leading 0).', 'Differentiating 1/(1 − x) gives 1 + 2x + 3x² + … = 1/(1 − x)². Coefficient of xᵏ in 1/(1 − x)ⁿ is C(n + k − 1, k).'], trap: '1/(1 − x²) is 1 + x² + x⁴ + … (even powers only), not 1 + x + x².' },
    gen(d) {
      if (tier(d, 3) >= 1 && chance(0.4)) {
        const n = lerp(d, 2, 5), k = int(2, 6), a = C(n + k - 1, k);
        return { q: `What is the coefficient of x${sup(k)} in 1/(1 − x)${sup(n)}?`, a: big(a), w: fill(big(a), [big(C(n + k, k)), big(C(n + k - 1, k - 1)), big(n ** k)], nearN(a)), why: `1/(1 − x)${sup(n)} = (1 + x + x² + …)${sup(n)}: the coefficient of x${sup(k)} counts ways to share ${k} among ${n} brackets, C(${n} + ${k} − 1, ${k}) = C(${n + k - 1}, ${k}) = ${big(a)}.` };
      }
      const [ser, f] = pick(GF), back = chance(0.35);
      if (back) return { q: `Which series has the generating function ${f}?`, a: ser, w: shuffle(GF.filter((g) => g[1] !== f).map((g) => g[0])).slice(0, 3), why: `Expanding ${f} as a power series gives the coefficients ${ser}.` };
      return { q: `What is the generating function of the series ${ser}?`, a: f, w: shuffle(GF.filter((g) => g[1] !== f).map((g) => g[1])).slice(0, 3), why: `${f} expands to the coefficients ${ser}.` };
    }
  });

  const COINSETS = [[[1, 5, 10, 50], 'NT$1, 5, 10 and 50'], [[1, 5, 10], 'NT$1, 5 and 10'], [[1, 2, 5], '1, 2 and 5 cent'], [[1, 5, 10, 25], '1, 5, 10 and 25 cent']];
  T({
    id: 'dmcoins', unit: 'c6', name: 'Counting with generating functions',
    lesson: { idea: 'Each choice becomes a bracket of powers of x, and the answer is a coefficient. Shares of k among n people: (1 + x + x² + …)ⁿ = 1/(1 − x)ⁿ, coefficient C(n + k − 1, k). Coins 1, 5, 10, 50: f(x) = 1/((1 − x)(1 − x⁵)(1 − x¹⁰)(1 − x⁵⁰)), and the number of ways to pay m is the coefficient of xᵐ.', how: ['One bracket per coin type: (1 + xᶜ + x²ᶜ + …) = 1/(1 − xᶜ), each power = how many of that coin you use.', 'Build the coefficients one coin at a time: with coins up to c, ways(m) = ways without c (m) + ways with c (m − c).', 'Class table: 60 with NT$1, 5, 10, 50 coins = 53 ways.'], trap: 'Order does not matter in an exchange: 5 + 1 and 1 + 5 are the same way to pay 6.' },
    gen(d) {
      if (chance(0.3)) { const n = lerp(d, 3, 6), k = lerp(d, 4, 10), a = C(n + k - 1, k); return { q: `In (1 + x + x² + …)${sup(n)}, each bracket stands for one of ${n} people and its power for how many of ${k} identical sweets that person gets. How many ways are there to share the ${k} sweets?`, a: big(a), w: fill(big(a), [big(n ** k), big(C(n + k - 1, k - 1) === a ? C(n + k, k) : C(n + k - 1, k - 1)), big(C(k, n))], nearN(a)), why: `The coefficient of x${sup(k)} in 1/(1 − x)${sup(n)}: C(${n} + ${k} − 1, ${k}) = ${big(a)}.` }; }
      const [cs, nm] = pick(tier(d, 3) === 0 ? COINSETS.slice(1, 3) : COINSETS), m = cs.includes(50) ? pick([20, 30, 40, 50, 55, 60]) : cs.includes(25) ? pick([15, 20, 25, 30]) : pick([10, 12, 15, 20, 25]);
      const a = ways(m, cs), without = ways(m, cs.slice(0, -1));
      return { q: `With unlimited ${nm} coins, how many different ways are there to pay exactly ${m}? (The coefficient of x${sup(m)} in ${cs.map((c) => `1/(1 − x${c > 1 ? sup(c) : ''})`).join('·')}.)`, a: big(a), w: fill(big(a), [big(without === a ? a + cs.length : without), big(Math.floor(m / cs[cs.length - 1]) + 1), big(C(m + cs.length - 1, cs.length - 1))], nearN(a)), why: (() => { const c = cs[cs.length - 1], rest = []; for (let v = m - c; v >= 0; v -= c) rest.push(v); return rest.length ? `Add the coins one at a time: with ${cs.slice(0, -1).join(', ')} only there are ${without} ways. Using at least one ${c} leaves ${rest.join(', ')} to pay with the smaller coins: ${rest.map((v) => ways(v, cs.slice(0, -1))).join(' + ')} more ways. Total ${a}.` : `A ${c} does not fit into ${m}, so only the coins ${cs.slice(0, -1).join(', ')} count, built up one coin at a time: ${a} ways.`; })() };
    }
  });

  /* ═════════════ LEARN animations ═════════════ */
  const Fr = (fig, note) => ({ fig, note });
  const ENDS = window.DM4_ANIM_ENDS || {};
  topics.find((t) => t.id === 'dmbayes').anim = () => [
    Fr(boxes('urn 1', ['5 red', '3 green', '6 orange'], []) + boxes('urn 2', ['2 red', '2 green', '3 orange'], []), 'Class example: a coin picks the urn (heads → urn 1, tails → urn 2), then one ball is drawn. R = the ball is red, H = heads.'),
    Fr(boxes('branches', ['H: 1/2', '× R | H = 5/14', '= 5/28'], ['', '', 'cur']), 'Multiplication rule along the heads branch: P(R ∩ H) = P(H)·P(R | H) = (1/2)(5/14) = 5/28.'),
    Fr(boxes('branches', ['T: 1/2', '× R | T = 2/7', '= 4/28'], ['', '', 'cur']), 'Tails branch: P(R ∩ H′) = (1/2)(2/7) = 1/7 = 4/28.'),
    Fr(boxes('P(R)', ['5/28', '+', '4/28', '= 9/28'], ['', '', '', 'ok']), 'The two branches are mutually exclusive and together make R: P(R) = 5/28 + 4/28 = 9/28.'),
    Fr(boxes('Bayes', ['P(H | R)', '= (5/28)/(9/28)', '= 5/9'], ['', '', 'ok']), 'Bayes’s rule: P(H | R) = P(R ∩ H)/P(R) = (5/28)/(9/28) = <b>5/9</b>.')
  ];
  ENDS.dmbayes = '5/9';
  topics.find((t) => t.id === 'dmcoins').anim = () => {
    const am = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60], row = (cs) => am.map((m) => String(ways(m, cs)));
    const tbl = (k) => EK.table(['coins', ...am.map(String)], [['1', ...row([1])], ['1, 5', ...row([1, 5])], ['1, 5, 10', ...row([1, 5, 10])], ['1, 5, 10, 50', ...row([1, 5, 10, 50])]].slice(0, k));
    return [
      Fr(tbl(1), 'Class example: NT$1, 5, 10 and 50 coins. f(x) = 1/(1 − x) · 1/(1 − x⁵) · 1/(1 − x¹⁰) · 1/(1 − x⁵⁰). With only 1s, every amount has exactly 1 way.'),
      Fr(tbl(2), 'Multiply by 1/(1 − x⁵): B(m) = A(m) + B(m − 5). Paying 60 with 1s and 5s: 13 ways (0 to 12 fives).'),
      Fr(tbl(3), 'Multiply by 1/(1 − x¹⁰): C(m) = B(m) + C(m − 10). Paying 60: 49 ways.'),
      Fr(tbl(4), 'Multiply by 1/(1 − x⁵⁰): D(m) = C(m) + D(m − 50). Paying 60: 49 + 4 = <b>53</b> ways.')
    ];
  };
  ENDS.dmcoins = '53';

  pack.units.push(...units);
  pack.topics.push(...topics);
  pack.course = 'DISCRETE MATH · CH3–4';
  window.DM4R = { ways, EV, PAIRS, cnt };
  window.DM4_ANIM_ENDS = ENDS;
})();
