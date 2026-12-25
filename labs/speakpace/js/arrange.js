/* SPEAKPACE // SENTENCE ARRANGEMENT
 * An English cue and the Chinese words of its sentence, shuffled: put them in order. 8 sentences a round; the first check
 * of each one counts. Every correct order listed in content-order.js is accepted.
 * It runs in two places, with the same sentences and results:
 *   as step 03 of every lesson (startLesson), with that lesson's sentences, before PRODUCE asks for them aloud;
 *   as the first half of each pattern's DRILL in LEARN (startLesson with that pattern), then PRODUCE for the same pattern;
 *   in the ARRANGE tab, for free practice.
 * In the tab, MY WORDS & GRAMMAR (the default) only uses sentences whose structure you opened in LEARN and whose listed words you
 * have mastered in the vocabulary builder. MAKE SENTENCES writes a prompt with those words and structures for any AI;
 * its answer, pasted back, adds sentences. Answer lines:
 *   English | 完整的句子。 | 字/詞/… | pinyin/pinyin/… | structure id | other correct orders, joined by ; (or -)
 * Tap or click a tile to place it or take it back, drag to move it. Keys: 1–9 place, Backspace undo,
 * Tab to a placed tile then ← → to move it, Enter check / next.
 */
(function () {
  'use strict';
  const S = window.SPStore, G = window.SPGrade, V = window.SPSpeech;
  const ROUND = 8;
  const bare = (t) => t.replace(/[，。？！、\s]/g, '');
  const SOURCE = new Map();
  window.SP_LEVELS.forEach((lv) => lv.patterns.forEach((p) => {
    p.ex.forEach(([zh, py, en]) => SOURCE.set(bare(zh), { zh, py, en, lv, p }));
    p.drills.forEach(([en, zh, py]) => SOURCE.set(bare(zh), { zh, py, en, lv, p }));
  }));
  const BUILT = window.SP_ORDER.map(([zh, py, alts]) => {
    const words = zh.split('|'), id = words.join(''), pins = py.split('|');
    return Object.assign({ id, tiles: words.map((w, i) => ({ zh: w, py: pins[i] })), answers: [id].concat(alts || []) }, SOURCE.get(id));
  }).filter((q) => q.zh);
  const FROM = { mine: 'MY WORDS & GRAMMAR', all: 'ALL SENTENCES' };
  const SIZES = {
    all: { label: 'ALL', fits: () => true },
    short: { label: 'SHORT · 4–5 WORDS', fits: (n) => n <= 5 },
    medium: { label: 'MEDIUM · 6', fits: (n) => n === 6 },
    long: { label: 'LONG · 7–9', fits: (n) => n >= 7 }
  };

  let round = null; // { lesson: its level, or not set in the tab, only: the pattern of a drill, items, i, results, state: 'ask' | 'wrong' | 'shown' | 'right', bank, order, scored }
  let making = null; // text pasted in MAKE SENTENCES while that screen is open
  let drag = null;
  let dragged = false; // swallows the click that ends a drag
  const K = () => window.SP_KIT;

  function root() {
    const a = S.state.arrange && typeof S.state.arrange === 'object' ? S.state.arrange : (S.state.arrange = {});
    if (!SIZES[a.size]) a.size = 'all';
    if (!FROM[a.from]) a.from = 'mine';
    if (!Array.isArray(a.made)) a.made = [];
    a.items = a.items || {};
    a.runs = a.runs || 0;
    return a;
  }
  /* ───────────── Which sentences are yours ───────────── */
  const structure = (pid) => { for (const lv of window.SP_LEVELS) { const p = lv.patterns.find((x) => x.id === pid); if (p) return { lv, p }; } return null; };
  const learned = (lv, p) => !!S.level(lv.id).seen[p.id];
  const everything = () => BUILT.concat(root().made.map((m) => {
    const at = structure(m.pid); // gone if the text it came from was deleted
    return at && Object.assign({ id: m.tiles.join(''), zh: m.zh, en: m.en, py: m.pins.join(' '), tiles: m.tiles.map((zh, i) => ({ zh, py: m.pins[i] })), answers: [m.tiles.join('')].concat(m.alts) }, at);
  }).filter(Boolean));
  // Adds to each sentence: yours (mastered words in it) and ahead (words of it still to master).
  function sorted() {
    const mine = new Map(window.SPVocab.mastered().map((w) => [w.zh, w])), ahead = window.SPVocab.ahead();
    const by = new Map(Array.from(ahead, (z) => [z, { zh: z }]).concat(Array.from(mine)));
    return everything().map((q) => {
      const ws = q.tiles.flatMap((t) => window.SPTexts.tokens(t.zh, by)).filter((t) => t.w).map((t) => t.w.zh);
      return Object.assign({}, q, { yours: ws.filter((z) => mine.has(z)), ahead: ws.filter((z) => ahead.has(z)) });
    });
  }
  const isMine = (q) => learned(q.lv, q.p) && q.yours.length > 0 && !q.ahead.length;
  const pool = () => { const all = sorted(); return root().from === 'mine' ? all.filter(isMine) : all; };
  const inSize = (qs) => qs.filter((q) => SIZES[root().size].fits(q.tiles.length));
  const solved = (pool) => pool.filter((q) => (root().items[q.id] || {}).last).length;

  /* ───────────── Round ───────────── */
  // Last one missed first, then new ones, then the ones not seen for longest; random within each.
  function start() {
    const it = root().items;
    const rank = (q) => { const x = it[q.id]; return !x ? 1 : x.last ? 2 + x.t : 0; };
    const items = K().shuffle(inSize(pool())).sort((a, b) => rank(a) - rank(b)).slice(0, ROUND);
    if (!items.length) { round = null; drawNone(); return; }
    round = { items: K().shuffle(items), i: 0, results: [] };
    ask();
  }

  /* ───────────── As a step of a lesson ───────────── */
  const of = (lv) => everything().filter((q) => q.lv === lv);
  const done = (q) => !!(root().items[q.id] || {}).last;
  // How much of a pattern (or, without one, of a lesson) you can put in order: { n, all }
  function progress(lv, p) { const qs = of(lv).filter((q) => !p || q.p === p); return { n: qs.filter(done).length, all: qs.length }; }

  // Every pattern takes turns; in each, the ones missed last time come first, then new ones, then the oldest.
  // With a pattern: only that one's sentences.
  function startLesson(lv, only) {
    const it = root().items, rank = (q) => { const x = it[q.id]; return !x ? 1 : x.last ? 2 + x.t : 0; };
    const piles = K().shuffle(only ? [only] : lv.patterns).map((p) => K().shuffle(of(lv).filter((q) => q.p === p)).sort((a, b) => rank(a) - rank(b))).filter((x) => x.length);
    const items = [];
    while (items.length < ROUND && piles.some((x) => x.length)) piles.forEach((x) => { if (x.length && items.length < ROUND) items.push(x.shift()); });
    if (!items.length) return;
    round = { lesson: lv, only, items: K().shuffle(items), i: 0, results: [] };
    ask();
  }

  function ask() {
    const q = round.items[round.i];
    let bank;
    do { bank = K().shuffle(q.tiles); } while (q.answers.includes(bank.map((t) => t.zh).join('')));
    Object.assign(round, { state: 'ask', bank, order: [], scored: false, good: 0, t0: performance.now() });
    draw();
  }
  const text = () => round.order.map((k) => round.bank[k].zh).join('');

  function check() {
    const q = round.items[round.i];
    if (round.state !== 'ask' || round.order.length < round.bank.length) return;
    const said = text(), ok = q.answers.includes(said);
    if (!round.scored) {
      round.scored = true;
      round.results.push(ok);
      const x = (root().items[q.id] = root().items[q.id] || { n: 0, ok: 0 });
      x.n++; if (ok) x.ok++;
      x.last = ok; x.t = Date.now();
      S.rep(ok);
      S.answer('arrange', ok, performance.now() - round.t0, q.en, said);
      S.save();
    }
    // how many tiles from the left could still be the start of a correct order
    round.good = 0;
    for (let n = 1, s = ''; n <= round.order.length; n++) { s += round.bank[round.order[n - 1]].zh; if (q.answers.some((a) => a.startsWith(s))) round.good = n; else break; }
    round.state = ok ? 'right' : 'wrong';
    draw();
    if (ok) V.speak(q.zh);
  }
  function retry() { // keep the part that was right, put the rest back
    round.order = round.order.slice(0, round.good);
    round.state = 'ask';
    draw();
  }
  function show() { round.state = 'shown'; draw(); V.speak(round.items[round.i].zh); }
  function next() {
    round.i++;
    if (round.i < round.items.length) { ask(); return; }
    const right = round.results.filter(Boolean).length, a = round.lesson ? S.level(round.lesson.id).arrange : root(), score = right / round.items.length;
    if (round.only) { // a drill is a few sentences of one pattern: it counts as the share of the lesson's sentences solved
      const all = progress(round.lesson);
      a.best = Math.max(a.best || 0, all.n / all.all);
    } else {
      a.runs++;
      a.best = Math.max(a.best || 0, score);
    }
    S.log('ARRANGE', round.only ? `${round.lesson.id} · ${round.only.frame}` : round.lesson ? round.lesson.id : `${FROM[a.from]} · ${SIZES[a.size].label}`, `${right}/${round.items.length}`);
    S.save();
    round.state = 'done';
    draw();
  }

  /* ───────────── Moving tiles ───────────── */
  function place(k, byKey) {
    if (round.state !== 'ask' || k >= round.bank.length || round.order.includes(k)) return;
    round.order.push(k);
    draw();
    if (byKey) (K().$('.order-bank .tile:not(:disabled)') || K().$('#check')).focus();
  }
  function takeBack(pos, byKey) {
    if (round.state !== 'ask') return;
    const [k] = round.order.splice(pos, 1);
    draw();
    if (byKey) K().$(`.order-bank [data-bank="${k}"]`).focus();
  }
  function shift(pos, by) {
    const to = pos + by;
    if (round.state !== 'ask' || to < 0 || to >= round.order.length) return;
    round.order.splice(to, 0, round.order.splice(pos, 1)[0]);
    draw();
    K().$(`[data-pos="${to}"]`).focus();
  }

  // Pointer drag (mouse and touch): placed tiles change places as you pass over them; bank tiles can be dropped on the line.
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest && e.target.closest('.tile');
    if (!el || el.disabled || e.button || drag || !round || round.state !== 'ask') return;
    drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    drag.moved = true;
    drag.el.classList.add('dragging');
    if (drag.el.dataset.pos == null) { drag.el.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)`; return; }
    // Siblings are moved around the dragged tile, never the tile itself, so a touch keeps its target.
    const sibs = Array.from(drag.el.parentNode.children), from = sibs.indexOf(drag.el);
    const to = sibs.findIndex((s) => { const r = s.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
    if (to < 0 || to === from) return;
    const r = sibs[to].getBoundingClientRect(), own = drag.el.getBoundingClientRect(), mid = r.left + r.width / 2;
    const otherRow = Math.abs(r.top - own.top) > r.height / 2;
    if (to > from && (otherRow || e.clientX > mid)) sibs.slice(from + 1, to + 1).forEach((s) => drag.el.before(s));
    else if (to < from && (otherRow || e.clientX < mid)) sibs.slice(to, from).reverse().forEach((s) => drag.el.after(s));
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.moved || !round || round.state !== 'ask') return;
    dragged = true;
    setTimeout(() => { dragged = false; }, 0);
    const line = K().$('.order-line');
    if (d.el.dataset.pos != null) round.order = Array.from(line.children).filter((c) => c.dataset.k).map((c) => +c.dataset.k);
    else if (e.type === 'pointerup') {
      const r = line.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 12 && e.clientY <= r.bottom + 12) {
        const at = Array.from(line.querySelectorAll('.tile')).findIndex((t) => { const b = t.getBoundingClientRect(); return e.clientY < b.top || (e.clientY <= b.bottom && e.clientX < b.left + b.width / 2); });
        round.order.splice(at < 0 ? round.order.length : at, 0, +d.el.dataset.bank);
      }
    }
    draw();
  }
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);

  /* ───────────── Screen ───────────── */
  function render() {
    const { $, $$ } = K();
    const a = root();
    $('#main').innerHTML = `
      <div class="level-head">
        <button class="btn btn-ghost btn-sm" data-go="index">← INDEX [ESC]</button>
        <div><div class="eyebrow">Your words + your grammar = your sentences</div><h2>SENTENCE ARRANGEMENT</h2></div>
        <div class="phase-tabs" role="group" aria-label="Sentence length">${Object.entries(SIZES).map(([id, s]) => `<button class="phase-tab ${a.size === id ? 'active' : ''}" aria-pressed="${a.size === id}" data-size="${id}">${s.label}</button>`).join('')}</div>
      </div>
      <div id="order-from"></div>
      <div id="bench"></div>`;
    drawFrom();
    $$('[data-size]').forEach((b) => { b.onclick = (e) => { stop(); root().size = b.dataset.size; S.save(); render(); if (e.detail === 0) $(`[data-size="${root().size}"]`).focus(); }; });
    if (making != null) drawMake(); else start();
  }

  function drawFrom() {
    const { $, $$ } = K();
    const all = sorted(), from = root().from, n = { mine: all.filter(isMine).length, all: all.length };
    const st = window.SP_LEVELS.reduce((a, lv) => a + lv.patterns.filter((p) => learned(lv, p)).length, 0);
    $('#order-from').innerHTML = `<div class="order-from"><div class="chips" role="group" aria-label="Sentences">${Object.entries(FROM).map(([id, l]) => `<button class="chip ${from === id && making == null ? 'active' : ''}" aria-pressed="${from === id && making == null}" data-from="${id}">${l} <span class="tabular">${n[id]}</span></button>`).join('')}
      <button class="chip ${making != null ? 'active' : ''}" aria-pressed="${making != null}" id="make">+ MAKE SENTENCES</button></div>
      <p class="loop-hint">${window.SPVocab.mastered().length} words mastered or known · ${st} structures learned</p></div>`;
    $$('[data-from]').forEach((b) => { b.onclick = () => { stop(); root().from = b.dataset.from; S.save(); render(); }; });
    $('#make').onclick = () => { if (making != null) return; stop(); making = ''; render(); };
  }

  // Nothing to arrange yet: say what is missing.
  function drawNone() {
    const { $, esc, go } = K();
    const all = sorted(), words = window.SPVocab.mastered().length, any = inSize(all.filter(isMine)).length || all.some(isMine);
    const near = all.filter((q) => learned(q.lv, q.p) && q.ahead.length).sort((a, b) => a.ahead.length - b.ahead.length)[0];
    const known = window.SP_LEVELS.some((lv) => lv.patterns.some((p) => learned(lv, p)));
    $('#bench').innerHTML = `<section class="panel drill-card"><div class="cue-en">${any ? 'None of your sentences has this length yet.' : 'No sentence is fully yours yet.'}</div>
      <p class="prose">A sentence shows up here when you have mastered its words in VOCAB or TEXTS and learned its structure in a level's LEARN page.
        ${!any && near ? `The closest one needs <span class="zh">${near.ahead.map(esc).join('、')}</span>.` : ''}</p>
      <div class="action-row">${known ? '' : '<button class="btn btn-primary" id="none-learn">LEARN STRUCTURES</button>'}<button class="btn ${known ? 'btn-primary' : 'btn-secondary'}" id="none-vocab">MASTER WORDS</button>${known && words ? '<button class="btn btn-secondary" id="none-make">MAKE SENTENCES WITH AI</button>' : ''}</div></section>`;
    $('#none-vocab').onclick = () => go('vocab');
    if ($('#none-learn')) $('#none-learn').onclick = () => go('level', { level: 0, phase: 'learn' });
    if ($('#none-make')) $('#none-make').onclick = () => $('#make').click();
  }

  /* ───────────── Make sentences with an AI ───────────── */
  // The structures that have the fewest sentences so far, so every round of this fills gaps.
  function askFor() {
    const all = sorted().filter(isMine), count = (p) => all.filter((q) => q.p === p).length;
    return K().shuffle(window.SP_LEVELS.flatMap((lv) => lv.patterns.filter((p) => learned(lv, p)))).sort((a, b) => count(a) - count(b)).slice(0, 10);
  }
  const prompt = (words, ps) => `I am learning Mandarin. Write sentences for my word-order exercise, using only the words and grammar I have learned.

Answer with ONE code block and nothing else. One sentence per line, with exactly these 6 fields separated by |

English | full Chinese sentence | the sentence cut into words, separated by / | pinyin of each word, separated by / | structure id | other correct orders

Example
I have never eaten durian. | 我沒吃過榴槤。 | 我/沒/吃過/榴槤 | wǒ/méi/chī guo/liúlián | guo | 榴槤我沒吃過

Rules
- Write 20 sentences, 2 for each structure (more for each if there are fewer than 10). Make them natural, everyday and different from each other. Use Traditional characters (Taiwan usage).
- Build them from MY WORDS. Besides those, use only very basic words: pronouns, numbers, 是, 有, 在, 去, 來, 很, 不, 沒, 都, 也, 的, 了, 嗎 and the words of the structure itself.
- Each sentence has 4 to 9 words and uses the structure named in field 5.
- Field 3 together must be exactly the sentence in field 2 without punctuation, and field 4 has the same number of parts as field 3. Keep inseparable pieces such as 吃過 or 我的 together.
- Field 6: if the same words can be put in another order that is also correct and still means the English sentence, write every such order as full sentences without punctuation, separated by ; and write - if there is none. Skip sentences with more than 4 such orders.

MY STRUCTURES (id: structure, meaning)
${ps.map((p) => `${p.id}: ${p.frame}, ${p.gloss}`).join('\n')}

MY WORDS
${words.map((w) => w.zh).join('、')}`;

  function parse(src) {
    const out = [], bad = [], have = new Set(everything().map((q) => q.id));
    const fits = (text, left) => (!text ? !left.length : left.some((t, i) => text.startsWith(t) && fits(text.slice(t.length), left.filter((_, j) => j !== i))));
    src.split('\n').forEach((line) => {
      const c = line.trim().replace(/^[-*•]\s+|^\d+[.)]\s+/, '').replace(/^[|｜]|[|｜]$/g, '').split(/[|｜]/).map((x) => x.trim());
      if (c.length < 5 || !/[\u3400-\u9fff]/.test(c[1])) return;
      const split = (x) => x.split(/[\/／]/).map((y) => y.trim()).filter(Boolean);
      const tiles = split(c[2]).map(bare).filter(Boolean), pins = split(c[3]), at = structure(c[4].replace(/[`\s]/g, '')), id = tiles.join('');
      const why = id !== bare(c[1]) ? 'the words do not add up to the sentence' : pins.length !== tiles.length ? 'pinyin and words do not match' : tiles.length < 3 || tiles.length > 9 ? 'too short or too long'
        : !at ? 'unknown structure' : !G.usesPattern(c[1], at.p) ? `does not use ${at.p.frame}` : have.has(id) ? 'you already have it' : '';
      if (why) { bad.push(`${c[1]} (${why})`); return; }
      have.add(id);
      const alts = (c[5] || '').split(/[;；]/).map(bare).filter((a) => a && a !== id && fits(a, tiles));
      out.push({ en: c[0], zh: c[1], tiles, pins, pid: at.p.id, alts });
    });
    return { out, bad };
  }

  function drawMake() {
    const { $, esc, go } = K();
    const words = window.SPVocab.mastered().slice(0, 150), ps = askFor(), ready = words.length >= 3 && ps.length;
    $('#bench').innerHTML = `<section class="panel drill-card">
      <div class="q-label">1 · Copy the prompt: it holds your ${words.length} words and ${ps.length} of your structures</div>
      ${ready ? '' : `<p class="prose">You need at least 3 mastered words and 1 learned structure first.</p>`}
      <div class="action-row"><button class="btn btn-primary" id="mk-copy" ${ready ? '' : 'disabled'}>COPY PROMPT</button></div>
      <details class="vocab-list"><summary>SEE THE PROMPT</summary><textarea class="type-input text-in text-prompt" id="mk-prompt" rows="10" readonly aria-label="Prompt"></textarea></details>
      <div class="q-label">2 · Send it to any AI, then paste its whole answer here</div>
      <textarea class="type-input text-in text-prompt" id="mk-answer" rows="8" aria-label="Answer from the AI">${esc(making)}</textarea>
      <div id="mk-result" role="status"></div>
      <div class="action-row"><button class="btn btn-primary" id="mk-add" disabled>ADD AND ARRANGE THEM</button></div>
    </section>`;
    $('#mk-prompt').value = prompt(words, ps);
    $('#mk-copy').onclick = () => window.SPTexts.copy($('#mk-prompt'));
    let got = [];
    const check = () => {
      making = $('#mk-answer').value;
      const r = parse(making);
      got = r.out;
      $('#mk-add').disabled = !got.length;
      $('#mk-result').innerHTML = !making.trim() ? '' : `<div class="verdict ${got.length ? 'ok' : 'bad'}">${got.length ? `✓ ${got.length} NEW SENTENCE${got.length > 1 ? 'S' : ''}` : 'NO USABLE SENTENCE FOUND'}</div>${r.bad.length ? `<p class="prose text-note">Skipped: ${r.bad.slice(0, 5).map(esc).join('; ')}${r.bad.length > 5 ? ` and ${r.bad.length - 5} more` : ''}</p>` : ''}`;
    };
    $('#mk-answer').oninput = check;
    $('#mk-add').onclick = () => {
      if (!got.length) return;
      const ids = new Set(got.map((m) => m.tiles.join('')));
      root().made = root().made.concat(got);
      root().from = 'mine';
      root().size = 'all';
      S.log('ARRANGE', 'MINE', `added ${got.length} sentences`);
      S.save();
      const late = sorted().filter((q) => ids.has(q.id) && !isMine(q)), need = new Set(late.flatMap((q) => q.ahead));
      if (late.length) K().toast(`${late.length} wait for words you haven't mastered${need.size ? ': ' + Array.from(need).slice(0, 6).join('、') : ''}`);
      making = null;
      render();
    };
    check();
  }

  function draw() {
    const { $, $$, esc, sayBtn, py, bindSay } = K();
    if (round.state === 'done') { drawDone(); return; }
    const q = round.items[round.i], st = round.state, asking = st === 'ask';
    const pin = (t) => (S.state.pinyin ? `<small>${esc(t.py)}</small>` : '');
    const mark = (pos) => (st === 'right' ? 'right' : st === 'wrong' || st === 'shown' ? (pos < round.good ? 'right' : 'wrong') : '');
    const full = round.order.length === round.bank.length;
    const otherOrder = st === 'right' && text() !== q.id;
    const solution = `<div class="answer">${sayBtn(q.zh) || '<span></span>'}<div><div class="zh">${esc(q.zh)}</div>${py(q.py)}<div class="en">${q.lv.id} · ${esc(q.p.frame)} · ${esc(q.p.gloss)}</div></div></div>`;
    const verdict = asking ? ''
      : st === 'right' ? `<div class="verdict ok">✓ CORRECT${round.results[round.i] ? '' : ' · Not counted, you missed it first'}${otherOrder ? ' · This order works too. The lab’s version:' : ''}</div>${solution}`
        : st === 'wrong' ? `<div class="verdict bad">✕ NOT THIS ORDER · ${round.good ? `THE FIRST ${round.good === 1 ? 'WORD IS' : round.good + ' WORDS ARE'} RIGHT` : 'The first word is already off'}</div>`
          : `<div class="verdict bad">ANSWER</div>${solution}`;
    const actions = asking ? `<button class="btn btn-primary" id="check" ${full ? '' : 'disabled'}>CHECK [ENTER]</button><button class="btn btn-ghost" id="clear" ${round.order.length ? '' : 'disabled'}>CLEAR</button>`
      : st === 'wrong' ? '<button class="btn btn-primary" id="retry">TRY AGAIN [ENTER]</button><button class="btn btn-ghost" id="show">SHOW ANSWER</button>'
        : `<button class="btn btn-primary" id="next">${round.i + 1 < round.items.length ? 'NEXT' : 'FINISH'} [ENTER]</button>`;
    $('#bench').innerHTML = `
      <section class="panel drill-card">
        <div class="drill-top tabular"><span>${round.only ? 'DRILL // ' : round.lesson ? '03 // ' : ''}ARRANGE · ${round.i + 1}/${round.items.length}</span><span>${round.results.filter(Boolean).length} CORRECT</span></div>
        <div class="cue-en">${esc(q.en)}</div>
        ${round.lesson || root().from === 'mine' ? `<div class="cue-frame">USE: <strong>${esc(q.p.frame)}</strong> <span class="dim">${esc(q.p.gloss)}</span></div>` : ''}
        <div class="q-label">YOUR SENTENCE</div>
        <div class="order-line" role="group" aria-label="Your sentence">${round.order.map((k, pos) => `<button class="tile ${mark(pos)}" data-pos="${pos}" data-k="${k}" ${asking ? '' : 'disabled'} aria-label="${esc(round.bank[k].zh)}, position ${pos + 1}. Enter takes it back, arrow keys move it">${esc(round.bank[k].zh)}${pin(round.bank[k])}</button>`).join('')}${round.order.length ? '' : '<span class="order-empty">Tap the words in order</span>'}</div>
        ${asking || st === 'wrong' ? `<div class="q-label">WORDS</div>
        <div class="order-bank" role="group" aria-label="Words to place">${round.bank.map((t, k) => { const used = round.order.includes(k); return `<button class="tile ${used ? 'used' : ''}" data-bank="${k}" ${used || !asking ? 'disabled' : ''}><span class="kbd">${k + 1}</span><span>${esc(t.zh)}${pin(t)}</span></button>`; }).join('')}</div>` : ''}
        <div role="status">${verdict}</div>
        <div class="action-row">${actions}${round.only ? '<button class="btn btn-ghost" id="skip">SKIP TO PRODUCE →</button>' : ''}</div>
        ${asking ? '<p class="loop-hint order-help">Tap to place or take back · Drag to move · Keys 1–9 place, Backspace undo</p>' : ''}
      </section>`;
    bindSay();
    $$('[data-bank]').forEach((b) => { b.onclick = (e) => { if (!dragged) place(+b.dataset.bank, e.detail === 0); }; });
    $$('[data-pos]').forEach((b) => { b.onclick = (e) => { if (!dragged) takeBack(+b.dataset.pos, e.detail === 0); }; });
    const on = (id, fn) => { const b = $(id); if (b) b.onclick = fn; };
    on('#check', check); on('#clear', () => { round.order = []; draw(); }); on('#retry', retry); on('#show', show); on('#next', next); on('#skip', toProduce);
    const main = $('#next') || $('#retry');
    if (main) main.focus({ preventScroll: true });
  }

  const toProduce = () => K().go('level', { level: window.SP_LEVELS.indexOf(round.lesson), phase: 'produce', pattern: round.only ? round.only.id : null });

  function drawDone() {
    const { $, $$, esc, sayBtn, py, bindSay } = K();
    const right = round.results.filter(Boolean).length, missed = round.items.filter((_, i) => !round.results[i]);
    const lv = round.lesson, only = round.only, mine = lv ? of(lv).filter((q) => !only || q.p === only) : inSize(pool());
    const pass = only ? right >= round.items.length - 1 : right / round.items.length >= 0.8; // a drill can be 3 sentences: one miss is fine
    $('#bench').innerHTML = `
      <section class="panel drill-card done-card">
        <div class="drill-top tabular"><span>ARRANGE COMPLETE</span><span>${only ? esc(only.frame) : lv ? lv.id : SIZES[root().size].label}</span></div>
        <div class="big-score tabular ${pass ? 'status-ok' : ''}">${right}/${round.items.length}</div>
        <p class="prose tabular">RIGHT ON THE FIRST CHECK · ${solved(mine)}/${mine.length} ${only ? 'OF THIS PATTERN’S ' : lv ? `OF ${lv.id}’S ` : root().from === 'mine' ? 'OF YOUR ' : ''}SENTENCES SOLVED</p>
        ${lv ? `<p class="prose">${pass ? 'You can build these. Next, say them from the English.' : 'One more round will make saying them easier. You can also go on.'}</p>` : ''}
        ${missed.length ? `<div class="q-label">The ones you missed (they come back next round)</div><div class="missed">${missed.map((q) => `<div class="answer">${sayBtn(q.zh) || '<span></span>'}<div><div class="en">${esc(q.en)}</div><div class="zh">${esc(q.zh)}</div>${py(q.py)}</div></div>`).join('')}</div>` : ''}
        <div class="action-row">${lv ? `<button class="btn ${pass ? 'btn-primary' : 'btn-secondary'}" id="onward" data-phase-go="produce">04 PRODUCE →${pass ? ' [ENTER]' : ''}</button>` : ''}<button class="btn ${lv && pass ? 'btn-secondary' : 'btn-primary'}" id="again">${lv ? 'ANOTHER ROUND' : 'NEXT ROUND'}${lv && pass ? '' : ' [ENTER]'}</button><button class="btn btn-ghost" data-go="index">INDEX</button></div>
      </section>`;
    bindSay();
    $('#again').onclick = lv ? () => startLesson(lv, only) : start;
    if (lv) $('#onward').onclick = toProduce;
    $(lv && pass ? '#onward' : '#again').focus({ preventScroll: true });
    if (lv) K().renderNav();
  }

  function card() {
    const all = sorted(), n = solved(all), mine = all.filter(isMine).length;
    return `<article class="module-card">
      <div class="module-top"><span class="module-tag">ARRANGE // ${all.length} SENTENCES</span></div>
      <h3>SENTENCE ARRANGEMENT</h3>
      <p>Extra practice across all lessons, with the words you mastered and the structures you learned.</p>
      <div class="phase-strip two">
        <div class="phase-cell"><span>SOLVED</span><strong class="tabular">${n}/${all.length}</strong><div class="bar-track"><div class="bar-fill" style="width:${(n / all.length) * 100}%"></div></div></div>
        <div class="phase-cell"><span>FULLY YOURS</span><strong class="tabular">${mine}</strong><div class="bar-track"><div class="bar-fill" style="width:${(mine / all.length) * 100}%"></div></div></div>
      </div>
      <button class="btn btn-secondary btn-full" data-go="arrange">OPEN ARRANGEMENT</button>
    </article>`;
  }

  function stop() { making = null; round = null; drag = null; }

  function key(e) {
    if (!round || e.repeat) return;
    const asking = round.state === 'ask';
    const tile = e.target.closest && e.target.closest('[data-pos]');
    if (e.key === 'Enter') {
      if (e.target.closest && e.target.closest('button, a')) return; // a focused control handles its own Enter
      e.preventDefault();
      if (asking) check(); else (K().$('#next') || K().$('#retry') || K().$('#onward.btn-primary') || K().$('#again')).click();
    } else if (asking && /^[1-9]$/.test(e.key)) place(+e.key - 1);
    else if (asking && e.key === 'Backspace' && round.order.length) { e.preventDefault(); takeBack(round.order.length - 1); }
    else if (asking && tile && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); shift(+tile.dataset.pos, e.key === 'ArrowLeft' ? -1 : 1); }
    else if ((e.key === 'r' || e.key === 'R') && (round.state === 'right' || round.state === 'shown')) V.speak(round.items[round.i].zh);
  }

  window.SP_VIEWS = Object.assign(window.SP_VIEWS || {}, { arrange: { label: 'ARRANGE', card, render, stop, key, voices() {}, startLesson, progress,
    // A conversation (talk.js) can use one of these sentences: said right the first time, it counts as solved.
    credit(zh) { const id = bare(zh); if (!BUILT.some((q) => q.id === id)) return; const x = (root().items[id] = root().items[id] || { n: 0, ok: 0 }); x.n++; x.ok++; x.last = true; x.t = Date.now(); },
    solved: (zh) => !!(root().items[bare(zh)] || {}).last, busy: () => !!round } });
})();
