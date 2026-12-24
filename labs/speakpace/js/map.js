/* SPEAKPACE // WORD MAP (VOCAB → MY MAP)
 * Every word is a stop, every character that 2 or more words share is a line between them. Seats are fixed
 * (content-map.js); the lines are routed around stops and labels here. Words you met in your own texts get a district too.
 * A stop fills as the builder's progress does: hollow, being learned, recognised (中文 → EN), can be said (EN → 中文).
 * The stretch between two words you know is drawn solid. The next stop is the word that connects the most to what you know.
 */
(function () {
  'use strict';
  const S = window.SPStore, M = window.SP_MAP;
  const K = () => window.SP_KIT, VO = () => window.SPVocab;
  const U = 12, CW = 96, CH = 60, HEAD = 36, GAPX = 48, GAPY = 36, PAD = 24; // all multiples of the routing step U
  const GO = { x: 216, w: 180, h: 24 }; // button of a place to enter, on its district's title line
  const STATE = { say: 'YOU CAN SAY IT', read: 'YOU RECOGNISE IT', learn: 'LEARNING', none: 'NOT YET' };
  const known = (s) => s === 'say' || s === 'read';
  let sel = null;    // { zh } or { line }
  let drawn = null;  // what is on screen: { cols, stops, lines }
  const routed = new Map(); // layout → lines, so coming back is instant

  /* ───────────── Words, lines, sentences ───────────── */
  // Two maps: the lab's own words, and those of a textbook (state.mapBook: its number). BOOKS: tier → book.
  const BOOKS = new Map(Object.entries(window.SP_BOOKS || {}).flatMap(([n, b]) => b.tiers.map(([t]) => [t, n])));
  const bookOf = (w) => BOOKS.get(w.tier) || null;
  const book = () => (M.books || {})[S.state.mapBook] || null;
  const mine = () => { const n = book() ? S.state.mapBook : null; return VO().words().filter((w) => bookOf(w) === n); };
  function districts() {
    if (book()) return book().districts.map(([name, seats]) => ({ name, seats }));
    const list = mine(), seated = new Set(M.districts.flatMap((d) => d[1].join(' ').split(' ')));
    const out = M.districts.map(([name, rows]) => ({ name, seats: rows.flatMap((r) => r.split(' ')) }));
    const late = list.filter((w) => !seated.has(w.zh)).map((w) => w.zh);
    if (late.length) out[out.length - 1].seats.push(...late);
    const own = VO().fromTexts();
    if (own.length) out.push({ name: 'FROM YOUR TEXTS', seats: own.map((w) => w.zh) });
    return out;
  }
  // char → its words. A character whose words are all on another line too (器 inside 機器…) adds nothing.
  function families(words, at = book()) {
    const by = new Map();
    words.forEach((zh) => new Set(zh).forEach((c) => { if (/[\u3400-\u9fff]/.test(c)) by.set(c, (by.get(c) || []).concat(zh)); }));
    const all = Array.from(by, ([c, ws]) => ({ c, ws })).filter((f) => f.ws.length > 1);
    return all.filter((f, i) => !all.some((g, j) => g !== f && f.ws.every((w) => g.ws.includes(w)) && (g.ws.length > f.ws.length || j < i)))
      .map((f) => { const [mean, odd] = (at && at.lines[f.c]) || M.lines[f.c] || ['']; return Object.assign(f, { mean, odd: odd ? odd.split(' ').filter((w) => f.ws.includes(w)) : [] }); });
  }
  let bank = null; // the lab's sentences, each with the listed words in it
  function sentences() {
    if (bank) return bank;
    const by = new Map(VO().words().map((w) => [w.zh, w]).concat(M.inside.map((z) => [z, { skip: true }])));
    const seen = new Set();
    bank = [];
    window.SP_LEVELS.filter((lv) => !lv.custom).forEach((lv) => lv.patterns.forEach((p) => p.ex.concat(p.drills.map((d) => [d[1], d[2], d[0]])).forEach(([zh, py, en]) => {
      if (seen.has(zh)) return;
      seen.add(zh);
      bank.push({ zh, py, en, words: Array.from(new Set(window.SPTexts.tokens(zh, by).filter((t) => t.w && !t.w.skip).map((t) => t.w.zh))) });
    })));
    bank = bank.filter((s) => s.words.length); // a sentence with no listed word says nothing about this list
    return bank;
  }
  const using = (zh) => sentences().filter((s) => s.words.includes(zh));
  const ready = (s, is) => s.words.length > 0 && s.words.every(is);

  // The word that connects the most to what you know: lines first, then sentences it completes; easier levels first.
  function nextStop(fams) {
    const st = new Map(VO().words().map((w) => [w.zh, VO().state(w)])), is = (z) => known(st.get(z));
    const top = Math.max(1, ...mine().filter((w) => st.get(w.zh) !== 'none').map((w) => w.tier));
    const all = mine().filter((w) => VO().open(w)), near = all.filter((w) => w.tier <= top); // stay on the levels already started
    let best = null;
    (near.length ? near : all).forEach((w) => {
      const lines = fams.filter((f) => f.ws.includes(w.zh));
      const links = lines.reduce((n, f) => n + (f.odd.includes(w.zh) ? 0.3 : 1) * Math.min(2, f.ws.filter((z) => z !== w.zh && is(z)).length), 0);
      const done = is(w.zh) ? 0 : using(w.zh).filter((s) => ready(s, (z) => z === w.zh || is(z))).length;
      const score = links * 3 + Math.min(done, 3) + lines.length * 0.4 + lines.reduce((n, f) => n + f.ws.length, 0) * 0.05 - w.tier * 0.5;
      if (!best || score > best.score) best = { w, score, done };
    });
    return best;
  }

  // What a word just mastered adds, for the builder. `before`: its state until now.
  function news(w, before) {
    if (known(before)) return '';
    const st = new Map(VO().words().map((x) => [x.zh, VO().state(x)])), is = (z) => known(st.get(z));
    const out = families(VO().words().filter((x) => bookOf(x) === bookOf(w)).map((x) => x.zh), (M.books || {})[bookOf(w)]).filter((f) => f.ws.includes(w.zh)).map((f) => ({ c: f.c, ws: f.odd.includes(w.zh) ? [] : f.ws.filter((z) => z !== w.zh && is(z) && !f.odd.includes(z)) })).filter((x) => x.ws.length).slice(0, 2)
      .map((x) => `${x.c} links it to ${x.ws.slice(0, 3).join('、')}`);
    const n = using(w.zh).filter((s) => ready(s, is)).length;
    if (n) out.push(`${n} more sentence${n > 1 ? 's' : ''} whose words you know`);
    return out.join(' · ');
  }

  /* ───────────── Layout: districts of 4 seats a row, in the shortest column ───────────── */
  function layout(cols) {
    const h = Array(cols).fill(PAD), stops = new Map(), heads = [];
    districts().forEach((d) => {
      const c = h.indexOf(Math.min(...h)), x = PAD + c * (4 * CW + GAPX), y = h[c];
      heads.push({ name: d.name, x, y, ws: d.seats.filter((z) => z !== '-') });
      d.seats.forEach((zh, i) => { if (zh !== '-') stops.set(zh, { zh, x: x + (i % 4) * CW + CW / 2, y: y + HEAD + Math.floor(i / 4) * CH + U }); });
      h[c] = y + HEAD + Math.ceil(d.seats.length / 4) * CH + GAPY;
    });
    return { cols, stops, heads, w: PAD * 2 + cols * 4 * CW + (cols - 1) * GAPX, h: Math.max(...h) };
  }

  /* ───────────── Routing: shortest way in 45° steps, around stops and labels, off the other lines ───────────── */
  function route(lay, fams) {
    const W = Math.floor(lay.w / U) + 1, H = Math.floor(lay.h / U) + 1, N = W * H;
    const wall = new Uint8Array(N), own = new Map(), used = new Uint8Array(N), mine = new Int16Array(N).fill(-1);
    const at = (x, y) => (y / U) * W + x / U;
    lay.stops.forEach((s) => {
      const near = [];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 0; dy++) near.push(at(s.x + dx * U, s.y + dy * U));
      own.set(s.zh, near);
      near.forEach((n) => { wall[n]++; });
      const half = Math.ceil((s.zh.length * 8 + 2) / U);
      for (let dx = -half; dx <= half; dx++) for (let dy = 1; dy <= 2; dy++) wall[at(s.x + dx * U, s.y + dy * U)]++;
    });
    lay.heads.filter((d) => window.SPTalk.at(d.name)).forEach((d) => { for (let x = GO.x - U; x <= GO.x + GO.w; x += U) for (let y = 0; y <= GO.h; y += U) wall[at(d.x + x, d.y + y)]++; }); // the way into a place
    lay.heads.forEach((d) => { for (let x = 0; x <= (d.name.length + 6) * 10; x += U) for (let y = 0; y <= U; y += U) wall[at(d.x + x, d.y + y)]++; });

    const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
    const cost = new Float32Array(N * 8), from = new Int32Array(N * 8);
    function path(a, b, line) {
      const A = lay.stops.get(a), B = lay.stops.get(b), s = at(A.x, A.y), t = at(B.x, B.y), bx = B.x / U, by = B.y / U;
      const free = own.get(a).concat(own.get(b));
      free.forEach((n) => { wall[n]--; });
      cost.fill(Infinity); from.fill(-1);
      const guess = (n) => { const dx = Math.abs((n % W) - bx), dy = Math.abs(Math.floor(n / W) - by); return (Math.max(dx, dy) + 0.414 * Math.min(dx, dy)) * 0.6; };
      const hk = [], hv = []; // binary heap
      const push = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
      const pop = () => {
        const top = hv[0], k = hk.pop(), v = hv.pop(), n = hk.length;
        if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; }
        return top;
      };
      for (let d = 0; d < 8; d++) { cost[s * 8 + d] = 0; push(guess(s), s * 8 + d); }
      const shut = new Uint8Array(N * 8);
      let end = -1;
      while (hk.length) {
        const q = pop();
        if (shut[q]) continue;
        shut[q] = 1;
        const n = q >> 3, d = q & 7;
        if (n === t) { end = q; break; }
        const x = n % W, y = (n - x) / W;
        for (let turn = -2; turn <= 2; turn++) {
          const e = (d + turn + 8) & 7, nx = x + DX[e], ny = y + DY[e];
          if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H) continue;
          const m = ny * W + nx;
          if (wall[m] && m !== t) continue;
          const step = e & 1 ? 1.414 : 1;
          const c = cost[q] + step * (mine[m] === line ? 0.6 : 1) + (n === s ? 0 : Math.abs(turn) === 1 ? 1.2 : turn ? 4 : 0) + (used[m] && mine[m] !== line ? 3 * used[m] : 0);
          if (c < cost[m * 8 + e]) { cost[m * 8 + e] = c; from[m * 8 + e] = q; push(c + guess(m), m * 8 + e); }
        }
      }
      free.forEach((n) => { wall[n]++; });
      if (end < 0) return [[A.x, A.y], [B.x, B.y]]; // walled in: straight
      const pts = [];
      for (let q = end; q >= 0; q = from[q]) { const n = q >> 3; pts.unshift([(n % W) * U, Math.floor(n / W) * U]); if (n !== s && n !== t) { if (mine[n] !== line) used[n] = Math.min(9, used[n] + 1); mine[n] = line; } if (n === s) break; }
      return pts.filter((p, i) => { const a1 = pts[i - 1], c1 = pts[i + 1]; return !a1 || !c1 || (p[0] - a1[0]) !== (c1[0] - p[0]) || (p[1] - a1[1]) !== (c1[1] - p[1]); });
    }

    // Each line joins its stops the shortest way (it may branch). Short stretches get the best places.
    const legs = [];
    fams.forEach((f, line) => {
      const real = f.ws.filter((z) => !f.odd.includes(z)), inn = [real[0]], out = real.slice(1).concat(f.odd), d = (a, b) => { const p = lay.stops.get(a), q = lay.stops.get(b); return Math.hypot(p.x - q.x, p.y - q.y); };
      while (out.length) {
        let best = null;
        out.forEach((o) => inn.forEach((n) => { const k = d(o, n) + (f.odd.includes(n) || f.odd.includes(o) ? 1e5 : 0); // words with another meaning come last, at the ends
          if (!best || k < best.k) best = { k, o, n }; }));
        legs.push({ line, a: best.n, b: best.o, k: best.k, odd: f.odd.includes(best.o) || f.odd.includes(best.n) });
        inn.push(best.o); out.splice(out.indexOf(best.o), 1);
      }
    });
    legs.sort((a, b) => a.k - b.k).forEach((g) => { g.pts = path(g.a, g.b, g.line); });
    return legs;
  }

  /* ───────────── Screen ───────────── */
  const colsFor = (w) => (w >= 980 ? 3 : w >= 660 ? 2 : 1);
  const wordOf = (zh) => VO().words().find((w) => w.zh === zh) || VO().fromTexts().find((w) => w.zh === zh);

  function render() {
    const { $, $$, esc, go } = K();
    $('#main').innerHTML = `
      <div class="level-head">
        <button class="btn btn-ghost btn-sm" data-go="index">← INDEX [ESC]</button>
        <div><div class="eyebrow">Every word is a stop, every shared character a line</div><h2>MY WORD MAP</h2></div>
        <div class="phase-tabs"><button class="phase-tab" id="map-off">PRACTICE</button><button class="phase-tab active" aria-current="page">MY MAP</button></div>
      </div>
      <div id="map-top"></div>
      <div class="wm-wrap" id="map-box"></div>
      <section class="wm-panel" id="map-panel" aria-live="polite"></section>`;
    $('#map-off').onclick = () => { S.state.ui.map = false; S.save(); window.SP_VIEWS.vocab.render(); };
    draw();
  }

  function draw() {
    const { $, $$, esc } = K();
    const cols = colsFor($('#map-box').clientWidth), lay = layout(cols), words = Array.from(lay.stops.keys()), fams = families(words);
    const sig = cols + ':' + words.join();
    if (!routed.has(sig)) routed.set(sig, route(lay, fams));
    const legs = routed.get(sig), st = new Map(VO().words().map((w) => w.zh).concat(words).map((z) => [z, VO().state(wordOf(z))])), is = (z) => known(st.get(z));
    const next = nextStop(fams);
    drawn = { cols, lay, fams, legs, st, next };
    if (sel && (sel.zh ? !lay.stops.has(sel.zh) : !fams.some((f) => f.c === sel.line))) sel = null;
    if (!sel && next) sel = { zh: next.w.zh, quiet: true }; // shown first, without dimming the rest

    const n = (s) => words.filter((z) => st.get(z) === s).length, here = new Set(words), sents = sentences().filter((s) => s.words.some((z) => here.has(z))), rs = sents.filter((s) => ready(s, is)).length;
    const lines = fams.filter((f) => f.ws.length > 2).map((f) => Object.assign({ n: f.ws.filter(is).length }, f)).sort((a, b) => b.n / b.ws.length - a.n / a.ws.length || b.ws.length - a.ws.length);
    const links = legs.filter((g) => is(g.a) && is(g.b)).length;
    const cell = (label, a, b) => `<div class="phase-cell"><span>${label}</span><strong class="tabular">${a}/${b}</strong><div class="bar-track"><div class="bar-fill" style="width:${b ? (a / b) * 100 : 0}%"></div></div></div>`;
    $('#map-top').innerHTML = `
      ${M.books ? `<div class="chips wm-books" role="group" aria-label="Which words">${[['', 'LAB WORDS']].concat(Object.entries(M.books).map(([k, b]) => [k, b.name])).map(([k, name]) => { const on = (book() ? S.state.mapBook : '') === k; return `<button class="chip ${on ? 'active' : ''}" aria-pressed="${on}" data-book="${k}">${name}</button>`; }).join('')}</div>` : ''}
      <div class="phase-strip vocab-stats wm-stats">${cell('YOU CAN SAY', n('say'), words.length)}${cell('YOU KNOW', n('say') + n('read'), words.length)}${cell('LINKS OPEN', links, legs.length)}${cell('SENTENCES READY', rs, sents.length)}</div>
      <div class="wm-key"><span><i class="k-say"></i>you can say it</span><span><i class="k-read"></i>you recognise it</span><span><i class="k-learn"></i>learning</span><span><i class="k-none"></i>not yet</span><span><i class="k-next"></i>next stop</span><span><i class="k-odd"></i>same character, different meaning</span></div>
      <details class="wm-lines"><summary>LINES (${lines.length}): PICK A CHARACTER TO FOLLOW IT</summary><div class="chips">${lines.map((f) => `<button class="chip" data-line="${esc(f.c)}" aria-pressed="false"><span class="zh">${esc(f.c)}</span> <span class="tabular">${f.n}/${f.ws.length}</span></button>`).join('')}</div></details>`;

    const stop = (s) => {
      const state = st.get(s.zh), hub = fams.filter((f) => f.ws.includes(s.zh)).length > 1, r = hub ? 9 : 6.5, w = wordOf(s.zh), isNext = next && next.w.zh === s.zh;
      return `<g class="wm-stop s-${state}${hub ? ' hub' : ''}${isNext ? ' next' : ''}" data-stop="${esc(s.zh)}" role="button" tabindex="-1" aria-label="${esc(s.zh)}, ${esc(w.en)}: ${STATE[state].toLowerCase()}${isNext ? ', next stop' : ''}" transform="translate(${s.x} ${s.y})">
        <rect class="hit" x="${-CW / 2 + 2}" y="-12" width="${CW - 4}" height="${CH - 4}"/>${isNext ? `<circle class="ring" r="${r + 5}"/>` : ''}<circle class="dot" r="${r}"/>${state === 'read' ? `<path class="half" d="M0 ${-r}A${r} ${r} 0 0 0 0 ${r}Z"/>` : state === 'learn' ? '<circle class="pip" r="2.5"/>' : ''}
        <text y="29">${esc(s.zh)}</text></g>`;
    };
    $('#map-box').innerHTML = `<svg class="wm c${lay.cols}" viewBox="0 0 ${lay.w} ${lay.h}" role="group" aria-label="Word map. Arrow keys move between stops">
      ${legs.map((g, i) => { const d = `M${g.pts.map((p) => p.join(' ')).join('L')}`; return `<g class="wm-leg${is(g.a) && is(g.b) ? ' open' : ''}${g.odd ? ' odd' : ''}" data-leg="${i}"><path class="edge" d="${d}"/><path d="${d}"/></g>`; }).sort((a, b) => a.includes(' open') - b.includes(' open')).join('')}
      ${lay.heads.map((d) => `<text class="wm-head" x="${d.x}" y="${d.y + 14}">${esc(d.name)} <tspan>${d.ws.filter(is).length}/${d.ws.length}</tspan></text>`).join('')}
      ${lay.heads.map((d) => { const p = window.SPTalk.at(d.name); return p ? `<g class="wm-go" data-enter="${p.id}" role="button" tabindex="0" aria-label="Enter ${esc(p.name)}: ${p.done} of ${p.all} conversations done" transform="translate(${d.x + GO.x} ${d.y - 4})"><rect width="${GO.w}" height="${GO.h + 4}"/><text x="${GO.w / 2}" y="19">${esc(p.name)} ${p.done}/${p.all} →</text></g>` : ''; }).join('')}
      ${Array.from(lay.stops.values(), stop).join('')}</svg>`;
    $$('[data-enter]').forEach((g) => { g.onclick = () => window.SPTalk.enter(g.dataset.enter); g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.onclick(); } }; });
    $$('[data-stop]').forEach((g) => { g.onclick = () => choose({ zh: g.dataset.stop }); g.onkeydown = walk; });
    $$('[data-line]').forEach((b) => { b.onclick = () => choose({ line: b.dataset.line }); });
    $$('[data-book]').forEach((b) => { b.onclick = () => { turnTo(b.dataset.book); K().$(`[data-book="${b.dataset.book}"]`).focus(); }; });
    mark();
  }

  function turnTo(n) { S.state.mapBook = n || null; S.save(); sel = null; draw(); }
  function choose(to, focus) {
    if (to.zh && !drawn.lay.stops.has(to.zh)) turnTo(bookOf(wordOf(to.zh))); // it is on the other map
    sel = to;
    mark();
    if (focus) K().$(`[data-stop="${to.zh}"]`).focus();
  }
  // Shows the chosen stop (with its lines) or the chosen line, without drawing the map again.
  function mark() {
    const { $, $$ } = K(), { fams, legs, next, st } = drawn;
    const lit = fams.map((f, i) => (sel && (sel.line ? f.c === sel.line : f.ws.includes(sel.zh)) ? i : -1)).filter((i) => i >= 0);
    const on = new Set(lit.flatMap((i) => fams[i].ws).concat(sel && sel.zh ? [sel.zh] : []));
    $('.wm').classList.toggle('picked', lit.length > 0 && !sel.quiet);
    $$('[data-leg]').forEach((p) => { p.classList.toggle('lit', lit.includes(legs[+p.dataset.leg].line)); });
    $$('[data-stop]').forEach((g) => { const me = !!sel && g.dataset.stop === sel.zh; g.classList.toggle('lit', on.has(g.dataset.stop)); g.classList.toggle('me', me); g.setAttribute('aria-pressed', me); g.setAttribute('tabindex', me ? 0 : -1); });
    if (!$('[data-stop][tabindex="0"]')) $('[data-stop]').setAttribute('tabindex', 0);
    $$('[data-line]').forEach((b) => { const me = !!sel && b.dataset.line === sel.line; b.classList.toggle('active', me); b.setAttribute('aria-pressed', me); });
    panel(next, st);
  }

  function panel(next, st) {
    const { $, $$, esc, sayBtn, bindSay } = K(), is = (z) => known(st.get(z)), box = $('#map-panel');
    box.classList.toggle('quiet', !!(sel && sel.quiet));
    const word = (z) => `<button class="wm-word s-${st.get(z)}" data-to="${esc(z)}">${esc(z)}</button>`;
    const line = (f, but) => `<div class="wm-row"><button class="wm-char" data-follow="${esc(f.c)}" aria-label="Follow the line ${esc(f.c)}">${esc(f.c)}</button><div><span class="en">${esc(f.mean || 'shared character')}</span>
      <div>${f.ws.filter((z) => z !== but && !f.odd.includes(z)).map(word).join(' ')}</div>${f.odd.filter((z) => z !== but).length ? `<div><span class="dim">different meaning in</span> ${f.odd.filter((z) => z !== but).map(word).join(' ')}</div>` : ''}${but && f.odd.includes(but) ? `<div class="dim">In ${esc(but)} it means something else: remember the shape, not the meaning.</div>` : ''}</div></div>`;
    if (!sel) { box.innerHTML = '<p class="prose">Every word on this list is yours. Choose any stop to see where it leads.</p>'; return; }
    if (sel.line) {
      const f = drawn.fams.find((x) => x.c === sel.line);
      box.innerHTML = `<div class="wm-main"><div class="q-label">LINE · ${f.ws.filter(is).length}/${f.ws.length} STOPS YOU KNOW</div>${line(f)}</div>`;
    } else {
      const w = wordOf(sel.zh), state = st.get(w.zh), lines = drawn.fams.filter((f) => f.ws.includes(w.zh)), isNext = next && next.w === w;
      const ss = using(w.zh).map((s) => ({ s, left: s.words.filter((z) => z !== w.zh && !is(z)) })).sort((a, b) => a.left.length - b.left.length || a.s.zh.length - b.s.zh.length);
      const act = VO().action(w);
      box.innerHTML = `<div class="wm-main"><div class="q-label">${isNext ? '<b class="wm-next">NEXT STOP</b> · ' : ''}${STATE[state]}</div>
          <div class="answer">${sayBtn(w.zh) || '<span></span>'}<div><div class="zh">${esc(w.zh)}</div><div class="py">${esc(w.py)}</div><div class="en">${esc(w.en)}</div></div></div>
          ${isNext ? `<p class="wm-why">${why(w, lines, is, next.done)}</p>` : ''}
          <div class="action-row">${act ? `<button class="btn ${isNext ? 'btn-primary' : 'btn-secondary'} btn-sm" id="map-learn">${act}</button>` : ''}${next && !isNext ? '<button class="btn btn-ghost btn-sm" id="map-next">SHOW MY NEXT STOP</button>' : ''}</div></div>
        <div class="wm-side">${lines.length ? lines.map((f) => line(f, w.zh)).join('') : '<p class="dim">No other word here shares a character with it yet.</p>'}</div>
        <div class="wm-side wm-sents">${ss.length ? `<div class="q-label">IN ${ss.length} SENTENCE${ss.length > 1 ? 'S' : ''}</div>${ss.slice(0, 2).map(({ s, left }) => `<div class="answer">${sayBtn(s.zh) || '<span></span>'}<div><div class="zh">${esc(s.zh)}</div><div class="en">${esc(s.en.replace(/ \(.*\)$/, ''))}</div>${left.length ? `<div class="dim">still to learn: ${left.map(word).join(' ')}</div>` : ''}</div></div>`).join('')}` : ''}</div>`;
      if ($('#map-learn')) $('#map-learn').onclick = () => { S.state.ui.map = false; VO().learn(w); };
      if ($('#map-next')) $('#map-next').onclick = () => { choose({ zh: next.w.zh }); $(`[data-stop="${next.w.zh}"]`).scrollIntoView({ block: 'center' }); };
    }
    bindSay();
    $$('[data-to]').forEach((b) => { b.onclick = () => choose({ zh: b.dataset.to }); });
    $$('[data-follow]').forEach((b) => { b.onclick = () => choose({ line: b.dataset.follow }); });
  }
  function why(w, lines, is, done) {
    const ws = Array.from(new Set(lines.filter((f) => !f.odd.includes(w.zh)).flatMap((f) => f.ws.filter((z) => z !== w.zh && is(z) && !f.odd.includes(z)))));
    const out = [];
    if (ws.length) out.push(`connects to ${ws.slice(0, 3).join('、')}`);
    if (done) out.push(`completes ${done} sentence${done > 1 ? 's' : ''}`);
    return out.length ? `It ${out.join(' and ')}.` : lines.length ? `A good place to start: it is on ${lines.length} line${lines.length > 1 ? 's' : ''}.` : 'The easiest word left.';
  }

  // Arrow keys: the nearest stop in that direction. Enter or space chooses it.
  function walk(e) {
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose({ zh: e.currentTarget.dataset.stop }); return; }
    if (!dir) return;
    e.preventDefault();
    const me = drawn.lay.stops.get(e.currentTarget.dataset.stop);
    let best = null;
    drawn.lay.stops.forEach((s) => {
      const a = (s.x - me.x) * dir[0] + (s.y - me.y) * dir[1], b = Math.abs((s.x - me.x) * dir[1]) + Math.abs((s.y - me.y) * dir[0]);
      if (a > 0 && (!best || a + 2.5 * b < best.k)) best = { k: a + 2.5 * b, s };
    });
    if (best) choose({ zh: best.s.zh }, true);
  }

  let wait = null;
  window.addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { const b = document.getElementById('map-box'); if (b && drawn && colsFor(b.clientWidth) !== drawn.cols) draw(); }, 150); });

  window.SPMap = { render, news, open() { sel = null; K().go('vocab'); S.state.ui.map = true; S.save(); render(); }, on: () => S.state.ui.view === 'vocab' && !!S.state.ui.map, reset() { sel = null; } };
})();
